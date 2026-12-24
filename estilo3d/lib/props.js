// utilería: cama, mesa de luz, juguetes, puertas, cuadros, árbol, chimenea, regalos
import { THREE, V, mesh, grupo, caja, torno, esfera, tubo, esculpir, paramet, azar, uvMundo, mergeGeometries, clamp, suave } from './base.js';
import { madera, tela, retazos, pintura, fieltro, metal, brillo, cuadro, textura, alfombra, ladrillo } from './materiales.js';

export function pata(alto, mat) { const h = alto; return torno([[0.02, 0], [0.13, 0.01], [0.16, 0.08], [0.09, 0.16], [0.12, 0.22], [0.2, h * 0.33], [0.17, h * 0.44], [0.1, h * 0.52], [0.15, h * 0.57], [0.1, h * 0.62], [0.13, h * 0.75], [0.17, h * 0.8], [0.16, h]], 24); }
export function pilar(alto, mat, parent, p) { const g = grupo(p, parent); mesh(pata(1.3, mat), mat, null, g); mesh(caja(0.34, alto - 1.3, 0.34, 0.05), mat, [0, 1.3 + (alto - 1.3) / 2, 0], g); mesh(torno([[0.16, 0], [0.22, 0.05], [0.1, 0.12], [0.09, 0.18], [0.19, 0.3], [0.17, 0.42], [0.06, 0.5], [0.01, 0.52]], 24), mat, [0, alto, 0], g); return g; }

