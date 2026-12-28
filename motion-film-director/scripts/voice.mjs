/** English narration in one continuous take. Only the script text and style leave this computer. */
import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { inside, main, refuse, request, secret } from './lib.mjs'

const hosts = ['generativelanguage.googleapis.com']
main(async () => {
  const { values: o } = parseArgs({
    options: {
      text: { type: 'string' }, out: { type: 'string' }, style: { type: 'string', default: 'relaxed, warm and direct, like telling a friend' },
      voice: { type: 'string', default: 'Puck' }, model: { type: 'string', default: 'gemini-3.8-flash-tts' },
    },
  })
  if (!o.text || !o.out) refuse('Use --text script.txt --out voice.wav')
  if (!/^[a-z0-9.-]+-tts$/.test(o.model) || !/^[A-Za-z_-]{2,40}$/.test(o.voice)) refuse('Check the voice and model names.')
  const text = readFileSync(o.text, 'utf8').trim()
  if (!text || text.length > 4000) refuse('Use a script of 1 to 4000 characters.')
  const out = inside(o.out)
  const [key] = secret('GEMINI_API_KEY')
  const body = await request(`https://${hosts[0]}/v1beta/interactions`, {
    hosts,
    limit: 64 << 20,
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      model: o.model,
      input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: o.style.slice(0, 300) }] }] }],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: o.voice }] },
    }),
  })
  const audio = (JSON.parse(body).steps ?? [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === 'audio')
    .at(-1)
  if (!audio?.data) refuse('Gemini returned no audio.')
  const sound = Buffer.from(audio.data, 'base64')
  if (sound.toString('latin1', 0, 4) !== 'RIFF') refuse(`Expected a WAV file and received ${String(audio.mime_type).slice(0, 40)}.`)
  writeFileSync(out, sound, { flag: 'wx' })
  console.log(`Saved ${o.out}. ${o.model}, ${o.voice}, ${sound.length} bytes.`)
})
