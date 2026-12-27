// movimiento fluido. TODO es función pura de t (sin estado, sin azar): los cuadros se renderizan en cualquier orden.
// Las rotaciones se SUMAN a la pose: llamar después de base()/reposo(), una vez por cuadro.
import { THREE, V, grupo, mesh, esfera, esculpir, clamp, lerp, suave, suave2 } from './base.js';

const comp = (a, fn) => Array.isArray(a) ? a.map((_, i) => fn(i)) : fn(null);
const de = (v, i) => i === null ? v : v[i];

// claves [[t, v, pendiente?], ...] con cúbica monótona: velocidad continua, no se pasa; entra y sale quieta
export function pista(t, K) {
  const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (t > K[i + 1][0]) i++;
  return comp(K[0][1], c => {
    const sec = j => (de(K[j + 1][1], c) - de(K[j][1], c)) / (K[j + 1][0] - K[j][0]);
    const pend = j => { if (K[j][2] !== undefined) return K[j][2]; if (!j || j === n - 1) return 0; const a = sec(j - 1), b = sec(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return de(K[i][1], c) * (2 * u3 - 3 * u2 + 1) + pend(i) * h * (u3 - 2 * u2 + u) + de(K[i + 1][1], c) * (-2 * u3 + 3 * u2) + pend(i + 1) * h * (u3 - u2);
  });
}
// resorte amortiguado 0→1 desde t0: arranca con velocidad 0, se pasa `rebote` (0..0.6) y asienta en ~dur
export function resorte(t, t0, { rebote = 0.15, dur = 0.5 } = {}) {
  let x = t - t0; if (x <= 0) return 0;
  const a = dur * 0.12; x -= a * (1 - Math.exp(-x / a));   // también la aceleración entra de a poco
  if (rebote <= 0.001) { const w = 6 / dur; return 1 - (1 + w * x) * Math.exp(-w * x); }
  const L = Math.log(rebote), z = -L / Math.hypot(Math.PI, L), w = 4.5 / (z * dur), wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
// arrastre: fn evaluada en el pasado (retraso s) y promediada en una ventana (blando s)
export function sigue(fn, t, retraso = 0.08, blando = 0.1) {
  const P = [1, 2, 3, 2, 1], m = P.map((_, i) => fn(t - retraso + (i - 2) / 4 * blando));
  return comp(m[0], c => m.reduce((s, v, i) => s + de(v, c) * P[i], 0) / 9);
}
// vaivén lento e irregular (< 0.4 Hz), -1..1
const ruido = (t, s) => (Math.sin(t * 0.81 + s * 1.7) + 0.6 * Math.sin(t * 1.37 + s * 4.1) + 0.35 * Math.sin(t * 2.23 + s * 2.3)) / 1.95;

// lo que estas funciones tocan vuelve a cero con reposo() (o sinTaza()): así cada cuadro no depende del anterior
function limpiable(pj) {
  if (pj.limpiable) return pj; pj.limpiable = true;
  for (const n of ['reposo', 'sinTaza']) { const f = pj[n]; if (!f) continue; pj[n] = () => {
    f(); if (pj.torso) { pj.torso.rotation.set(0, 0, 0); pj.torso.position.x = 0; pj.torso.scale.setScalar(1); }
    if (pj.cab) { pj.cab.rotation.set(0, 0, 0); pj.cab.scale.setScalar(1); } pj.patas?.forEach(p => p.poner()); soltar0(pj); }; }
  return pj;
}

// ---------- arrastre propio (pelo, moño, barba, falda, panza, orejas) ----------
const pesa = pj => /^noel/.test(pj.nombre);
// cuánto se queda atrás (y después se pasa y asienta) algo blando que cuelga de una señal fn(t): 0 en reposo
export function inercia(fn, t, { f = 1.4, z = 0.4 } = {}) {
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z); let s = 0, n = 0;
  for (let i = 1; i <= 36; i++) { const u = i * 0.027, h = Math.exp(-z * w * u) * Math.sin(wd * u); if (u > 0.5 / f && z * w * u > 3) break; s += h * fn(t - u); n += h; }
  return s / n - fn(t);
}
const tope = (x, m) => m * Math.tanh(x / m);
function soltar0(pj) {
  pj.sueltos?.forEach(q => { q.o.position.copy(q.p); q.o.quaternion.copy(q.q); });
  pj.faldear?.(0, 0); pj.botas = null; if (pj.panzear) { pj.pz = [0, 0]; pj.panzear(0, 0); }
}
// guarda el reposo de una geometría y devuelve una función que la deforma
function blanda(mallas, peso) {
  const M = mallas.map(m => ({ p: m.geometry.attributes.position, base: m.geometry.attributes.position.array.slice() })); let previo = '';
  return (a, b, fn, mas = null, clave = '') => { const key = (a || b ? a.toFixed(4) + ',' + b.toFixed(4) : '') + clave; if (key === previo) return; previo = key;
    M.forEach(({ p, base }) => { for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], d = fn(a, b, peso(x, y, z)), e = mas?.(x, y, z); p.setXYZ(i, x + d[0], y + d[1] + (e ? e[0] : 0), z + d[2] + (e ? e[1] : 0)); } p.needsUpdate = true; }); };
}
// la falda se queda atrás y se asienta, y las rodillas la empujan (no la atraviesan)
function telaFalda(pj, m) {
  const p = m.geometry.attributes.position, base = p.array.slice(); let previo = '';
  return (dz, dx) => {
    const rod = (pj.patas || []).map(q => ({ x: q.cadera.position.x, y: q.cadera.position.y - q.largo / 2 * Math.cos(q.cadera.rotation.x), z: -q.largo / 2 * Math.sin(q.cadera.rotation.x) }));
    const key = [dz, dx, ...rod.map(r => r.z)].map(v => v.toFixed(4)).join(); if (key === previo) return; previo = key;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], w = clamp((1.86 - y) / 1.24) ** 1.5; let nz = z + dz * w;
      if (z > 0) for (const r of rod) { const falta = r.z + 0.14 - nz; if (r.z > 0.01 && falta > 0) nz += falta * Math.exp(-(((x - r.x) / 0.22) ** 2)) * suave(1.5, r.y + 0.15, y) * suave(0, 0.2, z); }
      p.setXYZ(i, x + dx * w, y + 0.25 * Math.abs(dz) * w * w, nz);
    }
    p.needsUpdate = true; m.geometry.computeVertexNormals();
  };
}
// reconoce lo blando de cada personaje (sin tocar cómo se arma)
function soltar(pj) {
  limpiable(pj); if (pj.sueltos) return pj;
  const L = [], add = (o, piv, tipo, g = 1) => o && L.push({ o, piv: V(...piv), tipo, g, p: o.position.clone(), q: o.quaternion.clone() });
  if (pj.nombre === 'pulga') { const m = []; pj.cab.traverse(o => { if (o.isMesh && o.geometry.type === 'BufferGeometry' && o.material.color?.getHex() === 0x3b1b10) m.push(o); }); m.forEach(o => add(o, [0, 0.9, 0], 'cuelga', 0.8)); }
  if (pj.nombre === 'mama') { add(pj.c.children.find(o => o.isGroup && Math.abs(o.position.y - 1.08) < 0.01), [0, 0.95, -0.7], 'encima'); add(pj.mono, [0, 1.2, -0.45], 'encima', 1.2);
    const falda = pj.g.children.find(o => o.isMesh && (o.geometry.computeBoundingBox(), o.geometry.boundingBox.max.x - o.geometry.boundingBox.min.x > 1));
    if (falda) pj.faldear = telaFalda(pj, falda); }
  if (pesa(pj)) {
    add(pj.barba, pj.nombre === 'noel1' ? [0, -0.45, 1.0] : [0, -0.5, 0.95], 'cuelga');
    // panza: cuerpo, cinturón, hebilla y botones se mueven juntos (las mangas no)
    const k = pj.nombre === 'noel2' ? 1.2 : 1, alto = pj.nombre === 'noel2' ? 1.28 : 1;
    const peso = (x, y, z) => Math.exp(-(((y - 0.62 * alto) / (0.5 * alto)) ** 2)) * suave(-0.1, 0.7 * k, z) * Math.exp(-((x / (0.85 * k)) ** 4));
    const cosas = pj.torso.children.filter(o => o.isMesh && o.frustumCulled), quietas = cosas.filter(o => o.position.lengthSq() < 1e-6), sueltas = cosas.filter(o => o.position.lengthSq() >= 1e-6 && Math.abs(o.position.x) < 0.6 * k);
    const d = blanda(quietas, peso), p0 = sueltas.map(o => o.position.clone());
    // el ruedo cede delante de la bota (pj.botas = tobillos en coordenadas del torso) para que no lo atraviese
    const cede = (x, y, z) => { if (z <= 0 || y > 0.7) return null; let e = 0;
      for (const q of pj.botas) e = Math.hypot(e, Math.max(0, q.z + 0.66 - z) * Math.exp(-(((x - q.x) / 0.75) ** 2)));
      if (e <= 0) return null; e *= suave(0.7, 0.1, y); return [0.35 * e, e]; };
    pj.panzear = (dy, dz) => { d(dy, dz, (a, b, w) => [0, a * w, b * w], pj.botas ? cede : null, pj.botas ? pj.botas.map(q => q.x.toFixed(3) + ' ' + q.z.toFixed(3)).join() : ''); sueltas.forEach((o, i) => { const w = peso(p0[i].x, p0[i].y, p0[i].z); o.position.set(p0[i].x, p0[i].y + dy * w, p0[i].z + dz * w); }); };
  }
  pj.sueltos = L; return pj;
}
// la panza suma lo de la marcha y lo de la respiración
function sumarPanza(pj, dy, dz) { if (!pj.panzear) return; pj.pz = [(pj.pz?.[0] || 0) + dy, (pj.pz?.[1] || 0) + dz]; pj.panzear(...pj.pz); }
// av(t): avance de la cabeza hacia adelante; alto(t): su altura (unidades de mundo). Va al final de la pose
export function arrastrar(pj, t, { av, alto = () => 0, lado = () => 0 }) {
  soltar(pj);
  const sc = pj.g.scale.x, z = inercia(av, t, { f: 1.3, z: 0.38 }) / sc, y = inercia(alto, t, { f: 1.7, z: 0.35 }) / sc;
  pj.sueltos.forEach(q => {
    q.o.position.copy(q.p); q.o.quaternion.copy(q.q);
    const rx = q.tipo === 'cuelga' ? tope(-z * 0.45 * q.g, 0.085) : tope(z * 0.4 * q.g, 0.07), e = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), rx);
    q.o.position.sub(q.piv).applyQuaternion(e).add(q.piv); q.o.quaternion.premultiply(e);
    q.o.position.y += tope(y * 0.5 * q.g, 0.045);
  });
  pj.faldear?.(tope(inercia(av, t, { f: 1.05, z: 0.3 }) / sc * 0.85, 0.14), tope(inercia(lado, t, { f: 1.2, z: 0.35 }) / sc, 0.05));
  sumarPanza(pj, tope(y * 1.6, 0.09), tope(z * 0.3, 0.09));
}
// Papá Noel no trae caras: neutra, sonrisa, sorpresa, serio
function conCara(pj) {
  if (pj.cara || !pesa(pj)) return pj;
  const uno = pj.nombre === 'noel1', careta = uno ? pj.sonrisa.parent : pj.c;
  const o = mesh(esculpir(esfera(0.1, 24, 16), p => { p.y *= 1.1; p.z *= 0.45; }), new THREE.MeshStandardMaterial({ color: 0x2a0a0c, roughness: 0.7 }), [0, uno ? -0.64 : -0.55, uno ? 1.05 : 1.04], careta); o.visible = false;
  const cejas = uno ? careta.children.filter(m => m.isMesh && m.geometry.type === 'BufferGeometry' && (m.geometry.computeBoundingBox(), m.geometry.boundingBox.min.y > 0.1 && m.geometry.boundingBox.max.y < 0.45)) : [];
  pj.cara = (n = 'neutra', mira = [0, 0]) => {
    const [abre, ceja, ab, ks] = { neutra: [1, 0, 0, 0], sonrisa: [0.82, 0.03, 0, 1], sorpresa: [1.22, 0.11, 1, 0], serio: [0.7, -0.05, 0, 0] }[n] || [1, 0, 0, 0];
    if (!uno) pj.sonreir(ks);
    pj.ojos.forEach(q => { q.abrir(uno ? abre : abre * (ks ? 0.72 : 0.8)); q.mirar(mira[0], mira[1]); });
    cejas.forEach(m => m.position.y = ceja); o.visible = ab > 0; o.scale.setScalar(ab || 1);
    if (uno) { pj.sonrisa.visible = !ab; pj.sonrisa.scale.set(1 + 0.12 * ks, 1 + 0.12 * ks, 1); pj.sonrisa.position.y = 0.07 * ks; }
  };
  return pj;
}

