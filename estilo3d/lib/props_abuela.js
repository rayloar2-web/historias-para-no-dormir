// objetos y escenas de mañana del 129: escoba de ramas, platos, pan, cocina de día (mantel y pies), casa al amanecer y claro de día
// Todo función pura de t/k (sin Math.random). Mira a +z
import { THREE, V, mesh, grupo, tubo, esfera, torno, caja, esculpir, azar, clamp, lerp, suave, mergeGeometries } from './base.js';
import { arcilla, fieltro, madera, metal, textura } from './materiales.js';
import { haz } from './luces.js';
import { cocina } from './set_cocina.js';
import { patio } from './set_patio.js';
import { pasto } from './set_llano.js';
import { vasoLeche, frascoMiel } from './props_miel.js';
import { huellas } from './pombero.js';

const PI = Math.PI, TAU = PI * 2;
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
const puf = () => textura(128, 128, c => { const r = azar(12); for (let i = 0; i < 14; i++) { const x = 64 + (r() - .5) * 46, y = 64 + (r() - .5) * 46, q = 16 + r() * 24, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } });
// bocanadas que suben desde `base`: humo(t,k) con k 0..1 cuánto humo
function vapor(parent, base, { n = 7, alto = 0.9, tam = 0.22, color = 0xffffff, op = 0.5, deriva = 0.08, vel = 0.33, perfil = u => Math.sin(PI * u) ** 0.8 } = {}) {
  const map = puf(), S = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.userData.noZ = true; parent.add(s); return s; });
  return (t, k = 1) => S.forEach((s, i) => {
    const u = ((t * vel + i / n) % 1 + 1) % 1;
    s.position.set(base[0] + Math.sin(u * 5 + i * 2.1 + t * 0.7) * tam * 0.4 + deriva * u * u * 4, base[1] + u * alto, base[2] + Math.cos(u * 4 + i) * tam * 0.2);
    s.scale.set(tam * (0.6 + u * 1.6), tam * (0.8 + u * 2), 1); s.material.opacity = op * clamp(k) * perfil(u); s.material.rotation = i + u * 1.2;
  });
}

// ---------- escoba de ramas: origen en el medio de las dos manos, palo en x (punta -1.25), ramas hacia +x (hasta 1.55) ----------
export function escoba() {
  const g = new THREE.Group(), R = azar(129), palo = madera('#8a5c34', { rep: 1, rug: 0.9 });
  mesh(tubo([V(-1.25, 0, 0), V(-0.5, 0.03, 0), V(0.25, -0.02, 0), V(0.92, 0, 0)], t => 0.052 + 0.006 * Math.sin(t * 23), 40, 10), palo, null, g);
  mesh(esfera(0.06, 12, 10), palo, [-1.25, 0, 0], g);
  const ramas = [[], []];
  for (let i = 0; i < 90; i++) {
    const a = R() * TAU, q = Math.sqrt(R()), L = 0.45 + R() * 0.3, x0 = 0.7 + R() * 0.12;
    const en = (u, r) => V(x0 + L * u, Math.sin(a) * q * r + (R() - .5) * 0.05, Math.cos(a) * q * r * 0.75 + (R() - .5) * 0.05);
    ramas[i % 3 ? 0 : 1].push(tubo([en(0, 0.07), en(0.35, 0.12), en(0.7, 0.23), en(1, 0.32)], t => 0.016 * (1 - t) + 0.004, 10, 5));
  }
  mesh(mergeGeometries(ramas[0]), std({ color: 0xb98a45 }), null, g); mesh(mergeGeometries(ramas[1]), std({ color: 0x7c5428 }), null, g);
  const tiento = fieltro('#3a2416');
  for (const x of [0.74, 0.86]) mesh(new THREE.TorusGeometry(0.105, 0.028, 8, 32), tiento, [x, 0, 0], g, { r: [0, PI / 2, 0] });
  // enManos(abuela(), k): 0 = parada a su lado (cerdas al piso) · 1 = cruzada delante, horizontal, a la altura del pecho de Pulga. Va DESPUÉS de reposo()/cara()
  const enManos = (ab, k = 1) => {
    const e = suave(0, 1, k);
    if (g.parent !== ab.torso) ab.torso.add(g);
    const C = V(0.82, 0.02, 0.32).lerp(V(0, 0.02, 0.82), e); C.z += 0.25 * Math.sin(PI * e); C.y += 0.15 * Math.sin(PI * e);
    const u = V(0.08, -1, 0.05).normalize().lerp(V(1, -0.16, 0), e).normalize();
    g.position.copy(C); g.quaternion.setFromUnitVectors(V(1, 0, 0), u);
    // parada la sostiene la mano +x sola; la otra va al palo al cruzarla (u apunta hacia las ramas)
    const a = C.clone().addScaledVector(u, -0.4), b = C.clone().addScaledVector(u, 0.4), der = a.clone().lerp(b, e);
    const agarrar = (i, p, w) => { const s = i ? 1 : -1, br = ab.brazos[i], q = V(s * 0.66, -0.16, 0.2).lerp(p.clone().add(V(0, 0, -0.06)), w);
      br.mano.g.visible = true; br.poner(q, { curva: lerp(0.35, 1.35, w), codo: [s * 0.24, -0.14, -0.05], dir: w > 0.5 ? [-s * 0.25, -0.1, 1] : null, giro: -s * 1.2 * w }); };
    agarrar(1, der, 1); agarrar(0, a, suave(0, 0.8, e));
  };
  return { g, enManos };
}

