// rancho de la abuela (129): adobe rosado gastado, chico, ristras, malvones, farol en el alero, monte encima. Dos lugares: 'frente' y 'adentro'.
// Todo función pura de t. Cámara far ≥160. Las paredes de 'adentro' y el fondo de noche se ven de un solo lado (la cámara puede salirse del cuarto).
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, azar, clamp, lerp, suave, mergeGeometries, uvMundo } from './base.js';
import { textura, madera, tela, retazos } from './materiales.js';
import { punto, direccional, foco, polvo, lucesDeToma } from './luces.js';
import { adobe, paja, flecos, pasto } from './set_llano.js';
import { sueloReflejo } from './realce.js';
import { farolMano } from './abuela.js';
import { huellas as pisadas } from './pombero.js';

const PI = Math.PI, TAU = PI * 2;
const DW = 2.0, DH = 4.5;                        // hoja de la puerta (los dos lugares)
const FX = -1.5;                                 // centro de la puerta en 'frente' (pared z=0)
const VX = 1.6, VW = 2.2, VY0 = 1.35, VY1 = 3.85; // ventana de 'frente'
const AX = -0.6, AZ = -3.6;                      // puerta de 'adentro'
const CHARCO = [-0.4, 3.9, 2.3, 1.7];            // x, z, radios

