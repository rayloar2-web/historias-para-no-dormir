// reparto reutilizable: Pulga, Noel 1 (papá disfrazado / careta) y Noel 2 (el de verdad)
import { THREE, V, mesh, grupo, tubo, esfera, torno, caja, esculpir, gauss, azar, clamp, suave, lerp, mergeGeometries } from './base.js';
import { arcilla, fieltro, tela, metal, brillo, textura } from './materiales.js';
import { cabezaBase, cabezaNena, ojo, mano, matPiel, mechones, pelos, casquete } from './personajes.js';

const sph = (az, pol, r) => V(Math.sin(pol) * Math.sin(az) * r, Math.cos(pol) * r, Math.sin(pol) * Math.cos(az) * r);
export function terciopelo(base, brilloC) {
  const R = azar(58), t = textura(512, 512, (c) => { c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16000; i++) { c.fillStyle = R() < .5 ? `rgba(0,0,0,${R() * .1})` : `rgba(255,190,180,${R() * .07})`; c.fillRect(R() * 512, R() * 512, 1.5, 3); } });
  t.repeat.set(3, 2);
  return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.9, sheen: 1, sheenRoughness: 0.28, sheenColor: new THREE.Color(brilloC), side: THREE.DoubleSide, shadowSide: THREE.BackSide });
}
// codo de verdad (opción `doblez`, apagada por defecto): dos tramos de largo fijo, el codo sale hacia donde apunta `codo`
function codoReal(H, F, C, hint, doblez, r) {
  const u = F.clone().sub(H), d = u.length() || 1e-4; u.divideScalar(d);
  const a = (doblez === true ? H.distanceTo(C) + C.distanceTo(F) : Math.max(doblez, d * 1.02)) / 2;
  const n = hint.clone().addScaledVector(u, -hint.dot(u)); if (n.lengthSq() < 1e-6) n.set(0, -1, 0).addScaledVector(u, u.y);
  return H.clone().add(F).multiplyScalar(0.5).addScaledVector(n.normalize(), clamp(Math.sqrt(Math.max(0, a * a - d * d / 4)), r * 0.3, a * 0.8));
}
// manga con codo redondo: la curva empieza lejos del codo y el radio sigue parejo (sin bulto ni pliegue que hagan pico)
function mangaDoblada(H, E, F, r) {
  const k = clamp(r * 3.4 / Math.max(0.05, H.distanceTo(E)), 0.5, 0.8), A = E.clone().lerp(H, k), B = E.clone().lerp(F, k);
  const pts = [H, H.clone().lerp(A, 0.5)];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(E, 2 * t * (1 - t)).addScaledVector(B, t * t)); }
  pts.push(B.clone().lerp(F, 0.5), F);
  return tubo(pts, t => r * (1.05 - 0.35 * t), 48, 16);
}
// brazo dinámico: la manga se reconstruye para que la mano SIEMPRE llegue al objetivo
export function brazo(torso, hombro, { r = 0.2, mat, piel, puno = null, tam = 1, liso = false }) {
  const manga = mesh(new THREE.BufferGeometry(), mat, null, torso); manga.frustumCulled = false;
  const m = mano(piel, { tam, liso }); torso.add(m.g);
  const aro = puno ? mesh(new THREE.TorusGeometry(r * 0.72, r * 0.3, 12, 32), puno, null, torso) : null;
  const H = V(...hombro); let prev = '';
  const poner = (fin, { codo = [Math.sign(hombro[0]) * 0.35, -0.1, -0.15], curva = 0.35, giro = 0, dir = null, doblez = false, indice = null, muneca = 0 } = {}) => {
    const F = Array.isArray(fin) ? V(...fin) : fin.clone(); api.F = F; api.args = [F, { codo, curva, giro, dir, doblez, indice, muneca }]; const key = F.toArray().join() + codo.join() + curva + giro + (doblez ? 'd' + doblez : '') + (indice === null ? '' : 'i' + indice) + (muneca ? 'm' + muneca : ''); if (key === prev) return; prev = key;
    const C = H.clone().lerp(F, 0.5).add(V(...codo)), E = doblez ? codoReal(H, F, C, V(...codo), doblez, r) : C; const d = dir ? V(...dir).normalize() : F.clone().sub(E).normalize();
    manga.geometry.dispose(); manga.geometry = doblez ? mangaDoblada(H, E, F, r) : tubo([H, C, F], t => r * (1.05 - 0.35 * t) + r * 0.05 * Math.sin(t * 19), 26, 16);
    if (muneca) d.applyAxisAngle(V(1, 0, 0), muneca);   // la mano gira en la muñeca (arrastre)
    m.g.position.copy(F).addScaledVector(d, -0.05 * tam); m.g.quaternion.setFromUnitVectors(V(0, 0, 1), d); m.g.rotateZ(giro);
    if (aro) { aro.position.copy(F).addScaledVector(d, -r * 0.3); aro.quaternion.setFromUnitVectors(V(0, 0, 1), d); }
    for (let i = 0; i < 5; i++) m.curvar(i, curva);
    if (indice !== null) m.curvar(1, indice);
  };
  const api = { poner, mano: m, H, F: null, ver: v => { manga.visible = m.g.visible = v; if (aro) aro.visible = v; } };
  return api;
}
// objetivo en coordenadas de mundo -> locales del torso
export const local = (obj, w) => { obj.updateWorldMatrix(true, false); return obj.worldToLocal(Array.isArray(w) ? V(...w) : w.clone()); };