// ---------- plato de loza con sopa: base en y=0, diámetro .68; humo(t,k) ----------
export function plato() {
  const g = new THREE.Group(), R = azar(31);
  const loza = new THREE.MeshPhysicalMaterial({ color: 0xece4d0, roughness: 0.28, clearcoat: 0.8, side: THREE.DoubleSide, userData: { relieve: 0.05 } });
  mesh(torno([[0.01, 0.01], [0.17, 0.01], [0.19, 0], [0.22, 0.012], [0.32, 0.085], [0.342, 0.103], [0.325, 0.118], [0.29, 0.1], [0.22, 0.05], [0.01, 0.04]], 64), loza, null, g);
  const azul = std({ color: 0x2f5f9e, roughness: 0.3 });
  for (const [r, y, q] of [[0.333, 0.114, 0.011], [0.28, 0.096, 0.005]]) mesh(new THREE.TorusGeometry(r, q, 8, 72), azul, [0, y, 0], g, { r: [PI / 2, 0, 0], cast: false });
  const caldo = new THREE.MeshPhysicalMaterial({ color: 0xc98a2a, emissive: 0x2a1400, roughness: 0.12, clearcoat: 1, userData: { relieve: 0 } });
  mesh(new THREE.CircleGeometry(0.255, 48), caldo, [0, 0.07, 0], g, { r: [-PI / 2, 0, 0], cast: false });
  const trozos = [0xd8601c, 0xf0dca0, 0x5a8a30, 0xe8c060].map(c => std({ color: c, roughness: 0.5 }));
  for (let i = 0; i < 22; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 0.21; mesh(caja(0.03 + R() * 0.035, 0.018, 0.025 + R() * 0.03, 0.007), trozos[i % 4], [Math.cos(a) * r, 0.074, Math.sin(a) * r], g, { r: [0, R() * 3, 0], cast: false }); }
  const humo = vapor(g, [0, 0.14, 0], { n: 9, alto: 0.7, tam: 0.11, op: 0.34, deriva: 0.015 });
  humo(0, 1);
  return { g, humo };
}

