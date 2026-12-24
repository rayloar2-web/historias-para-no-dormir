// 122 "El regalo de más": caja viva, correa roja, etiqueta que cambia de nombre y foto familiar.
// Todo determinista: los controles se llaman en cada cuadro.
import { THREE, V, mesh, grupo, caja, esfera, tubo, azar, clamp, lerp, suave } from './base.js';
import { madera, textura, metal, fieltro } from './materiales.js';

const NEGRO = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, side: THREE.DoubleSide });

// papel de regalo rojo con estrellitas doradas
function papelRegalo() {
  const t = textura(512, 512, (c) => { const R = azar(41); c.fillStyle = '#a3141c'; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; c.fillStyle = '#d9a94a';
      c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 4 : 10; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.fill(); c.fillStyle = 'rgba(255,230,200,.5)'; c.fillRect(cx + 28, cy + 26, 4, 4); }
    for (let i = 0; i < 60; i++) { c.strokeStyle = R() < .5 ? 'rgba(40,0,0,.22)' : 'rgba(255,170,150,.14)'; c.lineWidth = 1 + R() * 2; let x = R() * 512, y = R() * 512; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 3; k++) { x += R() * 70 - 35; y += R() * 70 - 35; c.lineTo(x, y); } c.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 0.8, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 });
}

// diente de papel rasgado: base en y=0, punta hacia +y
export function diente(w, h, R) {
  const s = new THREE.Shape(), sesgo = (R() - 0.5) * w * 0.9;
  s.moveTo(-w / 2, -0.03); s.lineTo(-w * 0.33 + (R() - .5) * w * .2 + sesgo * .3, h * 0.36); s.lineTo(-w * 0.2 + sesgo * .5, h * 0.44); s.lineTo(sesgo, h);
  s.lineTo(w * 0.12 + sesgo * .6, h * 0.62); s.lineTo(w * 0.27 + sesgo * .4, h * 0.55); s.lineTo(w * 0.3, h * 0.24); s.lineTo(w / 2, -0.03); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
}

// oro y lazos del moño de la caja: los reutiliza el moño del rodete de la impostora
export const oroMono = () => new THREE.MeshPhysicalMaterial({ color: 0xd9a22c, metalness: 0.55, roughness: 0.34, clearcoat: 0.4, emissive: 0x2a1c02, side: THREE.DoubleSide });
export function lazosMono(nudo, oro) {
  for (const k of [-1, 1]) {
    mesh(tubo([V(0, 0, 0), V(k * 0.28, 0.42, 0.02), V(k * 0.68, 0.38, 0), V(k * 0.62, 0.06, 0.02), V(k * 0.08, 0.02, 0)], 0.16, 60, 14, 0.28), oro, null, nudo, { r: [0.25, 0, 0] });
    mesh(tubo([V(0, 0.02, 0), V(k * 0.18, 0.27, -0.25), V(k * 0.4, 0.2, -0.48), V(k * 0.22, 0.01, -0.22), V(0, 0, 0)], 0.1, 40, 10, 0.3), oro, null, nudo);
  }
  mesh(esfera(0.17, 24, 16), oro, [0, 0.08, 0], nudo, { s: [1, 0.85, 1] });
}

/** Regalo-criatura. Alto total ≈2.75 (Pulga 2.9), ancho 1.95, mira a +z, origen en el piso.
 *  abrir(0..1) · ojos(0..1) · dientes(0..1) · respirar(t) · crecer(0..1) · nudo (Object3D del moño, sigue a la tapa) */
