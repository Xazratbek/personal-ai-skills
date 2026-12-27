// Offline Three.js projection. Resolve packages in the production project.
const fs = require('node:fs');
const path = require('node:path');
const local = require('node:module').createRequire(path.resolve('package.json'));
const T = local('three');
const sharp = local('sharp');
const compile = require('../scene-to-prompt/prompts.cjs');
const [input,out] = process.argv.slice(2);
const scene = JSON.parse(fs.readFileSync(input,'utf8'));
const brief = compile(scene);
const vec = a => new T.Vector3(...a);
const lerp = (a,b,t) => vec(a).lerp(vec(b || a),t);
const faces = [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
function frame({camera:c,objects,frames,id},i) {
  const u = i/Math.max(1,frames-1), t = u*u*(3-2*u);
  const cam = new T.PerspectiveCamera(c.fov,16/9,0.01,10000);
  cam.position.copy(lerp(c.from,c.to,t));
  cam.lookAt(vec(c.target));
  cam.updateMatrixWorld();
  const polygons = [];
  for (const o of objects) {
    const center = lerp(o.from,o.to,t);
    const corners = Array.from({length:8},(_,j)=> {
      const p = vec(o.size.map((n,k)=> n*((j>>k & 1)-0.5))).add(center).project(cam);
      if (!(p.z>=-1 && p.z<=1)) throw Error(id+' frame '+i+' crosses clipping plane: '+o.name);
      return p;
    });
    faces.forEach((indices,k)=>{
      const axis = 2 - Math.floor(k/2);
      const side = k%2 ? 1 : -1;
      const eye = cam.position.getComponent(axis) - center.getComponent(axis);
      if (side*eye <= o.size[axis]/2) return;
      const points = indices.map(j=>corners[j]);
      const xy = points.map(p=>[(480*(1+p.x)).toFixed(2),(270*(1-p.y)).toFixed(2)]).join(' ');
      const color = new T.Color(o.color).multiplyScalar([.45,.85,.25,1.3,.4,.58][k]).getHexString();
      polygons.push({z:points.reduce((a,p)=>a+p.z,0),svg:'<polygon points="'+xy+'" fill="#'+color+'" stroke="#152836" stroke-width="0.6"/>'});
    });
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#15273e"/><stop offset="1" stop-color="#91aeb4"/></linearGradient></defs><rect width="960" height="540" fill="url(#sky)"/>'+
    polygons.sort((a,b)=>b.z-a.z).map(p=>p.svg).join('')+'</svg>';
}
async function render() {
  fs.mkdirSync(out);
  const file = name=>path.join(out,name);
  fs.writeFileSync(file('prompts.txt'),brief);
  fs.copyFileSync(input,file('scene.json'));
  let n=0;
  for (const shot of scene.shots) {
    for (let i=0;i<shot.frames;i++) {
      await sharp(Buffer.from(frame(shot,i))).png().toFile(file(String(n++).padStart(6,'0')+'.png'));
    }
  }
  fs.writeFileSync(file('index.html'),`<!doctype html><meta charset="utf-8"><title>Shot review</title>
<style>body{max-width:960px;margin:5vh auto;background:#111923;color:white;font:16px system-ui}img,input{width:100%}a{color:#ffc351}</style>
<img id="view" src="000000.png" alt="3D layout"><input aria-label="Frame" id="pos" type="range" min="0" max="${n-1}" value="0">
<output id="time">0</output> · <a href="scene.json" download>Scene JSON</a> · <a href="prompts.txt">Shot prompts</a>
<script>const s=document.querySelector('input');s.oninput=()=>{document.querySelector('img').src=s.value.padStart(6,'0')+'.png';document.querySelector('output').value='Frame '+s.value+' / '+(s.value/${scene.fps}).toFixed(3)+' s'}</script>`);
  require('node:child_process').execFileSync('ffmpeg',['-nostdin','-v','error','-n','-framerate',String(scene.fps),'-i','%06d.png','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart','preview.mp4'],{cwd:out});
}
render().catch(e=>{console.error(e.message);process.exitCode=1});