// ---------- plato del perro: cuenco de barro con hueso pintado, LLENO y sin tocar. base y=0, diámetro .74, alto .2 ----------
export function platoPerro() {
  const g = new THREE.Group(), R = azar(33), barro = arcilla('#a4522e', { rough: 0.55 });
  mesh(torno([[0.01, 0], [0.34, 0], [0.37, 0.02], [0.33, 0.17], [0.34, 0.2], [0.29, 0.2], [0.26, 0.09], [0.01, 0.08]], 48), barro, null, g);
  const hueso = std({ color: 0xeadfc2, roughness: 0.6 }), h = grupo([0, 0.1, 0.355], g, [-0.16, 0, 0]);
  mesh(tubo([V(-0.075, 0, 0), V(0.075, 0, 0)], 0.016, 2, 8), hueso, null, h);
  for (const x of [-0.08, 0.08]) for (const y of [-0.018, 0.018]) mesh(esfera(0.022, 10, 8), hueso, [x, y, 0], h);
  const comida = [0x6a3418, 0x8a4a22, 0x4e2410, 0xb07030].map(c => std({ color: c, roughness: 0.65 }));
  for (let i = 0; i < 85; i++) { const a = R() * TAU, q = Math.sqrt(R()), r = q * 0.255; mesh(esfera(0.035 + R() * 0.022, 8, 6), comida[i % 4], [Math.cos(a) * r, 0.13 + (1 - q * q) * 0.085 + R() * 0.02, Math.sin(a) * r], g, { s: [1.1, 0.75, 1], r: [R(), R(), R()] }); }
  return { g };
}

// ---------- pan casero en tabla: base y=0, ancho .8 ----------
export function pan() {
  const g = new THREE.Group(), R = azar(35), corteza = arcilla('#b9762e', { rough: 0.7 }), miga = arcilla('#efd9a8');
  mesh(caja(0.82, 0.05, 0.42, 0.02), madera('#a8784a', { rep: 1 }), [0, 0.025, 0], g);
  mesh(esculpir(esfera(0.17, 32, 20), p => { p.x *= 1.35; p.y *= p.y > 0 ? 0.85 : 0.3; }), corteza, [-0.14, 0.1, 0], g);
  for (const x of [-0.23, -0.14, -0.05]) mesh(tubo([V(x - 0.035, 0.215, -0.08), V(x, 0.237, 0), V(x + 0.035, 0.215, 0.08)], t => 0.004 + 0.01 * Math.sin(t * PI), 10, 6), arcilla('#d99a4c'), null, g);
  const rodaja = p => { const q = grupo(p, g); mesh(esculpir(esfera(0.115, 24, 16), v => { v.x *= 0.28; if (v.y < 0) v.y *= 0.75; }), corteza, null, q); for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(0.096, 24), miga, [s * 0.034, 0.004, 0], q, { r: [0, s * PI / 2, 0], cast: false }); return q; };
  rodaja([0.14, 0.13, 0.02]).rotation.z = -0.12; rodaja([0.25, 0.09, -0.02]).rotation.z = -0.75;
  for (let i = 0; i < 14; i++) mesh(esfera(0.008, 6, 5), miga, [0.08 + R() * 0.3, 0.056, (R() - .5) * 0.34], g, { cast: false });
  return { g };
}