// separa las piernas en dos: cadera + rodilla (deforma el tubo) y pie nivelado. En reposo se ve igual
export function articular(pj) {
  limpiable(pj); if (pj.patas) return pj;
  const hijos = pj.g.children.filter(c => c !== pj.torso);
  const caja = c => { c.geometry.computeBoundingBox(); return c.geometry.boundingBox; };
  const cx = c => c.isMesh ? caja(c).getCenter(V()).x * c.scale.x + c.position.x : c.position.x;
  pj.patas = [-1, 1].map(s => {
    const lado = hijos.filter(c => cx(c) * s > 0.05), pie = lado.find(c => c.isGroup);
    const tubo = lado.find(c => c.isMesh && caja(c).max.y - caja(c).min.y > 0.3), pegados = lado.filter(c => c !== pie && c !== tubo);
    if (!pie || !tubo) throw new Error(`articular: no encuentro las piernas de ${pj.nombre} (¿ya se reagruparon?)`);
    const hy = caja(tubo).max.y, ay = caja(tubo).min.y, ky = (hy + ay) / 2, L1 = hy - ky, L2 = ky - ay, x = pie.position.x * 0.85;
    const cadera = grupo([x, hy, 0], pj.g); cadera.add(tubo); tubo.position.sub(cadera.position);
    const pos = tubo.geometry.attributes.position, base = pos.array.slice();
    const p0 = pie.position.clone(), q0 = pegados.map(m => m.position.clone());
    let previo = 0; const banda = pesa(pj) ? 0.24 : 0.1;
    const rodilla = a => {
      if (Math.abs(a - previo) < 1e-4) return; previo = a;
      for (let i = 0; i < pos.count; i++) { const y = base[i * 3 + 1] - ky, z = base[i * 3 + 2], w = a * suave(banda, -banda, y), c = Math.cos(w), n = Math.sin(w); pos.setXYZ(i, base[i * 3], ky + y * c - z * n, y * n + z * c); }
      pos.needsUpdate = true; tubo.geometry.computeVertexNormals();
    };
    // z: tobillo adelante(+) de la cadera; alto: levantado del piso; punta: + hacia abajo; dy: cuánto bajó el cuerpo (local)
    const poner = (z = 0, alto = 0, punta = 0, dy = 0) => {
      const h = hy - (ay + alto - dy), d = clamp(Math.hypot(z, h), Math.abs(L1 - L2) + 0.01, L1 + L2);
      const rod = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
      cadera.rotation.x = -(Math.atan2(z, h) + Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1))); rodilla(rod);
      const mueve = V(0, alto - dy, z);
      pie.position.copy(p0).add(mueve); pie.rotation.x = punta; pegados.forEach((m, i) => m.position.copy(q0[i]).add(mueve));
    };
    return { poner, pie, cadera, largo: L1 + L2 };
  });
  // vectores hombro→mano en reposo, para el braceo
  const medir = () => pj.brazos.map(b => b.mano.g.position.clone().sub(b.H));
  // se mide en reposo y se devuelve la pose que traía: si no, el primer cuadro de cada proceso saldría distinto
  const conTaza = pj.taza?.visible, pose = [pj.torso, pj.cab].map(o => [o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]), brazos = pj.brazos.map(b => b.args);
  if (pj.sinTaza) pj.sinTaza(); else pj.reposo();
  pj.manos0 = medir();
  pj.brazos.forEach((b, i) => brazos[i] && b.poner(...brazos[i])); if (conTaza !== undefined) pj.taza.visible = conTaza;
  pose.forEach(([o, p, q, s]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); });
  return pj;
}

