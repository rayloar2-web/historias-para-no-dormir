// la abuela campesina (129), farol de mano y platito azul. Misma escala y API que mama() de familia.js; mira a +z.
// abuela(): reposo() · cara(n,[yaw,pitch]) · respirar(t) · brazos · ojos · delantal(v) · manosDelantal(k) · manosPeludas(k) · mechon(k) · sostener(obj,i)
import { THREE, V, mesh, grupo, tubo, esfera, torno, esculpir, paramet, azar, clamp, lerp, suave, mergeGeometries } from './base.js';
import { arcilla, fieltro, tela, metal, textura } from './materiales.js';
import { cabezaBase, ojo, matPiel, mechones, pelos } from './personajes.js';
import { brazo } from './reparto.js';
import { manoPeluda } from './pombero.js';
import { expresion as E } from './caras.js';

const PIEL = '#d9a07a', TY = 1.5;
const sph = (az, pol, r) => V(Math.sin(pol) * Math.sin(az) * r, Math.cos(pol) * r, Math.sin(pol) * Math.cos(az) * r);
const cara3 = (x, y, d = 0) => V(x, y, Math.sqrt(Math.max(0.04, 1.02 - x * x * 0.86 - y * y * 0.9)) + 0.028 + d);
const linea = (pts, r, mat, parent) => mesh(tubo(pts, t => r * (0.35 + 0.65 * Math.sin(t * Math.PI)), 24, 8), mat, null, parent, { cast: false });
const curva = (w, y, sube, r, mat, parent) => linea([-1, -0.5, 0, 0.5, 1].map(u => cara3(u * w, y + sube * u * u)), r, mat, parent);
// pollera: radio según la altura (la usan la falda y el delantal)
const PERFIL = [[0.55, 0.22], [0.58, 0.28], [0.53, 0.65], [0.46, 1.05], [0.38, 1.42], [0.34, 1.6]];
const radio = y => { let i = 1; while (i < PERFIL.length - 1 && PERFIL[i][1] < y) i++; const [a, ya] = PERFIL[i - 1], [b, yb] = PERFIL[i]; return lerp(a, b, clamp((y - ya) / (yb - ya))); };
const FZ = 0.76;

export const CARAS_ABUELA = {
  neutra: E({ sup: 0.88, w: 0.14, cv: 0.008 }),
  sonrisa: E({ sup: 0.74, inf: 0.25, w: 0.22, cv: 0.075, mej: 0.7, cs: 0.035, ci: 0.06 }),
  asustada: E({ sup: 1.25, cs: 0.11, ci: 0.4, w: 0.1, cv: -0.035, ab: 0.07, rd: 0.7, y: -0.015 }),
  seria: E({ sup: 0.74, inf: 0.2, cs: -0.035, ci: -0.22, w: 0.17, cv: -0.042, ap: 1 }),
  quieta: E({ sup: 1.12, cs: 0.015, w: 0.24, cv: 0.052 }),
};