// ---------- mantel a cuadros sobre la mesa de set_cocina (tapa ±.925 × ±.575, y 1.35). Origen = centro de la mesa en el piso ----------
function mantelCuadros() {
  const g = new THREE.Group(), A = 0.955, B = 0.605, r = 0.08, Y = 1.364, LADO = 0.34;
  const t = textura(256, 256, c => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(178,40,32,.58)'; c.fillRect(0, 0, 128, 256); c.fillRect(0, 0, 256, 128);
    const R = azar(4); for (let i = 0; i < 256; i += 3) { c.fillStyle = `rgba(60,20,10,${R() * .14})`; c.fillRect(i, 0, 1, 256); c.fillRect(0, i, 256, 1); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const tela = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.FrontSide, shadowSide: THREE.DoubleSide, userData: { relieve: 0.08 } });
  const reves = new THREE.MeshStandardMaterial({ map: t, color: 0x3a241c, roughness: 1, side: THREE.BackSide, userData: { relieve: 0 } });
  // contorno: rectángulo redondeado, recorrido antihorario visto desde arriba
  const P = [], esquinas = [[A - r, B - r, 0], [-A + r, B - r, PI / 2], [-A + r, -B + r, PI], [A - r, -B + r, 3 * PI / 2]];
  esquinas.forEach(([cx, cz, a0], i) => {
    for (let k = 0; k <= 8; k++) { const a = a0 + k / 8 * PI / 2; P.push({ x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, nx: Math.cos(a), nz: Math.sin(a) }); }
    const [dx, dz, b0] = esquinas[(i + 1) % 4], x0 = P[P.length - 1].x, z0 = P[P.length - 1].z, x1 = dx + Math.cos(b0) * r, z1 = dz + Math.sin(b0) * r, n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.04);
    for (let k = 1; k < n; k++) P.push({ x: lerp(x0, x1, k / n), z: lerp(z0, z1, k / n), nx: Math.cos(a0 + PI / 2), nz: Math.sin(a0 + PI / 2) });
  });
  P.push({ ...P[0] });
  let s = 0; P.forEach((p, i) => { if (i) s += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); p.s = s; });
  const total = s;
  const N = P.length, M = 14, pos = new Float32Array(N * (M + 1) * 3), uv = [], idx = [];
  // borde de abajo: alto (se ven los pies) adelante y a la derecha; atrás e izquierda casi hasta el piso
  const bajo = p => lerp(0.04, 0.35, Math.max(suave(0.2, 0.75, p.nz) * suave(-0.08, 0.22, p.x), suave(0.2, 0.75, p.nx)));
  for (let i = 0; i < N; i++) for (let j = 0; j <= M; j++) uv.push(P[i].s / LADO, -j / M * (Y - bajo(P[i])) / LADO);
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const ola = 2 * PI * 19 / total;
  const mover = (k = 0, tm = 0) => {
    for (let i = 0; i < N; i++) {
      const p = P[i], yb = bajo(p), frente = suave(0.2, 0.75, Math.max(p.nz, p.nx));
      for (let j = 0; j <= M; j++) {
        const v = j / M, caida = suave(0, 0.22, v);
        let out = 0.035 * caida + 0.06 * v + 0.05 * v * Math.sin(p.s * ola + Math.sin(p.s * 3.1)) * (0.6 + 0.4 * v);
        out += clamp(k) * 0.06 * v * v * frente * Math.sin(tm * 4.2 - p.s * 5);
        const y = lerp(Y, yb, j === 0 ? 0 : v) - (j === 0 ? 0 : 0.012 * Math.sin(p.s * ola * 0.5) * v);
        pos.set([p.x + p.nx * out, y, p.z + p.nz * out], (i * (M + 1) + j) * 3);
      }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  };
  mover();
  // la normal de la costura (primera = última columna) se copia para que no se note
  mesh(geo, tela, null, g); mesh(geo, reves, null, g, { cast: false });
  // tapa
  const tp = [0, Y, 0], tu = [0, 0], ti = [];
  for (const p of P) { tp.push(p.x, Y, p.z); tu.push(p.x / LADO, -p.z / LADO); }
  for (let i = 1; i < N; i++) ti.push(0, i + 1, i);
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); tg.setIndex(ti); tg.computeVertexNormals();
  mesh(tg, tela, null, g, { cast: false });
  return { g, mover };
}

