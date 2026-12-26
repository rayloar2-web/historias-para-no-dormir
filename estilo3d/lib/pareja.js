// pareja adulta del 123: esposa({palido,agitado}), marido({palido,agitado}) y manoLarga(). Miran a +z, origen en el piso.
// Parten de la estructura de familia.js (mama/papa) con brazos desnudos y muñeca a la vista.
import { THREE, V, mesh, grupo, tubo, esfera, torno, esculpir, paramet, azar, clamp, lerp, suave } from './base.js';
import { arcilla, tela, textura } from './materiales.js';
import { cabezaBase, ojo, matPiel, mechones, pelos, casquete, mano } from './personajes.js';
import { expresion as E } from './caras.js';
import { articular, inercia } from './movimiento.js';

const PI = Math.PI;
const sph = (az, pol, r) => V(Math.sin(pol) * Math.sin(az) * r, Math.cos(pol) * r, Math.sin(pol) * Math.cos(az) * r);
const elip = (parent, mat, pos, r) => mesh(esfera(1, 32, 24), mat, pos, parent, { s: r });
const mezcla = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

// ---------- brazo desnudo: misma API que brazo() de reparto.js, con muñeca fina y ancla ----------
function brazoPiel(torso, hombro, { r, rm, mat, tam, largo, marcaMat }) {
  const mm = arcilla('#' + mat.color.getHexString(), { vc: true }), manga = mesh(new THREE.BufferGeometry(), mm, null, torso); manga.frustumCulled = false;
  let clara = false; const Wm = V(), Dm = V();
  // piel clara de la malla: color por vértice, sin borde ni relieve
  const pintar = () => { const p = manga.geometry.attributes.position; if (!p) return; mm.roughness = mat.roughness; const col = new Float32Array(p.count * 3), v = V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).sub(Wm); const s = v.dot(Dm), k = clara && v.length() < 0.2 ? Math.exp(-(((s + 0.085) / 0.05) ** 2)) : 0; col.set([1 + 0.2 * k, 1 + 0.25 * k, 1 + 0.29 * k], i * 3); }
    manga.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); };
  const m = mano(mat, { tam, liso: true }); torso.add(m.g);
  const H = V(...hombro), lado = Math.sign(hombro[0]);
  const bola = mesh(esfera(r * 1.04, 28, 20), mat, hombro, torso);
  // ancla: +z hacia la mano, +y el dorso
  const ancla = grupo(null, torso);
  const radio = t => { const K = [[0, r], [0.22, r * 0.92], [0.5, r * 0.7], [0.62, r * 0.76], [0.88, rm * 1.08], [1, rm]]; let i = 0; while (t > K[i + 1][0]) i++; return lerp(K[i][1], K[i + 1][1], (t - K[i][0]) / (K[i + 1][0] - K[i][0])); };
  let prev = '';
  const poner = (fin, { codo = [lado * 0.2, -0.08, -0.12], curva = 0.25, giro = 0, dir = null, dorso = null, doblez = false, indice = null, muneca = 0 } = {}) => {
    const F = Array.isArray(fin) ? V(...fin) : fin.clone(); api.F = F; api.args = [F, { codo, curva, giro, dir, dorso, doblez, indice, muneca }];
    const key = [F.toArray(), codo, curva, giro, dir, dorso, doblez, indice, muneca, H.toArray()].join(); if (key === prev) return; prev = key;
    // codo real: dos tramos de largo fijo, doblado hacia donde diga `codo`
    const u = F.clone().sub(H), d = u.length(), eje = u.normalize(), fuera = V(...codo), perp = fuera.clone().addScaledVector(eje, -fuera.dot(eje)).normalize();
    const L = Math.max(doblez || largo, d * 1.001) / 2, alto = Math.sqrt(Math.max(0, L * L - d * d / 4));
    const Ec = H.clone().lerp(F, 0.5).addScaledVector(perp, Math.max(alto, fuera.length() * 0.25));
    const D = dir ? V(...dir).normalize() : F.clone().sub(Ec).normalize();
    if (muneca) D.applyAxisAngle(V(1, 0, 0), muneca);
    m.g.position.copy(F).addScaledVector(D, -0.05 * tam);
    if (dorso) { const y = V(...dorso); y.addScaledVector(D, -y.dot(D)).normalize(); const x = y.clone().cross(D); m.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, D)); }
    else { m.g.quaternion.setFromUnitVectors(V(0, 0, 1), D); m.g.rotateZ(giro); }
    const W = m.g.position.clone().addScaledVector(D, 0.005);
    ancla.position.copy(W).addScaledVector(D, -0.01); ancla.quaternion.copy(m.g.quaternion);
    const pre = W.clone().addScaledVector(D, -0.16);
    manga.geometry.dispose(); manga.geometry = tubo([H, H.clone().lerp(Ec, 0.55).addScaledVector(perp, 0.012), Ec, Ec.clone().lerp(pre, 0.55), pre, W.clone().addScaledVector(D, 0.035)], radio, 44, 20); Wm.copy(W); Dm.copy(D); pintar();
    for (let i = 0; i < 5; i++) m.curvar(i, curva);
    if (indice !== null) m.curvar(1, indice);
  };
  const api = { poner, mano: m, H, F: null, muneca: ancla, radioMuneca: rm, marca: (v = true) => { if (clara !== v) { clara = v; pintar(); } }, ver: v => { manga.visible = m.g.visible = bola.visible = ancla.visible = v; } };
  return api;
}
// cejas con pivote propio: (subir[2], inclinar[2]), como las de familia.js
function cejas(c, mat, { x = 0.36, y, z = 0.985, r }) {
  const L = [-1, 1].map(s => { const g = grupo([s * x, y, z], c); mesh(tubo([V(-s * 0.19, -0.02, 0.02), V(0, 0.03, 0.02), V(s * 0.21, -0.025, -0.13)], t => r * (0.45 + 0.55 * Math.sin(t * PI)), 20, 8), mat, null, g, { cast: false }); return g; });
  return (sube = [0, 0], inc = [0, 0]) => L.forEach((g, i) => { g.position.y = y + sube[i]; g.rotation.z = inc[i] * (i ? 1 : -1); });
}
const oreja = (c, piel) => { for (const s of [-1, 1]) elip(c, arcilla(piel), [s * 0.96, -0.1, 0], [0.09, 0.2, 0.14]); };

