/** Draw a contact sheet of a finished film and list what a still picture hides. Local only, changes nothing. */
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const run = (command, args) => {
  const done = spawnSync(command, args, { encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 26 })
  if (done.status !== 0) throw new Error(`${command} could not read the film.`)
  return done
}

/** Stretches in which the picture practically stands still. */
export function stills(log, end) {
  const starts = [...log.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => Number(m[1]))
  const stops = [...log.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => Number(m[1]))
  return starts.map((from, i) => ({ from, to: stops[i] ?? end }))
}

export function review(file, sheet) {
  if (!existsSync(file)) throw new Error('The film does not exist.')
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,avg_frame_rate:format=duration', '-of', 'json', file]).stdout)
  const picture = probe.streams.find((s) => s.codec_type === 'video')
  if (!picture) throw new Error('The file has no picture.')
  const seconds = Number(probe.format.duration)
  const sound = probe.streams.some((s) => s.codec_type === 'audio')
  const frozen = run('ffmpeg', ['-nostdin', '-hide_banner', '-i', file, '-an', '-vf', 'scale=480:-2,freezedetect=n=0.0008:d=1', '-f', 'null', '-']).stderr
  const report = {
    size: `${picture.width}x${picture.height}`,
    rate: picture.avg_frame_rate,
    seconds: Math.round(seconds * 100) / 100,
    still: stills(frozen, seconds).map((s) => `${s.from.toFixed(1)}-${s.to.toFixed(1)} s`),
  }
  if (sound) {
    const meter = run('ffmpeg', ['-nostdin', '-hide_banner', '-i', file, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
    report.loudness = `${meter.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)?.[1]} LUFS`
    report.peak = `${meter.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]} dBTP`
  }
  const columns = picture.height > picture.width ? 10 : 5
  const count = Math.min(40, Math.max(columns, Math.ceil(seconds)))
  const filter = `fps=${count}/${seconds},scale=${picture.height > picture.width ? 240 : 460}:-1,tile=${columns}x${Math.ceil(count / columns)}:padding=5`
  run('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-i', file, '-vf', filter, '-frames:v', '1', '-update', '1', sheet])
  return { ...report, sheet }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [film, target] = process.argv.slice(2)
  if (!film) {
    console.error('Use: node scripts/review.mjs film.mp4 [new-sheet.jpg]')
    process.exit(1)
  }
  try {
    const file = resolve(film)
    const sheet = target ? resolve(target) : `${file.replace(/\.[^.]+$/, '')}-review.jpg`
    if (existsSync(sheet)) throw new Error(`The sheet already exists in ${dirname(sheet)}. Give a new name.`)
    console.log(JSON.stringify(review(file, sheet), null, 2))
  } catch (reason) {
    console.error(reason.message)
    process.exit(1)
  }
}