// ---------- pie chico, descalzo y peludo: origen en el piso bajo el talón, dedos hacia +z, largo .46. s = lado ----------
function piePeludo(s) {
  const g = new THREE.Group(), R = azar(40 + s), piel = arcilla('#6e6a3c', { rough: 0.7 }), pelo = std({ color: 0x1c130a, roughness: 0.6 }), una = std({ color: 0x1a0f08, roughness: 0.12 });
  piel.emissive.set(0x12120a);
  mesh(esculpir(esfera(1, 32, 24), p => { const z = p.z; p.x *= 0.105 * (1 + 0.28 * z); p.y *= p.y > 0 ? 0.095 * (1 - 0.4 * Math.max(0, z)) : 0.045; p.z *= 0.2; }), piel, [0, 0.045, 0.18], g);
  // 5 dedos: el gordo hacia adentro
  // cada dedo en su bisagra para poder moverlo (g.userData.dedos)
  g.userData.dedos = [[-0.092, 0.054, 0.385], [-0.028, 0.034, 0.415], [0.026, 0.031, 0.41], [0.074, 0.029, 0.393], [0.118, 0.027, 0.365]].map(([x, r, z]) => {
    const z0 = z - r - 0.03, d = grupo([x * s, r, z0], g);
    mesh(tubo([V(0, 0, -0.02), V(0, 0, (z - z0) * 0.5), V(0, 0, z - z0)], r * 0.8, 6, 10), piel, null, d);
    mesh(esfera(r, 16, 12), piel, [0, 0, z - z0], d, { s: [1, 0.9, 1.15] });
    // uña: plaquita apaisada arriba de la punta (redonda se leía como ojo o botón)
    mesh(caja(r * 1.05, r * 0.48, r * 0.3, r * 0.14), una, [0, r * 0.5, z - z0 + r * 0.98], d, { r: [-0.45, 0, 0], cast: false });
    return d;
  });
  mesh(tubo([V(0, 0.07, 0.08), V(0, 0.18, 0.03), V(-0.01 * s, 0.33, -0.01)], t => 0.085 + 0.02 * t, 16, 16), piel, null, g);
  // pocos pelos, cortos y acostados sobre el empeine (y algunos en la canilla): que no parezcan erizos
  const L = [], mata = (p, dir, n, largo) => { const q = p.clone().addScaledVector(dir, largo).addScaledVector(n, 0.012); L.push(tubo([p, p.clone().lerp(q, 0.5).addScaledVector(n, 0.01), q], t => 0.0062 * (1 - t) + 0.0008, 5, 4)); };
  for (let i = 0; i < 90; i++) { const a = R() * 1.9 - 0.95, z = R() * 1.2 - 0.75, q = Math.sqrt(1 - z * z), n = V(Math.sin(a) * q, Math.cos(a), 0).normalize();
    mata(V(Math.sin(a) * q * 0.105 * (1 + 0.28 * z), 0.045 + Math.cos(a) * q * 0.095 * (1 - 0.4 * Math.max(0, z)), 0.18 + z * 0.2), V(Math.sin(a) * 0.4, -0.15, 1).normalize(), n, 0.04 + R() * 0.035); }
  for (let i = 0; i < 110; i++) { const a = R() * TAU, h = R(), n = V(Math.sin(a), 0, Math.cos(a)); mata(V(Math.sin(a) * 0.088, 0.14 + h * 0.18, 0.06 - h * 0.1 + Math.cos(a) * 0.088), V(0, -1, 0), n, 0.05 + R() * 0.05); }
  mesh(mergeGeometries(L), pelo, null, g);
  return g;
}

