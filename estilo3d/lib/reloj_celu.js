// reloj inteligente de muñeca y celular del episodio 123 (pantallas en canvas, animadas por t, deterministas)
import { THREE, mesh, grupo, caja, clamp, lerp } from './base.js';

const VERDE = '#43ff8e', ROJO = '#ff3b30', FUENTE = 'px "DejaVu Sans", sans-serif';
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t, g: c.getContext('2d') }; }
function texto(g, s, x, y, tam, color = '#fff', peso = 'bold ', ancho) { g.font = peso + tam + FUENTE; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y, ancho); }
function redondo(g, x, y, w, h, r, color) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = color; g.fill(); }
// línea de pulso de x0 a x1; n=0 chata; corre con t
function linea(g, x0, x1, y, alto, n, t, color, grosor) {
  g.strokeStyle = color; g.lineWidth = grosor; g.lineJoin = g.lineCap = 'round'; g.shadowColor = color; g.shadowBlur = grosor * 2; g.beginPath();
  const paso = clamp(16000 / Math.max(n, 1), 90, 260) * (x1 - x0) / 460, v = paso * n / 60;
  for (let x = x0; x <= x1; x += 2) {
    let a = 0;
    if (n > 0) { const f = ((((x + t * v) / paso) % 1) + 1) % 1; a = f < 0.08 ? 0.18 * Math.sin(f / 0.08 * Math.PI) : f > 0.16 && f < 0.22 ? -0.2 * Math.sin((f - 0.16) / 0.06 * Math.PI) : f >= 0.22 && f < 0.32 ? Math.sin((f - 0.22) / 0.1 * Math.PI) : f >= 0.32 && f < 0.39 ? -0.45 * Math.sin((f - 0.32) / 0.07 * Math.PI) : f > 0.55 && f < 0.72 ? 0.25 * Math.sin((f - 0.55) / 0.17 * Math.PI) : 0; }
    g.lineTo(x, y - a * alto);
  }
  g.stroke(); g.shadowBlur = 0;
}
function corazon(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.35); g.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); g.fill(); }
const material = tex => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.2, 1.2, 1.2), fog: false, toneMapped: false });

// ---------- reloj de muñeca ----------
// origen en el eje de la muñeca; el brazo corre por z (como brazo().mano: dedos +z), pantalla hacia +y, texto derecho con "arriba" = -z
export function relojMano({ r = 0.17, chico = 1 } = {}) {
  const g = new THREE.Group();
  const malla = new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.7, metalness: 0.2 });
  const ancho = chico < 1 ? 1 : 2; for (let i = -ancho; i <= ancho; i++) mesh(new THREE.TorusGeometry(r, chico < 1 ? 0.014 : 0.022, 8, 48), malla, [0, 0, i * (chico < 1 ? 0.022 : 0.036)], g);
  const cuerpo = grupo([0, r + 0.02 * chico, 0], g); cuerpo.scale.setScalar(chico);
  mesh(caja(0.36, 0.1, 0.42, 0.045), new THREE.MeshPhysicalMaterial({ color: 0x2a2c33, roughness: 0.25, metalness: 0.75 }), null, cuerpo);
  mesh(caja(0.04, 0.05, 0.11, 0.02), new THREE.MeshStandardMaterial({ color: 0x8a8d96, metalness: 0.8, roughness: 0.3 }), [0.19, 0, -0.06], cuerpo);
  const L = lienzo(256, 300), mp = material(L.t);
  mesh(new THREE.PlaneGeometry(0.31, 0.363), mp, [0, 0.052, 0], cuerpo, { r: [-Math.PI / 2, 0, 0], cast: false });
  const luz = new THREE.PointLight(0x40ff90, 0, 2.2, 1.8); luz.position.set(0, 0.3, 0); cuerpo.add(luz);
  let previo = '';
  // modo 'pulso' {n,t} | 'verde' {t} | 'apagado'; {luz} intensidad 0..1 (parpadeo de vibración)
  const pantalla = (modo = 'pulso', { n = 0, t = 0, luz: li = 1 } = {}) => {
    luz.intensity = modo === 'apagado' ? 0 : 0.8 * li; mp.color.setScalar(0.25 + 0.95 * li);
    const clave = modo + n + (modo === 'apagado' || (modo === 'pulso' && !n) ? '' : t.toFixed(3)); if (clave === previo) return; previo = clave;
    const { g: c } = L; c.fillStyle = modo === 'verde' ? '#0f7a3c' : '#04060a'; c.fillRect(0, 0, 256, 300);
    if (modo === 'pulso') { const col = n === '--' ? '#8a93a0' : n ? VERDE : ROJO; corazon(c, 50, 46, 22, col); texto(c, 'PULSO', 160, 48, 40, '#cfd6e0'); texto(c, String(n), 128, 150, n > 99 ? 120 : 160, '#fff'); linea(c, 12, 244, 252, 42, +n || 0, t, col, 9); }
    else if (modo === 'verde') { const gr = c.createRadialGradient(128, 150, 10, 128, 150, 180); gr.addColorStop(0, '#c8ffdc'); gr.addColorStop(.4, VERDE); gr.addColorStop(1, '#0c5c2e'); c.fillStyle = gr; c.fillRect(0, 0, 256, 300); corazon(c, 128, 110, 52, '#063a1d'); linea(c, 14, 242, 220, 50, 90, t, '#063a1d', 11); }
    L.t.needsUpdate = true;
  };
  pantalla('verde');
  return { g, pantalla, luz };
}