export function cajaViva() {
  const W = 1.9, D = 1.6, H = 1.7, R = azar(122);
  const g = new THREE.Group(), cuerpo = grupo(null, g), pr = papelRegalo();
  const oro = oroMono();
  // cuerpo hueco: cuatro paredes + forro negro
  for (const s of [-1, 1]) { mesh(caja(W, H, 0.09, 0.035, 0.7), pr, [0, H / 2, s * (D / 2 - 0.045)], cuerpo); mesh(caja(0.09, H, D - 0.16, 0.035, 0.7), pr, [s * (W / 2 - 0.045), H / 2, 0], cuerpo); }
  const piso = new THREE.PlaneGeometry(W - 0.18, D - 0.18);
  mesh(piso, NEGRO, [0, H - 0.04, 0], cuerpo, { r: [-Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) { mesh(caja(0.2, H + 0.02, 0.03, 0.01), oro, [0, H / 2, s * (D / 2 + 0.008)], cuerpo); mesh(caja(0.03, H + 0.02, 0.2, 0.01), oro, [s * (W / 2 + 0.008), H / 2, 0], cuerpo); }

  // tapa: bisagra atrás arriba
  const tapa = grupo([0, H, -D / 2 - 0.04], cuerpo), zc = D / 2 + 0.04, Lf = D + 0.08;
  mesh(caja(W + 0.16, 0.36, D + 0.16, 0.06, 0.7), pr, [0, 0.07, zc], tapa);
  mesh(new THREE.PlaneGeometry(W + 0.04, D + 0.04), NEGRO, [0, -0.13, zc], tapa, { r: [Math.PI / 2, 0, 0], cast: false });
  // cinta solo por fuera (arriba y cantos): nada corre por debajo, así no asoman rayas dentro de la boca
  mesh(caja(0.2, 0.03, D + 0.19, 0.01), oro, [0, 0.245, zc], tapa); mesh(caja(W + 0.19, 0.03, 0.2, 0.01), oro, [0, 0.243, zc], tapa);
  for (const k of [-1, 1]) { mesh(caja(0.2, 0.37, 0.025, 0.008), oro, [0, 0.074, zc + k * (D / 2 + 0.083)], tapa); mesh(caja(0.025, 0.37, 0.2, 0.008), oro, [k * (W / 2 + 0.083), 0.072, zc], tapa); }
  // moño
  const nudo = grupo([0, 0.3, zc], tapa);
  lazosMono(nudo, oro);
  for (const k of [-1, 1]) {
    mesh(tubo([V(0, 0.04, 0.04), V(k * 0.3, 0.04, 0.45), V(k * 0.46, -0.02, D / 2 + 0.06), V(k * 0.54, -0.34, D / 2 + 0.12)], 0.12, 36, 10, 0.18), oro, null, nudo);
  }

  // paredes negras de la boca (cuñas laterales que siguen a la tapa)
  const cunas = [-1, 1].map(s => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); const m = mesh(geo, NEGRO, null, cuerpo, { cast: false }); m.frustumCulled = false; return { s, geo }; });

  // dientes
  const papelD = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.8, emissive: 0x57503f, side: THREE.DoubleSide });
  const borde = new THREE.MeshStandardMaterial({ color: 0x9c1018, roughness: 0.6, side: THREE.DoubleSide });
  const piezas = [];
  const poner = (padre, pos, ry, rx, w, h) => { const d = grupo(pos, padre, [0, ry, 0]), i = grupo(null, d, [rx, 0, (R() - 0.5) * 0.22]); mesh(diente(w, h, R), papelD, null, i, { cast: false }); mesh(diente(w * 1.12, h * 0.2, R), borde, [0, 0, -0.016], i, { cast: false }); piezas.push(d); };
  const fila = (padre, y, z, ry, dir, alto, largoFila, n, ejeX, rx) => { let u = -largoFila / 2; const ws = [...Array(n)].map(() => 0.6 + R() * 0.8), tot = ws.reduce((a, b) => a + b);
    ws.forEach((w0, i) => { const w = w0 / tot * largoFila, c = u + w / 2; u += w; const h = alto * (i % 2 ? 0.45 + R() * 0.3 : 0.75 + R() * 0.45); poner(padre, ejeX ? [c, y, z] : [z, y, c + (padre === tapa ? zc : 0)], ry, rx, w * 1.02, h * dir); }); };
  fila(cuerpo, H - 0.02, D / 2 - 0.05, 0, 1, 0.34, W - 0.14, 11, true, -0.18);
  for (const s of [-1, 1]) fila(cuerpo, H - 0.02, s * (W / 2 - 0.05), Math.PI / 2, 1, 0.28, D - 0.2, 7, false, 0);
  fila(tapa, -0.11, Lf - 0.02, 0, -1, 0.5, W - 0.1, 11, true, 0.12);
  for (const s of [-1, 1]) fila(tapa, -0.11, s * (W / 2), Math.PI / 2, -1, 0.3, D - 0.2, 7, false, 0);

  // ojos
  const blanco = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.2, 3), fog: false });
  const pares = [-1, 1].map(s => { const o = grupo([s * 0.27, H + 0.4, 0.05], cuerpo, [0, 0, s * 0.14]); mesh(esfera(0.085, 24, 16), blanco, null, o, { s: [1.15, 0.8, 0.45], cast: false }); mesh(esfera(0.024, 10, 8), NEGRO, [-s * 0.015, -0.008, 0.042], o, { s: [1, 1.25, 0.4], cast: false }); return o; });

  let ap = 0, ko = null, kd = null, sube = 0, hueco = null;
  const aplicar = () => {
    const a = ap * 1.15, abierta = ap > 0.015;
    tapa.rotation.x = -a;
    const zf = -D / 2 - 0.04 + Math.cos(a) * Lf, yf = H - 0.1 + Math.sin(a) * Lf;
    for (const { s, geo } of cunas) { const x = s * (W / 2 - 0.02), p = geo.attributes.position; p.setXYZ(0, x, H - 0.05, -D / 2); p.setXYZ(1, x, H - 0.05, D / 2 - 0.03); p.setXYZ(2, x, yf, zf); p.needsUpdate = true; geo.computeBoundingSphere(); }
    const d = (kd ?? 1) * Math.min(1, Math.sin(a) * Lf / 1.45);
    for (const q of piezas) { q.visible = abierta && d > 0.01 && !(hueco && q.parent === cuerpo && q.position.z > D / 2 - 0.1 && Math.abs(q.position.x - hueco[0]) < hueco[1]); q.scale.set(1, Math.max(d, 0.01), 1); }
    const o = (ko ?? 1) * (abierta ? 1 : 0), alto = Math.min(0.52, Math.tan(a) * (0.05 + D / 2) * 0.5);
    for (const q of pares) { q.visible = o > 0.01; q.position.y = H + Math.max(0.07, alto) + sube; q.scale.set(1, Math.max(0.05, o) * (0.45 + 0.55 * suave(0.05, 0.6, ap)), 1); }
  };
  const abrir = (k) => { ap = clamp(k); aplicar(); };
  const ojos = (k) => { ko = clamp(k, 0, 1.4); aplicar(); };
  const dientes = (k) => { kd = clamp(k, 0, 1.4); aplicar(); };
  const respirar = (t) => { const s = Math.sin(t * 2.1); cuerpo.scale.set(1 + 0.012 * s, 1 - 0.01 * s, 1 + 0.012 * s); };
  const crecer = (k) => g.scale.setScalar(1 + 0.35 * k);
  const paso = (x, medio) => { hueco = x == null ? null : [x, medio]; aplicar(); };   // sin dientes de abajo adelante en x±medio
  const subirOjos = (dy) => { sube = dy; aplicar(); };
  // apertura mínima (0..1) para que la tapa se apoye sobre obj sin atravesarlo
  const apoyar = (obj) => {
    g.updateMatrixWorld(true); obj.updateMatrixWorld(true);
    const inv = cuerpo.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), Lf = D + 0.08; let a = 0;
    obj.traverseVisible(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; M.multiplyMatrices(inv, m.matrixWorld);
      for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(M); if (Math.abs(v.x) > W / 2 + 0.08) continue;
        const dy = v.y - H, dz = v.z + D / 2 + 0.04, r = Math.hypot(dy, dz); if (dz > 0 && r > 0.35 && r < Lf + 0.1) a = Math.max(a, Math.atan2(dy, dz) + Math.asin(0.13 / r)); } });
    return clamp(a / 1.15);
  };
  abrir(0);
  return { g, tapa, nudo, abrir, ojos, dientes, respirar, crecer, apoyar, subirOjos, paso };
}

