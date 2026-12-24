// texturas procedurales en canvas y materiales PBR (nada de colores planos)
import { THREE, azar } from './base.js';
const R = azar(99);
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, color = true, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const hex = c => '#' + new THREE.Color(c).getHexString();
function moteado(g, w, h, n, a, r0 = 1, r1 = 3) {
  for (let i = 0; i < n; i++) { g.fillStyle = R() < 0.5 ? `rgba(0,0,0,${a * R()})` : `rgba(255,240,220,${a * R() * 0.7})`; g.beginPath(); g.arc(R() * w, R() * h, r0 + R() * (r1 - r0), 0, 7); g.fill(); }
}
function manchas(g, w, h, n, a, r) {
  for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, q = r * (0.4 + R()); const gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(25,12,5,${a * R()})`); gr.addColorStop(1, 'rgba(25,12,5,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
}
const mat = (o) => new THREE.MeshStandardMaterial(o);

export function madera(base = '#7a4a2c', { tablas = 0, rep = 1, rug = 0.55 } = {}) {
  const [c, g] = lienzo(512, 512); g.fillStyle = hex(base); g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 230; i++) {
    const x = R() * 512; g.strokeStyle = R() < 0.6 ? `rgba(30,12,4,${0.1 + R() * 0.35})` : `rgba(220,160,100,${R() * 0.18})`; g.lineWidth = 0.6 + R() * 3;
    g.beginPath(); const f = R() * 6, am = 2 + R() * 7; for (let y = 0; y <= 512; y += 16) g.lineTo(x + Math.sin(y / 512 * Math.PI * 4 + f) * am, y); g.stroke();
  }
  for (let i = 0; i < 6; i++) { const x = R() * 512, y = R() * 512; for (let k = 6; k > 0; k--) { g.strokeStyle = `rgba(35,14,4,${0.25 + R() * 0.2})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, k * 2.2, k * 6, 0, 0, 7); g.stroke(); } }
  if (tablas) for (let i = 0; i < tablas; i++) { const x = i * 512 / tablas; g.fillStyle = 'rgba(8,3,0,.85)'; g.fillRect(x, 0, 4, 512); const y = R() * 512; g.fillRect(x, y, 512 / tablas, 3); g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,210,160'},${R() * 0.12})`; g.fillRect(x, 0, 512 / tablas, 512); g.fillStyle = 'rgba(20,10,5,.9)'; for (const q of [14, 498]) { g.beginPath(); g.arc(x + 512 / tablas / 2, (y + q) % 512, 3, 0, 7); g.fill(); } }
  moteado(g, 512, 512, 1800, 0.22, 0.5, 2); manchas(g, 512, 512, 14, 0.4, 90);
  const t = tex(c, true, rep, rep);
  return mat({ map: t, bumpMap: tex(c, false, rep, rep), bumpScale: 1.2, roughness: rug });
}
export function tela(base = '#6b3b46', { rep = 3, patron = null, p2 = '#d9c3a0', hilo = 4 } = {}) {
  const [c, g] = lienzo(256, 256); g.fillStyle = hex(base); g.fillRect(0, 0, 256, 256);
  if (patron === 'rayas') { g.fillStyle = hex(p2); for (let x = 0; x < 256; x += 42) { g.fillRect(x, 0, 14, 256); g.fillRect(x + 20, 0, 3, 256); } }
  if (patron === 'lunares') { g.fillStyle = hex(p2); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 8, y * 32 + 16, 4, 0, 7); g.fill(); } }
  if (patron === 'flores') for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const cx = x * 51 + (y % 2) * 25 + 12, cy = y * 51 + 25; g.fillStyle = hex(p2); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(cx + Math.cos(k * 1.26) * 6, cy + Math.sin(k * 1.26) * 6, 5, 0, 7); g.fill(); } g.fillStyle = '#c9962f'; g.beginPath(); g.arc(cx, cy, 3.5, 0, 7); g.fill(); }
  if (patron === 'cuadros') { g.fillStyle = 'rgba(0,0,0,.3)'; for (let x = 0; x < 256; x += 64) { g.fillRect(x, 0, 26, 256); g.fillRect(0, x, 256, 26); } g.fillStyle = hex(p2); g.globalAlpha = .5; for (let x = 44; x < 256; x += 64) { g.fillRect(x, 0, 4, 256); g.fillRect(0, x, 256, 4); } g.globalAlpha = 1; }
  const [b, h] = lienzo(256, 256); h.fillStyle = '#808080'; h.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += hilo) { h.fillStyle = 'rgba(255,255,255,.55)'; h.fillRect(i, 0, hilo / 2, 256); h.fillStyle = 'rgba(0,0,0,.45)'; h.fillRect(0, i, 256, hilo / 2); g.fillStyle = `rgba(0,0,0,${0.08 + R() * 0.1})`; g.fillRect(0, i, 256, 1); g.fillStyle = `rgba(255,235,210,${R() * 0.07})`; g.fillRect(i, 0, 1, 256); }
  moteado(g, 256, 256, 900, 0.2, 0.5, 1.6); manchas(g, 256, 256, 6, 0.3, 70);
  return new THREE.MeshPhysicalMaterial({ map: tex(c, true, rep, rep), bumpMap: tex(b, false, rep, rep), bumpScale: 0.9, roughness: 0.93, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color(base).multiplyScalar(1.6), side: THREE.DoubleSide });
}
// colcha de retazos: parches distintos con costuras
export function retazos() {
  const [c, g] = lienzo(1024, 1024); const [b, h] = lienzo(1024, 1024); h.fillStyle = '#909090'; h.fillRect(0, 0, 1024, 1024);
  const col = ['#8e3f45', '#b98a4a', '#46606b', '#77713f', '#a8627a', '#c9b695', '#5a4672', '#9a5536'];
  const n = 6, s = 1024 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = col[(x * 3 + y * 5 + (R() * 3 | 0)) % col.length]; g.fillStyle = k; g.fillRect(x * s, y * s, s, s); const q = R() * 4 | 0;
    g.save(); g.beginPath(); g.rect(x * s, y * s, s, s); g.clip(); g.fillStyle = 'rgba(245,225,190,.45)'; g.strokeStyle = g.fillStyle;
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const px = x * s + i * s / 6 + (j % 2) * 14, py = y * s + j * s / 6; if (q === 0) { g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill(); } else if (q === 1 && i === 0) g.fillRect(x * s, py, s, 7); else if (q === 2) { g.lineWidth = 3; g.beginPath(); g.moveTo(px - 8, py); g.lineTo(px + 8, py); g.moveTo(px, py - 8); g.lineTo(px, py + 8); g.stroke(); } }
    g.restore();
    const gr = h.createRadialGradient(x * s + s / 2, y * s + s / 2, 5, x * s + s / 2, y * s + s / 2, s * .72); gr.addColorStop(0, '#e8e8e8'); gr.addColorStop(1, '#505050'); h.fillStyle = gr; h.fillRect(x * s, y * s, s, s);
  }
  for (let i = 0; i <= n; i++) { g.fillStyle = 'rgba(20,8,8,.75)'; g.fillRect(i * s - 4, 0, 8, 1024); g.fillRect(0, i * s - 4, 1024, 8); g.strokeStyle = '#e8d8b0'; g.lineWidth = 3; g.setLineDash([11, 9]); for (const d of [-13, 13]) { g.beginPath(); g.moveTo(i * s + d, 0); g.lineTo(i * s + d, 1024); g.moveTo(0, i * s + d); g.lineTo(1024, i * s + d); g.stroke(); } g.setLineDash([]); }
  for (let y = 0; y < 1024; y += 5) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y, 1024, 2); g.fillRect(y, 0, 1, 1024); h.fillStyle = 'rgba(0,0,0,.18)'; h.fillRect(0, y, 1024, 2); }
  moteado(g, 1024, 1024, 5000, 0.2, 0.6, 2); manchas(g, 1024, 1024, 20, 0.35, 120);
  return new THREE.MeshPhysicalMaterial({ map: tex(c), bumpMap: tex(b, false), bumpScale: 2.5, roughness: 0.95, sheen: 0.4, sheenColor: new THREE.Color('#aa8877'), side: THREE.DoubleSide });
}
export function papel(base = '#3d4a55', dibujo = '#8a7a52', { rep = 0.5 } = {}) {
  const [c, g] = lienzo(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, 0, 26, 512); g.fillStyle = dibujo; g.globalAlpha = .35; g.fillRect(x + 28, 0, 2, 512); g.globalAlpha = 1; }
  const motivo = (x, y) => { g.save(); g.translate(x, y); g.fillStyle = dibujo; g.strokeStyle = dibujo; g.globalAlpha = .6; g.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, 13, 5, 11, 0, 0, 7); g.fill(); g.beginPath(); g.arc(12, 16, 9, 2.6, 5.6); g.stroke(); }
    g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fillStyle = base; g.fill(); g.restore(); };
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) motivo(x * 128 + (y % 2) * 64, y * 128);
  moteado(g, 512, 512, 2500, 0.16, 0.5, 2); manchas(g, 512, 512, 22, 0.55, 110);
  for (let i = 0; i < 9; i++) { let x = R() * 512, y = R() * 512; g.strokeStyle = 'rgba(10,5,0,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += R() * 30 - 15; y += R() * 26; g.lineTo(x, y); } g.stroke(); }
  return mat({ map: tex(c, true, rep, rep), bumpMap: tex(c, false, rep, rep), bumpScale: 0.6, roughness: 0.92 });
}
// pintura descascarada sobre madera
export function pintura(base = '#56706a', { rep = 0.5, desgaste = 70 } = {}) {
  const [c, g] = lienzo(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,250,230'},${R() * 0.05})`; g.fillRect(R() * 512, R() * 512, 2 + R() * 4, 30 + R() * 120); }
  for (let i = 0; i < desgaste; i++) { let x = R() * 512, y = R() * 512; g.fillStyle = R() < .5 ? '#4a3022' : '#8b7355'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x + Math.cos(k * .7) * (3 + R() * 14), y + Math.sin(k * .7) * (3 + R() * 22)); g.fill(); }
  moteado(g, 512, 512, 2000, 0.2, 0.5, 2); manchas(g, 512, 512, 20, 0.45, 100);
  return mat({ map: tex(c, true, rep, rep), bumpMap: tex(c, false, rep, rep), bumpScale: 1.5, roughness: 0.62 });
}
let _grano;
function grano() {
  if (_grano) return _grano; const [c, g] = lienzo(256, 256); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); moteado(g, 256, 256, 5000, 0.5, 0.6, 2.2);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(0,0,0,${R() * .2})`; g.beginPath(); g.arc(R() * 256, R() * 256, 4 + R() * 12, 0, R() * 3); g.stroke(); }
  return (_grano = tex(c, false, 3, 3));
}
// arcilla / fieltro: piel de muñeco
export const arcilla = (color, { rough = 0.68, bump = 0.7, vc = false, sheen = 0.25 } = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, bumpMap: grano(), bumpScale: bump, vertexColors: vc, sheen, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffb099) });
export function fieltro(color, { rep = 2 } = {}) {
  const [c, g] = lienzo(256, 256); g.fillStyle = hex(color); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { g.strokeStyle = R() < .5 ? `rgba(0,0,0,${R() * .22})` : `rgba(255,230,220,${R() * .14})`; const x = R() * 256, y = R() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 9 - 4, y + R() * 9 - 4); g.stroke(); }
  return new THREE.MeshPhysicalMaterial({ map: tex(c, true, rep, rep), bumpMap: tex(c, false, rep, rep), bumpScale: 1.5, roughness: 0.96, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color(color).multiplyScalar(1.8) });
}
export function alfombra(base = '#5e1f24', borde = '#b59455', { largo = false } = {}) {
  const w = 512, h = largo ? 2048 : 640; const [c, g] = lienzo(w, h); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const marco = (m, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(m, m, w - m * 2, h - m * 2); };
  marco(16, borde, 14); marco(40, '#1d2b3a', 26); marco(66, borde, 6);
  for (let t = 40; t < h - 40; t += 46) for (const x of [40, w - 40]) { g.fillStyle = borde; g.save(); g.translate(x, t); g.rotate(.785); g.fillRect(-7, -7, 14, 14); g.restore(); }
  const n = largo ? 7 : 1;
  for (let k = 0; k < n; k++) { const cy = largo ? (k + .5) * h / n : h / 2; for (let r = 6; r > 0; r--) { g.fillStyle = [borde, '#1d2b3a', base, '#8a3a30'][r % 4]; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, q = r * 24 * (i % 2 ? .78 : 1); g.lineTo(w / 2 + Math.cos(a) * q, cy + Math.sin(a) * q); } g.fill(); } }
  for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y, w, 1.5); g.fillRect(y % w, 0, 1.5, h); }
  moteado(g, w, h, largo ? 14000 : 6000, 0.3, 0.6, 2.2); manchas(g, w, h, 20, 0.5, 120);
  return mat({ map: tex(c), bumpMap: tex(c, false), bumpScale: 3, roughness: 0.98 });
}
export function ladrillo() {
  const [c, g] = lienzo(512, 512); g.fillStyle = '#2b2420'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 10; y++) for (let x = -1; x < 6; x++) { g.fillStyle = `hsl(${8 + R() * 14},${35 + R() * 20}%,${18 + R() * 16}%)`; g.beginPath(); g.roundRect(x * 102 + (y % 2) * 51 + 4, y * 51 + 4, 92 + R() * 5, 40 + R() * 5, 8); g.fill(); }
  moteado(g, 512, 512, 4000, 0.35, 0.6, 2.5); manchas(g, 512, 512, 16, 0.6, 130);
  return mat({ map: tex(c, true, 0.5, 0.5), bumpMap: tex(c, false, 0.5, 0.5), bumpScale: 4, roughness: 0.93 });
}
export function cuadro(seed) {
  const [c, g] = lienzo(256, 320); const r = azar(seed); const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#4a4636'); gr.addColorStop(1, '#1b140f'); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#17110d'; g.beginPath(); g.ellipse(128, 300, 90, 100, 0, 0, 7); g.fill(); g.fillStyle = '#b7a283'; g.beginPath(); g.ellipse(128, 140, 46, 60, (r() - .5) * .3, 0, 7); g.fill();
  g.fillStyle = '#120c08'; g.beginPath(); g.ellipse(128, 98, 52, 34, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 17, 138, 8, 0, 7); g.fill(); } g.fillRect(115, 174, 26, 3);
  moteado(g, 256, 320, 1500, 0.35, 0.5, 2); manchas(g, 256, 320, 10, 0.7, 80);
  return mat({ map: tex(c), roughness: 0.75 });
}
export function textura(w, h, pintar, color = true) { const [c, g] = lienzo(w, h); pintar(g, w, h); return tex(c, color); }
export const brillo = (color, i = 3) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: i });
export const metal = (color = 0xb08d4f, rough = 0.38) => mat({ color, roughness: rough, metalness: 0.85, bumpMap: grano(), bumpScale: 0.8 });
export const negro = new THREE.MeshBasicMaterial({ color: 0x000000 });
