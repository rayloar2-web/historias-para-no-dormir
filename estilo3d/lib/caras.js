// caras con expresión: una sola boca que se deforma, cejas, párpados y mejillas con parámetros continuos.
// Todo es función pura de t. No toca cara() vieja: cualquier llamada a cara() apaga esto y vuelve a lo de antes.
// REGLA: boca abierta = golpe de menos de 0,7 s (sorpresa, grito) o está hablando; el miedo sostenido va con la boca cerrada.
//        Dos tomas seguidas nunca tienen la misma cara.
//   const r = rostro(pu); r('miedo', { mira: [0.2, 0] });
//   caraEn(pu, t, [[0, 'neutra'], [1.1, 'sorpresa'], [1.6, 'miedo', { dur: 0.2 }]]);
//   hablar(pu, tg, T, 3, 0, 6, { fuerza: 1.4 });   // DESPUÉS de poner la cara; tg = tiempo global, T = tiempos.json
import { THREE, V, mesh, grupo, tubo, clamp, lerp, suave, gauss } from './base.js';
import { arcilla } from './materiales.js';

const BASE = { sup: 1, inf: 0, feliz: 0, csI: 0, csD: 0, ciI: 0, ciD: 0, ab: 0, w: 0.13, cv: 0.012, tor: 0, rd: 0, ap: 0, de: 0, cl: 0, le: 0, pu: 0, y: 0, mej: 0, ja: 0, mx: 0, my: 0, rz: 0, gr: 1 };
// cs = ceja arriba, ci = punta de adentro arriba (miedo/pena) o abajo (esfuerzo/enojo); I = izquierda de cuadro
const E = o => { const { cs, ci, ...r } = o; const p = { ...BASE, ...r }; if (cs !== undefined) [p.csI, p.csD] = [].concat(cs, cs).slice(0, 2); if (ci !== undefined) [p.ciI, p.ciD] = [].concat(ci, ci).slice(0, 2); return p; };

const pulgaE = {
  neutra: E({}),
  sonrisa: E({ w: 0.2, cv: 0.07, inf: 0.15, mej: 0.6, cs: 0.02 }),
  risa: E({ sup: 0, feliz: 1, w: 0.22, cv: 0.085, ab: 0.13, de: 0.3, le: 0.45, mej: 1, cs: 0.06, ja: 1 }),
  preocupada: E({ sup: 1.02, cs: 0.025, ci: 0.27, w: 0.125, cv: -0.032, ap: 0.25 }),
  miedo: E({ sup: 1.22, cs: 0.065, ci: 0.4, w: 0.145, cv: -0.022, ap: 1, y: -0.005 }),
  trago: E({ sup: 1.12, cs: 0.085, ci: 0.45, w: 0.11, cv: -0.045, ap: 1, y: -0.035, pu: 0.4 }),
  esfuerzo: E({ sup: 0.9, inf: 0.45, cs: -0.035, ci: -0.3, w: 0.19, cv: -0.02, ab: 0.105, cl: 1, mej: 0.7 }),
  sorpresa: E({ sup: 1.22, cs: 0.11, ci: 0.1, w: 0.085, ab: 0.14, rd: 1, le: 0.2, y: -0.015 }),
  bocanada: E({ sup: 1.05, cs: 0.05, ci: 0.3, w: 0.085, ab: 0.09, rd: 1, le: 0.15 }),
  grito: E({ sup: 1.12, cs: 0.09, ci: 0.32, w: 0.16, cv: -0.015, ab: 0.2, de: 0.25, le: 0.45, y: -0.015 }),
  puchero: E({ sup: 1.02, inf: 0.2, cs: 0.015, ci: 0.48, w: 0.12, cv: -0.075, ap: 0.3, pu: 1, my: -0.04, mej: 0.25 }),
  desconfiada: E({ sup: 0.76, inf: 0.4, cs: [-0.03, 0.11], ci: [-0.22, 0.05], w: 0.13, cv: -0.012, tor: 0.04, ap: 0.6 }),
  alivio: E({ sup: 0, feliz: 1, inf: 0.2, cs: 0.05, ci: 0.2, w: 0.15, cv: 0.045, mej: 0.4 }),
  aliviada: E({ sup: 0.95, inf: 0.15, cs: 0.035, ci: 0.12, w: 0.17, cv: 0.055, mej: 0.5 }),
  concentrada: E({ sup: 0.86, inf: 0.12, cs: -0.01, ci: -0.14, w: 0.11, cv: -0.008 }),
  enormes: E({ sup: 1.36, cs: 0.1, ci: 0.42, w: 0.085, cv: -0.018, ap: 1, y: -0.02 }),
  alarido: E({ sup: 1.2, cs: 0.11, ci: 0.36, w: 0.22, cv: -0.012, ab: 0.37, de: 0.3, le: 0.5, y: -0.04 }),
  atonita: E({ sup: 1.3, cs: 0.14, ci: 0.16, w: 0.1, cv: -0.01, ap: 0.8 }),
};
const comun = { neutra: E({ w: 0.14 }), sonrisa: E({ sup: 0.88, w: 0.25, cv: 0.077, y: 0.015, cs: 0.03, ci: 0.06, mej: 0.4 }) };
// para personajes de otros archivos: pj.expresiones (hechas con expresion()), pj.boca0, pj.labio, pj.sinMejillas
export const expresion = E;
const porPersonaje = {
  pulga: pulgaE,
  mama: { ...comun,
    confundida: E({ sup: 1.02, cs: [0.13, -0.035], ci: [-0.05, -0.22], w: 0.14, cv: 0.01, tor: 0.035, rz: 0.12, y: 0.02 }),
    tierna: E({ sup: 1.05, cs: 0.03, ci: 0.06, w: 0.25, cv: 0.077, y: 0.015, gr: 1.3 }),        // = impostora con k 0
    fija: E({ sup: 1.38, cs: 0.09, w: 0.46, cv: 0.177, y: 0.07, ab: 0.11, cl: 1, gr: 1.1 }),
    terror: E({ sup: 1.4, cs: 0.17, ci: 0.32, w: 0.16, cv: -0.03, ab: 0.03, y: -0.03, gr: 1.15 }) },
  tomi: comun, papa: comun,
};
const boca0 = { pulga: -0.53, mama: -0.55, tomi: -0.54, papa: -0.585 };
const DIENTES = () => new THREE.MeshStandardMaterial({ color: 0xf3ecdd, roughness: 0.45, emissive: 0x2a2822, side: THREE.DoubleSide });