/** Correa roja de perro. poner(a,b,{tension 0..1, piso}) en coords del padre; a = mano (con lazo), b = dentro de la caja.
 *  cortar(k 0..1): se parte cerca de b; el lado a cae hacia a, el resto se traga hacia b. */
export function correa() {
  const g = new THREE.Group(), rojo = fieltro('#c4241c', { rep: 1 }); rojo.emissive = new THREE.Color(0x2a0503);
  const hilo = new THREE.MeshStandardMaterial({ color: 0xe8b8a0, roughness: 0.8 });
  const mA = mesh(new THREE.BufferGeometry(), rojo, null, g), mB = mesh(new THREE.BufferGeometry(), rojo, null, g);
  const cA = mesh(new THREE.BufferGeometry(), hilo, null, g, { cast: false }), cB = mesh(new THREE.BufferGeometry(), hilo, null, g, { cast: false });
  const lazo = mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 32), rojo, null, g);
  const hebras = [0, 1].map(() => { const h = grupo(null, g); for (let i = -2; i <= 2; i++) mesh(tubo([V(0, 0, 0), V(i * 0.03, 0.08, 0), V(i * 0.065, 0.15 + (i % 2) * 0.03, 0)], 0.01, 6, 5), rojo, null, h); return h; });
  let A = V(0, 1, 0), B = V(1, 1, 0), ten = 0.7, suelo = 0.04, k = 0, clave = '';
  const curva = (a, b, caida, n = 16) => [...Array(n)].map((_, i) => { const u = i / (n - 1), p = a.clone().lerp(b, u); p.y = Math.max(suelo, p.y - caida * 4 * u * (1 - u)); return p; });
  const malla = (m, c, pts) => { m.geometry.dispose(); c.geometry.dispose(); m.geometry = tubo(pts, 0.075, 48, 10, 0.4); c.geometry = tubo(pts.map(p => p.clone().add(V(0, 0.02, 0.028))), 0.009, 48, 5); };
  const armar = () => {
    const nueva = [A.x, A.y, A.z, B.x, B.y, B.z, ten, k, suelo].map(v => v.toFixed(3)).join(); if (nueva === clave) return; clave = nueva;
    const L = A.distanceTo(B), caida = (1 - ten) * L * 0.35;
    lazo.position.copy(A);
    mB.visible = cB.visible = true;
    if (k <= 0) {
      const p = curva(A, B, caida, 24); malla(mA, cA, p); mB.visible = cB.visible = false; hebras.forEach(h => h.visible = false); return;
    }
    const todo = curva(A, B, caida, 41), corte = todo[24];
    const e = 1 - (1 - clamp(k)) ** 3;
    // lado de la mano: la punta se desploma al piso
    const finA = corte.clone().lerp(V(lerp(A.x, corte.x, 0.75), suelo, A.z + (corte.z - A.z) * 0.75 + 0.35), e);
    const pa = curva(A, finA, caida * 0.3); pa.forEach((p, i) => { p.x += Math.sin(i / 15 * Math.PI * 2) * 0.16 * Math.sin(e * Math.PI) ; });
    malla(mA, cA, pa);
    // lado de la caja: se lo traga
    const iniB = corte.clone().lerp(B, e); const queda = iniB.distanceTo(B) > 0.08;
    mB.visible = cB.visible = queda; if (queda) malla(mB, cB, curva(iniB, B, 0));
    for (const [h, fin, otro, v] of [[hebras[0], finA, pa[12], true], [hebras[1], iniB, B, queda]]) { h.visible = v; h.position.copy(fin); h.quaternion.setFromUnitVectors(V(0, 1, 0), fin.clone().sub(otro).normalize()); }
  };
  const poner = (a, b, { tension = 0.7, piso = 0.04 } = {}) => { A = Array.isArray(a) ? V(...a) : a.clone(); B = Array.isArray(b) ? V(...b) : b.clone(); ten = clamp(tension); suelo = piso; armar(); };
  const cortar = (v) => { k = clamp(v); armar(); };
  armar();
  return { g, poner, cortar };
}

