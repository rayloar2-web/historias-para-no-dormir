// muñecos: cabezas esculpidas, ojos con párpados, pelo en mechones, manos con dedos
import { THREE, V, mesh, grupo, tubo, esfera, torno, esculpir, paramet, gauss, azar, clamp, mergeGeometries, caja, suave } from './base.js';
import { arcilla, fieltro, tela, brillo, metal, textura, madera } from './materiales.js';

export const pelos = (color, rough = 0.5) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color(color).multiplyScalar(2.5),
  bumpMap: textura(128, 128, (g) => { g.fillStyle = '#888'; g.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 3) { g.fillStyle = x % 2 ? '#222' : '#ddd'; g.fillRect(x, 0, 1.6, 128); } }, false), bumpScale: 1.6 });

function colorear(geo, base, manchas) {
  const p = geo.attributes.position, col = [], v = V(), b = new THREE.Color(base), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(b); for (const [cen, rad, tinte, k] of manchas) c.lerp(new THREE.Color(tinte), clamp(gauss(v, cen, rad) * k)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return geo;
}
// cabeza de muñeco de radio 1 (frente +z), escalar el grupo
export function cabezaBase(piel, o = {}) {
  const geo = esfera(1, 96, 72);
  esculpir(geo, p => {
    const b = p.clone();
    if (b.y < -0.1) { const k = suave(-0.1, -1, b.y); p.x *= 1 - 0.2 * k; p.z *= 1 - 0.06 * k; p.y *= 0.93; }
    for (const s of [-1, 1]) {
      p.addScaledVector(b, 0.075 * gauss(b, [s * 0.58, -0.36, 0.72], 0.3));          // cachetes
      p.z -= 0.13 * gauss(b, [s * 0.37, 0.0, 0.92], 0.2);                            // cuencas
      p.z += 0.035 * gauss(b, [s * 0.36, 0.3, 0.88], 0.17);                          // cejas
    }
    p.z += 0.14 * gauss(b, [0, -0.24, 0.97], o.nariz || 0.11);                        // nariz
    p.z -= 0.05 * gauss(b, [0, -0.5, 0.86], 0.09);
    p.y -= 0.04 * gauss(b, [0, -0.85, 0.5], 0.25); p.z += 0.05 * gauss(b, [0, -0.75, 0.66], 0.18);
  });
  colorear(geo, piel, [[[0.58, -0.36, 0.7], 0.25, '#e0706a', 0.6], [[-0.58, -0.36, 0.7], 0.25, '#e0706a', 0.6], [[0, -0.24, 1.08], 0.13, '#d5766a', 0.7],
    [[0.37, -0.03, 0.85], 0.24, '#8a5560', 0.55], [[-0.37, -0.03, 0.85], 0.24, '#8a5560', 0.55], ...(o.extra || [])]);
  return geo;
}
export function ojo(r, matPiel, { iris = '#3b2416', negro = false, pestanas = true } = {}) {
  const g = new THREE.Group(), bola = grupo(null, g);
  const tIris = textura(256, 256, (c) => {
    c.fillStyle = negro ? '#030303' : '#e9e2d8'; c.fillRect(0, 0, 256, 256); if (negro) return;
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(170,70,60,.25)'; c.lineWidth = 1; const a = i * 0.7; c.beginPath(); c.moveTo(128 + Math.cos(a) * 125, 128 + Math.sin(a) * 125); c.quadraticCurveTo(128 + Math.cos(a + .2) * 100, 128 + Math.sin(a + .2) * 100, 128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); c.stroke(); }
    const gr = c.createRadialGradient(128, 128, 10, 128, 128, 68); gr.addColorStop(0, '#9a6a35'); gr.addColorStop(.6, iris); gr.addColorStop(1, '#120a06'); c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 68, 0, 7); c.fill();
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; c.strokeStyle = 'rgba(240,190,110,.25)'; c.beginPath(); c.moveTo(128 + Math.cos(a) * 34, 128 + Math.sin(a) * 34); c.lineTo(128 + Math.cos(a) * 60, 128 + Math.sin(a) * 60); c.stroke(); }
    c.fillStyle = '#050302'; c.beginPath(); c.arc(128, 128, 36, 0, 7); c.fill(); });
  const ge = esfera(r, 40, 32); const p = ge.attributes.position, uv = ge.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) > 0 ? 0.5 + p.getX(i) / r * 0.5 : 0.01, p.getZ(i) > 0 ? 0.5 + p.getY(i) / r * 0.5 : 0.01);
  mesh(ge, new THREE.MeshPhysicalMaterial({ map: tIris, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03 }), null, bola);
  const luz = new THREE.MeshBasicMaterial({ color: new THREE.Color(negro ? 6 : 2.6, negro ? 6 : 2.6, negro ? 6 : 2.8) });
  mesh(esfera(r * (negro ? 0.1 : 0.11), 12, 8), luz, [-r * 0.24, r * 0.26, r * 0.95], g, { cast: false });
  if (!negro) mesh(esfera(r * 0.045, 8, 6), luz, [r * 0.25, -r * 0.2, r * 0.97], g, { cast: false });
  const mp = matPiel.clone(); mp.vertexColors = false; mp.color = new THREE.Color(o_piel(matPiel)).multiplyScalar(0.88); mp.side = THREE.DoubleSide;
  const sup = grupo(null, g), inf = grupo(null, g);
  mesh(new THREE.SphereGeometry(r * 1.1, 40, 16, 0, Math.PI * 2, 0, 1.2), mp, null, sup, { cast: false });
  mesh(new THREE.SphereGeometry(r * 1.08, 40, 12, 0, Math.PI * 2, Math.PI - 0.95, 0.95), mp, null, inf, { cast: false });
  if (pestanas) {
    const mn = new THREE.MeshStandardMaterial({ color: 0x140b08, roughness: 0.7 }), a = 1.2, rl = r * 1.115;
    const arco = []; for (let i = 0; i <= 10; i++) { const f = (i / 10 - 0.5) * 2.5; arco.push(V(Math.sin(f) * Math.sin(a) * rl, Math.cos(a) * rl, Math.cos(f) * Math.sin(a) * rl)); }
    mesh(tubo(arco, t => r * 0.055 * (0.4 + Math.sin(t * Math.PI)), 30, 8), mn, null, sup, { cast: false });
    for (let i = 1; i < 10; i++) { const q = arco[i], d = q.clone().normalize(); mesh(tubo([q, q.clone().addScaledVector(d, r * 0.14).add(V(0, -r * 0.02, 0)), q.clone().addScaledVector(d, r * 0.2).add(V(0, r * 0.08, 0))], t => r * 0.025 * (1 - t), 6, 5), mn, null, sup, { cast: false }); }
  }
  const abrir = (k = 1) => { sup.rotation.x = THREE.MathUtils.lerp(1.75, -0.38, k); inf.rotation.x = THREE.MathUtils.lerp(-0.9, 0.12, k); };
  const mirar = (yaw, pitch) => bola.rotation.set(-pitch, yaw, 0);
  abrir(1); return { g, abrir, mirar };
}
function o_piel(m) { return m.userData.piel || '#e8b898'; }
export function matPiel(color) { const m = arcilla(0xffffff, { vc: true, bump: 1.1 }); m.userData.piel = color; return m; }
function cejas(cab, color, y, z, ang, gr = 0.028) {
  const m = pelos(color); return [-1, 1].map(s => mesh(tubo([V(s * 0.17, y - ang, z + 0.03), V(s * 0.36, y + 0.05, z), V(s * 0.56, y - 0.04, z - 0.14)], t => gr * (0.5 + Math.sin(t * Math.PI)), 16, 8), m, null, cab));
}
// mechón sobre la superficie: lista de [azimut, altura(polar), radio]
const sph = (az, pol, r) => V(Math.sin(pol) * Math.sin(az) * r, Math.cos(pol) * r, Math.sin(pol) * Math.cos(az) * r);
export function mechones(lista, mat, parent, gr) {
  const geos = lista.map(([pts, g]) => tubo(pts.map(p => Array.isArray(p) ? sph(...p) : p), t => (g || gr) * Math.min(1, (1 - t) * 1.8 + 0.06) * (0.6 + 0.4 * Math.min(1, t * 4)), 22, 8, 0.6));
  return mesh(mergeGeometries(geos), mat, null, parent);
}
export function casquete(mat, parent, lim = 0.45) {
  const g = esfera(1.035, 64, 48); esculpir(g, p => { if (p.z > 0.2 && p.y < lim + 0.25 * (1 - p.z) || p.y < -0.55) p.multiplyScalar(0.86); });
  mesh(g, mat, null, parent);
}