// velocidad de un traslado de D unidades entre t0 y t1: arranca, va parejo y frena
function perfil(D, t0, t1) {
  const T = t1 - t0, acc = Math.min(0.35, T * 0.3), fre = Math.min(0.45, T * 0.35), vm = D / (T - (acc + fre) / 2);
  return { acc, fre, vm, s: tt => pista(tt, [[t0, 0, 0], [t0 + acc, vm * acc / 2, vm], [t1 - fre, D - vm * fre / 2, vm], [t1, D, 0]]) };
}
// dónde pisa el apoyo de paridad i con la fase F: z = distancia donde está el pie, u = vuelo 0..1 (null = apoyado)
function huella(F, i, L, D, beta) {
  let j = Math.ceil(F / L - beta - 1e-6); if ((j & 1) !== i) j++; j = Math.max(j, i);
  const pl = k => clamp(k * L, 0, D), cae = j * L - beta * L; let z = pl(j);
  if (j > 0 && F < cae) { const sale = Math.max(0, (j - 2) * L + beta * L), u = clamp((F - sale) / (cae - sale)), a = pl(j - 2); return { z: lerp(a, z, suave(0, 1, u)), u, paso: clamp((z - a) / L) }; }
  return { z, u: null, paso: 0 };
}
// pulso de frenada: arranca en 0, va (1), vuelve un poco y se asienta
const pasaDeLargo = (tt, t1) => { const x = tt - (t1 - 0.2); return x > 0 ? 1.7 * Math.sin(5.6 * x) * Math.exp(-3.2 * x) * suave(0, 0.18, x) : 0; };

