import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, relative, resolve } from 'node:path'

/** The project is the nearest folder above the working directory that has a Git repository, or that folder itself. */
function findProject(from) {
  for (let folder = from; ; folder = dirname(folder)) {
    if (existsSync(resolve(folder, '.git'))) return folder
    if (dirname(folder) === folder) return from
  }
}
export const repository = realpathSync(findProject(process.cwd()))
export class Refused extends Error {}
export const refuse = (message) => {
  throw new Refused(message)
}

/** Parse NAME=value lines as data. The file is never executed by a shell. */
export function parseEnv(text) {
  const values = new Map()
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/)
    if (match) values.set(match[1], match[2].trim())
  }
  return values
}
export function secret(...names) {
  if (repository === realpathSync(homedir())) refuse('Run this from a project folder, not from the home folder.')
  const file = resolve(repository, '.env')
  if (!existsSync(file)) refuse('The project has no .env file.')
  if (statSync(file).mode & 0o077) refuse('The .env file is readable by others. Run chmod 600 on it.')
  const values = parseEnv(readFileSync(file, 'utf8'))
  return names.map((name) => values.get(name) || refuse(`${name} is empty in the .env file.`))
}

/** Keep every written path inside the repository, also through links. */
export function inside(path) {
  const target = resolve(path)
  let parent = dirname(target)
  while (!existsSync(parent)) parent = dirname(parent)
  const real = resolve(realpathSync(parent), relative(parent, target))
  const from = relative(repository, real)
  if (!from || from.startsWith('..') || isAbsolute(from)) refuse('Choose an output path inside the project.')
  if (/(^|\/)\.(env|git)/.test(from)) refuse('That path is reserved.')
  if (existsSync(target)) refuse('The output file already exists. Choose a new name.')
  return target
}

/** HTTPS only, named hosts only, no redirects to other hosts, bounded size and time. */
export async function request(url, { hosts, limit = 1 << 20, hops = 3, ...options }) {
  const target = new URL(url)
  if (target.protocol !== 'https:' || target.username || target.port || !hosts.includes(target.hostname))
    refuse(`Refused to contact ${target.hostname}.`)
  const response = await fetch(target, { ...options, redirect: 'manual', signal: AbortSignal.timeout(120000) })
  if (response.status >= 300 && response.status < 400) {
    const next = response.headers.get('location')
    if (!next || !hops || (options.method ?? 'GET') !== 'GET') refuse('Unexpected redirect.')
    return request(new URL(next, target), { hosts, limit, hops: hops - 1, ...options })
  }
  const chunks = []
  let size = 0
  for await (const chunk of response.body ?? []) {
    size += chunk.length
    if (size > limit) refuse('The response is larger than allowed.')
    chunks.push(chunk)
  }
  const body = Buffer.concat(chunks)
  if (!response.ok) refuse(`${target.hostname} answered ${response.status}.`)
  return body
}

export function main(run) {
  run().catch((reason) => {
    // Unknown errors can carry request details, so only their type is shown.
    console.error(reason instanceof Refused ? reason.message : `Stopped: ${reason?.name ?? 'error'}.`)
    process.exitCode = 1
  })
}
