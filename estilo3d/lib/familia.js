// la familia de Pulga: mamá, papá de civil, Tomi (8 años) y Coco (perro). Misma escala que reparto.js
import { THREE, V, mesh, grupo, tubo, esfera, torno, caja, esculpir, azar, clamp, lerp, suave } from './base.js';
import { arcilla, fieltro, tela, metal, textura } from './materiales.js';
import { cabezaBase, ojo, matPiel, mechones, pelos, casquete } from './personajes.js';
import { brazo, noel1 } from './reparto.js';
import { diente, oroMono, lazosMono } from './caja_viva.js';
import { hueso as huesoMalla } from './props_silbon.js';

const PIEL = '#edbb9c';
const sph = (az, pol, r) => V(Math.sin(pol) * Math.sin(az) * r, Math.cos(pol) * r, Math.sin(pol) * Math.cos(az) * r);
// superficie frontal de cabezaBase (radio 1) para apoyar bocas
const cara3 = (x, y, d = 0) => V(x, y, Math.sqrt(Math.max(0.04, 1.02 - x * x * 0.86 - y * y * 0.9)) + 0.028 + d);
const linea = (pts, r, mat, parent) => mesh(tubo(pts, t => r * (0.35 + 0.65 * Math.sin(t * Math.PI)), 24, 8), mat, null, parent, { cast: false });
const curva = (w, y, sube, r, mat, parent, x0 = 0) => linea([-1, -0.5, 0, 0.5, 1].map(u => cara3(x0 + u * w, y + sube * u * u)), r, mat, parent);
const labio = (c = '#a9545a') => arcilla(c, { rough: 0.5 });
const oscuro = () => new THREE.MeshStandardMaterial({ color: 0x1a0d08, roughness: 0.7 });
const hueco = () => new THREE.MeshStandardMaterial({ color: 0x3a0d10, roughness: 0.6 });
// boca en O y boca de risa (media luna con dientes)
function bocaO(parent, y, r) { return mesh(esculpir(esfera(r, 24, 16), p => { p.y *= 1.25; p.z *= 0.4; }), hueco(), cara3(0, y, -0.02).toArray(), parent, { cast: false }); }
function bocaRisa(parent, y, w) {
  const g = grupo(cara3(0, y, -0.035).toArray(), parent);
  mesh(esculpir(esfera(w, 32, 20), p => { p.y = p.y > 0 ? p.y * 0.12 : p.y * 0.85; p.z *= 0.36; p.z -= p.x * p.x * 0.6; }), hueco(), null, g, { cast: false });
  mesh(tubo([V(-w * 0.78, 0, w * 0.1), V(0, -0.012, w * 0.38), V(w * 0.78, 0, w * 0.1)], 0.028, 16, 8), new THREE.MeshStandardMaterial({ color: 0xf2eadb, roughness: 0.4 }), null, g, { cast: false });
  mesh(esfera(w * 0.45, 20, 12), arcilla('#c4545c'), [0, -w * 0.6, w * 0.06], g, { s: [1.2, 0.45, 0.5], cast: false });
  linea([V(-w, 0.015, -w * 0.3), V(-w * 0.6, -w * 0.62, w * 0.1), V(0, -w * 0.9, w * 0.34), V(w * 0.6, -w * 0.62, w * 0.1), V(w, 0.015, -w * 0.3)], 0.022, labio(), g);
  return g;
}
// cejas con pivote propio: poner(i, subir, inclinar)
function cejas(parent, mat, { x = 0.36, y = 0.31, z = 0.99, r = 0.032 } = {}) {
  const L = [-1, 1].map(s => { const g = grupo([s * x, y, z], parent); linea([V(-s * 0.19, -0.03, 0.02), V(0, 0.045, 0.01), V(s * 0.2, -0.04, -0.13)], r, mat, g); return g; });
  return (sube = [0, 0], inc = [0, 0]) => L.forEach((g, i) => { g.position.y = y + sube[i]; g.rotation.z = inc[i] * (i ? 1 : -1); });
}
// ojos cerrados en arco feliz
const felices = (parent, x, y, z) => [-1, 1].map(s => linea([V(s * x - 0.17, y - 0.03, z), V(s * x, y + 0.06, z + 0.035), V(s * x + 0.17, y - 0.03, z)], 0.024, oscuro(), parent));
function orejas(parent, piel) {
  for (const s of [-1, 1]) { const o = grupo([s * 0.97, -0.1, 0], parent, [0, s * 0.35, 0]); mesh(esculpir(esfera(0.2, 32, 24), p => { p.x *= 0.45; p.x -= s * 0.1 * Math.exp(-((p.y * p.y + p.z * p.z) / 0.008)); }), arcilla(piel), null, o); }
}
function cuello(torso, piel, y0, y1, r) { mesh(tubo([V(0, y0, 0), V(0, y1, 0)], r, 4, 20), arcilla(piel), null, torso); }
// tejido de punto: canvas con puntos en V + guarda opcional
function punto(base, { guarda = null, rep = [1, 1] } = {}) {
  const R = azar(31);
  const pintar = color => (c) => {
    c.fillStyle = color ? base : '#808080'; c.fillRect(0, 0, 1024, 1024);
    for (let y = -8; y < 1024; y += 11) for (let x = 0; x < 1024; x += 10) {
      c.lineWidth = 3.2; c.strokeStyle = color ? `rgba(0,0,0,${0.13 + R() * 0.1})` : '#383838';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + 10); c.lineTo(x + 10, y); c.stroke();
      c.strokeStyle = color ? `rgba(255,240,200,${0.05 + R() * 0.07})` : '#d0d0d0'; c.beginPath(); c.moveTo(x + 3, y); c.lineTo(x + 5, y + 4); c.stroke();
    }
    if (color && guarda) guarda(c);
  };
  const t = textura(1024, 1024, pintar(true)), b = textura(1024, 1024, pintar(false), false); t.repeat.set(...rep); b.repeat.set(...rep);
  return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: b, bumpScale: 2.2, roughness: 0.95, sheen: 0.45, sheenRoughness: 0.55, sheenColor: new THREE.Color(base).multiplyScalar(1.6), side: THREE.DoubleSide });
}
// torso de suéter: torno con costura atrás y pliegues
function sueter(torso, perfil, mat, achatar = 0.72) {
  const g = torno(perfil, 72).rotateY(Math.PI);
  esculpir(g, p => { p.z *= achatar; const a = Math.atan2(p.z, p.x); const f = 1 + 0.018 * Math.sin(a * 9 + p.y * 7); p.x *= f; p.z *= f; });
  mesh(g, mat, null, torso);
}
// hombro redondo: tapa la boca de la manga
const hombros = (torso, x, y, r, mat) => { for (const s of [-1, 1]) mesh(esfera(r, 28, 18), mat, [s * x, y, 0], torso, { s: [1.05, 0.95, 0.9] }); };
const respira = (torso, y0, w, amp, fase) => t => { torso.position.y = y0 + Math.sin(t * w + fase) * amp; };