// altura z de la piel de la cara en (x, y), tomada de la malla real de la cabeza
function superficie(geo) {
  const p = geo.attributes.position, ix = geo.index, tris = [];
  for (let i = 0; i < ix.count; i += 3) { const t = [0, 1, 2].map(k => { const j = ix.getX(i + k); return [p.getX(j), p.getY(j), p.getZ(j)]; });
    if (t.every(q => q[2] > 0.2) && t.some(q => q[1] < -0.2 && q[1] > -1 && Math.abs(q[0]) < 0.7)) tris.push(t); }
  const DX = 0.03, X0 = -0.66, Y0 = -0.93, NX = 45, NY = 23;
  const G = [...Array(NY)].map((_, j) => [...Array(NX)].map((_, i) => { const x = X0 + i * DX, y = Y0 + j * DX; let z = -9;
    for (const [a, b, c] of tris) { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-9) continue;
      const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
      if (u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001) z = Math.max(z, u * a[2] + v * b[2] + (1 - u - v) * c[2]); }
    return z > -9 ? z : Math.sqrt(Math.max(0.04, 1 - x * x - y * y)); }));
  return (x, y) => { const fx = clamp((x - X0) / DX, 0, NX - 1.001), fy = clamp((y - Y0) / DX, 0, NY - 1.001), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j;
    return lerp(lerp(G[j][i], G[j][i + 1], a), lerp(G[j + 1][i], G[j + 1][i + 1], a), b); };
}