export function pulga() {
  const g = new THREE.Group(), piel = '#edbb9c', mpl = arcilla(piel);
  const pj = tela('#7fc4ac', { patron: 'lunares', p2: '#f2eee0', rep: 2 }), blanco = tela('#e8e0d0', { rep: 1 });
  const pant = fieltro('#d8808e'), pies = [];
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.17, 0.82, 0), V(s * 0.19, 0.45, 0.02), V(s * 0.2, 0.16, 0)], t => 0.17 - 0.035 * t, 20, 16), pj, null, g);
    const p = grupo([s * 0.21, 0.1, 0.07], g, [0, s * 0.12, 0]); pies.push(p);
    mesh(esculpir(esfera(0.17, 32, 20), q => { q.z *= 1.45; q.y *= 0.68; }), pant, null, p); mesh(new THREE.TorusGeometry(0.11, 0.045, 10, 24), blanco, [0, 0.08, -0.03], p, { r: [Math.PI / 2, 0, 0] });
    mesh(esfera(0.065, 16, 12), blanco, [0, 0.08, 0.2], p);
  }
  const torso = grupo([0, 0.78, 0], g);
  mesh(esculpir(torno([[0.05, -0.08], [0.33, -0.05], [0.36, 0.08], [0.3, 0.35], [0.3, 0.6], [0.27, 0.74], [0.16, 0.84], [0.05, 0.86]], 48), p => { p.z *= 0.72; const a = Math.atan2(p.z, p.x); p.x *= 1 + 0.025 * Math.sin(a * 9 + p.y * 8); }), pj, null, torso);
  mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 32), blanco, [0, 0.82, 0], torso, { r: [Math.PI / 2, 0, 0] });
  for (let y = 0.2; y < 0.7; y += 0.18) mesh(esfera(0.028, 10, 8), pant, [0, y, 0.235], torso);
  const cab = grupo([0, 1.42, 0.02], torso), cn = cabezaNena(); cn.g.scale.setScalar(0.6); cab.add(cn.g);
  { const R = azar(64), L = []; for (let i = 0; i < 60; i++) { const az = Math.PI + (R() - 0.5) * 2.6, p = 0.25 + R() * 0.9; L.push([[sph(az, p, 1.05), sph(az, p + 0.7, 1.16 + R() * 0.06), sph(az + (R() - .5) * .2, Math.min(2.5, p + 1.45), 1.12 + R() * 0.15)], 0.085]); } mechones(L, pelos(0x3b1b10), cn.g, 0.085); }
  const cerr = [-1, 1].map(s => mesh(tubo([V(s * 0.37 - 0.17, 0.02, 0.965), V(s * 0.37, -0.055, 1.0), V(s * 0.37 + 0.17, 0.02, 0.965)], 0.022, 16, 8), new THREE.MeshStandardMaterial({ color: 0x1a0d08 }), null, cn.g));
  const bocaO = mesh(esculpir(esfera(0.11, 24, 16), p => { p.y *= 1.25; p.z *= 0.4; }), new THREE.MeshStandardMaterial({ color: 0x3a0d10, roughness: 0.6 }), [0, -0.55, 0.9], cn.g);
  const sonr = mesh(tubo([V(-0.17, -0.5, 0.88), V(0, -0.57, 0.915), V(0.17, -0.5, 0.88)], 0.022, 16, 8), arcilla('#a9545a'), null, cn.g);
  const brazos = [-1, 1].map(s => brazo(torso, [s * 0.26, 0.66, 0], { r: 0.13, mat: pj, piel: mpl, puno: blanco, tam: 0.62 }));
  const reposo = () => brazos.forEach((b, i) => b.poner([(i ? 1 : -1) * 0.38, -0.02, 0.05], { curva: 0.45, codo: [(i ? 1 : -1) * 0.1, -0.02, -0.08] }));
  const cy = cn.cejas.map(c => c.position.y);
  // caras: neutra, curiosa, asustada, aliviada
  const cara = (n = 'neutra', mira = [0, 0]) => {
    const A = { neutra: [1, 0, 0], curiosa: [1.05, 0.05, 0.12], asustada: [1.18, 0.1, 0], aliviada: [0, 0.04, 0], sorpresa: [1.2, 0.11, 0] }[n];
    cn.ojos.forEach(o => { o.abrir(A[0]); o.mirar(mira[0], mira[1]); });
    cn.cejas.forEach((c, i) => { c.position.y = cy[i] + A[1] * (n === 'curiosa' && !i ? 1.6 : 1); });
    bocaO.visible = n === 'asustada' || n === 'sorpresa' || n === 'curiosa'; bocaO.scale.setScalar(n === 'curiosa' ? 0.55 : n === 'asustada' ? 1.15 : 0.9);
    sonr.visible = n === 'aliviada'; cerr.forEach(c => c.visible = n === 'aliviada'); cn.boca.visible = n === 'neutra';
  };
  cara(); reposo();
  return g.pj = { nombre: 'pulga', g, torso, cab, brazos, cara, reposo, ojos: cn.ojos, pies, cejas: cn.cejas, c: cn.g, bocas: [bocaO, sonr, cn.boca], felices: cerr };
}