export function velador(parent, p) {
  const g = grupo(p, parent);
  mesh(torno([[0.01, 0], [0.3, 0.01], [0.32, 0.07], [0.12, 0.14], [0.09, 0.22], [0.22, 0.42], [0.2, 0.58], [0.06, 0.72], [0.05, 0.95]], 32), pintura('#8a5a34', { rep: 1.5, desgaste: 20 }), null, g);
  const tp = textura(512, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#c98a4a'); gr.addColorStop(.6, '#ffd9a0'); gr.addColorStop(1, '#e8a862'); c.fillStyle = gr; c.fillRect(0, 0, 512, 256); const R = azar(3); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(90,40,10,${R() * .18})`; c.fillRect(R() * 512, R() * 256, 2, 6); } c.fillStyle = 'rgba(110,50,15,.6)'; for (let x = 20; x < 512; x += 85) { c.save(); c.translate(x, 130); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628, r = i % 2 ? 9 : 22; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); } c.fillRect(0, 0, 512, 12); c.fillRect(0, 240, 512, 16); });
  const pant = new THREE.MeshStandardMaterial({ map: tp, emissiveMap: tp, emissive: 0xffa048, emissiveIntensity: 0.95, side: THREE.DoubleSide, roughness: 0.9, color: 0x554433 });
  mesh(new THREE.CylinderGeometry(0.34, 0.56, 0.62, 48, 1, true), pant, [0, 1.2, 0], g, { cast: false });
  mesh(esfera(0.13, 16, 12), brillo(0xffd9a0, 6), [0, 1.08, 0], g, { cast: false });
  return g;
}
export function peluche(parent, p, color = '#8a5c34') {
  const g = grupo(p, parent), m = fieltro(color, { rep: 2 }), cl = fieltro('#c49a6c'), oj = new THREE.MeshPhysicalMaterial({ color: 0x080504, roughness: 0.15, clearcoat: 1 }), lana = (r) => esculpir(esfera(r, 48, 32), v => v.multiplyScalar(1 + 0.012 * Math.sin(v.x * 80) * Math.sin(v.y * 90) * Math.sin(v.z * 70)));
  mesh(lana(0.36), m, [0, 0.42, 0], g, { s: [1, 1.15, 0.9] });
  const c = grupo([0, 1.02, 0.02], g, [0.05, 0, 0.17]);
  mesh(lana(0.31), m, null, c, { s: [1.08, 0.95, 0.95] }); mesh(lana(0.14), cl, [0, -0.07, 0.25], c, { s: [1.15, 0.85, 0.9] }); mesh(esfera(0.05, 16, 12), oj, [0, -0.02, 0.38], c, { s: [1.3, 0.9, 0.8] });
  mesh(esfera(0.045, 16, 12), oj, [-0.11, 0.07, 0.28], c);
  mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), metal(0x6a5a44), [0.12, 0.07, 0.285], c, { r: [1.4, 0, 0] });   // ojo de botón
  for (const s of [-1, 1]) { mesh(lana(0.12), m, [s * 0.25, 0.26, 0], c, { s: [1, 1, 0.55] }); mesh(esfera(0.06, 16, 12), cl, [s * 0.25, 0.26, 0.06], c, { s: [1, 1, 0.4] });
    mesh(tubo([V(s * 0.27, 0.65, 0), V(s * 0.46, 0.45, 0.1), V(s * 0.48, 0.2, 0.22)], t => 0.12 - 0.01 * t, 14, 16), m, null, g); mesh(lana(0.13), m, [s * 0.48, 0.2, 0.22], g);
    mesh(tubo([V(s * 0.2, 0.18, 0.1), V(s * 0.33, 0.14, 0.45), V(s * 0.36, 0.14, 0.62)], 0.14, 12, 16), m, null, g); mesh(lana(0.15), m, [s * 0.36, 0.16, 0.65], g); mesh(esfera(0.1, 16, 12), cl, [s * 0.36, 0.16, 0.76], g, { s: [1, 1.1, 0.35] }); }
  mesh(new THREE.TorusGeometry(0.22, 0.045, 12, 40), fieltro('#9e2b2b'), [0, 0.79, 0], g, { r: [1.6, 0.1, 0] });
  return g;
}
export function bloques(parent, lista) {
  const R = azar(8), col = ['#a0433a', '#3f6a78', '#c09a45', '#5d7a48'];
  lista.forEach(([x, y, z, ry, letra], i) => { const t = textura(128, 128, (c) => { c.fillStyle = '#c7a77b'; c.fillRect(0, 0, 128, 128); c.strokeStyle = col[i % 4]; c.lineWidth = 14; c.strokeRect(12, 12, 104, 104); c.fillStyle = col[(i + 1) % 4]; c.font = 'bold 80px serif'; c.textAlign = 'center'; c.fillText(letra, 64, 93); for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(60,30,10,${R() * .25})`; c.fillRect(R() * 128, R() * 128, 2, 4); } });
    const g = caja(0.42, 0.42, 0.42, 0.04); const uv = g.attributes.uv, p = g.attributes.position, n = g.attributes.normal;
    for (let k = 0; k < p.count; k++) { const ax = Math.abs(n.getX(k)), ay = Math.abs(n.getY(k)), az = Math.abs(n.getZ(k)); const u = ax >= ay && ax >= az ? -p.getZ(k) * Math.sign(n.getX(k)) : ay >= az ? p.getX(k) : p.getX(k) * Math.sign(n.getZ(k)); const v = ay > ax && ay >= az ? -p.getZ(k) : p.getY(k); uv.setXY(k, u / 0.42 + 0.5, v / 0.42 + 0.5); }
    mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.65 }), [x, y, z], parent, { r: [0, ry, 0] }); });
}
export function tren(parent, p, ry) {
  const g = grupo(p, parent, [0, ry, 0]), m = [pintura('#8c3a30', { rep: 2, desgaste: 30 }), pintura('#35586a', { rep: 2, desgaste: 30 }), pintura('#a5822f', { rep: 2, desgaste: 30 })], n = madera('#3a2416');
  for (let i = 0; i < 3; i++) { const v = grupo([i * 0.62, 0, 0], g); mesh(caja(0.52, 0.16, 0.3, 0.04), m[i], [0, 0.2, 0], v);
    if (!i) { mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 24), m[1], [-0.08, 0.39, 0], v, { r: [0, 0, Math.PI / 2] }); mesh(caja(0.2, 0.3, 0.28, 0.03), m[0], [0.15, 0.43, 0], v); mesh(torno([[0.04, 0], [0.04, 0.14], [0.075, 0.2], [0.02, 0.2]], 16), n, [-0.17, 0.5, 0], v); }
    else mesh(caja(0.36, 0.2, 0.26, 0.05), m[(i + 1) % 3], [0, 0.38, 0], v, { r: [0, 0.1 * i, 0] });
    for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) mesh(new THREE.TorusGeometry(0.075, 0.035, 10, 20), n, [x, 0.11, z], v); }
  return g;
}
export function libro(parent, p, ry, color, w = 0.6, h = 0.12, d = 0.45) { const g = grupo(p, parent, [0, ry, 0]); const t = tela(color, { rep: 1 }); mesh(caja(w, 0.025, d, 0.01), t, [0, h / 2, 0], g); mesh(caja(w, 0.025, d, 0.01), t, [0, -h / 2, 0], g); mesh(caja(0.05, h, d, 0.02), t, [-w / 2 + 0.02, 0, 0], g); mesh(caja(w - 0.06, h - 0.02, d - 0.04, 0.01), new THREE.MeshStandardMaterial({ color: 0xbfae8a, roughness: 0.95 }), [0.01, 0, 0], g); return g; }
export function marco(parent, p, w, h, seed, rz = 0, ry = 0) { const g = grupo(p, parent, [0, ry, rz]), m = madera(seed % 2 ? '#4a2c17' : '#6b4a22', { rep: 1.5 }); for (const s of [-1, 1]) { mesh(caja(0.11, h + 0.11, 0.12, 0.04), m, [s * w / 2, 0, 0], g); mesh(caja(w + 0.11, 0.11, 0.12, 0.04), m, [0, s * h / 2, 0], g); } mesh(new THREE.PlaneGeometry(w, h), cuadro(seed), [0, 0, 0.01], g); return g; }
export function ventana(parent, p, w, h, cielo, marcoMat, i = 1.6) {
  const g = grupo(p, parent);
  const mc = new THREE.MeshBasicMaterial({ map: cielo, color: new THREE.Color(i, i, i), fog: false }); mesh(new THREE.PlaneGeometry(w, h), mc, [0, 0, -0.08], g, { cast: false });
  for (const s of [-1, 1]) { mesh(caja(0.16, h + 0.16, 0.22, 0.04), marcoMat, [s * w / 2, 0, 0], g); mesh(caja(w + 0.16, 0.16, 0.22, 0.04), marcoMat, [0, s * h / 2, 0], g); }
  mesh(caja(0.09, h, 0.1, 0.02), marcoMat, [0, 0, 0], g); mesh(caja(w, 0.09, 0.1, 0.02), marcoMat, [0, h * 0.12, 0], g);
  mesh(caja(w + 0.45, 0.14, 0.45, 0.05), marcoMat, [0, -h / 2 - 0.1, 0.12], g);
  return g;
}
export function cortina(parent, p, ancho, alto, mat, lado) {
  const g = paramet((u, v) => { const ata = 1 - 0.55 * Math.exp(-((v - 0.38) ** 2) / 0.02); return V(lado * (u * ancho * ata), v * alto, Math.sin(u * 22) * 0.11 * (0.5 + 0.5 * ata) + u * 0.02); }, 60, 40, 2, 4);
  mesh(g, mat, p, parent);
}
export function puerta(parent, p, ry, color, abierta = 0) {
  const g = grupo(p, parent, [0, ry, 0]), m = pintura(color, { rep: 0.4 }), mr = madera('#2e1b10', { rep: 0.6 });
  for (const s of [-1, 1]) mesh(caja(0.24, 5.2, 0.24, 0.05), mr, [s * 1.12, 2.6, 0], g); mesh(caja(2.6, 0.3, 0.3, 0.06), mr, [0, 5.3, 0], g); mesh(caja(2.8, 0.1, 0.36, 0.03), mr, [0, 5.5, 0], g);
  const h = grupo([-1, 0, 0], g, [0, -abierta, 0]);
  mesh(caja(2.0, 5.1, 0.1, 0.02, 0.4), m, [1, 2.55, 0], h);
  for (const [y, a] of [[0.85, 1.1], [2.45, 1.5], [4.15, 1.3]]) for (const x of [0.55, 1.45]) { mesh(caja(0.66, a, 0.05, 0.02, 0.4), m, [x, y, 0.06], h); mesh(caja(0.46, a - 0.22, 0.05, 0.025, 0.4), m, [x, y, 0.095], h); }
  mesh(esfera(0.09, 20, 14), metal(), [1.82, 2.35, 0.17], h); mesh(caja(0.09, 0.3, 0.03, 0.01), metal(), [1.82, 2.2, 0.07], h);
  return g;
}
export function regalo(parent, p, s, ry, color, cinta) {
  const g = grupo(p, parent, [0, ry, 0]), papel = tela(color, { rep: 1, patron: s[0] > 0.8 ? 'cuadros' : s[1] > 0.55 ? 'rayas' : 'lunares', p2: '#d8c08a', hilo: 6 }); papel.roughness = 0.45; papel.sheen = 0; const c = new THREE.MeshPhysicalMaterial({ color: cinta, roughness: 0.3, clearcoat: 0.5 });
  const [w, h, d] = s; mesh(caja(w, h, d, 0.04, 1), papel, [0, h / 2, 0], g); mesh(caja(w + 0.05, 0.12, d + 0.05, 0.03, 1), papel, [0, h - 0.04, 0], g);
  mesh(caja(0.11, h + 0.04, d + 0.09, 0.02), c, [0, h / 2 + 0.01, 0], g); mesh(caja(w + 0.09, h + 0.02, 0.11, 0.02), c, [0, h / 2, 0], g);
  for (const k of [-1, 1]) { mesh(tubo([V(0, h + 0.04, 0), V(k * 0.18, h + 0.22, 0.02), V(k * 0.3, h + 0.13, 0), V(0.02 * k, h + 0.05, 0)], 0.035, 30, 8, 0.35), c, null, g); mesh(tubo([V(0, h + 0.05, 0), V(k * 0.14, h + 0.07, 0.18), V(k * 0.24, h - 0.02, d / 2 + 0.08)], 0.03, 12, 8, 0.3), c, null, g); }
  return g;
}
export function arbol(parent, p, alto = 7) {
  const R = azar(17), g = grupo(p, parent);
  mesh(new THREE.CylinderGeometry(0.16, 0.24, alto * 0.8, 12), madera('#3a2414'), [0, alto * 0.4, 0], g);
  mesh(torno([[0.02, 0], [0.55, 0], [0.7, 0.55], [0.75, 0.62], [0.6, 0.62]], 32), pintura('#7a2a26', { rep: 1, desgaste: 20 }), null, g);
  // ramita con agujas
  const agujas = [];
  for (let i = 0; i < 46; i++) { const t = i / 46, a = i * 2.4, q = V(0, 0, t * 0.6), d = V(Math.cos(a) * 0.75, Math.sin(a) * 0.4 - 0.1, 0.65).normalize(), L = 0.17 * (1 - t * 0.35); agujas.push(tubo([q, q.clone().addScaledVector(d, L * 0.5), q.clone().addScaledVector(d, L)], k => 0.012 * (1 - k * 0.8), 2, 4)); }
  agujas.push(tubo([V(0, 0, 0), V(0, 0, 0.62)], 0.02, 2, 5));
  const rama = mergeGeometries(agujas), N = 900;
  const im = new THREE.InstancedMesh(rama, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }), N); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  const radio = y => 2.25 * Math.pow(1 - (y - 1.0) / (alto - 0.8), 0.9) + 0.12;
  for (let i = 0; i < N; i++) { const y = 1.0 + Math.pow(R(), 1.25) * (alto - 1.1), a = i * 2.39996, r = radio(y), s = 0.55 + r * 0.42; const rin = r * R() * 0.55;
    e.set(0.25 + R() * 0.4 - (y > alto - 1.3 ? 1.2 : 0), a, 0, 'YXZ'); q.setFromEuler(e); M.compose(V(Math.sin(a) * rin, y + R() * 0.2, Math.cos(a) * rin), q, V(s, s, Math.max(0.3, (r - rin) / 0.62) * (0.85 + R() * 0.3))); im.setMatrixAt(i, M); im.setColorAt(i, col.setHSL(0.36 + R() * 0.07, 0.45, 0.07 + R() * 0.07)); }
  im.castShadow = im.receiveShadow = true; g.add(im);
  // luces y adornos
  const colores = [0xff2a1a, 0xffa628, 0x2fbf5a, 0x2a6dff, 0xff4fa0], luces = [];
  for (let i = 0; i < 80; i++) { const t = i / 80, y = 1.15 + t * (alto - 1.6), a = i * 0.83, r = radio(y) * 0.98; const c = colores[i % 5]; const m = brillo(c, 5); mesh(esfera(0.05, 10, 8), m, [Math.sin(a) * r, y, Math.cos(a) * r], g, { cast: false, s: [1, 1.5, 1] }); luces.push({ m, c, f: R() * 6, calida: i % 5 < 2 }); }
  const cab = []; for (let i = 0; i <= 500; i++) { const t = i / 80 * 80 / 500, y = 1.15 + t * (alto - 1.6), a = t * 80 * 0.83, r = radio(y) * 0.95; cab.push(V(Math.sin(a) * r, y - 0.05 * Math.abs(Math.sin(a * 3)), Math.cos(a) * r)); }
  mesh(tubo(cab, 0.012, 600, 5), new THREE.MeshStandardMaterial({ color: 0x0a120a }), null, g, { cast: false });
  for (let i = 0; i < 34; i++) { const y = 1.4 + R() * (alto - 2.6), a = R() * 6.283, r = radio(y) * 0.93; const m = new THREE.MeshPhysicalMaterial({ color: [0x8c1018, 0xb8862a, 0x26406a, 0xbfc4c8][i % 4], metalness: 0.75, roughness: 0.18 }); mesh(esfera(0.11 + R() * 0.07, 24, 16), m, [Math.sin(a) * r, y, Math.cos(a) * r], g); mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 10), metal(), [Math.sin(a) * r, y + 0.16, Math.cos(a) * r], g); }
  const est = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.15 : 0.36; est[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  mesh(new THREE.ExtrudeGeometry(est, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), new THREE.MeshStandardMaterial({ color: 0xc9a23a, emissive: 0xffb030, emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.3 }), [0, alto + 0.15, 0], g, { r: [0, 0, 0.12] });
  return { g, luces };
}
export function media(parent, p, color, rz) {
  const g = grupo(p, parent, [0, 0, rz]), m = fieltro(color);
  mesh(tubo([V(0, 0, 0), V(0, -0.5, 0), V(0.05, -0.78, 0), V(0.32, -0.9, 0)], t => 0.17 - 0.02 * Math.sin(t * 3), 24, 16, 0.55), m, null, g);
  mesh(esfera(0.155, 16, 12), m, [0.32, -0.9, 0], g, { s: [1, 1, 0.55] }); mesh(caja(0.42, 0.18, 0.26, 0.08), fieltro('#d8cfc0'), [0, 0, 0], g);
}
export function chimenea(parent, p) {
  const g = grupo(p, parent), l = ladrillo(), mr = madera('#3b2213', { rep: 0.8 });
  mesh(caja(0.7, 2.8, 0.9, 0.06), l, [-1.25, 1.4, 0], g); mesh(caja(0.7, 2.8, 0.9, 0.06), l, [1.25, 1.4, 0], g); mesh(caja(3.2, 0.8, 0.9, 0.06), l, [0, 2.6, 0], g); mesh(caja(2.4, 6, 0.7, 0.08), l, [0, 6.2, -0.1], g);
  mesh(new THREE.PlaneGeometry(1.8, 2.2), new THREE.MeshStandardMaterial({ color: 0x0d0806, roughness: 1 }), [0, 1.1, -0.35], g);
  mesh(caja(3.7, 0.22, 1.25, 0.07), mr, [0, 3.11, 0.08], g); mesh(caja(3.5, 0.1, 1.1, 0.04), mr, [0, 2.95, 0.08], g); mesh(caja(3.6, 0.18, 1.4, 0.06), l, [0, 0.09, 0.2], g);
  const R = azar(5), brasas = [];
  for (let i = 0; i < 40; i++) { const m = brillo(R() < .5 ? 0xff4a0a : 0xff8a1a, 1 + R() * 3); brasas.push([m, m.emissiveIntensity, R() * 6]); mesh(esfera(0.05 + R() * 0.08, 7, 5), m, [R() * 1.4 - 0.7, 0.22 + R() * 0.12, R() * 0.35 - 0.1], g, { cast: false }); }
  for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.4, 12), madera('#1d110a', { rug: 1 }), [R() * 0.2 - 0.1, 0.38 + i * 0.1, -0.05 + i * 0.08], g, { r: [0, R() - 0.5, Math.PI / 2 + R() * 0.3 - 0.15] });
  media(g, [-1.25, 2.95, 0.74], '#8f2028', 0.06); media(g, [-0.3, 2.95, 0.74], '#2f5a3c', -0.08); media(g, [1.1, 2.95, 0.74], '#8f2028', 0.1);
  for (const [x, h] of [[-1.5, 0.55], [-1.25, 0.34], [1.55, 0.45]]) { mesh(new THREE.CylinderGeometry(0.09, 0.1, h, 16), new THREE.MeshPhysicalMaterial({ color: 0xc9b99a, roughness: 0.5 }), [x, 3.22 + h / 2, 0.2], g); mesh(esfera(0.045, 12, 10), brillo(0xffa030, 8), [x, 3.3 + h, 0.2], g, { s: [1, 2.2, 1], cast: false }); }
  marco(g, [0.25, 3.75, 0.3], 0.8, 1.0, 12, -0.05);
  return { g, brasas };
}