// camina o corre de `desde` a `hasta` ([x,y,z]) entre t0 y t1. El pie apoyado queda clavado: la fase sale de la distancia.
// Papá Noel camina pesado y ancho. `peso` escala la frenada; pj.codo = true dobla los brazos en el codo
export function caminar(pj, t, { desde, hasta, t0 = 0, t1 = 2, zancada = null, brio = null, peso = 1 }) {
  articular(pj); soltar(pj);
  const gordo = pesa(pj), A = V(...desde), B = V(...hasta), dir = B.clone().sub(A), D = Math.hypot(dir.x, dir.z), sc = pj.g.scale.x, leg = pj.patas[0].largo * sc;
  const { acc, vm, s } = perfil(D, t0, t1);
  const br = brio ?? (gordo ? 0 : clamp((vm / leg - 1.6) / 2)), beta = gordo ? 0.68 : lerp(0.62, 0.38, br), N = Math.max(1, Math.round(D / (zancada ?? leg * lerp(0.7, 1.2, br) * (pj.nombre === 'mama' ? 0.8 : 1)))), L = D / N;
  const fase = tt => s(tt) + (1 - beta) * L * suave(t1 - 0.14, t1 + 0.22, tt);   // el último paso se cierra ya parado
  const vel = tt => (s(tt + 0.02) - s(tt - 0.02)) / 0.04, sN = s(t), F = fase(t);
  // cuánto hay de marcha (0 parado, 1 en pleno)
  const marcha = tt => suave(0, beta * L, s(tt)) * (1 - suave(D - beta * L, D, s(tt)));
  const alcance = leg - Math.sqrt(Math.max(0, leg * leg - (beta * L) ** 2)), amp = leg * (gordo ? 0.055 : lerp(0.035, 0.13, br));
  const onda = x => br > 0.5 ? Math.sin(Math.PI * x) ** 2 : Math.cos(Math.PI * x) ** 2;
  const fuerza = clamp(vm / 1.4) * peso, hunde = tt => { const x = (tt - (t1 - 0.3)) / 0.26; return x > 0 ? x * x * Math.exp(2 - 2 * x) : 0; };   // las rodillas reciben el peso
  const alturaDe = tt => marcha(tt) * (-alcance - amp * onda(beta) + amp * onda(fase(tt) / L)) - hunde(tt) * fuerza * leg * 0.06;
  const dy = alturaDe(t);
  pj.g.position.copy(A).addScaledVector(dir, D ? sN / D : 0); pj.g.position.y += dy; pj.g.rotation.y = Math.atan2(dir.x, dir.z);
  pj.patas.forEach((p, i) => {
    const h = huella(F, i, L, D, beta); let alto = 0, punta = 0;
    if (h.u !== null) { alto = Math.sin(Math.PI * h.u) ** 1.3 * leg * (gordo ? 0.065 : lerp(0.13, 0.42, br) * (pj.nombre === 'mama' ? 0.75 : 1)) * h.paso; punta = Math.sin(2 * Math.PI * h.u) * (gordo ? 0.16 : lerp(0.25, 0.6, br)) * h.paso; }
    p.poner((h.z - sN) / sc, alto / sc, punta, dy / sc);
  });
  // cuerpo: inclinado según velocidad y aceleración; al frenar el torso pasa de largo; cabeza y manos llegan después
  const inclina = tt => vel(tt) / vm * lerp(0.07, 0.24, br) + clamp((vel(tt + 0.05) - vel(tt - 0.05)) / 0.1 * acc / vm, -0.35, 1) * 0.13;
  const golpe = lerp(gordo ? 0.11 : 0.14, 0.24, br) * fuerza;
  const torso = tt => sigue(inclina, tt, 0.02, 0.14) + golpe * pasaDeLargo(tt, t1), giro = tt => Math.sin(Math.PI * fase(tt) / L) * marcha(tt);
  pj.torso.rotation.x += torso(t); pj.torso.rotation.y += giro(t) * (gordo ? 0.07 : 0.12 * br); pj.torso.rotation.z += giro(t) * (gordo ? 0 : 0.04);
  pj.cab.rotation.x += -torso(t - 0.11) * 0.7;
  pj.cab.rotation.y += -giro(t - 0.08) * 0.09; pj.cab.rotation.z += -giro(t - 0.13) * 0.05;
  // bamboleo pesado: el cuerpo se va sobre el pie que apoya
  const bal = tt => gordo ? sigue(u => Math.cos(Math.PI * fase(u) / L) * marcha(u), tt, 0, 0.16) : 0;
  if (gordo) { pj.torso.position.x -= 0.21 * bal(t); pj.torso.rotation.z += 0.11 * bal(t); pj.cab.rotation.z -= 0.075 * bal(t - 0.12); }
  const activo = marcha(t - 0.07);
  if (!(pj.taza && pj.taza.visible) && (activo > 0.001 || pj.codo || golpe)) pj.brazos.forEach((b, i) => {
    const l = i ? 1 : -1, v0 = pj.manos0[i], n = v0.length(), c = br * activo, v = v0.clone().lerp(V(v0.x + l * n * 0.1, -n * 0.5, n * 0.06), c);
    // el antebrazo va suavizado; la mano se queda atrás en la muñeca (~2-3 cuadros) y asienta
    const braceo = u => l * Math.sin(Math.PI * fase(u - 0.05) / L) * (gordo ? 0.21 : lerp(0.4, 1.0, br)) * marcha(u - 0.07) - 0.1 * br * marcha(u - 0.07) - golpe * 1.6 * pasaDeLargo(u - 0.12, t1);
    const liso = u => sigue(braceo, u, 0, gordo ? 0.2 : lerp(0.16, 0.06, br)), ang = liso(t), muneca = tope(inercia(liso, t, { f: 1.9, z: 0.55 }) * 1.6, 0.4), X = V(1, 0, 0);
    v.applyAxisAngle(X, ang);
    const codo = V(l * (gordo ? 0.3 : pj.codo ? 0.06 : 0.12), -0.02 - 0.16 * c, (gordo ? -0.14 : pj.codo ? -0.16 : -0.08) - 0.2 * c), dm = v.clone().multiplyScalar(0.5).sub(codo).normalize().lerp(V(0, -0.15, 1).applyAxisAngle(X, ang), c);   // corriendo, el antebrazo apunta adelante
    if (pj.codo) codo.applyAxisAngle(X, ang);
    b.poner(b.H.clone().add(v), { curva: 0.45 + 0.4 * c, codo: codo.toArray(), dir: pj.codo && !c ? null : dm.toArray(), doblez: pj.codo ? n * (gordo ? 1.05 : 1.03) : false, muneca });
  });
  if (pj.nombre === 'noel2') { pj.g.updateMatrixWorld(true); pj.botas = pj.pies.map(q => pj.torso.worldToLocal(q.getWorldPosition(V()))); }
  const altoCab = (pj.cab.position.y + 0.3) * sc;
  arrastrar(pj, t, { av: tt => s(tt) + torso(tt) * altoCab, alto: alturaDe, lado: tt => 0.07 * giro(tt - 0.1) });
  return { s: sN, v: vel(t), dir: pj.g.rotation.y };
}

