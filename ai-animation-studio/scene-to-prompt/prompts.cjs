const fs = require('node:fs');
const vector = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
const positive = n => Number.isSafeInteger(n) && n > 0;
const label = s => typeof s === 'string' && s.trim();
function compile(scene) {
  const {fps,style,shots} = scene;
  if (!positive(fps) || !label(style) || !Array.isArray(shots) || !shots.length)
    throw Error('Expected fps, style and shots');
  let offset = 0;
  const ids = new Set();
  const seconds = n => (n/fps).toFixed(3);
  return shots.map(({id,frames,camera:c,objects,cues}) => {
    if (!label(id) || ids.has(id) || !positive(frames) || !vector(c?.from) ||
        !vector(c.to) || !vector(c.target) || !(Number.isFinite(c.fov) && c.fov>0 && c.fov<180) ||
        !label(c.move) || !Array.isArray(objects) || !objects.length || !Array.isArray(cues))
      throw Error('Invalid shot or camera '+id);
    ids.add(id);
    const lines = [id+' | starts at '+seconds(offset)+'s | duration '+seconds(frames)+'s',
      style, c.move+'. Vertical FOV '+c.fov+' degrees. Eye '+c.from+' to '+c.to+' looking at '+c.target+'.'];
    offset += frames;
    const names = new Set();
    for (const o of objects) {
      if (!label(o.name) || names.has(o.name) || !vector(o.from) ||
          (o.to !== undefined && !vector(o.to)) || !vector(o.size) || !o.size.every(n=>n>0) ||
          !/^#[0-9a-f]{6}$/i.test(o.color)) throw Error('Invalid object in '+id);
      names.add(o.name);
      lines.push(o.name+' at '+o.from+(o.to?' moving to '+o.to:' stationary'));
    }
    for (const [a,b,text] of cues) {
      if (!Number.isSafeInteger(a) || a<0 || !positive(b) || a>=b || b>frames || !label(text))
        throw Error('Invalid cue in '+id);
      lines.push(seconds(a)+'–'+seconds(b)+'s '+text);
    }
    return lines.join('\n');
  }).join('\n\n');
}
module.exports = compile;
if (require.main === module) console.log(compile(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))));