// ---------- poses compartidas ----------
function poses(pj, { cadera, gros }) {
  const g = pj.g, B = pj.brazos;
  const suelo = () => { g.rotation.set(0, 0, 0); g.position.y = 0; pj.sentar(0); };
  // de pie: deshace las poses de cama
  const dePie = () => { pj.reposo(); suelo(); };
  // sentado con la cola a la altura `alto` (la cama). piernas: 'colgando' | 'estiradas'
  const sentadoCama = ({ alto = 1.45, piernas = 'colgando' } = {}) => {
    pj.reposo(); g.rotation.set(0, 0, 0); g.position.y = alto + 0.17 - cadera;
    const L = pj.patas[0].largo / 2;
    pj.patas.forEach((p, i) => piernas === 'estiradas' ? p.poner(L * 1.995, L * 1.99 - i * 0.02, -0.7) : p.poner(L * (0.98 + i * 0.04), L * (1 - i * 0.05), 0.25));
    pj.sentar(1); pj.torso.rotation.x = 0.05;
    B.forEach((b, i) => { const s = i ? 1 : -1; b.poner([s * 0.3, 0.14, 0.66], { codo: [s * 0.3, -0.05, -0.1], dir: [-s * 0.3, -0.25, 0.9], dorso: [0, 1, 0], curva: 0.3 }); });
  };
  // acostado: k 0 boca arriba → 1 de costado (cara hacia +x*lado). El origen del PADRE de g es el colchón bajo la cadera; cabeza hacia -z.
  const acostado = (k = 1, { lado = 1, alto = 0 } = {}) => {
    pj.reposo(); const h = lerp(gros[0], gros[1], k);
    g.rotation.set(-PI / 2, lado * k * PI / 2, 0); g.position.set(0, alto + h, cadera); pj.sentar(0);
    pj.patas.forEach((p, i) => { const arriba = i === (lado > 0 ? 0 : 1); p.poner(k * (arriba ? 0.5 : 0.12), k * (arriba ? 0.3 : 0.06), 0.5); });
    pj.cab.rotation.x = 0.22 * (1 - k); pj.cab.rotation.z = lado * 0.17 * k;
    B.forEach((b, i) => {
      const s = i ? 1 : -1, arriba = s === -lado, y = pj.hombroY;
      // boca arriba: brazos a los costados sobre la sábana
      const A = { F: [s * (pj.ancho + 0.3), y - 1.12, -h + 0.13], d: [s * 0.12, -1, 0], up: [0, 0, 1], codo: [s * 0.3, 0, 0.02] };
      // de costado: el de arriba cruza hacia adelante apoyado en la sábana; el de abajo dobla junto a la cara
      const C = arriba ? { F: [lado * (h - 0.13), y - 0.62, 0.86], d: [0, -0.45, 1], up: [-lado, 0, 0], codo: [-lado * 0.12, -0.3, 0.05] }
        : { F: [lado * (h - 0.13), y + 0.2, 0.86], d: [0, 0.55, 0.8], up: [-lado, 0, 0], codo: [0, -0.35, 0.05] };
      const mx = (a, c) => a.map((v, j) => lerp(v, c[j], k));
      b.poner(mx(A.F, C.F), { dir: mx(A.d, C.d), dorso: mx(A.up, C.up), codo: mx(A.codo, C.codo), curva: 0.22 });
    });
    pj.caer?.();
  };
  // k 0..1: levanta los dos antebrazos y muestra las muñecas peladas (palmas al frente). Va después de la pose
  const mostrarMunecas = (k = 1) => { const L = (a, c) => a.map((v, j) => lerp(v, c[j], k));
    B.forEach((b, i) => { const s = i ? 1 : -1, y = pj.hombroY; if (k <= 0) return;
      b.poner(L([s * (pj.ancho + 0.2), y - 1.15, 0.1], [s * 0.42, y - 0.18, 0.82]), { codo: L([s * 0.14, 0, -0.1], [s * 0.12, -0.6, 0.12]), dorso: L([s, 0, 0], [0, 0, -1]), curva: 0.18 }); }); };
  Object.assign(pj, { dePie, sentadoCama, acostado, mostrarMunecas });
}

