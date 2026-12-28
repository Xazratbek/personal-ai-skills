import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test, { after } from 'node:test'
import { fileURLToPath } from 'node:url'

// Every test runs in a throwaway project, so no real secret or file is touched.
const start = process.cwd()
const project = realpathSync(mkdtempSync(join(tmpdir(), 'film project ')))
spawnSync('git', ['init', '-q', project])
writeFileSync(join(project, 'README.md'), 'x')
process.chdir(project)
const { inside, parseEnv, Refused, repository, request, secret } = await import('../scripts/lib.mjs')
const { review, stills } = await import('../scripts/review.mjs')
after(() => {
  process.chdir(start)
  rmSync(project, { recursive: true, force: true })
})

test('secrets are parsed as data, need a private file and are never executed', () => {
  assert.deepEqual([...parseEnv('# note\nKEY=$(touch /tmp/pwned)`id`\nbad name=1\nexport X=2\n')], [['KEY', '$(touch /tmp/pwned)`id`']])
  assert.throws(() => secret('KEY'), /no \.env/)
  const file = join(project, '.env')
  writeFileSync(file, 'KEY=value\n')
  chmodSync(file, 0o644)
  assert.throws(() => secret('KEY'), /chmod 600/)
  chmodSync(file, 0o600)
  assert.deepEqual(secret('KEY'), ['value'])
  assert.throws(() => secret('OTHER'), /empty/)
})
test('writes stay inside the project, also through links, and never overwrite', () => {
  assert.equal(repository, project)
  const away = mkdtempSync(join(tmpdir(), 'away-'))
  symlinkSync(away, join(project, 'link'))
  for (const path of ['/etc/x.wav', join(project, '../x.wav'), join(project, 'link/x.wav'), join(project, '.env'), join(project, '.git/hooks/x'), join(project, 'README.md')])
    assert.throws(() => inside(path), Refused, path)
  assert.equal(inside(join(project, 'audio/new.wav')), join(project, 'audio/new.wav'))
  rmSync(away, { recursive: true })
})
test('requests refuse other hosts, plain HTTP, ports and credentials', async () => {
  const hosts = ['api.openverse.org']
  for (const url of ['https://evil.example/', 'http://api.openverse.org/', 'https://api.openverse.org:8443/', 'https://a:b@api.openverse.org/', 'https://api.openverse.org.evil.example/', 'file:///etc/passwd'])
    await assert.rejects(request(url, { hosts }), Refused, url)
})
test('the review names still stretches, reads sound and refuses to overwrite a sheet', () => {
  assert.deepEqual(stills('freeze_start: 1.5\nfreeze_end: 3\nfreeze_start: 4', 5), [{ from: 1.5, to: 3 }, { from: 4, to: 5 }])
  mkdirSync(join(project, 'out'))
  const film = join(project, 'out/film.mp4')
  const graph = 'testsrc2=s=320x568:r=30:d=2[a];color=c=yellow:s=320x568:r=30:d=2.5[b];[a][b]concat=n=2:v=1:a=0[v]'
  const made = spawnSync('ffmpeg', ['-v', 'error', '-filter_complex', graph, '-f', 'lavfi', '-i', 'sine=f=440:d=4.5', '-map', '[v]', '-map', '0:a', '-pix_fmt', 'yuv420p', film], { encoding: 'utf8' })
  assert.equal(made.status, 0, made.stderr)
  const sheet = join(project, 'out/sheet.jpg')
  const found = review(film, sheet)
  assert.equal(found.size, '320x568')
  assert.match(found.still[0], /^2\.0-/)
  assert.match(found.loudness, /LUFS$/)
  assert(existsSync(sheet))
  assert.throws(() => review(film, sheet))
})
test('the gate passes here and catches a leaked key without printing it', () => {
  const gate = fileURLToPath(new URL('../scripts/check.mjs', import.meta.url))
  const run = () => spawnSync(process.execPath, [gate], { cwd: project, encoding: 'utf8' })
  writeFileSync(join(project, '.gitignore'), '.env\n')
  assert.equal(run().status, 0, run().stdout)
  const value = 'a1b2c3d4e5f6g7h8i9j0k1l2'
  writeFileSync(join(project, '.env'), `DEMO_API_KEY=${value}\n`)
  writeFileSync(join(project, 'notes.txt'), value)
  spawnSync('git', ['-C', project, 'add', 'notes.txt'])
  const { status, stdout } = run()
  assert.equal(status, 1)
  assert.match(stdout, /DEMO_API_KEY appears in a tracked file/)
  assert(!stdout.includes(value))
})
