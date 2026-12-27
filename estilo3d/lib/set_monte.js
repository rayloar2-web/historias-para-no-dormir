// monte centroamericano de noche (125): tres lugares en una escena. A camino en el monte · B arroyo crecido al pie de la barranca · C bajada empedrada al pueblo
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, azar, clamp, suave, mergeGeometries, uvMundo } from './base.js';
import { textura, madera, brillo } from './materiales.js';
import { punto, direccional, polvo, lucesDeToma } from './luces.js';
import { pasto, adobe } from './set_llano.js';

const PI = Math.PI, TAU = PI * 2;
// altura del piso en cada lugar (para apoyar personajes, huellas y sombras)
const caminoX = z => 0.45 * Math.sin(z * 0.21) * suave(1, -5, z);
const borde = z => 3.9 + 0.35 * Math.sin(z * 0.9) + 0.2 * Math.sin(z * 2.3 + 1);      // filo de la barranca del camino (+x)
const alturaA = (x, z) => -5.5 * suave(borde(z), borde(z) + 3.2, x);
const ruido = (x, z) => Math.sin(x * 0.83 + z * 0.41) * Math.sin(z * 1.07 - x * 0.29) + 0.5 * Math.sin(x * 2.1 - z * 1.7);
const alturaB = (x, z) => {
  if (z > 0.6) return -0.5 + 0.72 * suave(0.6, 2.2, z) + 0.03 * ruido(x * 2, z * 2) * suave(2.2, 4, z);                     // orilla (y ≈ .22)
  if (z > -5.6) return -0.9;                                                                                                 // lecho
  const u = -5.6 - z; return -0.9 + 1.6 * suave(0, 1.2, u) + 7 * suave(0.8, 9, u) + 0.35 * ruido(x, z) * suave(0, 2, u);     // barranca
};
const alturaC = z => z > -17 ? 0.12 * z : -2.04 - 4.6 * suave(-17, -30, z);
export const altura = { camino: alturaA, arroyo: alturaB, bajada: (x, z) => alturaC(z) };

