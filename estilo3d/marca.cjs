// node marca.cjs [perfil|banner|todo]  -> ../marca/{perfil_final.png,prueba_final.jpg,banner.png}
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const raiz = __dirname, salida = path.join(raiz, '../marca');
const FUENTE = '/usr/share/fonts/opentype/inter/Inter-Black.otf';

const ESCENA = `
import { THREE, V } from '/lib/base.js';
import { libroVivo } from '/lib/libro_vivo.js';
import { crearPost } from '/lib/post.js';
// rec: caja (px) donde encajar la silueta; circulo: radio relativo al del recorte redondo
function render(W, H, { circulo, rec, halo }) {
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const sc = new THREE.Scene();
  const cv = document.createElement('canvas'); cv.width = W / 2; cv.height = H / 2; const c = cv.getContext('2d');
  c.fillStyle = '#316a70'; c.fillRect(0, 0, W / 2, H / 2);
  const [hx, hy, hr] = halo.map(v => v / 2), h = c.createRadialGradient(hx, hy, hr * 0.1, hx, hy, hr);
  h.addColorStop(0, '#e29a4e'); h.addColorStop(0.45, '#b37844'); h.addColorStop(0.75, '#57695c'); h.addColorStop(1, '#316a70');
  c.fillStyle = h; c.fillRect(0, 0, W / 2, H / 2);
  const bg = new THREE.CanvasTexture(cv); bg.colorSpace = THREE.SRGBColorSpace; sc.background = bg;
  const libro = libroVivo(); libro.abrir(1); libro.ojos(1); sc.add(libro.g); libro.g.rotation.y = 0.36;
  const luz = (col, i, p, sombra) => { const l = new THREE.DirectionalLight(col, i); l.position.set(...p); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); l.shadow.normalBias = 0.02; } sc.add(l); };
  sc.add(new THREE.HemisphereLight(0xaec4ff, 0x30190c, 1.0));
  luz(0xffe2c4, 2.4, [-3, 5, 5], true); luz(0xffa050, 5, [4.5, 2.5, -3]); luz(0x60e0e8, 4, [-5, 1.5, -2.5]); luz(0xffd0a0, 2.5, [0, 5, -4]); luz(0xffd8c0, 1.2, [-6, 1, 2]);
  const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 100), el = 0.36, dist = 12;
  cam.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  libro.mirar(cam.position);
  sc.updateMatrixWorld(true);
  // silueta proyectada, en px desde el centro
  const pts = [], v = V();
  sc.traverseVisible(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position; if (!a) return; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).project(cam); if (isFinite(v.x)) pts.push([v.x * W / 2, -v.y * H / 2]); } });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, z, tx = W / 2, ty = H / 2;
  if (circulo) {
    const radio = () => { let m = 0; for (const [x, y] of pts) m = Math.max(m, Math.hypot(x - cx, y - cy)); return m; };
    let paso = 40; for (let k = 0; k < 60 && paso > 0.3; k++) { let mejor = radio(), m = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { cx += dx * paso; cy += dy * paso; const q = radio(); if (q < mejor) { mejor = q; m = [cx, cy]; } cx -= dx * paso; cy -= dy * paso; } if (m) [cx, cy] = m; else paso /= 2; }
    z = circulo * W / 2 / radio();
  } else { z = Math.min(rec.w / (x1 - x0), rec.h / (y1 - y0)); tx = rec.x + rec.w / 2; ty = rec.y + rec.h / 2; }
  cam.zoom = z; cam.updateProjectionMatrix();
  cam.setViewOffset(W, H, cx * z - (tx - W / 2), cy * z - (ty - H / 2), W, H);
  console.warn('silueta', Math.round((x1 - x0) * z), 'x', Math.round((y1 - y0) * z), 'en', W, H);
  crearPost(r, W, H)(sc, cam, { foco: dist - 1, apert: 0.3, expo: 1.08, bloom: 0.035, cuadro: 3 });
  return r.domElement;
}
window.perfil = () => render(1600, 1600, { circulo: 0.975, halo: [800, 760, 900] }).toDataURL('image/png');
window.banner = async () => {
  const f = new FontFace('InterBlack', 'url(/inter.otf)'); await f.load(); document.fonts.add(f);
  const W = 2560, H = 1440, gl = render(W, H, { rec: { x: 530, y: 514, w: 540, h: 412 }, halo: [800, 720, 620] });
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.drawImage(gl, 0, 0);
  // velo detrás del texto para contraste
  const g = c.createLinearGradient(700, 0, 1600, 0); g.addColorStop(0, 'rgba(6,26,30,0)'); g.addColorStop(1, 'rgba(6,26,30,.55)'); c.fillStyle = g; c.fillRect(700, 0, W - 700, H);
  const x = 1110, ancho = 920;
  c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  const ajustar = (t, max) => { let s = max; do { c.font = s + 'px InterBlack'; s--; } while (c.measureText(t).width > ancho && s > 20); };
  ajustar('CUENTOS QUE', 150); c.fillStyle = '#f7efdc'; c.fillText('CUENTOS QUE', x, 660);
  ajustar('MUERDEN', 200); c.fillStyle = '#ffb14a'; c.fillText('MUERDEN', x, 820);
  const sub = 'Un cuento de terror cada noche · 21:00 🇦🇷'; let s = 48; do { c.font = s + 'px InterBlack, "Noto Color Emoji"'; s--; } while (c.measureText(sub).width > ancho); c.fillStyle = '#e8eeea'; c.fillText(sub, x, 898);
  return cv.toDataURL('image/png');
};
window.listo = true;
`;
const HTML = `<!doctype html><body><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/_marca.js"></script>`;
const srv = http.createServer((q, r) => {
  if (q.url === '/') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(HTML); }
  if (q.url === '/_marca.js') { r.setHeader('content-type', 'text/javascript; charset=utf-8'); return r.end(ESCENA); }
  r.setHeader('content-type', q.url.endsWith('.otf') ? 'font/otf' : 'text/javascript');
  fs.createReadStream(q.url === '/inter.otf' ? FUENTE : path.join(raiz, q.url)).on('error', () => { r.statusCode = 404; r.end(); }).pipe(r);
});
// hoja de prueba: recorte circular a 400, 98 y 48 px sobre blanco y negro
const PRUEBA = `
from PIL import Image, ImageDraw
import sys
im = Image.open(sys.argv[1]).convert('RGB'); S = Image.new('RGB', (1400, 480), 'white'); ImageDraw.Draw(S).rectangle([700, 0, 1400, 480], fill='black')
for col in range(2):
    for t, dx in [(400, 0), (98, 440), (48, 580)]:
        m = Image.new('L', (t * 4, t * 4), 0); ImageDraw.Draw(m).ellipse([0, 0, t * 4 - 1, t * 4 - 1], fill=255)
        S.paste(im.resize((t, t), Image.LANCZOS), (col * 700 + 20 + dx, 40 + (400 - t) // 2), m.resize((t, t), Image.LANCZOS))
S.save(sys.argv[2], quality=93)
im.save(sys.argv[1], optimize=True)
`;
srv.listen(0, '127.0.0.1', async () => {
  const cual = process.argv[2] || 'todo'; fs.mkdirSync(salida, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [nom, fn] of [['perfil', 'perfil_final.png'], ['banner', 'banner.png']]) {
    if (cual !== 'todo' && cual !== nom) continue;
    const p = await b.newPage(); p.setDefaultTimeout(0); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.text().startsWith('silueta')) console.log(m.text()); });
    await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.listo', null, { timeout: 60000 });
    const u = await p.evaluate((n) => window[n](), nom); fs.writeFileSync(path.join(salida, fn), Buffer.from(u.split(',')[1], 'base64')); await p.close();
    if (nom === 'perfil') execFileSync('python3', ['-I', '-c', PRUEBA, path.join(salida, fn), path.join(salida, 'prueba_final.jpg')]);
    else execFileSync('python3', ['-I', '-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[1], optimize=True)', path.join(salida, fn)]);
  }
  await b.close(); srv.close();
});