// ---------- letras a mano (caja 1 x 1.4, y hacia abajo) ----------
const O = [...Array(17)].map((_, i) => { const a = -Math.PI / 2 - i / 16 * Math.PI * 2; return [0.5 + 0.5 * Math.cos(a), 0.7 + 0.7 * Math.sin(a)]; });
const tallo = [[0, 1.4], [0, 0]], panza = [[0, 0], [0.65, 0], [0.95, 0.15], [1, 0.4], [0.9, 0.62], [0.6, 0.76], [0, 0.76]];
const C = [[1, 0.22], [0.75, 0.02], [0.4, 0], [0.1, 0.28], [0, 0.7], [0.1, 1.12], [0.4, 1.4], [0.75, 1.38], [1, 1.18]];
const Aa = [[[0, 1.4], [0.5, 0], [1, 1.4]], [[0.2, 0.92], [0.8, 0.92]]];
const LETRAS = {
  P: [tallo, panza], A: Aa, Á: [...Aa, [[0.5, -0.12], [0.86, -0.38]]], R: [tallo, panza, [[0.35, 0.76], [1, 1.4]]], C: [C], O: [O],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1.4]]], M: [[[0, 1.4], [0.07, 0], [0.5, 0.82], [0.93, 0], [1, 1.4]]], I: [[[0.5, 0], [0.5, 1.4]]],
  U: [[[0, 0], [0, 0.95], [0.18, 1.3], [0.5, 1.42], [0.82, 1.3], [1, 0.95], [1, 0]]], L: [[[0.05, 0], [0.05, 1.4], [0.95, 1.4]]],
  G: [[...C.slice(0, 8), [1, 1.15], [1, 0.78], [0.55, 0.78]]],
};
function remuestrear(pts, n = 28) {
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = d[d.length - 1];
  return [...Array(n)].map((_, i) => { const s = i / (n - 1) * L; let j = 1; while (j < pts.length - 1 && d[j] < s) j++; const u = (s - d[j - 1]) / (d[j] - d[j - 1] || 1); return [lerp(pts[j - 1][0], pts[j][0], u), lerp(pts[j - 1][1], pts[j][1], u)]; });
}
// trazos del nombre, en px del cartón (1024 x 704)
function componer(nombre) {
  const n = nombre.length, paso = Math.min(230, 900 / n), w = paso * 0.7, h = Math.min(330, w * 2.1), x0 = 512 - (paso * (n - 1) + w) / 2;
  return [...nombre].map((l, i) => (LETRAS[l] || LETRAS.O).map(t => remuestrear(t).map(([x, y]) => [x0 + i * paso + x * w, 290 + y / 1.4 * h])));
}