export function abuela() {
  const g = new THREE.Group(), R = azar(129), mpl = arcilla(PIEL);
  const camison = tela('#d9cdb4', { patron: 'lunares', p2: '#a99a82', rep: 2 }), panol = tela('#7d3b2c', { patron: 'cuadros', p2: '#c79a58', rep: 2 });
  const osc = tela('#2b2a33', { rep: 2, hilo: 5 }), ribete = tela('#57495a', { rep: 2 }), zap = fieltro('#3a2a24'), pies = [];
  for (const s of [-1, 1]) {
    mesh(tubo([V(s * 0.17, 0.7, 0), V(s * 0.18, 0.13, 0.01)], t => 0.11 - 0.035 * t, 12, 14), fieltro('#8d8274'), null, g);
    const p = grupo([s * 0.21, 0.09, 0.1], g, [0, s * 0.16, 0]); pies.push(p);
    mesh(esculpir(esfera(0.155, 32, 20), q => { q.z *= 1.55; q.y *= 0.6; }), zap, null, p);
  }
  const falda = torno(PERFIL, 96).rotateY(Math.PI);
  esculpir(falda, p => { const a = Math.atan2(p.z, p.x), k = clamp((1.55 - p.y) / 1.1); const f = 1 + 0.05 * k * Math.sin(a * 13); p.x *= f; p.z *= f * FZ; });
  mesh(falda, camison, null, g);
  const torso = grupo([0, TY, 0], g);
  const busto = torno([[0.05, -0.04], [0.35, -0.02], [0.37, 0.15], [0.39, 0.45], [0.42, 0.66], [0.34, 0.82], [0.17, 0.9], [0.05, 0.92]], 72).rotateY(Math.PI);
  esculpir(busto, p => { p.z *= 0.74; const a = Math.atan2(p.z, p.x), f = 1 + 0.016 * Math.sin(a * 9 + p.y * 8); p.x *= f; p.z *= f; });
  mesh(busto, camison, null, torso);
  for (const s of [-1, 1]) mesh(esfera(0.15, 28, 18), camison, [s * 0.35, 0.67, 0], torso, { s: [1.05, 0.95, 0.9] });
  // pañoleta: capa corta con punta adelante y atrás, nudo y dos colas
  const capa = torno([[0.17, 0.96], [0.3, 0.9], [0.44, 0.8], [0.52, 0.66], [0.55, 0.56]], 96).rotateY(Math.PI);
  esculpir(capa, p => { const az = Math.atan2(p.x, p.z), k = clamp((0.96 - p.y) / 0.4); p.y -= k * k * (0.3 * Math.exp(-az * az / 0.16) + 0.22 * Math.exp(-((Math.abs(az) - Math.PI) ** 2) / 0.4)); p.z *= 0.78 + 0.05 * k; const f = 1 + 0.025 * k * Math.sin(az * 16); p.x *= f * (1 + 0.14 * k); p.z *= f; });
  mesh(capa, panol, null, torso).material.side = THREE.DoubleSide;
  mesh(esfera(0.085, 20, 14), panol, [0, 0.47, 0.44], torso, { s: [1.1, 0.85, 0.8] });
  for (const s of [-1, 1]) mesh(tubo([V(s * 0.03, 0.45, 0.45), V(s * 0.1, 0.33, 0.46), V(s * 0.13, 0.2, 0.41)], t => 0.05 * (1 - t * 0.75), 14, 10, 0.45), panol, null, torso);
  mesh(tubo([V(0, 0.86, 0), V(0, 1.1, 0.06)], 0.12, 4, 20), mpl, null, torso);

  // ---------- cabeza ----------
  const cab = grupo([0, 1.25, 0.08], torso), c = grupo(null, cab); c.scale.setScalar(0.56);
  const mp = matPiel(PIEL), craneo = mesh(cabezaBase(PIEL, { nariz: 0.115 }), mp, null, c);
  for (const s of [-1, 1]) { const o = grupo([s * 0.97, -0.1, 0], c, [0, s * 0.35, 0]); mesh(esculpir(esfera(0.2, 32, 24), p => { p.x *= 0.45; p.x -= s * 0.1 * Math.exp(-((p.y * p.y + p.z * p.z) / 0.008)); }), arcilla('#d08f70'), null, o); mesh(esfera(0.045, 10, 8), metal(0xc9a24a, 0.3), [s * 0.03, -0.2, 0.04], o); }
  const ojos = [-1, 1].map(s => { const o = ojo(0.19, mp, { iris: '#241208' }); o.g.position.set(s * 0.35, 0, 0.745); o.g.rotation.y = s * 0.08; c.add(o.g); return o; });
  // arrugas: se apoyan sobre la piel real de la cabeza
  const rayo = new THREE.Raycaster(); craneo.updateMatrixWorld();
  const piel = (x, y) => { rayo.set(V(x, y, 3).applyMatrix4(craneo.matrixWorld), V(0, 0, -1).transformDirection(craneo.matrixWorld)); const h = rayo.intersectObject(craneo)[0]; return h ? V(x, y, craneo.worldToLocal(h.point).z + 0.004) : cara3(x, y); };
  const marr = arcilla('#9c6450', { rough: 0.8 }), arruga = (pts, r = 0.011) => linea(pts.map(([x, y]) => piel(x, y)), r, marr, c);
  g.updateMatrixWorld(true);
  arruga([[-0.34, 0.54], [-0.12, 0.575], [0.1, 0.56], [0.33, 0.535]]); arruga([[-0.24, 0.45], [0, 0.475], [0.25, 0.445]]);
  for (const s of [-1, 1]) {
    arruga([[s * 0.2, -0.235], [s * 0.34, -0.27], [s * 0.5, -0.215]], 0.01);
    arruga([[s * 0.62, 0.04], [s * 0.72, 0.075]], 0.01); arruga([[s * 0.62, -0.03], [s * 0.73, -0.045]], 0.01);
    arruga([[s * 0.17, -0.3], [s * 0.3, -0.46], [s * 0.335, -0.62]], 0.014);
  }
  const gris = pelos(0x4a4a4d, 0.55), cana = pelos(0x73706e, 0.5);
  const cj = (() => { const L = [-1, 1].map(s => { const q = grupo([s * 0.35, 0.3, 0.99], c); linea([V(-s * 0.18, -0.03, 0.02), V(0, 0.04, 0.012), V(s * 0.19, -0.045, -0.13)], 0.028, cana, q); return q; });
    return (sube = [0, 0], inc = [0, 0]) => L.forEach((q, i) => { q.position.y = 0.3 + sube[i]; q.rotation.z = inc[i] * (i ? 1 : -1); }); })();
  // pelo gris con raya al medio, tirante hasta el rodete
  // casquete propio de borde liso (el de personajes.js queda aserrado en la frente)
  mesh(paramet((u, v) => { const az = u * Math.PI * 2, pol = v * lerp(2.15, 0.73 + 0.22 * Math.sin(az) ** 2, suave(0.15, 0.75, Math.cos(az))); return sph(az, pol, 1.04); }, 96, 24), gris, null, c).material.side = THREE.DoubleSide;
  const nudo = V(0, 0.9, -0.62), L = [[], []];
  // borde de la frente: dos bandas desde la raya a las sienes, tapan el filo del casquete
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) L[j === 2 ? 1 : 0].push([[[0, 0.82], [0.32, 0.8], [0.6, 0.66], [0.82, 0.42], [0.95, 0.08]].map(([x, y]) => { const yy = y + j * 0.055 * (1 - x * 0.6), rr = 1.07 + j * 0.008; return V(s * x, yy, Math.sqrt(Math.max(0.01, rr * rr - x * x - yy * yy))); }), 0.062]);
  for (let i = 0; i < 110; i++) { const az = -Math.PI + i / 110 * 6.283, frente = Math.cos(az) > 0.45; const a = sph(az, frente ? 0.46 + Math.abs(Math.sin(az)) * 0.4 + R() * 0.05 : 1.5 + R() * 0.6, 1.045);
    const m1 = a.clone().lerp(nudo, 0.34).setLength(1.12 + R() * 0.05), m2 = a.clone().lerp(nudo, 0.72).setLength(1.15 + R() * 0.04); L[R() < 0.3 ? 1 : 0].push([[a, m1, m2, nudo.clone()], 0.06 + R() * 0.03]); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) L[i % 3 ? 0 : 1].push([[sph(s * 0.04, 0.3 + i * 0.05, 1.07), sph(s * (0.5 + i * 0.04), 0.62 + i * 0.03, 1.11), sph(s * (1.05 + i * 0.03), 1.0 + i * 0.04, 1.1), sph(s * 1.6, 1.25, 1.05)], 0.05]);
  for (const s of [-1, 1]) L[1].push([[sph(s * 0.95, 0.9, 1.08), sph(s * 1.12, 1.5, 1.14), sph(s * 1.02, 2.0, 1.12)], 0.03]);
  mechones(L[0], gris, c); mechones(L[1], cana, c);
  const rod = grupo([0, 1.08, -0.62], c); mesh(esfera(0.4, 40, 28), gris, null, rod);
  const rl = [[], []]; for (let i = 0; i < 34; i++) { const a0 = R() * 6.28, lat = R() * 2.4 - 1.2; const pt = k => V(Math.cos(lat + k * 0.2) * Math.cos(a0 + k), Math.sin(lat + k * 0.2), Math.cos(lat + k * 0.2) * Math.sin(a0 + k)).multiplyScalar(0.4); rl[i % 3 ? 0 : 1].push([[pt(0), pt(0.8), pt(1.6), pt(2.4)], 0.06]); }
  mechones(rl[0], gris, rod); mechones(rl[1], cana, rod);
  mesh(tubo([V(-0.55, 0.3, 0.1), V(0.55, -0.12, -0.05)], 0.028, 4, 8), fieltro('#3a2416'), null, rod);
  const labio = arcilla('#8f4a44', { rough: 0.55 }), hueco = new THREE.MeshStandardMaterial({ color: 0x3a0d10, roughness: 0.65 });
  const b = { neutra: curva(0.13, -0.55, 0.012, 0.024, labio, c), sonrisa: curva(0.23, -0.575, 0.085, 0.028, labio, c),
    asustada: mesh(esculpir(esfera(0.09, 24, 16), p => { p.y *= 1.2; p.z *= 0.4; }), hueco, cara3(0, -0.57, -0.02).toArray(), c, { cast: false }),
    seria: curva(0.17, -0.545, -0.045, 0.026, labio, c), quieta: curva(0.25, -0.565, 0.055, 0.028, labio, c) };

  // ---------- delantal ----------
  const mand = grupo(null, g), NU = 44, NV = 36, Y1 = 1.53, Y0 = 0.8, A = 1.12;
  let kb = -1;
  const punto = (u, v, k, off = 0) => {
    const az = (u - 0.5) * 2 * A * (1 - 0.1 * (1 - v)), y = lerp(Y1, Y0, v), d = clamp((1.55 - y) / 1.1);
    const r = radio(y) * (1 + 0.05 * d) + 0.04 + 0.012 * Math.sin(u * 31) * v * (1 - 0.8 * k) + off;
    const p = V(Math.sin(az) * r, y + 0.018 * Math.sin(u * 9) * v, Math.cos(az) * r * FZ);
    if (k > 0) for (const s of [-1, 1]) {
      if (llevado && llevado.i === (s > 0 ? 1 : 0)) continue;   // la mano ocupada no abulta
      const dx = (p.x - s * 0.2) / 0.19, dy = (y - 1.17 - s * 0.025) / 0.2, q = Math.exp(-((dx * dx + dy * dy) ** 2));
      p.z += k * q * (0.25 + 0.022 * Math.sin(p.x * 55) * Math.exp(-((dy + 0.35) ** 2) * 4)); p.x += k * q * 0.03 * s;
    }
    return p;
  };
  const pano = mesh(paramet((u, v) => punto(u, v, 0), NU, NV), osc, null, mand); pano.material.side = THREE.DoubleSide;
  const vivo = [0, 1, 2].map(() => mesh(new THREE.BufferGeometry(), ribete, null, mand));
  mesh(tubo([...Array(33)].map((_, i) => { const a = i / 32 * Math.PI * 2, r = radio(Y1) + 0.05; return V(Math.sin(a) * r, Y1, Math.cos(a) * r * FZ); }), 0.038, 64, 8), ribete, null, mand);
  const abultar = k => {
    if (Math.abs(k - kb) < 0.002) return; kb = k;
    const p = pano.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...punto(pano.userData.uv[i * 2], pano.userData.uv[i * 2 + 1], k).toArray());
    p.needsUpdate = true; pano.geometry.computeVertexNormals(); pano.geometry.computeBoundingSphere();
    [u => [u, 1], v => [0, v], v => [1, v]].forEach((f, j) => { vivo[j].geometry.dispose(); vivo[j].geometry = tubo([...Array(25)].map((_, i) => punto(...f(i / 24), k, 0.008)), 0.019, 48, 6); });
  };
  { const p = pano.geometry.attributes.position, uv = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let mu = 0, mv = 0, md = 9;
      for (let a = 0; a <= NU; a++) for (let q = 0; q <= NV; q++) { const t = punto(a / NU, q / NV, 0), d = (t.x - x) ** 2 + (t.y - y) ** 2 + (t.z - z) ** 2; if (d < md) { md = d; mu = a / NU; mv = q / NV; } }
      uv.push(mu, mv); } pano.userData.uv = uv; }
  // bolsillo cosido: puntadas claras en el ruedo
  const hilo = arcilla('#8a7d8c'), puntadas = [...Array(24)].map(() => mesh(esfera(0.009, 6, 5), hilo, null, mand, { cast: false, s: [1.9, 0.7, 0.7] }));

  // ---------- mechón negro que asoma por el ruedo ----------
  const negroP = new THREE.MeshPhysicalMaterial({ color: 0x050303, roughness: 0.4, sheen: 0.5, sheenColor: new THREE.Color(0x3a2a20) });
  const mech = grupo(null, mand); mech.visible = false;
  { const S = azar(7), Lm = []; for (let i = 0; i < 22; i++) { const x = (S() - 0.5) * 0.18, l = 0.09 + S() * S() * 0.27, lado = (S() - 0.4) * 0.15, o = (S() - 0.5) * 0.07;
      Lm.push(tubo([V(x * 0.7, 0.06, -0.05), V(x, -0.02, 0.032), V(x + lado * 0.5 + o, -l * 0.45, 0.04 + S() * 0.05), V(x + lado - o, -l * 0.8, 0.03 + S() * 0.06), V(x + lado * 1.3 + o * 2, -l, 0.05 + S() * 0.05)], t => 0.015 * (1 - t) + 0.0028, 18, 6)); }
    mesh(mergeGeometries(Lm), negroP, null, mech); }

  // ---------- brazos y manos ----------
  const brazos = [-1, 1].map(s => brazo(torso, [s * 0.38, 0.68, 0], { r: 0.135, mat: camison, piel: mpl, puno: tela('#bcae94', { rep: 1 }), tam: 0.6 }));
  // manos negras y peludas: van colgadas de la mano normal, así siguen cualquier pose
  const peludas = brazos.map((br, i) => {
    const m = manoPeluda({ tam: 1.18 }).mano, S = azar(31 + i); m.g.position.set(0, 0, 0); m.g.quaternion.identity();   // manoPeluda la deja puesta en su propio brazo
    const mpel = new THREE.MeshPhysicalMaterial({ color: PIEL, roughness: 0.6, sheen: 0.35, sheenColor: new THREE.Color(0x4a3a30) }), velloN = [];
    m.g.traverse(o => { if (!o.isMesh) return; const mt = o.material; if (mt.userData.piel) o.material = mpel; else { o.material = negroP; velloN.push(o); } });
    const Lp = []; for (let j = 0; j < 130; j++) { const a = S() * Math.PI * 2, z = -0.04 + S() * 0.3, n = V(Math.cos(a), Math.sin(a) * 0.55, 0), p = V(n.x * 0.19, n.y * 0.17, z), q = p.clone().addScaledVector(n, 0.07 + S() * 0.08); q.z += 0.03 + S() * 0.08; Lp.push(tubo([p, p.clone().lerp(q, 0.6).add(V(0, 0.02, 0)), q], t => 0.011 * (1 - t) + 0.0018, 5, 5)); }
    const largo = mesh(mergeGeometries(Lp), negroP, null, m.g); velloN.push(largo);
    const propias = br.mano.g.children.slice(); br.mano.g.add(m.g); m.g.visible = false;
    return { m, propias, mpel, velloN };
  });
  let kp = 0, kd = 0, llevado = null, kt = -1;
  const posar = () => {
    brazos.forEach((br, i) => {
      const s = i ? 1 : -1, k = suave(0, 1, kd), lleva = llevado && llevado.i === i;
      const a = lleva ? V(s * 0.74, 0.14, 0.34) : V(s * 0.66, -0.16, 0.2), h = V(s * 0.2, 1.17 - TY, 0.4);
      const F = a.clone().lerp(h, lleva ? 0 : k); F.z += lleva ? 0 : 0.28 * Math.sin(k * Math.PI);
      br.poner(F, { curva: lleva ? 1.15 : 0.35 + 0.3 * k, codo: [s * lerp(0.12, 0.3, lleva ? 0 : k), lerp(-0.02, -0.14, k), lerp(-0.1, 0.06, k)], dir: lleva ? [s * 0.1, -0.15, 1] : [lerp(s * 0.12, -s * 0.8, k), lerp(-1, -0.25, k), lerp(0.25, 0.3, k)], giro: lleva ? -s * 1.3 : 0 });
      const tapada = !lleva && kd > 0.88 && mand.visible;
      br.mano.g.visible = !tapada;
      peludas[i].m.dedos.forEach((_, j) => peludas[i].m.curvar(j, lleva ? 1 : 0.32));
      if (lleva) { llevado.o.position.copy(br.mano.g.position).add(V(0, -0.03, 0.09)); }
    });
    abultar(mand.visible ? suave(0.2, 1, kd) : 0);
    if (kb !== kt) { kt = kb; puntadas.forEach((m, i) => m.position.copy(punto(0.04 + i / 23 * 0.92, 0.9, kb, 0.01))); mech.position.copy(punto(0.66, 1, kb, 0.015)); }
  };
  const manosDelantal = (k = 1) => { kd = clamp(k); posar(); };
  const manosPeludas = (k = 1) => {
    kp = clamp(k);
    peludas.forEach(p => { p.propias.forEach(o => o.visible = kp < 0.02); p.m.g.visible = kp >= 0.02; p.mpel.color.set(PIEL).lerp(new THREE.Color(0x0b0706), suave(0, 0.7, kp)); p.velloN.forEach(o => o.visible = kp > 0.45); });
    brazos.forEach(br => br.mano.g.scale.setScalar(0.6));
  };
  const mechon = (k = 1) => { mech.visible = k > 0.01; mech.scale.set(0.5 + 0.5 * clamp(k), Math.max(0.01, clamp(k)), 0.5 + 0.5 * clamp(k)); };
  const delantal = (v = true) => { mand.visible = !!v; posar(); };
  const sostener = (o, i = 1) => { llevado = o ? { o, i } : null; if (o) torso.add(o); kb = -1; posar(); };
  const reposo = () => { kd = 0; posar(); manosPeludas(0); mechon(0); };
  const cara = (n = 'neutra', mira = [0, 0]) => {
    const P = CARAS_ABUELA[n] || CARAS_ABUELA.neutra, m = n === 'quieta' ? [0, 0] : mira;
    ojos.forEach(o => { o.abrir(P.sup); o.mirar(m[0], m[1]); }); cj([P.csI, P.csD], [-P.ciI, -P.ciD]);
    for (const q in b) b[q].visible = q === (CARAS_ABUELA[n] ? n : 'neutra');
  };
  cara(); reposo();
  return g.pj = { nombre: 'abuela', expresiones: CARAS_ABUELA, boca0: -0.55, labio: '#8f4a44', bocas: b, pies, cejas: cj, g, torso, cab, c, brazos, ojos,
    cara, reposo, delantal, manosDelantal, manosPeludas, mechon, sostener, respirar: t => { torso.position.y = TY + Math.sin(t * 1.7) * 0.008; } };
}