export function cabezaNena() {
  const R = azar(11), piel = '#edbb9c', mp = matPiel(piel), g = new THREE.Group();
  mesh(cabezaBase(piel), mp, null, g);
  const ojos = [-1, 1].map(s => { const o = ojo(0.228, mp, { iris: '#4a2c18' }); o.g.position.set(s * 0.37, -0.005, 0.73); o.g.rotation.y = s * 0.08; g.add(o.g); return o; });
  const cj = cejas(g, 0x3a1d12, 0.33, 0.93, -0.05);
  const boca = mesh(tubo([V(-0.11, -0.525, 0.885), V(0, -0.5, 0.9), V(0.11, -0.525, 0.885)], 0.022, 12, 8), arcilla('#a9545a'), null, g);
  const mh = pelos(0x3b1b10); casquete(mh, g, 0.55);
  const L = [];
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, az = s * (0.9 + R() * 2.3); L.push([[[az * 0.3, 0.08, 1.05], [az * 0.8, 0.8, 1.1 + R() * 0.07], [az, 1.6, 1.13 + R() * 0.08], [az * (1 + R() * 0.06), 2.25, 1.14 + R() * 0.14], [az * 0.97, 2.55 + R() * 0.25, 1.1 + R() * 0.3]], 0.085 + R() * 0.05]); }
  for (let i = 0; i < 15; i++) { const az = -0.95 + i * 0.135 + R() * 0.05, s = az < 0.05 ? -1 : 1; L.push([[[az * 0.2 + s * 0.1, 0.05, 1.06], [az * 0.8, 0.5, 1.12], [az + s * 0.13, 0.82 + Math.abs(az) * 0.22 + R() * 0.08, 1.09]], 0.075 + R() * 0.035]); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.push([[[s * 0.6, 0.3, 1.09], [s * (1.0 + i * 0.07), 1.1, 1.15], [s * (1.02 + i * 0.1), 1.9, 1.13], [s * (0.86 + i * 0.1), 2.3, 1.2]], 0.07]);
  mechones(L, mh, g);
  // hebilla roja
  const lazo = fieltro('#a8242c'); const hg = grupo([0.66, 0.66, 0.68], g, [-0.4, 0.6, -0.5]);
  for (const s of [-1, 1]) mesh(esculpir(esfera(0.15, 24, 16), p => { p.x *= 1.3; p.z *= 0.4; p.y *= 0.3 + Math.abs(p.x) * 3; }), lazo, [s * 0.16, 0, 0], hg);
  mesh(esfera(0.06, 16, 12), lazo, null, hg);
  return { g, ojos, cejas: cj, boca };
}

