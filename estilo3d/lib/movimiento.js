// movimiento fluido. TODO es función pura de t (sin estado, sin azar): los cuadros se renderizan en cualquier orden.
// Las rotaciones se SUMAN a la pose: llamar después de base()/reposo(), una vez por cuadro.
import { THREE, V, grupo, clamp, lerp, suave, suave2 } from './base.js';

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
    if (pj.cab) { pj.cab.rotation.set(0, 0, 0); pj.cab.scale.setScalar(1); } pj.patas?.forEach(p => p.poner()); }; }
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
    let previo = 0;
    const rodilla = a => {
      if (Math.abs(a - previo) < 1e-4) return; previo = a;
      for (let i = 0; i < pos.count; i++) { const y = base[i * 3 + 1] - ky, z = base[i * 3 + 2], w = a * suave(0.1, -0.1, y), c = Math.cos(w), n = Math.sin(w); pos.setXYZ(i, base[i * 3], ky + y * c - z * n, y * n + z * c); }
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
  if (pj.sinTaza) pj.sinTaza(); else pj.reposo();
  pj.manos0 = medir(); pj.reposo();
  return pj;
}

// camina o corre de `desde` a `hasta` ([x,y,z]) entre t0 y t1. El pie apoyado queda clavado: la fase sale de la distancia
export function caminar(pj, t, { desde, hasta, t0 = 0, t1 = 2, zancada = null, brio = null }) {
  articular(pj);
  const A = V(...desde), B = V(...hasta), dir = B.clone().sub(A), D = Math.hypot(dir.x, dir.z), T = t1 - t0, sc = pj.g.scale.x, leg = pj.patas[0].largo * sc;
  const acc = Math.min(0.35, T * 0.3), fre = Math.min(0.45, T * 0.35), vm = D / (T - (acc + fre) / 2);
  const br = brio ?? clamp((vm / leg - 1.6) / 2), beta = lerp(0.62, 0.38, br), N = Math.max(1, Math.round(D / (zancada ?? leg * lerp(0.7, 1.2, br)))), L = D / N;
  const s = tt => pista(tt, [[t0, 0, 0], [t0 + acc, vm * acc / 2, vm], [t1 - fre, D - vm * fre / 2, vm], [t1, D, 0]]);
  const fase = tt => s(tt) + (1 - beta) * L * suave(t1 - 0.14, t1 + 0.22, tt);   // el último paso se cierra ya parado
  const vel = tt => (s(tt + 0.02) - s(tt - 0.02)) / 0.04, sN = s(t), F = fase(t), pl = j => clamp(j * L, 0, D);
  // cuánto hay de marcha (0 parado, 1 en pleno)
  const marcha = tt => suave(0, beta * L, s(tt)) * (1 - suave(D - beta * L, D, s(tt)));
  const k = marcha(t), alcance = leg - Math.sqrt(Math.max(0, leg * leg - (beta * L) ** 2)), amp = leg * lerp(0.035, 0.13, br);
  const onda = x => br > 0.5 ? Math.sin(Math.PI * x) ** 2 : Math.cos(Math.PI * x) ** 2;
  const dy = k * (-alcance - amp * onda(beta) + amp * onda(F / L));
  pj.g.position.copy(A).addScaledVector(dir, D ? sN / D : 0); pj.g.position.y += dy; pj.g.rotation.y = Math.atan2(dir.x, dir.z);
  pj.patas.forEach((p, i) => {
    let j = Math.ceil(F / L - beta - 1e-6); if ((j & 1) !== i) j++; j = Math.max(j, i);
    let z = pl(j), alto = 0, punta = 0; const cae = j * L - beta * L;
    if (j > 0 && F < cae) {
      const sale = Math.max(0, (j - 2) * L + beta * L), u = clamp((F - sale) / (cae - sale)), a = pl(j - 2), paso = clamp((z - a) / L);
      z = lerp(a, z, suave(0, 1, u)); alto = Math.sin(Math.PI * u) ** 1.3 * leg * lerp(0.13, 0.42, br) * paso; punta = Math.sin(2 * Math.PI * u) * lerp(0.25, 0.6, br) * paso;
    }
    p.poner((z - sN) / sc, alto / sc, punta, dy / sc);
  });
  // cuerpo: inclinado según velocidad y aceleración; la cabeza y las manos llegan después
  const inclina = tt => vel(tt) / vm * lerp(0.07, 0.24, br) + clamp((vel(tt + 0.05) - vel(tt - 0.05)) / 0.1 * acc / vm, -1.2, 1) * 0.13;
  const rebota = tt => { const x = tt - (t1 - 0.05); return x > 0 ? Math.sin(x * 11) * Math.exp(-x * 5.5) * suave(0, 0.1, x) * 0.12 * br : 0; };
  const torso = tt => sigue(inclina, tt, 0.02, 0.14) + rebota(tt), giro = tt => Math.sin(Math.PI * fase(tt) / L) * marcha(tt);
  pj.torso.rotation.x += torso(t); pj.torso.rotation.y += giro(t) * 0.12 * br; pj.torso.rotation.z += giro(t) * 0.04;
  pj.cab.rotation.x += -torso(t - 0.11) * 0.7;
  pj.cab.rotation.y += -giro(t - 0.08) * 0.09; pj.cab.rotation.z += -giro(t - 0.13) * 0.05;
  const activo = marcha(t - 0.07);
  if (!(pj.taza && pj.taza.visible) && activo > 0.001) pj.brazos.forEach((b, i) => {
    const l = i ? 1 : -1, v0 = pj.manos0[i], n = v0.length(), c = br * activo, v = v0.clone().lerp(V(v0.x + l * n * 0.1, -n * 0.5, n * 0.06), c);
    const ang = l * Math.sin(Math.PI * fase(t - 0.05) / L) * lerp(0.4, 1.0, br) * activo - 0.1 * c, X = V(1, 0, 0);
    v.applyAxisAngle(X, ang);
    const codo = V(l * 0.12, -0.02 - 0.16 * c, -0.08 - 0.2 * c), dir = v.clone().multiplyScalar(0.5).sub(codo).normalize().lerp(V(0, -0.15, 1).applyAxisAngle(X, ang), c);   // corriendo, el antebrazo apunta adelante
    b.poner(b.H.clone().add(v), { curva: 0.45 + 0.4 * c, codo: codo.toArray(), dir: dir.toArray() });
  });
  return { s: sN, v: vel(t), dir: pj.g.rotation.y };
}