// ---------- la cocina de la casa de Pulga a la mañana ----------
// -> {set, estado(t,o), mantel(k,t), pies(k), vasos:[pulga, vacía] (vasoLeche: .nivel(v)), pan, SILLA1, SILLA2, MESA, VASO1, VASO2, PIES}
export function cocinaDia(sc) {
  const set = cocina(sc), A = set.grupos.cocina;
  const silla2 = A.children.find(m => m.isGroup && Math.abs(m.position.x - 0.15) < 0.01 && Math.abs(m.position.z + 1.4) < 0.01);
  silla2.position.set(0.62, 0, -0.98); silla2.rotation.y = -0.75;   // corrida y vacía
  const mx = -1.25, mz = -1.45, mt = mantelCuadros(); mt.g.position.set(mx, 0, mz); A.add(mt.g);
  // PIES: del lado de la silla 2, apenas bajo el borde delantero del mantel
  const PIES = V(-0.72, 0, -1.02), gp = grupo([PIES.x, 0, PIES.z], A, [0, 0.22, 0]);
  const dedos = []; [-1, 1].forEach(s => { const p = piePeludo(s); dedos.push(p.userData.dedos); p.position.set(s * 0.15, 0.004, -0.17 + (s > 0 ? 0.02 : 0)); p.rotation.y = s * 0.13; gp.add(p); });
  gp.scale.setScalar(1.15);
  const y = 1.366, VASO1 = V(-1.72, y, -1.3), VASO2 = V(-0.55, y, -1.17);
  const vasos = [VASO1, VASO2].map(p => { const v = vasoLeche(); v.g.position.copy(p); A.add(v.g); v.nivel(0.85); return v; });
  const pn = pan(); pn.g.position.set(-1.12, y, -1.5); pn.g.rotation.y = -0.15; A.add(pn.g);
  // sol que entra por la ventana: haces suaves hacia la mesa
  for (const [dx, op] of [[-0.55, 0.11], [0.35, 0.08]]) { const h = haz(sc, [1.15 + dx, 3.75, -3.3], [-0.5 + dx * 1.6, 0.1, -0.4], 0.18, 0.55, 0xffd488, op); A.add(h); }
  const pies = (k = 1) => { k = clamp(k); gp.visible = k > 0.01; gp.position.set(PIES.x - 0.16 * (1 - k), 0, PIES.z - 0.72 * (1 - k)); };
  const estado = (t, o = {}) => set.estado(t, { ...o, lugar: 'cocina', farol: 0, dia: true });
  estado(0);
  return { set, estado, mantel: mt.mover, pies, piesG: gp, dedos, grupo: A, vasos, pan: pn, silla2, PIES, VASO1, VASO2, MESA: set.MESA, SILLA1: set.SILLA1, SILLA2: V(0.62, 0.87, -0.98), VENTANA: set.VENTANA };
}