export function monte(sc) {
  const R = azar(125), rr = (a, b) => a + R() * (b - a);
  const basico = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  const std = o => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  sc.background = new THREE.Color(0x0c1a3c); sc.fog = new THREE.FogExp2(0x274674, 0.022);

  // ---------- cielo, estrellas, luna (como en set_llano) ----------
  const cielo = textura(64, 1024, c => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#081030'], [.28, '#132a62'], [.42, '#2c549a'], [.5, '#6c96c8'], [.56, '#2c4a7c'], [1, '#101e38']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
  mesh(new THREE.SphereGeometry(70, 48, 32), basico({ map: cielo, side: THREE.BackSide, color: new THREE.Color(1.15, 1.15, 1.2) }), null, sc, { cast: false, recv: false }).userData.noZ = true;
  const est = []; for (let i = 0; i < 420; i++) { const a = R() * TAU, e = 0.05 + R() * R() * 1.2; est.push(Math.cos(a) * Math.cos(e) * 65, Math.sin(e) * 65, Math.sin(a) * Math.cos(e) * 65); }
  const gest = new THREE.BufferGeometry(); gest.setAttribute('position', new THREE.Float32BufferAttribute(est, 3));
  sc.add(new THREE.Points(gest, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 0.2, fog: false, transparent: true, opacity: 0.85 })));
  const luna = grupo([-5, 13, -32], sc);
  const tl = textura(256, 256, c => { const r = azar(5); c.fillStyle = '#f4f1e2'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(130,140,165,${.08 + r() * .2})`; c.beginPath(); c.arc(r() * 256, r() * 256, 3 + r() * r() * 34, 0, 7); c.fill(); } });
  mesh(esfera(1.3, 48, 32), basico({ map: tl, color: new THREE.Color(1.7, 1.75, 1.85) }), null, luna, { cast: false, recv: false });
  const radial = paradas => textura(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); paradas.forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(230,240,255,.85)'], [.18, 'rgba(180,205,255,.55)'], [.45, 'rgba(110,150,230,.16)'], [1, 'rgba(60,100,200,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(12); halo.userData.noZ = true; luna.add(halo);

  // ---------- follaje: geometrías y viento ----------
  const uV = { uT: { value: 0 }, uV: { value: 1 } };
  const mecer = (mat, amp) => { mat.onBeforeCompile = s => { Object.assign(s.uniforms, uV);
    s.vertexShader = 'uniform float uT, uV;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = instanceMatrix[3].xyz; float d = dot(position, position);
      float ola = sin(uT*1.25 - ip.x*.45 - ip.z*.3 + ip.y*.5) + .35*sin(uT*2.1 + ip.x*1.3 + ip.z*.9);
      transformed.x += ola * ${amp.toFixed(4)} * uV * d; transformed.y += sin(uT*1.6 + ip.z*1.7 + ip.x) * ${(amp * 0.6).toFixed(4)} * uV * d;`); };
    mat.customProgramCacheKey = () => 'mecer' + amp; return mat; };
  // hoja ancha: nervio claro, doblada a lo largo, punta caída. Nace en el origen y crece en +x
  const hojaGeo = (L, A, nu = 6, nv = 4, caida = 0.35) => {
    const g = paramet((u, v) => { const s = v * 2 - 1, w = A * Math.pow(Math.sin(PI * clamp(u * 0.92 + 0.04)), 0.75) * (1 - 0.35 * u); return V(u * L, Math.abs(s) * w * 0.35 - caida * L * u * u, s * w); }, nu, nv);
    const uv = g.attributes.uv, col = []; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), s = Math.abs(uv.getY(i) * 2 - 1), l = (0.55 + 0.5 * u) * (s < 0.01 ? 1.7 : 0.8 + 0.25 * s); col.push(l, l, l); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; };
  const mHoja = (color, emis, amp) => mecer(std({ color, emissive: emis, vertexColors: true, side: THREE.DoubleSide, roughness: 0.62 }), amp);
  const o3 = new THREE.Object3D(), col = new THREE.Color();
  const inst = (parent, geo, mat, lista, { sombra = false, recibe = true } = {}) => {
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((q, i) => { o3.position.set(...q.p); o3.rotation.set(...(q.r || [0, 0, 0]), q.orden || 'YXZ'); o3.scale.set(...(Array.isArray(q.s) ? q.s : [q.s ?? 1, q.s ?? 1, q.s ?? 1])); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); if (q.c != null) m.setColorAt(i, col.setScalar(q.c)); });
    m.castShadow = sombra; m.receiveShadow = recibe; m.computeBoundingSphere(); parent.add(m); return m; };
  const gHojita = hojaGeo(0.7, 0.23, 4, 2);
  const mCopa = mHoja(0x2f6248, 0x071714, 0.07), mCopaOsc = mHoja(0x1c3c36, 0x040e10, 0.07);
  // helecho
  const gHelecho = (() => { const pts = [], cols = [], r = azar(31);
    for (let f = 0; f < 9; f++) { const a = f / 9 * TAU + r() * 0.4, L = 0.75 + r() * 0.45, H = 0.5 + r() * 0.55, P = u => V(Math.cos(a) * L * u, H * Math.sin(u * 2.3) * (1 - 0.25 * u), Math.sin(a) * L * u), lat = V(-Math.sin(a), 0, Math.cos(a));
      for (let i = 1; i < 13; i++) { const u = i / 13, l = 0.2 * Math.sin(PI * clamp(u * 0.9 + 0.05)), p = P(u), q = P(u + 0.075);
        for (const s of [-1, 1]) { const punta = P(u + 0.09).addScaledVector(lat, s * l); punta.y -= l * 0.3; pts.push(p, punta, q); const k = 0.5 + 0.7 * u; cols.push(k, k, k, k * 1.25, k * 1.25, k * 1.25, k, k, k); } }
      for (let i = 0; i < 12; i++) { const p = P(i / 13), q = P((i + 1) / 13); pts.push(p.clone().addScaledVector(lat, 0.016), q, p.clone().addScaledVector(lat, -0.016)); cols.push(.8, .8, .8, .8, .8, .8, .8, .8, .8); } }
    const g = new THREE.BufferGeometry().setFromPoints(pts); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = V(n.getX(i), Math.abs(n.getY(i)) + 0.8, n.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; })();
  const mHelecho = mHoja(0x4c8a5e, 0x0a211a, 0.09);
  // planta de hojas grandes (tipo quequeste / platanillo): hojas sobre tallos
  const gPlanta = (() => { const partes = [], r = azar(77);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * 0.5, h = 0.6 + r() * 1.0, sale = 0.2 + r() * 0.4, L = 0.75 + r() * 0.55;
      const tallo = tubo([V(0, 0, 0), V(sale * 0.4, h * 0.7, 0), V(sale, h, 0)], t => 0.035 - 0.02 * t, 5, 5); const c = []; for (let k = 0; k < tallo.attributes.position.count; k++) c.push(.7, .7, .7); tallo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const hoja = hojaGeo(L, L * 0.34, 8, 4, 0.45); hoja.rotateZ(0.25 - r() * 0.3); hoja.translate(sale, h, 0);
      for (const g of [tallo, hoja]) { g.rotateY(a); partes.push(g); } }
    return mergeGeometries(partes); })();
  const mPlanta = mHoja(0x3c7a52, 0x081c16, 0.018), mPlantaOsc = mHoja(0x1e4038, 0x030c0e, 0.018);
  // troncos con raíces tablares (3 variantes, alto 12, radio .45 en el origen)
  const troncos = [0, 1, 2].map(n => { const r = azar(60 + n), dx = (r() - .5) * 1.1, dz = (r() - .5) * .8;
    const eje = [V(0, -0.2, 0), V(dx * 0.25, 3, dz * 0.2), V(dx * 0.1, 7, dz * 0.6), V(dx, 12, dz)];
    const fuste = esculpir(tubo(eje, t => 0.45 - 0.2 * t + 0.3 * Math.pow(1 - Math.min(1, t * 6), 2), 22, 14), p => { const a = Math.atan2(p.z, p.x), k = 1 + 0.07 * Math.sin(a * 7 + p.y * 0.8) + 0.05 * Math.sin(a * 13 - p.y * 1.7); p.x *= k; p.z *= k; });
    const partes = [fuste];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * 0.6, L = 0.9 + r() * 0.8, c = Math.cos(a), s = Math.sin(a); partes.push(tubo([V(c * 0.2, 1.0 + r() * 0.7, s * 0.2), V(c * 0.55, 0.28, s * 0.55), V(c * L, 0.05, s * L), V(c * (L + 0.45), -0.1, s * (L + 0.45) + (r() - .5) * .4)], t => 0.2 - 0.17 * t, 10, 6, 0.75)); }
    for (let i = 0; i < 3; i++) { const a = r() * TAU, y = 6.5 + r() * 3.5, L = 1.6 + r() * 1.4; partes.push(tubo([V(0, y, 0), V(Math.cos(a) * L * 0.5, y + 0.9, Math.sin(a) * L * 0.5), V(Math.cos(a) * L, y + 1.3, Math.sin(a) * L)], t => 0.15 - 0.12 * t, 8, 6)); }
    return mergeGeometries(partes); });
  const corteza = madera('#4d4034', { rug: 0.95, rep: 2 }); corteza.bumpScale = 4; corteza.emissive.set(0x070b14);
  const cortezaLejos = std({ color: 0x1a2638, roughness: 1 });
  const liana = madera('#4a4028', { rug: 0.9 });
  // copa: racimos de hojas alrededor de un centro
  const racimo = (lista, cx, cy, cz, rad, n) => { for (let i = 0; i < n; i++) { const a = R() * TAU, b = Math.acos(R() * 2 - 1), q = rad * (0.45 + 0.55 * R());
    lista.push({ p: [cx + Math.sin(b) * Math.cos(a) * q, cy + Math.cos(b) * q * 0.55, cz + Math.sin(b) * Math.sin(a) * q], r: [rr(-.5, .5), -a + rr(-.6, .6), rr(-.8, .2)], s: rr(0.75, 1.5), c: rr(0.55, 1.1) }); } };
  // árboles en un lugar: lista [x, y, z, escala, lejos]
  const bosque = (parent, lista, { hojas = 36, libre = null } = {}) => {
    const porVar = [[], [], []], lejos = [[], [], []], copa = [], copaOsc = [];
    lista.forEach(([x, y, z, k = 1, far = false], i) => { (far ? lejos : porVar)[i % 3].push({ p: [x, y, z], r: [0, R() * TAU, 0], s: k });
      for (let j = 0; j < 3; j++) { const punta = j === 1, cx = x + (punta ? rr(-.5, 1) : rr(-2, 2)) * k, cy = y + (punta ? 11.8 : rr(7.2, 10.5)) * k, cz = z + (punta ? rr(-.3, .3) : rr(-1.5, 1.5)) * k; if (libre && libre(cx, cy, cz, 1.7 * k)) continue; racimo(far || j === 2 ? copaOsc : copa, cx, cy, cz, rr(1.1, 1.9) * k, far ? hojas >> 1 : hojas); } });
    porVar.forEach((l, i) => l.length && inst(parent, troncos[i], corteza, l, { sombra: true }));
    lejos.forEach((l, i) => l.length && inst(parent, troncos[i], cortezaLejos, l));
    inst(parent, gHojita, mCopa, copa); inst(parent, gHojita, mCopaOsc, copaOsc);
  };
  // lianas colgando (con hojitas)
  const lianas = (parent, tramos) => { const gs = [], hs = [];
    for (const [a, b, c] of tramos) { const curva = new THREE.CatmullRomCurve3([V(...a), V(...b), V(...c)]); gs.push(tubo([V(...a), V(...b), V(...c)], 0.035, 36, 6));
      gs.push(tubo(Array.from({ length: 9 }, (_, i) => { const p = curva.getPointAt(i / 8); return p.add(V(Math.cos(i * 2.2) * 0.09, 0, Math.sin(i * 2.2) * 0.09)); }), 0.018, 36, 5));
      for (let i = 0; i < 26; i++) { const p = curva.getPointAt(R()); hs.push({ p: [p.x, p.y, p.z], r: [rr(-.4, .4), R() * TAU, rr(-1.3, -.5)], s: rr(0.4, 0.75), c: rr(0.7, 1.2) }); } }
    mesh(mergeGeometries(gs), liana, null, parent, { cast: false }); inst(parent, gHojita, mCopa, hs); };

  // ---------- piedras ----------
  const piedra = [0, 1, 2].map(n => { const r = azar(80 + n), f = [r() * 6, r() * 6, r() * 6];
    return esculpir(esfera(1, n === 2 ? 12 : 16, n === 2 ? 9 : 11), p => { const k = 1 + 0.2 * Math.sin(p.x * 2.7 + f[0]) * Math.sin(p.y * 3.1 + f[1]) + 0.13 * Math.sin(p.z * 4.3 + p.x * 2 + f[2]) + 0.05 * Math.sin(p.x * 11) * Math.sin(p.y * 9 + p.z * 7); p.multiplyScalar(k); }); });
  const grano = textura(256, 256, c => { const r = azar(6); c.fillStyle = '#a8a8a8'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${r() < .5 ? '20,20,24' : '235,235,225'},${r() * .35})`; c.beginPath(); c.arc(r() * 256, r() * 256, 0.6 + r() * r() * 6, 0, 7); c.fill(); } });
  const mRoca = std({ color: 0x6a6e7c, map: grano, bumpMap: grano, bumpScale: 3, roughness: 0.82 });
  const mMojada = new THREE.MeshPhysicalMaterial({ color: 0x343d4c, map: grano, bumpMap: grano, bumpScale: 2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18 });
  const rocas = (parent, mat, lista, sombra = true) => [0, 1, 2].forEach(i => { const l = lista.filter(q => (Math.max(...q.s) < 0.2 ? 2 : Math.max(...q.s) < 0.55 ? 1 : 0) === i); if (l.length) inst(parent, piedra[i], mat, l, { sombra }); });

  // ---------- niebla en capas ----------
  const tn = textura(1024, 128, c => { const r = azar(9); for (let i = 0; i < 140; i++) { const x = r() * 1024, y = 80 + (r() - .5) * 40, w = 40 + r() * 100; for (const dx of [0, -1024, 1024]) { const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, w); g.addColorStop(0, 'rgba(255,255,255,.11)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.save(); c.translate(x + dx, y); c.scale(1, .34); c.translate(-x - dx, -y); c.fillRect(x + dx - w, y - w, w * 2, w * 2); c.restore(); } } });
  const nieblas = [];
  const niebla = (parent, lista, ancho = 56) => lista.forEach(([x, y, z, h, op, ry = 0, an = ancho], i) => { const t = tn.clone(); t.needsUpdate = true; t.repeat.set(1.3 * an / 56, 1);
    const m = mesh(new THREE.PlaneGeometry(an, h), basico({ map: t, color: 0x8fb4ea, transparent: true, opacity: op, depthWrite: false }), [x, y, z], parent, { cast: false, recv: false, r: [0, ry, 0] });
    m.userData.noZ = true; nieblas.push({ m, t, op, v: (i % 2 ? -1 : 1) * (0.008 + i * 0.003) }); });
  const tierraTex = (base, seed, rep) => { const t = textura(512, 512, c => { const r = azar(seed); c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8000; i++) { c.fillStyle = `rgba(${r() < .5 ? '14,10,6' : '196,170,130'},${r() * .35})`; c.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 5); }
    for (let i = 0; i < 160; i++) { const x = r() * 512, y = r() * 512, q = 2 + r() * r() * 9; c.fillStyle = 'rgba(10,6,4,.5)'; c.beginPath(); c.ellipse(x + 2, y + 2, q, q * .75, r() * 3, 0, 7); c.fill(); c.fillStyle = `rgba(150,140,128,${.35 + r() * .35})`; c.beginPath(); c.ellipse(x, y, q, q * .75, r() * 3, 0, 7); c.fill(); } });
    t.repeat.set(...rep); return t; };
  // terreno como malla de alturas en [x0,x1]×[z0,z1]
  const terreno = (parent, mat, fy, x0, x1, z0, z1, nx, nz, color) => { const g = paramet((u, v) => { const x = x0 + u * (x1 - x0), z = z1 - v * (z1 - z0); return V(x, fy(x, z), z); }, nx, nz);
    if (color) { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...color(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); mat.vertexColors = true; }
    return mesh(g, mat, null, parent, { cast: false }); };
  const hierbaEn = (parent, n, fy, donde, seed) => { const h = pasto(parent, n, donde, { seed, color: 0x86b496, emisivo: 0x0a1c1a }), m = new THREE.Matrix4(), p = V();
    for (let i = 0; i < h.m.count; i++) { h.m.getMatrixAt(i, m); p.setFromMatrixPosition(m); m.setPosition(p.x, fy(p.x, p.z) - 0.03, p.z); h.m.setMatrixAt(i, m); } return h; };
  const luciernagas = (parent, n, min, max) => Array.from({ length: n }, () => { const m = brillo(0xc8ff60, 3), o = mesh(esfera(0.028, 8, 6), m, null, parent, { cast: false }); return { o, m, p: [0, 1, 2].map(i => rr(min[i], max[i])), f: R() * TAU, v: rr(0.4, 1) }; });

  const A = grupo(null, sc), B = grupo(null, sc), C = grupo(null, sc);
  // corredor libre hacia la luna desde la cámara habitual
  const haciaLuna = (ojo, l, ang) => { const d = V(...l).sub(V(...ojo)).normalize(), e = V(...ojo); return (x, y, z, r = 0.5) => { const q = V(x, y, z).sub(e), L = q.length(); return q.normalize().angleTo(d) < ang + Math.atan(r / L); }; };

  // =================== A: CAMINO ===================
  const hierbaA = (() => {
    const libre = haciaLuna([0, 2.2, 10], [-5, 13, -32], 0.13);
    const tt = tierraTex('#5a4636', 3, [1, 1]), mSuelo = std({ map: tt, bumpMap: tt, bumpScale: 2.5, roughness: 1 });
    tt.repeat.set(9, 14);
    const verde = [0.34, 0.58, 0.42], barro = [1, 0.95, 0.92];
    terreno(A, mSuelo, alturaA, -20, 12, -30, 16, 130, 100, (x, y, z) => { const k = suave(1.5, 2.7, Math.abs(x - caminoX(z)) + 0.25 * ruido(x * 2, z * 2)), hondo = 1 - 0.55 * suave(-0.5, -4, y); return y < -0.15 ? [0.75 * hondo, 0.62 * hondo, 0.55 * hondo] : barro.map((b, i) => (b * (1 - k) + verde[i] * k)); });
    // huellas y rodadas
    const th = textura(512, 2048, c => { const r = azar(21); c.clearRect(0, 0, 512, 2048);
      for (const x0 of [128, 384]) for (let y = 0; y < 2048; y += 6) { c.fillStyle = `rgba(20,12,6,${.14 + .1 * r()})`; c.beginPath(); c.ellipse(x0 + Math.sin(y * .011) * 14 + r() * 6, y, 20, 9, 0, 0, 7); c.fill(); }
      const paso = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); for (const [dy, rx, ry] of [[-13, 13, 19], [19, 10, 11]]) { c.fillStyle = 'rgba(225,190,145,.35)'; c.beginPath(); c.ellipse(3, dy + 3, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(16,8,4,.62)'; c.beginPath(); c.ellipse(0, dy, rx, ry, 0, 0, 7); c.fill(); } c.restore(); };
      for (let i = 0; i < 34; i++) paso(236 + (i % 2) * 46 + r() * 10, 30 + i * 60, (r() - .5) * .25);
      for (let i = 0; i < 22; i++) paso(150 + r() * 200, r() * 2048, 3.14 + (r() - .5) * .5); });
    const mh = std({ map: th, transparent: true, depthWrite: false, roughness: 1 });
    { const g = paramet((u, v) => { const z = 14 - v * 36, x = caminoX(z) + (u - .5) * 2.8; return V(x, alturaA(x, z) + 0.012, z); }, 4, 80); mesh(g, mh, null, A, { cast: false }); }
    // árboles: paredes a los dos lados, bosque al fondo, árboles del otro lado de la barranca
    const arb = [];
    for (let z = 10; z > -27; z -= 3.1) {
      arb.push([-4.1 - R() * 1.1 + caminoX(z), 0, z + rr(-.6, .6), rr(0.85, 1.15)]);
      arb.push([-7.5 - R() * 3, 0, z + rr(-1.2, 1.2), rr(0.9, 1.3)]);
      if (z < -5) arb.push([borde(z) - 0.7 + R() * 0.3, 0, z + rr(-.6, .6), rr(0.75, 1.0)]);
      if (z < -6) arb.push([rr(9, 16), -5.5, z + rr(-1.5, 1.5), rr(0.9, 1.25), true]);
      arb.push([-13 - R() * 5, 0, z + rr(-1.3, 1.3), rr(1, 1.4), true]);
    }
    for (let i = 0; i < 34; i++) arb.push([-24 + i * 1.45 + R(), -0.5, rr(-33, -26), rr(0.55, 1.0), true]);
    bosque(A, arb.filter(([x, , z, k]) => !libre(x, 6 * k, z, 0.5) && !(z < -24 && x > -9 && x < 1)), { libre, hojas: 32 });
    // copas que cierran arriba del camino, sin tapar la luna
    const techo = []; for (let i = 0; i < 26; i++) { const x = rr(-6, 6), y = rr(8.5, 12), z = rr(-20, 6); if (!libre(x, y, z, 2)) racimo(techo, x, y, z, rr(1, 1.8), 34); } inst(A, gHojita, mCopaOsc, techo);
    // lianas
    const li = [[[-4.6, 9, 3], [-4.2, 5, 3.3], [-4.35, 2.6, 3.2]], [[-4.8, 8.5, -1], [-2.9, 5.6, -2], [-4.4, 7, -6]], [[-3.7, 10, -6], [-3.5, 6, -5.8], [-3.75, 3.2, -5.9]], [[-5, 9, 7], [-3.6, 6.4, 5.5], [-5.2, 7.5, 1]], [[4.6, 10, -8], [2.9, 7.4, -9], [-4, 9.5, -10]], [[3.2, 9.5, -12], [3.1, 6, -12.2], [3.3, 2.4, -12]], [[-4.2, 10, -13], [-1.6, 8.6, -14], [3.4, 10.5, -15]]];
    for (let i = 0; i < 16; i++) { const x = (R() < .5 ? -1 : 1) * rr(3.6, 6), z = rr(-22, 2), y = rr(2.5, 6); li.push([[x, 10.5, z], [x + rr(-.4, .4), (10.5 + y) / 2, z], [x + rr(-.3, .3), y, z]]); }
    lianas(A, li);
    // helechos y plantas grandes en los bordes
    const hel = [], pla = [], plaOsc = [];
    for (let i = 0; i < 180; i++) { const izq = i % 4 !== 0, z = rr(-24, 13), x = izq ? caminoX(z) - rr(2.3, 9) : borde(z) - rr(0.1, 0.9); if (!izq && z > -3) continue;
      hel.push({ p: [x, -0.04, z], r: [0, R() * TAU, 0], s: rr(0.6, 1.25), c: rr(0.7, 1.15) }); }
    for (let i = 0; i < 34; i++) { const z = rr(-22, 12), x = caminoX(z) - rr(3.1, 8); pla.push({ p: [x, 0, z], r: [0, R() * TAU, 0], s: rr(0.7, 1.45), c: rr(0.7, 1.15) }); }
    for (let i = 0; i < 22; i++) { const z = rr(-20, 4), x = borde(z) + rr(0.9, 2.6); plaOsc.push({ p: [x, alturaA(x, z) - 0.2, z], r: [0, R() * TAU, 0], s: rr(0.8, 1.3) }); }
    for (const [x, z, k] of [[-3.4, 9.5, 1.3], [-4.6, 11.5, 1.6], [-3.1, 6.6, 1.0]]) plaOsc.push({ p: [x, 0, z], r: [0, R() * TAU, 0], s: k });
    inst(A, gHelecho, mHelecho, hel); inst(A, gPlanta, mPlanta, pla); inst(A, gPlanta, mPlantaOsc, plaOsc);
    // piedras del camino y del filo
    const pd = []; for (let i = 0; i < 90; i++) { const z = rr(-20, 14), filo = i < 55, x = filo ? borde(z) + rr(-.1, 1.8) : caminoX(z) + (R() < .5 ? -1 : 1) * rr(1.5, 2.4), k = filo ? rr(0.1, 0.45) : rr(0.04, 0.13); pd.push({ p: [x, alturaA(x, z), z], r: [R(), R() * TAU, R()], s: [k * 1.3, k * 0.8, k] }); }
    rocas(A, mRoca, pd);
    niebla(A, [[0, 1.6, -28, 6, 0.85], [-2, 1.0, -17, 3.4, 0.7], [-4, 0.7, -8, 2.2, 0.45, 0, 34], [9, -2.4, 0, 4, 0.7, -PI / 2, 40], [-9, 0.8, 0, 2.4, 0.35, PI / 2, 40]]);
    return hierbaEn(A, 1700, alturaA, r => { const z = -24 + r() * 39, izq = r() < 0.85, x = izq ? caminoX(z) - 1.9 - r() * r() * 7 : borde(z) - r() * 0.6; return [x, z, Math.abs(x - caminoX(z)) < 2.5 ? 0.18 + r() * 0.25 : 0.3 + r() * 0.45]; }, 14);
  })();
  const luciA = luciernagas(A, 28, [-6, 0.4, -12], [3, 3, 9]);
  const polA = polvo(A, 130, [-5, 0.3, -8], [5, 5, 10], 0xbcd4ff, 0.03);

  // =================== B: ARROYO ===================
  const salp = { t0: null, p: V(0, 0, -1.8), k: 1 }, burb = { k: 0, p: V(0, 0, -2) };
  let GANCHO, ramaG;
  const agua = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uLuna: { value: V() }, uNiebla: { value: new THREE.Color() }, uDens: { value: 0 }, uS: { value: new THREE.Vector3(0, -1.8, -1) }, uB: { value: new THREE.Vector3(0, -2, 0) }, uCalma: { value: 1 } },
    vertexShader: `varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `uniform float uT, uDens, uCalma; uniform vec3 uLuna, uNiebla, uS, uB; varying vec3 w;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float ola(vec2 p){ vec2 q = p - vec2(uT*.9, uT*.08);
        return n(q*vec2(.9,1.7))*.075 + n(q*2.6 + vec2(-uT*.35, uT*.5))*.03 + n(p*6.5 - vec2(uT*1.6, -uT*.4))*.009; }
      float anillo(vec2 p, vec2 c, float edad){ if(edad<0.) return 0.; float d = distance(p,c), f = d - edad*2.3; return sin(f*11.) * exp(-f*f*2.2) * exp(-edad*.75) * .06 * smoothstep(0.,.15,edad); }
      float alto(vec2 p){ return ola(p)*uCalma + anillo(p,uS.xy,uS.z) + anillo(p,uS.xy,uS.z-.45)*.7 + (uB.z>0. ? sin(distance(p,uB.xy)*13. - uT*7.)*exp(-distance(p,uB.xy)*1.6)*.022*uB.z : 0.); }
      void main(){ vec2 p = w.xz; float e = .035, a = alto(p);
        vec3 N = normalize(vec3(a - alto(p+vec2(e,0.)), e, a - alto(p+vec2(0.,e))));
        vec3 V_ = normalize(cameraPosition - w), Rf = reflect(-V_, N), L = normalize(uLuna - w);
        float fr = .04 + .96*pow(1.-clamp(dot(N,V_),0.,1.), 4.);
        vec3 cie = mix(vec3(.055,.11,.23), vec3(.008,.022,.065), smoothstep(.05,.8,Rf.y));
        cie = mix(vec3(.006,.012,.018), cie, smoothstep(.12,.34, Rf.y + .07*n(vec2(Rf.x*7.,2.))));
        vec3 c = mix(vec3(.004,.014,.022), cie*.7, clamp(fr*2.2+.12,0.,1.));
        float m = max(dot(Rf,L),0.);
        c += vec3(.75,.85,1.) * (pow(m,900.)*2.4 + pow(m,220.)*.16 + pow(m,30.)*.009);
        float raya = n(vec2(p.x*.8 - uT*.9, p.y*5.)) * n(p*3.3 - vec2(uT*1.9,0.));
        c += vec3(.14,.22,.34) * smoothstep(.5,.75,raya) * .13;
        float espuma = smoothstep(.35,.95,n(p*9. - vec2(uT*1.8,0.))) * (smoothstep(.55,1.15,p.y) + smoothstep(-4.9,-5.6,p.y));
        c += vec3(.22,.3,.4) * espuma * .28;
        if(uS.z>0.) { float d = distance(p,uS.xy); c += vec3(.18,.23,.28)*exp(-pow(d-uS.z*1.2,2.)*3.)*exp(-uS.z*1.6)*n(p*14.); }
        float f = 1. - exp(-uDens*uDens*dot(cameraPosition-w,cameraPosition-w));
        gl_FragColor = vec4(mix(c, uNiebla, f), 1.); }` });
  const { hierbaB, gotas, corona, chorro, pompas } = (() => {
    const tt = tierraTex('#5a4233', 8, [14, 8]), ms = std({ map: tt, bumpMap: tt, bumpScale: 5, roughness: 0.98 });
    terreno(B, ms, alturaB, -22, 22, -22, 14, 130, 140, (x, y, z) => { if (z > 0) { const k = 0.55 + 0.45 * suave(0.05, 0.25, y); return [k * 0.9, k * 0.9, k]; } const hi = suave(4.5, 7, y), v = 0.85 + 0.25 * Math.sin(y * 4.2 + ruido(x, z) * 1.5); return [v * 1.25 * (1 - 0.6 * hi), v * (1 - 0.35 * hi), v * (1 - 0.5 * hi)]; });
    mesh(new THREE.PlaneGeometry(46, 8), agua, [0, 0, -2.4], B, { r: [-PI / 2, 0, 0], cast: false, recv: false });
    const mojadas = [], secas = [];
    const pon = (l, x, y, z, k, a = 0.65) => l.push({ p: [x, y, z], r: [rr(-.3, .3), R() * TAU, rr(-.3, .3)], s: [k * rr(0.9, 1.35), k * a * rr(0.8, 1.2), k] });
    for (let i = 0; i < 70; i++) { const x = rr(-13, 13); pon(mojadas, x, rr(-.02, .1), rr(0.7, 2.0), rr(0.09, 0.3)); }          // orilla mojada
    for (let i = 0; i < 190; i++) { const x = rr(-9, 9), z = rr(1.5, 10); pon(secas, x, alturaB(x, z), z, rr(0.025, 0.09)); }     // guijarros
    for (let i = 0; i < 55; i++) { const x = rr(-15, 15); pon(mojadas, x, rr(-.1, .25), rr(-6.3, -5.1), rr(0.25, 0.75)); }       // pie de la barranca
    for (const [x, z, k] of [[-3.4, -0.6, 0.55], [3.1, -3.3, 0.7], [-2.7, -3.9, 0.45], [4.4, -0.2, 0.5], [-6.5, -2.4, 0.9], [7, -4, 1.0], [1.6, -4.6, 0.3], [-4.6, 0.9, 0.6], [3.9, 1.6, 0.55]]) pon(mojadas, x, 0.02, z, k, 0.7);
    for (let i = 0; i < 150; i++) { const x = rr(-14, 14), z = rr(-12.5, -6.4); pon(secas, x, alturaB(x, z) - 0.05, z, rr(0.1, 0.6) * (i % 8 ? 1 : 2.1), 0.75); }
    rocas(B, mMojada, mojadas); rocas(B, mRoca, secas);
    // raíces colgando de la barranca, troncos caídos y ramas
    const raices = []; for (let i = 0; i < 34; i++) { const x = rr(-13, 13), z = rr(-13, -8), y = alturaB(x, z), L = rr(1, 2.6); raices.push(tubo([V(x, y + 0.1, z - 0.2), V(x + rr(-.3, .3), y - L * 0.25, z + L * 0.35), V(x + rr(-.5, .5), alturaB(x, z + L * 0.8) + 0.15, z + L * 0.8)], t => 0.07 * (1 - t) + 0.012, 16, 6)); }
    mesh(mergeGeometries(raices), corteza, null, B);
    const rama = (pts, r0) => mesh(tubo(pts.map(p => V(...p)), t => r0 * (1 - 0.75 * t) + 0.012, 30, 9), corteza, null, B);
    rama([[-9, 1.8, -6.4], [-5.5, 0.5, -4.6], [-2.8, -0.15, -3.6]], 0.3); rama([[-5.5, 0.5, -4.6], [-4.6, 1.3, -4.2], [-4.5, 1.9, -3.9]], 0.1);
    rama([[9, 0.5, -0.5], [6.5, 0.15, -1.6], [4.6, -0.2, -2.6]], 0.2);
    for (let i = 0; i < 16; i++) { const x = rr(-9, 9), z = rr(1.6, 8), y = alturaB(x, z) + 0.04, a = R() * TAU, L = rr(0.4, 1.1); rama([[x, y, z], [x + Math.cos(a) * L * .5, y + 0.05, z + Math.sin(a) * L * .5], [x + Math.cos(a) * L, y, z + Math.sin(a) * L]], 0.035); }
    // rama del collar: sale de la orilla derecha sobre el agua, con un nudo que hace de gancho
    ramaG = grupo(null, B);
    const rg = (pts, r0) => mesh(tubo(pts.map(p => V(...p)), t => r0 * (1 - 0.6 * t) + 0.015, 34, 10), corteza, null, ramaG);
    rg([[4.6, -0.1, 0.9], [3.2, 0.75, 0.1], [2.1, 0.92, -0.45], [0.85, 1.25, -0.8]], 0.17); rg([[2.1, 0.92, -0.45], [1.75, 1.35, -0.55], [1.85, 1.75, -0.7]], 0.065); rg([[1.45, 1.06, -0.62], [1.25, 0.8, -0.55], [1.3, 0.62, -0.5]], 0.045); rg([[3.2, 0.75, 0.1], [3.0, 1.45, -0.1], [3.3, 2.0, -0.3]], 0.07);
    GANCHO = V(1.3, 0.66, -0.5);
    const hr = []; for (const [x, y, z] of [[0.85, 1.25, -0.8], [1.85, 1.75, -0.7], [3.3, 2.0, -0.3]]) for (let i = 0; i < 9; i++) hr.push({ p: [x + rr(-.12, .12), y + rr(-.1, .1), z + rr(-.1, .1)], r: [rr(-.5, .5), R() * TAU, rr(-.9, .1)], s: rr(0.35, 0.6), c: rr(0.8, 1.2) });
    inst(ramaG, gHojita, mCopa, hr);
    // vegetación: bordes de arriba, repisas y orillas
    const hel = [], pla = [], plaOsc = [];
    for (let i = 0; i < 130; i++) { const x = rr(-18, 18), z = i < 30 ? rr(-10, -7.5) : rr(-18, -10.5); hel.push({ p: [x, alturaB(x, z) - 0.1, z], r: [0.35, R() * TAU, 0], s: rr(0.55, 1.3), c: rr(0.6, 1.15) }); }
    for (let i = 0; i < 50; i++) { const x = rr(-18, 18), z = rr(-18, -10); pla.push({ p: [x, alturaB(x, z) - 0.1, z], r: [0, R() * TAU, 0], s: rr(0.8, 1.6), c: rr(0.7, 1.1) }); }
    for (let i = 0; i < 44; i++) { const lado = R() < .5 ? -1 : 1, x = lado * rr(4.8, 12), z = rr(1.8, 10); (i % 3 ? hel : plaOsc).push({ p: [x, alturaB(x, z) - 0.05, z], r: [0, R() * TAU, 0], s: rr(0.6, 1.2), c: rr(0.6, 1) }); }
    inst(B, gHelecho, mHelecho, hel); inst(B, gPlanta, mPlanta, pla); inst(B, gPlanta, mPlantaOsc, plaOsc);
    const arb = [], libre = haciaLuna([0, 3, 9], [-4, 14, -32], 0.14);
    for (let i = 0; i < 30; i++) { const x = -21 + i * 1.45 + rr(-.6, .6), z = rr(-20, -13.5); if (!libre(x, 9, z, 1.5) && !libre(x, 12, z, 1.5)) arb.push([x, alturaB(x, z) - 0.3, z, rr(0.55, 0.9), i % 2 === 0]); }
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * rr(9, 16), z = rr(-5, 12); arb.push([x, alturaB(x, z), z, rr(0.8, 1.1), i % 2 === 0]); }
    bosque(B, arb, { libre, hojas: 45 });
    lianas(B, [[[-7, 12, -12], [-6, 8, -10], [-6.3, 4.5, -9]], [[5, 13, -13], [4.4, 9, -10.5], [4.6, 5, -9.4]], [[9, 12, -12], [6.5, 9, -11], [3, 11.5, -13]]]);
    niebla(B, [[0, 6.6, -15, 5, 0.6], [0, 1.6, -7.6, 2.4, 0.4, 0, 40], [0, 0.35, -4.8, 0.9, 0.55, 0, 30]]);
    const hierbaB = hierbaEn(B, 1500, alturaB, r => { if (r() < 0.65) { const x = -18 + r() * 36, z = -20 + r() * 12; return [x, z, 0.35 + r() * 0.6]; } const x = (r() < .5 ? -1 : 1) * (3.4 + r() * 10), z = 1.7 + r() * 10; return [x, z, 0.3 + r() * 0.5]; }, 22);
    // salpicadura y burbujas
    const mg = new THREE.MeshStandardMaterial({ color: 0xbfd8ff, emissive: 0x2a4470, roughness: 0.15, transparent: true, opacity: 0.42, depthWrite: false });
    const gotas = new THREE.InstancedMesh(esfera(0.022, 8, 6), mg, 260); gotas.frustumCulled = false; gotas.castShadow = false; B.add(gotas);
    const velo = textura(256, 128, c => { const r = azar(12); c.clearRect(0, 0, 256, 128); for (let i = 0; i < 90; i++) { const x = r() * 256, h = 30 + r() * r() * 98, g = c.createLinearGradient(0, 128, 0, 128 - h); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; const w = 2 + r() * 7; c.beginPath(); c.moveTo(x - w, 128); c.lineTo(x, 128 - h); c.lineTo(x + w, 128); c.fill(); } });
    const mv = () => new THREE.MeshBasicMaterial({ map: velo, color: 0x9cc0f0, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const cil = (r0, r1) => { const g = new THREE.CylinderGeometry(r1, r0, 1, 48, 1, true); g.translate(0, 0.5, 0); return g; };
    const corona = mesh(cil(0.8, 1.15), mv(), null, B, { cast: false, recv: false }), chorro = mesh(cil(0.28, 0.12), mv(), null, B, { cast: false, recv: false });
    corona.userData.noZ = chorro.userData.noZ = true;
    const mp = new THREE.MeshPhysicalMaterial({ color: 0x8fb4e8, emissive: 0x14284a, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false });
    const pompas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, PI / 2), mp, 40); pompas.frustumCulled = false; B.add(pompas);
    return { hierbaB, gotas, corona, chorro, pompas };
  })();
  const luciB = luciernagas(B, 20, [-7, 0.5, -10], [7, 4, 5]);
  const polB = polvo(B, 110, [-6, 0.3, -7], [6, 5, 6], 0xbcd4ff, 0.03);

  // =================== C: BAJADA ===================
  const ventanas = [];
  const { hierbaC, lucesC, matCampana } = (() => {
    const yc = z => alturaC(z);
    const tt = tierraTex('#3e3a30', 15, [8, 16]), ms = std({ map: tt, roughness: 1 });
    terreno(C, ms, (x, z) => yc(z) - 0.015 - 0.06 * suave(2.5, 3.5, Math.abs(x)), -30, 30, -52, 20, 40, 150, (x, y, z) => Math.abs(x) < 2.9 && z > -18 ? [0.55, 0.55, 0.62] : [0.55, 0.85, 0.66]);
    // empedrado: piedras con volumen en hileras
    const adoq = esculpir(esfera(1, 8, 6), p => { p.x = Math.sign(p.x) * Math.pow(Math.abs(p.x), 0.65); p.z = Math.sign(p.z) * Math.pow(Math.abs(p.z), 0.65); });
    const l = []; for (let z = 14, f = 0; z > -18; z -= 0.34, f++) for (let x = -2.75 + (f % 2) * 0.19; x < 2.75; x += 0.385) { const px = x + rr(-.04, .04), pz = z + rr(-.04, .04);
      l.push({ p: [px, yc(pz) - 0.022, pz], r: [-Math.atan(0.12), 0, 0], orden: 'XYZ', s: [rr(.15, .19), rr(.055, .075), rr(.13, .165)], c: rr(0.55, 1.15) }); }
    inst(C, adoq, new THREE.MeshStandardMaterial({ color: 0x77778a, map: grano, bumpMap: grano, bumpScale: 1.5, roughness: 0.55 }), l);
    for (const s of [-1, 1]) { const borde_ = []; for (let z = 14; z > -18; z -= 0.62) borde_.push({ p: [s * (2.95 + rr(-.05, .05)), yc(z), z], r: [-Math.atan(0.12), rr(-.1, .1), 0], orden: 'XYZ', s: [0.2, 0.13, 0.33], c: rr(0.7, 1.1) }); inst(C, adoq, mRoca, borde_); }
    // casas cercanas
    const paredes = ['#e4ded0', '#d9dce0', '#e8d9c0'].map((b, i) => { const m = adobe({ base: b, rep: 1, seed: 41 + i }); m.bumpScale = 1.6; return m; });
    const zocalos = [0x2c5a78, 0x7a3626, 0x2f6a4a].map(c => std({ color: c, roughness: 0.85 }));
    const ttej = textura(256, 256, c => { const r = azar(27); c.fillStyle = '#8a3e26'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${r() < .5 ? '30,12,6' : '220,140,90'},${r() * .35})`; c.fillRect(r() * 256, r() * 256, 2 + r() * 9, 2 + r() * 6); } });
    const teja = std({ map: ttej, emissive: 0x140806, roughness: 0.85, side: THREE.DoubleSide });
    const mmad = madera('#4a2c1a', { rug: 0.75 });
    const vidrio = textura(128, 128, c => { const g = c.createRadialGradient(70, 80, 6, 64, 64, 100); g.addColorStop(0, '#ffe6ac'); g.addColorStop(.55, '#f4a44a'); g.addColorStop(1, '#8a4418'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(70,30,10,.45)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(52, 30, 26, 128); c.lineTo(0, 128); c.fill(); });
    const mv = basico({ map: vidrio, color: new THREE.Color(1.4, 1.4, 1.4) });
    const glow = new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,175,80,.6)'], [1, 'rgba(255,120,30,0)']]), blending: THREE.AdditiveBlending, depthWrite: false });
    // tejado a dos aguas con tejas: cumbrera a lo largo de x
    const tejado = (g, w, d, h, sube) => { for (const s of [-1, 1]) {
        const n = Math.round(w / 0.24);
        mesh(paramet((u, v) => V((u - .5) * (w + 0.5), h + sube - v * (sube + 0.22) + 0.055 * Math.abs(Math.sin(u * n * PI)) + 0.035 * ((v * 7) % 1), s * v * (d / 2 + 0.4)), n * 6, 28, 2, 2), teja, null, g);
      }
      mesh(tubo([V(-w / 2 - 0.27, h + sube + 0.03, 0), V(w / 2 + 0.27, h + sube + 0.03, 0)], 0.1, 4, 10), teja, null, g);
      const tri = new THREE.Shape(); tri.moveTo(-d / 2, h); tri.lineTo(d / 2, h); tri.lineTo(0, h + sube); tri.closePath();
      const gt = new THREE.ShapeGeometry(tri); for (const s of [-1, 1]) mesh(gt, paredes[0], [s * w / 2, 0, 0], g, { r: [0, s * PI / 2, 0] }); };
    // casa con la fachada en +z local
    const casa = (x, z, ry, { w = 3.4, h = 2.7, d = 2.6, i = 0 } = {}) => {
      const g = grupo([x, yc(z) - 0.05, z], C, [0, ry, 0]);
      const muro = new THREE.BoxGeometry(w, h + 1.2, d); muro.translate(0, h / 2 - 0.6, 0); uvMundo(muro, 0.3); mesh(muro, paredes[i % 3], null, g);
      mesh(new THREE.BoxGeometry(w + 0.04, 1.5, d + 0.04), zocalos[i % 3], [0, -0.1, 0], g);
      tejado(g, w, d, h, 0.95);
      mesh(caja(0.9, 1.85, 0.1, 0.02), mmad, [w * 0.2, 0.92, d / 2], g);
      for (const k of [-0.22, 0.22]) mesh(caja(0.04, 1.7, 0.03, 0.01), zocalos[i % 3], [w * 0.2 + k, 0.92, d / 2 + 0.06], g);
      const wx = -w * 0.23, wy = 1.6;
      mesh(new THREE.PlaneGeometry(0.85, 0.85), mv, [wx, wy, d / 2 + 0.012], g, { cast: false, recv: false });
      for (const s of [-1, 1]) { mesh(caja(1.05, 0.1, 0.12, 0.02), mmad, [wx, wy + s * 0.47, d / 2 + 0.04], g); mesh(caja(0.1, 1.0, 0.12, 0.02), mmad, [wx + s * 0.47, wy, d / 2 + 0.04], g); }
      for (let k = -2; k <= 2; k++) mesh(tubo([V(wx + k * 0.15, wy - 0.45, d / 2 + 0.09), V(wx + k * 0.15, wy + 0.45, d / 2 + 0.09)], 0.016, 2, 6), mmad, null, g, { cast: false });
      const sp = new THREE.Sprite(glow); sp.position.set(wx, wy, d / 2 + 0.3); sp.scale.setScalar(2.2); sp.userData.noZ = true; g.add(sp);
      g.updateMatrixWorld(true); ventanas.push(g.localToWorld(V(wx, wy, d / 2 + 0.7)));
    };
    casa(-5.0, 1.2, PI / 2 - 0.12, { i: 0, w: 3.8 }); casa(5.1, -3.6, -PI / 2 + 0.1, { i: 1 }); casa(-4.9, -7.6, PI / 2 - 0.3, { i: 2, w: 3, h: 2.5 }); casa(5.0, -12.2, -PI / 2 + 0.35, { i: 0, w: 3.2 }); casa(-5.4, -14, PI / 2 - 0.45, { i: 1, w: 3, h: 2.4 }); casa(5.3, 4.6, -PI / 2, { i: 2, w: 3.2, h: 2.5 });
    casa(-5.1, -3.3, PI / 2 - 0.1, { i: 1, w: 3, h: 2.3 }); casa(5.2, -8, -PI / 2 + 0.2, { i: 2, w: 3, h: 2.6 }); casa(-5.2, 8.2, PI / 2, { i: 2, w: 3, h: 2.4 }); casa(5.4, 11, -PI / 2, { i: 0, w: 3.4, h: 2.4 }); casa(-6.6, -11, PI / 2 - 0.5, { i: 0, w: 2.8, h: 3 });
    // pueblo lejano (instanciado)
    const prisma = (() => { const s = new THREE.Shape(); s.moveTo(-0.62, 0); s.lineTo(0.62, 0); s.lineTo(0, 0.55); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.16, bevelEnabled: false }); g.translate(0, 0, -0.58); return g; })();
    const cubo = new THREE.BoxGeometry(1, 1, 1); cubo.translate(0, 0.5, 0);
    const muros = [], techos = [], vent = [];
    for (let fila = 0; fila < 8; fila++) for (let i = 0; i < 15; i++) { const z = -18.5 - fila * 2.9 - R() * 1.4, x = -19 + i * 2.7 + rr(-.8, .8); if ((Math.abs(x) < 3.2 && z < -28 && z > -37) || (Math.abs(x) < 2.2 && z > -28)) continue;
      const w = rr(1.3, 2.3), h = rr(0.9, 1.6), d = rr(1.1, 1.7), y = yc(z) - 0.1, giro = R() < .6 ? 0 : PI / 2, ex = giro ? d : w, ez = giro ? w : d;
      muros.push({ p: [x, y, z], s: [ex, h, ez], c: rr(0.55, 1) }); techos.push({ p: [x, y + h, z], r: [0, giro, 0], s: [giro ? d : d, 1, w], c: rr(0.6, 1.1) });
      for (let k = 0; k < 2; k++) if (R() < 0.85) vent.push({ p: [x + (k - 0.5) * ex * 0.45, y + h * 0.55, z + ez / 2 + 0.012], s: [rr(.22, .34), rr(.26, .4), 1] }); }
    inst(C, cubo, std({ color: 0xc6cde0, emissive: 0x0a1020 }), muros); inst(C, prisma, std({ color: 0x8a4434, emissive: 0x100608 }), techos);
    inst(C, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.15, 0.42) }), vent);
    // iglesia con campanario
    const ig = grupo([1.0, yc(-33) - 0.2, -33], C), cal = std({ color: 0xd8dcea, emissive: 0x141c34, roughness: 0.9 }), oscuro = basico({ color: 0x0a0a16 }), luzIg = basico({ color: new THREE.Color(2.1, 1.2, 0.45) });
    mesh(caja(4, 3.4, 3, 0.05), cal, [-1.2, 1.7, -0.6], ig); const nave = grupo([-1.2, 0, -0.6], ig); tejado(nave, 4, 3, 3.4, 1.2);
    const arco = (w, h, m, p, parent) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); s.lineTo(-w / 2, 0); mesh(new THREE.ShapeGeometry(s, 20), m, p, parent, { cast: false, recv: false }); };
    arco(0.9, 1.9, luzIg, [-1.2, 0.2, 0.92], ig); arco(0.45, 0.8, luzIg, [-2.5, 1.9, 0.92], ig); arco(0.45, 0.8, luzIg, [0.0, 1.9, 0.92], ig);
    const torre = grupo([1.8, 0, 0.1], ig);
    mesh(caja(1.8, 5.2, 1.8, 0.05), cal, [0, 2.6, 0], torre); mesh(caja(2.05, 0.2, 2.05, 0.04), cal, [0, 5.25, 0], torre); mesh(caja(1.5, 1.6, 1.5, 0.05), cal, [0, 6.1, 0], torre); mesh(caja(1.75, 0.18, 1.75, 0.04), cal, [0, 6.95, 0], torre);
    arco(0.65, 1.15, oscuro, [0, 5.45, 0.76], torre); mesh(torno([[0.02, 0.5], [0.12, 0.47], [0.18, 0.3], [0.2, 0.12], [0.3, 0.02]], 20), std({ color: 0x9a7a3a, metalness: 0.7, roughness: 0.4, emissive: 0x1a1004, side: THREE.DoubleSide }), [0, 5.75, 0.82], torre);
    arco(0.4, 0.75, luzIg, [0, 3.4, 0.91], torre);
    mesh(new THREE.ConeGeometry(1.2, 1.5, 4, 1), teja, [0, 7.8, 0], torre, { r: [0, PI / 4, 0] });
    mesh(caja(0.09, 0.8, 0.09, 0.02), cal, [0, 8.85, 0], torre); mesh(caja(0.45, 0.09, 0.09, 0.02), cal, [0, 8.95, 0], torre);
    // cerros
    const cerro = (z, y0, alt, color, seed) => { const r = azar(seed), f = [r() * 6, r() * 6, r() * 6], s = new THREE.Shape(); s.moveTo(-60, -14);
      for (let x = -60; x <= 60; x += 0.8) s.lineTo(x, y0 + alt * (0.55 + 0.3 * Math.sin(x * 0.085 + f[0]) + 0.18 * Math.sin(x * 0.21 + f[1]) + 0.05 * Math.sin(x * 0.9 + f[2]) + 0.025 * Math.sin(x * 2.3 + f[0]))); s.lineTo(60, -14); mesh(new THREE.ShapeGeometry(s), basico({ color }), [0, 0, z], C, { cast: false, recv: false }); };
    cerro(-44, -5, 6, 0x0e1a36, 3); cerro(-52, -3, 9, 0x192e58, 4); cerro(-60, -1, 12, 0x25447a, 5);
    // vegetación junto a la calle y arriba de la cuesta
    const hel = [], pla = [];
    for (let i = 0; i < 120; i++) { const s = R() < .5 ? -1 : 1, z = rr(-17, 18), x = s * rr(3.2, z > 6 ? 9 : 3.9); hel.push({ p: [x, yc(z) - 0.1, z], r: [0, R() * TAU, 0], s: rr(0.4, 0.9), c: rr(0.7, 1.1) }); }
    for (let i = 0; i < 46; i++) { const s = R() < .5 ? -1 : 1, z = rr(6.5, 18), x = s * rr(3.4, 10); pla.push({ p: [x, yc(z) - 0.1, z], r: [0, R() * TAU, 0], s: rr(0.9, 1.8), c: rr(0.7, 1.1) }); }
    inst(C, gHelecho, mHelecho, hel); inst(C, gPlanta, mPlanta, pla.slice(0, 46));
    const arb = []; for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, z = rr(7, 19), x = s * rr(4.5, 13); arb.push([x, yc(z) - 0.2, z, rr(0.6, 0.95), i % 3 === 0]); }
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = rr(-16, 5), x = s * rr(9, 17); arb.push([x, yc(z) - 0.3, z, rr(0.5, 0.8), true]); }
    for (let i = 0; i < 14; i++) { const x = -13 + i * 2 + rr(-.6, .6), z = rr(19, 25); arb.push([x, yc(z) - 0.6, z, rr(0.45, 0.8), i % 2 === 0]); }
    for (let i = 0; i < 16; i++) { const x = -9 + i * 1.2 + rr(-.4, .4), z = rr(17.5, 20); pla.push({ p: [x, yc(z) - 0.2, z], r: [0, R() * TAU, 0], s: rr(1.1, 2.1), c: rr(0.55, 0.9) }); }
    inst(C, gPlanta, mPlantaOsc, pla.slice(46));
    bosque(C, arb, { hojas: 30 });
    niebla(C, [[0, -0.5, -48, 9, 0.85, 0, 110], [0, 2.5, -56, 9, 0.7, 0, 130], [0, -3.4, -40, 5, 0.8, 0, 70], [0, -4.6, -27, 3, 0.5, 0, 50], [0, yc(-17) + 0.3, -17.5, 1.4, 0.25, 0, 30]]);
    const hierbaC = hierbaEn(C, 1500, (x, z) => yc(z), r => { const s = r() < .5 ? -1 : 1, z = -17 + r() * 35; return [s * (3.05 + r() * r() * 5), z, 0.15 + r() * 0.35]; }, 33);
    const lucesC = ventanas.slice(0, 4).map(v => punto(C, 0xffa048, 11, v.toArray(), 8));
    return { hierbaC, lucesC, matCampana: null };
  })();
  const luciC = luciernagas(C, 10, [-4, 0.3, 3], [4, 2.5, 12]);
  const polC = polvo(C, 90, [-4, -0.5, -8], [4, 4, 9], 0xbcd4ff, 0.028);

  // ---------- marco de primer plano: hojas oscuras en las esquinas del cuadro ----------
  const mMarco = std({ color: 0x0e2622, emissive: 0x01060a, vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 });
  const marco = grupo(null, sc), marcos = [-1, 1].map(s => { const g = grupo(null, marco), r = azar(90 + s);
    for (let i = 0; i < 7; i++) { const h = mesh(hojaGeo(0.3 + r() * 0.18, 0.075 + r() * 0.035, 8, 4, 0.3), mMarco, [0, 0, -r() * 0.25], g, { cast: false, recv: false }); h.rotation.set(1.0 + (r() - .5) * .5, 0, (s < 0 ? 0 : PI) + s * (-0.15 - i * 0.24), 'ZYX'); }
    return { g, s }; });

  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0x80a4ee, 0x1c2a22, 1.25); sc.add(hemi);
  const sol = direccional(sc, 0x9cc0ff, 1.7, [6, 10, 7], [0, 0, 0]); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 12, bottom: -10, near: 1, far: 40 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  const contra = direccional(sc, 0x6e96ff, 2.0, [-5, 13, -32], [0, 2, 0]);
  const toma = lucesDeToma(sc);
  const LUGAR = { camino: { g: A, luna: [-5, 13, -32], dens: 0.024, color: 0x274674 }, arroyo: { g: B, luna: [-4, 14, -32], dens: 0.018, color: 0x24406c }, bajada: { g: C, luna: [-7, 11.5, -40], dens: 0.014, color: 0x2a4a7e } };
  const luci = { camino: luciA, arroyo: luciB, bajada: luciC }, pol = { camino: polA, arroyo: polB, bajada: polC };

  const gm = new THREE.Object3D();
  const salpicadura = t => {
    const e = salp.t0 == null ? -1 : t - salp.t0, si = e >= 0 && e < 2.2;
    agua.uniforms.uS.value.set(salp.p.x, salp.p.z, e >= 0 && e < 6 ? e : -1);
    gotas.visible = corona.visible = chorro.visible = si; if (!si) return;
    const r = azar(555);
    for (let i = 0; i < 260; i++) { const a = r() * TAU, central = i % 5 === 0, q = central ? r() * 0.2 : 0.55 + r() * 0.3, vr = central ? r() * 0.7 : 0.5 + r() * 2.2, vy = central ? 4 + r() * 4 : 2.2 + r() * r() * 4.2, t0 = central ? 0.18 + r() * 0.15 : r() * 0.1, u = e - t0, y = vy * u - 6 * u * u;
      const vive = u > 0 && y > 0; gm.position.set(salp.p.x + Math.cos(a) * (q + vr * u) * salp.k, vive ? y * (0.4 + 0.6 * salp.k) : -5, salp.p.z + Math.sin(a) * (q + vr * u) * salp.k); const k = (0.45 + r() * r() * 1.4) * (1 - 0.3 * u); gm.scale.set(k, k * (1 + 0.5 * Math.min(1, Math.abs(vy - 12 * u) / 4)), k); gm.updateMatrix(); gotas.setMatrixAt(i, gm.matrix); }
    gotas.instanceMatrix.needsUpdate = true;
    const c = clamp(e / 0.75), h = Math.sin(PI * c);
    corona.position.copy(salp.p); corona.scale.set((0.6 + 1.1 * Math.sqrt(c)) * salp.k, (1.5 * h + 0.01) * salp.k, (0.6 + 1.1 * Math.sqrt(c)) * salp.k); corona.material.opacity = 0.9 * (1 - c * c); corona.visible = c < 1;
    const c2 = clamp((e - 0.2) / 0.8); chorro.position.copy(salp.p); chorro.scale.set(1.2 * salp.k, (2.4 * Math.sin(PI * c2) + 0.01) * (0.4 + 0.6 * salp.k), 1.2 * salp.k); chorro.material.opacity = 0.8 * (1 - c2); chorro.visible = c2 > 0 && c2 < 1;
  };
  const burbujeo = t => {
    pompas.visible = burb.k > 0.01; agua.uniforms.uB.value.set(burb.p.x, burb.p.z, burb.k); if (!pompas.visible) return;
    const r = azar(666);
    for (let i = 0; i < 40; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 0.75, per = 0.6 + r() * 0.8, u = (((t + r() * 9) % per) + per) % per / per, k = i < 40 * burb.k ? (0.02 + r() * r() * 0.08) * Math.min(1, u * 1.6) * (1 - suave(0.85, 1, u)) : 0;
      gm.position.set(burb.p.x + Math.cos(a) * q, 0.015, burb.p.z + Math.sin(a) * q); gm.scale.set(k + 1e-4, k + 1e-4, k + 1e-4); gm.updateMatrix(); pompas.setMatrixAt(i, gm.matrix); }
    pompas.instanceMatrix.needsUpdate = true;
  };

  let actual = 'camino';
  // estado(t,{lugar:'camino'|'arroyo'|'bajada', viento 1, niebla 1, luciernagas 1, luna:[x,y,z], lunaK 1, cam, marco 0..1, calma 1 (agua), luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { lugar = actual, viento = 1, niebla: nb = 1, luciernagas: lz = 1, lunaK = 1, cam = null, marco: mk = 0, calma = 1 } = o;
    actual = lugar; const L = LUGAR[lugar];
    A.visible = lugar === 'camino'; B.visible = lugar === 'arroyo'; C.visible = lugar === 'bajada';
    luna.position.set(...(o.luna || L.luna)); luna.scale.setScalar(lunaK);
    sc.fog.density = L.dens; sc.fog.color.set(L.color);
    contra.position.copy(luna.position);
    uV.uT.value = t; uV.uV.value = viento; ({ camino: hierbaA, arroyo: hierbaB, bajada: hierbaC })[lugar].tic(t, viento);
    nieblas.forEach(n => { n.t.offset.x = t * n.v; n.m.material.opacity = n.op * nb; });
    luci[lugar].forEach(l => { l.o.position.set(l.p[0] + Math.sin(t * 0.5 * l.v + l.f) * 0.5, l.p[1] + Math.sin(t * 0.8 * l.v + l.f * 2) * 0.3, l.p[2] + Math.cos(t * 0.4 * l.v + l.f) * 0.4); const p = Math.max(0, Math.sin(t * 1.6 * l.v + l.f * 3)); l.m.emissiveIntensity = 7 * p * lz; l.o.visible = p * lz > 0.05; });
    pol[lugar](t);
    if (lugar === 'bajada') lucesC.forEach((l, i) => { l.intensity = 11 * (1 + 0.04 * Math.sin(t * 5.3 + i * 2) + 0.03 * Math.sin(t * 8.1 + i)); });
    if (lugar === 'arroyo') { const u = agua.uniforms; u.uT.value = t; u.uLuna.value.copy(luna.position); u.uNiebla.value.copy(sc.fog.color); u.uDens.value = L.dens; u.uCalma.value = calma; salpicadura(t); burbujeo(t); }
    salp.t0 = null; burb.k = 0;                                    // se piden de nuevo en cada cuadro
    marco.visible = !!cam && mk > 0.01;
    if (marco.visible) { cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const d = 2.6, hh = Math.tan(cam.fov * PI / 360) * d, hw = hh * cam.aspect;
      marco.position.copy(cam.position); marco.quaternion.copy(cam.quaternion);
      marcos.forEach(({ g, s }) => { g.position.set(s * (hw * 1.12 + (1 - mk) * 0.6), -hh * 0.98, -d); g.scale.setScalar(Math.min(1.3, hh)); g.rotation.z = s * 0.02 * viento * Math.sin(t * 1.3 + s); }); }
    toma(o);
  };
  // pedir antes de estado() en cada cuadro de la toma (solo arroyo)
  const salpicar = (t0, pos, k = 1) => { salp.t0 = t0; salp.k = k; salp.p.set(...(pos || [0, 0, -1.8])); };
  const burbujas = (k, pos) => { burb.k = clamp(k); burb.p.set(...(pos || [0, 0, -2])); };
  estado(0);
  return { estado, salpicar, burbujas, altura, caminoX, borde, gancho: GANCHO, rama: ramaG, luna, grupos: { camino: A, arroyo: B, bajada: C } };
}