// boca de la impostora: la sonrisa se estira (k 0..1) hasta el ancho de la cara, con dientes de papel rasgado
function bocaImpostora(c) {
  const g = grupo(null, c), N = 32, M = 7, R = azar(122);
  const forma = (u, k) => { const w = lerp(0.25, 0.8, k), a = -0.57 + lerp(0, 0.1, k), top = a + lerp(0.1, 0.22, k) * u * u, bot = a - 0.36 * k + lerp(0.1, 0.58, k) * u * u; return [u * w, top, Math.min(top, bot)]; };
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3));
  const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } geo.setIndex(idx);
  mesh(geo, new THREE.MeshBasicMaterial({ color: 0x050001, side: THREE.DoubleSide }), null, g, { cast: false }).frustumCulled = false;
  const lin = arcilla('#7a1a1a', { rough: 0.5 }), labios = [0, 1].map(() => mesh(new THREE.BufferGeometry(), lin, null, g, { cast: false }));
  const papelD = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.8, emissive: 0x57503f, side: THREE.DoubleSide });
  const rojo = new THREE.MeshStandardMaterial({ color: 0x9c1018, roughness: 0.6, side: THREE.DoubleSide });
  const piezas = [];
  for (const [n, arriba] of [[11, true], [10, false]]) for (let i = 0; i < n; i++) {
    const u = -0.9 + 1.8 * (i + 0.5) / n, w = 1.6 / n * (0.85 + R() * 0.4), h = (i % 2 ? 0.55 + R() * 0.3 : 0.85 + R() * 0.35) * (arriba ? 0.2 : 0.17), d = grupo(null, g), e = grupo(null, d);
    mesh(diente(w, h, R), papelD, null, e, { cast: false }); mesh(diente(w * 1.12, h * 0.2, R), rojo, [0, 0, -0.008], e, { cast: false }); e.rotation.z = arriba ? Math.PI : 0;
    piezas.push({ d, u, arriba });
  }
  let prev = -1;
  const abrir = (k) => {
    k = clamp(k); g.visible = true; if (Math.abs(k - prev) < 0.002) return; prev = k;
    const p = geo.attributes.position;
    for (let i = 0; i <= N; i++) { const [x, t, b] = forma(i / N * 2 - 1, k); for (let j = 0; j <= M; j++) p.setXYZ(i * (M + 1) + j, ...cara3(x, lerp(t, b, j / M), 0.03).toArray()); }
    p.needsUpdate = true;
    labios.forEach((m, j) => { m.geometry.dispose(); const pts = [...Array(17)].map((_, i) => { const [x, t, b] = forma(i / 8 - 1, k); return cara3(x, j ? b : t, 0.04); }); m.geometry = tubo(pts, s => 0.016 + 0.018 * Math.sin(s * Math.PI), 48, 8); });
    const sale = suave(0.15, 0.9, k);
    for (const { d, u, arriba } of piezas) { const [x, t, b] = forma(u, k), y = arriba ? t : b, q = cara3(x, y, 0.055); d.position.copy(q); d.quaternion.setFromUnitVectors(V(0, 0, 1), V(q.x * 0.86, q.y * 0.5, q.z).normalize()); d.visible = sale > 0.01; d.scale.set(1, Math.max(0.01, sale * Math.min(1, (t - b) / 0.2)), 1); }
  };
  return { g, abrir };
}