// mano: dedos hacia +z, se curvan hacia -y
export function mano(mat, { tam = 1, largo = 1, garra = false, liso = false } = {}) {
  const g = new THREE.Group(), dedos = [];
  mesh(esculpir(esfera(1, 32, 24), p => { p.x *= 0.2; p.y *= 0.085; p.z *= 0.22; p.x *= 1 + p.z * 0.8; }), mat, [0, 0, 0.12], g);
  const falange = (L, r0, r1) => { const geo = tubo([V(0, 0, 0), V(0, 0, L / 2), V(0, 0, L)], t => (r0 + (r1 - r0) * t) * (liso ? 1 : 1 - 0.14 * Math.sin(t * Math.PI)), 10, 10); return mergeGeometries([geo, esfera(r0 * (liso ? 0.99 : 1.04), 12, 10), esfera(r1 * (liso ? 0.99 : 1.02), 12, 10).translate(0, 0, L)]); };
  const defs = [[-0.135, 0.15, 0.055, -0.1], [-0.047, 0.175, 0.058, -0.03], [0.042, 0.168, 0.056, 0.04], [0.128, 0.13, 0.049, 0.13], [-0.19, 0.12, 0.066, -0.75]];
  defs.forEach(([x, l, r, ab], i) => {
    const raiz = grupo([x, 0, i === 4 ? 0.06 : 0.27], g); raiz.rotation.y = ab; const ch = []; let par = raiz, rad = r;
    for (let k = 0; k < (i === 4 ? 2 : 3); k++) { const j = grupo(k ? [0, 0, ch.at(-1).userData.L] : null, par); const L = l * largo * (1 - k * 0.12); j.userData.L = L; mesh(falange(L, rad, rad * 0.82), mat, null, j); rad *= 0.82; ch.push(j); par = j; }
    if (garra) mesh(tubo([V(0, rad * 0.6, ch.at(-1).userData.L * 0.6), V(0, rad * 0.5, ch.at(-1).userData.L + 0.04), V(0, -0.01, ch.at(-1).userData.L + 0.09)], t => rad * 0.6 * (1 - t), 8, 6), new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.4 }), null, ch.at(-1));
    dedos.push(ch);
  });
  g.scale.setScalar(tam);
  const curvar = (i, c) => dedos[i].forEach((j, k) => j.rotation.x = Array.isArray(c) ? c[k] : c);
  return { g, dedos, curvar };
}