// ---------- esposa ----------
// palido = la de la cama (prolija, ojeras); agitado = la de la puerta (transpirada, pelo revuelto y pegado). Mismo rostro, pelo y camisón.
export function esposa({ palido = 0, agitado = 0 } = {}) {
  const g = new THREE.Group(), R = azar(135), piel = mezcla('#e0a98a', '#cdbab2', palido * 0.6), mpl = arcilla(piel), pies = [];
  const vino = tela('#701c33', { rep: 1.4, hilo: 3 }), ribete = tela('#4c1022', { rep: 2 });
  const HIP = 1.7;
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.19, HIP, 0), V(s * 0.2, 1.3, 0.015), V(s * 0.2, 0.92, 0.02), V(s * 0.205, 0.55, 0), V(s * 0.21, 0.13, 0)], t => t < 0.5 ? lerp(0.17, 0.095, t * 2) : lerp(0.095, 0.062, t * 2 - 1) + 0.028 * Math.exp(-(((t - 0.65) / 0.09) ** 2)), 40, 20), mpl, null, g);
    const p = grupo([s * 0.22, 0.085, 0.09], g, [0, s * 0.12, 0]); pies.push(p);
    mesh(esculpir(esfera(0.115, 32, 20), q => { q.z *= 1.85; q.y *= 0.66; if (q.z > 0.08) q.x *= 1.1; }), mpl, null, p);
  }
  // pollera del camisón: se dobla sobre los muslos al sentarse
  const falda = torno([[0.475, 0.98], [0.46, 1.05], [0.44, 1.3], [0.425, 1.55], [0.415, 1.72], [0.36, 1.9], [0.31, 2.02]], 72).rotateY(PI);
  esculpir(falda, p => { const a = Math.atan2(p.z, p.x), k = clamp((1.8 - p.y) / 0.8); const f = 1 + 0.035 * k * Math.sin(a * 11); p.x *= f; p.z *= f * 0.7; });
  const fm = mesh(falda, vino, null, g); fm.frustumCulled = false;
  const fb = falda.attributes.position.array.slice(); let sent = 0, fdz = 0, fdx = 0, fk = '';
  const vestir = () => {
    // muslos: la pollera cede para que las piernas no la atraviesen al caminar
    const muslos = sent ? [] : (g.pj?.patas || []).map(q => ({ x: q.cadera.position.x, a: -q.cadera.rotation.x }));
    const key = `${sent},${fdz},${fdx},${muslos.map(q => q.a.toFixed(3))}`; if (key === fk) return; fk = key; const p = falda.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = fb[i * 3], y = fb[i * 3 + 1], z = fb[i * 3 + 2], w = clamp((1.9 - y) / 0.95) ** 1.5;
      const a = -sent * PI / 2 * suave(1.86, 1.42, y), c = Math.cos(a), n = Math.sin(a), yy = y - HIP, zz = z * (1 - 0.12 * sent);
      let nz = yy * n + zz * c + fdz * w;
      for (const q of muslos) { const cerca = Math.exp(-(((x - q.x) / 0.2) ** 4)) * suave(HIP, HIP - 0.45, y), pz = Math.tan(clamp(q.a, -0.8, 0.8)) * (HIP - y);
        if (z > 0) nz += Math.max(0, pz + 0.17 - nz) * cerca; else nz -= Math.max(0, nz - (pz - 0.15)) * cerca; }
      p.setXYZ(i, x + fdx * w, HIP + yy * c - zz * n, nz);
    }
    p.needsUpdate = true; falda.computeVertexNormals();
  };
  const torso = grupo([0, 1.75, 0], g);
  const perfil = [[0.05, -0.05], [0.34, -0.02], [0.33, 0.12], [0.27, 0.32], [0.31, 0.52], [0.35, 0.68], [0.35, 0.82], [0.33, 0.93], [0.2, 1.02], [0.05, 1.05]];
  mesh(esculpir(torno(perfil, 56).rotateY(PI), p => { p.z *= 0.68; }), mpl, null, torso);
  // corpiño: el mismo perfil apenas más grande, con escote
  mesh(esculpir(torno([[0.352, -0.03], [0.344, 0.12], [0.283, 0.32], [0.323, 0.52], [0.362, 0.66], [0.364, 0.75]], 72).rotateY(PI), p => { p.z *= 0.69; if (p.y > 0.66) p.y -= 0.09 * Math.exp(-((p.x / 0.13) ** 2)) * (p.z > 0 ? 1 : 0); for (const s of [-1, 1]) p.z += 0.055 * Math.exp(-(((p.x - s * 0.14) / 0.12) ** 2 + ((p.y - 0.57) / 0.11) ** 2)) * (p.z > 0 ? 1 : 0); }), vino, null, torso);
  for (const s of [-1, 1]) mesh(tubo([V(s * 0.17, 0.72, 0.245), V(s * 0.22, 0.9, 0.228), V(s * 0.24, 1.012, 0.06), V(s * 0.24, 1.005, -0.09), V(s * 0.21, 0.73, -0.23)], 0.02, 30, 8), ribete, null, torso);
  mesh(tubo([V(0, 0.95, 0), V(0, 1.38, 0.01)], t => 0.125 - 0.025 * Math.sin(t * PI), 10, 24), mpl, null, torso);
  const cab = grupo([0, 1.55, 0.02], torso), c = grupo(null, cab); c.scale.setScalar(0.57);
  const mp = matPiel(piel); mesh(cabezaBase(piel, { nariz: 0.1, extra: palido ? [[[0.37, -0.12, 0.9], 0.15, '#6e4a52', 0.4 * palido], [[-0.37, -0.12, 0.9], 0.15, '#6e4a52', 0.4 * palido]] : [] }), mp, null, c); oreja(c, mezcla('#d89880', '#c2aca6', palido * 0.6));
  const ojos = [-1, 1].map(s => { const o = ojo(0.185, mp, { iris: '#43260f' }); o.g.position.set(s * 0.355, 0, 0.765); o.g.rotation.y = s * 0.08; c.add(o.g);
    // línea de pestañas cuando cierra los ojos (si no, quedan dos bolas lisas)
    const linea = mesh(tubo([V(-0.17, 0.012, 0.145), V(0, -0.033, 0.212), V(0.17, 0.012, 0.145)], t => 0.017 * (0.4 + Math.sin(t * PI)), 16, 6), arcilla('#2a1710'), null, o.g, { cast: false });
    const real = o.abrir; o.abrir = k => { real(k); linea.visible = k < 0.15; }; o.abrir(1); return o; });
  const oscuro = pelos(0x22120c, 0.45), cj = cejas(c, oscuro, { y: 0.3, r: 0.027 });
  // pelo suelto: casquete, flequillo al costado y tres paños largos que arrastran
  const mh = pelos(0x25130c, 0.42); casquete(mh, c, 0.7);
  const fr = [];
  for (let i = 0; i < 30; i++) { const s = i < 10 ? -1 : 1, u = R(); fr.push([[sph(-0.45, 0.12 + u * 0.2, 1.05), sph(-0.45 + s * (0.55 + u * 0.3), 0.55 + u * 0.14, 1.11), sph(-0.45 + s * (1.2 + u * 0.25), 0.9 + u * 0.3, 1.11)], 0.07 + R() * 0.03]); }
  mechones(fr, mh, c);
  const pano = (az0, az1, n, frente) => {
    const gr = grupo(null, c), M = [];
    for (let i = 0; i < n; i++) {
      const az = lerp(az0, az1, (i + R() * 0.7) / n), sx = Math.sin(az), cz = Math.cos(az), largo = -1.55 - R() * 0.45;
      const fin = frente ? V(sx * 0.98 + (R() - 0.5) * 0.1, largo + 0.12, 0.12 + R() * 0.3) : V(sx * (0.95 + R() * 0.15), largo - 0.1, Math.min(-0.55, cz * 0.6 - 0.5));
      M.push([[sph(az * 0.55, 0.2 + R() * 0.25, 1.04), sph(az, 1.05, 1.13 + R() * 0.07), sph(az, 1.75, 1.14 + R() * 0.08), V(sx * 1.08, -0.95, frente ? cz * 0.6 + 0.05 : Math.min(-0.45, cz * 1.05)), fin], 0.085 + R() * 0.045]);
    }
    mechones(M, mh, gr); return gr;
  };
  const panos = [pano(1.85, 4.43, 44, false), pano(1.05, 1.85, 14, true), pano(-1.85, -1.05, 14, true)];
  // revuelto y pegado (agitada): mechones parados, mechas mojadas sobre frente y mejillas, gotas
  const revuelto = grupo(null, c), Mr = [], Q = azar(77);
  for (let i = 0; i < 46; i++) { const az = Q() * 6.283, p0 = 0.1 + Q() * 1.0; if (Math.cos(az) > 0.45 && p0 > 0.3) continue; Mr.push([[sph(az, p0, 1.04), sph(az + (Q() - 0.5) * 0.5, p0 + 0.08, 1.24 + Q() * 0.1), sph(az + (Q() - 0.5) * 1.2, p0 + 0.3, 1.24 + Q() * 0.2)], 0.022 + Q() * 0.016]); }
  for (const [a0, p0, a1, p1] of [[-0.42, 0.5, -0.3, 1.14], [0.16, 0.45, 0.36, 1.06], [-0.75, 0.7, -0.66, 1.75], [0.7, 0.7, 0.62, 2.0], [0.85, 0.8, 0.45, 2.2], [0.25, 0.4, 0.62, 1.12]])
    Mr.push([[sph(a0, p0, 1.1), sph((a0 + a1) / 2 + 0.08, (p0 + p1) / 2, 1.085), sph(a1, p1, 1.04)], 0.026]);
  mechones(Mr, mh, revuelto);
  const sudor = grupo(null, c), agua = new THREE.MeshPhysicalMaterial({ color: 0xbfd4e0, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75 });
  for (const [x, y, k] of [[0.55, 0.42, 1], [0.66, 0.16, 1.3], [-0.5, 0.45, 0.9], [-0.7, -0.05, 1.2], [0.18, 0.55, 0.8], [-0.22, 0.48, 1], [0.6, -0.25, 0.9], [-0.55, -0.4, 0.8]]) {
    const q = V(x, y, Math.sqrt(Math.max(0.05, 1 - x * x - y * y))).multiplyScalar(1.025);
    mesh(esculpir(esfera(0.028 * k, 12, 10), p => { p.y *= p.y > 0 ? 2 : 1.1; }), agua, q.toArray(), sudor, { cast: false });
  }
  const brazos = [-1, 1].map(s => brazoPiel(torso, [s * 0.37, 0.9, 0], { r: 0.105, rm: 0.052, mat: mpl, tam: 0.6, largo: 1.22, marcaMat: arcilla(mezcla(piel, '#fff4e8', 0.68)) }));
  const reposo = () => { sent = 0; fdz = 0; fdx = 0; vestir(); brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner([s * 0.54, -0.2, 0.08], { codo: [s * 0.12, 0, -0.1] }); }); };
  let ag = 0;
  const agitar = a => { ag = a; revuelto.visible = sudor.visible = a > 0.02; revuelto.scale.setScalar(lerp(0.9, 1, a)); mp.roughness = lerp(0.68, 0.4, a); mpl.roughness = lerp(0.68, 0.42, a); };
  const respirar = (t, k = 1) => { const a = Math.sin(t * lerp(1.9, 4.6, ag) + 0.8) * k * (1 - 0.7 * palido); torso.position.y = 1.75 + lerp(0.008, 0.02, ag) * a; torso.scale.z *= 1 + lerp(0.012, 0.05, ag) * a; };
  const labio = mezcla('#94343c', '#8a6a72', palido * 0.6);
  const pj = g.pj = { nombre: 'esposa', g, torso, cab, c, brazos, pies, ojos, cejas: cj, reposo, respirar, agitar, hombroY: 0.9, ancho: 0.37, boca0: -0.54, labio };
  pj.sentar = k => { sent = k; vestir(); };
  pj.faldear = (dz, dx) => { fdz = dz; fdx = dx; vestir(); };
  // boca fija (antes de que rostro() ponga la suya)
  const boca = mesh(tubo([V(-0.14, -0.54, 0.91), V(0, -0.535, 0.945), V(0.14, -0.54, 0.91)], t => 0.028 * (0.4 + Math.sin(t * PI)), 20, 8), arcilla(labio), null, c);
  pj.bocas = [boca];
  // pelo que arrastra: caminar/retroceder lo mueven solos
  const piv = V(0, 0.55, 0);
  pj.sueltos = panos.map(o => ({ o, piv, tipo: 'cuelga', g: 1.3, p: o.position.clone(), q: o.quaternion.clone() }));
  const girar = (o, q) => { o.position.copy(piv).sub(piv.clone().applyQuaternion(q)); o.quaternion.copy(q); };
  // arrastre del pelo al girar la cabeza: giro(t) = la misma curva que se le da a cab.rotation.y
  pj.melena = (t, giro) => { const d = clamp(inercia(giro, t, { f: 1.2, z: 0.3 }) * 0.8, -0.3, 0.3); panos.forEach(o => girar(o, new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.abs(d) * 0.2, d, -d * 0.4)))); };
  // gravedad: el pelo cae hacia abajo del mundo (acostada)
  pj.caer = (k = 0.22) => {   // acostada: el pelo sigue enmarcando la cara (con más caída parecía pelada)
     c.updateWorldMatrix(true, false); const abajo = V(0, -1, 0).applyQuaternion(c.getWorldQuaternion(new THREE.Quaternion()).invert()); const q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), abajo); q.slerp(new THREE.Quaternion(), 1 - k); panos.forEach(o => girar(o, q)); };
  // caras: neutra preocupada desconfiada miedo (boca cerrada) sorpresa sonrisa
  pj.expresiones = {
    neutra: E({ sup: 0.9, w: 0.135, cv: 0.008 }),
    sonrisa: E({ sup: 0.82, inf: 0.2, w: 0.22, cv: 0.075, y: 0.012, cs: 0.03, mej: 0.55 }),
    preocupada: E({ sup: 0.96, cs: 0.035, ci: 0.3, w: 0.12, cv: -0.035, ap: 0.35 }),
    desconfiada: E({ sup: 0.62, inf: 0.4, cs: [-0.045, 0.09], ci: [-0.24, 0.02], w: 0.125, cv: -0.018, tor: 0.035, ap: 0.6 }),
    miedo: E({ sup: 1.3, cs: 0.11, ci: 0.52, w: 0.15, cv: -0.034, ap: 1, y: -0.014 }),
    sorpresa: E({ sup: 1.2, cs: 0.12, ci: 0.12, w: 0.08, ab: 0.12, rd: 1, le: 0.2, y: -0.015 }),
    dormido: E({ sup: 0, cs: -0.005, ci: 0.04, w: 0.11, cv: 0.008, ab: 0.018 }),
    abiertos: E({ sup: 1.32, cs: 0.1, w: 0.11, cv: -0.006, ap: 0.4 }),
    fijo: E({ sup: 1.08, cs: -0.015, ci: -0.06, w: 0.13, cv: 0, ap: 0.3 }),
    tierna: E({ sup: 0.72, inf: 0.3, cs: 0.035, ci: 0.14, w: 0.18, cv: 0.06, y: 0.01, mej: 0.4 }),
  };
  pj.expresiones.tierno = pj.expresiones.tierna;
  poses(pj, { cadera: HIP, gros: [0.27, 0.42] });
  reposo(); agitar(agitado); articular(pj);
  return g;
}