// ---------- mamá ----------
export function mama() {
  const g = new THREE.Group(), R = azar(91), mpl = arcilla(PIEL);
  g.scale.setScalar(0.95);
  const mostaza = punto('#c99521', { rep: [1.4, 1] }), canale = tela('#a87a18', { rep: 2 });
  const pollera = tela('#5a2f3c', { patron: 'cuadros', p2: '#b98a4a', rep: 2 }), media = fieltro('#4a3834'), pant = fieltro('#8a2f34'), pies = [];
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.19, 1.1, 0), V(s * 0.2, 0.55, 0.01), V(s * 0.21, 0.13, 0)], t => 0.14 - 0.045 * t, 20, 16), media, null, g);
    const p = grupo([s * 0.22, 0.1, 0.08], g, [0, s * 0.12, 0]); pies.push(p);
    mesh(esculpir(esfera(0.17, 32, 20), q => { q.z *= 1.55; q.y *= 0.62; }), pant, null, p);
    mesh(new THREE.TorusGeometry(0.1, 0.04, 10, 24), fieltro('#d8c6a8'), [0, 0.08, -0.04], p, { r: [Math.PI / 2, 0, 0] });
  }
  const falda = torno([[0.66, 0.62], [0.68, 0.66], [0.61, 1.0], [0.48, 1.45], [0.37, 1.82], [0.3, 1.86]], 96).rotateY(Math.PI);
  esculpir(falda, p => { const a = Math.atan2(p.z, p.x), k = clamp((1.8 - p.y) / 1.1); const f = 1 + 0.07 * k * Math.sin(a * 14); p.x *= f; p.z *= f * 0.74; });
  mesh(falda, pollera, null, g).material.side = THREE.DoubleSide;
  const torso = grupo([0, 1.75, 0], g);
  sueter(torso, [[0.05, -0.04], [0.42, -0.02], [0.43, 0.1], [0.38, 0.32], [0.44, 0.68], [0.47, 0.9], [0.4, 1.06], [0.2, 1.17], [0.05, 1.19]], mostaza);
  mesh(new THREE.TorusGeometry(0.41, 0.055, 12, 56), canale, [0, 0.03, 0], torso, { r: [Math.PI / 2, 0, 0], s: [1, 0.74, 1] });
  hombros(torso, 0.37, 0.92, 0.165, mostaza);
  cuello(torso, PIEL, 1.1, 1.45, 0.13);
  mesh(new THREE.TorusGeometry(0.17, 0.06, 12, 40), canale, [0, 1.17, 0], torso, { r: [Math.PI / 2, 0, 0] });
  const cab = grupo([0, 1.65, 0.02], torso), c = grupo(null, cab); c.scale.setScalar(0.6);
  const mp = matPiel(PIEL); mesh(cabezaBase(PIEL, { nariz: 0.11 }), mp, null, c); orejas(c, '#e3a48c');
  const ojos = [-1, 1].map(s => { const o = ojo(0.21, mp, { iris: '#4a2c18' }); o.g.position.set(s * 0.36, 0, 0.74); o.g.rotation.y = s * 0.08; c.add(o.g); return o; });
  const cj = cejas(c, pelos(0x3a1d12), { y: 0.33, r: 0.028 });
  // pelo recogido: tirado hacia atrás hasta el rodete, flequillo de costado y dos mechas sueltas
  const mh = pelos(0x3b1b10); casquete(mh, c, 0.74);
  const nudo = V(0, 0.86, -0.82), L = [];
  for (let i = 0; i < 90; i++) { const az = -Math.PI + i / 90 * 6.283, frente = Math.cos(az) > 0.45; const a = sph(az, frente ? 0.55 + R() * 0.12 : 1.55 + R() * 0.55, 1.05);
    const m1 = a.clone().lerp(nudo, 0.34).setLength(1.14 + R() * 0.05), m2 = a.clone().lerp(nudo, 0.72).setLength(1.16 + R() * 0.04); L.push([[a, m1, m2, nudo.clone().multiplyScalar(0.98)], 0.085 + R() * 0.03]); }
  for (let i = 0; i < 22; i++) { const az = -0.62 + i * 0.07 + R() * 0.04; L.push([[sph(-0.45 + i * 0.012, 0.2 + R() * 0.15, 1.05), sph(az * 0.75, 0.6 + R() * 0.06, 1.12 + R() * 0.04), sph(az + 0.34, 0.82 + Math.abs(az) * 0.2 + i * 0.008 + R() * 0.07, 1.075)], 0.045 + R() * 0.025]); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) L.push([[sph(s * 0.85, 0.65, 1.08), sph(s * (1.05 + i * 0.08), 1.35, 1.14), sph(s * (0.95 + i * 0.1), 1.95, 1.1), sph(s * (1.05 + i * 0.1), 2.3, 1.15)], 0.045]);
  mechones(L, mh, c);
  const rod = grupo([0, 1.08, -0.82], c); mesh(esfera(0.46, 40, 28), mh, null, rod);
  const rl = []; for (let i = 0; i < 26; i++) { const a0 = R() * 6.28, lat = R() * 2.4 - 1.2; const pt = k => V(Math.cos(lat + k * 0.2) * Math.cos(a0 + k), Math.sin(lat + k * 0.2), Math.cos(lat + k * 0.2) * Math.sin(a0 + k)).multiplyScalar(0.46); rl.push([[pt(0), pt(0.8), pt(1.6), pt(2.4)], 0.07]); }
  mechones(rl, mh, rod);
  mesh(new THREE.TorusGeometry(0.34, 0.07, 10, 32), fieltro('#a8242c'), [0, -0.24, 0.12], rod, { r: [1.0, 0, 0] });
  // moño dorado (la pista de la impostora): el mismo del regalo, sobre el rodete. Apagado por defecto
  const mono = grupo([0, 1.4, -0.42], c, [-0.12, 0, 0]); mono.scale.setScalar(0.95); lazosMono(mono, oroMono()); mono.visible = false;
  // bocas
  const imp = bocaImpostora(c);
  // ojos blancos de adentro de la caja: se abren estirándose sobre los ojos
  const blanco = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.6, 2.45) }), negro = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const blancos = [-1, 1].map(s => { const o = grupo([s * 0.36, 0, 0.985], c, [0, s * 0.3, s * 0.12]); mesh(esfera(0.2, 32, 20), blanco, null, o, { s: [1.1, 0.8, 0.28], cast: false }); mesh(esfera(0.04, 12, 8), negro, [-s * 0.03, -0.015, 0.062], o, { s: [1, 1.2, 0.5], cast: false }); o.visible = false; return o; });
  const b = { grito: bocaO(c, -0.6, 0.19), neutra: curva(0.14, -0.53, 0.015, 0.028, labio(), c), sonrisa: curva(0.25, -0.57, 0.1, 0.032, labio(), c),
    confundida: linea([cara3(-0.14, -0.55), cara3(-0.05, -0.51), cara3(0.05, -0.54), cara3(0.15, -0.48)], 0.028, labio(), c),
    quieta: curva(0.34, -0.57, 0.15, 0.034, labio(), c),
    fija: curva(0.5, -0.56, 0.23, 0.042, labio('#6e1e1c'), c) };
  // dientes apretados dentro de la sonrisa fija
  linea([cara3(-0.36, -0.43, 0.004), cara3(-0.18, -0.535, 0.006), cara3(0, -0.565, 0.008), cara3(0.18, -0.535, 0.006), cara3(0.36, -0.43, 0.004)], 0.04, new THREE.MeshStandardMaterial({ color: 0xf2eee2, roughness: 0.4, emissive: 0x302e28 }), b.fija);
  for (const s of [-1, 1]) linea([cara3(s * 0.33, -0.39), cara3(s * 0.37, -0.43), cara3(s * 0.36, -0.48)], 0.012, labio('#c2766e'), b.quieta);
  // taza y brazos
  const mat = [-1, 1].map(s => brazo(torso, [s * 0.4, 0.92, 0], { r: 0.15, mat: mostaza, piel: mpl, puno: canale, tam: 0.66 }));
  const taza = grupo([0, 0.3, 0.7], torso), loza = new THREE.MeshPhysicalMaterial({ color: 0xb83a34, roughness: 0.3, clearcoat: 0.8 });
  mesh(torno([[0.01, 0], [0.13, 0], [0.155, 0.04], [0.165, 0.33], [0.15, 0.34], [0.135, 0.31]], 40), loza, null, taza);
  mesh(new THREE.CircleGeometry(0.142, 32), arcilla('#4a2414', { rough: 0.35 }), [0, 0.305, 0], taza, { r: [-Math.PI / 2, 0, 0] });
  mesh(new THREE.TorusGeometry(0.09, 0.028, 10, 24), loza, [0, 0.17, 0.165], taza, { r: [0, Math.PI / 2, 0] });
  mesh(new THREE.TorusGeometry(0.162, 0.014, 8, 40), arcilla('#f0e8d8'), [0, 0.24, 0], taza, { r: [Math.PI / 2, 0, 0] });
  const reposo = () => { taza.visible = true; mat.forEach((br, i) => { const s = i ? 1 : -1; br.poner([s * 0.23, 0.46, 0.59], { curva: 0.5, codo: [s * 0.3, -0.3, -0.1], dir: [-s * 0.45, 0.02, 0.9], giro: -s * 1.45 }); }); };
  const sinTaza = () => { taza.visible = false; mat.forEach((br, i) => { const s = i ? 1 : -1; br.poner([s * 0.66, -0.12, 0.1], { curva: 0.45, codo: [s * 0.12, 0, -0.08] }); }); };
  // caras: neutra, sonrisa, confundida, quieta, fija, terror, impostora (k 0..1: de sonrisa tierna a boca de la caja)
  const cara = (n = 'neutra', mira = [0, 0], k = 1) => {
    const e = n === 'impostora' ? clamp(k) : 0, ojosK = suave(0.1, 0.85, e);
    blancos.forEach(o => { o.visible = ojosK > 0.01; o.scale.set(lerp(0.55, 1, ojosK), Math.max(0.02, ojosK), 1); });
    imp.g.visible = false;
    const A = { neutra: [1, [0, 0], [0, 0], 0], sonrisa: [0.85, [0.03, 0.03], [-0.06, -0.06], 0], confundida: [1.02, [0.13, -0.035], [0.05, 0.22], 0.12], quieta: [1.14, [0.05, 0.05], [0, 0], 0], fija: [1.38, [0.09, 0.09], [0, 0], 0], terror: [1.4, [0.17, 0.17], [-0.32, -0.32], 0], impostora: [lerp(1.05, 1.3, e), [lerp(0.03, 0.1, e), lerp(0.03, 0.1, e)], [-0.06, -0.06], 0] }[n];
    const m = n === 'quieta' || n === 'fija' || n === 'impostora' ? [0, 0] : mira;
    ojos.forEach(o => { o.abrir(A[0]); o.mirar(m[0], m[1]); }); cj(A[1], A[2]); c.rotation.z = A[3];
    for (const q in b) b[q].visible = q === (n === 'terror' ? 'grito' : n);
    if (n === 'impostora') imp.abrir(e);
  };
  cara(); reposo();
  return g.pj = { nombre: 'mama', bocas: b, pies, cejas: cj, g, torso, cab, c, brazos: mat, mono, reposo, sinTaza, taza, cara, ojos, respirar: respira(torso, 1.75, 2.0, 0.008, 1.3) };
}