function boca(c, Z, y0, colorLabio) {
  const g = grupo(null, c); g.visible = false;
  const N = 24, M = 6;
  const parche = (mat) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3));
    const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } geo.setIndex(idx);
    const m = mesh(geo, mat, null, g, { cast: false }); m.frustumCulled = false;
    m.llenar = (ancho, arriba, abajo, d) => { const p = geo.attributes.position; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, x = u * ancho, t = arriba(u), b = Math.min(t, abajo(u)); for (let j = 0; j <= M; j++) { const y = lerp(t, b, j / M); p.setXYZ(i * (M + 1) + j, x, y, Z(x, y) + d); } } p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
    return m; };
  const oscuro = new THREE.MeshStandardMaterial({ color: 0x3a0d10, roughness: 0.75, side: THREE.DoubleSide });
  const hueco = parche(oscuro), lengua = parche(new THREE.MeshStandardMaterial({ color: 0xc4545c, roughness: 0.6, side: THREE.DoubleSide }));
  const dA = parche(DIENTES()), dB = parche(DIENTES());
  const lm = arcilla(colorLabio, { rough: 0.5 }), sombra = arcilla('#8a3f42', { rough: 0.7 });
  const linea = (mat) => { const m = mesh(new THREE.BufferGeometry(), mat, null, g, { cast: false }); m.frustumCulled = false; m.trazar = (pts, r) => { m.geometry.dispose(); m.geometry = tubo(pts, t => r * (0.45 + 0.55 * Math.sin(t * Math.PI)), 40, 8); }; return m; };
  const arriba_ = linea(lm), abajo_ = linea(lm), medio = linea(sombra), hoy = [-1, 1].map(() => linea(sombra)), mentonL = linea(sombra);
  let prev = '';
  return { g, poner(P) {
    g.visible = true;
    const key = [P.ab, P.w, P.cv, P.tor, P.rd, P.ap, P.de, P.cl, P.le, P.pu, P.y, P.gr].map(v => v.toFixed(3)).join(); if (key === prev) return; prev = key;
    const w = P.w, ab = Math.max(0, P.ab), pot = lerp(lerp(0.8, 0.5, P.rd), 0.3, P.cl);
    const mid = u => y0 + P.y + P.cv * (u * u - 0.35) * 1.3 + P.tor * u, sh = u => Math.pow(Math.max(0, 1 - u * u), pot);
    const top = u => mid(u) + ab * 0.35 * sh(u), bot = u => mid(u) - ab * 0.65 * sh(u);
    const abierta = ab > 0.012, ancho = w * 0.97;
    hueco.visible = abierta; if (abierta) hueco.llenar(ancho, top, bot, 0.012);
    lengua.visible = abierta && P.le > 0.05 && P.cl < 0.5; if (lengua.visible) lengua.llenar(w * 0.68, u => bot(u * 0.68) + ab * P.le * 0.62 * Math.sqrt(Math.max(0, 1 - u * u)), u => bot(u * 0.68), 0.017);
    const fr = lerp(P.de, 0.5, P.cl);
    dA.visible = abierta && fr > 0.04; if (dA.visible) dA.llenar(w * 0.9, u => top(u * 0.9), u => top(u * 0.9) - ab * sh(u * 0.9) * fr, 0.022);
    dB.visible = abierta && P.cl > 0.5; if (dB.visible) dB.llenar(w * 0.86, u => bot(u * 0.86) + ab * sh(u * 0.86) * 0.5, u => bot(u * 0.86), 0.022);
    const pts = (f, d, k = 1) => [...Array(13)].map((_, i) => { const u = i / 6 - 1, x = u * w * k, y = f(u); return V(x, y, Z(x, y) + d); });
    const r = 0.025 * P.gr * (1 - 0.18 * P.ap);
    arriba_.trazar(pts(top, 0.022), r);
    abajo_.visible = abierta || P.pu > 0.05; if (abajo_.visible) abajo_.trazar(pts(u => bot(u) - P.pu * 0.02 * (1 - u * u), 0.022 + P.pu * 0.012), r * (1 + 0.55 * P.pu));
    medio.visible = abierta && P.cl > 0.5; if (medio.visible) medio.trazar(pts(u => (top(u) + bot(u)) / 2, 0.028, 0.85), 0.009);
    // labios apretados: hoyuelos en las comisuras y sombra del mentón
    hoy.forEach((m, i) => { const s = i ? 1 : -1, e = P.ap; m.visible = e > 0.35 && !abierta; if (!m.visible) return; const x = s * (w + 0.018), y = mid(s); m.trazar([V(x - s * 0.006, y + 0.028 * e, Z(x, y + 0.03) + 0.008), V(x + s * 0.008, y, Z(x, y) + 0.012), V(x - s * 0.006, y - 0.028 * e, Z(x, y - 0.03) + 0.008)], 0.01 * e); });
    mentonL.visible = !abierta && (P.ap > 0.7 || P.pu > 0.5); if (mentonL.visible) { const y = mid(0) - 0.085; mentonL.trazar([-1, 0, 1].map(u => V(u * w * 0.45, y - u * u * 0.022, Z(u * w * 0.45, y - u * u * 0.022) + 0.006)), 0.009); }
  } };
}