// vida en reposo: respira, cambia el peso y la cabeza se mueve lento. Se suma a la pose
export function vivo(pj, t, { semilla = 1, cuanto = 1 } = {}) {
  limpiable(pj);
  const perro = pj.nombre === 'coco', gordo = pesa(pj), f = gordo ? 1.35 : 1.75;
  const c = cuanto, peso = tt => ruido(tt * (gordo ? 0.6 : 0.9), semilla), aire = Math.sin(t * f + semilla * 2.1);
  if (pj.torso) {
    pj.torso.position.x += 0.05 * peso(t * 1.3) * c;   // el peso pasa de un pie al otro
    pj.torso.scale.set(1 + 0.006 * aire * c, 1 + 0.012 * aire * c, 1 + 0.022 * aire * c);
    pj.torso.rotation.z += 0.03 * peso(t) * c; pj.torso.rotation.y += 0.045 * ruido(t, semilla + 5) * c; pj.torso.rotation.x += 0.012 * Math.sin(t * f + semilla * 2.1 - 0.7) * c;
  }
  if (gordo) { soltar(pj); sumarPanza(pj, 0.012 * Math.sin(t * f + semilla * 2.1 - 0.5) * c, 0.025 * Math.sin(t * f + semilla * 2.1 - 0.3) * c); }
  if (perro) {   // cola que menea despacio y, cada tanto, baja el hocico a olfatear
    const k = suave(0.35, 0.8, Math.sin(t * 1.15 + semilla * 1.3)) * c, husmea = Math.sin(t * 2 * Math.PI * 1.7) * k;
    pj.cola.rotation.set(0, Math.sin(t * 6.3 + semilla) * 0.12 * c, Math.sin(t * 6.3 + semilla - 0.5) * 0.3 * c);
    pj.cuello.rotation.x = 0.3 * k + 0.025 * husmea; pj.cab.rotation.x += -0.08 * k + 0.035 * husmea; pj.cab.rotation.y += 0.12 * Math.sin(t * 2.3 + semilla) * k;
  }
  if (pj.cab) {
    pj.cab.rotation.x += (0.04 * ruido(t, semilla + 2) - 0.012 * Math.sin(t * f + semilla * 2.1 - 1.2)) * c;
    pj.cab.rotation.y += 0.08 * ruido(t * 1.1, semilla + 3) * c; pj.cab.rotation.z += (0.035 * ruido(t, semilla + 4) - 0.02 * peso(t - 0.3)) * c;
  }
}