// ---------- marido ----------
export function marido({ palido = 0, agitado = 0 } = {}) {
  const g = new THREE.Group(), R = azar(140), piel = mezcla('#d39b7a', '#cdbab2', palido * 0.75), mpl = arcilla(piel), pies = [];
  const blanca = tela('#d9d6cc', { rep: 1.6, hilo: 6 }), short = tela('#2f3846', { rep: 2 }), ribete = tela('#c4c0b6', { rep: 2 });
  const HIP = 1.8;
  for (const s of [-1, 1]) {
    const pierna = mesh(tubo([V(s * 0.23, HIP, 0), V(s * 0.245, 1.4, 0.015), V(s * 0.25, 0.97, 0.02), V(s * 0.255, 0.56, 0), V(s * 0.26, 0.14, 0)], t => t < 0.5 ? lerp(0.2, 0.12, t * 2) : lerp(0.12, 0.085, t * 2 - 1) + 0.035 * Math.exp(-(((t - 0.65) / 0.09) ** 2)), 40, 20), mpl, null, g);
    mesh(tubo([V(s * 0.23, HIP + 0.02, 0), V(s * 0.245, 1.45, 0.012), V(s * 0.25, 1.17, 0.018)], t => 0.228 - 0.055 * t + 0.006 * Math.sin(t * 22), 20, 24), short, null, pierna);
    const p = grupo([s * 0.27, 0.1, 0.11], g, [0, s * 0.14, 0]); pies.push(p);
    mesh(esculpir(esfera(0.145, 32, 20), q => { q.z *= 1.85; q.y *= 0.64; if (q.z > 0.08) q.x *= 1.1; }), mpl, null, p);
  }
  mesh(esculpir(torno([[0.02, 1.62], [0.28, 1.66], [0.41, 1.78], [0.385, 1.98]], 56), p => { p.z *= 0.68; }), short, null, g);
  const torso = grupo([0, 1.85, 0], g);
  const P = [[0.05, -0.05], [0.37, -0.02], [0.37, 0.2], [0.375, 0.4], [0.46, 0.72], [0.52, 0.94], [0.49, 1.08], [0.33, 1.19], [0.14, 1.24], [0.05, 1.25]];
  const rad = y => { let i = 0; while (i + 2 < P.length && y > P[i + 1][1]) i++; return lerp(P[i][0], P[i + 1][0], clamp((y - P[i][1]) / (P[i + 1][1] - P[i][1]))); };
  const frente = (x, y, k = 1) => 0.66 * Math.sqrt(Math.max(0.0004, (rad(y) * k) ** 2 - x * x));
  mesh(esculpir(torno(P, 64).rotateY(PI), p => { p.z *= 0.66; }), mpl, null, torso);
  // musculosa: cuerpo + breteles anchos
  mesh(esculpir(torno([...P.slice(1, 5).map(([r, y]) => [r + 0.014, y]), [0.49, 0.83], [0.515, 0.9], [0.52, 0.94]], 72).rotateY(PI), p => { const a = Math.atan2(p.z, p.x); p.x *= 1 + 0.008 * Math.sin(a * 8 + p.y * 13); p.z *= 0.665; p.y -= 0.12 * suave(0.72, 0.9, p.y) * Math.exp(-((p.x / 0.17) ** 2)); }), blanca, null, torso);
  for (const s of [-1, 1]) {
    const bretel = paramet((u, v) => { const x = s * 0.25 - (v - 0.5) * 0.13, tope = 1.205 - Math.abs(x) * 0.12, a = u * 2 - 1, y = lerp(tope, 0.88, a * a); return V(x, y + 0.012 * (1 - a * a), (a < 0 ? 1 : -1) * frente(x, y, 1.035) * Math.min(1, Math.abs(a) * 2.2)); }, 40, 4, 2, 0.3);
    mesh(bretel, blanca, null, torso);
  }
  mesh(new THREE.TorusGeometry(0.38, 0.022, 10, 56), ribete, [0, 0.02, 0], torso, { r: [PI / 2, 0, 0], s: [1, 0.68, 1] });
  mesh(tubo([V(0, 1.12, -0.01), V(0, 1.52, 0.01)], t => 0.19 - 0.025 * Math.sin(t * PI), 10, 24), mpl, null, torso);
  const cab = grupo([0, 1.72, 0.03], torso), c = grupo(null, cab); c.scale.setScalar(0.6);
  const mp = matPiel(piel), geoCab = cabezaBase(piel, { nariz: 0.14, extra: [[[0, -0.62, 0.8], 0.42, '#6a5048', 0.55], [[0.37, -0.1, 0.9], 0.15, '#6e4a52', 0.35 + palido * 0.4], [[-0.37, -0.1, 0.9], 0.15, '#6e4a52', 0.35 + palido * 0.4]] });
  mesh(geoCab, mp, null, c); oreja(c, mezcla('#c98d74', '#c2aca6', palido * 0.7));
  const ojos = [-1, 1].map(s => {
    const o = ojo(0.17, mp, { iris: '#3a2614', pestanas: false }); o.g.position.set(s * 0.345, 0, 0.775); o.g.rotation.y = s * 0.08; c.add(o.g);
    const linea = mesh(tubo([V(-0.155, 0.01, 0.135), V(0, -0.03, 0.196), V(0.155, 0.01, 0.135)], t => 0.014 * (0.4 + Math.sin(t * PI)), 16, 6), arcilla('#2a1710'), null, o.g, { cast: false });
    const real = o.abrir; o.abrir = k => { real(k); linea.visible = k < 0.15; }; o.abrir(1); return o;
  });
  const castano = pelos(0x24140b, 0.55), cj = cejas(c, castano, { y: 0.285, r: 0.042 });
  // barba corta: cáscara sobre la mandíbula; donde no hay barba se hunde bajo la piel (deja libre la boca)
  { const geo = cabezaBase(piel, { nariz: 0.14 }); geo.deleteAttribute('color'); const p = geo.attributes.position, v = V(), n = V(), Rb = azar(9);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.copy(v).normalize();
      const mand = suave(-0.34, -0.55, n.y) * suave(-0.12, 0.22, n.z), pat = suave(0.74, 0.86, Math.abs(n.x)) * suave(0.08, -0.2, n.y) * suave(-0.08, 0.12, n.z);
      const boca = suave(0.75, 1.5, Math.hypot(v.x / 0.25, (v.y + 0.6) / 0.13)), w = Math.max(mand, pat) * (v.z > 0.5 ? boca : 1);
      v.multiplyScalar(lerp(0.955, 1.026 + Rb() * 0.012, w)); p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); mesh(geo, pelos(0x2e1b10, 0.8), null, c); }
  for (const s of [-1, 1]) mesh(tubo([V(s * 0.01, -0.445, 1.035), V(s * 0.13, -0.465, 0.985), V(s * 0.245, -0.56, 0.905)], t => 0.04 * (1 - t * 0.75), 14, 8), castano, null, c);
  const mh = pelos(0x22130a, 0.55); casquete(mh, c, 0.68);
  const corto = [];
  for (let i = 0; i < 190; i++) { const az = R() * 6.283, fr = Math.cos(az) > 0.45, p0 = R() * (fr ? 0.6 : 1.55); corto.push([[sph(az, p0, 1.02), sph(az + 0.14, p0 + 0.17, 1.095 + R() * 0.03), sph(az + 0.3, p0 + 0.3, 1.055 + R() * 0.03)], 0.055 + R() * 0.02]); }
  for (let i = 0; i < 40; i++) { const az = PI + (R() - 0.5) * 2.4, p0 = 1.45 + R() * 0.4; corto.push([[sph(az, p0, 1.02), sph(az + 0.07, p0 + 0.2, 1.075), sph(az + 0.12, p0 + 0.36, 1.02)], 0.06]); }
  for (let i = 0; i < 90; i++) { const az = PI + (i / 89 - 0.5) * 3.4 + (i % 3) * 0.05, p0 = 1.6 + (i * 7 % 10) * 0.045; corto.push([[sph(az, p0, 1.02), sph(az + 0.05, p0 + 0.18, 1.07), sph(az + 0.09, p0 + 0.34, 1.0)], 0.07]); }
  mechones(corto, mh, c);
  // despeinado y transpirado (agitado)
  const revuelto = grupo(null, c), M = [];
  for (let i = 0; i < 34; i++) { const az = R() * 6.283, p0 = R() * 1.0; M.push([[sph(az, p0, 1.02), sph(az + (R() - 0.5) * 0.5, p0 + 0.05, 1.24 + R() * 0.1), sph(az + (R() - 0.5) * 1.1, p0 + 0.18, 1.27 + R() * 0.16)], 0.045 + R() * 0.02]); }
  for (let i = 0; i < 7; i++) { const az = -0.5 + i * 0.16 + (R() - 0.5) * 0.08; M.push([[sph(az, 0.5, 1.07), sph(az + 0.06, 0.82, 1.08), sph(az + (R() - 0.3) * 0.3, 1.0 + R() * 0.14, 1.045)], 0.028]); }
  mechones(M, mh, revuelto);
  const sudor = grupo(null, c), agua = new THREE.MeshPhysicalMaterial({ color: 0xbfd4e0, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75 });
  for (const [x, y, k] of [[0.55, 0.42, 1], [0.66, 0.16, 1.3], [-0.5, 0.45, 0.9], [-0.7, -0.05, 1.2], [0.18, 0.55, 0.8], [-0.22, 0.48, 1], [0.6, -0.22, 0.8], [0.05, -0.22, 0.6]]) {
    const z = Math.sqrt(Math.max(0.05, 1 - x * x - y * y)); const q = V(x, y, z).multiplyScalar(x === 0.05 ? 1.19 : 1.022);
    mesh(esculpir(esfera(0.026 * k, 12, 10), p => { p.y *= p.y > 0 ? 2 : 1.1; }), agua, q.toArray(), sudor, { cast: false });
  }
  const brazos = [-1, 1].map(s => brazoPiel(torso, [s * 0.52, 1.02, 0], { r: 0.15, rm: 0.07, mat: mpl, tam: 0.76, largo: 1.42, marcaMat: arcilla(mezcla(piel, '#fff0e2', 0.55)) }));
  const reposo = () => brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner([s * 0.74, -0.27, 0.1], { codo: [s * 0.14, 0, -0.1] }); });
  let ag = 0;
  const agitar = a => { ag = a; revuelto.visible = sudor.visible = a > 0.02; revuelto.scale.setScalar(lerp(0.9, 1, a)); sudor.scale.setScalar(1); mp.roughness = lerp(0.68, 0.4, a); mpl.roughness = lerp(0.68, 0.42, a); };
  // respiración: el de la cama casi no respira (palido), el agitado jadea. Va DESPUÉS de vivo()
  const respirar = (t, k = 1) => { const a = Math.sin(t * lerp(1.5, 4.6, ag) + 0.5) * k * (1 - 0.8 * palido); torso.position.y = 1.85 + lerp(0.006, 0.02, ag) * a; torso.scale.z *= 1 + lerp(0.02, 0.06, ag) * a; torso.scale.x *= 1 + lerp(0.006, 0.02, ag) * a; };
  const pj = g.pj = { nombre: 'marido', g, torso, cab, c, brazos, pies, ojos, cejas: cj, reposo, respirar, agitar, hombroY: 1.02, ancho: 0.52, boca0: -0.605, labio: '#96524e', sinMejillas: true, sentar: () => {} };
  pj.bocas = [mesh(tubo([V(-0.15, -0.6, 0.875), V(0, -0.6, 0.91), V(0.15, -0.6, 0.875)], t => 0.025 * (0.4 + Math.sin(t * PI)), 20, 8), arcilla('#96524e'), null, c)];
  // caras: neutra dormido abiertos (de golpe) fijo miedo tierno
  pj.expresiones = {
    neutra: E({ sup: 0.85, w: 0.14 }),
    dormido: E({ sup: 0, cs: -0.005, ci: 0.04, w: 0.11, cv: 0.008, ab: 0.022 }),
    abiertos: E({ sup: 1.32, cs: 0.1, w: 0.12, cv: -0.006, ap: 0.4 }),
    fijo: E({ sup: 1.08, cs: -0.015, ci: -0.06, w: 0.135, cv: 0, ap: 0.3 }),
    miedo: E({ sup: 1.22, cs: 0.09, ci: 0.42, w: 0.14, cv: -0.03, ap: 1, y: -0.008 }),
    tierno: E({ sup: 0.7, inf: 0.3, cs: 0.035, ci: 0.14, w: 0.19, cv: 0.06, y: 0.01 }),
    sonrisa: E({ sup: 0.82, inf: 0.2, w: 0.21, cv: 0.07, y: 0.012, cs: 0.03, mej: 0.5 }),
    preocupada: E({ sup: 0.96, cs: 0.035, ci: 0.3, w: 0.12, cv: -0.035, ap: 0.35 }),
    desconfiada: E({ sup: 0.62, inf: 0.4, cs: [-0.045, 0.09], ci: [-0.24, 0.02], w: 0.125, cv: -0.018, tor: 0.035, ap: 0.6 }),
    sorpresa: E({ sup: 1.2, cs: 0.12, ci: 0.12, w: 0.08, ab: 0.12, rd: 1, le: 0.2, y: -0.015 }),
  };
  poses(pj, { cadera: HIP, gros: [0.32, 0.52] });
  reposo(); agitar(agitado); articular(pj);
  return g;
}