// algodón: montón de copos
function copos(lista, mat, parent) {
  const base = esculpir(esfera(1, 20, 14), p => p.multiplyScalar(1 + 0.1 * Math.sin(p.x * 9) * Math.sin(p.y * 8 + 1) * Math.sin(p.z * 10)));
  return mesh(mergeGeometries(lista.map(([x, y, z, r], i) => base.clone().rotateY(i * 2.1).rotateX(i).scale(r, r, r).translate(x, y, z))), mat, null, parent);
}
function zapatilla(parent, p, s) {
  const g = grupo(p, parent, [0, s * 0.16, 0]);
  const azul = new THREE.MeshPhysicalMaterial({ color: 0x0a48d8, roughness: 0.6, emissive: 0x021050 }), bl = new THREE.MeshStandardMaterial({ color: 0xf2f0e8, roughness: 0.5 });
  mesh(caja(0.56, 0.16, 0.98, 0.075), bl, [0, 0.08, 0.14], g);
  mesh(esculpir(esfera(0.3, 48, 32), q => { q.x *= 0.9; q.y *= q.y > 0 ? 0.85 : 0.3; q.z *= 1.55; if (q.z < 0) q.y *= 1 + 0.35 * Math.min(1, -q.z * 3); }), azul, [0, 0.19, 0.12], g);
  mesh(esculpir(esfera(0.22, 32, 24), q => { q.y *= q.y > 0 ? 0.6 : 0.2; }), bl, [0, 0.165, 0.45], g);
  mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 32), bl, [0, 0.4, -0.12], g, { r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) { const z = 0.03 + i * 0.085, y = 0.46 - i * 0.03; for (const d of [-1, 1]) mesh(tubo([V(-0.13, y - 0.04, z - 0.04 * d), V(0, y + 0.012, z), V(0.13, y - 0.04, z + 0.04 * d)], 0.019, 10, 6), bl, null, g); }
  for (const d of [-1, 1]) { mesh(tubo([V(0, 0.47, 0.02), V(d * 0.17, 0.53, 0.05), V(d * 0.2, 0.43, 0.14), V(0.01 * d, 0.46, 0.04)], 0.018, 24, 6), bl, null, g); mesh(tubo([V(0, 0.46, 0.04), V(d * 0.15, 0.44, 0.2), V(d * 0.235, 0.27, 0.28)], 0.018, 14, 6), bl, null, g);
    mesh(tubo([V(d * 0.26, 0.19, -0.1), V(d * 0.275, 0.24, 0.15), V(d * 0.24, 0.17, 0.36)], 0.022, 14, 6), bl, null, g); }
  return g;
}
function bota(parent, p, s) {
  const g = grupo(p, parent, [0, s * 0.18, 0]), R = azar(5 + s);
  const cu = new THREE.MeshPhysicalMaterial({ color: 0x15100c, roughness: 0.42, clearcoat: 0.3, bumpMap: textura(128, 128, c => { c.fillStyle = '#777'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 700; i++) { c.fillStyle = R() < .5 ? '#333' : '#bbb'; c.fillRect(R() * 128, R() * 128, 3, 2); } }, false), bumpScale: 2 });
  const barro = new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 0.5 });
  mesh(torno([[0.3, 0.2], [0.34, 0.5], [0.4, 0.95], [0.43, 1.05], [0.36, 1.05]], 40), cu, null, g);
  mesh(esculpir(esfera(0.37, 48, 32), q => { q.y *= q.y > 0 ? 0.9 : 0.4; q.z *= 1.45; }), cu, [0, 0.24, 0.17], g);
  mesh(caja(0.76, 0.14, 1.16, 0.06), cu, [0, 0.07, 0.17], g);
  const pegotes = []; for (let i = 0; i < 70; i++) { const a = R() * 6.283, rr = 0.5 + R() * R() * 0.0; pegotes.push([Math.cos(a) * 0.36, 0.05 + R() * R() * 0.3, 0.17 + Math.sin(a) * 0.53, 0.015 + R() * 0.035]); }
  copos(pegotes, barro, g).scale.y = 0.6; return g;
}
function gorro(cab, rojo, blanco, caida = 0, lado = 1) {
  const gg = grupo([0, caida, 0], cab);
  const t = torno([[1.07, 0.45], [1.05, 0.75], [0.86, 1.14], [0.55, 1.46], [0.25, 1.62], [0.03, 1.66]], 64);
  esculpir(t, p => { const k = suave(0.9, 1.66, p.y); p.x += lado * k * k * 0.75; p.y -= k * k * 0.1; });
  mesh(t, rojo, null, gg);
  const borde = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; borde.push([Math.cos(a) * 1.05, 0.55 - Math.sin(a) * 0.12, Math.sin(a) * 1.0, 0.17]); }
  copos(borde, blanco, gg); copos([[lado * 0.95, 1.18, 0, 0.26]], blanco, gg);
  return gg;
}
const labio = () => arcilla('#8c3b38', { rough: 0.5 });
const tira = (pts, r, mat, parent) => mesh(tubo(pts, t => r * (0.25 + 0.75 * Math.sin(t * Math.PI)), 24, 8), mat, null, parent);