// ---------- papá de civil: la cabeza de noel1 sin gorro ni barba ----------
export function papa() {
  const g = new THREE.Group(), n = noel1();
  const verde = punto('#1f5c3a', { rep: [1, 1], guarda: (c) => {
    const franja = (y, h, col) => { c.fillStyle = col; c.fillRect(0, y, 1024, h); };
    franja(352, 14, '#e8dfc8'); franja(382, 100, '#8e1f24'); franja(498, 14, '#e8dfc8');
    c.strokeStyle = '#efe7d2'; c.lineWidth = 7; for (let i = 0; i < 12; i++) { const x = 42 + i * 85.33; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(x - Math.cos(a) * 30, 432 - Math.sin(a) * 30); c.lineTo(x + Math.cos(a) * 30, 432 + Math.sin(a) * 30); c.stroke(); } }
    c.fillStyle = '#e8dfc8'; for (let i = 0; i < 24; i++) { const x = i * 42.7; c.beginPath(); c.moveTo(x, 340); c.lineTo(x + 21, 310); c.lineTo(x + 42.7, 340); c.fill(); c.beginPath(); c.moveTo(x, 522); c.lineTo(x + 21, 552); c.lineTo(x + 42.7, 522); c.fill(); }
  } });
  const canale = tela('#17472c', { rep: 2 }), pant = fieltro('#4a4038'), cinto = arcilla('#2a1a10'), mpl = arcilla('#dca184'), pies = [];
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.25, 1.62, 0), V(s * 0.28, 0.85, 0.02), V(s * 0.3, 0.2, 0)], t => 0.27 - 0.09 * t + 0.008 * Math.sin(t * 25), 30, 18), pant, null, g);
    const p = grupo([s * 0.31, 0.13, 0.12], g, [0, s * 0.14, 0]); pies.push(p);
    mesh(esculpir(esfera(0.23, 32, 20), q => { q.z *= 1.55; q.y *= 0.6; }), fieltro('#6a3a22'), null, p);
    mesh(new THREE.TorusGeometry(0.15, 0.055, 10, 24), fieltro('#d8c6a8'), [0, 0.11, -0.08], p, { r: [Math.PI / 2, 0, 0] });
  }
  const torso = grupo([0, 1.6, 0], g);
  mesh(esculpir(torno([[0.05, -0.2], [0.34, -0.14], [0.5, 0.02], [0.5, 0.1]], 48), p => p.z *= 0.72), pant, null, torso);
  mesh(new THREE.TorusGeometry(0.5, 0.05, 10, 48), cinto, [0, 0.06, 0], torso, { r: [Math.PI / 2, 0, 0], s: [1, 0.73, 1] });
  sueter(torso, [[0.3, 0.02], [0.55, 0.05], [0.56, 0.2], [0.53, 0.45], [0.61, 0.95], [0.64, 1.2], [0.55, 1.4], [0.3, 1.54], [0.05, 1.56]], verde);
  mesh(new THREE.TorusGeometry(0.55, 0.065, 12, 56), canale, [0, 0.07, 0], torso, { r: [Math.PI / 2, 0, 0], s: [1, 0.73, 1] });
  hombros(torso, 0.51, 1.25, 0.21, verde);
  cuello(torso, '#dca184', 1.45, 1.75, 0.17);
  mesh(new THREE.TorusGeometry(0.22, 0.075, 12, 40), canale, [0, 1.54, 0], torso, { r: [Math.PI / 2, 0, 0] });
  const cab = n.cab, c = n.c; torso.add(cab); cab.position.set(0, 1.93, 0.04);
  n.sacarBarba(false); n.sinGorro(true); n.correr(0);
  const careta = n.sonrisa.parent, dientes = careta.children[careta.children.indexOf(n.sonrisa) + 1];
  const neutra = linea([V(-0.2, -0.585, 1.045), V(0, -0.575, 1.075), V(0.2, -0.585, 1.045)], 0.034, labio('#8c3b38'), careta);
  const brazos = [-1, 1].map(s => brazo(torso, [s * 0.53, 1.25, 0], { r: 0.2, mat: verde, piel: mpl, puno: canale, tam: 0.86 }));
  const reposo = () => brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner([s * 0.86, -0.05, 0.12], { curva: 0.45, codo: [s * 0.14, 0, -0.08] }); });
  // caras: neutra, sonrisa
  const cara = (nom = 'neutra', mira = [0, 0]) => {
    const son = nom === 'sonrisa';
    n.ojos.forEach(o => { o.abrir(son ? 0.82 : 1); o.mirar(mira[0], mira[1]); });
    n.sonrisa.visible = dientes.visible = son; neutra.visible = !son;
  };
  cara(); reposo();
  return g.pj = { nombre: 'papa', bocas: [n.sonrisa, dientes, neutra], pies, g, torso, cab, c, brazos, reposo, cara, ojos: n.ojos, lentes: n.lentes, bigote: n.bigote, respirar: respira(torso, 1.6, 1.8, 0.01, 2.6) };
}