// ---------- farol de mano: origen en la argolla de arriba, cuelga hacia -y (alto ≈0.75) ----------
export function farolMano() {
  const g = new THREE.Group(), f = grupo([0, -0.74, 0], g), mm = metal(0x6d5330, 0.5), S = azar(3);
  mesh(torno([[0.01, 0], [0.17, 0], [0.18, 0.04], [0.11, 0.07], [0.13, 0.12], [0.01, 0.13]], 32), mm, null, f);
  mesh(torno([[0.14, 0.44], [0.16, 0.46], [0.07, 0.53], [0.05, 0.58], [0.065, 0.6], [0.01, 0.62]], 32), mm, null, f);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); mesh(tubo([V(c * 0.13, 0.11, s * 0.13), V(c * 0.17, 0.28, s * 0.17), V(c * 0.13, 0.46, s * 0.13)], 0.011, 12, 6), mm, null, f, { cast: false }); }
  mesh(new THREE.TorusGeometry(0.085, 0.013, 8, 32, Math.PI), mm, [0, 0.61, 0], f);
  mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 20), mm, [0, 0.72, 0], f);
  const vid = mesh(torno([[0.09, 0.12], [0.145, 0.22], [0.14, 0.34], [0.1, 0.45]], 32), new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }), null, f, { cast: false, recv: false });
  const gota = (r, h) => esculpir(esfera(r, 20, 16), p => { const k = p.y / r; if (k > 0) { p.x *= 1 - k * 0.8; p.z *= 1 - k * 0.8; p.y *= h; } p.y += r; });
  const fl = grupo([0, 0.17, 0], f);
  mesh(gota(0.044, 3.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.05, 0.25) }), null, fl, { cast: false, recv: false });
  mesh(gota(0.02, 2.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.8, 2.2) }), [0, 0.004, 0.04], fl, { cast: false, recv: false });
  const th = textura(128, 128, c => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,190,90,.8)'); q.addColorStop(.35, 'rgba(255,140,50,.22)'); q.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: th, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.position.y = 0.28; halo.scale.set(0.9, 1.05, 1); halo.userData.noZ = true; f.add(halo);
  const luz = new THREE.PointLight(0xffa452, 5, 9, 1.4); luz.position.set(0, 0.28, 0.22); f.add(luz);
  const llama = (k = 1, t = 0) => {
    k = clamp(k, 0, 1.4); const q = 1 + 0.07 * Math.sin(t * 8.3) + 0.045 * Math.sin(t * 13.7 + 1) + 0.03 * Math.sin(t * 3.9);
    luz.intensity = 5 * k * q; halo.material.opacity = clamp(0.7 * k * q); vid.material.opacity = 0.05 + 0.18 * clamp(k);
    fl.visible = k > 0.02; fl.scale.set(0.6 + 0.4 * k, (0.35 + 0.65 * k) * (1 + 0.07 * Math.sin(t * 9.4 + S())), 0.6 + 0.4 * k); fl.rotation.z = Math.sin(t * 6.1) * 0.05;
  };
  llama(1);
  return { g, llama, luz };
}