// cambia de cara en 5 cuadros: párpados, cejas y mirada se mezclan, la cabeza se comprime y la boca cambia en el medio
// Pulga, mamá, papá y Tomi: usar caraEn (caras.js). gestoCara queda para Papá Noel y episodios viejos.
export function gestoCara(pj, t, claves, dur = 0.21) {
  limpiable(pj); conCara(pj);
  let i = 0; while (i + 1 < claves.length && t >= claves[i + 1][0]) i++;
  const [ti, nom, mira] = claves[i], u = i ? clamp((t - ti) / dur) : 1, h = i ? Math.sin(Math.PI * clamp((t - ti) / (dur * 1.6))) : 0;
  const rebote = i && u >= 1 ? -0.3 * h : h;
  pj.cab.scale.set(1 + 0.035 * rebote, 1 - 0.06 * rebote, 1 + 0.025 * rebote);
  if (u >= 1) { pj.cara(nom, mira); return nom; }
  const objs = []; pj.cab.traverse(o => { if (o !== pj.cab) objs.push(o); });
  const foto = () => objs.map(o => [o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]);
  pj.cara(claves[i - 1][1], claves[i - 1][2]); const A = foto(); pj.cara(nom, mira); const B = foto(), e = suave(0, 1, u);
  objs.forEach((o, j) => { o.position.lerpVectors(A[j][0], B[j][0], e); o.quaternion.slerpQuaternions(A[j][1], B[j][1], e); o.scale.lerpVectors(A[j][2], B[j][2], e); o.visible = (u < 0.5 ? A : B)[j][3]; });
  return u < 0.5 ? claves[i - 1][1] : nom;
}

// mira un punto del mundo con intensidad k 0..1: los ojos llegan primero, la cabeza después
export function mirarA(pj, punto, k = 1) {
  pj.g.updateMatrixWorld(true);
  const ojos = pj.ojos.reduce((s, o) => s.add(o.g.getWorldPosition(V())), V()).multiplyScalar(1 / pj.ojos.length);
  const d = pj.torso.worldToLocal(V(...(punto.isVector3 ? punto.toArray() : punto))).sub(pj.torso.worldToLocal(ojos));
  const yaw = Math.atan2(d.x, d.z), pit = Math.atan2(d.y, Math.hypot(d.x, d.z));
  const kO = suave(0, 0.3, k), kC = suave2(0.18, 1, k), tm = pesa(pj) ? 0.6 : 0.9, cy = clamp(yaw, -tm, tm) * 0.85 * kC, cp = clamp(pit, -0.35, 0.35) * 0.7 * kC;
  pj.cab.rotation.y += cy; pj.cab.rotation.x -= cp; pj.cab.rotation.z -= cy * 0.1;
  pj.ojos.forEach(o => o.mirar(clamp(yaw * kO - cy, -0.45, 0.45), clamp(pit * kO - cp, -0.3, 0.3)));
}

