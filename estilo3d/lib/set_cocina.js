// cocina del rancho de set_patio (lugar 'adentro'): mismos adobe, paja, madera y hierro. Dos lugares: 'cocina' (interior de noche) y 'afuera' (la misma ventana y puerta desde el patio embarrado).
// Todo función pura de t. Cámara far ≥170. En 'afuera' la puerta queda a la IZQUIERDA de la ventana (se ve desde el otro lado).
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, azar, clamp, mergeGeometries, uvMundo } from './base.js';
import { textura, madera, tela, metal } from './materiales.js';
import { foco, punto, direccional, polvo, lucesDeToma } from './luces.js';
import { adobe, paja, flecos, pasto } from './set_llano.js';
import { sueloReflejo } from './realce.js';

const PI = Math.PI, TAU = PI * 2;
// ventana: ancho 2.4, de y 1.35 a 3.85 · puerta: ancho 1.6, alto 4.2, hendija abajo .24
const VW = 2.4, VY0 = 1.35, VY1 = 3.85, VY = (VY0 + VY1) / 2, VH = VY1 - VY0, PW = 1.6, PH = 4.2, HEND = 0.24, Z = -3.4;
const VX = 1.15, PX = 3.45, VXa = 0, PXa = -2.3;   // centros x en 'cocina' y en 'afuera'