// ---------- recolor de un set nocturno a la mañana (solo materiales propios de la escena) ----------
function amanecer(sc) {
  const visto = new Set(), hsl = {};
  sc.traverse(o => {
    const m = o.material; if (!m || visto.has(m) || !m.color) return; visto.add(m);
    if (m.isMeshLambertMaterial) { m.color.getHSL(hsl); m.color.setHSL(0.24, Math.min(1, hsl.s * 1.1), Math.min(0.75, hsl.l * 1.35)); m.emissive.set(0x141c04); }
    else if (m.isMeshBasicMaterial && m.alphaTest > 0 && m.map) { m.color.getHSL(hsl); m.color.setHSL(0.24, 0.34, 0.2 + hsl.l * 0.9); }
    else if ((m.isMeshBasicMaterial || m.isSpriteMaterial) && m.blending === THREE.AdditiveBlending) { m.color.set(0xffc870); }
    else if (m.isMeshBasicMaterial && m.transparent && o.userData.noZ) { m.color.set(0xffead0); m.opacity *= 0.7; }
  });
  const cielo = textura(64, 1024, c => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#4f93d0'], [.28, '#86c0e8'], [.4, '#c8e4ee'], [.47, '#ffe9bc'], [.52, '#ffc880'], [.6, '#d8a070'], [1, '#806040']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
  sc.children.forEach(o => {
    if (o.isPoints && o.material.size > 0.1) o.material.opacity = 0;
    if (o.isMesh && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius > 60) o.material.map = cielo;
  });
}
// ajusta las luces del set_patio después de su estado()
function luzManana(sc, k = 1) {
  const hemi = sc.children.find(o => o.isHemisphereLight), [sol, contra] = sc.children.filter(o => o.isDirectionalLight);
  sc.background.set(0xbfe0f0); sc.fog.color.set(0xf0cc9c); sc.fog.density = 0.012;
  hemi.color.set(0xfff0d8); hemi.groundColor.set(0x8a5430); hemi.intensity = 1.5 * k;
  sol.color.set(0xffcc84); sol.intensity = 3.0 * k; sol.position.set(-9, 8, 7);
  contra.color.set(0xffa850); contra.intensity = 2.6 * k;
}
// disco de sol con halo
function solDe(sc, p, r) {
  const g = grupo(p, sc), t = textura(256, 256, c => { const q = c.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 'rgba(255,255,255,1)'], [.14, 'rgba(255,245,200,.9)'], [.4, 'rgba(255,200,110,.3)'], [1, 'rgba(255,180,80,0)']].forEach(([a, k]) => q.addColorStop(a, k)); c.fillStyle = q; c.fillRect(0, 0, 256, 256); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(r); s.userData.noZ = true; g.add(s);
  return g;
}

// ---------- casa al amanecer (rancho de set_patio) -> {set, estado(t,o), CHIMENEA} ----------
export function casaDia(sc) {
  const set = patio(sc), A = set.grupos.patio;
  amanecer(sc);
  const ladrillo = arcilla('#9a4a30'), X = -0.9, Z = -6.9, BOCA = V(X, 7.55, Z);
  mesh(caja(0.75, 1.9, 0.75, 0.06), ladrillo, [X, 6.45, Z], A); mesh(caja(0.95, 0.18, 0.95, 0.05), ladrillo, [X, 7.42, Z], A); mesh(caja(0.45, 0.04, 0.45, 0.01), std({ color: 0x120804 }), [X, 7.52, Z], A, { cast: false });
  for (let i = 0; i < 6; i++) mesh(caja(0.3, 0.12, 0.04, 0.015), arcilla('#b8603c'), [X + (i % 2 ? .18 : -.16), 5.95 + i * 0.24, Z + 0.375], A, { cast: false });
  const humo = vapor(A, [X, 7.65, Z], { n: 28, alto: 3.0, tam: 0.7, color: 0x4e4644, op: 1, deriva: 0.42, vel: 0.17, perfil: u => Math.min(1, u * 14) * (1 - u) ** 0.7 });
  const disco = solDe(sc, [4.6, 9.3, -18], 8);
  for (const [x, op] of [[-2, 0.1], [1.5, 0.07], [4, 0.09]]) haz(sc, [7, 10.5, -13], [x - 3, 0, 1], 0.2, 1.3, 0xffd890, op);
  // cielo de amanecer con más color que el de amanecer() (azul hondo arriba, naranja sobre el monte)
  const cielo = textura(64, 1024, c => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#1d4f96'], [.3, '#3f7fc4'], [.4, '#8fb8dc'], [.46, '#ffd08a'], [.52, '#ff9a48'], [.6, '#c06a48'], [1, '#503020']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
  sc.children.forEach(o => { if (o.isMesh && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius > 60) o.material.map = cielo; });
  // dos pájaros que cruzan: ala de paleta con bisagra en el cuerpo
  const pluma = new THREE.MeshBasicMaterial({ color: 0x1a0e0a, side: THREE.DoubleSide, fog: false });
  const ala = new THREE.Shape(); ala.moveTo(0, 0.14); ala.quadraticCurveTo(0.5, 0.3, 1.0, -0.06); ala.quadraticCurveTo(0.5, 0.0, 0, -0.16);
  const pajaros = [0, 1].map(i => { const g = grupo(null, sc); mesh(esfera(0.16, 14, 10), pluma, null, g, { s: [1.7, 0.75, 0.8], cast: false }); mesh(esfera(0.09, 10, 8), pluma, [0.3, 0.06, 0], g, { cast: false }); mesh(new THREE.ConeGeometry(0.035, 0.14, 8), pluma, [0.42, 0.05, 0], g, { r: [0, 0, -PI / 2], cast: false });
    const alas = [-1, 1].map(s => { const a = grupo([0, 0.04, 0], g); mesh(new THREE.ShapeGeometry(ala), pluma, null, a, { cast: false }); a.scale.x = s; return a; }); g.scale.setScalar(i ? 0.6 : 0.85); g.userData.alas = alas; return g; });
  const vuelo = u => pajaros.forEach((g, i) => { const v = u - i * 0.22; g.visible = u >= 0; g.position.set(-3.4 + 4.6 * v, 8.0 - i * 0.7 + 0.25 * Math.sin(v * 4), -6.0 - i); g.userData.alas.forEach((a, j) => a.rotation.z = (j ? 1 : -1) * (0.15 + 0.6 * Math.sin(v * 11 + i * 2))); });
  const estado = (t, o = {}) => {
    set.estado(t, { ...o, lugar: 'patio', farol: 0, luciernagas: 0, niebla: o.niebla ?? 0.3 });
    set.luna.visible = false; luzManana(sc); humo(t, o.humo ?? 1); disco.visible = true;
    const hemi = sc.children.find(q => q.isHemisphereLight), [sol, contra] = sc.children.filter(q => q.isDirectionalLight);
    hemi.intensity = 0.75; hemi.color.set(0xbcd0ff); sol.color.set(0xffa848); sol.intensity = 4.6; contra.color.set(0xff8830); contra.intensity = 3.4; sc.fog.density = 0.006;
    vuelo(o.vuelo ?? -1);
  };
  estado(0);
  return { set, estado, CHIMENEA: BOCA };
}

// ---------- claro del monte de día: frasco vacío en el pasto y huellas que se van. Para panel apaisado 1080×960 ----------
// -> {set, estado(t,k,o): k 0..1 = cuántas huellas aparecieron (de a una), frasco, huellas, FRASCO}
export function pastoDia(sc) {
  const set = patio(sc), B = set.grupos.monte;
  set.estado(0, { lugar: 'monte' });
  amanecer(sc);
  // sin hojas pegadas a la cámara
  const mm = new THREE.Matrix4(), cero = new THREE.Matrix4().makeScale(0, 0, 0), q = V();
  B.traverse(o => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mm); q.setFromMatrixPosition(mm); if (q.z > 3.5 && Math.abs(q.x) < 7) o.setMatrixAt(i, cero); } o.instanceMatrix.needsUpdate = true; });
  const FRASCO = V(0.75, 0, 3.7);
  const fr = frascoMiel(); fr.nivel(0); fr.luz.intensity = 0; fr.g.position.set(FRASCO.x + 0.4, 0.34, FRASCO.z + 0.1); fr.g.rotation.set(0, -0.35, 1.36); fr.g.scale.setScalar(1.35); B.add(fr.g);
  pasto(B, 90, r => { const a = r() * TAU, q = 0.5 + r() * 0.75, dz = Math.sin(a) * q * 0.7; return [FRASCO.x + Math.cos(a) * q, FRASCO.z + dz, dz > 0.15 ? 0.07 + r() * 0.08 : 0.18 + r() * 0.2]; }, { seed: 5, color: 0x9ac850, emisivo: 0x1c2804 });
  pasto(B, 420, r => { const x = (r() - .5) * 9, z = -9 + r() * 16; return Math.abs(x) < 1.3 ? null : [x, z, 0.25 + r() * 0.4]; }, { seed: 6, color: 0x9ac850, emisivo: 0x1c2804 });
  const h = huellas(sc, [[0.1, 3.3], [-0.1, 2.5], [-0.2, 1.7], [-0.15, 0.9], [-0.05, 0.1], [0.05, -0.7], [0.1, -1.5], [0.05, -2.3], [-0.1, -3.1]], { tam: 1.15, sep: 0.26, y: 0.015, barro: true, ver: 0 });
  const estado = (t, k = 1, o = {}) => {
    set.estado(t, { ...o, lugar: 'monte', luciernagas: 0, niebla: o.niebla ?? 0.35 });
    set.reflejo.monte.visible = false; set.luna.visible = false; luzManana(sc, 1.1); h.ver(k);
    // el frasco vacío destella para que se encuentre
    fr.brillo(0);
  };
  estado(0);
  return { set, estado, frasco: fr, huellas: h, FRASCO };
}