// cuerpo de Papá Noel: ancho, panza, hombros caídos
function cuerpo(g, { abrigo, pantalon, blanco, cinto, k = 1, alto = 1 }) {
  const torso = grupo([0, 0.9 * alto, 0], g);
  const geo = torno([[0.1, -0.12], [0.86, -0.06], [0.98, 0.15], [1.1, 0.55], [1.06, 0.95], [0.86, 1.35], [0.66, 1.65], [0.47, 1.86], [0.28, 2.0], [0.05, 2.04]].map(([x, y]) => [x * k, y * alto]), 80);
  esculpir(geo, p => { p.z *= 0.78; if (p.z > 0) p.z *= 1 + 0.32 * Math.exp(-((p.y / alto - 0.6) ** 2) / 0.22); const a = Math.atan2(p.z, p.x); const f = 1 + 0.025 * Math.sin(a * 11 + p.y * 2) * suave(0.5, -0.05, p.y) - 0.025 * Math.exp(-(p.x * p.x) / 0.003); p.x *= f; p.z *= f; });
  mesh(geo, abrigo, null, torso);
  const zf = y => { const P = [[-0.06, 0.86], [0.15, 0.98], [0.55, 1.1], [0.95, 1.06], [1.35, 0.86], [1.65, 0.66], [1.86, 0.47]]; let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const r = lerp(P[i][1], P[i + 1][1], clamp((y - P[i][0]) / (P[i + 1][0] - P[i][0]))); return r * k * 0.78 * (1 + 0.32 * Math.exp(-((y - 0.6) ** 2) / 0.22)); };
  const ruedo = []; for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283; ruedo.push([Math.cos(a) * 0.9 * k, -0.03, Math.sin(a) * 0.72 * k, 0.12 + 0.015 * Math.sin(i * 3)]); }
  copos(ruedo, blanco, torso);
  const n0 = torso.children.length;
  mesh(torno([[1.085 * k, 0.4], [1.135 * k, 0.45], [1.14 * k, 0.68], [1.1 * k, 0.72]].map(([x, y]) => [x, y * alto]), 80), cinto, null, torso, { s: [1, 1, 0.985] }).geometry.translate(0, 0, 0);
  torso.children.at(-1).scale.set(1, 1, 1); esculpir(torso.children.at(-1).geometry, p => { p.z *= 0.79; if (p.z > 0) p.z *= 1 + 0.32 * Math.exp(-((p.y / alto - 0.6) ** 2) / 0.22); });
  mesh(caja(0.36, 0.3, 0.08, 0.04), metal(0xd6a93c, 0.28), [0, 0.56 * alto, zf(0.56) + 0.03], torso);
  for (const y of [0.95, 1.22, 1.48]) mesh(esfera(0.075, 16, 12), cinto, [0, y * alto, zf(y) + 0.02], torso);
  const cint = torso.children.slice(n0);
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.45 * k, 1.05 * alto, 0), V(s * 0.49 * k, 0.62 * alto, 0), V(s * 0.5 * k, 0.32, 0)], t => (0.4 - 0.1 * t) * k, 18, 24), pantalon, null, g);
    mesh(esfera(0.36 * k, 32, 20), abrigo, [s * 0.74 * k, 1.47 * alto, 0], torso, { s: [1, 0.85, 0.9] });
  }
  return { torso, zf, cinturon: v => cint.forEach(o => o.visible = v) };
}
export function noel1() {
  const g = new THREE.Group(), R = azar(12), piel = '#dca184';
  const rojo = terciopelo('#c4141c', 0xff7a6a), blanco = fieltro('#f0ebe0'), cuero = new THREE.MeshStandardMaterial({ color: 0x1c130d, roughness: 0.4 });
  const pies = [-1, 1].map(s => zapatilla(g, [s * 0.54, 0, 0.12], s));
  const { torso, zf, cinturon } = cuerpo(g, { abrigo: rojo, pantalon: rojo, blanco, cinto: cuero });
  const manoM = arcilla(piel);
  const brazos = [-1, 1].map(s => brazo(torso, [s * 0.78, 1.45, 0], { r: 0.27, mat: rojo, piel: manoM, puno: blanco, tam: 1.05 }));
  const reposo = () => brazos.forEach((b, i) => b.poner([(i ? 1 : -1) * 1.3, 0.25, 0.28], { curva: 0.45, codo: [(i ? 1 : -1) * 0.3, 0.05, -0.1] }));
  const cab = grupo([0, 2.5, 0.08], torso), c = grupo(null, cab); c.scale.setScalar(0.66);
  const mp = matPiel(piel); mesh(cabezaBase(piel, { nariz: 0.13 }), mp, null, c);
  // cara falsa (debajo): ojos negros, sonrisa de dientes finos demasiado ancha
  const falsa = grupo(null, c);
  for (const s of [-1, 1]) { const o = ojo(0.2, mp, { negro: true, pestanas: false }); o.g.position.set(s * 0.36, 0.04, 0.76); o.abrir(1); falsa.add(o.g);
    mesh(esfera(0.23, 24, 16), new THREE.MeshStandardMaterial({ color: 0x3a1418, roughness: 0.9 }), [s * 0.36, 0.04, 0.68], falsa, { s: [1.15, 1.1, 0.8] }); }
  const sup = (u, y, k = 1.02) => { const x = u * 0.8, z = Math.sqrt(Math.max(0.04, 1.02 - x * x * 0.86 - y * y * 0.9)); return V(x, y, z * k + 0.04); };
  const yA = u => -0.47 + 0.34 * u * u, yB = u => -0.75 + 0.6 * u * u;
  { const pos = [], idx = []; for (let i = 0; i <= 48; i++) { const u = i / 24 - 1; for (const y of [yA(u), yB(u)]) pos.push(...sup(u, y, 1.025).toArray()); } for (let i = 0; i < 48; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); mesh(bg, new THREE.MeshStandardMaterial({ color: 0x120204, side: THREE.DoubleSide }), null, falsa); }
  const diente = new THREE.MeshPhysicalMaterial({ color: 0xe6dcc0, roughness: 0.3, emissive: 0x2a261c });
  for (let i = 0; i < 27; i++) for (const [f, d] of [[yA, -1], [yB, 1]]) { const u = -0.95 + i * 0.0715 + (d > 0 ? 0.035 : 0), h = (yA(u) - yB(u)) * (0.45 + R() * 0.2), p = sup(u, f(u), 1.05), q = sup(u, f(u) + d * h, 1.06); mesh(tubo([p, p.clone().lerp(q, 0.5), q], t => 0.024 * (1 - t * 0.85), 5, 6), diente, null, falsa, { cast: false }); }
  for (const f of [yA, yB]) { const pts = []; for (let i = 0; i <= 24; i++) pts.push(sup(i / 12 - 1, f(i / 12 - 1), 1.055)); tira(pts, 0.034, labio(), falsa); }
  // careta: la cara de papá (se corre)
  const careta = grupo(null, c);
  const shell = new THREE.SphereGeometry(1.0, 80, 60, Math.PI / 2 - 1.15, 2.3, 0.55, 2.05); shell.deleteAttribute('uv');
  const molde = cabezaBase(piel, { nariz: 0.13 });
  { const s2 = cabezaBase(piel, { nariz: 0.13 }); const p = s2.attributes.position, col = s2.attributes.color, ix = s2.index.array, keep = [];
    for (let i = 0; i < ix.length; i += 3) { const [a, b, d] = [ix[i], ix[i + 1], ix[i + 2]]; const z = (p.getZ(a) + p.getZ(b) + p.getZ(d)) / 3, y = (p.getY(a) + p.getY(b) + p.getY(d)) / 3; if (z > 0.3 && y < 0.62) keep.push(a, b, d); }
    s2.setIndex(keep); s2.scale(1.035, 1.02, 1.06); const m2 = mp.clone(); m2.userData.piel = piel; m2.side = THREE.DoubleSide; mesh(s2, m2, null, careta); }
  const ojos = [-1, 1].map(s => { const o = ojo(0.17, mp, { iris: '#5a3a1e', pestanas: false }); o.g.position.set(s * 0.34, 0.01, 0.9); careta.add(o.g); return o; });
  const castano = pelos(0x3e2210, 0.6);
  const cejas = [-1, 1].map(s => tira([V(s * 0.15, 0.25, 1.06), V(s * 0.36, 0.33, 1.02), V(s * 0.57, 0.24, 0.86)], 0.055, castano, careta));
  const bigote = grupo([0, -0.4, 1.12], careta);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tira([V(s * 0.0, 0.04 - i * 0.022, 0.02), V(s * 0.24, 0.04 - i * 0.03, 0.01 - i * 0.01), V(s * (0.46 + i * 0.015), -0.09 - i * 0.018, -0.17)], 0.066 - i * 0.008, castano, bigote);
  const sonrisa = tira([V(-0.3, -0.56, 1.02), V(0, -0.66, 1.07), V(0.3, -0.56, 1.02)], 0.042, labio(), careta);
  tira([V(-0.23, -0.57, 1.04), V(0, -0.615, 1.085), V(0.23, -0.57, 1.04)], 0.028, diente, careta);
  // anteojitos
  const oro = metal(0xc9a558, 0.25), lentes = grupo([0, -0.04, 1.14], careta);
  for (const s of [-1, 1]) { mesh(new THREE.TorusGeometry(0.23, 0.017, 8, 40), oro, [s * 0.34, 0, 0], lentes); mesh(tubo([V(s * 0.57, 0.02, 0), V(s * 0.85, 0.08, -0.4), V(s * 0.98, 0.0, -1.0)], 0.014, 12, 5), oro, null, lentes); }
  mesh(tubo([V(-0.11, 0.02, 0), V(0, 0.07, 0.03), V(0.11, 0.02, 0)], 0.015, 8, 5), oro, null, lentes);
  // pelo castaño
  const L = []; for (let i = 0; i < 70; i++) { const az = Math.PI + (R() - 0.5) * 4.4, p = 0.5 + R() * 1.3; L.push([[sph(az, p, 1.0), sph(az + .1, p + 0.25, 1.11), sph(az + .2, p + 0.5, 1.06)], 0.07 + R() * 0.04]); }
  for (let i = 0; i < 9; i++) { const az = -0.8 + i * 0.2; L.push([[sph(az * .5, 0.5, 1.0), sph(az, 0.8, 1.09), sph(az + 0.35, 0.98, 1.05)], 0.07]); }
  mechones(L, castano, c, 0.08); casquete(castano, c, 0.7);
  for (const s of [-1, 1]) mesh(esfera(0.2, 24, 16), arcilla('#d8917a'), [s * 1.0, -0.1, 0], c, { s: [0.5, 1, 0.8] });
  // barba de algodón + elástico visible
  const barba = grupo(null, c), algodon = fieltro('#f6f3ea', { rep: 1 }); algodon.sheen = 1;
  const B = []; for (let i = 0; i < 190; i++) { const u = R() * 2 - 1, v = R(); const a = u * 1.25; const y = -0.58 - 0.36 * u * u * -1 - v * (1.05 - 0.75 * Math.abs(u)); B.push([Math.sin(a) * (0.95 - 0.15 * v), y + 0.0, Math.cos(a) * (1.02 - 0.12 * v) + R() * 0.08, 0.12 + R() * 0.07]); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) B.push([s * (0.82 + i * 0.012), -0.45 + i * 0.07, 0.55 - i * 0.05, 0.11]);
  copos(B.map(([x, y, z, r]) => [x, Math.min(y, -0.5 + 0.75 * suave(0.45, 0.85, Math.abs(x))), z + 0.06, r]), algodon, barba);
  const elastM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, emissive: 0x8a8a92 });
  const elasticos = [-1, 1].map(s => mesh(new THREE.BufferGeometry(), elastM, null, c));
  let prevE = '';
  // tiron: desplaza la barba (unidades de cabeza) y estira el elástico
  const estirar = (dy = 0, dz = 0) => { barba.position.set(0, -dy, dz); const key = dy + ',' + dz; if (key === prevE) return; prevE = key;
    [-1, 1].forEach((s, i) => { elasticos[i].geometry.dispose(); elasticos[i].geometry = tubo([V(s * 0.84, -0.14 - dy, 0.7 + dz), V(s * 1.1, -0.04 - dy * 0.35, 0.46 + dz * 0.4), V(s * 1.17, 0.1, 0.18), V(s * 1.17, 0.19, -0.04), V(s * 1.12, 0.02, -0.2)], Math.max(0.018, 0.03 - dy * 0.01), 28, 8); }); };
  estirar(0, 0);
  const sacarBarba = v => { barba.visible = v; elasticos.forEach(e => e.visible = v); };
  const gr = gorro(c, rojo, blanco, 0.02, 1);
  const sinGorro = v => { gr.visible = !v; };
  // k: 0 = papá, 1 = careta corrida
  const correr = (k, fuera = 0) => { careta.position.set(k * 0.92 + fuera * 3.0, -k * 0.34 - fuera * 1.3, k * 0.28); careta.rotation.set(0, k * 0.22 + fuera * 0.4, -k * 0.38 - fuera * 0.8); careta.scale.set(1 - 0.24 * k, 1 - 0.05 * k, 1 - 0.1 * k); falsa.visible = k > 0.01; };
  correr(0); reposo();
  return g.pj = { nombre: 'noel1', g, torso, cab, c, pies, brazos, reposo, ojos, barba, estirar, sacarBarba, correr, bigote, sonrisa, lentes, sinGorro, cinturon };
}
export function noel2() {
  const g = new THREE.Group(), R = azar(33), piel = '#dca184';
  const bordo = terciopelo('#62101f', 0xd06070), pielB = fieltro('#b9ab95'), cuero = new THREE.MeshStandardMaterial({ color: 0x0e0a07, roughness: 0.45 });
  const pies = [-1, 1].map(s => bota(g, [s * 0.64, 0, 0.1], s));
  const { torso, cinturon } = cuerpo(g, { abrigo: bordo, pantalon: bordo, blanco: pielB, cinto: cuero, k: 1.2, alto: 1.28 });
  const guante = fieltro('#17100d');
  const brazos = [-1, 1].map(s => brazo(torso, [s * 0.98, 1.88, 0], { r: 0.34, mat: bordo, piel: guante, puno: pielB, tam: 1.45 }));
  const reposo = () => brazos.forEach((b, i) => b.poner([(i ? 1 : -1) * 1.58, 0.15, 0.3], { curva: 0.4, codo: [(i ? 1 : -1) * 0.3, 0, -0.1] }));
  const cab = grupo([0, 3.05, 0.12], torso), c = grupo(null, cab); c.scale.setScalar(0.72);
  const mp = matPiel(piel); mesh(cabezaBase(piel, { nariz: 0.14, extra: [[[0.36, 0.05, 0.88], 0.3, '#8a5450', 0.35], [[-0.36, 0.05, 0.88], 0.3, '#8a5450', 0.35]] }), mp, null, c);
  const ojos = [-1, 1].map(s => { const o = ojo(0.14, mp, { iris: '#54708f', pestanas: false }); o.g.position.set(s * 0.34, 0.03, 0.88); c.add(o.g); o.abrir(0.8); return o; });
  const gris = new THREE.MeshPhysicalMaterial({ color: 0x9d978c, roughness: 0.75, sheen: 0.8, sheenColor: new THREE.Color(0xffffff) });
  const boca = grupo([0, -0.56, 1.0], c);
  tira([V(-0.24, 0.02, 0), V(0, -0.05, 0.07), V(0.24, 0.02, 0)], 0.05, labio(), boca);
  const barba = grupo(null, c), L = [];
  const rizo = (p0, p1, p2, r) => { const q = new THREE.QuadraticBezierCurve3(p0, p1, p2), f = R() * 6, pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, v = q.getPoint(t); v.x += Math.sin(t * 8 + f) * 0.06 * t; v.z += Math.cos(t * 8 + f) * 0.05 * t; pts.push(v); } L.push([pts, r]); };
  for (let i = 0; i < 170; i++) { const u = R() * 2.2 - 1.1, x = Math.sin(u) * 0.95, y = -0.66 + 0.5 * u * u * 0.6 - R() * 0.2, z = Math.cos(u) * 0.78, largo = (1.15 - Math.abs(u)) * 1.65 + 0.3;
    rizo(V(x, y, z), V(x * 1.15, y - largo * 0.5, z + 0.45), V(x * (0.55 + R() * 0.3), y - largo - R() * 0.3, z * 0.7 + 0.35), 0.06 + R() * 0.045); }
  mechones(L, gris, barba, 0.06); L.length = 0;
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) rizo(V(s * 0.03, -0.37 - R() * .05, 1.12), V(s * 0.45, -0.3 - i * 0.015, 1.14), V(s * (0.75 + R() * .2), -0.65 - R() * .25, 0.75), 0.062);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) rizo(V(s * (0.12 + i * 0.05), 0.27 - i * .002, 1.0 - i * .008), V(s * (0.3 + i * 0.05), 0.34, 1.04 - i * .02), V(s * (0.45 + i * .06), 0.18, 0.92 - i * .04), 0.06);
  for (let i = 0; i < 130; i++) { const az = Math.PI + (R() - 0.5) * 4.0, p = 0.75 + R() * 1.1; rizo(sph(az, p, 1.03), sph(az, p + 0.45, 1.22), sph(az + R() * .3 - .15, p + 0.95, 1.1), 0.075); }
  mechones(L, gris, c, 0.06); casquete(gris, c, 0.55);
  gorro(c, bordo, pielB, -0.1, -1);
  const sonreir = k => { boca.scale.set(0.8 + 0.5 * k, 1 + 0.9 * k, 1); boca.position.y = -0.56 + 0.02 * k; ojos.forEach(o => o.abrir(0.8 - 0.1 * k)); };
  sonreir(0); reposo();
  return g.pj = { nombre: 'noel2', g, torso, cab, c, pies, brazos, reposo, ojos, barba, sonreir, cinturon };
}