/** Etiqueta de cartón 1.9 x 1.3; origen en el punto donde cuelga (arriba del cordón), mira a +z.
 *  nombre(n) · morph(de, a, k 0..1) · balanceo(rad). Nombres: COCO, TOMI, PAPÁ, PULGA. */
export function etiqueta(inicial = 'COCO') {
  const g = new THREE.Group(), pivote = grupo(null, g), W = 1.9, H = 1.3, caida = 0.3;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 704; const c = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const forma = (kx, ky) => [[-0.36, 0.5], [0.36, 0.5], [0.5, 0.3], [0.5, -0.5], [-0.5, -0.5], [-0.5, 0.3]].map(([x, y]) => [x * kx, y * ky]);
  let clave = '';
  const dibujar = (de, a, k) => {
    const nueva = de + a + k.toFixed(3); if (nueva === clave) return; clave = nueva;
    const R = azar(9); c.fillStyle = '#d9b77e'; c.fillRect(0, 0, 1024, 704);
    for (let i = 0; i < 2600; i++) { c.fillStyle = R() < .5 ? `rgba(90,55,20,${R() * .2})` : `rgba(255,240,205,${R() * .25})`; c.fillRect(R() * 1024, R() * 704, 2 + R() * 9, 1 + R() * 3); }
    c.strokeStyle = 'rgba(95,55,20,.5)'; c.lineWidth = 9; c.setLineDash([26, 18]); c.beginPath(); for (const [x, y] of forma(964, 644)) c.lineTo(512 + x, 352 - y); c.closePath(); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#3a2510'; c.beginPath(); c.arc(512, 72, 30, 0, 7); c.fill(); c.strokeStyle = '#b08d4f'; c.lineWidth = 12; c.stroke();
    const trazo = (pts, gr, j) => { const r = azar(100 + j); for (let pasada = 0; pasada < 2; pasada++) { c.strokeStyle = pasada ? 'rgba(12,6,4,.85)' : '#120a06'; c.lineWidth = pasada ? gr * 0.45 : gr; c.lineCap = c.lineJoin = 'round'; const ox = (r() - .5) * gr * .7, oy = (r() - .5) * gr * .7, f = r() * 6; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + ox + Math.sin(i * 0.45 + f) * 3, y + oy + Math.cos(i * 0.37 + f) * 3)); c.stroke(); } };
    // PARA:
    [...'PARA'].forEach((l, i) => LETRAS[l].forEach((t, j) => trazo(t.map(([x, y]) => [130 + i * 100 + x * 62, 125 + y * 72]), 22, i * 5 + j)));
    for (const y of [152, 205]) trazo([[540, y], [542, y + 3]], 30, y);
    const A = componer(de), B = componer(a), e = k * k * (3 - 2 * k), apreta = 1 - 0.18 * Math.sin(Math.PI * e), gr = 46;
    B.forEach((letra, i) => { const src = A[Math.min(A.length - 1, Math.floor(i * A.length / B.length + 0.001))]; const nt = Math.max(letra.length, src.length);
      for (let j = 0; j < nt; j++) { const p = src[Math.min(j, src.length - 1)], q = letra[Math.min(j, letra.length - 1)]; trazo(p.map(([x, y], m) => [512 + (lerp(x, q[m][0], e) - 512) * apreta, lerp(y, q[m][1], e) + Math.sin(Math.PI * e) * Math.sin(m * 0.5 + i * 2) * 8]), gr, 40 + i * 4 + j); } });
    tx.needsUpdate = true;
  };
  const sh = new THREE.Shape(); forma(W, H).forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y));
  const carton = new THREE.MeshStandardMaterial({ color: 0x8a6a3c, roughness: 0.95 });
  const hoja = grupo([0, -caida - H / 2 + 0.13, 0], pivote);
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), carton, [0, 0, -0.05], hoja);
  const gf = new THREE.ShapeGeometry(sh), p = gf.attributes.position, uv = gf.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
  mesh(gf, new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0x333333, roughness: 0.85 }), [0, 0, 0.022], hoja, { cast: false });
  const cordon = new THREE.MeshStandardMaterial({ color: 0x6b4a26, roughness: 0.9 }), yo = -caida - H / 2 + 0.13 + H / 2 - H * 72 / 704;
  for (const s of [-1, 1]) mesh(tubo([V(0, 0, 0), V(s * 0.09, -0.16, 0.03), V(s * 0.012, yo, 0.04)], 0.018, 20, 8), cordon, null, pivote);
  const morph = (de, a, k) => dibujar(de, a, clamp(k));
  const nombre = (n) => dibujar(n, n, 0);
  const balanceo = (r) => { pivote.rotation.z = r; };
  nombre(inicial);
  return { g, nombre, morph, balanceo };
}

