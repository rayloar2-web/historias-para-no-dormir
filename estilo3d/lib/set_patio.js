// patio de un rancho guaraní de noche, recién llovido, al borde del monte. Tres lugares: patio (tierra roja, corredor, farol) · monte (sendero en la selva) · adentro (rincón con cama, puerta con cerradura y vela).
// Todo función pura de t. Cámara far ≥160. Reflejos: reflejo.patio / reflejo.monte (lib/realce.js); reflejo.patio.alReflejar(antes, despues) muestra en el charco otra cosa que en la escena.
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, azar, clamp, mergeGeometries, uvMundo } from './base.js';
import { textura, madera, tela, brillo } from './materiales.js';
import { punto, direccional, polvo, lucesDeToma } from './luces.js';
import { adobe, paja, flecos } from './set_llano.js';
import { sueloReflejo } from './realce.js';

const PI = Math.PI, TAU = PI * 2;
const ruido = (x, z) => Math.sin(x * 0.83 + z * 0.41) * Math.sin(z * 1.07 - x * 0.29) + 0.5 * Math.sin(x * 2.1 - z * 1.7);
// charcos [x, z, radio x, radio z]; el primero del patio es el grande, donde se lee el reflejo (delante de [0.6,0,3.2])
const CHARCOS = {
  patio: [[0.6, 4.7, 2.1, 2.3], [-3.0, 1.2, 0.9, 0.55], [3.3, -0.4, 0.85, 0.5], [-2.7, 6.6, 0.8, 0.55], [3.5, 5.6, 0.6, 0.9], [1.6, -2.9, 0.9, 0.4]],
  monte: [[0.15, 2.2, 1.15, 1.9], [-0.6, -4.5, 0.75, 1.0], [0.7, -10, 0.6, 1.3], [-0.5, 7, 0.6, 0.6]],
};
export const altura = { patio: () => 0, monte: () => 0, adentro: () => 0 };