// señala `punto` (mundo) desde t0: ojos, cabeza, torso y al final el brazo, con anticipación y asentamiento (~0.8 s).
// Se suma a la pose: llamar después de colocar al personaje (y de vivo)
export function senalar(pj, t, punto, t0, { brazo: cual = null, mira = true, hasta = null } = {}) {
  const suelta = hasta === null ? 1 : 1 - suave2(hasta, hasta + 0.45, t);
  articular(pj);
  if (mira) mirarA(pj, punto, pista(t, [[t0, 0], [t0 + 0.55, 1]]) * suelta);
  pj.g.updateMatrixWorld(true);
  const P = pj.torso.worldToLocal(V(...punto)), i = cual ?? (P.x > 0 ? 1 : 0), l = i ? 1 : -1, b = pj.brazos[i], v0 = pj.manos0[i], n = v0.length();
  const hacia = P.clone().sub(b.H).normalize(), fin = b.H.clone().addScaledVector(hacia, n * 1.12), ini = b.H.clone().add(v0);
  const k = resorte(t, t0 + 0.2, { rebote: 0.1, dur: 0.72 }) * suelta, junta = pista(t, [[t0 + 0.02, 0], [t0 + 0.2, 1], [t0 + 0.42, 0]]);
  const F = ini.clone().lerp(fin, k).add(V(l * 0.06, -0.08, 0.16).multiplyScalar(n * Math.sin(Math.PI * clamp(k)))).add(V(0, 0.08, -0.14).multiplyScalar(n * junta));
  b.poner(F, { curva: lerp(0.45, 0.95, clamp(k)), indice: lerp(0.45, 0, clamp(k * 1.4)), codo: [l * 0.2, -0.22, -0.05], doblez: pj.codo ? n * 1.12 : false });
  const gira = Math.atan2(P.x, Math.max(0.3, P.z));
  pj.torso.rotation.y += clamp(gira, -0.8, 0.8) * 0.22 * resorte(t, t0 + 0.12, { rebote: 0.08, dur: 0.7 }) * suelta;
  pj.torso.rotation.x += -0.05 * junta + 0.07 * resorte(t, t0 + 0.2, { rebote: 0.2, dur: 0.7 }) * suelta;
}
// paso atrás del susto desde t0 (~0.6 s): el cuerpo salta hacia atrás, un pie y después el otro, manos al pecho.
// Llamar después de colocar al personaje (corre g hacia atrás); la cara va aparte con caraEn de caras.js
export function retroceder(pj, t, t0, { paso = 0.45 } = {}) {
  articular(pj); soltar(pj);
  const sc = pj.g.scale.x, leg = pj.patas[0].largo * sc, ry = pj.g.rotation.y;
  const d = tt => paso * pista(tt, [[t0 + 0.03, 0], [t0 + 0.14, 0.3], [t0 + 0.34, 0.82], [t0 + 0.58, 1]]);
  const pie = (tt, i) => { const a = t0 + (i ? 0.2 : 0.03), u = clamp((tt - a) / 0.3); return { f: paso * suave(0, 1, u), alto: Math.sin(Math.PI * u) ** 1.3 * leg * 0.14 }; };
  const sobra = Math.max(...[0, 1].map(i => Math.abs(d(t) - pie(t, i).f)));
  const susto = tt => { const x = tt - t0; return x > 0 ? 2.2 * Math.sin(5.2 * x) * Math.exp(-3.6 * x) * suave(0, 0.14, x) : 0; };
  const alt = tt => -0.05 * leg * susto(tt - 0.08), dy = alt(t) - (leg - Math.sqrt(Math.max(0, leg * leg - sobra * sobra)));
  pj.g.position.x -= Math.sin(ry) * d(t); pj.g.position.z -= Math.cos(ry) * d(t); pj.g.position.y += dy;
  pj.patas.forEach((p, i) => { const q = pie(t, i); p.poner((d(t) - q.f) / sc, q.alto / sc, q.alto / leg, dy / sc); });
  const queda = tt => resorte(tt, t0 + 0.04, { rebote: 0.22, dur: 0.6 }), torso = tt => -0.16 * susto(tt) - 0.05 * queda(tt);
  pj.torso.rotation.x += torso(t); pj.cab.rotation.x += -0.08 * susto(t - 0.1) - 0.04 * queda(t - 0.1);
  pj.brazos.forEach((b, i) => {
    const l = i ? 1 : -1, v0 = pj.manos0[i], n = v0.length(), k = resorte(t, t0 + 0.05 + i * 0.05, { rebote: 0.2, dur: 0.6 });
    if (t < t0 + 0.05 + i * 0.05) return;
    const ini = b.F ? b.F.clone() : b.H.clone().add(v0), fin = b.H.clone().add(V(l * n * 0.07, -n * 0.18, n * 0.56));
    const F = ini.lerp(fin, k).add(V(l * n * 0.14, n * 0.04, n * 0.08).multiplyScalar(Math.sin(Math.PI * clamp(k))));
    const dm = V(l * 0.1, -0.35, 0.3).lerp(V(-l * 0.25, 0.8, 0.55), clamp(k));
    b.poner(F, { curva: lerp(0.45, 0.2, clamp(k)), codo: [l * 0.22, -0.2, -0.04], dir: dm.toArray(), doblez: pj.codo ? n * 1.06 : false });
  });
  const altoCab = (pj.cab.position.y + 0.3) * sc;
  arrastrar(pj, t, { av: tt => -d(tt) + torso(tt) * altoCab, alto: alt });
}
// trote de Coco: patas en diagonal (la apoyada no patina), lomo sin saltitos, cola y orejas llegan tarde
function patasPerro(pj) {
  limpiable(pj); if (pj.cuatro) return pj.cuatro;
  const caja = o => { o.geometry.computeBoundingBox(); return o.geometry.boundingBox.getCenter(V()).x * o.scale.x + o.position.x; };
  const delante = [-1, 1].map(s => { const suyos = pj.delanteras.children.filter(o => o.isMesh && caja(o) * s > 0.05); return { s, suyos }; })
    .map(({ s, suyos }) => { const q = grupo([s * 0.23, 0.78, 0.34], pj.delanteras); suyos.forEach(o => { q.add(o); o.position.sub(q.position); }); return { q, s, x: s * 0.23, y: 0.78, z: 0.34, zf: 0.12 }; });
  const atras = pj.traseras.map((q, k) => ({ q, s: k ? 1 : -1, z: -0.5, zf: -0.01, y: 0.78 }));
  const orejas = [[0.2, 1], [-0.27, -1]].map(([x, s]) => ({ o: pj.c.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.01), s }));
  pj.cuatro = [...delante.map(p => ({ ...p, par: p.s < 0 ? 0 : 1 })), ...atras.map(p => ({ ...p, par: p.s < 0 ? 1 : 0 }))];
  pj.orejasTrote = orejas;
  const antes = pj.reposo;
  pj.reposo = () => { antes(); pj.cuatro.forEach(p => { p.q.rotation.x = 0; p.q.scale.y = 1; }); orejas.forEach(e => e.o.rotation.x = 0); pj.cuello.rotation.x = 0; };
  return pj.cuatro;
}
export function trotar(pj, t, { desde, hasta, t0 = 0, t1 = 2, zancada = 0.5 }) {
  const P = patasPerro(pj), A = V(...desde), B = V(...hasta), dir = B.clone().sub(A), D = Math.hypot(dir.x, dir.z), sc = pj.g.scale.x, beta = 0.55;
  const { vm, s } = perfil(D, t0, t1), L = D / Math.max(1, Math.round(D / (zancada * sc))), sN = s(t);
  const fase = tt => s(tt) + (1 - beta) * L * suave(t1 - 0.14, t1 + 0.22, tt), marcha = tt => suave(0, beta * L, s(tt)) * (1 - suave(D - beta * L, D, s(tt)));
  const golpe = tt => pasaDeLargo(tt, t1) * clamp(vm / 1.6);
  const alturaDe = tt => (marcha(tt) * -0.035 - 0.03 * Math.abs(golpe(tt))) * sc;
  const dy = alturaDe(t);
  pj.g.position.copy(A).addScaledVector(dir, D ? sN / D : 0); pj.g.position.y += dy; pj.g.rotation.y = Math.atan2(dir.x, dir.z);
  P.forEach(p => {
    const h = huella(fase(t), p.par, L, D, beta), alto = h.u === null ? 0 : Math.sin(Math.PI * h.u) ** 1.2 * 0.13 * h.paso, largo = p.y - 0.085;
    const Y = -largo + alto - dy / sc, Z = p.zf + (h.z - sN) / sc, hs = Math.sqrt(Math.max(0.05, Y * Y + Z * Z - p.zf * p.zf));
    p.q.rotation.x = Math.atan2(p.zf, hs) - Math.atan2(Z, -Y); p.q.scale.y = hs / largo;
  });
  const av = tt => s(tt) + 0.12 * golpe(tt), z = inercia(av, t, { f: 1.3, z: 0.3 }) / sc, y = inercia(alturaDe, t, { f: 1.8, z: 0.35 }) / sc, m = marcha(t);
  pj.torso.rotation.x += 0.02 * m + 0.07 * golpe(t); pj.torso.rotation.y += 0.05 * Math.sin(Math.PI * fase(t) / L) * m;
  pj.cuello.rotation.x = 0.12 * m + 0.2 * golpe(t - 0.08) + tope(-y * 2, 0.06);
  pj.cab.rotation.x += -0.1 * m - 0.12 * golpe(t - 0.16);
  const meneo = tt => Math.sin(tt * 2 * Math.PI * 1.6);
  pj.cola.rotation.set(tope(z * 2.2, 0.45) + tope(y * 2, 0.15), meneo(t) * 0.15, meneo(t - 0.07) * 0.38);
  pj.orejasTrote.forEach(({ o, s: l }) => o.rotation.x = tope(z * 1.6 * l, 0.35) + tope(y * 4 * l, 0.14));
  return { s: sN };
}