// ---------- platito de loza azul con el borde gastado: diámetro 0.7, base en y=0 ----------
export function platitoAzul() {
  const g = new THREE.Group(), S = azar(57);
  const mapa = textura(1024, 256, c => {
    c.fillStyle = '#2f5f9e'; c.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${S() < .5 ? '10,25,70' : '150,190,235'},${S() * .18})`; c.beginPath(); c.arc(S() * 1024, S() * 256, 2 + S() * 14, 0, 7); c.fill(); }
    // el borde del perfil cae en la franja media de la textura: saltaduras de loza blanca y óxido
    for (let i = 0; i < 150; i++) { const x = S() * 1024, y = 112 + (S() - .5) * 44, r = 3 + S() * S() * 20; for (const [k, col] of [[1.35, '#4a2a18'], [1, '#d8d0bc']]) { c.fillStyle = col; c.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, q = r * k * (0.5 + S() * 0.6); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.55); } c.fill(); } }
  });
  const loza = new THREE.MeshPhysicalMaterial({ map: mapa, roughness: 0.28, clearcoat: 0.8, side: THREE.DoubleSide });
  mesh(torno([[0.01, 0.012], [0.17, 0.012], [0.19, 0], [0.22, 0.012], [0.33, 0.085], [0.352, 0.105], [0.335, 0.122], [0.305, 0.108], [0.22, 0.052], [0.14, 0.04], [0.01, 0.04]], 96), loza, null, g);
  const ambar = new THREE.MeshPhysicalMaterial({ color: 0xd9870c, emissive: 0x6a3200, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.93 });
  ambar.userData.relieve = 0;
  const liq = mesh(torno([[0.001, 0], [0.9, 0], [1.0, -0.004], [0.985, 0.006], [0.9, 0.015], [0.5, 0.022], [0.001, 0.024]], 64), ambar, null, g, { cast: false });
  const chispas = [[-0.4, -0.25, 0.05], [-0.22, -0.42, 0.024], [0.35, 0.3, 0.018]].map(([x, z, r]) => { const m = mesh(esfera(1, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.1) }), null, g, { cast: false }); m.userData.q = [x, z, r]; return m; });
  const miel = (k = 1) => {
    k = clamp(k); liq.visible = k > 0.01; const y = lerp(0.043, 0.092, k), r = lerp(0.13, 0.276, k);
    liq.position.y = y; liq.scale.set(r, lerp(0.5, 1, k), r);
    chispas.forEach(m => { const [x, z, q] = m.userData.q; m.visible = liq.visible; m.position.set(x * r, y + 0.022, z * r); m.scale.set(q * r * 3, q * r, q * r * 2); });
  };
  miel(0);
  return { g, miel };
}