// ---------- foto familiar ----------
function dibujarFoto(c, est) {
  const R = azar(5);
  const bg = c.createLinearGradient(0, 0, 0, 704); bg.addColorStop(0, '#2c5868'); bg.addColorStop(1, '#173440'); c.fillStyle = bg; c.fillRect(0, 0, 1024, 704);
  const luz = c.createRadialGradient(512, 280, 40, 512, 300, 560); luz.addColorStop(0, 'rgba(255,225,170,.4)'); luz.addColorStop(1, 'rgba(255,225,170,0)'); c.fillStyle = luz; if (Object.values(est).some(s => s > 0.12)) c.fillRect(0, 0, 1024, 704); // vacía: sin brillo central
  c.fillStyle = '#5a3522'; c.fillRect(0, 630, 1024, 74); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 630, 1024, 8);
  for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,240,220'},${R() * .07})`; c.fillRect(R() * 1024, R() * 704, 3 + R() * 6, 2 + R() * 4); }
  const tinta = '#1c100c';
  const elipse = (x, y, rx, ry, col, borde = true, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fillStyle = col; c.fill(); if (borde) { c.lineWidth = 6; c.strokeStyle = tinta; c.stroke(); } };
  const forma = (pts, col) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = tinta; c.lineJoin = 'round'; c.stroke(); };
  const linea = (pts, col, w) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  // ojos, cachetes y boca de muñeco
  const cara = (y, r, piel) => { for (const s of [-1, 1]) { elipse(s * r * 0.38, y, r * 0.13, r * 0.17, tinta, false); elipse(s * r * 0.38 + r * 0.04, y - r * 0.06, r * 0.04, r * 0.04, '#fff', false); elipse(s * r * 0.58, y + r * 0.28, r * 0.17, r * 0.11, 'rgba(210,80,70,.4)', false); }
    c.beginPath(); c.arc(0, y + r * 0.2, r * 0.3, 0.35, Math.PI - 0.35); c.strokeStyle = '#7a2a24'; c.lineWidth = 6; c.stroke(); };
  const persona = ({ h, r, ancho, ropa, pant, piel, pelo, atras, delante, extra, rayas }) => {
    const top = -h, cy = top + r, hombro = cy + r * 0.9, cad = -h * 0.24;
    atras && atras(cy, r);
    for (const s of [-1, 1]) { forma([[s * 6, cad - 10], [s * ancho * 0.72, cad - 10], [s * ancho * 0.62, -14], [s * 12, -14]], pant); elipse(s * ancho * 0.4, -12, ancho * 0.34, 17, '#5b3626'); }
    const cuerpo = [[-ancho * 0.62, hombro], [ancho * 0.62, hombro], [ancho * 0.86, cad], [-ancho * 0.86, cad]];
    forma(cuerpo, ropa);
    if (rayas) { c.save(); c.beginPath(); cuerpo.forEach(([x, y]) => c.lineTo(x, y)); c.clip(); for (let x = -ancho; x < ancho; x += 26) linea([[x, hombro], [x + 4, cad]], rayas, 10); c.restore(); }
    for (const s of [-1, 1]) { linea([[s * ancho * 0.6, hombro + 16], [s * ancho * 0.95, cad - 12]], tinta, ancho * 0.34 + 10); linea([[s * ancho * 0.6, hombro + 16], [s * ancho * 0.95, cad - 12]], ropa, ancho * 0.34); elipse(s * ancho * 0.97, cad + 6, ancho * 0.17, ancho * 0.17, piel); }
    extra && extra(hombro, ancho);
    elipse(0, cy, r, r * 1.02, piel); cara(cy + r * 0.05, r, piel); delante && delante(cy, r, piel);
  };
  const casco = (cy, r, col, flequillo) => forma([[-r * 1.04, cy - r * 0.05], [-r * 0.92, cy - r * 0.68], [-r * 0.42, cy - r * 1.1], [r * 0.3, cy - r * 1.13], [r * 0.86, cy - r * 0.74], [r * 1.04, cy - r * 0.05], [r * 0.76, cy - r * flequillo], [r * 0.3, cy - r * (flequillo + 0.14)], [-r * 0.12, cy - r * flequillo], [-r * 0.74, cy - r * (flequillo + 0.12)]], col);
  const FIG = {
    mama: [112, () => persona({ h: 500, r: 76, ancho: 80, ropa: '#d29b22', pant: '#44506a', piel: '#e8b595',
      atras: (cy, r) => forma([[-r * 1.05, cy - r * 0.4], [-r * 0.6, cy - r * 1.12], [r * 0.6, cy - r * 1.12], [r * 1.05, cy - r * 0.4], [r * 1.3, cy + r * 1.4], [r * 0.55, cy + r * 1.55], [-r * 0.55, cy + r * 1.55], [-r * 1.3, cy + r * 1.4]], '#6e3a1c'),
      delante: (cy, r) => casco(cy, r, '#6e3a1c', 0.42) })],
    tomi: [312, () => persona({ h: 350, r: 68, ancho: 60, ropa: '#3862b0', pant: '#3862b0', piel: '#edbb9c', rayas: '#c9daf2',
      delante: (cy, r) => { casco(cy, r, '#33200f', 0.38); linea([[0, cy - r * 1.05], [r * 0.28, cy - r * 1.4]], '#33200f', 17); } })],
    papa: [512, () => persona({ h: 565, r: 78, ancho: 88, ropa: '#2f6b3c', pant: '#4a3a2c', piel: '#dca184',
      delante: (cy, r) => { casco(cy, r, '#241610', 0.55); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.38, cy + r * 0.05, r * 0.28, 0, 7); c.strokeStyle = tinta; c.lineWidth = 8; c.stroke(); } linea([[-r * 0.11, cy + r * 0.02], [r * 0.11, cy + r * 0.02]], tinta, 8);
        forma([[0, cy + r * 0.34], [r * 0.3, cy + r * 0.3], [r * 0.6, cy + r * 0.55], [r * 0.2, cy + r * 0.56], [0, cy + r * 0.48], [-r * 0.2, cy + r * 0.56], [-r * 0.6, cy + r * 0.55], [-r * 0.3, cy + r * 0.3]], '#241610'); } })],
    pulga: [710, () => persona({ h: 305, r: 70, ancho: 57, ropa: '#7fc4ac', pant: '#7fc4ac', piel: '#edbb9c',
      atras: (cy, r) => elipse(0, cy + r * 0.12, r * 1.2, r * 1.12, '#3b1b10'), delante: (cy, r) => casco(cy, r, '#3b1b10', 0.4),
      extra: (hb) => { elipse(20, hb + 44, 19, 19, '#d8222a'); elipse(15, hb + 39, 5, 5, '#ffb0a0', false); } })],
    coco: [902, () => { const piel = '#c98a45', osc = '#8a5426';
      linea([[52, -70], [96, -112], [90, -150]], tinta, 34); linea([[52, -70], [96, -112], [90, -150]], piel, 22);
      elipse(0, -80, 70, 78, piel); for (const s of [-1, 1]) { forma([[s * 14, -88], [s * 50, -88], [s * 48, -10], [s * 16, -10]], piel); elipse(s * 33, -14, 27, 17, '#e2b47c'); }
      linea([[-54, -138], [54, -138]], '#d8222a', 24); elipse(0, -118, 13, 13, '#e8c250');
      elipse(0, -200, 70, 66, piel); for (const s of [-1, 1]) elipse(s * 68, -208, 27, 56, osc, true, -s * 0.45);
      elipse(0, -176, 40, 30, '#efd0a0'); elipse(0, -188, 16, 12, tinta, false); for (const s of [-1, 1]) { elipse(s * 27, -218, 10, 12, tinta, false); elipse(s * 27 + 3, -222, 3, 3, '#fff', false); }
      linea([[0, -178], [0, -166]], tinta, 5); elipse(0, -153, 14, 13, '#d86a70'); }],
  };
  for (const [nom, [x, pinta]] of Object.entries(FIG)) {
    const s = est[nom] ?? 1; if (s <= 0.12) continue;
    c.save(); c.globalAlpha = Math.min(1, (s - 0.12) * 2.2); c.translate(x, 640);
    // compresión hacia el centro de la figura
    const mitad = nom === 'coco' ? 130 : nom === 'mama' || nom === 'papa' ? 270 : 170;
    c.translate(0, -mitad); c.scale(Math.pow(s, 1.5), lerp(0.35, 1, s)); c.translate(0, mitad); pinta(); c.restore();
  }
}