// ---------- Tomi ----------
export function tomi() {
  const g = new THREE.Group(), R = azar(23), mpl = arcilla(PIEL);
  const pj = tela('#35579a', { patron: 'rayas', p2: '#cfd8ea', rep: 1 }), vivo = tela('#e8e0d0', { rep: 1 }), boton = arcilla('#e8e0d0', { rough: 0.4 }), pies = [];
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.17, 0.98, 0), V(s * 0.2, 0.55, 0.025), V(s * 0.22, 0.17, 0)], t => 0.175 - 0.035 * t + 0.015 * Math.sin(t * 17), 30, 18), pj, null, g);
    mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 28), vivo, [s * 0.22, 0.18, 0], g, { r: [Math.PI / 2, 0, 0] });
    const pie = grupo([s * 0.24, 0.085, 0.09], g, [0, s * 0.18, 0]); pies.push(pie);
    mesh(esculpir(esfera(0.14, 32, 20), p => { p.z *= 1.55; p.y *= 0.62; }), mpl, null, pie);
    for (let i = 0; i < 4; i++) mesh(esfera(0.04 - i * 0.004, 12, 8), mpl, [s * (i * 0.06 - 0.085), -0.03, 0.2 - i * 0.012], pie);
  }
  const torso = grupo([0, 0.95, 0], g);
  sueter(torso, [[0.05, -0.06], [0.37, -0.04], [0.38, 0.05], [0.32, 0.33], [0.34, 0.63], [0.34, 0.8], [0.24, 0.94], [0.12, 1.0], [0.02, 1.01]], pj, 0.7);
  for (let y = 0.15; y < 0.8; y += 0.19) mesh(esfera(0.032, 12, 8), boton, [0, y, 0.255], torso);
  hombros(torso, 0.27, 0.8, 0.135, pj);
  cuello(torso, PIEL, 0.95, 1.2, 0.115);
  for (const s of [-1, 1]) mesh(esculpir(esfera(0.13, 24, 12), p => { p.y *= 0.28; p.x *= 1.3; p.z *= 0.8; }), vivo, [s * 0.14, 0.99, 0.15], torso, { r: [0.45, -s * 0.5, -s * 0.35] });
  const cab = grupo([0, 1.5, 0.02], torso), c = grupo(null, cab); c.scale.setScalar(0.61);
  const mp = matPiel(PIEL); mesh(cabezaBase(PIEL), mp, null, c); orejas(c, '#e3a08a');
  for (const [x, y] of [[0.4, -0.24], [0.5, -0.2], [0.55, -0.3], [-0.4, -0.24], [-0.5, -0.19], [-0.56, -0.29]]) mesh(esfera(0.018, 8, 6), arcilla('#b0705a'), cara3(x, y, 0.012).toArray(), c, { s: [1, 1, 0.4] });
  const ojos = [-1, 1].map(s => { const o = ojo(0.22, mp, { iris: '#4a2c18' }); o.g.position.set(s * 0.37, 0, 0.73); c.add(o.g); return o; });
  const cj = cejas(c, pelos(0x3a1d12), { y: 0.32, r: 0.036 });
  const mh = pelos(0x4a2410); casquete(mh, c, 0.6);
  const L = [];
  for (let i = 0; i < 130; i++) { const az = R() * 6.283, p0 = R() * 1.0, frente = Math.cos(az) > 0.3, p1 = frente ? Math.min(p0 + 0.6, 0.82) : Math.min(p0 + 0.7 + R() * 0.3, 2.2); L.push([[sph(az, p0, 1.0), sph(az + 0.25, (p0 + p1) / 2, 1.13 + R() * 0.07), sph(az + 0.48, p1, 1.08 + R() * 0.2)], 0.07 + R() * 0.05]); }
  L.push([[sph(2.9, 0.15, 1.02), sph(3.1, 0.1, 1.38), sph(3.6, 0.3, 1.55)], 0.075]);   // remolinos
  L.push([[sph(0.2, 0.3, 1.03), sph(-0.1, 0.25, 1.36), sph(-0.6, 0.4, 1.46)], 0.07]);
  mechones(L, mh, c);
  const bn = curva(0.14, -0.53, 0.03, 0.026, labio(), c), br = bocaRisa(c, -0.46, 0.23), bo = bocaO(c, -0.57, 0.12), fe = felices(c, 0.37, 0.0, 0.99);
  const brazos = [-1, 1].map(s => brazo(torso, [s * 0.29, 0.8, 0], { r: 0.125, mat: pj, piel: mpl, puno: vivo, tam: 0.6 }));
  const reposo = () => brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner([s * 0.49, 0.04, 0.07], { curva: 0.45, codo: [s * 0.1, -0.02, -0.08] }); });
  // caras: neutra, risa, asustado
  const cara = (n = 'neutra', mira = [0, 0]) => {
    ojos.forEach(o => { o.abrir(n === 'risa' ? 0 : n === 'asustado' ? 1.2 : 1); o.mirar(mira[0], mira[1]); });
    if (n === 'asustado') cj([0.12, 0.12], [0.2, 0.2]); else cj(n === 'risa' ? [0.07, 0.07] : [0, 0]);
    bn.visible = n === 'neutra'; br.visible = n === 'risa'; bo.visible = n === 'asustado'; fe.forEach(f => f.visible = n === 'risa');
  };
  cara(); reposo();
  return g.pj = { nombre: 'tomi', bocas: [bn, br, bo], felices: fe, pies, cejas: cj, g, torso, cab, c, brazos, reposo, cara, ojos, respirar: respira(torso, 0.95, 2.4, 0.007, 0.7) };
}