// ---------- celular ----------
const W = 540, H = 1100;
const LUGARES = ['PATIO', 'COCINA', 'PASILLO', 'PIEZA'];
const PUNTOS = [[270, 850], [150, 610], [330, 460], [270, 290]];
function barra(g) { texto(g, '3:00', 80, 46, 34, '#dfe6f0'); redondo(g, 438, 34, 62, 26, 6, '#5a6474'); redondo(g, 442, 38, 24, 18, 3, '#dfe6f0'); }
function corriendo(g, { t = 0, km = null } = {}) {
  g.fillStyle = '#071509'; g.fillRect(0, 0, W, H); barra(g);
  texto(g, 'SU RELOJ', W / 2, 130, 62, '#b8c4d0');
  // figurita que corre: piernas y brazos según t
  const f = t * 11, x = 270, y = 440 - Math.abs(Math.sin(f)) * 16;
  g.fillStyle = 'rgba(67,255,142,.13)'; g.beginPath(); g.arc(270, 440, 215 + 8 * Math.sin(t * 5), 0, 7); g.fill();
  g.strokeStyle = VERDE; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 40; g.shadowColor = VERDE; g.shadowBlur = 18;
  const seg = (x0, y0, a, l) => { const p = [x0 + Math.sin(a) * l, y0 + Math.cos(a) * l]; g.beginPath(); g.moveTo(x0, y0); g.lineTo(...p); g.stroke(); return p; };
  const cad = [x - 20, y + 40], hom = [x + 30, y - 75];
  g.beginPath(); g.moveTo(...cad); g.lineTo(...hom); g.stroke();
  for (const s of [0, Math.PI]) { const a = Math.sin(f + s) * 0.9; const rod = seg(...cad, a + 0.15, 100); seg(...rod, a - 0.5 - 0.7 * Math.max(0, Math.cos(f + s)), 100); const codo = seg(...hom, -a, 80); seg(...codo, -a + 1.5, 70); }
  g.fillStyle = VERDE; g.beginPath(); g.arc(x + 62, y - 140, 44, 0, 7); g.fill();
  g.lineWidth = 12; for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i * 0.33) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(130 - u * 70, 370 + i * 70); g.lineTo(175 - u * 70, 370 + i * 70); g.stroke(); } g.globalAlpha = 1; g.shadowBlur = 0;
  texto(g, 'CORRIENDO', W / 2, 735, 80, VERDE, 'bold ', W - 40);
  texto(g, (km ?? (2.4 + t * 0.004)).toFixed(2).replace('.', ',') + ' km', W / 2, 875, 110, '#fff');
  texto(g, 'EN VIVO', W / 2 + 20, 1005, 44, '#ff6a5e'); g.fillStyle = ROJO; g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); g.beginPath(); g.arc(150, 1005, 14, 0, 7); g.fill(); g.globalAlpha = 1;
}
function mapa(g, { punto = 0, t = 0, salto = 1 } = {}) {
  g.fillStyle = '#0a1420'; g.fillRect(0, 0, W, H); barra(g);
  texto(g, 'UBICACIÓN', W / 2, 115, 50, '#b8c4d0');
  // plano visto de arriba: PIEZA arriba, PASILLO, COCINA, PATIO abajo
  const cuarto = (x, y, w, h, col, nombre, ty, activo) => { g.fillStyle = activo ? '#7a2a28' : col; g.fillRect(x, y, w, h); g.strokeStyle = '#e8eef6'; g.lineWidth = 9; g.strokeRect(x, y, w, h); texto(g, nombre, x + w / 2, ty, 46, '#fff', 'bold ', w - 16); };
  const k = clamp(punto, 0, 3), i = Math.round(k);
  cuarto(40, 170, 460, 215, '#1d3552', 'PIEZA', 212, i === 3);
  cuarto(40, 385, 460, 145, '#24303e', 'PASILLO', 425, i === 2);
  cuarto(40, 530, 460, 200, '#2c3a46', 'COCINA', 690, i === 1);
  cuarto(40, 730, 460, 250, '#14351f', 'PATIO', 940, i === 0);
  // puertas
  for (const y of [385, 530, 730]) { g.fillStyle = '#0a1420'; g.fillRect(228, y - 7, 84, 14); }
  // cama de la pieza
  redondo(g, 355, 250, 115, 90, 10, '#4a6a92'); redondo(g, 440, 258, 22, 74, 6, '#cfdcee');
  const a = Math.floor(k), b = Math.min(a + 1, 3), u = k - a, x = lerp(PUNTOS[a][0], PUNTOS[b][0], u), y = lerp(PUNTOS[a][1], PUNTOS[b][1], u);
  g.strokeStyle = ROJO; g.lineWidth = 8; g.setLineDash([14, 16]); g.beginPath(); g.moveTo(...PUNTOS[0]); for (let j = 1; j <= a; j++) g.lineTo(...PUNTOS[j]); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
  const p = (t * 1.6) % 1; g.strokeStyle = `rgba(255,70,60,${1 - p})`; g.lineWidth = 9; g.beginPath(); g.arc(x, y, 30 + p * 62, 0, 7); g.stroke();
  g.fillStyle = ROJO; g.shadowColor = ROJO; g.shadowBlur = 30; g.beginPath(); g.arc(x, y, 30 * salto, 0, 7); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 7; g.stroke();
  texto(g, 'SU RELOJ · ' + LUGARES[i], W / 2, 1038, 46, '#ff8a80', 'bold ', W - 30);
}
function chat(g, { n = 2, k = 1, escribiendo = null, t = 0 } = {}) {
  g.fillStyle = '#0c1118'; g.fillRect(0, 0, W, H); g.fillStyle = '#1b2530'; g.fillRect(0, 0, W, 190); barra(g);
  g.fillStyle = '#5a7890'; g.beginPath(); g.arc(78, 128, 42, 0, 7); g.fill(); texto(g, 'M', 78, 130, 48); g.textAlign = 'left'; g.font = 'bold 52' + FUENTE; g.fillStyle = '#fff'; g.fillText('Mi amor', 142, 130);
  const burbuja = (lineas, y, mia, esc) => { const w = 460, h = lineas.length * 72 + 70, x = mia ? W - w - 28 : 28; g.save(); g.translate(mia ? x + w : x, y + h); g.scale(esc, esc); g.translate(-(mia ? x + w : x), -(y + h));
    redondo(g, x, y, w, h, 34, mia ? '#0f7560' : '#e9edf2'); lineas.forEach((s, i) => texto(g, s, x + w / 2, y + 68 + i * 72, 54, mia ? '#fff' : '#10151c', 'bold ', w - 36)); texto(g, '3:00', x + w - 56, y + h - 22, 26, mia ? '#bfe8da' : '#6a7480', ''); g.restore(); };
  if (n >= 1) burbuja(['¿dónde estás?'], 300, true, n === 1 ? 0.6 + 0.4 * k : 1);
  if (n >= 2 && k > 0.02) burbuja(['me dejaste', 'afuera.', 'abrime'], 520, false, 0.6 + 0.4 * k);
  if (escribiendo != null) { redondo(g, 28, 520, 200, 100, 34, '#e9edf2'); for (let i = 0; i < 3; i++) { g.fillStyle = '#6a7480'; g.beginPath(); g.arc(78 + i * 50, 570 - 12 * Math.max(0, Math.sin(t * 8 - i)), 15, 0, 7); g.fill(); } }
  redondo(g, 24, 980, 410, 88, 44, '#1b2530'); g.fillStyle = '#0f9a78'; g.beginPath(); g.arc(482, 1024, 44, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(462, 1002); g.lineTo(510, 1024); g.lineTo(462, 1046); g.lineTo(470, 1024); g.fill();
}
function pulso(g, { n = 180, t = 0 } = {}) {
  const col = n === 0 || n > 130 ? ROJO : VERDE, late = n ? Math.max(0, Math.sin(t * n / 60 * 6.283)) ** 6 : 0;
  g.fillStyle = n > 130 ? '#1c0606' : '#050a10'; g.fillRect(0, 0, W, H); barra(g);
  texto(g, 'PULSO', W / 2, 150, 66, '#cfd6e0');
  corazon(g, W / 2, 310, 80 * (1 + 0.16 * late), col);
  g.shadowColor = col; g.shadowBlur = 24; texto(g, String(n), W / 2, 570, n > 99 ? 260 : 310, '#fff', 'bold ', W - 40); g.shadowBlur = 0;
  texto(g, 'por minuto', W / 2, 735, 44, '#8b98a8', '');
  linea(g, 20, W - 20, 920, 150, n, t, col, 14);
}
const PANTALLAS = { CORRIENDO: [corriendo, 0x43ff8e], MAPA: [mapa, 0x7aa8ff], CHAT: [chat, 0xcfe0ff], PULSO: [pulso, 0xff6a5a], APAGADA: [(g) => { g.fillStyle = '#030406'; g.fillRect(0, 0, W, H); }, 0x000000] };

// celular 0.78 x 1.55, origen al centro, pantalla hacia +z. La luz sale por delante (lado=1) o por detrás (lado=-1, si la cara está atrás)
export function celular123() {
  const g = new THREE.Group();
  mesh(caja(0.78, 1.55, 0.09, 0.07), new THREE.MeshPhysicalMaterial({ color: 0x1a1c24, roughness: 0.3, metalness: 0.6, clearcoat: 0.6 }), null, g);
  for (const [y, s] of [[0.66, 0.085], [0.47, 0.065]]) mesh(new THREE.CylinderGeometry(s, s, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.15, metalness: 0.8 }), [-0.22, y, -0.055], g, { r: [Math.PI / 2, 0, 0] });
  const L = lienzo(W, H), mp = material(L.t);
  mesh(new THREE.PlaneGeometry(0.72, 1.467), mp, [0, 0, 0.047], g, { cast: false });
  const luz = new THREE.PointLight(0x9fc0ff, 0, 3.6, 1.6); g.add(luz);
  let previo = '';
  const pantalla = (nombre = 'CORRIENDO', o = {}) => {
    const [fn, color] = PANTALLAS[nombre], { luz: li = 1, lado = 1 } = o;
    luz.color.set(color); luz.intensity = nombre === 'APAGADA' ? 0 : 2.4 * li; luz.position.set(0, 0.1, 0.75 * lado);
    const clave = nombre + JSON.stringify(o); if (clave === previo) return; previo = clave;
    L.g.save(); fn(L.g, o); L.g.restore(); L.t.needsUpdate = true;
  };
  pantalla();
  return { g, pantalla, luz };
}