export function cocina(sc) {
  const R = azar(1281), rr = (a, b) => a + R() * (b - a);
  const std = o => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  const basico = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  const plano = (w, h, mat, p, parent, r) => mesh(new THREE.PlaneGeometry(w, h), mat, p, parent, { cast: false, recv: false, r });
  const sinZ = m => { m.userData.noZ = true; return m; };
  sc.background = new THREE.Color(0x0e2630); sc.fog = new THREE.FogExp2(0x1d4650, 0.004);
  const radial = textura(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 'rgba(255,255,255,.9)'], [.25, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const resplandor = (parent, p, k, color, op = 0.6) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(...p); s.scale.setScalar(k); s.userData.noZ = true; parent.add(s); return s; };

  // ---------- materiales (los de set_patio) ----------
  const mmad = madera('#6a442c', { rug: 0.75 }), mmad2 = madera('#4c3222', { rug: 0.85 }), mmad3 = madera('#8a6038', { rug: 0.7 });
  [mmad, mmad2, mmad3].forEach(m => m.emissive.set(0x080a0c));
  const hierro = std({ color: 0x4a4c52, metalness: 0.75, roughness: 0.42, emissive: 0x0c0e12 });
  const barro = std({ color: 0x9a4c2c, roughness: 0.45, emissive: 0x100604 });
  const laton = metal(0xe8bc5c, 0.3); laton.emissive.set(0x3a2808);
  const muro = adobe({ base: '#a4643e', rep: 1, seed: 47 }); muro.bumpScale = 2;
  const muroFuera = adobe({ base: '#9a5c3e', rep: 1, seed: 43 }); muroFuera.bumpScale = 2.5; muroFuera.emissive.set(0x140604);
  const mpaja = paja({ base: '#7a6434', rx: 3, ry: 1, seed: 29 });
  const tPiso = textura(512, 512, c => { const r = azar(48); c.fillStyle = '#6e3824'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${r() < .5 ? '30,10,4' : '200,130,90'},${r() * .35})`; c.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 4); } }); tPiso.repeat.set(3, 3);
  const mPiso = std({ map: tPiso, bumpMap: tPiso, bumpScale: 2, roughness: 0.85 });
  const bloque = (parent, x0, x1, y0, y1, z0, z1, mat) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); uvMundo(g, 0.27); return mesh(g, mat, null, parent); };
  // pared z=Z de x0 a x1 con el hueco de la ventana (vx) y el de la puerta (px)
  const pared = (parent, x0, x1, H, vx, px, mat) => {
    const h = [[px - PW / 2, px + PW / 2, 0, PH], [vx - VW / 2, vx + VW / 2, VY0, VY1]].sort((a, b) => a[0] - b[0]);
    let x = x0; for (const [a, b, y0, y1] of h) { bloque(parent, x, a, 0, H, Z - 0.22, Z, mat); if (y0) bloque(parent, a, b, 0, y0, Z - 0.22, Z, mat); bloque(parent, a, b, y1, H, Z - 0.22, Z, mat); x = b; }
    bloque(parent, x, x1, 0, H, Z - 0.22, Z, mat);
  };

  // ---------- ventana: marco, hojas de vidrio y persiana de tablitas (la misma en los dos lugares) ----------
  const tVidrio = textura(256, 256, c => { c.clearRect(0, 0, 256, 256); c.filter = 'blur(5px)'; for (const [x, w, a] of [[36, 20, .5], [70, 6, .35], [196, 12, .28]]) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w - 90, 256); c.lineTo(x - 90, 256); c.fill(); }
    const r = azar(8); c.filter = 'none'; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(230,250,255,${.2 + r() * .5})`; c.beginPath(); c.ellipse(r() * 256, r() * 256, 1 + r() * 1.3, 1.5 + r() * 3, 0, 0, 7); c.fill(); } });
  const tablita = madera('#c09058', { rug: 0.7 }); tablita.emissive.set(0x140c04);
  const N = 17, PASO = VH / N;
  const ventana = (parent, x, persZ, caraZ) => {
    for (const s of [-1, 1]) mesh(caja(0.17, VH + 0.34, 0.34, 0.035), mmad2, [x + s * (VW / 2 + 0.06), VY, Z - 0.06], parent);
    mesh(caja(VW + 0.34, 0.18, 0.36, 0.035), mmad2, [x, VY1 + 0.07, Z - 0.06], parent);
    mesh(caja(VW + 0.5, 0.15, 0.5, 0.035), mmad, [x, VY0 - 0.055, Z - 0.03], parent);
    mesh(caja(0.055, VH, 0.06, 0.012), mmad2, [x, VY, Z - 0.1], parent); mesh(caja(VW, 0.055, 0.06, 0.012), mmad2, [x, VY + 0.42, Z - 0.1], parent);
    const v = sinZ(plano(VW, VH, basico({ map: tVidrio, color: 0x9ad0e0, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }), [x, VY, Z - 0.1 + caraZ], parent)); v.renderOrder = 3;
    const tab = Array.from({ length: N }, (_, i) => mesh(caja(VW - 0.05, i ? PASO * 0.93 : 0.12, 0.04, 0.012), i ? tablita : mmad, [x, VY1, persZ], parent));
    const soga = std({ color: 0xc8b088 }), cintas = [-0.33, 0.33].map(k => mesh(caja(0.04, 1, 0.014, 0.004), soga, [x + k * VW, VY1, persZ + 0.035 * caraZ / Math.abs(caraZ)], parent, { cast: false }));
    mesh(tubo([V(x - VW / 2, VY1 - 0.04, persZ), V(x + VW / 2, VY1 - 0.04, persZ)], 0.055, 2, 10), mmad2, null, parent);
    return { vidrio: v, poner(k, t) {
      const bajo = VY1 - 0.3 - clamp(k) * (VH - 0.36);
      tab.forEach((m, i) => { const y = Math.min(bajo + i * PASO, VY1 - 0.08 - (N - 1 - i) * 0.014); m.position.y = y; m.rotation.x = y < bajo + i * PASO - 0.001 ? PI / 2.3 : 0.16; });
      cintas.forEach(c => { c.scale.y = VY1 - bajo; c.position.y = (VY1 + bajo) / 2; });
    } };
  };

  // ---------- puerta de tablas con hendija (bisagra a la derecha en cocina) ----------
  const puertaDe = (parent, px, adentro) => {
    const lado = adentro ? 1 : -1, hoja = grupo([px + lado * PW / 2, 0, Z - (adentro ? 0.02 : 0.11)], parent);
    for (let i = 0; i < 5; i++) mesh(caja(PW / 5 - 0.012, PH - HEND - 0.04 - (i % 2) * .03, 0.12, 0.025), i % 2 ? mmad : mmad3, [-lado * (PW / 10 + i * PW / 5), HEND + (PH - HEND) / 2 - 0.02, 0], hoja);
    const f = 1;
    mesh(caja(PW - 0.02, PH - HEND - 0.08, 0.04, 0.012), mmad2, [-lado * PW / 2, HEND + (PH - HEND) / 2 - 0.02, -f * 0.045], hoja);
    for (const y of [0.75, 3.45]) { mesh(caja(PW - 0.1, 0.17, 0.045, 0.015), hierro, [-lado * PW / 2, y, f * 0.075], hoja); for (let i = 0; i < 6; i++) mesh(esfera(0.042, 10, 8), hierro, [-lado * (0.18 + i * 0.25), y, f * 0.105], hoja); }
    if (!adentro) { mesh(caja(0.36, 0.46, 0.05, 0.04), hierro, [-lado * (PW - 0.3), 1.9, 0.09], hoja); mesh(new THREE.TorusGeometry(0.13, 0.032, 10, 24), hierro, [-lado * (PW - 0.3), 1.72, 0.14], hoja); mesh(new THREE.CircleGeometry(0.04, 16), basico({ color: 0x020202 }), [-lado * (PW - 0.3), 2.0, 0.118], hoja, { cast: false }); }
    for (const s of [-1, 1]) mesh(caja(0.19, PH + 0.1, 0.36, 0.04), mmad2, [px + s * (PW / 2 + 0.085), PH / 2 + 0.05, Z - 0.06], parent);
    mesh(caja(PW + 0.4, 0.23, 0.38, 0.04), mmad2, [px, PH + 0.11, Z - 0.06], parent);
    mesh(caja(PW, 0.04, 0.4, 0.012), mmad, [px, 0.012, Z - 0.08], parent);
    return hoja;
  };

  const A = grupo(null, sc), B = grupo(null, sc);
  // cielo de noche para lo que se ve por la ventana y la hendija
  const tNoche = textura(512, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); [[0, '#0b2438'], [.5, '#2a6078'], [.72, '#4e8c94'], [1, '#0c2428']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    const r = azar(21); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(230,246,255,${r() * .8})`; c.fillRect(r() * 512, r() * 220, 2, 2); }
    c.fillStyle = 'rgba(244,241,226,1)'; c.beginPath(); c.arc(262, 175, 20, 0, 7); c.fill(); });
  const monte = (seed, palmas = 3) => textura(1024, 512, c => { const r = azar(seed); c.clearRect(0, 0, 1024, 512); c.fillStyle = c.strokeStyle = '#fff'; const bola = (x, y, q) => { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); };
    for (let x = 0; x < 1050; x += 30 + r() * 30) { const h = 90 + r() * 150; c.lineWidth = 5 + r() * 8; c.beginPath(); c.moveTo(x, 512); c.lineTo(x + (r() - .5) * 30, 512 - h); c.stroke(); for (let i = 0; i < 50; i++) bola(x + (r() - .5) * 100, 512 - h + (r() - .4) * 80, 5 + r() * 14); }
    for (let i = 0; i < 400; i++) bola(r() * 1024, 480 - r() * r() * 100, 8 + r() * 24); c.fillRect(0, 470, 1024, 42);
    for (let i = 0; i < palmas; i++) { const x = 80 + r() * 860, y = 70 + r() * 90; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 10, 512); c.quadraticCurveTo(x - 8, 300, x, y); c.stroke(); for (let k = 0; k < 11; k++) { const a = -PI + k / 10 * PI, L = 60 + r() * 40; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * .7, y + Math.sin(a) * L * .7 - 12, x + Math.cos(a) * L, y + Math.sin(a) * L * .4 + 30); c.stroke(); } } });
  const sils = [monte(61), monte(62, 4)];

  // =================== COCINA (interior) ===================
  const puertas = [], llamas = [];
  let perA, hojaA, llaveG, lunaFuera, halo, mVidrioF, mLlama, charcoLuz, farolG, monteVentana;
  {
    plano(14, 14, mPiso, [0, 0, 3.6], A, [-PI / 2, 0, 0]).receiveShadow = true;
    pared(A, -4.7, 5.0, 12, VX, PX, muro);
    for (const [x, ry] of [[-4.6, PI / 2], [4.9, -PI / 2]]) { const g = new THREE.PlaneGeometry(10, 12); const u = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) * 0.27, q.getY(i) * 0.27); mesh(g, muro, [x, 6, 1.5], A, { r: [0, ry, 0] }); }
    // revoque encalado, liso y claro, detrás de la mesa (para las sombras)
    const tCal = textura(512, 1024, c => { const r = azar(63); c.clearRect(0, 0, 512, 1024); c.fillStyle = '#b29a76'; c.beginPath();
      for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, cs = Math.cos(a), sn = Math.sin(a), k = 1 + (r() - .5) * .16; c.lineTo(256 + Math.sign(cs) * Math.pow(Math.abs(cs), .22) * 244 * k, 560 + Math.sign(sn) * Math.pow(Math.abs(sn), .16) * 530 * k); } c.fill();
      c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 1024, q = 30 + r() * 90, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, r() < .5 ? 'rgba(150,110,70,.13)' : 'rgba(255,240,205,.14)'); g.addColorStop(1, 'rgba(150,110,70,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
      for (let i = 0; i < 11; i++) { let x = r() * 512, y = r() * 1024; c.strokeStyle = 'rgba(80,50,30,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) c.lineTo(x += (r() - .5) * 34, y += r() * 24); c.stroke(); }
      for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${r() < .5 ? '90,60,30' : '255,245,220'},${r() * .2})`; c.fillRect(r() * 512, r() * 1024, 1 + r() * 3, 1 + r() * 2); } });
    mesh(new THREE.PlaneGeometry(2.3, 5.45), std({ map: tCal, alphaTest: 0.5, roughness: 0.95 }), [-1.25, 2.65, Z + 0.012], A, { cast: false });
    // techo: paja, flecos y vigas
    mesh(paramet((u, v) => V(-4.8 + u * 9.9, 6.6 - v * 0.9 + 0.06 * Math.sin(u * 60), Z - 0.1 + v * 2.4), 50, 8, 1, 1), mpaja, null, A, { cast: false });
    flecos(A, [-4.5, 5.65, -1.0], [4.9, 5.65, -1.0], mpaja, { n: 300, largo: 0.3, seed: 9, r: 0.02 });
    mesh(tubo([V(-4.65, 5.62, Z + 0.12), V(0, 5.52, Z + 0.12), V(4.95, 5.62, Z + 0.12)], 0.13, 30, 9), mmad2, null, A);
    for (const x of [-4.3, -0.05, 2.5]) mesh(tubo([V(x, 6.6, Z), V(x + 0.05, 5.6, -1.0)], 0.1, 8, 8), mmad2, null, A, { cast: false });

    perA = ventana(A, VX, Z + 0.07, 0.05);
    hojaA = puertaDe(A, PX, true);
    // lo de afuera (ventana y hendija): cielo, monte y barro
    plano(8, 8, basico({ map: tNoche }), [2.0, 2.4, -7.4], A);
    lunaFuera = A.children[A.children.length - 1].material;
    monteVentana = plano(8, 3.4, basico({ map: sils[1], color: 0x06222a, alphaTest: 0.5 }), [2.0, 1.55, -6.6], A);
    plano(7, 4.4, std({ color: 0x3a2418, roughness: 0.35 }), [2.2, -0.01, -5.6], A, [-PI / 2, 0, 0]);
    mesh(caja(2.3, 0.44, 0.7, 0.09), mmad2, [VX, 0.22, -4.15], A);   // banco de afuera, bajo la ventana

    // cerradura grande de hierro y LLAVE de bronce (gira sobre z); va con la hoja
    const cx = -1.2, cy = 1.9;
    mesh(caja(0.66, 0.86, 0.08, 0.08), hierro, [cx, cy, 0.09], hojaA);
    for (const x of [-0.25, 0.25]) for (const y of [-0.34, 0.34]) mesh(esfera(0.048, 10, 8), std({ color: 0xa8aab0, metalness: 0.8, roughness: 0.35 }), [cx + x, cy + y, 0.135], hojaA);
    mesh(new THREE.TorusGeometry(0.135, 0.03, 10, 28), hierro, [cx, cy, 0.135], hojaA);
    mesh(new THREE.CircleGeometry(0.11, 24), basico({ color: 0x020202 }), [cx, cy, 0.134], hojaA, { cast: false });
    llaveG = grupo([cx, cy, 0.13], hojaA);
    mesh(tubo([V(0, 0, 0), V(0, 0, 0.36)], 0.055, 2, 12), laton, null, llaveG);
    for (const [z, r] of [[0.14, 0.095], [0.33, 0.1]]) mesh(new THREE.TorusGeometry(r - 0.035, 0.034, 10, 24), laton, [0, 0, z], llaveG);
    const ojo = grupo([0, 0, 0.56], llaveG, [0, PI / 2, 0]);   // x local = -z de la puerta
    mesh(new THREE.TorusGeometry(0.19, 0.058, 14, 40), laton, null, ojo, { s: [1, 1.15, 1] });
    for (const [x, y] of [[-0.19, 0], [0, 0.22], [0, -0.22]]) mesh(esfera(0.085, 16, 12), laton, [x, y, 0], ojo);
    mesh(caja(0.7, 0.12, 0.07, 0.03), hierro, [-1.15, 2.75, 0.09], hojaA);   // pasador

    // ---------- alacena ----------
    const ax = -3.25, al = grupo([ax, 0, Z], A), fondoM = madera('#7a5434', { tablas: 5, rug: 0.85 }); fondoM.emissive.set(0x140a04);
    mesh(caja(1.7, 3.0, 0.06, 0.015), fondoM, [0, 2.6, 0.05], al);
    for (const s of [-1, 1]) mesh(caja(0.11, 4.2, 0.74, 0.025), mmad, [s * 0.85, 2.1, 0.39], al);
    for (const y of [1.08, 1.95, 2.85, 3.75]) mesh(caja(1.65, 0.09, 0.72, 0.02), mmad3, [0, y, 0.39], al);
    mesh(caja(1.98, 0.16, 0.86, 0.04), mmad2, [0, 4.24, 0.4], al); mesh(tubo([V(-0.9, 4.33, 0.8), V(0, 4.6, 0.8), V(0.9, 4.33, 0.8)], 0.055, 24, 8), mmad2, null, al);
    mesh(caja(1.6, 0.93, 0.66, 0.03), mmad2, [0, 0.57, 0.37], al);
    for (const s of [-1, 1]) { mesh(caja(0.7, 0.72, 0.06, 0.025), mmad, [s * 0.39, 0.57, 0.72], al); mesh(esfera(0.06, 12, 10), laton, [s * 0.12, 0.6, 0.78], al); }
    // cacharros (el estante del medio deja libre el centro para el frasco de miel)
    const cantaro = (x, y, z, k, mat = barro) => mesh(torno([[0.02, 0], [0.11, 0.01], [0.2, 0.18], [0.16, 0.34], [0.08, 0.4], [0.1, 0.47], [0.02, 0.45]], 20), mat, [x, y, z], al, { s: k });
    const loza = std({ color: 0xd8ccb0, roughness: 0.35 });
    cantaro(-0.55, 1.12, 0.35, 1.0); cantaro(0.55, 1.12, 0.4, 0.75, loza);
    cantaro(-0.58, 1.99, 0.3, 0.8, loza); cantaro(0.6, 1.99, 0.32, 1.05);
    const porongo = std({ color: 0xb08840, roughness: 0.55 });
    for (const [x, k] of [[-0.45, 1], [-0.02, 0.75]]) mesh(torno([[0.02, 0], [0.13, 0.01], [0.22, 0.14], [0.19, 0.27], [0.08, 0.36], [0.11, 0.46], [0.09, 0.54], [0.02, 0.57]], 20), porongo, [x, 2.9, 0.32], al, { s: k });
    cantaro(0.55, 2.9, 0.4, 0.9); cantaro(-0.35, 3.8, 0.35, 0.7); 
    for (const s of [-1, 1]) {
      const h = grupo([s * 0.82, 0, 0.78], al);
      for (const [y, a] of [[1.19, 0.08], [3.6, 0.14]]) mesh(caja(0.8, a, 0.07, 0.02), mmad, [-s * 0.405, y, 0], h);
      for (const x of [0.06, 0.75]) mesh(caja(0.12, 2.55, 0.07, 0.02), mmad, [-s * x, 2.42, 0], h);
      mesh(caja(0.66, 2.3, 0.035, 0.012), mmad3, [-s * 0.405, 2.42, -0.01], h); mesh(caja(0.7, 0.09, 0.06, 0.02), mmad, [-s * 0.405, 2.4, 0], h);
      mesh(esfera(0.065, 12, 10), laton, [-s * 0.72, 2.2, 0.085], h);
      puertas.push({ h, s });
    }

    // ---------- mesa, dos sillas ----------
    const mesa = grupo([-1.25, 0, -1.45], A);
    mesh(caja(1.85, 0.13, 1.15, 0.05), mmad3, [0, 1.285, 0], mesa); mesh(caja(1.65, 0.16, 0.95, 0.03), mmad, [0, 1.15, 0], mesa);
    for (const x of [-0.76, 0.76]) for (const z of [-0.42, 0.42]) mesh(tubo([V(x * 1.04, 0, z * 1.04), V(x, 1.2, z)], t => 0.075 + 0.02 * t, 4, 9), mmad2, null, mesa);
    const asiento = paja({ base: '#9a7c44', rx: 2, ry: 1, seed: 31 });
    for (const [x, s] of [[-2.65, 1], [0.15, -1]]) { const c = grupo([x, 0, -1.4], A, [0, s * 0.12, 0]);
      mesh(caja(0.72, 0.1, 0.72, 0.04), asiento, [0, 0.82, 0], c);
      for (const px of [-0.3, 0.3]) for (const pz of [-0.3, 0.3]) mesh(tubo([V(px * s * 1.06, 0, pz * 1.06), V(px * s, px < 0 ? 1.95 : 0.82, pz)], 0.052, 4, 8), mmad2, null, c);
      for (const y of [1.3, 1.62, 1.9]) mesh(caja(0.06, 0.14, 0.62, 0.025), mmad, [-0.3 * s, y, 0], c);
      for (const pz of [-0.3, 0.3]) mesh(tubo([V(-0.3, 0.35, pz), V(0.3, 0.35, pz)], 0.028, 2, 6), mmad2, null, c);
    }
    // ---------- farol de mesa (no proyecta sombra: la luz sale de adentro) ----------
    const lata = metal(0x8a6a3a, 0.45), fx = -1.85, fz = -1.15, far = grupo([fx, 1.35, fz], A); farolG = far;
    mesh(torno([[0.02, 0], [0.26, 0], [0.27, 0.05], [0.13, 0.1], [0.2, 0.19], [0.17, 0.25], [0.02, 0.26]], 24), lata, null, far);
    mVidrioF = std({ color: 0xffe0a8, emissive: 0xffa040, emissiveIntensity: 0.5, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false });
    mesh(torno([[0.14, 0.26], [0.21, 0.4], [0.2, 0.56], [0.11, 0.72]], 24), mVidrioF, null, far).userData.noZ = true;
    mesh(torno([[0.02, 0.84], [0.06, 0.82], [0.2, 0.74], [0.11, 0.71], [0.02, 0.71]], 24), lata, null, far);
    mesh(new THREE.TorusGeometry(0.1, 0.017, 8, 24), lata, [0, 0.92, 0], far);
    for (const s of [-1, 1]) mesh(tubo([V(s * 0.19, 0.2, 0), V(s * 0.27, 0.48, 0), V(s * 0.17, 0.74, 0)], 0.015, 12, 6), lata, null, far);
    far.traverse(o => { o.castShadow = false; });
    mLlama = basico({ color: new THREE.Color(5, 2.8, 0.9) });
    const ll = grupo([0, 0.3, 0], far); mesh(torno([[0.002, 0], [0.05, 0.05], [0.058, 0.1], [0.03, 0.2], [0.002, 0.3]], 14), mLlama, null, ll, { cast: false }); llamas.push(ll);
    halo = resplandor(A, [fx, 1.82, fz + 0.05], 1.6, 0xffa040, 0.5);
    charcoLuz = sinZ(plano(1.8, 1.1, basico({ map: radial, color: 0xffa040, opacity: 0.3, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [fx, 1.357, fz + 0.1], A, [-PI / 2, 0, 0]));
    // ---------- detalles con apoyo ----------
    const estera = paja({ base: '#9a7c44', rx: 3, ry: 2, seed: 33 });
    mesh(caja(1.9, 0.05, 1.0, 0.02), estera, [PX - 0.2, 0.028, -2.4], A);
    mesh(torno([[0.02, 0], [0.28, 0.02], [0.52, 0.45], [0.46, 0.85], [0.22, 1.05], [0.26, 1.2], [0.2, 1.2], [0.02, 1.15]], 32), barro, [-4.1, 0, -0.9], A);
    // repisa con cántaros sobre la ventana y ristra de ajos entre ventana y puerta
    mesh(caja(1.7, 0.09, 0.36, 0.02), mmad, [VX, 4.45, Z + 0.18], A);
    for (const [x, k] of [[-0.55, 0.85], [-0.05, 0.65], [0.5, 1.0]]) mesh(torno([[0.02, 0], [0.1, 0.01], [0.19, 0.18], [0.15, 0.34], [0.07, 0.4], [0.09, 0.47], [0.02, 0.45]], 20), barro, [VX + x, 4.49, Z + 0.2], A, { s: k });
    { const x = (VX + VW / 2 + PX - PW / 2) / 2, ajo = std({ color: 0xe8ddc4 }); mesh(tubo([V(x, 4.9, Z + 0.06), V(x, 3.1, Z + 0.07)], 0.012, 2, 5), mmad2, null, A); for (let i = 0; i < 13; i++) mesh(esfera(0.075, 10, 8), ajo, [x + (i % 2 ? .05 : -.05), 4.4 - i * 0.095, Z + 0.09], A, { s: [1, 1.15, 1] }); mesh(esfera(0.035, 8, 6), hierro, [x, 4.9, Z + 0.05], A); }
  }

  // =================== AFUERA ===================
  const RANCHO_LEJOS = V(5.3, 0, -19);
  let perB, hojaB, dentroFondo, luzPiso, luzAlero, lejosHalo, luzHend, mLejos;
  {
    // cielo, estrellas y luna
    const tc = textura(64, 1024, c => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#061420'], [.28, '#0d2c40'], [.42, '#1e5266'], [.5, '#4e8c94'], [.56, '#1e4a52'], [1, '#0a1c20']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
    sinZ(mesh(new THREE.SphereGeometry(70, 48, 32), basico({ map: tc, side: THREE.BackSide }), null, B, { cast: false, recv: false }));
    const est = []; for (let i = 0; i < 300; i++) { const a = R() * TAU, e = 0.08 + R() * R() * 1.2; est.push(Math.cos(a) * Math.cos(e) * 64, Math.sin(e) * 64, Math.sin(a) * Math.cos(e) * 64); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(est, 3)); B.add(new THREE.Points(ge, new THREE.PointsMaterial({ color: 0xdff4ff, size: 0.2, fog: false, transparent: true, opacity: 0.8 })));
    mesh(esfera(1.1, 32, 24), basico({ color: new THREE.Color(1.6, 1.75, 1.8) }), [9, 11, -44], B, { cast: false }); resplandor(B, [9, 11, -44], 10, 0x8fd0e0, 0.7);
    // barro
    const tB = textura(1024, 1024, c => { const r = azar(14); c.fillStyle = '#6e3420'; c.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 180; i++) { const x = r() * 1024, y = r() * 1024, q = 30 + r() * 100, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, r() < .55 ? 'rgba(40,14,6,.45)' : 'rgba(180,96,60,.3)'); g.addColorStop(1, 'rgba(120,60,40,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
      for (let i = 0; i < 14000; i++) { c.fillStyle = `rgba(${r() < .5 ? '30,10,4' : '214,140,96'},${r() * .4})`; c.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 4); }
      for (let i = 0; i < 240; i++) { const x = r() * 1024, y = r() * 1024, q = 2 + r() * r() * 9; c.fillStyle = 'rgba(24,6,3,.55)'; c.beginPath(); c.ellipse(x + 2, y + 3, q, q * .7, r() * 3, 0, 7); c.fill(); c.fillStyle = 'rgba(166,108,84,.7)'; c.beginPath(); c.ellipse(x, y, q, q * .7, r() * 3, 0, 7); c.fill(); } });
    tB.repeat.set(5, 5);
    mesh(new THREE.PlaneGeometry(50, 50), std({ map: tB, bumpMap: tB, bumpScale: 3, roughness: 0.55 }), [0, 0, -12], B, { r: [-PI / 2, 0, 0], cast: false });
    // sendero: cinta pisada que se achica hasta el rancho lejano
    const curva = new THREE.CatmullRomCurve3([V(3.6, 0, 6), V(3.1, 0, -1), V(3.9, 0, -6), V(3.4, 0, -11), V(5.3, 0, -18.4)]);
    const tS = textura(128, 1024, c => { const r = azar(72); c.clearRect(0, 0, 128, 1024); const g = c.createLinearGradient(0, 0, 128, 0); [[0, '#1c0c07'], [.3, '#2a130a'], [.5, '#46210f'], [.7, '#2a130a'], [1, '#1c0c07']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; for (let y = 0; y < 1024; y += 6) { const m = 14 + r() * 14; c.fillRect(m, y, 128 - m - 14 - r() * 14, 7); } for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() < .5 ? '6,2,1' : '140,90,66'},${r() * .7})`; c.beginPath(); c.ellipse(30 + r() * 68, r() * 1024, 1 + r() * 4, 1 + r() * 3, 0, 0, 7); c.fill(); } });
    mesh(paramet((u, v) => { const p = curva.getPoint(v), tg = curva.getTangent(v), w = 1.5 - v * 0.6; return V(p.x - tg.z * (u - .5) * w, 0.035, p.z + tg.x * (u - .5) * w); }, 6, 90, 1, 1), std({ map: tS, alphaTest: 0.4, roughness: 0.75, side: THREE.DoubleSide }), null, B, { cast: false });
    // fachada: mismo adobe, esquina en x=1.85 para que se vea el sendero
    pared(B, -5.4, 1.85, 5.4, VXa, PXa, muroFuera);
    bloque(B, 1.63, 1.85, 0, 5.4, -7.2, Z - 0.22, muroFuera); bloque(B, -5.4, -5.18, 0, 5.4, -7.2, Z - 0.22, muroFuera);
    const zoc = adobe({ base: '#6e3020', rep: 1, seed: 44 });
    bloque(B, -5.4, PXa - PW / 2 - 0.19, 0, 0.6, Z, Z + 0.04, zoc); bloque(B, PXa + PW / 2 + 0.19, 1.87, 0, 0.6, Z, Z + 0.04, zoc);
    perB = ventana(B, VXa, Z - 0.28, 0.3);
    hojaB = puertaDe(B, PXa, false);
    // techo de paja y alero con postes (fuera del encuadre de la ventana)
    for (const s of [-1, 1]) mesh(paramet((u, v) => V(-5.9 + u * 8.3, 6.5 - v * 1.6 + 0.05 * Math.sin(u * 61) * v + 0.08 * ((v * 4) % 1), -5.3 + s * v * 2.55), 60, 14, 1, 1), mpaja, null, B);
    flecos(B, [-5.9, 4.92, -2.76], [2.4, 4.92, -2.76], mpaja, { n: 520, largo: 0.34, seed: 3, r: 0.022 });
    for (const x of [-4.4, 1.72]) mesh(tubo([V(x, -0.1, -2.4), V(x + 0.12, 1.4, -2.38), V(x - 0.07, 3.2, -2.45), V(x, 4.95, -2.6)], t => 0.14 - 0.03 * t, 24, 10), mmad, null, B);
    mesh(tubo([V(-5.6, 5.0, -2.6), V(-1.5, 4.93, -2.58), V(2.45, 5.02, -2.6)], 0.11, 30, 10), mmad2, null, B);
    mesh(caja(2.3, 0.14, 0.5, 0.05), mmad2, [VXa, 0.38, -3.05], B); for (const x of [-0.95, 0.95]) mesh(caja(0.22, 0.34, 0.4, 0.06), mmad, [VXa + x, 0.17, -3.05], B);   // banco bajo la ventana
    // interior cálido que se ve por el vidrio: piso, pared del fondo, alacena y cacharros
    plano(7.1, 3.6, mPiso, [-1.75, 0.012, -5.4], B, [-PI / 2, 0, 0]);
    const interior = adobe({ base: '#c08050', rep: 1, seed: 51 }); interior.emissive.set(0x000000);
    bloque(B, -5.4, 1.63, 0, 5.4, -6.7, -6.5, interior); dentroFondo = interior;
    mesh(caja(1.2, 3.3, 0.45, 0.04), mmad, [-1.45, 1.65, -6.28], B); for (const y of [1.6, 2.45, 3.33]) mesh(caja(1.3, 0.09, 0.56, 0.02), mmad2, [-1.45, y, -6.24], B);
    for (const [x, y, k] of [[-1.75, 1.65, 1], [-1.2, 2.5, 0.85], [-1.65, 2.5, 0.6], [-1.35, 3.38, 0.9], [0.45, 3.04, 1], [0.95, 3.04, 0.7]]) mesh(torno([[0.02, 0], [0.11, 0.01], [0.2, 0.18], [0.16, 0.34], [0.08, 0.4], [0.1, 0.47], [0.02, 0.45]], 20), barro, [x, y, -6.12], B, { s: k });
    mesh(caja(1.3, 0.09, 0.4, 0.02), mmad, [0.7, 3.0, -6.3], B);
    // rancho lejano de la abuela
    const lj = grupo([RANCHO_LEJOS.x, 0, RANCHO_LEJOS.z], B), adobeL = std({ color: 0x4a2c24 }), pajaL = std({ color: 0x3c3620 });
    mesh(caja(3.2, 1.9, 2.2, 0.1), adobeL, [0, 0.95, 0], lj);
    { const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(0, 1.5); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 2.8, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 }); mesh(g, pajaL, [0, 1.85, -1.4], lj); }
    mLejos = basico({ color: new THREE.Color(3.2, 1.9, 0.6) });
    mesh(new THREE.PlaneGeometry(0.55, 0.55), mLejos, [-0.55, 1.05, 1.12], lj, { cast: false });
    for (const [w, h] of [[0.06, 0.58], [0.58, 0.06]]) mesh(caja(w, h, 0.05, 0.01), mmad2, [-0.55, 1.05, 1.15], lj, { cast: false });
    mesh(caja(0.55, 1.3, 0.08, 0.03), mmad2, [0.65, 0.65, 1.12], lj);
    lejosHalo = resplandor(lj, [-0.55, 1.05, 1.3], 2.6, 0xffa040, 0.7);
    // monte en capas, hojas del primer plano y pasto
    for (const [z, w, h, color, i, x] of [[-23, 40, 9, 0x0f3038, 0, -3], [-30, 56, 15, 0x1d4a54, 1, 4], [-42, 90, 22, 0x2e6872, 0, -6]]) plano(w, h, basico({ map: sils[i], color, alphaTest: 0.5, side: THREE.DoubleSide }), [x, h / 2 - 0.4, z], B);
    for (const [x, z, w, h] of [[-9, -8, 9, 7], [13.5, -12, 9, 6.5], [-11, 0, 8, 6]]) plano(w, h, basico({ map: sils[1], color: 0x08222a, alphaTest: 0.5, side: THREE.DoubleSide }), [x, h / 2 - 0.3, z], B);
    pasto(B, 420, r => { const x = -9 + r() * 20, z = -18 + r() * 24; const d = Math.abs(x - curva.getPoint(clamp((6 - z) / 24.4)).x); if (d < 1.1 || (x < 2.4 && x > -5.6 && z > -7.5 && z < 2.5) || Math.hypot(x - 5.3, z + 19) < 2.6) return null; return [x, z, 0.22 + r() * 0.5]; }, { seed: 17 });
    pasto(B, 150, r => { const v = 0.15 + r() * 0.8, q = curva.getPoint(v), x = q.x + (r() < .5 ? -1 : 1) * (0.75 - v * 0.25 + r() * 0.3); return x < 2.1 && q.z < -3 && q.z > -7.5 ? null : [x, q.z, 0.3 + r() * 0.45]; }, { seed: 19 });
    pasto(B, 60, r => { const x = r() < .5 ? -5 + r() * 2 : 1.95 + r() * .6, z = -3.4 + r() * 1.4; return [x, z, 0.2 + r() * 0.35]; }, { seed: 18 });
  }
  const charco = sueloReflejo(sc, { y: 0.02, pos: [0, 1], tam: [16, 12], fuerza: 0.85, charcos: 1, borroso: 0.2, color: 0x8fb4bc }); charco.visible = false;
  const polvoA = polvo(A, 60, [-3.5, 0.5, -2.8], [2.5, 4.5, 1], 0xffd8a8, 0.022), polvoB = polvo(B, 80, [-3, 0.3, -6], [6, 4, 6], 0xaee0ea, 0.028);

  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0x7cc4d4, 0x3a1c14, 1); sc.add(hemi);
  // cocina: el farol proyecta sobre la pared encalada; relleno cálido desde la cámara; luna por la ventana
  const farolSombra = foco(sc, 0xffb062, 0, [-1.82, 1.62, -1.14], [-1.0, 2.4, -3.4], { ang: 1.25, pen: 0.5, dist: 14, decay: 1.0, sombra: 1024 });
  const farolAire = punto(sc, 0xffa050, 0, [-2.0, 2.2, -0.3], 13, 1.3);
  const frente = punto(sc, 0xffc090, 0, [0.6, 3.2, 2.6], 16, 1.2);
  const lunaV = foco(sc, 0x7ab8ff, 0, [VX + 1.3, 5.2, -7], [VX - 0.7, 0.6, -1.2], { ang: 0.55, pen: 0.35, dist: 24, decay: 0.6, sombra: 1024 });
  const lunaA = direccional(sc, 0x6aa8e0, 0, [-3, 8, 7], [0, 1, -2]);
  // afuera
  const sol = direccional(sc, 0x9cd8f0, 0, [-5, 11, 8], [0, 0, -2]); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 11, bottom: -9, near: 1, far: 40 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  const contra = direccional(sc, 0x58c0e0, 0, [8, 9, -28], [0, 2, 0]);
  const dentro = punto(sc, 0xffa448, 0, [VXa - 0.1, 3.9, -3.75], 8, 1.1);
  const dentroBajo = punto(sc, 0xff8a38, 0, [VXa - 0.9, 1.5, -5.4], 6, 1.2);
  luzPiso = foco(sc, 0xffa048, 0, [VXa, 3.4, -4.3], [VXa, 0, -0.6], { ang: 0.62, pen: 0.6, dist: 12, decay: 0.8, sombra: 512 });
  const toma = lucesDeToma(sc);

  // ---------- la cocina a la MAÑANA (estado(t,{dia:true}), 129): solo cambia colores y objetos; al volver a false queda como de noche ----------
  let esDia = false, guardado = null;
  const ponerDia = v => {
    esDia = v;
    if (!guardado) {
      const cielo = textura(512, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); [[0, '#6fb4e8'], [.45, '#b8def2'], [.68, '#fff0c8'], [1, '#ffd89a']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
        const s = c.createRadialGradient(300, 170, 0, 300, 170, 120); s.addColorStop(0, 'rgba(255,255,240,1)'); s.addColorStop(.18, 'rgba(255,240,180,.95)'); s.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = s; c.fillRect(0, 0, 512, 512); });
      const colores = [[sc.fog.color, 0xe8c090], [sc.background, 0xbfe0f0], [hemi.color, 0xfff1dc], [hemi.groundColor, 0x9a6038], [lunaV.color, 0xffd48a], [lunaA.color, 0xffe6c8], [frente.color, 0xffd9b0], [monteVentana.material.color, 0x3a5a2a], [perA.vidrio.material.color, 0xfff4dc]];
      guardado = { cielo, noche: lunaFuera.map, colores: colores.map(([c, d]) => [c, c.clone(), new THREE.Color(d)]) };
    }
    guardado.colores.forEach(([c, n, d]) => c.copy(v ? d : n));
    lunaFuera.map = v ? guardado.cielo : guardado.noche;
    farolG.visible = halo.visible = charcoLuz.visible = !v;
  };

  let actual = 'cocina';
  // estado(t,{lugar, dia (bool, solo interior), farol 0..1, persiana 0..1, alacena 0..1, llave (vueltas), puerta 0..1, lunaK, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { lugar = actual, farol = 1, persiana = 0, alacena = 0, llave = 0, puerta = 0, lunaK = 1, dia = false } = o;
    actual = lugar; const c = lugar === 'cocina';
    A.visible = c; B.visible = !c; charco.visible = !c;
    sc.fog.density = c ? 0.004 : 0.015;
    const fl = 1 + 0.05 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 14.7) + 0.02 * Math.sin(t * 4.3), f = clamp(farol) * fl;
    perA.poner(persiana, t); perB.poner(persiana, t);
    puertas.forEach(({ h, s }) => { h.rotation.y = s * 2.05 * clamp(alacena); });
    llaveG.rotation.z = -llave * TAU;
    hojaA.rotation.y = 1.7 * clamp(puerta); hojaB.rotation.y = 1.7 * clamp(puerta);
    llamas.forEach(l => { l.visible = farol > 0.02; l.scale.set(1 + 0.08 * Math.sin(t * 13), clamp(farol) * (0.9 + 0.5 * (fl - 1) * 3), 1); l.rotation.z = 0.08 * Math.sin(t * 5.7); });
    halo.visible = farol > 0.02; halo.material.opacity = 0.45 * f; charcoLuz.material.opacity = 0.3 * f; mVidrioF.emissiveIntensity = 0.02 + 0.7 * f;
    (c ? polvoA : polvoB)(t);
    hemi.intensity = c ? 0.22 + 0.3 * f + 0.4 * (1 - clamp(farol)) * lunaK : 1.4 * (0.55 + 0.45 * lunaK);
    farolSombra.intensity = c ? 19 * f : 0; farolAire.intensity = c ? 1.8 * f : 0; frente.intensity = c ? 5 * f : 0;
    lunaV.intensity = c ? lunaK * (1.5 + 14 * (1 - clamp(farol))) : 0;
    lunaA.intensity = c ? lunaK * (0.1 + 0.5 * (1 - clamp(farol))) : 0;
    sol.intensity = c ? 0 : 1.5 * lunaK; contra.intensity = c ? 0 : 1.8 * lunaK;
    dentro.intensity = c ? 0 : 11 * f; dentroBajo.intensity = c ? 0 : 7 * f; luzPiso.intensity = c ? 0 : 22 * f;
    farolSombra.visible = farolAire.visible = frente.visible = lunaV.visible = lunaA.visible = c;
    sol.visible = contra.visible = dentro.visible = dentroBajo.visible = luzPiso.visible = !c;
    lunaFuera.color.setScalar(0.3 + 0.7 * lunaK);
    lejosHalo.material.opacity = 0.65 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 2.1);
    if (!!dia !== esDia) ponerDia(!!dia);
    if (dia) {
      halo.visible = false; llamas.forEach(l => { l.visible = false; }); lunaFuera.color.setScalar(1.15);
      if (c) { hemi.intensity = 1.05; lunaV.intensity = 34; lunaA.intensity = 0.75; frente.intensity = 7; farolSombra.intensity = farolAire.intensity = 0; farolSombra.visible = farolAire.visible = false; }
    }
    charco.material.uniforms && charco.material.uniforms.uT && (charco.material.uniforms.uT.value = t * 0.4);
    toma(o);
  };
  estado(0);
  return {
    estado, grupos: { cocina: A, afuera: B }, reflejo: charco,
    // anclas 'cocina'
    MESA: V(-1.25, 1.35, -1.45), FAROL: V(-1.85, 1.8, -1.15), SILLA1: V(-2.65, 0.87, -1.4), SILLA2: V(0.15, 0.87, -1.4), SOMBRA: V(-0.9, 2.8, Z),
    ALACENA: V(-3.25, 2.4, -2.62), FRASCO: V(-3.25, 2.0, -2.98), VENTANA: V(VX, VY, Z), FUERA_VENTANA: V(VX, 0.44, -4.15),
    PUERTA: V(PX, 0, Z), CERRADURA: V(PX - 0.4, 1.9, Z + 0.45), HENDIJA: V(PX, 0.1, Z),
    // anclas 'afuera'
    VENTANA_A: V(VXa, VY, Z), PUERTA_A: V(PXa, 0, Z), HENDIJA_A: V(PXa, 0.1, Z), ADENTRO1: V(VXa - 0.55, 0, -4.4), ADENTRO2: V(VXa + 0.55, 0, -4.7), BANCO_A: V(VXa, 0.45, -3.05), RANCHO_LEJOS,
  };
}