// devuelve poner(expresion | params, { mira }) del personaje (se crea una sola vez; llamarlo antes de parpadeo())
export function rostro(pj) {
  if (pj.rostro) return pj.rostro;
  const quien = pj.nombre, exp = pj.expresiones || porPersonaje[quien], c = pj.c, cabeza = c.children[0].isMesh && c.children[0].geometry.index ? c.children[0].geometry : null;
  const conMejillas = quien !== 'papa' && !pj.sinMejillas && cabeza;
  const Z = conMejillas ? superficie(cabeza) : (x, y) => 1.075 - x * x * 0.72 - (y + 0.58) * (y + 0.58) * 0.5;
  const b = boca(c, Z, pj.boca0 ?? boca0[quien], pj.labio || (quien === 'mama' ? '#8e2f30' : '#a9545a'));
  const orig = conMejillas ? cabeza.attributes.position.array.slice() : null; let mejPrev = 0;
  const mejillas = (k) => { if (!orig || k === mejPrev) return; mejPrev = k; const p = cabeza.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) { v.set(orig[i * 3], orig[i * 3 + 1], orig[i * 3 + 2]);
      if (v.z > 0.3 && v.y < 0) { const d = 0.05 * k * (gauss(v, [0.48, -0.36, 0.78], 0.19) + gauss(v, [-0.48, -0.36, 0.78], 0.19)); v.multiplyScalar(1 + d); v.y += d * 0.5; }
      p.setXYZ(i, v.x, v.y, v.z); }
    p.needsUpdate = true; cabeza.computeVertexNormals(); };
  let est = null;
  // párpado inferior propio, sin perder el parpadeo de lib/episodio.js
  const ojos = pj.ojos.map(o => { const [, , inf] = o.g.children.filter(h => h.isGroup), real = o.abrir;
    o.abrir = k => { real(k); if (est && inf) { const r = est.sup > 0.01 ? clamp(k / est.sup) : 0; inf.rotation.x -= est.inf * 0.42 * r; } }; return o; });
  const cejasPulga = quien === 'pulga' ? pj.cejas : null;
  const limpiar = () => { est = null; b.g.visible = false; mejillas(0); if (cejasPulga) cejasPulga.forEach(m => { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); }); if (quien === 'mama') c.rotation.z = 0; };
  const vieja = pj.cara; pj.cara = (...a) => { limpiar(); vieja(...a); };
  const aplicar = (P, mira = [0, 0]) => {
    est = P; pj.actual = { P, mira };
    for (const m of Object.values(pj.bocas)) m.visible = false;
    if (pj.felices) pj.felices.forEach(m => m.visible = P.feliz > 0.5);
    ojos.forEach(o => { o.abrir(P.sup); o.mirar(mira[0] + P.mx, mira[1] + P.my); });
    if (cejasPulga) cejasPulga.forEach((m, i) => { // gira cada ceja sobre su propio centro
      const s = i ? 1 : -1, a = (i ? P.ciD : P.ciI) * -s, sube = i ? P.csD : P.csI, cx = s * 0.36, cy = 0.36;
      m.rotation.set(0, 0, a); m.position.set(cx - (cx * Math.cos(a) - cy * Math.sin(a)), cy - (cx * Math.sin(a) + cy * Math.cos(a)) + sube, 0.012 * Math.abs(a)); });
    else if (pj.cejas) pj.cejas([P.csI, P.csD], [-P.ciI, -P.ciD]);
    if (quien === 'mama') c.rotation.z = P.rz;
    b.poner(P); mejillas(P.mej);
  };
  const poner = (x, { mira } = {}) => aplicar(typeof x === 'string' ? exp[x] : x, mira);
  poner.aplicar = aplicar; poner.exp = exp;
  return pj.rostro = poner;
}

// transición suave entre expresiones; cejas y ojos llegan 1-2 cuadros antes que la boca
const DE_OJOS = ['sup', 'inf', 'feliz', 'csI', 'csD', 'ciI', 'ciD', 'mx', 'my', 'rz'];
export function caraEn(pj, t, claves, { mira = [0, 0], dur = 0.21 } = {}) {
  const r = rostro(pj); let P = { ...r.exp[claves[0][1]] }, m = claves[0][2]?.mira || mira;
  for (let i = 1; i < claves.length; i++) {
    const [ti, nom, o = {}] = claves[i], d = o.dur || dur, uo = suave(ti - 0.065, ti - 0.065 + d, t), ub = suave(ti, ti + d, t), Q = r.exp[nom];
    for (const k in P) P[k] = lerp(P[k], Q[k], DE_OJOS.includes(k) ? uo : ub);
    if (o.mira) m = [lerp(m[0], o.mira[0], uo), lerp(m[1], o.mira[1], uo)];
  }
  if (P.ja > 0.01) P.ab = Math.max(0.01, P.ab + P.ja * 0.11 * (Math.abs(Math.sin(t * 12.5)) - 0.6));
  r.aplicar(P, m);
}

