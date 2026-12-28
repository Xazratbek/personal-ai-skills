/** Find and fetch openly licensed sounds. Each download is written to a credits file. */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { inside, main, refuse, request, secret } from './lib.mjs'

const api = ['api.openverse.org']
export const mediaHosts = ['cdn.freesound.org', 'freesound.org', 'upload.wikimedia.org']
export const licenses = ['cc0', 'pdm', 'by']

async function token() {
  const [id, value] = secret('OPENVERSE_CLIENT_ID', 'OPENVERSE_CLIENT_SECRET')
  const body = await request('https://api.openverse.org/v1/auth_tokens/token/', {
    hosts: api, method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: value }),
  })
  return JSON.parse(body).access_token ?? refuse('Openverse did not accept the credentials.')
}
const clean = (v) => String(v ?? '').replace(/[^\p{L}\p{N} .,'()&_-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 90)

main(async () => {
  const { values: o, positionals } = parseArgs({
    allowPositionals: true,
    options: { out: { type: 'string', default: 'audio/openverse' }, max: { type: 'string', default: '4' }, limit: { type: 'string', default: '12' } },
  })
  const [command, term] = positionals
  const headers = { authorization: `Bearer ${await token()}` }
  if (command === 'search' && term) {
    const query = new URLSearchParams({ q: term.slice(0, 120), license: licenses.join(','), page_size: String(Math.min(20, Number(o.limit) || 12)), source: 'freesound,wikimedia_audio' })
    const { results = [] } = JSON.parse(await request(`https://api.openverse.org/v1/audio/?${query}`, { hosts: api, headers, limit: 4 << 20 }))
    for (const r of results) {
      const seconds = (r.duration ?? 0) / 1000
      if (seconds && seconds > Number(o.max)) continue
      console.log([r.id, `${seconds.toFixed(2)} s`, `${r.license} ${r.license_version ?? ''}`.trim(), clean(r.title), clean(r.creator)].join('  |  '))
    }
    return
  }
  if (command === 'get' && /^[0-9a-f-]{36}$/.test(term ?? '')) {
    const r = JSON.parse(await request(`https://api.openverse.org/v1/audio/${term}/`, { hosts: api, headers }))
    if (!licenses.includes(r.license)) refuse(`License ${clean(r.license)} is not allowed.`)
    const extension = { mp3: 'mp3', ogg: 'ogg', oga: 'ogg', wav: 'wav', flac: 'flac' }[String(r.filetype ?? new URL(r.url).pathname.split('.').pop()).toLowerCase()]
    if (!extension) refuse('Unsupported sound type.')
    const name = `${clean(r.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${term.slice(0, 8)}.${extension}`
    const file = inside(join(o.out, name))
    mkdirSync(o.out, { recursive: true })
    writeFileSync(file, await request(r.url, { hosts: mediaHosts, limit: 20 << 20 }), { flag: 'wx' })
    const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', file], { encoding: 'utf8' })
    if (!/audio/.test(probe.stdout)) {
      rmSync(file)
      refuse('The download is not a readable sound. It was removed.')
    }
    const log = join(o.out, 'credits.json')
    const credits = existsSync(log) ? JSON.parse(readFileSync(log, 'utf8')) : []
    credits.push({ file: name, id: term, title: clean(r.title), creator: clean(r.creator), license: `${r.license} ${r.license_version ?? ''}`.trim(), licenseUrl: r.license_url, page: r.foreign_landing_url, source: r.source, added: new Date().toISOString().slice(0, 10) })
    writeFileSync(log, `${JSON.stringify(credits, null, 2)}\n`)
    console.log(`Saved ${join(o.out, name)}. ${r.license}, credit recorded.`)
    return
  }
  refuse('Use: sounds.mjs search "words" [--max seconds]  or  sounds.mjs get ID')
})