export function nene() {
  const R = azar(23), piel = '#d9a284', mp = matPiel(piel), g = new THREE.Group();
  const pj = tela('#3f6178', { patron: 'rayas', p2: '#c9b99a', rep: 1 }), pant = tela('#3f6178', { patron: 'rayas', p2: '#c9b99a', rep: 1 });
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.2, 1.05, 0), V(s * 0.23, 0.6, 0.03), V(s * 0.25, 0.14, 0)], t => 0.2 - 0.03 * t + 0.02 * Math.sin(t * 17), 30, 18), pant, null, g);
    mesh(esculpir(esfera(0.17, 32, 20), p => { p.z *= 1.5; p.y *= 0.62; }), mp.clone(), [s * 0.26, 0.09, -0.08], g).material = arcilla(piel);
  }
  const torso = grupo([0, 1.0, 0], g);
  const tg = torno([[0.05, -0.06], [0.42, -0.04], [0.44, 0.05], [0.38, 0.35], [0.4, 0.7], [0.42, 0.88], [0.3, 1.04], [0.14, 1.1], [0.02, 1.11]], 64);
  esculpir(tg, p => { p.z *= 0.68; const a = Math.atan2(p.z, p.x); p.multiply(V(1 + 0.022 * Math.sin(a * 9 + p.y * 7), 1, 1 + 0.022 * Math.sin(a * 7 - p.y * 11))); });
  mesh(tg, pj, null, torso);
  mesh(new THREE.TorusGeometry(0.17, 0.035, 12, 40), tela('#c9b99a', { rep: 1 }), [0, 1.09, 0], torso, { r: [Math.PI / 2, 0, 0] });
  mesh(tubo([V(0, 1.02, 0), V(0, 1.25, 0)], 0.13, 4, 16), arcilla(piel), null, torso);
  const cab = grupo([0, 1.72, 0], torso); const cr = grupo(null, cab); cr.scale.setScalar(0.66);
  mesh(cabezaBase(piel), mp, null, cr);
  const ojos = [-1, 1].map(s => { const o = ojo(0.22, mp); o.g.position.set(s * 0.37, 0, 0.73); cr.add(o.g); return o; });
  for (const s of [-1, 1]) { const o = grupo([s * 0.99, -0.12, 0], cr, [0, s * 0.35, 0]); mesh(esculpir(esfera(0.22, 32, 24), p => { p.x *= 0.45; p.x -= s * 0.12 * Math.exp(-((p.y * p.y + p.z * p.z) / 0.008)); }), arcilla('#d8907a'), null, o); }
  const mh = pelos(0x5a3416); casquete(mh, cr, 0.6);
  const L = [];
  for (let i = 0; i < 120; i++) { const az = R() * 6.283, p0 = R() * 1.0, front = Math.cos(az) > 0.3, p1 = front ? Math.min(p0 + 0.6, 0.85) : Math.min(p0 + 0.7 + R() * 0.3, 2.2); L.push([[[az, p0, 1.0], [az + 0.25, (p0 + p1) / 2, 1.13 + R() * 0.06], [az + 0.45, p1, 1.09 + R() * 0.16]], 0.07 + R() * 0.05]); }
  L.push([[[2.9, 0.15, 1.02], [3.1, 0.1, 1.35], [3.5, 0.3, 1.5]], 0.07]);   // remolino
  mechones(L, mh, cr);
  const brazo = (s, pts, manoRot) => { const br = grupo([s * 0.38, 0.86, 0], torso); mesh(tubo(pts, t => 0.15 - 0.05 * t + 0.012 * Math.sin(t * 22), 30, 16), pj, null, br); const fin = pts.at(-1);
    mesh(new THREE.TorusGeometry(0.1, 0.03, 10, 30), tela('#c9b99a', { rep: 1 }), fin.toArray(), br).lookAt(fin.clone().add(fin.clone().sub(pts.at(-2))).add(br.position).add(torso.position));
    const m = mano(arcilla(piel), { tam: 0.72 }); m.g.position.copy(fin); m.g.rotation.set(...manoRot); br.add(m.g); for (let i = 0; i < 5; i++) m.curvar(i, 0.5); return { br, m }; };
  const bi = brazo(-1, [V(0, 0, 0), V(-0.34, -0.34, 0.12), V(-0.34, -0.28, 0.62)], [0, 0, -0.3]);
  brazo(1, [V(0, 0, 0), V(0.19, -0.4, 0), V(0.2, -0.82, 0.03)], [1.45, 0, 0]);
  for (let i = 0; i < 4; i++) bi.m.curvar(i, 1.1);
  const lin = grupo([-0.34, -0.3, 0.8], bi.br);
  mesh(torno([[0.01, -0.26], [0.085, -0.25], [0.095, -0.22], [0.085, -0.19], [0.09, 0.14], [0.14, 0.22], [0.155, 0.3], [0.135, 0.31]], 32), metal(0x9a3b32, 0.45), null, lin, { r: [Math.PI / 2, 0, 0], cast: false });
  mesh(esfera(0.12, 24, 12), brillo(0xfff0c8, 3), [0, 0, 0.28], lin, { s: [1, 1, 0.3], cast: false });
  return { g, torso, cab, ojos, linterna: lin };
}

