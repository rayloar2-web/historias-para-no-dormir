// llano de noche (124): pasto que se mece, palma, luna con halo, niebla, luciérnagas y rancho chico con la ventana encendida
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, azar, clamp, mergeGeometries, uvMundo } from './base.js';
import { textura, madera, brillo } from './materiales.js';
import { punto, direccional, polvo, lucesDeToma } from './luces.js';

// ---------- texturas compartidas con set_rancho ----------
export function adobe({ base = '#9a6a45', rep = 1, seed = 41 } = {}) {
  const pinta = relieve => (c, W, H) => {
    const R = azar(seed); c.fillStyle = relieve ? '#999' : base; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * H, r = 30 + R() * 110, g = c.createRadialGradient(x, y, 0, x, y, r), k = R() < .5; g.addColorStop(0, relieve ? `rgba(${k ? '40,40,40' : '210,210,210'},.3)` : `rgba(${k ? '70,40,22' : '214,170,120'},.3)`); g.addColorStop(1, 'rgba(128,100,80,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() < .5 ? '30,16,8' : '235,200,150'},${R() * .3})`; c.fillRect(R() * W, R() * H, 1 + R() * 4, 1 + R() * 3); }
    c.lineWidth = 1.5; for (let i = 0; i < 1100; i++) { const x = R() * W, y = R() * H, a = R() * 6.28, l = 6 + R() * 18; c.strokeStyle = relieve ? 'rgba(220,220,220,.5)' : 'rgba(226,190,112,.45)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    // grietas ramificadas
    const grieta = (x, y, a, n, w) => { for (let k = 0; k < n; k++) { const x2 = x + Math.cos(a) * 17, y2 = y + Math.sin(a) * 17; c.lineWidth = w * (1 - k / n) + .6; c.strokeStyle = relieve ? '#111' : 'rgba(38,18,8,.85)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); if (!relieve) { c.lineWidth = 1; c.strokeStyle = 'rgba(240,205,160,.35)'; c.beginPath(); c.moveTo(x + 3, y + 1); c.lineTo(x2 + 3, y2 + 1); c.stroke(); } x = x2; y = y2; a += (R() - .5) * 1.1; if (w > 2 && R() < .14) grieta(x, y, a + (R() < .5 ? 1 : -1), n >> 1, w * .6); } };
    for (let i = 0; i < 11; i++) grieta(R() * W, R() * H, 1.57 + (R() - .5) * 2.4, 8 + (R() * 16 | 0), 2.5 + R() * 3);
    // desconchones: se ven los bloques
    for (let i = 0; i < 4; i++) { const x = R() * W, y = R() * H; c.save(); c.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * 6.283, r = 36 + R() * 34; c.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * .8); } c.clip(); c.fillStyle = relieve ? '#444' : '#6c4028'; c.fillRect(x - 110, y - 80, 220, 160); for (let f = -4; f < 4; f++) for (let j = -4; j < 4; j++) { c.fillStyle = relieve ? '#777' : `hsl(${18 + R() * 8},40%,${28 + R() * 12}%)`; c.fillRect(x + j * 48 + (f & 1) * 24, y + f * 24, 43, 19); } c.restore(); }
  };
  const map = textura(1024, 1024, pinta(false)), bump = textura(1024, 1024, pinta(true), false);
  for (const t of [map, bump]) t.repeat.set(rep, rep);
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 4, roughness: 0.96 });
}
export function paja({ base = '#7a6234', rx = 2, ry = 2, seed = 8 } = {}) {
  const t = textura(512, 512, (c) => {
    const R = azar(seed); c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3200; i++) { const x = R() * 512, y = R() * 512, l = 24 + R() * 60; c.strokeStyle = `hsl(${36 + R() * 14},${30 + R() * 30}%,${14 + R() * 44}%)`; c.lineWidth = 1 + R() * 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - .5) * 14, y + l); c.stroke(); }
    for (let y = 100; y < 512; y += 128) { const g = c.createLinearGradient(0, y - 30, 0, y + 12); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, y - 30, 512, 42); }
  });
  t.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, roughness: 0.95, side: THREE.DoubleSide });
}
// flecos de paja colgando a lo largo de un segmento a→b
export function flecos(parent, a, b, mat, { n = 160, largo = 0.45, seed = 5, r = 0.022 } = {}) {
  const R = azar(seed), geo = new THREE.ConeGeometry(r, 1, 5); geo.translate(0, -0.5, 0); geo.rotateX(0);
  const m = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const k = (i + R()) / n; o.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + (R() - .5) * .08, a[2] + (b[2] - a[2]) * k + (R() - .5) * .1); o.rotation.set((R() - .5) * .5, 0, Math.PI + Math.PI + (R() - .5) * .45); o.scale.set(1, largo * (0.5 + R()), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  m.castShadow = false; m.receiveShadow = true; parent.add(m); return m;
}
// pasto instanciado: matas de briznas; el viento va en el shader. donde(R) → [x,z,alto] | null
export function pasto(parent, n, donde, { seed = 12, color = 0x9ac4a0, emisivo = 0x0c201e } = {}) {
  const R = azar(seed), hojas = [];
  for (let h = 0; h < 6; h++) {
    const a = h * 1.05 + R(), inc = .12 + R() * .35, alto = .65 + R() * .35, ox = Math.cos(a) * .09, oz = Math.sin(a) * .09;
    const g = new THREE.PlaneGeometry(1, 1, 1, 4), p = g.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, w = .065 * (1 - v * .92) * p.getX(i) * 2, c = inc * v * v; p.setXYZ(i, ox + Math.cos(a) * c - Math.sin(a) * w, v * alto, oz + Math.sin(a) * c + Math.cos(a) * w); const l = .25 + .95 * v; col.push(l, l, l); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const nor = g.attributes.normal; for (let i = 0; i < nor.count; i++) { const v = V(nor.getX(i), Math.abs(nor.getY(i)) + 1.2, nor.getZ(i)).normalize(); nor.setXYZ(i, v.x, v.y, v.z); }
    hojas.push(g);
  }
  const u = { uT: { value: 0 }, uV: { value: 1 } };
  const mat = new THREE.MeshStandardMaterial({ color, emissive: emisivo, roughness: 0.85, vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform float uT, uV;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = instanceMatrix[3].xyz;
      float ola = sin(uT*1.7 - ip.x*.55 - ip.z*.3) * .7 + sin(uT*3.1 + ip.x*1.9 + ip.z*1.3) * .3;
      float alt = transformed.y * transformed.y;
      transformed.x += (ola + .45) * .2 * uV * alt; transformed.z += sin(uT*2.3 + ip.z) * .05 * uV * alt;`);
  };
  const m = new THREE.InstancedMesh(mergeGeometries(hojas), mat, n), o = new THREE.Object3D(), c = new THREE.Color();
  let i = 0;
  for (let intento = 0; i < n && intento < n * 4; intento++) {
    const d = donde(R); if (!d) continue;
    o.position.set(d[0], 0, d[1]); o.rotation.set(0, R() * 6.28, 0); const e = d[2]; o.scale.set(0.6 + e * 0.5, e, 0.6 + e * 0.5); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.setHSL(0.1 + R() * 0.12, 0.2, 0.72 + R() * 0.28)); i++;
  }
  m.count = i; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; parent.add(m);
  return { m, tic: (t, v = 1) => { u.uT.value = t; u.uV.value = v; } };
}

// {patio:true}: patio de tierra frente al rancho, camino, cerco, palmas, pasto en capas, árbol seco y cruz
export function llano(sc, { patio = false } = {}) {
  sc.background = new THREE.Color(0x0c1a3c); sc.fog = new THREE.FogExp2(0x2c4a7c, 0.014);
  const R = azar(124);
  const basico = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o });
  // ---------- cielo ----------
  const cielo = textura(64, 1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#081030'], [.28, '#132a62'], [.42, '#2c549a'], [.5, '#6c96c8'], [.56, '#2c4a7c'], [1, '#101e38']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
  mesh(new THREE.SphereGeometry(70, 48, 32), basico({ map: cielo, side: THREE.BackSide, color: new THREE.Color(1.15, 1.15, 1.2) }), null, sc, { cast: false, recv: false }).userData.noZ = true;
  const est = []; for (let i = 0; i < 420; i++) { const a = R() * 6.283, e = 0.05 + R() * R() * 1.2; est.push(Math.cos(a) * Math.cos(e) * 65, Math.sin(e) * 65, Math.sin(a) * Math.cos(e) * 65); }
  const gest = new THREE.BufferGeometry(); gest.setAttribute('position', new THREE.Float32BufferAttribute(est, 3));
  sc.add(new THREE.Points(gest, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 0.2, fog: false, transparent: true, opacity: 0.85 })));
  // ---------- luna con halo ----------
  const luna = grupo([-5, 13, -30], sc);
  const tl = textura(256, 256, (c) => { const r = azar(5); c.fillStyle = '#f4f1e2'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(130,140,165,${.08 + r() * .2})`; c.beginPath(); c.arc(r() * 256, r() * 256, 3 + r() * r() * 34, 0, 7); c.fill(); } });
  mesh(esfera(1.3, 48, 32), basico({ map: tl, color: new THREE.Color(1.7, 1.75, 1.85) }), null, luna, { cast: false, recv: false });
  const th = textura(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(230,240,255,.85)'); g.addColorStop(.18, 'rgba(180,205,255,.55)'); g.addColorStop(.45, 'rgba(110,150,230,.16)'); g.addColorStop(1, 'rgba(60,100,200,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: th, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.scale.setScalar(12); halo.userData.noZ = true; luna.add(halo);
  // ---------- suelo y horizonte ----------
  const tierra = textura(512, 512, (c) => { const r = azar(3); c.fillStyle = '#3c4a34'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(${r() < .5 ? '12,16,8' : '150,150,100'},${r() * .35})`; c.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 5); } });
  tierra.repeat.set(9, 9);
  mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ map: tierra, roughness: 1 }), [0, 0, 0], sc, { r: [-Math.PI / 2, 0, 0], cast: false });
  // matas y arbolitos lejanos en silueta (fondo)
  const camino = z => 0.5 * Math.sin(z * 0.22) - 0.05 * z;
  const lejos = new THREE.MeshBasicMaterial({ color: 0x14264a });
  for (let i = 0; i < 46; i++) { const x = -34 + i * 1.5 + R() * 1.5, z = -27 - R() * 8, r = 0.5 + R() * R() * 1.7; mesh(esculpir(esfera(r, 18, 12), p => p.multiplyScalar(1 + .22 * Math.sin(p.x * 7) * Math.sin(p.y * 6 + p.z * 5))), lejos, [x, r * 0.35, z], sc, { s: [1.4, 0.8, 0.6], cast: false }); }
  const hierba = pasto(sc, patio ? 6500 : 5000, (r) => {
    if (patio) {
      const cerca = r() < 0.6, x = cerca ? -9 + r() * 18 : -18 + r() * 36, z = cerca ? -7 + r() * 19 : -24 + r() * 37;
      if (Math.abs(x) < 3.4 + 0.4 * Math.sin(z * 2.1) && z > 0.5) return Math.abs(x) > 1.15 && z > 8 && z < 10.5 && r() < 0.25 ? [x, z, 0.3 + r() * 0.3] : null;   // patio
      if (Math.abs(x - camino(z)) < 0.75) return null;
      return [x, z, z > -7 && z < 0.5 ? 0.9 + r() * 1.0 : 0.6 + r() * r() * 0.9];
    }
    const cerca = r() < 0.55, x = cerca ? -9 + r() * 18 : -18 + r() * 36, z = cerca ? -7 + r() * 20 : -24 + r() * 37;
    if (Math.abs(x) < 3 && z > -2.3 && z < 2.6) return null;             // rancho
    const frente = x > -4 && x < 2.2 && z > 1.5;                          // corredor de cámara hacia la ventana
    return [x, z, frente ? 0.35 + r() * 0.45 : 0.65 + r() * r() * 0.9];
  });
  // ---------- palma ----------
  const palma = grupo([4.2, 0, -2], sc);
  const corteza = madera('#6a5138', { rug: 0.9 });
  const eje = [V(0, 0, 0), V(-0.05, 2.5, 0), V(-0.35, 5.2, 0.05), V(-0.95, 7.7, 0.1)];
  mesh(tubo(eje, t => 0.34 - 0.15 * t + 0.028 * Math.pow(Math.abs(Math.sin(t * 90)), 0.4) + 0.12 * Math.max(0, 0.1 - t) * 8, 140, 16), corteza, null, palma);
  const copa = grupo([-0.95, 7.7, 0.1], palma);
  const mhoja = new THREE.MeshStandardMaterial({ color: 0x3f7052, emissive: 0x0a1c18, roughness: 0.75, side: THREE.DoubleSide });
  const hoja = (largo, sube, seed) => {
    const r = azar(seed), pts = []; const P = u => V(u * largo, sube * Math.sin(u * 2.2) - u * u * u * 1.5, 0);
    for (let i = 1; i < 30; i++) { const u = i / 30, l = (0.25 + Math.sin(u * 3.0) * 0.95) * (0.85 + r() * 0.3), a = P(u - 0.022), b = P(u + 0.022);
      for (const s of [-1, 1]) { const punta = P(u + 0.02 + l / largo * 0.45); punta.z = s * l * 0.72; punta.y -= l * 0.55; pts.push(a, b, punta); } }
    const g = new THREE.BufferGeometry().setFromPoints(pts); g.computeVertexNormals();
    const h = grupo(null, copa); mesh(g, mhoja, null, h, { cast: false });
    mesh(tubo([P(0), P(.33), P(.66), P(1)], t => 0.06 * (1 - t) + 0.008, 24, 6), corteza, null, h, { cast: false }); return h;
  };
  const hojas = [];
  for (let i = 0; i < 9; i++) { const h = hoja(2.7 + R() * 0.8, 0.45 + (i % 3) * 0.55, 30 + i), a = i / 9 * 6.283 + 0.25; h.rotation.set((R() - .5) * .3, a, 0); hojas.push({ h, a, f: R() * 6 }); }
  for (let i = 0; i < 5; i++) mesh(esfera(0.17, 16, 12), corteza, [Math.cos(i * 1.3) * 0.22, -0.18 - (i % 2) * .14, Math.sin(i * 1.3) * 0.22], copa);
  // ---------- rancho chico ----------
  const rancho = grupo(null, sc), mpar = adobe({ base: '#a5785a', rep: 1 });
  const muro = new THREE.BoxGeometry(5, 3.6, 3.5); muro.translate(0, 1.8, 0); uvMundo(muro, 0.3); mesh(muro, mpar, null, rancho);
  const hast = new THREE.Shape(); hast.moveTo(-1.75, 3.6); hast.lineTo(1.75, 3.6); hast.lineTo(0, 5.05); hast.closePath();
  const gh = new THREE.ExtrudeGeometry(hast, { depth: 0.14, bevelEnabled: false }); uvMundo(gh, 0.3);
  for (const x of [-2.5, 2.36]) mesh(gh, mpar, [x, 0, 0], rancho, { r: [0, Math.PI / 2, 0] });
  const mtecho = paja({ base: '#8a7240', rx: 2, ry: 1 });
  for (const s of [-1, 1]) {
    const g = paramet((u, v) => V(-2.95 + u * 5.9, 5.22 - v * 1.85 + 0.05 * Math.sin(u * 37) * v + 0.07 * Math.sin(v * 3.14), s * (v * 2.32)), 40, 10, 1, 1);
    mesh(g, mtecho, null, rancho);
    flecos(rancho, [-2.95, 3.42, s * 2.3], [2.95, 3.42, s * 2.3], mtecho, { n: 420, largo: 0.3, seed: 7 + s, r: 0.022 });
  }
  mesh(tubo([V(-3.02, 5.22, 0), V(0, 5.28, 0), V(3.02, 5.22, 0)], 0.14, 40, 10), mtecho, null, rancho);
  const mmad = madera('#5a3620', { rug: 0.75 });
  for (const x of [-2.5, 2.5]) mesh(tubo([V(x, 0, 1.75), V(x, 3.55, 1.77)], 0.11, 10, 10), mmad, null, rancho);
  // puerta cerrada
  const puerta = grupo([0.615, 0, 1.79], rancho);
  for (let i = 0; i < 4; i++) mesh(caja(0.27, 2.55, 0.09, 0.025), mmad, [0.135 + i * 0.285, 1.3, 0], puerta);
  for (const y of [0.5, 2.1]) mesh(caja(1.15, 0.14, 0.06, 0.02), mmad, [0.565, y, 0.07], puerta);
  const adentro = mesh(new THREE.PlaneGeometry(1.15, 2.55), basico({ color: new THREE.Color(0.75, 0.36, 0.13) }), [1.18, 1.3, 1.753], rancho, { cast: false, recv: false });
  const raya = mesh(new THREE.PlaneGeometry(1.12, 0.07), basico({ color: new THREE.Color(2.6, 1.5, 0.6) }), [1.18, 0.035, 1.842], rancho, { cast: false, recv: false });
  adentro.visible = raya.visible = false; adentro.userData.noZ = true;
  // ventana encendida (con o sin la siluetita de Pulga)
  const vidrio = sil => textura(256, 256, (c) => {
    const g = c.createRadialGradient(170, 170, 10, 128, 140, 210); g.addColorStop(0, '#ffe2a0'); g.addColorStop(.55, '#f0a048'); g.addColorStop(1, '#8a4418'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    if (!sil) return; c.fillStyle = '#2a1206';
    c.beginPath(); c.ellipse(96, 140, 48, 50, 0, 0, 7); c.fill();                                   // pelo
    c.beginPath(); c.moveTo(52, 140); c.quadraticCurveTo(38, 205, 66, 196); c.lineTo(126, 196); c.quadraticCurveTo(154, 205, 140, 140); c.fill();
    c.beginPath(); c.moveTo(48, 256); c.quadraticCurveTo(56, 190, 96, 188); c.quadraticCurveTo(140, 190, 150, 256); c.fill();
  });
  const conSil = vidrio(true), sinSil = vidrio(false);
  const mv = basico({ map: conSil });
  mesh(new THREE.PlaneGeometry(1.1, 1.1), mv, [-1, 2, 1.765], rancho, { cast: false, recv: false });
  for (const s of [-1, 1]) { mesh(caja(1.36, 0.13, 0.14, 0.03), mmad, [-1, 2 + s * 0.6, 1.8], rancho); mesh(caja(0.13, 1.3, 0.14, 0.03), mmad, [-1 + s * 0.6, 2, 1.8], rancho); }
  mesh(caja(0.05, 1.1, 0.05, 0.015), mmad, [-1, 2, 1.8], rancho); mesh(caja(1.1, 0.05, 0.05, 0.015), mmad, [-1, 2, 1.8], rancho);
  const tg = textura(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,175,80,.8)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const mg = basico({ map: tg, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = mesh(new THREE.PlaneGeometry(3, 3), mg, [-1, 2, 1.95], rancho, { cast: false, recv: false });
  const charco = mesh(new THREE.PlaneGeometry(3, 3.2), mg, [-1, 0.04, 3.2], rancho, { r: [-Math.PI / 2, 0, 0], cast: false, recv: false });
  glow.userData.noZ = charco.userData.noZ = true;
  const luzV = punto(sc, 0xffa048, 0, [-1, 2, 2.7], 9);
  // ---------- patio, camino, cerco, palmas, árbol seco y cruz ----------
  let arbol = null, cruz = null;
  if (patio) {
    const td = textura(512, 512, (c) => { const r = azar(17); c.clearRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 256, 120, 256, 256, 256); g.addColorStop(0, 'rgba(128,96,66,1)'); g.addColorStop(.72, 'rgba(112,86,60,.95)'); g.addColorStop(1, 'rgba(90,76,54,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 7000; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 215; c.fillStyle = `rgba(${r() < .5 ? '40,24,12' : '205,180,140'},${r() * .3})`; c.beginPath(); c.arc(256 + Math.cos(a) * q, 256 + Math.sin(a) * q, 0.6 + r() * r() * 2, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(50,30,16,.35)'; c.lineWidth = 1; for (let i = 0; i < 160; i++) { let x = 80 + r() * 350, y = 80 + r() * 350; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) c.lineTo(x += (r() - .5) * 22, y += (r() - .5) * 22); c.stroke(); } });
    const mt = new THREE.MeshStandardMaterial({ map: td, transparent: true, roughness: 1, depthWrite: false });
    mesh(new THREE.PlaneGeometry(9, 15), mt, [0, 0.008, 5], sc, { r: [-Math.PI / 2, 0, 0], cast: false });
    for (let z = -1.5, i = 0; z > -26; z -= 1.5, i++) mesh(new THREE.PlaneGeometry(2.3, 2.6), mt, [camino(z), 0.012 + (i % 2) * 0.003, z], sc, { r: [-Math.PI / 2, 0, 0], cast: false });
    const mc = madera('#6e4e34', { rug: 0.85 });
    for (const [z0, paso] of [[-8, 1.7]]) for (let i = -9; i <= 9; i++) {
      const x = camino(z0) + i * paso + (i < 0 ? -0.4 : 0.4); if (!i) continue;
      mesh(tubo([V(x, 0, z0), V(x + (R() - .5) * .14, 1.0, z0), V(x + (R() - .5) * .2, 2.0, z0)], t => 0.13 - 0.04 * t, 8, 8), mc, null, sc);
      if (Math.abs(i) < 9 && i !== -1) for (const y of [1.15, 1.75]) mesh(tubo([V(x, y, z0 + .1), V(x + paso / 2, y - 0.08 + (R() - .5) * .1, z0 + .1), V(x + paso, y, z0 + .1)], 0.05, 10, 6), mc, null, sc);
    }
    for (const [x, z, k] of [[-5.6, -13, 0.95], [7.5, -19, 1.1], [-10, -22, 0.8]]) { const p = palma.clone(); p.position.set(x, 0, z); p.scale.setScalar(k); p.rotation.y = x; sc.add(p); }
    const ms = madera('#3c2c24', { rug: 0.9 });
    arbol = grupo(null, sc); const rama = (a, b, c, r0) => mesh(tubo([V(...a), V(...b), V(...c)], t => r0 * (1 - 0.75 * t) + 0.015, 24, 10), ms, null, arbol);
    rama([0, 0, 0], [0.15, 2.2, 0], [-0.1, 4.2, 0], 0.34); rama([0.1, 2.3, 0], [1.1, 3.3, 0.1], [1.5, 4.9, 0.1], 0.17); rama([0, 3.1, 0], [-1.0, 3.9, 0], [-1.5, 5.2, -0.1], 0.14); rama([-0.1, 4.1, 0], [0.4, 4.9, 0], [0.2, 5.9, 0], 0.09); rama([1.2, 3.6, 0.1], [1.9, 3.9, 0.1], [2.3, 3.7, 0.1], 0.07); rama([-1.05, 3.95, 0], [-1.8, 4.0, 0], [-2.1, 4.6, 0], 0.06);
    cruz = grupo(null, sc);
    mesh(caja(0.2, 2.1, 0.14, 0.03), mc, [0, 1.0, 0], cruz, { r: [0, 0, 0.04] }); mesh(caja(1.15, 0.19, 0.14, 0.03), mc, [-0.02, 1.55, 0.02], cruz, { r: [0, 0, -0.05] });
    for (let i = 0; i < 7; i++) mesh(esculpir(esfera(0.2 + R() * 0.1, 14, 10), p => p.multiplyScalar(1 + 0.2 * Math.sin(p.x * 23) * Math.sin(p.z * 19))), ms, [-0.5 + i * 0.17, 0.08, 0.12 + R() * 0.25], cruz, { s: [1, 0.6, 1] });
    arbol.visible = cruz.visible = false;
  }
  // ---------- niebla en capas ----------
  const tn = textura(1024, 128, (c) => { const r = azar(9); for (let i = 0; i < 140; i++) { const x = r() * 1024, y = 80 + (r() - .5) * 40, w = 40 + r() * 100; for (const dx of [0, -1024, 1024]) { const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, w); g.addColorStop(0, 'rgba(255,255,255,.11)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.save(); c.translate(x + dx, y); c.scale(1, .34); c.translate(-x - dx, -y); c.fillRect(x + dx - w, y - w, w * 2, w * 2); c.restore(); } } });
  const nieblas = [[-22, 4.6, 0.85], [-13, 3.0, 0.7], [-6, 2.0, 0.5], [6, 1.0, 0.2]].map(([z, h, op], i) => {
    const t = tn.clone(); t.needsUpdate = true; t.repeat.set(1.3, 1);
    const m = mesh(new THREE.PlaneGeometry(56, h), basico({ map: t, color: 0x8fb4ea, transparent: true, opacity: op, depthWrite: false }), [0, h * 0.36, z], sc, { cast: false, recv: false });
    m.userData.noZ = true; return { m, t, op, v: (i % 2 ? -1 : 1) * (0.008 + i * 0.003) };
  });
  // ---------- luciérnagas y polen ----------
  const luci = []; for (let i = 0; i < 26; i++) { const m = brillo(0xc8ff60, 3), o = mesh(esfera(0.028, 8, 6), m, null, sc, { cast: false }); luci.push({ o, m, p: [-7 + R() * 14, 0.5 + R() * 2.2, -9 + R() * 14], f: R() * 6.28, v: 0.4 + R() * 0.6 }); }
  const pol = polvo(sc, 140, [-6, 0.3, -6], [6, 5, 8], 0xbcd4ff, 0.03);
  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0x86a8ee, 0x1c2a1c, 1.35); sc.add(hemi);
  const sol = direccional(sc, 0x9cc0ff, 1.7, [-6, 9, 7], [0, 1.5, -2]); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -6, near: 1, far: 34 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  const contra = direccional(sc, 0x6e96ff, 1.8, [-5, 13, -30], [0, 2, 0]);
  const cieloRojo = textura(64, 1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#2a0c16'], [.28, '#6a1c1c'], [.42, '#b84420'], [.5, '#f49a44'], [.56, '#8a3a22'], [1, '#2a100c']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
  const domo = sc.children.find(m => m.isMesh && m.geometry.parameters?.radius === 70), mluna = luna.children[0].material;
  let rojo = false;
  const ocaso = v => { if (v === rojo) return; rojo = v;
    domo.material.map = v ? cieloRojo : cielo; sc.background.set(v ? 0x2a0c16 : 0x0c1a3c); sc.fog.color.set(v ? 0x8a3a24 : 0x2c4a7c);
    hemi.color.set(v ? 0xd87850 : 0x86a8ee); hemi.groundColor.set(v ? 0x2c140c : 0x1c2a1c); sol.color.set(v ? 0xff9a5a : 0x9cc0ff); contra.color.set(v ? 0xff6a2a : 0x6e96ff);
    mluna.color.setRGB(...(v ? [2.2, 0.9, 0.35] : [1.7, 1.75, 1.85])); halo.material.color.set(v ? 0xff7030 : 0xffffff);
    hierba.m.material.color.set(v ? 0xd8904a : 0x9ac4a0); hierba.m.material.emissive.set(v ? 0x240a04 : 0x0c201e); lejos.color.set(v ? 0x3a1410 : 0x14264a);
    nieblas.forEach(n => n.m.material.color.set(v ? 0xe0885a : 0x8fb4ea)); };
  const ponerRancho = (x = 0, z = 0, ry = 0, k = 1) => { rancho.position.set(x, 0, z); rancho.rotation.y = ry; rancho.scale.setScalar(k); };
  const toma = lucesDeToma(sc);

  // estado(t,{viento 1, ventana 0..1 (def 1), silueta true, niebla 0..1 (def 1), luciernagas 0..1, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { viento = 1, ventana = 1, silueta = true, niebla = 1, luciernagas = 1, puerta: ab = 0, rendija = 0 } = o;
    ocaso(!!o.ocaso); puerta.rotation.y = -1.9 * ab; adentro.visible = ab > 0.01; raya.visible = rendija > 0.01; raya.scale.x = rendija;
    rancho.updateMatrixWorld(true); luzV.position.set(-1, 2, 2.7).applyMatrix4(rancho.matrixWorld);
    hierba.tic(t, viento);
    hojas.forEach(q => { q.h.rotation.z = Math.sin(t * 1.3 + q.f) * 0.05 * viento; q.h.rotation.y = q.a + Math.sin(t * 0.9 + q.f) * 0.035 * viento; });
    const f = 1 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 14.7) + 0.03 * Math.sin(t * 4.3);
    mv.map = silueta ? conSil : sinSil; mv.color.setScalar((0.05 + 1.35 * ventana) * f); mg.opacity = 0.55 * ventana * f; luzV.intensity = 16 * ventana * f;
    nieblas.forEach(n => { n.t.offset.x = t * n.v; n.m.material.opacity = n.op * niebla; });
    luci.forEach(l => { l.o.position.set(l.p[0] + Math.sin(t * 0.5 * l.v + l.f) * 0.5, l.p[1] + Math.sin(t * 0.8 * l.v + l.f * 2) * 0.3, l.p[2] + Math.cos(t * 0.4 * l.v + l.f) * 0.4); const p = Math.max(0, Math.sin(t * 1.6 * l.v + l.f * 3)); l.m.emissiveIntensity = 7 * p * luciernagas; l.o.visible = p * luciernagas > 0.05; });
    pol(t); toma(o);
  };
  estado(0);
  return { estado, rancho, ventana: V(-1, 2, 1.8), palma, luna, hierba, ponerRancho, arbol, cruz };
}