// ---------- labios ----------
const VOC = { a: [1, 1, 0], e: [0.68, 1.16, 0], i: [0.42, 1.24, 0], o: [0.82, 0.68, 1], u: [0.5, 0.56, 1] };
function silabas(palabra) {
  const w = palabra.toLowerCase().normalize('NFD').replace(/[^a-zñ]/g, '').replace(/([qg])u([ei])/g, '$1$2').replace(/^y$/, 'i');
  return [...w.matchAll(/([^aeiou]*)([aeiou]+)/g)].map(([, cons, v]) => ({ v: ['a', 'o', 'e', 'i', 'u'].find(x => v.includes(x)), cierra: /[mbpv]/.test(cons) }));
}
const guardado = new WeakMap();
function puntos(T, linea, desde, hasta) {
  let porLinea = guardado.get(T); if (!porLinea) guardado.set(T, porLinea = {});
  const key = `${linea}:${desde}:${hasta}`; if (porLinea[key]) return porLinea[key];
  const frases = [];
  for (const [txt, t0, t1] of T.lineas[linea].slice(desde, hasta + 1)) {
    let f = frases.at(-1); if (!f || t0 - f.fin > 0.15) frases.push(f = { ini: t0, fin: t1, picos: [] }); f.fin = t1;
    const S = silabas(txt); S.forEach((s, i) => {
      const p = { t: t0 + (t1 - t0) * (i + 0.45) / S.length, v: VOC[s.v], cierra: s.cierra }, u = f.picos.at(-1);
      if (u && p.t - u.t < 0.17) { u.cierra ||= p.cierra; if (p.v[0] > u.v[0]) u.v = p.v; } else f.picos.push(p); });   // nunca castañetea
  }
  return porLinea[key] = frases.map(f => {
    const L = [[f.ini - 0.07, 0, 1, 0]];
    f.picos.forEach((p, i) => { const a = f.picos[i - 1];
      if (a) L.push([(a.t + p.t) / 2, p.cierra ? 0 : 0.28 * Math.min(a.v[0], p.v[0]), (a.v[1] + p.v[1]) / 2, (a.v[2] + p.v[2]) / 2]);
      else if (p.cierra) L.push([(f.ini - 0.07 + p.t) / 2, 0, p.v[1], p.v[2]]);
      L.push([p.t, p.v[0], p.v[1], p.v[2]]); });
    L.push([f.fin + 0.09, 0, 1, 0]); return { ini: f.ini - 0.1, fin: f.fin + 0.12, L };
  });
}
// mueve los labios sobre la expresión ya puesta. fuerza < 0.5 = habla sin mover la cara (conserva dientes y sonrisa)
export function hablar(pj, t, T, linea, desde, hasta, { fuerza = 1 } = {}) {
  const f = puntos(T, linea, desde, hasta).find(f => t > f.ini && t < f.fin); if (!f) return;
  const peso = suave(f.ini, f.ini + 0.08, t) * (1 - suave(f.fin - 0.08, f.fin, t));
  let i = 0; while (i + 2 < f.L.length && t >= f.L[i + 1][0]) i++;
  const [a, b] = [f.L[i], f.L[i + 1]], e = suave(a[0], b[0], t), ap = lerp(a[1], b[1], e), an = lerp(a[2], b[2], e), rd = lerp(a[3], b[3], e);
  const { P: Q, mira } = pj.actual, P = { ...Q };
  if (fuerza < 0.5) P.ab = Math.max(0, P.ab + (ap - 0.45) * 0.25 * fuerza * peso);
  else {
    P.ab = lerp(P.ab, ap * 0.145 * fuerza, peso); P.w = lerp(P.w, Math.max(P.w, 0.14) * an * (1 + 0.1 * (fuerza - 1)), peso);
    P.rd = lerp(P.rd, rd, peso); P.le = lerp(P.le, 0.4, peso); P.de = lerp(P.de, 0.2, peso); if (P.cv < 0) P.cv = lerp(P.cv, P.cv * 0.5, peso);
    for (const k of ['cl', 'ap', 'pu']) P[k] *= 1 - peso;
  }
  rostro(pj).aplicar(P, mira);
  pj.actual = { P: Q, mira };
}