// vida en reposo: respira, cambia el peso y la cabeza se mueve lento. Se suma a la pose
export function vivo(pj, t, { semilla = 1, cuanto = 1 } = {}) {
  limpiable(pj);
  const c = cuanto, peso = tt => ruido(tt * 0.9, semilla), aire = Math.sin(t * 1.75 + semilla * 2.1);
  if (pj.torso) {
    pj.torso.position.x = 0.05 * peso(t * 1.3) * c;   // el peso pasa de un pie al otro
    pj.torso.scale.set(1 + 0.006 * aire * c, 1 + 0.012 * aire * c, 1 + 0.022 * aire * c);
    pj.torso.rotation.z += 0.03 * peso(t) * c; pj.torso.rotation.y += 0.045 * ruido(t, semilla + 5) * c; pj.torso.rotation.x += 0.012 * Math.sin(t * 1.75 + semilla * 2.1 - 0.7) * c;
  }
  if (pj.cab) {
    pj.cab.rotation.x += (0.04 * ruido(t, semilla + 2) - 0.012 * Math.sin(t * 1.75 + semilla * 2.1 - 1.2)) * c;
    pj.cab.rotation.y += 0.08 * ruido(t * 1.1, semilla + 3) * c; pj.cab.rotation.z += (0.035 * ruido(t, semilla + 4) - 0.02 * peso(t - 0.3)) * c;
  }
}

// cambia de cara en 5 cuadros: párpados, cejas y mirada se mezclan, la cabeza se comprime y la boca cambia en el medio
export function gestoCara(pj, t, claves, dur = 0.21) {
  limpiable(pj);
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
  const kO = suave(0, 0.3, k), kC = suave2(0.18, 1, k), cy = clamp(yaw, -0.9, 0.9) * 0.85 * kC, cp = clamp(pit, -0.35, 0.35) * 0.7 * kC;
  pj.cab.rotation.y += cy; pj.cab.rotation.x -= cp; pj.cab.rotation.z -= cy * 0.1;
  pj.ojos.forEach(o => o.mirar(clamp(yaw * kO - cy, -0.45, 0.45), clamp(pit * kO - cp, -0.3, 0.3)));
}