/** Marco de madera 3.6 x 2.6 (origen al centro, mira a +z).
 *  estado(n, k): 5 todos · 4 sin Coco · 3 sin Tomi · 2 sin papá · 1 solo Pulga · 0 fondo.
 *  k 0..1 comprime al siguiente en irse desde n (5:Coco, 4:Tomi, 3:papá, 2:mamá, 1:Pulga). */
export function fotoFamilia(n0 = 5) {
  const g = new THREE.Group(), W = 3.3, H = W * 704 / 1024, m = madera('#8a5a28', { rep: 1.2 }), m2 = madera('#4a2a12', { rep: 1.2 });
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 704; const c = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  for (const s of [-1, 1]) { mesh(caja(0.2, H + 0.36, 0.2, 0.07), m, [s * (W / 2 + 0.09), 0, 0.02], g); mesh(caja(W + 0.38, 0.2, 0.2, 0.07), m, [0, s * (H / 2 + 0.09), 0.02], g);
    mesh(caja(0.06, H, 0.1, 0.02), m2, [s * (W / 2 - 0.02), 0, 0.03], g); mesh(caja(W, 0.06, 0.1, 0.02), m2, [0, s * (H / 2 - 0.02), 0.03], g); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(esfera(0.09, 20, 14), metal(), [x * (W / 2 + 0.09), y * (H / 2 + 0.09), 0.13], g, { s: [1, 1, 0.6] });
  mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tx, color: 0xd6c2a4 }), [0, 0, 0.012], g, { cast: false });
  const ORDEN = ['coco', 'tomi', 'papa', 'mama', 'pulga']; let clave = '';
  const estado = (n, k = 0) => {
    const nueva = n + ':' + clamp(k).toFixed(3); if (nueva === clave) return; clave = nueva;
    const idos = 5 - n, est = {}; ORDEN.forEach((q, i) => { est[q] = i < idos ? 0 : i === idos ? 1 - clamp(k) : 1; });
    dibujarFoto(c, est); tx.needsUpdate = true;
  };
  estado(n0);
  return { g, estado };
}
