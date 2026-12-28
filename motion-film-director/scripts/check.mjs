/** Security gate for this skill and for the secrets file of the project you run it in. Exits with 1 when any rule is broken. */
import { spawnSync } from 'node:child_process'
import { lstatSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEnv, repository } from './lib.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const files = readdirSync(root, { recursive: true }).map((f) => join(root, f)).filter((f) => lstatSync(f).isFile())
const findings = []
const flag = (file, rule) => findings.push(`${relative(file.startsWith(root) ? root : repository, file)}: ${rule}`)
const allowedHosts = new Set(['generativelanguage.googleapis.com', 'api.openverse.org', 'cdn.freesound.org', 'freesound.org', 'upload.wikimedia.org'])

export const rules = [
  [/\bnpx\s+(?:-y|--yes)|@latest\b/, 'unpinned package execution'],
  [/\b(?:curl|wget)\b[^\n]*\|\s*(?:ba|z)?sh\b/, 'piping a download into a shell'],
  [/(?:^|[\s;&(])(?:source|\.)\s+\S*\.env\b|set\s+-a\b/m, 'executing the secrets file'],
  [/\bshell:\s*true|\bexec(?:Sync)?\(|\beval\(|new Function\(/, 'shell or dynamic code'],
  [/[?&](?:key|token|api_key|access_token)=/i, 'secret in a URL'],
  [/--user-data-dir|mcp add|mcpServers/, 'persistent browser or MCP setup'],
  [/pinterest\.|pinimg|yt-dlp|\.m3u8/i, 'unlicensed media source'],
  [/AIza[\w-]{30}|AQ\.[\w-]{30}|sk[-_][\w-]{20}|monid_live_[\w]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/, 'literal secret'],
]
for (const file of files) {
  if (lstatSync(file).mode & 0o022) flag(file, 'writable by others')
  const text = readFileSync(file, 'utf8')
  // The gate and its tests must name the patterns that they look for.
  const naming = /scripts\/check\.mjs$|tests\/|SECURITY\.md$/.test(file)
  if (!naming && file.endsWith('.mjs')) {
    for (const [pattern, rule] of rules) if (pattern.test(text)) flag(file, rule)
    for (const [, host] of text.matchAll(/https?:\/\/([\w.-]+)/g)) if (!allowedHosts.has(host)) flag(file, `unlisted host ${host}`)
    if (/http:\/\//.test(text)) flag(file, 'plain HTTP')
  }
}
const git = (...args) => spawnSync('git', ['-C', repository, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 })
const env = join(repository, '.env')
try {
  if (statSync(env).mode & 0o077) flag(env, 'readable by others')
  if (git('check-ignore', '-q', '.env').status !== 0) flag(env, 'not ignored by Git')
  if (git('ls-files', '.env').stdout) flag(env, 'tracked by Git')
  // Look for the real values in the tree and in history without ever printing them.
  for (const [name, value] of parseEnv(readFileSync(env, 'utf8')))
    if (/KEY|SECRET|TOKEN|PASSWORD|_ID$/.test(name) && value.length >= 20) {
      if (git('grep', '-q', '-F', '-e', value).status === 0) flag(env, `${name} appears in a tracked file`)
      if (git('log', '--all', '--oneline', '-S', value).stdout) flag(env, `${name} appears in Git history`)
    }
} catch (reason) {
  if (reason.code !== 'ENOENT') throw reason
}
console.log(findings.length ? findings.join('\n') : `Passed. ${files.length} files, ${rules.length} code rules, host list, and the secrets file of this project if it has one.`)
process.exitCode = findings.length ? 1 : 0