// ---------- Coco ----------
// mechones de pelaje sobre un elipsoide (centro c, radios r), peinados hacia `cae`
function pelaje(parent, mat, c, r, n, cae, largo, grosor, R, filtro) {
  const L = [], C = V(...c), D = V(...cae);
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996, u = V(Math.cos(a) * q, y, Math.sin(a) * q);
    if (filtro && !filtro(u)) continue;
    const p = u.clone().multiply(V(...r)).add(C), nn = u.clone().divide(V(...r)).normalize(), t = D.clone().addScaledVector(nn, -D.dot(nn)).normalize(), l = largo * (0.6 + R() * 0.8);
    L.push([[p.clone().addScaledVector(nn, -grosor), p.clone().addScaledVector(t, l * 0.5).addScaledVector(nn, l * 0.2), p.clone().addScaledVector(t, l).addScaledVector(nn, l * 0.22 + (R() - 0.5) * 0.04)], grosor * (0.8 + R() * 0.5)]);
  }
  mechones(L, mat, parent);
}
const elip = (parent, mat, c, r) => mesh(esfera(1, 40, 28), mat, c, parent, { s: r });
export function coco() {
  const g = new THREE.Group(), R = azar(47);
  const canela = fieltro('#b9692c', { rep: 2 }), crema = fieltro('#e8c690', { rep: 2 }), oreja = fieltro('#8a4518');
  const pc = pelos(0xb4642a, 0.72), pk = pelos(0xe3bd82, 0.75), po = pelos(0x8c4616, 0.7); for (const m of [pc, pk, po]) m.sheen = 0.3;
  const negro = new THREE.MeshPhysicalMaterial({ color: 0x140c0a, roughness: 0.3, clearcoat: 0.8 });
  // patas
  const delanteras = grupo(null, g); // se ocultan cuando el pecho ya está dentro de una boca
  const traseras = []; // bisagra en la cadera (para patalear)
  const sentables = []; // para sentado(): bisagra trasera y su patita
  for (const s of [-1, 1]) for (const [z, atras] of [[0.34, false], [-0.56, true]]) {
    let pata = delanteras;
    if (atras) { const bis = grupo([s * 0.24, 0.78, -0.5], g); pata = grupo([-s * 0.24, -0.78, 0.5], bis); traseras.push(bis); }
    const pts = atras ? [V(s * 0.24, 0.8, z + 0.05), V(s * 0.3, 0.46, z + 0.08), V(s * 0.28, 0.26, z - 0.1), V(s * 0.28, 0.08, z - 0.02)] : [V(s * 0.23, 0.78, z), V(s * 0.24, 0.42, z + 0.02), V(s * 0.25, 0.08, z + 0.05)];
    mesh(tubo(pts, t => 0.16 - 0.075 * t, 24, 16), canela, null, pata);
    const cv = new THREE.CatmullRomCurve3(pts), P = [];
    for (let i = 0; i < 80; i++) { const t = R() * 0.82, a = R() * 6.283, p = cv.getPointAt(t), o = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(0.16 - 0.075 * t); P.push([[p.clone().addScaledVector(o, 0.65), p.clone().add(o).add(V(0, -0.05, 0)), p.clone().addScaledVector(o, 1.1).add(V(0, -0.11 - R() * 0.04, 0))], 0.026]); }
    mechones(P, pc, pata);
    const patita = mesh(esculpir(esfera(0.13, 32, 20), p => { p.y *= 0.68; p.z *= 1.3; if (p.z > 0.06) p.z *= 1 - 0.12 * Math.abs(Math.sin(p.x * 50)); }), crema, [s * (atras ? 0.28 : 0.25), 0.085, z + (atras ? 0.05 : 0.12)], pata);
    if (atras) sentables.push({ s, bis: traseras.at(-1), patita });
    if (atras) { elip(pata, canela, [s * 0.24, 0.73, z + 0.06], [0.16, 0.27, 0.25]); pelaje(pata, pc, [s * 0.24, 0.73, z + 0.06], [0.16, 0.27, 0.25], 90, [0, -1, -0.5], 0.17, 0.032, R, u => u.x * s > 0 || u.z < 0); }
  }
  // cuerpo (se infla al respirar)
  const torso = grupo([0, 0.82, -0.12], g);
  elip(torso, canela, [0, 0, 0], [0.38, 0.37, 0.64]);
  pelaje(torso, pc, [0, 0, 0], [0.38, 0.37, 0.64], 560, [0, -0.45, -1], 0.2, 0.038, R, u => !(u.z > 0.55 && u.y < 0.3));
  elip(torso, crema, [0, -0.02, 0.36], [0.31, 0.33, 0.34]);
  pelaje(torso, pk, [0, -0.02, 0.36], [0.31, 0.33, 0.34], 220, [0, -1, 0.15], 0.22, 0.036, R, u => u.z > 0.1);
  // cola
  const cola = grupo([0, 0.14, -0.58], torso), cp = [V(0, 0, 0), V(0, 0.2, -0.24), V(0, 0.52, -0.25), V(0, 0.7, -0.06)];
  mesh(tubo(cp, t => 0.11 - 0.06 * t, 24, 14), canela, null, cola);
  const cc = new THREE.CatmullRomCurve3(cp), CL = [];
  for (let i = 0; i < 110; i++) { const t = R(), a = R() * 6.283, p = cc.getPointAt(t), tg = cc.getTangentAt(t), o = V(Math.cos(a), Math.sin(a) * 0.6, Math.sin(a)).multiplyScalar(0.13 - 0.05 * t);
    CL.push([[p.clone().addScaledVector(o, 0.2), p.clone().add(o).addScaledVector(tg, 0.09), p.clone().addScaledVector(o, 1.3).addScaledVector(tg, 0.2)], 0.035]); }
  mechones(CL, pc, cola);
  elip(cola, crema, [0, 0.71, -0.04], [0.07, 0.07, 0.09]);
  // cuello (pivote en el pecho) + collar rojo con chapita
  const cue = grupo([0, 0.92, 0.3], g), eje = V(0, 0.42, 0.26);
  mesh(tubo([V(0, -0.08, -0.08), V(0, 0.2, 0.14), eje], t => 0.27 - 0.07 * t, 20, 24), canela, null, cue);
  pelaje(cue, pc, [0, 0.12, 0.07], [0.24, 0.3, 0.23], 170, [0, -1, -0.45], 0.18, 0.034, R);
  const collar = grupo([0, 0.19, 0.12], cue, [0.58, 0, 0]), rojo = new THREE.MeshPhysicalMaterial({ color: 0xc3161c, roughness: 0.45, clearcoat: 0.3 });
  mesh(torno([[0.268, -0.055], [0.292, -0.045], [0.292, 0.045], [0.268, 0.055]], 56), rojo, null, collar).material.side = THREE.DoubleSide;
  const chapa = grupo([0, -0.08, 0.31], collar, [-0.3, 0, 0]);
  mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 20), metal(0xd6a93c, 0.3), [0, 0.035, 0], chapa);
  mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.018, 28), metal(0xd6a93c, 0.28), [0, -0.045, 0.01], chapa, { r: [Math.PI / 2, 0, 0] });
  // cabeza
  const cab = grupo(eje.toArray(), cue), c = grupo([0, 0.12, 0.03], cab);
  elip(c, canela, [0, 0, 0], [0.33, 0.31, 0.31]);
  pelaje(c, pc, [0, 0, 0], [0.33, 0.31, 0.31], 300, [0, -0.5, -1], 0.14, 0.03, R, u => u.z < 0.4 || u.y > 0.78 || (Math.abs(u.x) > 0.75 && u.y < 0.1));
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) linea([V(s * 0.24, -0.06, 0.12), V(s * (0.32 + R() * 0.04), -0.11 - i * 0.008, 0.1 - R() * 0.06), V(s * (0.36 + R() * 0.07), -0.2 - i * 0.01, 0.06 - R() * 0.08)], 0.028, i % 3 ? pc : pk, c);
  // hocico: caña arriba, mandíbula que abre
  mesh(esculpir(esfera(1, 48, 32), p => { const k = clamp(p.z); p.x *= 0.185 * (1 - 0.22 * k); p.y *= p.y > 0 ? 0.125 : 0.085; p.z *= 0.25; }), crema, [0, -0.07, 0.34], c);
  mesh(esculpir(esfera(0.09, 32, 20), p => { p.x *= 1.15; p.y *= 0.75 - 0.2 * (p.y < 0 ? 1 : 0); p.z *= 0.8; }), negro, [0, -0.005, 0.57], c);
  mesh(esfera(0.016, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8a8a90 }), [-0.035, 0.035, 0.635], c, { cast: false });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mesh(esfera(0.009, 8, 6), oscuro(), [s * (0.05 + i * 0.033), -0.09 - (i % 2) * 0.02, 0.565 - i * 0.025], c);
  const lin = oscuro(), comisura = s => [V(0, -0.075, 0.585), V(0, -0.14, 0.572), V(s * 0.08, -0.165, 0.53), V(s * 0.15, -0.135, 0.43)];
  linea([V(0, -0.06, 0.59), V(0, -0.11, 0.59), V(0, -0.145, 0.565)], 0.01, lin, c);
  const sonrie = [-1, 1].map(s => linea(comisura(s).slice(1), 0.011, lin, c));
  const serias = [-1, 1].map(s => { const m = linea([V(0, -0.142, 0.578), V(s * 0.075, -0.14, 0.545), V(s * 0.15, -0.168, 0.435)], 0.012, lin, c); m.visible = false; return m; });
  const serio = (v = true) => { sonrie.forEach(m => m.visible = !v); serias.forEach(m => m.visible = v); };
  const mand = grupo([0, -0.14, 0.18], c);
  mesh(esculpir(esfera(1, 32, 20), p => { p.x *= 0.14; p.y *= p.y > 0 ? 0.025 : 0.075; p.z *= 0.2; }), crema, [0, -0.015, 0.15], mand);
  const dentro = grupo(null, mand);
  mesh(esculpir(esfera(1, 24, 16), p => { p.x *= 0.115; p.y *= 0.014; p.z *= 0.17; }), hueco(), [0, 0.012, 0.15], dentro);
  mesh(tubo([V(0, 0.015, 0.1), V(0, 0.035, 0.27), V(0, 0.0, 0.37), V(0, -0.085, 0.41)], t => 0.062 * (t > 0.85 ? 1 - (t - 0.85) * 2 : 1), 20, 14, 0.38), arcilla('#e0727c', { rough: 0.45 }), null, dentro);
  const fondo = mesh(esfera(0.12, 20, 14), hueco(), [0, -0.14, 0.33], c, { s: [1, 0.55, 1] });
  // cejas, ojos
  const cj = [-1, 1].map(s => { const q = grupo([s * 0.14, 0.15, 0.285], c); elip(q, crema, [0, 0, 0], [0.062, 0.035, 0.035]); return q; });
  const mp = matPiel('#a85c28'); mp.color.set('#b9692c'); mp.vertexColors = false;
  // ojo de perro: casi todo iris marrón, con pupila
  const tOjo = textura(256, 256, (q) => { q.fillStyle = '#5b4032'; q.fillRect(0, 0, 256, 256); const gr = q.createRadialGradient(128, 128, 20, 128, 128, 104); gr.addColorStop(0, '#a8631f'); gr.addColorStop(0.7, '#6e3a12'); gr.addColorStop(1, '#1c0e06'); q.fillStyle = gr; q.beginPath(); q.arc(128, 128, 104, 0, 7); q.fill(); q.fillStyle = '#060302'; q.beginPath(); q.arc(128, 128, 56, 0, 7); q.fill(); });
  const ojos = [-1, 1].map(s => { const o = ojo(0.082, mp, { pestanas: false }); o.g.traverse(m => { if (m.isMesh && m.material.map) m.material.map = tOjo; }); o.g.position.set(s * 0.135, 0.045, 0.262); o.g.rotation.y = s * 0.18; c.add(o.g); return o; });
  // orejas: la +x parada con la punta doblada, la -x caída
  // oreja: hoja de fieltro con flecos. punta = hacia dónde va; dobla = cuánto se quiebra hacia delante
  const hoja = (parent, ancho, alto, sube, dobla) => {
    const forma = (x, t) => V(x * ancho * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1.1) / 1.1, 2))) * (sube ? 1 - 0.45 * t : 0.8 + 0.3 * t), (sube ? 1 : -1) * alto * t, dobla * t * t * t);
    mesh(esculpir(esfera(1, 40, 32), p => { const t = (p.y + 1) / 2, q = forma(p.x / Math.max(0.05, Math.sqrt(1 - p.y * p.y)), sube ? t : 1 - t), z = p.z * 0.035; p.set(q.x, q.y, q.z + z); }), oreja, null, parent);
    const L = [];
    for (let i = 0; i < 80; i++) { const t = R() * 0.93, lado = i % 3 ? (i % 2 ? 1 : -1) * (0.75 + R() * 0.2) : (R() - 0.5) * 1.4, p = forma(lado, t).add(V(0, 0, i % 3 ? 0 : -0.04)), q = forma(lado * 1.05, Math.min(1, t + 0.2)).add(V((R() - 0.5) * 0.03, 0, i % 3 ? 0 : -0.04));
      L.push([[p, p.clone().lerp(q, 0.5).add(V(Math.sign(lado) * 0.012, 0, 0)), q], 0.022]); }
    mechones(L, po, parent);
  };
  const oArr = grupo([0.2, 0.22, -0.02], c), oCai = grupo([-0.27, 0.17, 0], c);
  const pa = grupo(null, oArr, [0, 0, -0.42]); hoja(pa, 0.14, 0.33, true, 0.11);
  linea([V(0, 0.05, 0.04), V(0, 0.15, 0.045), V(0, 0.23, 0.07)], 0.032, arcilla('#d8907a'), pa);
  hoja(grupo(null, oCai, [-0.12, -0.15, -0.3]), 0.15, 0.44, false, 0.08);
  let ab = 0;
  const boca = (k, lengua = true) => { ab = k; mand.rotation.x = 0.55 * k; dentro.visible = fondo.visible = k > 0.08; dentro.children[1].visible = lengua; };
  // k 0..1: baja la cabeza hasta oler el piso
  let sent = 0, husm = 0;
  const olfatear = (k, t = 0) => { husm = k; cue.rotation.x = 1.55 * k; cue.position.y = 0.92 + 0.14 * sent - 0.15 * k; cab.rotation.x = -0.72 * k + 0.05 * k * Math.sin(t * 17); };
  // t s, k amplitud: menea la cola
  const menear = (t, k = 1) => { cola.rotation.set(0, Math.sin(t * 11) * 0.25 * k, Math.sin(t * 11) * 0.6 * k); };
  // caras: neutra, contento (boca abierta), alerta
  const cara = (n = 'neutra', mira = [0, 0]) => {
    serio(false); boca(n === 'contento' ? 1 : 0);
    ojos.forEach(o => { o.abrir(n === 'alerta' ? 1.2 : n === 'contento' ? 0.9 : 1); o.mirar(mira[0], mira[1]); });
    cj.forEach(q => q.position.y = 0.15 + (n === 'alerta' ? 0.04 : n === 'contento' ? 0.018 : 0));
    c.rotation.z = n === 'contento' ? -0.1 : 0; oArr.rotation.z = n === 'alerta' ? 0.14 : 0; oCai.rotation.z = n === 'alerta' ? -0.14 : 0;
  };
  // k 0..1: cadera al piso, pecho alzado, patas traseras dobladas (llamar después de reposo/olfatear/vivo)
  const sentado = (k = 1) => {
    sent = k; torso.rotation.x = -0.62 * k; torso.position.y = 0.82 - 0.24 * k; torso.position.z = -0.12 + 0.02 * k;
    cue.position.y = 0.92 + 0.14 * k - 0.15 * husm; cue.position.z = 0.3 - 0.07 * k;
    for (const { s, bis, patita } of sentables) { bis.position.set(s * (0.24 + 0.09 * k), 0.78 - 0.5 * k, -0.5 + 0.02 * k); bis.rotation.x = -1.36 * k; patita.rotation.x = 1.36 * k; }
  };
  // k -1 gachas (las dos caen a los costados) .. 0 como son .. 1 paradas. Llamar DESPUÉS de cara()
  const orejas = (k = 0) => {
    const g_ = Math.max(0, -k), a = Math.max(0, k);
    oArr.rotation.set(-0.55 * g_, 0, -1.55 * g_ + 0.16 * a); oCai.rotation.set(-0.6 * g_, 0, 0.28 * g_ - 0.55 * a);
  };
  // hueso(v): atravesado en la boca (hueso de perro, se lee de frente). Se crea la primera vez
  let hu = null;
  const conHueso = (v = true) => {
    if (!hu) { if (!v) return null; hu = huesoMalla({ largo: 0.66, r: 0.085 }); hu.position.set(0, -0.155, 0.5); hu.rotation.set(Math.PI / 2, 0, 0.07); c.add(hu); }
    hu.visible = !!v; return hu;
  };
  const reposo = () => { olfatear(0); menear(0, 0); traseras.forEach(p => p.rotation.x = 0); sentado(0); oArr.rotation.x = oCai.rotation.x = 0; };
  const respirar = t => { const s = Math.sin(t * (2.6 + 4 * ab) + 0.4); torso.scale.set(1 + 0.014 * s, 1 + 0.018 * s, 1); };
  cara(); reposo();
  return g.pj = { nombre: 'coco', g, torso, cab, c, cuello: cue, cola, mandibula: mand, cara, boca, olfatear, menear, reposo, ojos, respirar, delanteras, traseras, sentado, orejas, serio, hueso: conHueso };
}