export function patio(sc) {
  const R = azar(1290), rr = (a, b) => a + R() * (b - a);
  const std = o => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  const lam = o => new THREE.MeshLambertMaterial(o);
  const basico = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  sc.background = new THREE.Color(0x0e2630); sc.fog = new THREE.FogExp2(0x1d4650, 0.018);
  const radial = paradas => textura(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); paradas.forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const tGlow = radial([[0, 'rgba(255,255,255,.9)'], [.25, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
  const resplandor = (parent, p, k, color, op = 0.6) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tGlow, color, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(...p); s.scale.setScalar(k); s.userData.noZ = true; parent.add(s); return s; };
  const mancha = (parent, p, w, d, color, op, ry = 0) => { const m = mesh(new THREE.PlaneGeometry(w, d), basico({ map: tGlow, color, opacity: op, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), p, parent, { cast: false, recv: false, r: [-PI / 2, 0, ry] }); m.userData.noZ = true; m.renderOrder = 2; return m; };

  // ---------- cielo y luna ----------
  const tc = textura(64, 1024, c => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#061420'], [.28, '#0d2c40'], [.42, '#1e5266'], [.5, '#4e8c94'], [.56, '#1e4a52'], [1, '#0a1c20']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
  const cielo = mesh(new THREE.SphereGeometry(75, 48, 32), basico({ map: tc, side: THREE.BackSide }), null, sc, { cast: false, recv: false }); cielo.userData.noZ = true;
  const est = []; for (let i = 0; i < 380; i++) { const a = R() * TAU, e = 0.08 + R() * R() * 1.2; est.push(Math.cos(a) * Math.cos(e) * 68, Math.sin(e) * 68, Math.sin(a) * Math.cos(e) * 68); }
  const gest = new THREE.BufferGeometry(); gest.setAttribute('position', new THREE.Float32BufferAttribute(est, 3));
  const estrellas = new THREE.Points(gest, new THREE.PointsMaterial({ color: 0xdff4ff, size: 0.2, fog: false, transparent: true, opacity: 0.8 })); sc.add(estrellas);
  const luna = grupo(null, sc);
  const tl = textura(256, 256, c => { const r = azar(5); c.fillStyle = '#f4f1e2'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(130,145,160,${.08 + r() * .2})`; c.beginPath(); c.arc(r() * 256, r() * 256, 3 + r() * r() * 34, 0, 7); c.fill(); } });
  mesh(esfera(1.25, 48, 32), basico({ map: tl, color: new THREE.Color(1.6, 1.75, 1.8) }), null, luna, { cast: false, recv: false });
  resplandor(luna, [0, 0, 0], 13, 0x8fd0e0, 0.75);

  // ---------- viento ----------
  const uV = { uT: { value: 0 }, uV: { value: 1 } };
  const mecer = (mat, amp) => { mat.onBeforeCompile = s => { Object.assign(s.uniforms, uV);
    s.vertexShader = 'uniform float uT, uV;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = instanceMatrix[3].xyz; float d = min(dot(position,position), 4.);
      float ola = sin(uT*1.1 - ip.x*.55 - ip.z*.35) + .35*sin(uT*2.3 + ip.x*1.4 + ip.z);
      transformed.x += ola * ${amp.toFixed(4)} * uV * d; transformed.y += sin(uT*1.4 + ip.x*.9) * ${(amp * 0.5).toFixed(4)} * uV * d;`); };
    mat.customProgramCacheKey = () => 'patio' + amp; return mat; };
  const o3 = new THREE.Object3D(), col = new THREE.Color();
  const inst = (parent, geo, mat, lista, { sombra = false } = {}) => {
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((q, i) => { o3.position.set(...q.p); o3.rotation.set(...(q.r || [0, 0, 0]), 'YXZ'); o3.scale.set(...(Array.isArray(q.s) ? q.s : [q.s ?? 1, q.s ?? 1, q.s ?? 1])); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); if (q.c != null) m.setColorAt(i, Array.isArray(q.c) ? col.setRGB(...q.c) : col.setScalar(q.c)); });
    m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; };

  // ---------- geometrías de vegetación ----------
  // hoja en rombo: de p hacia d, con lado lat; k = claridad
  const hojita = (pts, c, p, d, lat, L, w, k) => { const m = p.clone().addScaledVector(d, L * 0.45), a = m.clone().addScaledVector(lat, w), b = m.clone().addScaledVector(lat, -w), f = p.clone().addScaledVector(d, L); pts.push(p, a, f, p, f, b); for (let j = 0; j < 6; j++) { const q = j === 0 || j === 3 ? k * 0.7 : k; c.push(q, q, q); } };
  const geoHojas = (pts, c) => { const g = new THREE.BufferGeometry().setFromPoints(pts); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = V(n.getX(i) * 0.5, Math.abs(n.getY(i)) * 0.5 + 0.55, Math.abs(n.getZ(i)) * 0.6 + 0.15).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
  const gCopa = (() => { const r = azar(31), pts = [], c = []; for (let i = 0; i < 190; i++) { const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u), rad = 0.45 + 0.55 * r(), p = V(q * Math.cos(a) * rad, u * rad * 0.55, q * Math.sin(a) * rad), d = V(p.x + r() - .5, p.y - 0.5 - r() * 0.5, p.z + r() - .5).normalize(), lat = V().crossVectors(d, V(r() - .5, 1, r() - .5)).normalize(); hojita(pts, c, p, d, lat, 0.25 + r() * 0.17, 0.072, 0.45 + r() * 0.75 + p.y * 0.5); } return geoHojas(pts, c); })();
  const fronda = (pts, c, r, { largo, sube, cae, n, hoja, ancho, az, k = 1, plumoso = 0.3, base = V() }) => {
    const dir = V(Math.cos(az), 0, Math.sin(az)), lado = V(-dir.z, 0, dir.x), P = u => base.clone().addScaledVector(dir, u * largo).add(V(0, sube * Math.sin(u * 2.3) - cae * u * u * u, 0));
    for (let i = 0; i < 10; i++) { const a = P(i / 10), b = P((i + 1) / 10), w = 0.022 * (1 - i / 11); pts.push(a.clone().addScaledVector(lado, w), b, a.clone().addScaledVector(lado, -w)); for (let j = 0; j < 3; j++) c.push(.8 * k, .7 * k, .45 * k); }
    for (let i = 1; i < n; i++) { const u = i / n, p = P(u), tg = P(u + 0.03).sub(p).normalize(), l = hoja * (0.35 + Math.sin(u * 2.7 + 0.2) * 0.8);
      for (const s of [-1, 1]) { const d = lado.clone().multiplyScalar(s).addScaledVector(tg, 0.8).add(V(0, -0.45 + (r() - .5) * plumoso * 3, 0)).normalize(); hojita(pts, c, p, d, tg, l * (0.85 + r() * 0.3), ancho, k * (0.7 + r() * 0.5)); } }
  };
  const gHelecho = (() => { const r = azar(33), pts = [], c = []; for (let i = 0; i < 9; i++) fronda(pts, c, r, { largo: 0.8 + r() * 0.45, sube: 0.6 + r() * 0.45, cae: 0.45, n: 13, hoja: 0.24, ancho: 0.04, az: i / 9 * TAU + r() * 0.4, k: 0.75 + r() * 0.5, plumoso: 0.1 }); return geoHojas(pts, c); })();
  const gPindo = (() => { const r = azar(35), pts = [], c = []; for (let i = 0; i < 12; i++) fronda(pts, c, r, { largo: 2.6 + r() * 0.8, sube: 0.45 + (i % 3) * 0.65, cae: 1.7, n: 42, hoja: 0.85, ancho: 0.035, az: i / 12 * TAU + r() * 0.3, k: 0.7 + r() * 0.5, plumoso: 0.5 }); return geoHojas(pts, c); })();
  // hojas anchas (güembé) para primeros planos
  const gGuembe = (() => { const r = azar(37), pts = [], c = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * 0.5, p = V(Math.cos(a) * 0.25, 0.35 + r() * 0.7, Math.sin(a) * 0.25), d = V(Math.cos(a), 0.15 - r() * 0.5, Math.sin(a)).normalize(), lat = V(-Math.sin(a), 0, Math.cos(a)); pts.push(V(0, 0, 0), p.clone().add(V(0.02, 0, 0)), p.clone().add(V(-0.02, 0, 0))); c.push(.5, .5, .4, .5, .5, .4, .5, .5, .4);
      const L = 0.55 + r() * 0.35; for (let j = -3; j <= 3; j++) { const b = j * 0.42, dj = d.clone().multiplyScalar(Math.cos(b)).addScaledVector(lat, Math.sin(b)); hojita(pts, c, p, dj, lat.clone().multiplyScalar(Math.cos(b)).addScaledVector(d, -Math.sin(b)), L * (1 - Math.abs(j) * 0.1) * (j % 2 ? 0.8 : 1), 0.11, 0.6 + r() * 0.5); } } return geoHojas(pts, c); })();
  const verde = (color, emisivo, amp) => mecer(lam({ color, emissive: emisivo, vertexColors: true, side: THREE.DoubleSide }), amp);
  const mCopa = verde(0x3f8a72, 0x06181a, 0.035), mHel = verde(0x4ba27a, 0x061a18, 0.03), mPindo = verde(0x58a080, 0x081c1c, 0.014), mGuem = verde(0x3c8c66, 0x051410, 0.02);
  const corteza = madera('#57443a', { rug: 0.95, rep: 2 }); corteza.bumpScale = 4; corteza.emissive.set(0x07141a);
  // tres troncos retorcidos (con raíces y ramas); las puntas quedan anotadas para colgar copas
  const troncos = [0, 1, 2].map(n => { const r = azar(41 + n), partes = [], cima = V((r() - .5) * 0.8, 5.4, (r() - .5) * 0.6), puntas = [cima.clone().add(V(0, 0.3, 0))];
    const eje = [V(0, -0.2, 0), V((r() - .5) * 1.0, 1.5, (r() - .5) * 0.4), V((r() - .5) * 1.2, 3.5, (r() - .5) * 0.6), cima];
    partes.push(tubo(eje, t => 0.34 - 0.2 * t + 0.28 * Math.pow(1 - Math.min(1, t * 6), 2) + 0.025 * Math.sin(t * 40 + n), 20, 9));
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + r(); partes.push(tubo([V(0, 0.5, 0), V(Math.cos(a) * 0.35, 0.12, Math.sin(a) * 0.35), V(Math.cos(a) * 0.95, -0.12, Math.sin(a) * 0.95)], t => 0.17 * (1 - t) + 0.02, 8, 6)); }
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(), o = new THREE.CatmullRomCurve3(eje).getPoint(0.5 + i * 0.13), fin = o.clone().add(V(Math.cos(a) * (1.1 + r()), 0.6 + r() * 0.9, Math.sin(a) * (1.1 + r()))); partes.push(tubo([o, o.clone().lerp(fin, 0.5).add(V(0, 0.45, 0)), fin], t => 0.12 * (1 - t) + 0.015, 10, 6)); puntas.push(fin); }
    // liana enroscada
    partes.push(tubo(Array.from({ length: 22 }, (_, i) => { const u = i / 21, p = new THREE.CatmullRomCurve3(eje).getPoint(u * 0.8), a = u * 14 + n; return p.add(V(Math.cos(a) * (0.37 - 0.17 * u), 0, Math.sin(a) * (0.37 - 0.17 * u))); }), 0.045, 60, 5));
    return { g: mergeGeometries(partes), puntas }; });
  // lianas colgantes con hojitas
  const gLiana = (() => { const r = azar(45), pts = [], c = []; for (let h = 0; h < 3; h++) { const x = (h - 1) * 0.45, L = 2.2 + r() * 1.6, eje = u => V(x + Math.sin(u * 4 + h) * 0.12, -L * u, Math.sin(u * 2.5 + h * 2) * 0.1);
      for (let i = 0; i < 14; i++) { const a = eje(i / 14), b = eje((i + 1) / 14); pts.push(a.clone().add(V(0.018, 0, 0)), b, a.clone().add(V(-0.018, 0, 0))); c.push(.6, .5, .35, .6, .5, .35, .6, .5, .35); }
      for (let i = 0; i < 18; i++) { const az = r() * TAU, d = V(Math.cos(az), -0.6, Math.sin(az)).normalize(); hojita(pts, c, eje(r()), d, V(-Math.sin(az), 0.2, Math.cos(az)).normalize(), 0.18 + r() * 0.12, 0.055, 0.6 + r() * 0.6); } } return geoHojas(pts, c); })();
  const mLiana = verde(0x4a9470, 0x06161a, 0.012);
  // monte instanciado: lista de [x, z, escala] de árboles; devuelve nada. copas = racimos por punta
  const arboles = (parent, lista, { copas = 2, k = 1.05 } = {}) => {
    const matiz = v => { const h = R(); return h < 0.25 ? [v * 1.25, v * 1.1, v * 0.55] : h < 0.5 ? [v * 0.7, v * 0.85, v * 1.25] : [v, v, v]; };
    const porTipo = [[], [], []], hojas = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    lista.forEach(([x, z, s], i) => { const n = i % 3, ry = R() * TAU, incl = rr(-.07, .07); porTipo[n].push({ p: [x, 0, z], r: [incl, ry, incl * 0.5], s, c: rr(0.65, 1.15) });
      m.compose(V(x, 0, z), q.setFromEuler(e.set(incl, ry, incl * 0.5, 'YXZ')), V(s, s, s));
      for (const pt of troncos[n].puntas) { const p = pt.clone().applyMatrix4(m); for (let j = 0; j < copas; j++) hojas.push({ p: [p.x + rr(-.55, .55), p.y + rr(-.3, .5), p.z + rr(-.55, .55)], r: [rr(-.2, .2), R() * TAU, rr(-.2, .2)], s: s * k * rr(0.65, 1.15), c: matiz(rr(0.55, 1.2)) }); } });
    porTipo.forEach((l, n) => l.length && inst(parent, troncos[n].g, corteza, l, { sombra: true }));
    inst(parent, gCopa, mCopa, hojas);
  };
  const sembrar = (parent, geo, mat, n, donde, k0 = 0.6, k1 = 1.3) => { const l = []; for (let i = 0, j = 0; i < n && j < n * 5; j++) { const p = donde(); if (!p) continue; l.push({ p, r: [rr(-.06, .06), R() * TAU, rr(-.06, .06)], s: rr(k0, k1), c: rr(0.55, 1.2) }); i++; } return inst(parent, geo, mat, l); };

  // ---------- capas lejanas pintadas, niebla ----------
  const silueta = (seed, palmas) => textura(1024, 512, c => { const r = azar(seed); c.clearRect(0, 0, 1024, 512); c.fillStyle = c.strokeStyle = '#fff';
    const bola = (x, y, q) => { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); };
    for (let x = -20; x < 1050; x += 34 + r() * 30) { const h = 120 + r() * 170; c.lineWidth = 5 + r() * 9; c.beginPath(); c.moveTo(x, 512); c.quadraticCurveTo(x + (r() - .5) * 70, 512 - h * 0.5, x + (r() - .5) * 40, 512 - h); c.stroke(); for (let i = 0; i < 55; i++) bola(x + (r() - .5) * 110, 512 - h + (r() - .4) * 80, 5 + r() * 15); }
    for (let i = 0; i < 500; i++) bola(r() * 1024, 470 - r() * r() * 110, 8 + r() * 26); c.fillRect(0, 460, 1024, 52);
    for (let i = 0; i < palmas; i++) { const x = 60 + r() * 900, y = 60 + r() * 100; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 14, 512); c.quadraticCurveTo(x - 8, 300, x, y); c.stroke();
      for (let k = 0; k < 13; k++) { const a = -PI + k / 12 * PI + (r() - .5) * .2, L = 70 + r() * 40, fx = x + Math.cos(a) * L, fy = y + Math.sin(a) * L * 0.55 + 38; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.8, fx, fy); c.stroke(); c.lineWidth = 4; for (let j = 1; j < 30; j++) { const u = j / 30, px = (1 - u) ** 2 * x + 2 * u * (1 - u) * (x + Math.cos(a) * L * 0.6) + u * u * fx, py = (1 - u) ** 2 * y + 2 * u * (1 - u) * (y + Math.sin(a) * L * 0.8) + u * u * fy; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (r() - .5) * 18, py + 12 + r() * 16 * Math.sin(u * PI) + 6); c.stroke(); } } } });
  const sils = [silueta(61, 3), silueta(62, 4), silueta(63, 2)];
  const capas = (parent, lista) => lista.forEach(([z, w, h, color, i, x = 0]) => mesh(new THREE.PlaneGeometry(w, h), basico({ map: sils[i], color, alphaTest: 0.5, side: THREE.DoubleSide }), [x, h / 2 - 0.3, z], parent, { cast: false, recv: false }));
  const tn = textura(1024, 128, c => { const r = azar(9); for (let i = 0; i < 140; i++) { const x = r() * 1024, y = 80 + (r() - .5) * 40, w = 40 + r() * 100; for (const dx of [0, -1024, 1024]) { const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, w); g.addColorStop(0, 'rgba(255,255,255,.11)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.save(); c.translate(x + dx, y); c.scale(1, .34); c.translate(-x - dx, -y); c.fillRect(x + dx - w, y - w, w * 2, w * 2); c.restore(); } } });
  const nieblas = [];
  const niebla = (parent, lista) => lista.forEach(([x, y, z, h, op, an = 56, ry = 0], i) => { const t = tn.clone(); t.needsUpdate = true; t.repeat.set(1.3 * an / 56, 1);
    const m = mesh(new THREE.PlaneGeometry(an, h), basico({ map: t, color: 0x79c0d0, transparent: true, opacity: op, depthWrite: false }), [x, y, z], parent, { cast: false, recv: false, r: [0, ry, 0] });
    m.userData.noZ = true; nieblas.push({ m, t, op, v: (i % 2 ? -1 : 1) * (0.008 + (i % 4) * 0.004) }); });
  const luciernagas = (parent, n, min, max) => Array.from({ length: n }, () => { const m = brillo(0xd0ff70, 3), o = mesh(esfera(0.028, 8, 6), m, null, parent, { cast: false }); return { o, m, p: [0, 1, 2].map(i => rr(min[i], max[i])), f: R() * TAU, v: rr(0.4, 1) }; });

  // ---------- suelo de barro rojo ----------
  const tBarro = textura(1024, 1024, c => { const r = azar(14); c.fillStyle = '#963c20'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024, q = 30 + r() * 110, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, r() < .5 ? 'rgba(60,20,10,.35)' : 'rgba(190,100,60,.3)'); g.addColorStop(1, 'rgba(120,60,40,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 16000; i++) { c.fillStyle = `rgba(${r() < .5 ? '40,12,6' : '224,150,100'},${r() * .4})`; c.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 4); }
    for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, q = 2 + r() * r() * 9; c.fillStyle = 'rgba(30,8,4,.55)'; c.beginPath(); c.ellipse(x + 2, y + 3, q, q * .7, r() * 3, 0, 7); c.fill(); c.fillStyle = `rgba(176,112,86,${.5 + r() * .4})`; c.beginPath(); c.ellipse(x, y, q, q * .7, r() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 110; i++) { const x = r() * 1024, y = r() * 1024, a = r() * 7; c.strokeStyle = `rgba(${r() < .5 ? '150,170,90' : '90,60,30'},.6)`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.stroke(); } });
  tBarro.repeat.set(5, 6);
  // suelo plano en y=0; el color oscurece alrededor de los charcos y pasa a musgo fuera de `pisado(x,z)`
  const suelo = (parent, charcos, x0, x1, z0, z1, pisado) => {
    const g = paramet((u, v) => V(x0 + u * (x1 - x0), 0, z1 - v * (z1 - z0)), 130, 170);
    const p = g.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), pas = pisado(x, z);
      let moj = 0; for (const [cx, cz, rx, rz] of charcos) moj = Math.max(moj, clamp(1.7 - Math.hypot((x - cx) / rx, (z - cz) / rz) * 0.95 + 0.18 * ruido(x * 3, z * 3)));
      const k = (1 - 0.5 * moj) * (0.92 + 0.1 * ruido(x * 1.7, z * 1.3));
      c.push(...[1, 1, 1].map((b, j) => (b * pas + [0.22, 0.52, 0.4][j] * (1 - pas)) * k)); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    return mesh(g, std({ map: tBarro, bumpMap: tBarro, bumpScale: 2.5, roughness: 0.74, vertexColors: true }), null, parent, { cast: false }); };
  // charco con forma propia sobre el Reflector de realce: nítido y casi quieto dentro, apenas húmedo afuera
  const reflejoDe = (charcos, pos, tam, res) => {
    const F = sueloReflejo(sc, { y: 0, pos, tam, fuerza: 0.95, charcos: 1, borroso: 0.16, color: 0x8fb4bc, res }), m = F.material;
    m.uniforms.uP = { value: Array.from({ length: 6 }, (_, i) => new THREE.Vector4(...(charcos[i] || [0, 999, .01, .01]))) };
    const cambiar = (a, b) => { if (!m.fragmentShader.includes(a)) throw new Error('set_patio: cambió sueloReflejo'); m.fragmentShader = m.fragmentShader.replace(a, b); };
    cambiar('void main(){', `uniform vec4 uP[6];
      void main(){ float po=0., borde=0.; for(int i=0;i<6;i++){ vec2 d=(w.xz-uP[i].xy)/uP[i].zw; float l=length(d) + (rzN(vec3(w.xz*1.9,3.))-.5)*.34 + (rzN(vec3(w.xz*6.,1.))-.5)*.08; po=max(po,1.-smoothstep(.93,1.,l)); borde=max(borde, smoothstep(.9,.99,l)*(1.-smoothstep(1.,1.09,l))); }`);
    cambiar('*.012*(1.+uB)', '*mix(.012,.0022,po)*(1.+uB)');
    cambiar('bl=uB*.018*(.5+ru)', 'bl=uB*.018*(.5+ru)*mix(3.,.12,po)');
    cambiar('gl_FragColor=vec4(c*uC*1.5, uF*fr*mo*(.75+.25*ru)*bo.x*bo.y);', 'vec3 agua=c*vec3(.86,.98,1.04)+vec3(.004,.012,.016); gl_FragColor=vec4(mix(c*uC*1.5,agua,po) + vec3(.05,.1,.12)*borde, mix(uF*fr*.07*smoothstep(.45,.7,a), .93, max(po,borde*.5))*bo.x*bo.y);');
    F.visible = false; return F; };
  const piedra = esculpir(esfera(1, 14, 10), p => p.multiplyScalar(1 + 0.2 * Math.sin(p.x * 2.7 + 1) * Math.sin(p.y * 3.1 + 2) + 0.12 * Math.sin(p.z * 4.3 + p.x * 2)));
  const mRoca = std({ color: 0x8a5a48, roughness: 0.4 });
  const piedras = (parent, n, donde) => { const l = []; for (let i = 0; i < n; i++) { const d = donde(); if (!d) continue; const [x, z, k] = d; l.push({ p: [x, k * 0.15, z], r: [R(), R() * TAU, R()], s: [k * 1.3, k * 0.6, k], c: rr(0.6, 1.2) }); } inst(parent, piedra, mRoca, l, { sombra: true }); };
  const libre = (charcos, x, z) => charcos.every(([cx, cz, rx, rz]) => Math.hypot((x - cx) / rx, (z - cz) / rz) > 1.12);

  const A = grupo(null, sc), B = grupo(null, sc), C = grupo(null, sc), luci = {}, pol = {};
  const mmad = madera('#6a442c', { rug: 0.75 }), mmad2 = madera('#4c3222', { rug: 0.85 }), mmad3 = madera('#8a6038', { rug: 0.7 });
  [mmad, mmad2, mmad3].forEach(m => m.emissive.set(0x080a0c));
  const hierro = std({ color: 0x4a4c52, metalness: 0.75, roughness: 0.42, emissive: 0x0c0e12 });
  const barro = std({ color: 0x9a4c2c, roughness: 0.45, emissive: 0x100604 });

  // =================== PATIO ===================
  const PUERTA = V(0.9, 0, -6), SENDERO = V(-5, 0, 0);
  let hoja, adentroLuz, alfombraLuz, luzPuerta, luzFarol, farolGrupo, mFarol, haloFarol, charcoFarol, ventanaLuz, goteras;
  {
    suelo(A, CHARCOS.patio, -24, 24, -34, 20, (x, z) => { const d = Math.max(Math.abs(x + 0.2) - 4.6, z - 8, -5.5 - z) + 0.7 * ruido(x * 1.3, z * 1.3); const boca = x < -3 && Math.abs(z) < 1.3 ? 0.85 : 0; return Math.max(boca, clamp(1 - d * 0.8)); });
    // --- rancho: adobe, fachada en z=-6 con el hueco de la puerta ---
    const muro = adobe({ base: '#b06a42', rep: 1, seed: 43 }); muro.bumpScale = 2.5;
    const zocalo = adobe({ base: '#7a3422', rep: 1, seed: 44 });
    const bloque = (x0, x1, y0, y1, z0, z1, mat) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); uvMundo(g, 0.27); return mesh(g, mat, null, A); };
    const X0 = -2.7, X1 = 4.6, H = 5.0, d0 = PUERTA.x - 0.85, d1 = PUERTA.x + 0.85;
    bloque(X0, d0, 0, H, -6.3, -6, muro); bloque(d1, X1, 0, H, -6.3, -6, muro); bloque(d0, d1, 3.6, H, -6.3, -6, muro);
    bloque(X0, X0 + 0.3, 0, H, -9, -6.3, muro); bloque(X1 - 0.3, X1, 0, H, -9, -6.3, muro); bloque(X0, X1, 0, H, -9.2, -9, muro);
    bloque(X0 - 0.03, d0 - 0.14, 0, 0.7, -6.04, -5.96, zocalo); bloque(d1 + 0.14, X1 + 0.03, 0, 0.7, -6.04, -5.96, zocalo);
    for (const x of [d0 - 0.07, d1 + 0.07]) mesh(caja(0.17, 3.7, 0.4, 0.04), mmad2, [x, 1.83, -6.1], A);
    mesh(caja(2.2, 0.22, 0.42, 0.04), mmad2, [PUERTA.x, 3.7, -6.1], A); mesh(caja(2.0, 0.12, 0.6, 0.04), mRoca, [PUERTA.x, 0.05, -5.85], A);
    hoja = grupo([d0 + 0.02, 0, -6.2], A);
    for (let i = 0; i < 5; i++) mesh(caja(0.325, 3.52 - (i % 2) * .04, 0.1, 0.025), i % 2 ? mmad : mmad3, [0.17 + i * 0.335, 1.8, 0], hoja);
    for (const y of [0.65, 2.85]) mesh(caja(1.6, 0.17, 0.05, 0.02), mmad2, [0.83, y, 0.08], hoja);
    mesh(caja(1.9, 0.14, 0.045, 0.02), mmad2, [0.83, 1.75, 0.075], hoja, { r: [0, 0, 0.95] });
    mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 20), hierro, [1.42, 1.75, 0.13], hoja);
    // interior cálido detrás de la puerta
    const tin = textura(256, 512, c => { const g = c.createRadialGradient(170, 300, 10, 128, 300, 330); g.addColorStop(0, '#ffe0a0'); g.addColorStop(.45, '#d97e34'); g.addColorStop(1, '#3a1606'); c.fillStyle = g; c.fillRect(0, 0, 256, 512); c.fillStyle = 'rgba(50,18,6,.8)'; c.fillRect(20, 340, 130, 16); c.fillRect(34, 356, 12, 110); c.fillRect(124, 356, 12, 110); c.beginPath(); c.ellipse(70, 318, 22, 28, 0, 0, 7); c.fill(); c.fillRect(176, 120, 60, 8); for (let i = 0; i < 3; i++) c.fillRect(182 + i * 18, 90, 12, 30); c.fillStyle = '#fff2c0'; c.beginPath(); c.ellipse(120, 318, 6, 14, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(50,18,6,.8)'; c.fillRect(115, 328, 10, 14); });
    adentroLuz = mesh(new THREE.PlaneGeometry(3, 4.2), basico({ map: tin }), [PUERTA.x, 2.0, -7.6], A, { cast: false, recv: false });
    const tal = textura(128, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,180,90,.85)'); g.addColorStop(1, 'rgba(255,140,50,0)'); c.filter = 'blur(9px)'; c.fillStyle = g; c.beginPath(); c.moveTo(34, 0); c.lineTo(94, 0); c.lineTo(124, 250); c.lineTo(4, 250); c.fill(); });
    alfombraLuz = mesh(new THREE.PlaneGeometry(3.4, 4.4), new THREE.MeshBasicMaterial({ map: tal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [PUERTA.x, 0.03, -3.7], A, { r: [-PI / 2, 0, 0], cast: false, recv: false }); alfombraLuz.userData.noZ = true; alfombraLuz.renderOrder = 2;
    luzPuerta = punto(sc, 0xffa048, 0, [PUERTA.x, 2.3, -5.7], 10);
    // ventanita con barrotes y lumbre adentro
    const tv = textura(128, 128, c => { const g = c.createRadialGradient(46, 96, 4, 64, 64, 90); g.addColorStop(0, '#ffcf80'); g.addColorStop(.5, '#b8581c'); g.addColorStop(1, '#2a1004'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
    ventanaLuz = mesh(new THREE.PlaneGeometry(0.9, 0.9), basico({ map: tv }), [3.35, 2.35, -5.985], A, { cast: false, recv: false });
    for (const s of [-1, 1]) { mesh(caja(1.16, 0.13, 0.14, 0.03), mmad2, [3.35, 2.35 + s * 0.5, -5.95], A); mesh(caja(0.13, 1.1, 0.14, 0.03), mmad2, [3.35 + s * 0.5, 2.35, -5.95], A); }
    for (const x of [-0.17, 0.17]) mesh(caja(0.06, 0.9, 0.06, 0.015), mmad2, [3.35 + x, 2.35, -5.93], A);
    // --- techo de paja y palma ---
    const mpaja = paja({ base: '#80703c', rx: 3, ry: 1, seed: 19 }); mpaja.emissive.set(0x0a1010);
    const mpaja2 = paja({ base: '#6a5c32', rx: 4, ry: 1, seed: 23 });
    for (const s of [-1, 1]) mesh(paramet((u, v) => V(-3.35 + u * 8.6, 6.45 - v * 2.15 + 0.05 * Math.sin(u * 61) * v + 0.1 * Math.sin(v * PI) + 0.09 * ((v * 4) % 1), -7.6 + s * v * 3.35), 70, 18, 1, 1), mpaja, null, A);
    flecos(A, [-3.35, 4.34, -4.24], [5.25, 4.34, -4.24], mpaja2, { n: 700, largo: 0.3, seed: 3, r: 0.02 });
    flecos(A, [-3.35, 5.0, -5.3], [5.25, 5.0, -5.3], mpaja, { n: 260, largo: 0.24, seed: 4, r: 0.02 });
    mesh(tubo([V(-3.45, 6.45, -7.6), V(1, 6.58, -7.6), V(5.35, 6.45, -7.6)], 0.17, 40, 10), mpaja2, null, A);
    const hast = new THREE.Shape(); hast.moveTo(-2.9, 4.4); hast.lineTo(2.9, 4.4); hast.lineTo(0, 6.3); hast.closePath();
    for (const x of [X0 + 0.02, X1 - 0.02]) mesh(new THREE.ShapeGeometry(hast), std({ color: 0x5a2c1c, side: THREE.DoubleSide }), [x, 0, -7.6], A, { r: [0, PI / 2, 0] });
    // --- corredor: postes torcidos (horcones con horqueta) y vigas ---
    for (const [x, s] of [[-2.85, 1], [-0.95, -1], [2.65, 1], [4.75, -1]]) {
      mesh(tubo([V(x, -0.1, -4.5), V(x + 0.16 * s, 1.2, -4.45), V(x - 0.1 * s, 2.7, -4.55), V(x + 0.02 * s, 4.1, -4.5)], t => 0.14 - 0.03 * t + 0.02 * Math.sin(t * 25 + x), 24, 10), mmad, null, A);
      for (const h of [-1, 1]) mesh(tubo([V(x, 3.8, -4.5), V(x + h * 0.14, 4.05, -4.5), V(x + h * 0.19, 4.3, -4.5)], t => 0.07 - 0.03 * t, 8, 8), mmad, null, A);
    }
    mesh(tubo([V(-3.3, 4.2, -4.5), V(-0.8, 4.14, -4.47), V(2, 4.22, -4.52), V(5.2, 4.16, -4.5)], 0.11, 40, 10), mmad2, null, A);
    for (const x of [-2.2, -0.3, 1.9, 3.8]) mesh(tubo([V(x, 4.25, -4.4), V(x, 4.95, -6.05)], 0.06, 4, 7), mmad2, null, A);
    // --- farol colgado ---
    farolGrupo = grupo([2.05, 4.1, -4.4], A);
    mesh(tubo([V(0, 0, 0), V(0.01, -0.62, 0)], 0.014, 4, 6), hierro, null, farolGrupo);
    mFarol = brillo(0xffb050, 3);
    mesh(torno([[0.02, -1.25], [0.13, -1.2], [0.17, -1.02], [0.12, -0.86], [0.02, -0.85]], 20), mFarol, null, farolGrupo, { cast: false });
    mesh(torno([[0.02, -0.9], [0.22, -0.84], [0.14, -0.72], [0.05, -0.62], [0.02, -0.62]], 20), hierro, null, farolGrupo, { cast: false });
    mesh(torno([[0.02, -1.36], [0.18, -1.33], [0.18, -1.24], [0.02, -1.22]], 20), hierro, null, farolGrupo, { cast: false });
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; mesh(tubo([V(Math.cos(a) * 0.15, -1.26, Math.sin(a) * 0.15), V(Math.cos(a) * 0.2, -1.04, Math.sin(a) * 0.2), V(Math.cos(a) * 0.15, -0.82, Math.sin(a) * 0.15)], 0.012, 10, 5), hierro, null, farolGrupo, { cast: false }); }
    haloFarol = resplandor(farolGrupo, [0, -1.05, 0.15], 2.6, 0xffa040, 0.55);
    charcoFarol = mancha(A, [2.05, 0.04, -3.6], 6.5, 5, 0xff8a30, 0.16);
    luzFarol = punto(sc, 0xffa048, 0, [2.05, 2.95, -3.9], 14, 1.6);
    // --- cosas del patio: tinaja, angu'a (mortero) con mano, banco, choclos, soga con trapo ---
    mesh(torno([[0.02, 0], [0.28, 0.02], [0.52, 0.45], [0.46, 0.85], [0.22, 1.05], [0.26, 1.2], [0.2, 1.2], [0.02, 1.15]], 32), barro, [-1.9, 0, -5.2], A);
    mesh(torno([[0.02, 0], [0.33, 0.02], [0.22, 0.4], [0.38, 0.95], [0.34, 1.02], [0.24, 0.98], [0.02, 0.8]], 20), mmad3, [4.1, 0, -3.4], A);
    mesh(tubo([V(4.1, 0.85, -3.4), V(4.35, 1.7, -3.5), V(4.52, 2.25, -3.56)], t => 0.085 - 0.04 * Math.sin(t * PI), 16, 9), mmad, null, A);
    mesh(caja(1.3, 0.14, 0.5, 0.05), mmad, [3.0, 0.62, -5.3], A); for (const x of [2.5, 3.5]) for (const z of [-5.45, -5.15]) mesh(tubo([V(x, 0, z), V(x + (x < 3 ? .06 : -.06), 0.6, z)], 0.055, 3, 7), mmad2, null, A);
    { const l = []; for (let i = 0; i < 22; i++) l.push({ p: [-1.15 + rr(-.13, .13), 3.3 - i * 0.055 + rr(-.04, .04), -5.9 + rr(0, .08)], r: [rr(-.3, .3), 0, rr(-.6, .6)], s: [0.075, 0.2, 0.075], c: [rr(.9, 1.2), rr(.6, .9), rr(.15, .3)] });
      inst(A, esfera(1, 10, 8), std({ color: 0xffffff, emissive: 0x181004 }), l); mesh(tubo([V(-1.15, 2.1, -5.92), V(-1.15, 3.8, -5.98)], 0.015, 4, 5), mmad2, null, A); }
    const trapo = tela('#c8c0a8', { patron: 'rayas', p2: '#8a2c2c' }); trapo.side = THREE.DoubleSide;
    mesh(tubo([V(4.75, 3.2, -4.5), V(6.2, 2.75, -3.2), V(7.6, 3.1, -2)], 0.016, 20, 5), mmad2, null, A);
    mesh(paramet((u, v) => V(5.3 + u * 0.9, 3.03 - u * 0.24 - v * 1.1 + 0.03 * Math.sin(u * 14) * v, -4.0 + u * 0.78 + 0.08 * Math.sin(u * 11 + v * 2) * v), 20, 12, 1, 1), trapo, null, A);
    // --- cerco de palos al borde del patio ---
    { const palos = []; for (let i = 0; i < 16; i++) { const x = 5.3 + i * 0.12 + rr(-.08, .08), z = -2.5 + i * 0.62; palos.push(tubo([V(x, -0.1, z), V(x + rr(-.1, .1), rr(.9, 1.5), z + rr(-.1, .1))], t => 0.08 - 0.02 * t, 4, 7)); }
      for (const y of [0.55, 0.95]) palos.push(tubo([V(5.3, y, -2.5), V(6.2, y - 0.06, 2.2), V(7.1, y, 6.8)], 0.035, 24, 6)); mesh(mergeGeometries(palos), mmad2, null, A); }
    piedras(A, 320, () => { const x = rr(-6, 6), z = rr(-5, 10); return libre(CHARCOS.patio, x, z) ? [x, z, R() < 0.93 ? rr(.02, .07) : rr(.08, .17)] : null; });
    // --- goteras del alero ---
    const mg = std({ color: 0xbfe8ff, emissive: 0x3a7088, roughness: 0.2 });
    goteras = inst(A, esfera(0.022, 6, 5), mg, Array.from({ length: 16 }, () => ({ p: [0, -9, 0] })));
    goteras.userData.base = Array.from({ length: 16 }, () => [rr(-3.1, 5), rr(1.1, 2.6), R()]);
    // --- pindó ---
    const palma = (x, z, h, k, seed) => { const r = azar(seed), cima = V((r() - .5) * 0.7, h, 0), partes = [tubo([V(0, -0.2, 0), V(0.12, h * 0.33, 0), V(cima.x * 0.5, h * 0.7, 0), cima], t => 0.25 - 0.09 * t + 0.035 * Math.pow(Math.abs(Math.sin(t * 75)), 0.35) + 0.14 * Math.max(0, 0.08 - t) * 8, 90, 12)];
      const g = grupo([x, 0, z], A); mesh(mergeGeometries(partes), palo, null, g); inst(g, gPindo, mPindo, [{ p: [cima.x, h, 0], r: [0, r() * 6, 0], s: k }]);
      inst(g, esfera(1, 10, 8), std({ color: 0xc87820, emissive: 0x201004 }), Array.from({ length: 26 }, () => ({ p: [cima.x + (r() - .5) * .5, h - 0.25 - r() * 0.7, 0.2 + (r() - .5) * .3], s: 0.09 }))); };
    const palo = madera('#8a7a68', { rug: 0.9, rep: 3 }); palo.emissive.set(0x081418);
    palma(-4.3, -7.2, 7.4, 1.0, 71); palma(6.3, -9.5, 8.2, 1.1, 72); palma(-8.5, -13, 9.5, 1.25, 73);
    // --- el monte: pared a la izquierda, fondo derecho y detrás del rancho ---
    const L = [];
    for (let z = 9; z > -10; z -= 1.55) { if (Math.abs(z + 0.4) > 2.1) L.push([-6.4 + rr(-.4, .3), z + rr(-.4, .4), rr(.8, 1.15)]); L.push([-9 + rr(-.6, .6), z + rr(-.6, .6), rr(1.0, 1.4)]); L.push([-12.5 + rr(-1, 1), z + rr(-.8, .8), rr(1.2, 1.6)]); }
    for (let x = 5.6; x < 15; x += 1.7) { L.push([x + rr(-.4, .4), -8.5 + rr(-.8, .8) + (x > 8 ? (x - 8) * 1.2 : 0), rr(.85, 1.2)]); L.push([x + rr(-.6, .6), -12.5 + rr(-1, 1), rr(1.1, 1.5)]); }
    for (let x = -12; x < 14; x += 2.1) L.push([x + rr(-.6, .6), -15 + rr(-1.5, 1.5), rr(.9, 1.35)]);
    for (let z = 9; z > -5; z -= 2.2) L.push([9.5 + rr(-.6, .8), z + rr(-.6, .6), rr(1, 1.4)]);
    arboles(A, L);
    sembrar(A, gHelecho, mHel, 300, () => { const l = R() < 0.62, x = l ? rr(-10, -4.9) : rr(5.4, 11), z = rr(-12, 10); if (l && x > -7.6 && Math.abs(z - (x + 5) * -0.0) < 1.4) return null; return [x, 0, z]; }, 0.55, 1.25);
    sembrar(A, gHelecho, mHel, 60, () => { const x = rr(-9, 9), z = rr(-12, -9.6); return [x, 0, z]; }, 0.9, 1.6);
    sembrar(A, gGuembe, mGuem, 46, () => { const l = R() < 0.6, x = l ? rr(-8, -5.4) : rr(5.8, 9), z = rr(-9, 9); return l && Math.abs(z) < 2 ? null : [x, 0, z]; }, 0.9, 1.6);
    sembrar(A, gHelecho, mHel, 70, () => { const x = R() < .5 ? rr(-4.9, -2.9) : rr(5.0, 5.6), z = rr(-5.8, -4.9); return [x < 0 ? x - 0.6 : x, 0, z]; }, 0.3, 0.6);
    sembrar(A, gHelecho, mHel, 14, () => { const x = (R() < .5 ? -1 : 1) * rr(3.8, 5.4), z = rr(8.2, 10.5); return [x, 0, z]; }, 0.7, 1.1);
    inst(A, gLiana, mLiana, Array.from({ length: 34 }, (_, i) => ({ p: i < 24 ? [rr(-8.2, -5.6), rr(3.8, 6.8), rr(-8, 8)] : [rr(5.8, 11), rr(4.2, 7), rr(-9, -5)], r: [0, R() * TAU, 0], s: rr(0.7, 1.2), c: rr(.6, 1.1) })));
    // --- boca del sendero: arco de troncos y hojas sobre un hueco negro, mirando al patio ---
    const boca = grupo([SENDERO.x - 0.5, 0, SENDERO.z - 0.3], A, [0, PI / 2 - 0.55, 0]);
    const thueco = textura(256, 256, c => { c.clearRect(0, 0, 256, 256); c.filter = 'blur(10px)'; c.fillStyle = '#010405'; c.beginPath(); c.moveTo(42, 270); c.lineTo(46, 120); c.quadraticCurveTo(60, 30, 128, 26); c.quadraticCurveTo(204, 34, 212, 130); c.lineTo(216, 270); c.fill(); });
    mesh(new THREE.PlaneGeometry(3.6, 3.7), basico({ map: thueco, transparent: true, depthWrite: false }), [0, 1.7, -0.7], boca, { cast: false, recv: false }).userData.noZ = true;
    const arco = [tubo([V(-1.75, -0.2, 0), V(-1.45, 1.4, 0.1), V(-1.55, 2.8, -0.1), V(-0.4, 3.75, 0), V(0.9, 3.6, -0.2), V(1.9, 2.6, -0.3)], t => 0.27 - 0.17 * t, 48, 10), tubo([V(1.75, -0.2, -0.1), V(1.42, 1.3, 0.1), V(1.6, 2.6, -0.1), V(0.8, 3.6, 0.1), V(-0.6, 3.4, -0.2)], t => 0.22 - 0.14 * t, 40, 10),
      tubo([V(-1.9, 0.6, 0.2), V(-0.5, 3.2, 0.15), V(1.7, 3.3, 0.1)], 0.06, 30, 6)];
    mesh(mergeGeometries(arco), corteza, null, boca);
    inst(boca, gCopa, mCopa, Array.from({ length: 16 }, (_, i) => { const a = i / 15 * PI; return { p: [Math.cos(a) * 1.9 + rr(-.2, .2), 1.5 + Math.sin(a) * 2.4 + rr(-.2, .3), rr(-.4, .1)], r: [0, R() * TAU, 0], s: rr(.45, .75), c: rr(.6, 1.1) }; }));
    inst(boca, gHelecho, mHel, [[-1.8, 0.5, 1], [-2.3, -0.1, 1.3], [1.8, 0.4, 0.9], [2.4, 0, 1.2]].map(([x, z, s]) => ({ p: [x, 0, z], r: [0, R() * 6, 0], s })));
    inst(boca, gLiana, mLiana, [{ p: [-0.7, 3.5, -0.15], s: 0.42 }, { p: [0.8, 3.4, -0.1], s: 0.34 }]);
    // --- capas lejanas, niebla y bichitos ---
    capas(A, [[-20, 44, 12, 0x143a40, 0], [-28, 60, 17, 0x214f58, 1, 4], [-40, 90, 23, 0x32707a, 2, -5]]);
    for (const [x, ry] of [[-16, PI / 2], [18, -PI / 2]]) mesh(new THREE.PlaneGeometry(40, 12), basico({ map: sils[0], color: 0x0c2a2e, alphaTest: 0.5, side: THREE.DoubleSide }), [x, 5.5, -4], A, { r: [0, ry, 0], cast: false, recv: false });
    niebla(A, [[0, 0.8, -11.5, 2.6, 0.5, 40], [0, 2.0, -18, 5, 0.6, 56], [0, 4, -34, 8, 0.6, 80], [-10.5, 1.0, 0, 3, 0.5, 30, PI / 2], [-7.6, 0.5, 0, 1.4, 0.4, 24, PI / 2]]);
    luci.patio = luciernagas(A, 24, [-3.8, 0.5, -5.5], [7, 3.6, 6]); pol.patio = polvo(A, 90, [-5, 0.3, -6], [5, 4.5, 8], 0xaee0ea, 0.028);
    resplandor(A, [-9, 1.8, -12], 9, 0x2a8a98, 0.35); resplandor(A, [9, 2.2, -13], 10, 0x2a8a98, 0.3);
  }

  // =================== MONTE (sendero) ===================
  {
    suelo(B, CHARCOS.monte, -18, 18, -34, 18, (x, z) => clamp(1 - (Math.abs(x - 0.25 * Math.sin(z * 0.35)) - 1.5 + 0.35 * ruido(x * 1.6, z * 1.6)) * 1.3));
    const L = [];
    for (let z = 8; z > -24; z -= 1.7) for (const s of [-1, 1]) { L.push([s * rr(2.7, 3.3), z + rr(-.5, .5), rr(.75, 1.05)]); L.push([s * rr(4.5, 6), z + rr(-.8, .8), rr(1.0, 1.4)]); if (z % 2 < 1) L.push([s * rr(7.5, 9.5), z + rr(-1, 1), rr(1.2, 1.6)]); }
    for (let x = -3; x <= 3; x += 2) L.push([x, -26 + rr(-1.5, 1.5), rr(1, 1.3)]);
    arboles(B, L);
    // ramas que cierran arriba
    { const ramas = [], hojas = []; for (let z = 4, i = 0; z > -23; z -= 2.2, i++) { const s = i % 2 ? 1 : -1, y = rr(5.0, 5.9), z2 = z + rr(-1, 1);
        const c = new THREE.CatmullRomCurve3([V(s * 3.1, y - 2.1, z), V(s * 1.6, y, (z + z2) / 2), V(0, y + rr(-.1, .5), z2), V(-s * 2.6, y - 0.9, z2 + rr(-.6, .6))]);
        ramas.push(tubo(c.points, t => 0.17 * (1 - t) + 0.03, 24, 7));
        for (let j = 0; j < 7; j++) { const p = c.getPoint(0.2 + R() * 0.8); hojas.push({ p: [p.x + rr(-.4, .4), p.y + rr(.1, .7), p.z + rr(-.5, .5)], r: [rr(-.2, .2), R() * TAU, rr(-.2, .2)], s: rr(.55, 1.05), c: rr(.5, 1.05) }); } }
      mesh(mergeGeometries(ramas), corteza, null, B); inst(B, gCopa, mCopa, hojas); }
    inst(B, gLiana, mLiana, Array.from({ length: 44 }, () => { const x = (R() < .5 ? -1 : 1) * rr(1.2, 3), z = rr(-22, 4); return { p: [x, Math.abs(x) < 1.9 ? rr(5.4, 6.2) : rr(3.4, 5.6), z], r: [0, R() * TAU, 0], s: rr(.55, 1), c: rr(.6, 1.15) }; }));
    sembrar(B, gHelecho, mHel, 420, () => { const x = (R() < .5 ? -1 : 1) * (1.85 + R() * R() * 5), z = rr(-24, 11); return [x, 0, z]; }, 0.5, 1.15);
    sembrar(B, gGuembe, mGuem, 70, () => { const x = (R() < .5 ? -1 : 1) * rr(2.4, 5), z = rr(-20, 8); return [x, 0, z]; }, 0.9, 1.7);
    sembrar(B, gHelecho, mHel, 30, () => [rr(-5, 5), 0, rr(-27, -22)], 1.2, 2);
    piedras(B, 240, () => { const x = rr(-2, 2), z = rr(-18, 10); return libre(CHARCOS.monte, x, z) ? [x, z, R() < 0.92 ? rr(.02, .07) : rr(.08, .2)] : null; });
    mesh(tubo([V(-4, 0.1, -12), V(-1.8, 0.16, -13), V(0.6, 0.06, -13.4)], t => 0.24 - 0.14 * t, 20, 10), corteza, null, B);
    // claros de luna: manchas en el barro y haces
    for (const [x, z, k] of [[0.3, 0.4, 2.6], [-0.6, -7, 2.8], [0.5, -15, 3.2], [-0.2, 6, 1.6]]) { mancha(B, [x, 0.03, z], k, k * 1.6, 0x8ad8e8, 0.36);
      const t = textura(128, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.filter = 'blur(12px)'; c.fillStyle = g; c.beginPath(); c.moveTo(50, 0); c.lineTo(76, 0); c.lineTo(108, 256); c.lineTo(20, 256); c.fill(); });
      const h = mesh(new THREE.PlaneGeometry(k * 0.9, 7), basico({ map: t, color: 0x8ad8ec, opacity: 0.34, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [x - 0.9, 3.3, z], B, { r: [0, 0, -0.25], cast: false, recv: false }); h.userData.noZ = true; }
    capas(B, [[-28, 34, 12, 0x164048, 0], [-35, 52, 18, 0x255660, 1, 3], [-46, 80, 24, 0x3a7a84, 2]]);
    for (const [x, ry] of [[-11.5, PI / 2], [11.5, -PI / 2]]) mesh(new THREE.PlaneGeometry(50, 11), basico({ map: sils[1], color: 0x0b282c, alphaTest: 0.5, side: THREE.DoubleSide }), [x, 5, -10], B, { r: [0, ry, 0], cast: false, recv: false });
    niebla(B, [[0, 0.6, -8, 1.8, 0.3, 14], [0, 1.2, -17, 3, 0.55, 26], [0, 2.4, -25, 6, 0.65, 40], [0, 4, -40, 9, 0.6, 80]]);
    resplandor(B, [0, 2.6, -25], 11, 0x4ab0c0, 0.5);
    luci.monte = luciernagas(B, 34, [-2.4, 0.4, -18], [2.4, 3.8, 6]); pol.monte = polvo(B, 130, [-2, 0.3, -14], [2, 5, 7], 0xaee0ea, 0.028);
  }

  // =================== ADENTRO ===================
  let llama, llamaHalo, luzVela, lunaVentana;
  {
    const muro = adobe({ base: '#a4643e', rep: 1, seed: 47 }); muro.bumpScale = 2;
    const tp = textura(512, 512, c => { const r = azar(48); c.fillStyle = '#6e3824'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${r() < .5 ? '30,10,4' : '200,130,90'},${r() * .35})`; c.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 4); } }); tp.repeat.set(3, 3);
    mesh(new THREE.PlaneGeometry(14, 14), std({ map: tp, bumpMap: tp, bumpScale: 2, roughness: 0.85 }), [0, 0, 2], C, { r: [-PI / 2, 0, 0], cast: false });
    const pared = (w, h, p, ry) => { const g = new THREE.PlaneGeometry(w, h); uvMundo(g, 0.27); const u = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) * 0.27, q.getY(i) * 0.27); mesh(g, muro, p, C, { r: [0, ry, 0] }); };
    pared(12, 7.4, [0, 3.7, -3.2], 0); pared(10, 7.4, [-3.6, 3.7, 1.5], PI / 2); pared(10, 7.4, [3.8, 3.7, 1.5], -PI / 2);
    const mpaja = paja({ base: '#7a6434', rx: 3, ry: 1, seed: 29 });
    mesh(paramet((u, v) => V(-4 + u * 8, 6.5 - v * 0.9 + 0.06 * Math.sin(u * 50), -3.3 + v * 2.4), 40, 8, 1, 1), mpaja, null, C);
    flecos(C, [-3.7, 5.55, -0.9], [3.9, 5.55, -0.9], mpaja, { n: 260, largo: 0.3, seed: 9, r: 0.02 });
    for (const x of [-2.6, -0.4, 1.8]) mesh(tubo([V(x, 6.5, -3.2), V(x + 0.05, 5.5, -0.8)], 0.1, 8, 8), mmad2, null, C);
    mesh(tubo([V(-3.65, 5.55, -3.0), V(0, 5.45, -3.0), V(3.85, 5.55, -3.0)], 0.13, 30, 9), mmad2, null, C);
    // cama con manta de rayas
    const manta = tela('#8a2e30', { patron: 'rayas', p2: '#d8b060', rep: 2 }), sabana = tela('#d8d0bc', { rep: 2 });
    for (const x of [-3.35, -0.55]) for (const z of [-2.95, -0.7]) mesh(tubo([V(x, 0, z), V(x, x < -2 ? 2.25 : 1.35, z)], 0.1, 6, 9), mmad, null, C);
    mesh(caja(2.9, 0.28, 2.35, 0.06), mmad, [-1.95, 0.75, -1.83], C); mesh(caja(0.14, 0.75, 2.25, 0.06), mmad3, [-3.35, 1.65, -1.83], C);
    mesh(caja(2.75, 0.42, 2.2, 0.18), sabana, [-1.95, 1.08, -1.83], C);
    const caida = (u, v) => { const x = -2.55 + u * 2.15, s = v * 2.0 - 0.35; return V(x + 0.02 * Math.sin(v * 9), s < 1 ? 1.39 + 0.045 * Math.sin(u * 13 + v * 7) * Math.sin(v * 5) : 1.39 - (s - 1) * 1.3, -2.9 + Math.min(s + 0.35, 1.35) * 1.63 + (s > 1 ? 0.06 * Math.sin(u * 19) * (s - 1) * 1.5 : 0)); };
    manta.side = THREE.DoubleSide; mesh(paramet(caida, 40, 40, 1, 1), manta, null, C);
    mesh(esculpir(esfera(0.5, 28, 18), p => { p.x *= 0.85; p.y *= 0.45; p.z *= 1.35; p.y *= 1 + 0.15 * Math.sin(p.z * 9); }), sabana, [-2.9, 1.48, -2.0], C);
    // puerta cerrada con cerradura grande de hierro
    const pt = grupo([1.75, 0, -3.12], C);
    for (let i = 0; i < 5; i++) mesh(caja(0.335, 4.1 - (i % 2) * .03, 0.12, 0.025), i % 2 ? mmad : mmad3, [-0.7 + i * 0.35, 2.06, 0], pt);
    for (const x of [-0.98, 0.98]) mesh(caja(0.2, 4.35, 0.22, 0.04), mmad2, [x, 2.18, 0.03], pt); mesh(caja(2.2, 0.22, 0.24, 0.04), mmad2, [0, 4.3, 0.03], pt);
    for (const y of [0.7, 3.4]) { mesh(caja(1.6, 0.17, 0.04, 0.015), hierro, [-0.05, y, 0.08], pt); for (let i = 0; i < 6; i++) mesh(esfera(0.045, 10, 8), hierro, [-0.7 + i * 0.28, y, 0.11], pt); }
    mesh(caja(0.62, 0.8, 0.09, 0.08), hierro, [-0.42, 2.05, 0.11], pt);
    for (const x of [-0.24, 0.24]) for (const y of [-0.32, 0.32]) mesh(esfera(0.045, 10, 8), std({ color: 0x9a9ca0, metalness: 0.8, roughness: 0.35 }), [-0.42 + x, 2.05 + y, 0.17], pt);
    const negro = basico({ color: 0x020202 }); mesh(new THREE.CircleGeometry(0.085, 20), negro, [-0.42, 2.14, 0.158], pt, { cast: false }); mesh(new THREE.PlaneGeometry(0.065, 0.2), negro, [-0.42, 2.01, 0.158], pt, { cast: false });
    mesh(caja(0.8, 0.13, 0.08, 0.03), hierro, [-0.55, 2.7, 0.12], pt); mesh(caja(0.34, 0.3, 0.12, 0.06), hierro, [-0.88, 2.42, 0.16], pt); mesh(new THREE.TorusGeometry(0.11, 0.032, 10, 20, PI), hierro, [-0.88, 2.56, 0.16], pt);
    // ventana chica al monte
    const tvm = textura(256, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1c4c66'); g.addColorStop(1, '#4e9098'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = '#e8f4ee'; c.beginPath(); c.arc(184, 62, 22, 0, 7); c.fill(); });
    lunaVentana = basico({ map: tvm });
    const VX = -1.55, VY = 3.55;
    mesh(new THREE.PlaneGeometry(1.35, 1.35), lunaVentana, [VX, VY, -3.19], C, { cast: false, recv: false });
    mesh(new THREE.PlaneGeometry(1.35, 0.9), basico({ map: sils[1], color: 0x04181a, alphaTest: 0.5 }), [VX, VY - 0.22, -3.175], C, { cast: false, recv: false });
    for (const s of [-1, 1]) { mesh(caja(1.65, 0.16, 0.22, 0.03), mmad2, [VX, VY + s * 0.72, -3.11], C); mesh(caja(0.16, 1.6, 0.22, 0.03), mmad2, [VX + s * 0.72, VY, -3.11], C); }
    mesh(caja(0.07, 1.35, 0.07, 0.015), mmad2, [VX, VY, -3.12], C); mesh(caja(1.35, 0.07, 0.07, 0.015), mmad2, [VX, VY, -3.12], C);
    // banquito con vela
    const vx = 0.2, vz = -2.3;
    mesh(torno([[0.02, 1.12], [0.45, 1.12], [0.47, 1.2], [0.44, 1.26], [0.02, 1.26]], 24), mmad3, [vx, 0, vz], C);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; mesh(tubo([V(vx + Math.cos(a) * 0.42, 0, vz + Math.sin(a) * 0.42), V(vx + Math.cos(a) * 0.24, 1.15, vz + Math.sin(a) * 0.24)], 0.065, 4, 8), mmad2, null, C); }
    mesh(torno([[0.02, 1.26], [0.24, 1.27], [0.27, 1.33], [0.22, 1.32], [0.02, 1.3]], 24), barro, [vx, 0, vz], C);
    mesh(torno([[0.02, 1.3], [0.1, 1.3], [0.095, 1.75], [0.11, 1.79], [0.07, 1.82], [0.02, 1.8]], 20), std({ color: 0xf0e4c0, emissive: 0x503818, roughness: 0.6 }), [vx, 0, vz], C);
    llama = grupo([vx, 1.84, vz], C); mesh(torno([[0.002, 0], [0.055, 0.05], [0.062, 0.1], [0.035, 0.2], [0.002, 0.3]], 16), basico({ color: new THREE.Color(5, 2.8, 0.9) }), null, llama, { cast: false });
    llamaHalo = resplandor(C, [vx, 1.98, vz + 0.1], 1.9, 0xffa040, 0.55);
    luzVela = punto(sc, 0xffa858, 0, [vx, 2.25, vz + 0.5], 12, 1.5);
    // repisa con cántaros, ristra, cruz de palo y estera
    mesh(caja(1.5, 0.1, 0.4, 0.02), mmad, [0.0, 3.85, -3.0], C);
    for (const [x, k] of [[-0.45, 1], [0.05, 0.75], [0.48, 1.2]]) mesh(torno([[0.02, 0], [0.1, 0.01], [0.19, 0.18], [0.15, 0.34], [0.07, 0.4], [0.09, 0.47], [0.02, 0.45]], 20), barro, [x, 3.9, -3.0], C, { s: k * 0.9 });
    mesh(caja(0.09, 0.75, 0.07, 0.02), mmad3, [0.15, 3.1, -3.14], C); mesh(caja(0.45, 0.09, 0.07, 0.02), mmad3, [0.15, 3.24, -3.13], C);
    const estera = paja({ base: '#9a7c44', rx: 3, ry: 2, seed: 31 });
    mesh(caja(2.6, 0.05, 1.7, 0.02), estera, [0.7, 0.03, 0.0], C, { r: [0, 0.12, 0] });
    mesh(esculpir(esfera(0.55, 24, 16), p => { p.y *= p.y > 0 ? 1.15 : 0.8; p.multiplyScalar(1 + 0.05 * Math.sin(p.x * 13) * Math.sin(p.y * 11)); }), tela('#b89a68', { rep: 3 }), [3.1, 0.45, -2.6], C);
    pol.adentro = polvo(C, 60, [-3, 0.5, -2.8], [2.5, 4, 3], 0xffd8a8, 0.022); luci.adentro = [];
  }

  // ---------- reflejos ----------
  const reflejo = { patio: reflejoDe(CHARCOS.patio, [0, 2], [15, 18], [576, 1024]), monte: reflejoDe(CHARCOS.monte, [0, -3], [7, 24], [432, 768]) };
  // antes() se llama justo antes de dibujar el reflejo y despues() justo después: en el charco puede verse otra cosa que en la escena
  for (const F of Object.values(reflejo)) {
    const dibujar = F.onBeforeRender; let antes = null, despues = null;
    F.onBeforeRender = function (...a) { antes?.(); dibujar.apply(this, a); despues?.(); if (antes || despues) sc.updateMatrixWorld(); };
    F.alReflejar = (x, y) => { antes = x; despues = y; };
  }

  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0x7cc4d4, 0x3a1c14, 1.5); sc.add(hemi);
  const sol = direccional(sc, 0x9cd8f0, 1.8, [-5, 11, 8], [0, 0, -2]); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 13, bottom: -11, near: 1, far: 40 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  const contra = direccional(sc, 0x58c0e0, 2.0, [-6, 12, -30], [0, 2, 0]);
  const toma = lucesDeToma(sc);
  const LUGAR = { patio: { g: A, luna: [-6.5, 13.5, -40] }, monte: { g: B, luna: [1.5, 12, -44] }, adentro: { g: C, luna: [0, -20, 0] } };

  let actual = 'patio';
  // estado(t,{lugar:'patio'|'monte'|'adentro', farol 1 (0 = apagón: solo luna; adentro apaga la vela), puerta 0..1, viento 1, niebla 1, luciernagas 1, lunaK 1, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { lugar = actual, farol = 1, puerta = 0, viento = 1, niebla: nb = 1, luciernagas: lz = 1, lunaK = 1 } = o;
    actual = lugar; const L = LUGAR[lugar], dentro = lugar === 'adentro';
    A.visible = lugar === 'patio'; B.visible = lugar === 'monte'; C.visible = dentro;
    reflejo.patio.visible = lugar === 'patio'; reflejo.monte.visible = lugar === 'monte';
    reflejo.patio.material.uniforms.uT.value = reflejo.monte.material.uniforms.uT.value = t * 0.4;
    cielo.visible = estrellas.visible = luna.visible = !dentro;
    luna.position.set(...L.luna); luna.scale.setScalar(lunaK);
    sc.fog.density = dentro ? 0.004 : lugar === 'monte' ? 0.024 : 0.016;
    hemi.intensity = dentro ? 0.75 : (lugar === 'monte' ? 2.4 : 1.8) * (0.55 + 0.45 * lunaK);
    sol.intensity = dentro ? 0.25 : (lugar === 'monte' ? 1.9 : 1.9) * lunaK;
    contra.intensity = dentro ? 0 : (lugar === 'monte' ? 2.6 : 2.0) * lunaK;
    uV.uT.value = t; uV.uV.value = viento;
    nieblas.forEach(n => { n.t.offset.x = t * n.v; n.m.material.opacity = n.op * nb; });
    luci[lugar].forEach(l => { l.o.position.set(l.p[0] + Math.sin(t * 0.5 * l.v + l.f) * 0.5, l.p[1] + Math.sin(t * 0.8 * l.v + l.f * 2) * 0.3, l.p[2] + Math.cos(t * 0.4 * l.v + l.f) * 0.4); const p = Math.max(0, Math.sin(t * 1.6 * l.v + l.f * 3)); l.m.emissiveIntensity = 8 * p * lz; l.o.visible = p * lz > 0.05; });
    pol[lugar](t);
    const fl = 1 + 0.06 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 14.7) + 0.03 * Math.sin(t * 4.3);
    // patio: farol, puerta, ventanita, goteras (con farol 0 no queda ninguna luz cálida salvo la puerta abierta)
    const enPatio = lugar === 'patio' ? 1 : 0, f = farol * fl;
    luzFarol.intensity = 25 * f; mFarol.emissiveIntensity = 0.03 + 4 * f; haloFarol.material.opacity = 0.55 * f; charcoFarol.material.opacity = 0.14 * f;
    farolGrupo.rotation.z = 0.05 * viento * Math.sin(t * 1.5); farolGrupo.rotation.x = 0.02 * viento * Math.sin(t * 1.1 + 1);
    ventanaLuz.material.color.setScalar(0.03 + 1.1 * f);
    hoja.rotation.y = 1.75 * puerta;
    adentroLuz.material.color.setScalar(puerta > 0.01 ? 0.72 * fl : 0.02);
    luzPuerta.intensity = 15 * clamp(puerta * 1.6) * fl; alfombraLuz.material.opacity = clamp(puerta * 1.5) * 0.5;
    goteras.userData.base.forEach(([x, per, fase], i) => { const u = ((t / per + fase) % 1) * per, y = 4.05 - 7 * u * u; o3.position.set(x, y > 0.02 ? y : -9, -4.2); o3.rotation.set(0, 0, 0); o3.scale.set(1, 1 + u * 2.5, 1); o3.updateMatrix(); goteras.setMatrixAt(i, o3.matrix); });
    goteras.instanceMatrix.needsUpdate = true;
    // adentro: vela
    llama.visible = llamaHalo.visible = farol > 0.02; llama.scale.set(1 + 0.08 * Math.sin(t * 13), farol * (0.9 + 0.5 * (fl - 1) * 3), 1); llama.rotation.z = 0.1 * viento * Math.sin(t * 5.7);
    llamaHalo.material.opacity = 0.55 * f; luzVela.intensity = 24 * f;
    // las luces puntuales de otro lugar se apagan del todo (no cuestan)
    luzFarol.visible = luzPuerta.visible = lugar === 'patio'; luzVela.visible = dentro;
    lunaVentana.color.setScalar(0.35 + 0.65 * lunaK);
    toma(o);
  };
  estado(0);
  return { estado, altura, PUERTA, SENDERO, reflejo, luna, grupos: { patio: A, monte: B, adentro: C } };
}