// ---------- la mano larga (abajo de la cama) ----------
// origen: borde de la sombra, sale hacia +z, piso y=0
export function manoLarga() {
  const g = new THREE.Group();
  const piel = new THREE.MeshPhysicalMaterial({ color: 0x23262a, roughness: 0.74, sheen: 0.7, sheenRoughness: 0.35, sheenColor: new THREE.Color(0x4a625e),
    bumpMap: textura(256, 256, c => { c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 256); const Q = azar(5); for (let i = 0; i < 900; i++) { c.strokeStyle = Q() < 0.5 ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.3)'; c.lineWidth = 1 + Q() * 2; const x = Q() * 256, y = Q() * 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Q() * 22 - 11, y + Q() * 6 - 3); c.stroke(); } }, false), bumpScale: 3 });
  const unia = new THREE.MeshPhysicalMaterial({ color: 0x6f6a5c, roughness: 0.3, clearcoat: 0.6 });
  const hueso = (parent) => { const m = mesh(new THREE.BufferGeometry(), piel, null, parent); m.frustumCulled = false; return m; };
  const poner = (m, pts, r, achatar) => { m.geometry.dispose(); m.geometry = tubo(pts, r, 40, 14, achatar); };
  // radio con nudillos (en las posiciones `nudos` del recorrido 0..1)
  const nudoso = (r0, r1, nudos, k) => t => lerp(r0, r1, t) * (1 + k * nudos.reduce((s, n) => s + Math.exp(-(((t - n) / 0.05) ** 2)), 0));
  const todo = grupo(null, g);
  const brazo = hueso(todo), dorso = hueso(todo), muneca = grupo(null, todo);
  const dedo = (parent) => { const m = hueso(parent), u = mesh(esculpir(esfera(1, 20, 14), p => { p.x *= 0.03; p.y *= 0.018 * (1 - 0.5 * Math.max(0, p.z)); p.z *= 0.115; }), unia, null, parent); return { m, u }; };
  // [x de la base, punta x, punta z relativa a la muñeca, radio] — el último es el pulgar
  const D = [[-0.17, -0.55, 1.12, 0.052], [-0.06, -0.19, 1.5, 0.058], [0.06, 0.2, 1.46, 0.056], [0.16, 0.54, 1.02, 0.048], [-0.2, -0.72, 0.45, 0.062]];
  const orden = [1, 2, 0, 3, 4], dedos = D.map(() => dedo(todo));
  const unaEn = (u, punta, antes) => { const d = punta.clone().sub(antes).normalize(); u.position.copy(punta).addScaledVector(d, 0.01); u.position.y += 0.022; u.quaternion.setFromUnitVectors(V(0, 0, 1), d); };
  // tres puntas apoyadas en el borde
  const tres = grupo(null, g), pts3 = [-1, 0, 1].map(i => ({ ...dedo(tres), i }));
  let prev = -1;
  const salir = (k = 1) => {
    k = clamp(k); tres.visible = false; todo.visible = k > 0.001; if (Math.abs(k - prev) < 1e-4) return; prev = k;
    const av = suave(0, 0.6, k), W = V(0.04 * Math.sin(k * 7), lerp(0.22, 0.38, Math.sin(PI * av) * 0.6 + av * 0.4), lerp(-2.1, 0.35, av));
    poner(brazo, [V(0.35, 0.3, -4.6), V(-0.25, 0.42, W.z - 2.1), V(0.12, 0.72, W.z - 1.15), V(0, 0.46, W.z - 0.42), W], nudoso(0.2, 0.082, [0.66], 0.55));
    const N = V(W.x, W.y + 0.03, W.z + 0.36);
    poner(dorso, [W.clone().add(V(0, 0, -0.04)), W.clone().lerp(N, 0.5).add(V(0, 0.05, 0)), N], t => 0.09 + 0.13 * Math.sin(t * PI * 0.72), 0.55);
    muneca.position.set(W.x, W.y + 0.005, W.z - 0.1); muneca.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, -0.06, 1).normalize());
    D.forEach(([bx, tx, tz, r], j) => {
      const n = orden.indexOf(j), t0 = 0.42 + n * 0.11, baja = suave(t0, t0 + 0.13, k);
      const base = V(W.x + bx, N.y - (j === 4 ? 0.04 : 0), W.z + (j === 4 ? 0.16 : 0.36));
      // en el aire: recogido; al bajar se estira hasta su lugar fijo en el piso
      const suelo = V(tx, 0.035, 0.35 + tz), aire = V(W.x + tx * 0.7, W.y + 0.12 + 0.06 * (j % 2), W.z + tz * 0.55);
      const T = aire.lerp(suelo, baja); T.y += 0.28 * Math.sin(PI * baja);
      const sube = lerp(0.08, j === 4 ? 0.1 : 0.22, baja);
      const p1 = base.clone().lerp(T, 0.34); p1.y = Math.max(base.y, T.y) + sube; const p2 = base.clone().lerp(T, 0.7); p2.y = lerp(p1.y, T.y, 0.5) + sube * 0.25;
      const fin = T.clone().add(V(0, 0.05, 0));
      poner(dedos[j].m, [base.clone().lerp(W, 0.25), base, p1, p2, fin], nudoso(r * 1.35, r * 0.4, [0.27, 0.52, 0.76], 0.5));
      unaEn(dedos[j].u, T.clone().add(V(0, 0.012, 0)), p2);
    });
  };
  // k 0..1: tres puntas de dedos que asoman del borde de la sombra
  const puntas = (k = 1) => {
    k = clamp(k); todo.visible = false; tres.visible = k > 0.001; prev = -1;
    pts3.forEach(({ m, u, i }) => {
      const z = lerp(-0.6, 0.3 - Math.abs(i) * 0.08 + (i > 0 ? 0.03 : 0), k), x = i * 0.2, T = V(x * 1.12, 0.04, z);
      const a = V(x * 0.7, 0.1, z - 1.0), b = V(x * 0.85, 0.2, z - 0.55), c2 = V(x, 0.17, z - 0.2);
      poner(m, [a, b, c2, T.clone().add(V(0, 0.015, 0))], nudoso(0.085, 0.03, [0.34, 0.7], 0.45)); unaEn(u, T, c2);
    });
  };
  g.pj = { nombre: 'manoLarga', g };
  Object.assign(g, { salir, puntas, muneca, radioMuneca: 0.085 });
  salir(1);
  return g;
}