// la figura del pasillo: una sola silueta envuelta en mortaja raída
export function figura() {
  const g = new THREE.Group(), R = azar(77);
  const m = new THREE.MeshStandardMaterial({ color: 0x07060a, roughness: 1, side: THREE.DoubleSide, bumpMap: textura(256, 256, (c) => { c.fillStyle = '#777'; c.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 3) { c.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${R() * .35})`; c.fillRect(x, 0, 2, 256); } }, false), bumpScale: 4 });
  // perfil continuo: ruedo -> cintura -> hombros caídos -> cuello largo
  const perfil = [[0.60, 0.25], [0.50, 0.9], [0.36, 1.9], [0.30, 2.7], [0.36, 3.5], [0.46, 4.05], [0.50, 4.32], [0.42, 4.55], [0.24, 4.75], [0.13, 4.95], [0.10, 5.3], [0.09, 5.75]];
  const curva = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
  const cuerpo = paramet((u, v) => { const q = curva.getPoint(v), a = u * Math.PI * 2; let r = q.x, y = q.y;
    const pl = suave(4.4, 1.0, y); r *= 1 + 0.2 * pl * Math.sin(a * 9 + y * 1.3) + 0.1 * pl * Math.sin(a * 17 - y * 2.1);
    if (v < 0.001) y += 0.28 * Math.abs(Math.sin(a * 7)) + 0.12 * Math.sin(a * 23) - 0.15;
    const hombro = Math.exp(-((y - 4.3) ** 2) / 0.12);
    return V(Math.cos(a) * r * (1 + 0.35 * hombro), y - 0.22 * hombro * Math.abs(Math.cos(a)), Math.sin(a) * r * 0.66); }, 96, 80, 3, 4);
  mesh(cuerpo, m, null, g);
  // jirones colgando
  const jirones = [];
  for (let i = 0; i < 34; i++) { const a = R() * 6.283, y = i < 26 ? 0.5 + R() * 0.5 : 2 + R() * 1.6, r = i < 26 ? 0.55 : 0.36, L = 0.3 + R() * 0.55;
    const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.66;
    jirones.push(tubo([V(x, y, z), V(x * 1.12 + R() * .1 - .05, y - L * 0.6, z * 1.12), V(x * 1.18, Math.max(0.04, y - L), z * 1.15 + R() * .1)], t => 0.07 * (1 - t) + 0.004, 10, 6, 0.15)); }
  mesh(mergeGeometries(jirones), m, null, g);
  const geos = []; g.traverse(o => o.isMesh && geos.push([o.geometry, o.geometry.attributes.position.array.slice()]));
  // hombros + brazos con mangas raídas, cabeza al final del cuello
  const brazos = [-1, 1].map(s => { const b = grupo(null, g); b.userData.p = V(s * 0.45, 4.22, 0);
    mesh(tubo([V(-s * 0.12, 0.05, 0), V(s * 0.16, -0.25, 0), V(s * 0.3, -1.3, -0.04), V(s * 0.27, -2.3, 0.12)], t => 0.17 - 0.07 * t + 0.02 * Math.sin(t * 31), 46, 14, 0.75), m, null, b);
    for (let i = 0; i < 7; i++) { const a = i * 0.9, x = s * 0.27 + Math.cos(a) * 0.1, z = 0.12 + Math.sin(a) * 0.08; mesh(tubo([V(x, -2.15, z), V(x + Math.cos(a) * .06, -2.45 - R() * .3, z + Math.sin(a) * .06)], t => 0.045 * (1 - t) + 0.003, 6, 5, 0.2), m, null, b); }
    const ma = mano(m, { tam: 1.0, largo: 2.0 }); ma.g.position.set(s * 0.27, -2.35, 0.13); ma.g.rotation.set(1.5, s * 0.2, 0); b.add(ma.g); for (let i = 0; i < 5; i++) ma.curvar(i, 0.18); return b; });
  const cab = grupo(null, g); cab.userData.p = V(0, 5.95, 0);
  const cara = new THREE.MeshStandardMaterial({ color: 0x2b2a30, roughness: 0.95, bumpMap: m.bumpMap, bumpScale: 2 });
  const forma = (p) => { p.x *= 0.29; p.y *= 0.45; p.z *= 0.27; };
  mesh(esculpir(esfera(1, 72, 56), p => { const b = p.clone(); forma(p); if (b.y < 0) p.x *= 1 + b.y * 0.3;
    for (const s of [-1, 1]) { p.z -= 0.13 * gauss(b, [s * 0.4, 0.12, 0.9], 0.24); p.z -= 0.035 * gauss(b, [s * 0.55, -0.3, 0.75], 0.22); }
    p.z -= 0.05 * gauss(b, [0, -0.48, 0.86], 0.3); }), cara, null, cab);
  mesh(esculpir(esfera(1, 48, 32), p => { p.x *= 0.33; p.y *= 0.5; p.z *= 0.29; if (p.z > -0.03 && p.y < 0.3) p.multiplyScalar(0.7); p.z -= 0.05; }), m, null, cab);
  const luz = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.2, 3.5), fog: false });
  const ojos = [-1, 1].map(s => mesh(esfera(0.017, 12, 10), luz, [s * 0.108, 0.055 + s * 0.006, 0.152], cab, { cast: false }));
  const sonrisa = grupo(null, cab);
  const yb = u => -0.2 + 0.1 * u * u * u * u + 0.04 * u * u + 0.022 * u, zb = (x, y) => 0.27 * Math.sqrt(Math.max(0.05, 1 - (x / 0.29) ** 2 - (y / 0.45) ** 2)) - 0.012;
  const hueco = []; for (let i = 0; i <= 20; i++) { const u = i / 10 - 1, x = u * 0.2, y = yb(u); hueco.push(V(x, y, zb(x, y))); }
  mesh(tubo(hueco, t => 0.036 * Math.sin(t * Math.PI) + 0.004, 40, 8, 0.6), new THREE.MeshBasicMaterial({ color: 0x000000 }), null, sonrisa, { cast: false });
  const dm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.28, 0.25), fog: false });
  for (let i = 0; i < 27; i++) for (const d of [1, -1]) { const u = -0.93 + i * 0.0715 + (d < 0 ? 0.035 : 0), x = u * 0.2, h = 0.033 * Math.cos(u * 1.35) * (0.45 + R() * 0.9), y = yb(u) + d * 0.033 * Math.cos(u * 1.45), z = zb(x, yb(u)) + 0.028;
    mesh(tubo([V(x, y, z), V(x + (R() - .5) * 0.01, y - d * h, z + 0.008)], t => 0.0048 * (1 - t) + 0.0006, 3, 5), dm, null, sonrisa, { cast: false }); }
  let prev = null;
  const doblar = (ang) => { if (ang === prev) return; prev = ang;
    const giro = (x, y, z) => { const a = ang * suave(2.0, 5.2, y), c = Math.cos(a), s = Math.sin(a), h = y - 2.0; return y < 2 ? [x, y, z] : [x, 2.0 + h * c - z * s, h * s + z * c]; };
    for (const [geo, o] of geos) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...giro(o[i * 3], o[i * 3 + 1], o[i * 3 + 2])); p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); }
    for (const q of [...brazos, cab]) q.position.set(...giro(...q.userData.p.toArray())); };
  doblar(0);
  return { g, cab, brazos, ojos, sonrisa, doblar };
}

function terciopelo() {
  const R = azar(58), t = textura(512, 512, (c) => { c.fillStyle = '#8c1220'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { const x = R() * 512, y = R() * 512, r = 20 + R() * 80, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R() < .5 ? 'rgba(30,0,5,.55)' : 'rgba(225,90,90,.33)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = R() < .5 ? `rgba(0,0,0,${R() * .3})` : `rgba(255,170,160,${R() * .2})`; c.fillRect(R() * 512, R() * 512, 1.5, 4); } });
  t.repeat.set(3, 2);
  return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 1.2, roughness: 0.9, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xd8485a), side: THREE.DoubleSide });
}

export function santa() {
  const R = azar(41), g = new THREE.Group(), rojo = terciopelo(), blanco = fieltro('#d8cfc0', { rep: 2 }), cuero = new THREE.MeshStandardMaterial({ color: 0x140e0b, roughness: 0.4, bumpMap: blanco.bumpMap, bumpScale: 1 });
  const peludo = (geo, amp) => esculpir(geo, (p) => { const k = Math.sin(p.x * 31) * Math.sin(p.y * 37 + 1) * Math.sin(p.z * 29 + 2) + Math.sin(p.x * 13 + p.z * 17) * 0.5; p.addScaledVector(p.clone().setY(0).normalize(), k * amp); p.y += k * amp * 0.5; });
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.55, 1.7, 0), V(s * 0.6, 0.9, 0), V(s * 0.62, 0.35, 0)], t => 0.42 - 0.08 * t, 16, 24), rojo, null, g);
    mesh(peludo(new THREE.TorusGeometry(0.34, 0.11, 24, 90).rotateX(Math.PI / 2), 0.025), blanco, [s * 0.62, 0.62, 0], g);
    mesh(tubo([V(s * 0.62, 0.62, 0), V(s * 0.64, 0.25, 0), V(s * 0.64, 0.16, 0.45)], t => 0.3 - 0.09 * t, 16, 24), cuero, null, g);
    mesh(esfera(0.22, 24, 16), cuero, [s * 0.64, 0.17, 0.45], g, { s: [1, 0.75, 1.2] });
  }
  const abrigo = torno([[0.2, 1.05], [1.28, 1.12], [1.3, 1.25], [1.18, 2.0], [1.22, 2.7], [1.34, 3.4], [1.24, 4.0], [0.88, 4.38], [0.4, 4.55], [0.05, 4.6]], 96);
  esculpir(abrigo, p => { p.z *= 0.72; const a = Math.atan2(p.z, p.x), f = 1 + 0.06 * Math.sin(a * 11 + p.y * 1.5) * suave(2.3, 1.1, p.y) + 0.035 * Math.sin(p.y * 11 + Math.sin(a * 3) * 2) * Math.exp(-((p.y - 2.75) ** 2) / 0.25) + 0.03 * Math.sin(a * 6 + p.y * 4) * suave(2.6, 3.4, p.y) - 0.045 * Math.exp(-(p.x * p.x) / 0.004); p.x *= f; p.z *= f; });
  mesh(abrigo, rojo, null, g);
  const hiloM = new THREE.MeshStandardMaterial({ color: 0x3a060c, roughness: 0.8 });
  for (const s of [-1, 1]) mesh(tubo([[1.26, 1.3], [1.14, 2.05], [1.19, 2.8], [1.31, 3.4], [1.22, 3.95], [0.9, 4.35]].map(([r, y]) => V(0, y, s * r * 0.72 * 0.965)), 0.018, 50, 6), hiloM, null, g);
  mesh(peludo(new THREE.TorusGeometry(1.29, 0.17, 24, 160).rotateX(Math.PI / 2), 0.035), blanco, [0, 1.16, 0], g, { s: [1, 1, 0.73] });
  mesh(torno([[1.19, 2.12], [1.245, 2.16], [1.25, 2.46], [1.21, 2.5]], 96), cuero, null, g, { s: [1, 1, 0.73] });
  mesh(caja(0.4, 0.34, 0.08, 0.04), metal(0xc89b3c, 0.3), [0, 2.31, 0.92], g);
  for (let y = 2.75; y < 4; y += 0.42) mesh(esfera(0.09, 16, 12), cuero, [0, y, 0.93 - (y - 2.7) * 0.09], g);
  const brazos = [-1, 1].map(s => {
    mesh(esfera(0.45, 40, 28), rojo, [s * 0.92, 3.9, 0], g, { s: [1.15, 1, 0.9] });
    const h = grupo([s * 1.0, 3.95, 0], g), b = grupo([-s * 1.0, -3.95, 0], h);
    mesh(tubo([V(s * 0.95, 4.0, 0), V(s * 1.55, 3.4, 0), V(s * 1.66, 2.6, 0.05), V(s * 1.62, 2.15, 0.15)], t => 0.39 - 0.13 * t + 0.03 * Math.sin(t * 30) * Math.sin(t * 3.14), 60, 28), rojo, null, b);
    mesh(peludo(new THREE.TorusGeometry(0.25, 0.11, 20, 80).rotateX(Math.PI / 2), 0.025), blanco, [s * 1.62, 2.1, 0.15], b);
    const m = mano(cuero, { tam: 1.5 }); m.g.position.set(s * 1.62, 2.0, 0.15); m.g.rotation.set(1.5, 0, 0); b.add(m.g); for (let i = 0; i < 5; i++) m.curvar(i, 0.35);
    if (s > 0) mesh(esfera(0.2, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0xd0a030, metalness: 0.8, roughness: 0.16 }), [s * 1.62, 1.6, 0.4], b);
    return h;
  });
  mesh(peludo(new THREE.TorusGeometry(0.62, 0.2, 24, 100).rotateX(Math.PI / 2), 0.035), blanco, [0, 4.38, 0], g, { s: [1, 1, 0.8] });
  // cabeza
  const cab = grupo([0, 5.0, 0], g), c = grupo(null, cab); c.scale.setScalar(0.74);
  const piel = '#b98a78', mp = matPiel(piel);
  mesh(cabezaBase(piel, { nariz: 0.13, extra: [[[0, -0.2, 1.1], 0.2, '#9c2f2a', 1], [[0.55, -0.3, 0.75], 0.3, '#a03a38', 0.8], [[-0.55, -0.3, 0.75], 0.3, '#a03a38', 0.8], [[0.36, 0.03, 0.85], 0.27, '#1c0d10', 0.95], [[-0.36, 0.03, 0.85], 0.27, '#1c0d10', 0.95]] }), mp, null, c);
  mesh(esfera(0.17, 32, 24), arcilla('#8e2f2b'), [0, -0.19, 1.07], c);
  const ojos = [-1, 1].map(s => { const o = ojo(0.2, mp, { negro: true, pestanas: false }); o.g.position.set(s * 0.36, 0.05, 0.77); c.add(o.g); o.abrir(1); return o; });
  // sonrisa demasiado ancha: interior oscuro, dientes y labios sobre la superficie
  const boca = grupo(null, c);
  const yA = u => -0.50 + 0.34 * u * u, yB = u => -0.80 + 0.64 * u * u * u * u * 0.55 + 0.29 * u * u;
  const sup = (u, y, k = 1.02) => { const x = u * 0.78; const z = Math.sqrt(Math.max(0.04, 1.02 - x * x * 0.86 - y * y * 0.9)); return V(x, y, z * k + 0.035); };
  mesh(paramet((s, t) => { const u = s * 2 - 1; return sup(u, yA(u) * (1 - t) + yB(u) * t); }, 48, 8), new THREE.MeshStandardMaterial({ color: 0x0c0203, roughness: 0.6, side: THREE.DoubleSide }), null, boca);
  const diente = new THREE.MeshPhysicalMaterial({ color: 0xcfc3a0, roughness: 0.3, clearcoat: 0.6 });
  for (let i = 0; i < 19; i++) for (const [borde, dir] of [[yA, -1], [yB, 1]]) { const u = -0.92 + i * 0.102 + (dir > 0 ? 0.04 : 0), y = borde(u), h = Math.min(0.13, (yA(u) - yB(u)) * 0.56) * (0.8 + R() * 0.3); if (h < 0.02) continue;
    const p = sup(u, y, 1.035), q = sup(u, y + dir * h, 1.04); mesh(tubo([p, p.clone().lerp(q, 0.5), q], t => 0.038 * (1 - t * 0.55), 6, 8), diente, null, boca, { cast: false }); }
  const labio = arcilla('#7c2226', { rough: 0.45 });
  for (const f of [yA, yB]) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 12 - 1; pts.push(sup(u, f(u), 1.045)); } mesh(tubo(pts, t => 0.022 + 0.018 * Math.sin(t * Math.PI), 60, 10), labio, null, boca); }
  const barba = new THREE.MeshPhysicalMaterial({ color: 0xcdc6ba, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xffffff) });
  const L = [];
  const rizo = (p0, p1, p2, gr) => { const pts = []; const c = new THREE.QuadraticBezierCurve3(p0, p1, p2), f = R() * 6; for (let i = 0; i <= 8; i++) { const t = i / 8, q = c.getPoint(t); q.x += Math.sin(t * 9 + f) * 0.05 * t; q.z += Math.cos(t * 9 + f) * 0.05 * t; pts.push(q); } L.push([pts, gr]); };
  for (let i = 0; i < 170; i++) { const u = R() * 2.3 - 1.15, x = Math.sin(u) * 0.95, y = -0.74 + 0.6 * u * u * 0.62 - R() * 0.15, z = Math.cos(u) * 0.72; const largo = (1.15 - Math.abs(u)) * 0.95 + 0.2;
    rizo(V(x, y - 0.1, z), V(x * 1.2, y - largo * 0.5, z + 0.3), V(x * (0.8 + R() * 0.3), y - largo - R() * 0.25, z * 0.8 + 0.1), 0.055 + R() * 0.04); }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const j = R() * 0.05;
    rizo(V(s * 0.04, -0.33 - j, 1.09), V(s * (0.4 + i * 0.012), -0.27 - i * 0.014, 1.13), V(s * (0.72 + R() * 0.12), -0.5 - i * 0.012, 0.8), 0.065);
    if (i < 6) rizo(V(s * (0.66 + R() * .1), -0.48, 0.82), V(s * 0.95, -0.55, 0.66), V(s * (1.02 + R() * .08), -0.3 - R() * .1, 0.55), 0.04); }
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) rizo(V(s * (0.12 + i * 0.048), 0.3 + R() * .03 - i * i * 0.001, 0.95 - i * 0.008), V(s * (0.28 + i * 0.055), 0.47, 0.95 - i * 0.02), V(s * (0.42 + i * 0.065), 0.36 + i * 0.006, 0.86 - i * 0.04), 0.055);
  for (let i = 0; i < 170; i++) { const az = Math.PI + (R() - 0.5) * 3.6, p = 0.75 + R() * 1.25; rizo(sph(az, p, 1.03), sph(az, p + 0.3, 1.2), sph(az + R() * 0.3 - 0.15, p + 0.6, 1.1), 0.075 + R() * 0.04); }
  mesh(esculpir(esfera(1.07, 64, 48), p => { if (p.z > 0.1 || p.y > 0.75) p.multiplyScalar(0.8); p.multiplyScalar(1 + 0.02 * Math.sin(p.x * 22) * Math.sin(p.y * 7)); }), barba, null, c);
  mechones(L, barba, c, 0.06);
  // gorro
  const gorro = torno([[1.04, 0.45], [1.02, 0.75], [0.85, 1.12], [0.55, 1.45], [0.25, 1.62], [0.03, 1.66]], 64);
  esculpir(gorro, p => { const k = suave(0.9, 1.66, p.y); p.x += k * k * 0.9; p.y -= k * k * 0.35; p.y += 0.02 * Math.sin(p.x * 14 + p.z * 9); });
  mesh(gorro, rojo, null, c);
  mesh(peludo(new THREE.TorusGeometry(1.03, 0.16, 24, 140).rotateX(Math.PI / 2), 0.035), blanco, [0, 0.55, -0.02], c, { r: [-0.12, 0, 0] });
  mesh(peludo(esfera(0.24, 48, 32), 0.04), blanco, [0.92, 1.27, 0], c);
  // bolsa
  const bolsa = esculpir(esfera(0.85, 48, 36), p => { p.y *= p.y > 0 ? 1 - 0.1 * p.y : 0.75; p.x *= 1 - 0.3 * Math.max(0, p.y); p.addScaledVector(p.clone().normalize(), 0.06 * Math.sin(p.x * 7 + p.y * 5) * Math.sin(p.z * 6)); });
  mesh(bolsa, tela('#5a4128', { rep: 4, hilo: 6 }), [1.95, 0.62, 0.35], g);
  mesh(tubo([V(1.95, 1.2, 0.35), V(1.8, 1.7, 0.3), V(1.55, 2.0, 0.2)], 0.09, 10, 12), tela('#5a4128', { rep: 1 }), null, g);
  return { g, cab, ojos, brazos };
}