export function setAbuela(sc) {
  const R = azar(12907), rr = (a, b) => a + R() * (b - a);
  const std = o => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  const basico = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  const sinZ = m => { m.userData.noZ = true; return m; };
  const plano = (w, h, mat, p, parent, r) => mesh(new THREE.PlaneGeometry(w, h), mat, p, parent, { cast: false, recv: false, r });
  sc.background = new THREE.Color(0x0d2038); sc.fog = new THREE.FogExp2(0x1b3a58, 0.016);
  const radial = textura(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 'rgba(255,255,255,.9)'], [.25, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const resplandor = (parent, p, k, color, op = 0.6) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(...p); s.scale.setScalar(k); s.userData.noZ = true; parent.add(s); return s; };
  const bloque = (parent, x0, x1, y0, y1, z0, z1, mat) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); uvMundo(g, 0.27); return mesh(g, mat, null, parent); };

  // ---------- materiales ----------
  const mmad = madera('#7a5034', { rug: 0.75 }), mmad2 = madera('#4a3024', { rug: 0.85 }), mmad3 = madera('#9a6c40', { rug: 0.7 });
  [mmad, mmad2, mmad3].forEach(m => m.emissive.set(0x080608));
  const muroF = adobe({ base: '#bd7a70', rep: 1, seed: 61 }); muroF.bumpScale = 2.5; muroF.emissive.set(0x100608);
  const muroA = adobe({ base: '#c4847a', rep: 1, seed: 67 }); muroA.bumpScale = 2;
  const zocalo = adobe({ base: '#7c4448', rep: 1, seed: 62 });
  const mpaja = paja({ base: '#8a7444', rx: 3, ry: 1, seed: 63 }); mpaja.emissive.set(0x08080a);
  const hierro = std({ color: 0x4c4e56, metalness: 0.75, roughness: 0.4, emissive: 0x0c0e14 });
  const barro = std({ color: 0xa4522e, roughness: 0.5, emissive: 0x140804 });
  const lana = std({ color: 0xd8ccb0 });

  // ---------- puerta de tablas, bisagra a la izquierda; el grupo queda en la bisagra ----------
  const puertaDe = (parent, cx, z, bajo) => {
    const h = grupo([cx - DW / 2, 0, z], parent);
    for (let i = 0; i < 5; i++) mesh(caja(DW / 5 - 0.012, DH - bajo - (i % 2) * .03, 0.12, 0.025), i % 2 ? mmad : mmad3, [DW / 10 + i * DW / 5, bajo + (DH - bajo) / 2 - 0.015, -0.07], h);
    mesh(caja(DW - 0.02, DH - bajo - 0.08, 0.04, 0.012), mmad2, [DW / 2, bajo + (DH - bajo) / 2 - 0.02, -0.115], h);
    for (const f of [0.012, -0.15]) {
      for (const y of [0.8, 3.7]) { mesh(caja(DW - 0.15, 0.17, 0.04, 0.015), mmad2, [DW / 2, y, f], h); for (let i = 0; i < 6; i++) mesh(esfera(0.035, 8, 6), hierro, [0.2 + i * 0.32, y, f + Math.sign(f + 0.07) * 0.03], h); }
      mesh(caja(0.14, 3.0, 0.035, 0.012), mmad2, [DW / 2, 2.25, f], h, { r: [0, 0, -0.56] });
      mesh(caja(0.24, 0.42, 0.035, 0.03), hierro, [DW - 0.28, 2.05, f + Math.sign(f + 0.07) * 0.02], h);
      mesh(new THREE.CircleGeometry(0.05, 16), basico({ color: 0x020202 }), [DW - 0.28, 2.12, f + Math.sign(f + 0.07) * 0.042], h, { cast: false, r: [0, f > -0.07 ? 0 : PI, 0] });
      mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 24), hierro, [DW - 0.28, 1.72, f + Math.sign(f + 0.07) * 0.05], h);
    }
    return h;
  };
  const marco = (parent, cx, z, prof) => {
    for (const s of [-1, 1]) mesh(caja(0.2, DH + 0.1, prof, 0.04), mmad2, [cx + s * (DW / 2 + 0.11), DH / 2 + 0.05, z], parent);
    mesh(caja(DW + 0.6, 0.26, prof + 0.04, 0.05), mmad2, [cx, DH + 0.14, z], parent);
  };

  // ---------- cadena: del marco (F) a la hoja; cadena 1 puesta, 0 colgando ----------
  const cadenaDe = (parent, cx, zBis, dir) => {   // dir: hacia dónde abre la hoja en z (+1 hacia +z)
    const H = V(cx - DW / 2, 0, zBis), y = dir > 0 ? 2.5 : 2.08, F = dir > 0 ? V(cx + DW / 2 + 0.1, y, zBis + 0.3) : V(cx + DW / 2 + 0.02, y, zBis - 0.34);
    const local = dir > 0 ? V(DW - 0.08, y, 0.08) : V(DW - 0.25, y, -0.2);   // de frente va por la cara de adentro: la puerta cerrada la tapa
    const enHoja = a => V(H.x + local.x * Math.cos(a) - local.z * Math.sin(a) * dir, y, H.z + local.x * Math.sin(a) * dir + local.z * Math.cos(a));
    const L = enHoja(0.8).distanceTo(F) + 0.04, N = Math.ceil(L / 0.125);
    const geo = new THREE.TorusGeometry(0.066, 0.023, 8, 16); geo.scale(1.35, 1, 1);
    const m = std({ color: 0xaab0bc, metalness: 0.75, roughness: 0.32, emissive: 0x181a20 });
    const links = Array.from({ length: N }, () => mesh(geo, m, null, parent));
    const placa = mesh(caja(0.16, 0.3, 0.07, 0.025), hierro, [F.x + 0.03, F.y, F.z - 0.06 * dir * (dir > 0 ? 1 : -1)], parent);
    const tope = mesh(esfera(0.075, 12, 10), m, null, parent);
    const ex = V(1, 0, 0), q = new THREE.Quaternion();
    return (ang, k) => {
      const P = enHoja(ang), cuelga = F.clone().add(V(-0.06, -L, 0.03 * dir));
      const E = dir > 0 ? cuelga.clone().lerp(P, k) : V(cx + 0.25, y, zBis - 0.21); if (dir > 0 && k > 0 && k < 1) E.z += 0.2 * dir * Math.sin(k * PI);
      const d = F.distanceTo(E), panza = dir > 0 ? Math.sqrt(Math.max(0, L * L - d * d)) * 0.42 * k : 0.07;
      const c = new THREE.QuadraticBezierCurve3(F.clone(), F.clone().lerp(E, 0.5).add(V(0, -panza * (dir > 0 ? 1.4 : 0.5), (dir > 0 ? 0.3 : -0.08) * k)), E);
      links.forEach((l, i) => { const u = (i + 0.5) / N; l.position.copy(c.getPoint(u)); q.setFromUnitVectors(ex, c.getTangent(u).normalize()); l.quaternion.copy(q); l.rotateX(i % 2 ? PI / 2 : 0.15); });
      tope.position.copy(E);
      for (const o of [...links, tope, placa]) o.visible = dir > 0 || k > 0.5;   // de afuera solo se ve puesta
      return enHoja(ang);
    };
  };
  const angulo = (puerta, cadena) => Math.min(clamp(puerta) * 1.9, lerp(1.9, 0.8, clamp(cadena)));

  // ---------- malvones, ristras, sillas ----------
  const hojaM = std({ color: 0x3f7a48, roughness: 0.7, emissive: 0x06180c, side: THREE.DoubleSide });
  const flor = std({ color: 0xd8283a, roughness: 0.55, emissive: 0x38060a });
  const gDisco = esculpir(esfera(1, 14, 10), p => { p.y *= 0.22; const a = Math.atan2(p.z, p.x), k = 1 + 0.12 * Math.sin(a * 7); p.x *= k; p.z *= k; });
  const gPetalo = esculpir(esfera(1, 10, 8), p => { p.y *= 0.55; });
  const malvon = (parent, x, y, z, k, seed) => {
    const r = azar(seed), g = grupo([x, y, z], parent); g.scale.setScalar(k);
    mesh(torno([[0.02, 0], [0.22, 0.02], [0.3, 0.42], [0.35, 0.44], [0.35, 0.52], [0.28, 0.52], [0.02, 0.46]], 24), barro, null, g);
    for (let i = 0; i < 38; i++) { const a = r() * TAU, d = r() * 0.38; mesh(gDisco, hojaM, [Math.cos(a) * d, 0.55 + r() * 0.34 - d * 0.35, Math.sin(a) * d], g, { s: 0.08 + r() * 0.06, r: [(r() - .5), r() * 6, (r() - .5)] }); }
    for (let f = 0; f < 5; f++) { const a = f * 1.4 + r(), d = 0.08 + r() * 0.24, cx = Math.cos(a) * d, cz = Math.sin(a) * d + 0.05, cy = 0.98 + r() * 0.2;
      mesh(tubo([V(cx * 0.4, 0.55, cz * 0.4), V(cx, cy, cz)], 0.013, 4, 5), hojaM, null, g);
      for (let i = 0; i < 11; i++) mesh(gPetalo, flor, [cx + (r() - .5) * .15, cy + (r() - .3) * .09, cz + (r() - .5) * .15], g, { s: 0.046 }); }
    return g;
  };
  const aji = std({ color: 0xb42a18, roughness: 0.38, emissive: 0x200402 }), choclo = std({ color: 0xd8a030, emissive: 0x1c1002 }), ajo = std({ color: 0xe6dcc4 });
  const gAji = esculpir(esfera(1, 10, 10), p => { p.x *= 0.26; p.z *= 0.26; if (p.y < 0) p.x += 0.2 * p.y * p.y; });
  const ristra = (parent, x, y, z, mat, largo, seed, esAji = true) => {
    const r = azar(seed), g = grupo([x, y, z], parent);
    mesh(tubo([V(0, 0, 0), V(0, -largo, 0)], 0.014, 2, 5), mmad2, null, g);
    for (let i = 0; i < 24; i++) { const u = 0.18 + i / 24 * 0.82; mesh(esAji ? gAji : gPetalo, mat, [(r() - .5) * .16, -u * largo, (r() - .5) * .14], g, { s: esAji ? 0.13 + r() * 0.05 : [0.085, 0.12, 0.085], r: [(r() - .5) * .9, r() * 6, (r() - .5) * 1.2] }); }
    return g;
  };
  const asiento = paja({ base: '#a8884c', rx: 2, ry: 1, seed: 64 });
  // silla: respaldo en -z local; el grupo interior pivota en las patas de atrás para balancear
  const silla = (parent, p, ry, alto = 1.0) => {
    const g = grupo(p, parent, [0, ry, 0]), piv = grupo([0, 0, -0.32], g), s = grupo([0, 0, 0.32], piv);
    mesh(caja(0.76, 0.11, 0.74, 0.045), asiento, [0, alto, 0], s);
    for (const x of [-0.31, 0.31]) { mesh(tubo([V(x * 1.06, 0, 0.33), V(x, alto, 0.31)], 0.055, 4, 8), mmad, null, s); mesh(tubo([V(x * 1.06, 0, -0.34), V(x, alto, -0.31), V(x * 0.96, alto + 1.1, -0.4)], 0.06, 16, 8), mmad, null, s); mesh(esfera(0.075, 10, 8), mmad, [x * 0.96, alto + 1.12, -0.4], s); mesh(tubo([V(x, alto * 0.36, -0.31), V(x, alto * 0.36, 0.31)], 0.03, 2, 6), mmad2, null, s); }
    for (const [dy, h] of [[0.5, 0.14], [0.9, 0.2]]) mesh(caja(0.62, h, 0.07, 0.03), mmad3, [0, alto + dy, -0.36 - dy * 0.04], s);
    mesh(tubo([V(-0.31, alto * 0.45, 0.32), V(0.31, alto * 0.45, 0.32)], 0.03, 2, 6), mmad2, null, s);
    return { g, piv };
  };
  const mesaDe = (parent, x, y0, z, w, d, alto) => {
    const g = grupo([x, y0, z], parent);
    mesh(caja(w, 0.13, d, 0.05), mmad3, [0, alto - 0.065, 0], g); mesh(caja(w - 0.2, 0.16, d - 0.2, 0.03), mmad, [0, alto - 0.19, 0], g);
    for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(tubo([V(a * (w / 2 - 0.13), 0, b * (d / 2 - 0.13)), V(a * (w / 2 - 0.18), alto - 0.15, b * (d / 2 - 0.18))], t => 0.06 + 0.035 * t, 4, 9), mmad2, null, g);
    return g;
  };
  // farol (el mismo de la abuela) con la llama accesible para acostarla
  const farol = (parent, x, y, z, k, dist = 9) => {
    const f = farolMano(), fl = f.g.children[0].children.find(o => o.isGroup); f.g.position.set(x, y, z); f.g.scale.setScalar(k); parent.add(f.g); f.luz.distance = dist;
    return { g: f.g, luz: f.luz, poner(i, t, acostada = 0) { f.llama(i, t); const a = clamp(acostada); fl.rotation.z += a * (1.38 + 0.12 * Math.sin(t * 23)); fl.scale.x *= 1 + 0.15 * a; fl.scale.y *= 1 - a * (0.3 + 0.1 * Math.sin(t * 31)); f.luz.intensity *= 1 - 0.45 * a * (0.7 + 0.3 * Math.sin(t * 27)); } };
  };

  const A = grupo(null, sc), B = grupo(null, sc);   // A = frente, B = adentro

  // ====================================== FRENTE ======================================
  const o3 = new THREE.Object3D(), col = new THREE.Color();
  const inst = (parent, geo, mat, lista, sombra = false) => {
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((q, i) => { o3.position.set(...q.p); o3.rotation.set(...(q.r || [0, 0, 0]), 'YXZ'); o3.scale.setScalar(q.s ?? 1); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); m.setColorAt(i, col.setScalar(q.c ?? 1)); });
    m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
  };
  // racimo de hojas en rombo (monte y matas)
  const gRacimo = (() => { const r = azar(71), pos = [], c = [];
    for (let i = 0; i < 150; i++) { const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u), rad = 0.4 + 0.6 * r(), p = V(q * Math.cos(a) * rad, u * rad * 0.7, q * Math.sin(a) * rad);
      const d = V(p.x + r() - .5, p.y - 0.5 - r() * 0.6, p.z + r() - .5).normalize(), lat = V().crossVectors(d, V(r() - .5, 1, r() - .5)).normalize(), L = 0.3 + r() * 0.2, m = p.clone().addScaledVector(d, L * 0.45), f = p.clone().addScaledVector(d, L), k = 0.4 + r() * 0.7 + p.y * 0.4;
      pos.push(p, m.clone().addScaledVector(lat, 0.09), f, p, f, m.clone().addScaledVector(lat, -0.09)); for (let j = 0; j < 6; j++) c.push(k, k, k); }
    const g = new THREE.BufferGeometry().setFromPoints(pos); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = V(n.getX(i) * 0.5, Math.abs(n.getY(i)) * 0.5 + 0.5, Math.abs(n.getZ(i)) * 0.6 + 0.2).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    return g; })();
  const mMonte = new THREE.MeshLambertMaterial({ color: 0x3a7c66, emissive: 0x05141a, vertexColors: true, side: THREE.DoubleSide });
  const mMata = new THREE.MeshLambertMaterial({ color: 0x4a9468, emissive: 0x081a14, vertexColors: true, side: THREE.DoubleSide });
  const corteza = madera('#5a4640', { rug: 0.95, rep: 2 }); corteza.emissive.set(0x06101a);

  let franjaM, hojaF, cadF, farolAlero, farolV, uRend, vidrioLuz, matas = [], nieblas = [], pastoT;
  {
    // --- piso de tierra ---
    const tT = textura(1024, 1024, c => { const r = azar(72); c.fillStyle = '#7c4434'; c.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 170; i++) { const x = r() * 1024, y = r() * 1024, q = 30 + r() * 100, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, r() < .55 ? 'rgba(46,22,16,.45)' : 'rgba(176,110,80,.3)'); g.addColorStop(1, 'rgba(120,70,50,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
      for (let i = 0; i < 15000; i++) { c.fillStyle = `rgba(${r() < .5 ? '30,12,8' : '214,150,110'},${r() * .4})`; c.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 4); }
      for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, q = 2 + r() * r() * 9; c.fillStyle = 'rgba(24,8,6,.55)'; c.beginPath(); c.ellipse(x + 2, y + 3, q, q * .7, r() * 3, 0, 7); c.fill(); c.fillStyle = 'rgba(170,122,104,.75)'; c.beginPath(); c.ellipse(x, y, q, q * .7, r() * 3, 0, 7); c.fill(); } });
    tT.repeat.set(5, 5);
    mesh(new THREE.PlaneGeometry(40, 40), std({ map: tT, bumpMap: tT, bumpScale: 2.5, roughness: 0.65 }), [0, 0, -2], A, { r: [-PI / 2, 0, 0], cast: false });
    // --- fachada z=0 (pared de -.3 a 0), hueco de puerta y ventana ---
    const d0 = FX - DW / 2, d1 = FX + DW / 2, v0 = VX - VW / 2, v1 = VX + VW / 2, H = 5.35, X0 = -3.7, X1 = 3.65;
    bloque(A, X0, d0, 0, H, -0.3, 0, muroF); bloque(A, d1, v0, 0, H, -0.3, 0, muroF); bloque(A, v1, X1, 0, H, -0.3, 0, muroF);
    bloque(A, d0, d1, DH, H, -0.3, 0, muroF); bloque(A, v0, v1, 0, VY0, -0.3, 0, muroF); bloque(A, v0, v1, VY1, H, -0.3, 0, muroF);
    bloque(A, X0, X0 + 0.3, 0, H, -3.2, -0.3, muroF); bloque(A, X1 - 0.3, X1, 0, H, -3.2, -0.3, muroF);
    for (const [a, b] of [[X0 - .03, d0 - .24], [d1 + .24, X1 + .03]]) bloque(A, a, b, 0, 0.55, 0, 0.05, zocalo);
    marco(A, FX, -0.1, 0.36);
    mesh(caja(DW + 0.5, 0.06, 0.6, 0.02), std({ color: 0x8a6c60, roughness: 0.6 }), [FX, 0.02, -0.05], A);   // umbral
    hojaF = puertaDe(A, FX, -0.06, 0.42);
    cadF = cadenaDe(A, FX, -0.06, -1);
    // --- ventana: marco, travesaños, postigos abiertos ---
    const vy = (VY0 + VY1) / 2, vh = VY1 - VY0;
    for (const s of [-1, 1]) { mesh(caja(0.16, vh + 0.3, 0.36, 0.035), mmad2, [VX + s * (VW / 2 + 0.05), vy, -0.1], A);
      const p = grupo([VX + s * (VW / 2 + 0.14), vy, 0.05], A, [0, s * 0.22, 0]); for (let i = 0; i < 3; i++) mesh(caja(0.19, vh + 0.05, 0.07, 0.02), i % 2 ? mmad : mmad3, [s * (0.11 + i * 0.2), 0, 0], p); for (const y of [-0.7, 0.7]) mesh(caja(0.62, 0.11, 0.04, 0.015), mmad2, [s * 0.31, y, 0.055], p); }
    mesh(caja(VW + 0.3, 0.18, 0.4, 0.035), mmad2, [VX, VY1 + 0.06, -0.08], A); mesh(caja(VW + 0.4, 0.14, 0.56, 0.035), mmad, [VX, VY0 - 0.05, -0.04], A);
    mesh(caja(0.05, vh, 0.05, 0.012), mmad2, [VX, vy, -0.24], A); mesh(caja(VW, 0.05, 0.05, 0.012), mmad2, [VX, VY1 - 0.55, -0.24], A);
    const tV = textura(256, 256, c => { c.filter = 'blur(6px)'; for (const [x, w, a] of [[40, 22, .5], [78, 7, .35], [200, 12, .25]]) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w - 90, 256); c.lineTo(x - 90, 256); c.fill(); } });
    vidrioLuz = sinZ(plano(VW, vh, basico({ map: tV, color: 0x88b8e0, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending }), [VX, vy, -0.2], A)); vidrioLuz.renderOrder = 3;
    // --- interior de verdad (se ve por la ventana y por la rendija) ---
    const inte = adobe({ base: '#cf9a80', rep: 1, seed: 68 }); inte.emissive.set(0x140804);
    bloque(A, X0 + 0.3, X1 - 0.3, 0, H, -3.2, -3.0, inte);
    const tablas = madera('#6a4634', { tablas: 7, rep: 2 });
    plano(2.9, 2.75, tablas, [-1.95, 0.012, -1.7], A, [-PI / 2, 0, 0]);
    bloque(A, 0.05, X1 - 0.3, 0, 0.4, -3.0, -0.32, tablas);            // piso alto detrás de la ventana
    mesaDe(A, 2.05, 0.4, -1.15, 1.25, 0.85, 1.1);
    silla(A, [2.3, 0.4, -2.2], 0, 0.75);
    farolV = farol(A, 2.4, 1.5 + 0.74 * 0.85, -1.1, 0.85, 6);
    mesh(torno([[0.01, 0], [0.16, 0], [0.24, 0.07], [0.22, 0.09], [0.01, 0.04]], 24), lana, [1.7, 1.5, -0.95], A);
    mesh(caja(1.3, 0.09, 0.35, 0.02), mmad, [1.3, 3.3, -2.85], A);
    for (const [x, k] of [[0.85, 1], [1.3, 0.75], [1.72, 0.9]]) mesh(torno([[0.02, 0], [0.1, 0.01], [0.19, 0.18], [0.15, 0.34], [0.07, 0.4], [0.09, 0.47], [0.02, 0.45]], 20), barro, [x, 3.34, -2.82], A, { s: k });
    ristra(A, 2.75, 4.1, -2.9, ajo, 1.3, 81, false);
    // --- techo de paja, vigas, alero y horcones ---
    for (const s of [-1, 1]) mesh(paramet((u, v) => V(-4.25 + u * 8.4, 6.85 - v * 1.75 + 0.05 * Math.sin(u * 63) * v + 0.1 * Math.sin(v * PI) + 0.09 * ((v * 4) % 1), -1.6 + s * v * 2.75), 64, 16, 1, 1), mpaja, null, A);
    flecos(A, [-4.25, 5.14, 1.14], [4.15, 5.14, 1.14], mpaja, { n: 620, largo: 0.3, seed: 65, r: 0.022 });
    flecos(A, [-4.25, 5.6, 0.5], [4.15, 5.6, 0.5], mpaja, { n: 240, largo: 0.24, seed: 66, r: 0.02 });
    mesh(tubo([V(-4.35, 6.84, -1.6), V(0, 6.98, -1.6), V(4.25, 6.84, -1.6)], 0.17, 40, 10), mpaja, null, A);
    const hast = new THREE.Shape(); hast.moveTo(-1.6, 5.3); hast.lineTo(1.6, 5.3); hast.lineTo(0, 6.75); hast.closePath();
    for (const x of [X0 + 0.02, X1 - 0.02]) mesh(new THREE.ShapeGeometry(hast), zocalo, [x, 0, -1.6], A, { r: [0, PI / 2, 0] });
    mesh(tubo([V(-4.15, 5.12, 0.85), V(-1, 5.06, 0.87), V(1.5, 5.13, 0.84), V(4.1, 5.08, 0.85)], 0.1, 40, 10), mmad2, null, A);
    for (const x of [-3.85, 3.8]) mesh(tubo([V(x, -0.1, 0.95), V(x + 0.12, 1.5, 0.98), V(x - 0.09, 3.3, 0.9), V(x, 5.1, 0.86)], t => 0.14 - 0.03 * t + 0.015 * Math.sin(t * 25), 24, 10), mmad, null, A);
    // --- farol del alero, ristras y malvones ---
    mesh(tubo([V(0.12, 5.06, 0.86), V(0.12, 4.52, 0.86)], 0.013, 2, 5), hierro, null, A);
    farolAlero = farol(A, 0.12, 4.52, 0.86, 1.15, 8);
    ristra(A, -3.25, 4.95, 0.75, aji, 1.7, 82); ristra(A, -2.88, 4.95, 0.7, choclo, 1.2, 83, false); ristra(A, 3.25, 4.95, 0.75, aji, 1.5, 84); ristra(A, 0.72, 4.98, 0.6, aji, 1.0, 85);
    malvon(A, -3.15, 0, 0.55, 1.15, 91); malvon(A, 3.15, 0, 0.6, 1.0, 92); malvon(A, 2.35, 0, 0.5, 0.8, 93); malvon(A, 2.5, VY0 + 0.02, 0.06, 0.46, 94);
    mesh(caja(1.3, 0.12, 0.42, 0.04), mmad, [1.35, 0.45, 0.38], A); for (const x of [0.85, 1.85]) mesh(caja(0.14, 0.42, 0.34, 0.04), mmad2, [x, 0.2, 0.38], A);   // banco bajo la ventana
    // --- luz de la rendija y sombra que pasa ---
    const u = uRend = { uS: { value: 0 }, uO: { value: 0 }, uK: { value: 1 }, uP: { value: 0 }, uA: { value: 0 } };
    const shader = frag => new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uS,uO,uK; varying vec2 q;\n' + frag });
    // franja de la rendija (lo que se ve por debajo de la hoja): brilla, y la sombra es una figura de dos piernas cortas y anchas que camina (uP paso, uA cuánto anda)
    const franja = new THREE.ShaderMaterial({ uniforms: u, fog: false, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float uS,uO,uK,uP,uA; varying vec2 q;
        float pierna(float d, float s){ float ph=uP+(s>0.?3.14159:0.); float dx=d-s*.22-.11*sin(ph)*uA; float alza=.15*max(0.,cos(ph))*uA;
          float tibia=(1.-smoothstep(.15,.175,abs(dx)))*smoothstep(alza+.06,alza+.1,q.y)*(1.-smoothstep(.62,.66,q.y));
          float pie=1.-smoothstep(.9,1.05,length(vec2((dx+.07)/.23,(q.y-alza-.11)/.115)));
          return max(tibia,pie); }
        void main(){ float x=q.x*2.-1.; float d=x-uS*1.15; float cuerpo=1.-smoothstep(.96,1.04,length(vec2(d/.52,(q.y-1.02)/.56)));
        float s=uO*max(max(pierna(d,-1.),pierna(d,1.)),cuerpo); float penumbra=uO*.4*(1.-smoothstep(.45,.72,abs(d)));
        vec3 c=vec3(3.2,1.65,.55)*uK*(.75+.25*(1.-q.y))*(1.-penumbra); gl_FragColor=vec4(mix(c,vec3(.006,.002,.001),s),1.); }` });
    franjaM = plano(DW, 0.46, franja, [FX, 0.23, -0.2], A);
    const abanico = shader(`void main(){ float d=1.-q.y; float x=(q.x-.5)*4.4; float w=1.+d*.75; float a=(1.-smoothstep(w-.25,w+.12,abs(x)))*pow(1.-d,1.5);
        float s=uO*(1.-smoothstep(.4,.62+d*.3,abs(x-uS*1.15*(1.+d*.7)))); gl_FragColor=vec4(vec3(1.,.52,.17)*a*uK*.62*(1.-.97*s),1.); }`);
    const ab = sinZ(plano(4.4, 2.3, abanico, [FX, 0.075, 1.12], A, [-PI / 2, 0, 0])); ab.renderOrder = 2;
    // --- pasto junto a la puerta (para apoyar el frasco) y matitas al pie de la pared ---
    pasto(A, 130, r => { const a = r() * TAU, q = Math.sqrt(r()), x = 0.05 + Math.cos(a) * q * 0.62, z = 1.1 + Math.sin(a) * q * 0.5; return [x, z, q < 0.45 ? 0.1 + r() * 0.06 : 0.22 + r() * 0.16]; }, { seed: 73, color: 0xa8d090 });
    pastoT = pasto(A, 520, r => { const x = -10 + r() * 20, z = -6 + r() * 14; if (Math.abs(x) < 4.6 && z > -3.6 && z < 0.2) return null; if (Math.abs(x) < 3.9 && z >= 0.2) return null; return [x, z, 0.2 + r() * 0.55]; }, { seed: 74 });
    // --- monte encima: troncos, copas, matorral ---
    const troncos = [], copas = [];
    const arbol = (x, z, h, k) => { const dx = rr(-.5, .5); troncos.push(tubo([V(x, -0.2, z), V(x + dx * 0.3, h * 0.35, z), V(x - dx * 0.4, h * 0.7, z + rr(-.3, .3)), V(x + dx, h, z)], t => (0.3 - 0.2 * t) * k + 0.2 * Math.max(0, 0.1 - t) * 8, 18, 8));
      for (let j = 0; j < 6; j++) copas.push({ p: [x + dx + rr(-1.2, 1.2) * k, h + rr(-1.1, 0.9), z + rr(-.7, .7)], r: [rr(-.25, .25), R() * TAU, rr(-.25, .25)], s: rr(0.8, 1.4) * k, c: rr(0.5, 1.2) });
      for (let j = 0; j < 3; j++) copas.push({ p: [x + rr(-.8, .8), rr(0.3, 2.6), z + rr(-.5, .5)], r: [0, R() * TAU, 0], s: rr(0.6, 1.0) * k, c: rr(0.5, 1.1) }); };
    for (const s of [-1, 1]) for (const [x, z, h] of [[4.7, -2.6, 6.4], [6.2, 0.8, 5.2], [6.0, -4.6, 7.0], [8.2, -2, 6.2], [8.6, 4.5, 5.5], [9.5, -8, 8]]) arbol(s * x + rr(-.3, .3), z + rr(-.4, .4), h + rr(-.4, .4), 1);
    for (let x = -7.5; x <= 7.5; x += 2.5) arbol(x + rr(-.5, .5), -7.5 + rr(-1, 1), rr(6.3, 8), 1.1);
    for (const [x, h] of [[-4.2, 8.6], [-2.4, 7.9], [-3.4, 7.2], [4.0, 8.2], [2.9, 7.3], [0.2, 7.5]]) arbol(x, -4.4, h, 0.9);
    for (let i = 0; i < 150; i++) { const s = R() < .5 ? -1 : 1, x = s * rr(4.5, 8.5), z = rr(-6, 2.6); copas.push({ p: [x, rr(0.1, 0.8), z], r: [0, R() * TAU, 0], s: rr(0.45, 0.95), c: rr(0.55, 1.2) }); }
    for (let i = 0; i < 40; i++) copas.push({ p: [rr(-6, 6), rr(0.2, 1.4), rr(-5.5, -4.2)], r: [0, R() * TAU, 0], s: rr(0.8, 1.3), c: rr(0.4, 0.9) });
    mesh(mergeGeometries(troncos), corteza, null, A); inst(A, gRacimo, mMonte, copas, true);
    // siluetas lejanas
    const sil = seed => textura(1024, 512, c => { const r = azar(seed); c.fillStyle = c.strokeStyle = '#fff'; const bola = (x, y, q) => { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); };
      for (let x = 0; x < 1050; x += 30 + r() * 30) { const h = 110 + r() * 160; c.lineWidth = 5 + r() * 8; c.beginPath(); c.moveTo(x, 512); c.lineTo(x + (r() - .5) * 30, 512 - h); c.stroke(); for (let i = 0; i < 50; i++) bola(x + (r() - .5) * 100, 512 - h + (r() - .4) * 80, 5 + r() * 14); }
      for (let i = 0; i < 400; i++) bola(r() * 1024, 480 - r() * r() * 100, 8 + r() * 24); c.fillRect(0, 470, 1024, 42); });
    for (const [z, w, h, color, s] of [[-12, 36, 10, 0x0c2630, 75], [-20, 56, 15, 0x163a4c, 76], [-36, 90, 20, 0x245670, 77]]) plano(w, h, basico({ map: sil(s), color, alphaTest: 0.5, side: THREE.DoubleSide }), [0, h / 2 - 0.5, z], A);
    for (const x of [-13, 13]) plano(30, 10, basico({ map: sil(78), color: 0x0a2028, alphaTest: 0.5, side: THREE.DoubleSide }), [x, 4.5, 0], A, [0, PI / 2, 0]);
    // --- matas que se abren ---
    for (const s of [-1, 1]) { const g = grupo([5.0 + s * 0.62, 0, 2.4], A), L = [];
      for (let i = 0; i < 44; i++) { const h = rr(0.15, 2.7), w = 0.62 * (1 - h / 4.5); L.push({ p: [rr(-w, w), h, rr(-.35, .35)], r: [rr(-.3, .3), R() * TAU, rr(-.3, .3)], s: rr(0.4, 0.68), c: rr(0.65, 1.25) }); }
      inst(g, gRacimo, mMata, L, true);
      for (let i = 0; i < 4; i++) mesh(tubo([V(rr(-.2, .2), 0, 0), V(rr(-.5, .5), rr(1, 1.6), rr(-.2, .2)), V(rr(-.7, .7), rr(2.2, 2.9), rr(-.2, .2))], t => 0.06 - 0.045 * t, 12, 6), corteza, null, g);
      matas.push({ g, s, x: g.position.x }); }
    // --- charco y niebla ---
    const tn = textura(1024, 128, c => { const r = azar(9); for (let i = 0; i < 140; i++) { const x = r() * 1024, y = 80 + (r() - .5) * 40, w = 40 + r() * 100; for (const dx of [0, -1024, 1024]) { const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, w); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.translate(x + dx, y); c.scale(1, .34); c.translate(-x - dx, -y); c.fillStyle = g; c.fillRect(x + dx - w, y - w, w * 2, w * 2); c.restore(); } } });
    for (const [x, y, z, h, op, w] of [[0, 0.8, -10, 2.4, 0.45, 34], [0, 2.4, -16, 5, 0.6, 50], [0, 5, -30, 9, 0.6, 80]]) { const t = tn.clone(); t.needsUpdate = true; const m = sinZ(plano(w, h, basico({ map: t, color: 0x6ab0d0, transparent: true, opacity: op, depthWrite: false }), [x, y, z], A)); nieblas.push({ m, t, op, v: 0.006 + h * 0.001 }); }
  }
  // cielo, estrellas y luna (solo 'frente')
  const cielo = grupo(null, A);
  { const tc = textura(64, 1024, c => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#07122c'], [.28, '#102856'], [.42, '#244a82'], [.5, '#5a86b4'], [.56, '#1e3a5c'], [1, '#0a1624']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
    sinZ(mesh(new THREE.SphereGeometry(70, 48, 32), basico({ map: tc, side: THREE.BackSide }), null, cielo, { cast: false, recv: false }));
    const est = []; for (let i = 0; i < 380; i++) { const a = R() * TAU, e = 0.08 + R() * R() * 1.2; est.push(Math.cos(a) * Math.cos(e) * 64, Math.sin(e) * 64, Math.sin(a) * Math.cos(e) * 64); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(est, 3)); cielo.add(new THREE.Points(ge, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 0.2, fog: false, transparent: true, opacity: 0.85 }))); }
  const luna = grupo([4, 17.5, -32], A);
  { const tl = textura(256, 256, c => { const r = azar(5); c.fillStyle = '#f4f1e2'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(130,145,165,${.08 + r() * .2})`; c.beginPath(); c.arc(r() * 256, r() * 256, 3 + r() * r() * 34, 0, 7); c.fill(); } });
    mesh(esfera(1.2, 48, 32), basico({ map: tl, color: new THREE.Color(1.6, 1.7, 1.85) }), null, luna, { cast: false, recv: false }); resplandor(luna, [0, 0, 0], 11, 0x90c0f0, 0.7); }
  const luciF = Array.from({ length: 22 }, () => { const m = std({ color: 0, emissive: 0xd0ff70, emissiveIntensity: 3 }), o = mesh(esfera(0.028, 8, 6), m, null, A, { cast: false }); return { o, m, p: [(R() < .5 ? -1 : 1) * rr(3.4, 5), rr(0.4, 3.5), rr(-1, 4)], f: R() * TAU, v: rr(.4, 1) }; });

  // charco con forma propia sobre el Reflector de realce (mismo truco que set_patio)
  const charco = sueloReflejo(sc, { y: 0.045, pos: [0, 3], tam: [10, 7], fuerza: 0.95, charcos: 1, borroso: 0.16, color: 0x8fa8cc, res: [576, 1024] });
  { const m = charco.material; m.uniforms.uP = { value: new THREE.Vector4(...CHARCO) };
    const cambiar = (a, b) => { if (!m.fragmentShader.includes(a)) throw new Error('set_abuela: cambió sueloReflejo'); m.fragmentShader = m.fragmentShader.replace(a, b); };
    cambiar('void main(){', `uniform vec4 uP; void main(){ vec2 dd=(w.xz-uP.xy)/uP.zw; float l=length(dd)+(rzN(vec3(w.xz*1.9,3.))-.5)*.36+(rzN(vec3(w.xz*6.,1.))-.5)*.09; float po=1.-smoothstep(.93,1.,l), borde=smoothstep(.9,.99,l)*(1.-smoothstep(1.,1.1,l));`);
    cambiar('*.012*(1.+uB)', '*mix(.012,.0022,po)*(1.+uB)');
    cambiar('bl=uB*.018*(.5+ru)', 'bl=uB*.018*(.5+ru)*mix(3.,.12,po)');
    cambiar('gl_FragColor=vec4(c*uC*1.5, uF*fr*mo*(.75+.25*ru)*bo.x*bo.y);', 'vec3 agua=c*vec3(.86,.96,1.06)+vec3(.004,.01,.02); gl_FragColor=vec4(mix(c*uC*1.5,agua,po)+vec3(.05,.08,.12)*borde, mix(uF*fr*.05*smoothstep(.45,.7,a), .93, max(po,borde*.5))*bo.x*bo.y);'); }

  // ====================================== ADENTRO ======================================
  let hojaA, cadA, farolM, silla2, colcha, hueco, huecoM, pies, nocheM, hojasV, llamaAire;
  const HX = 2.45, BX0 = 0.55, BX1 = 3.4, BZ0 = -3.55, BZ1 = -1.5;   // cama
  {
    const tablas = madera('#6e4a38', { tablas: 8, rep: 3, rug: 0.6 });
    mesh(new THREE.PlaneGeometry(7, 9), tablas, [0, 0, 0.9], B, { r: [-PI / 2, 0, 0], cast: false });
    // paredes de una sola cara (hacia adentro)
    const pared = (x0, x1, y0, y1, p, ry) => { const w = x1 - x0, h = y1 - y0, g = new THREE.PlaneGeometry(w, h); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); const u = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) * 0.27, q.getY(i) * 0.27); return mesh(g, muroA, p, B, { r: [0, ry, 0], cast: false }); };
    const d0 = AX - DW / 2, d1 = AX + DW / 2, H = 9.5;
    pared(-3.5, d0, 0, H, [0, 0, AZ], 0); pared(d1, 3.5, 0, H, [0, 0, AZ], 0); pared(d0, d1, DH, H, [0, 0, AZ], 0);
    pared(-5.4, 3.6, 0, H, [-3.5, 0, 0], PI / 2); pared(-3.6, 5.4, 0, H, [3.5, 0, 0], -PI / 2); pared(-3.5, 3.5, 0, H, [0, 0, 5.4], PI);
    // zócalo pintado
    for (const [a, b] of [[-3.5, d0 - .22], [d1 + .22, 3.5]]) plano(b - a, 0.6, zocalo, [(a + b) / 2, 0.3, AZ + 0.012], B);
    plano(9, 0.6, zocalo, [-3.488, 0.3, 0.9], B, [0, PI / 2, 0]); plano(9, 0.6, zocalo, [3.488, 0.3, 0.9], B, [0, -PI / 2, 0]);
    // techo: vigas y paja arriba del fondo
    mesh(paramet((u, v) => V(-3.6 + u * 7.2, 6.6 - v * 0.7 + 0.05 * Math.sin(u * 55), AZ + v * 2.2), 40, 6, 1, 1), mpaja, null, B, { cast: false });
    flecos(B, [-3.5, 5.92, AZ + 2.2], [3.5, 5.92, AZ + 2.2], mpaja, { n: 260, largo: 0.26, seed: 67, r: 0.02 });
    mesh(tubo([V(-3.5, 5.75, AZ + 0.14), V(0, 5.66, AZ + 0.14), V(3.5, 5.75, AZ + 0.14)], 0.13, 30, 9), mmad2, null, B, { cast: false });
    // puerta, marco, cadena
    marco(B, AX, AZ, 0.3);
    hojaA = puertaDe(B, AX, AZ + 0.05, 0.06);
    cadA = cadenaDe(B, AX, AZ + 0.05, 1);
    // noche azul detrás de la puerta (de una sola cara)
    const tN = textura(512, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); [[0, '#12305c'], [.5, '#3a6ea8'], [.7, '#6a9cc8'], [1, '#0c1c30']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
      const r = azar(21); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(230,240,255,${r() * .8})`; c.fillRect(r() * 512, r() * 250, 2, 2); }
      c.fillStyle = '#f4f1e2'; c.beginPath(); c.arc(250, 185, 17, 0, 7); c.fill();
      c.fillStyle = '#081a26'; for (let x = 0; x < 520; x += 9) { const y = 318 + r() * 45 + 25 * Math.sin(x * .03); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + (r() - .5) * 25, y + i * 9 + r() * 8, 7 + r() * 12, 0, 7); c.fill(); } } c.fillRect(0, 400, 512, 112); });
    nocheM = basico({ map: tN }); plano(12, 12, nocheM, [AX, 3.2, -8.4], B);
    plano(7, 5, std({ color: 0x2c3040, roughness: 0.35 }), [AX, -0.012, AZ - 2.5], B, [-PI / 2, 0, 0]);
    // ventanita en la pared izquierda
    const vt = grupo([-3.47, 3.3, -1.9], B, [0, PI / 2, 0]);
    plano(1.0, 1.0, basico({ map: tN }), [0, 0, 0], vt);
    for (const s of [-1, 1]) { mesh(caja(1.25, 0.13, 0.2, 0.03), mmad2, [0, s * 0.54, 0.04], vt); mesh(caja(0.13, 1.2, 0.2, 0.03), mmad2, [s * 0.54, 0, 0.04], vt); }
    mesh(caja(0.05, 1.0, 0.05, 0.012), mmad2, [0, 0, 0.05], vt); mesh(caja(1.0, 0.05, 0.05, 0.012), mmad2, [0, 0, 0.05], vt);
    // estera, repisas, cántaros, ristras, malvón
    mesh(caja(2.0, 0.035, 1.3, 0.015), paja({ base: '#9a7c52', rx: 3, ry: 2, seed: 69 }), [AX, 0.018, -2.6], B);
    const cantaro = (x, y, z, k) => mesh(torno([[0.02, 0], [0.1, 0.01], [0.19, 0.18], [0.15, 0.34], [0.07, 0.4], [0.09, 0.47], [0.02, 0.45]], 20), barro, [x, y, z], B, { s: k });
    mesh(caja(1.9, 0.09, 0.36, 0.02), mmad, [2.15, 3.75, AZ + 0.19], B);
    for (const [x, k] of [[1.5, 0.9], [2.0, 0.65], [2.5, 1.05], [2.95, 0.7]]) cantaro(x, 3.79, AZ + 0.2, k);
    ristra(B, 0.8, 4.9, AZ + 0.16, aji, 1.7, 86); ristra(B, -2.15, 4.9, AZ + 0.16, ajo, 1.5, 87, false); ristra(B, -2.5, 5.0, AZ + 0.18, aji, 1.3, 88);
    mesh(caja(0.09, 0.72, 0.07, 0.02), mmad3, [AX, 5.2, AZ + 0.1], B); mesh(caja(0.42, 0.09, 0.07, 0.02), mmad3, [AX, 5.32, AZ + 0.11], B);
    mesh(torno([[0.02, 0], [0.28, 0.02], [0.5, 0.45], [0.44, 0.83], [0.22, 1.0], [0.26, 1.14], [0.2, 1.14], [0.02, 1.1]], 32), barro, [-2.95, 0, -3.0], B);
    malvon(B, 3.1, 0, -0.4, 0.9, 95);
    // mesa, farol y dos sillas (la 2 corrida)
    mesaDe(B, -2.15, 0, 0.1, 1.45, 1.15, 1.4);
    farolM = farol(B, -2.15, 1.4 + 0.74 * 1.15, -0.18, 1.15, 12);
    llamaAire = resplandor(B, [-2.15, 1.85, -0.1], 2.0, 0xffa040, 0.3);
    silla(B, [-3.0, 0, 0.05], PI / 2);
    silla2 = silla(B, [-1.05, 0, 0.9], -2.0);
    // cama: patas, larguero (hueco debajo), colchón, respaldo y almohada
    const sabana = tela('#d8cfbc', { rep: 2 });
    for (const x of [BX0 + 0.08, BX1 - 0.1]) for (const z of [BZ0 + 0.08, BZ1 - 0.1]) { mesh(tubo([V(x, 0, z), V(x, x > 2 ? 2.15 : 1.1, z)], 0.09, 4, 10), mmad, null, B); mesh(esfera(0.12, 12, 10), mmad, [x, x > 2 ? 2.17 : 1.14, z], B); }
    mesh(caja(BX1 - BX0 - 0.1, 0.2, BZ1 - BZ0 - 0.1, 0.05), mmad, [(BX0 + BX1) / 2, 0.7, (BZ0 + BZ1) / 2], B);
    mesh(caja(0.12, 0.75, BZ1 - BZ0 - 0.15, 0.05), mmad3, [BX1 - 0.1, 1.5, (BZ0 + BZ1) / 2], B);
    mesh(caja(BX1 - BX0 - 0.15, 0.36, BZ1 - BZ0 - 0.08, 0.14), sabana, [(BX0 + BX1) / 2, 0.97, (BZ0 + BZ1) / 2], B);
    mesh(esculpir(esfera(0.5, 28, 18), p => { p.x *= 0.62; p.y *= 0.4; p.z *= 1.45; p.y *= 1 + 0.15 * Math.sin(p.z * 9); }), sabana, [3.02, 1.3, -2.6], B);
    // colcha de retazos deformable
    const NU = 72, NV = 56, mc = retazos(); mc.emissive = new THREE.Color(0x0c0606);
    const geo = paramet(() => V(), NU, NV, 1, 1);
    colcha = mesh(geo, mc, null, B); colcha.frustumCulled = false;
    const g2 = (x, z, cx, cz, rx, rz) => Math.exp(-Math.pow(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2, 1.6));
    colcha.userData.poner = (t, bulto, resp, gira, hk, lev, aire, patada = 0) => {
      const b = clamp(bulto) * (1 - suave(0, 0.3, lev)), r = 1 + (aire ?? resp * 0.65 * Math.sin(t * 2.6)) * 0.2, g = suave(0, 1, gira), sube = Math.sin(PI * clamp(lev)), cae = suave(0.1, 1, lev);
      const P = geo.attributes.position, top = BZ1 - BZ0;
      // un solo cuerpo chico de costado: un lomo continuo (pies, rodillas, cadera alta, cintura hundida, hombro alto, cuello); la cabeza va aparte, en la almohada
      const lomo = (x, c, w, h) => h * Math.exp(-(((x - c) / w) ** 4));   // lomas anchas y redondas
      const perfil = x => (lomo(x, 2.38, 0.34, 0.66) ** 5 + lomo(x, 1.62, 0.33, 0.55) ** 5 + lomo(x, 1.8, 0.75, 0.33) ** 5 + lomo(x, 1.06, 0.2, 0.25) ** 5) ** 0.2 * suave(0.72, 0.95, x) * (1 - suave(2.68, 2.92, x));
      const alto = (x, z) => {
        const zc = -2.5 + 0.34 * Math.exp(-(((x - 1.3) / 0.22) ** 2)) + g * 0.42 * Math.exp(-(((x - 2.4) / 0.38) ** 2));   // rodillas adelante; al girar el hombro rueda al frente
        const d = ((z - zc) / 0.44) ** 2; if (d >= 1) return 0;
        const pecho = suave(1.15, 1.75, x);
        return b * perfil(x) * lerp(1, r, pecho) * Math.pow(1 - d, 0.55) + b * g * 0.12 * Math.exp(-(((x - HX - 0.02) / 0.3) ** 2 + ((z - zc) / 0.4) ** 2));
      };
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const u = i / NU, v = j / NV, xa = 0.15 + u * 2.85, s = v * (top + 0.62);   // xa<BX0 cuelga a los pies; s>top cuelga al frente
        const pie = Math.max(0, BX0 - xa), x = Math.max(xa, BX0 - 0.03 - 0.12 * pie), campana = Math.exp(-Math.pow((xa - HX) / 0.5, 4)) * hk;
        const arr = 1.18 + 0.028 * Math.sin(xa * 11 + s * 5) * Math.sin(s * 7) + alto(x, BZ0 + Math.min(s, top)) * (1 - 0.15 * campana);
        let y = arr + patada * 0.85 * Math.exp(-(((xa - 0.85) / 0.25) ** 2 + ((BZ0 + Math.min(s, top) + 1.7) / 0.35) ** 2)), z = BZ0 + Math.min(s, top);
        const frente = suave(top - 0.75, top, s);
        y += campana * 0.52 * frente;
        if (s > top) { const d = (s - top) / 0.62, fin = lerp(0.62 + 0.05 * Math.sin(xa * 9), 1.69 + 0.035 * Math.sin(t * 7), campana); y = lerp(y, fin, d); z = BZ1 + 0.02 + 0.06 * Math.sin(d * PI) + 0.05 * Math.sin(xa * 17) * d * (1 - campana) + 0.1 * campana * d; }
        if (pie > 0) { y -= pie * 1.5; z += 0.04 * Math.sin(s * 9) * pie; }
        if (lev > 0) {
          const hx = 0.4 + u * 1.25 + 0.1 * Math.sin(v * 9), hz = BZ0 + 0.1 + v * 2.15 + 0.08 * Math.sin(u * 13), hy = (u < 0.15 ? 1.24 - (0.15 - u) * 4 : 1.24) + (0.34 * Math.abs(Math.sin(u * 5 + v * 2)) + 0.16 * Math.abs(Math.sin(v * 7 - u * 3))) * Math.sin(u * PI) * Math.sin((0.08 + v * 0.84) * PI);
          y = lerp(y, hy, cae) + sube * (1.5 + 0.7 * Math.sin(u * PI) * Math.sin(v * PI) + 0.14 * Math.sin(u * 9 + v * 7 + t * 9)); z = lerp(z, hz, cae) + sube * 0.2 * Math.sin(u * 6 + t * 7);
        }
        P.setXYZ(j * (NU + 1) + i, lerp(x, 0.4 + u * 1.25, cae), y, z);
      }
      P.needsUpdate = true; geo.computeVertexNormals();
    };
    // el hueco oscuro bajo el borde levantado
    hueco = grupo([HX, 1.14, BZ1 - 0.04], B);
    huecoM = mesh(new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, PI / 2), basico({ color: 0x030202, side: THREE.BackSide }), null, hueco, { cast: false, recv: false });
    // huellas mojadas de la silla 2 a la cama (pies descalzos chicos)
    pies = pisadas(B, [[-0.75, 0.72], [-0.38, 0.42], [-0.02, 0.18], [0.33, -0.1], [0.68, -0.38], [0.98, -0.7], [1.25, -1.02]], { barro: true, y: 0.006, tam: 0.62, sep: 0.15 });
    pies.pasos.forEach(h => h.luz(0.14));
    // hojas que entran con el viento
    const mh = std({ color: 0x8a7a30, side: THREE.DoubleSide, emissive: 0x100c02 });
    hojasV = Array.from({ length: 26 }, () => ({ m: mesh(gDisco, mh, null, B, { s: [0.11, 0.05, 0.06] }), f: R(), a: rr(-1, 1), h: rr(0.2, 2.6), v: rr(0.25, 0.5) }));
  }
  const polvoA = polvo(A, 80, [-4, 0.3, -0.5], [4, 4.5, 4], 0xaed8f0, 0.028), polvoB = polvo(B, 60, [-3, 0.5, -3], [3, 4.5, 2], 0xffd8a8, 0.022);

  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0x7cb0e0, 0x3a1c18, 1); sc.add(hemi);
  // frente
  const sol = direccional(sc, 0x9cc8ff, 0, [6, 10, 7], [0, 1, -1]); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 11, bottom: -8, near: 1, far: 36 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  const contra = direccional(sc, 0x5890e0, 0, [-7, 11, -24], [0, 2, 0]);
  const vent = punto(sc, 0xffa858, 0, [1.4, 3.6, -0.75], 7, 1.2);
  const rend = punto(sc, 0xff8a30, 0, [FX, 0.35, 0.35], 5, 1.4);
  const porCrack = punto(sc, 0xffa858, 0, [-0.4, 3.4, -1.6], 6, 1.2);
  // adentro
  const calida = foco(sc, 0xffb068, 0, [-1.9, 4.4, 1.2], [0.6, 0.8, -2.2], { ang: 1.1, pen: 0.8, dist: 18, decay: 0.9, sombra: 1024 });
  const relleno = punto(sc, 0xffc8a0, 0, [0.8, 3.6, 3.8], 18, 1.1);
  const lunaP = foco(sc, 0x6aa8ff, 0, [AX - 0.5, 4.6, -7], [AX + 0.4, 0.4, -0.8], { ang: 0.5, pen: 0.35, dist: 22, decay: 0.5, sombra: 1024 });
  const toma = lucesDeToma(sc);

  let actual = 'frente';
  // estado(t,{lugar, sombra:null|-1..1, matas, puerta, cadena, llama, farol, silla2, bulto, respira, gira, hueco, levantar, huellas:0..7, viento, niebla, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { lugar = actual, sombra = null, sombraPaso = 0, sombraAnda = 0, matas: mt = 0, puerta = 0, cadena = 0, llama = 0, farol: fa = 1, silla2: bal = 0, bulto = 0, respira = 1, gira = 0, hueco: hk = 0, levantar = 0, huellas = 0, viento = 1, niebla: nb = 1, aire, sillaT, sillaAmp = 0.16, patada = 0 } = o;
    actual = lugar; const F = lugar === 'frente';
    A.visible = F; B.visible = !F; charco.visible = F;
    sc.fog.density = F ? 0.016 : 0.004;
    const fl = 1 + 0.05 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 14.7) + 0.02 * Math.sin(t * 4.3), f = clamp(fa) * fl;
    const ang = angulo(puerta, cadena);
    if (F) {
      const trabada = cadena > 0.5 ? clamp(puerta / 0.2) : 0;   // de frente, con cadena, la hoja deja una rendija de verdad del lado del marco
      hojaF.position.x = FX - DW / 2 - 0.42 * trabada; hojaF.rotation.y = ang * (1 - 0.75 * trabada); cadF(ang, clamp(cadena)); franjaM.visible = ang < 0.06;
      uRend.uS.value = sombra ?? 0; uRend.uO.value = sombra == null ? 0 : 1; uRend.uK.value = fl; uRend.uP.value = sombraPaso; uRend.uA.value = sombraAnda;
      // con sombra, la rendija de abajo es más alta: la hoja se acorta desde abajo (el borde de arriba no se mueve)
      const alto = sombra == null ? 0.42 : 0.85, ky = (DH - alto) / (DH - 0.42);
      hojaF.scale.y = ky; hojaF.position.y = alto - 0.42 * ky; franjaM.scale.y = sombra == null ? 1 : 0.86 / 0.46; franjaM.position.y = sombra == null ? 0.23 : 0.43;
      farolAlero.poner(0.85 * clamp(fa), t); farolAlero.g.rotation.z = 0.04 * viento * Math.sin(t * 1.5);
      farolV.poner(clamp(fa), t + 2, llama);
      matas.forEach(({ g, s, x }) => { const k = suave(0, 1, mt); g.position.x = x + s * 0.85 * k; g.rotation.z = -s * 0.22 * k + 0.012 * viento * Math.sin(t * 1.9 + s); });
      pastoT.tic(t, 0.5 * viento);
      nieblas.forEach(n => { n.t.offset.x = t * n.v; n.m.material.opacity = n.op * nb; });
      luciF.forEach(l => { l.o.position.set(l.p[0] + Math.sin(t * .5 * l.v + l.f) * .4, l.p[1] + Math.sin(t * .8 * l.v + l.f * 2) * .3, l.p[2] + Math.cos(t * .4 * l.v + l.f) * .3); const p = Math.max(0, Math.sin(t * 1.6 * l.v + l.f * 3)); l.m.emissiveIntensity = 7 * p; l.o.visible = p > .05; });
      charco.material.uniforms.uT.value = t * 0.4;
      polvoA(t);
    } else {
      hojaA.rotation.y = -ang; cadA(ang, clamp(cadena));
      farolM.poner(clamp(fa), t, llama); llamaAire.material.opacity = 0.3 * f * (1 - 0.4 * clamp(llama));
      silla2.piv.rotation.x = -clamp(bal) * sillaAmp * (0.5 + 0.5 * Math.sin((sillaT ?? t) * 3.6));
      colcha.userData.poner(t, bulto, respira, gira, clamp(hk), clamp(levantar), aire, patada);
      const h = clamp(hk) * (1 - suave(0, 0.3, levantar)); hueco.visible = h > 0.03; hueco.scale.set(0.58, 0.6 * h, 0.5);
      pies.ver(huellas / pies.pasos.length);
      nocheM.color.setScalar(ang > 0.005 ? 1 : 0.4);
      hojasV.forEach(q => { const u = (t * q.v + q.f) % 1, k = clamp(viento - 1) * suave(0.5, 1.2, ang); q.m.visible = k > 0.02 && u < 0.95; q.m.position.set(AX + q.a * (0.5 + u * 1.8) + 0.2 * Math.sin(t * 3 + q.f * 20), Math.max(0.05, q.h * (1 - u * u)), AZ - 0.6 + u * 4.2); q.m.rotation.set(t * 4 * q.v + q.f * 9, t * 3 + q.f * 7, t * 2.2); });
      polvoB(t);
    }
    hemi.intensity = F ? 1.25 : 0.34 + 0.12 * f;
    sol.intensity = F ? 1.25 : 0; contra.intensity = F ? 1.9 : 0;
    vent.intensity = F ? 9 * f : 0; rend.intensity = F ? 5 * fl : 0; porCrack.intensity = F ? 7 * f : 0;
    calida.intensity = F ? 0 : 12 * f * (1 - 0.35 * clamp(llama)); relleno.intensity = F ? 0 : 2.5 + 3 * f;
    lunaP.intensity = F ? 0 : 15 * suave(0, 0.9, ang);
    sol.visible = contra.visible = vent.visible = rend.visible = porCrack.visible = F;
    calida.visible = relleno.visible = lunaP.visible = !F;
    toma(o);
  };
  estado(0);

  return {
    estado, grupos: { frente: A, adentro: B }, reflejo: charco, luna,
    anclas: {
      // frente
      PUERTA: V(FX, 0, 0), RENDIJA: V(FX, 0.14, 0), CERRADURA: V(FX + DW / 2 - 0.28, 2.12, 0), GOLPE: V(FX + 0.25, 2.3, 0.02),
      HUECO_PUERTA: V(-0.85, 0, -1.35), VENTANA: V(VX, (VY0 + VY1) / 2, 0), ABUELA_VENTANA: V(1.45, 0.4, -1.9), MESA_VENTANA: V(2.05, 1.5, -1.15),
      PASTO: V(0.05, 0, 1.1), CHARCO: V(CHARCO[0], 0, CHARCO[1]), MATAS: V(5.0, 0, 2.4), FAROL_ALERO: V(0.12, 3.9, 0.86),
      // adentro
      PUERTA_A: V(AX, 0, AZ), CERRADURA_A: V(AX + DW / 2 - 0.28, 2.12, AZ), CADENA: V(AX + DW / 2, 2.7, AZ + 0.2),
      MESA: V(-2.15, 1.4, 0.1), FAROL: V(-2.15, 1.75, -0.18), SILLA1: V(-3.0, 1.06, 0.05), SILLA2: V(-1.05, 1.06, 0.9),
      CAMA: V((BX0 + BX1) / 2, 1.18, (BZ0 + BZ1) / 2), CABEZA_BULTO: V(HX, 1.8, -1.95), HUECO: V(HX, 1.4, BZ1 - 0.06), BORDE: V(HX, 1.7, BZ1 + 0.14), BAJO_CAMA: V(1.9, 0, BZ1),
    },
  };
}
