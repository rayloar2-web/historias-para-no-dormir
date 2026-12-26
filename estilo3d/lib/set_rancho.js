// interior del rancho (124): adobe agrietado, palma, tierra apisonada, ventana con reja al llano, puerta de tablas, farol
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, azar, clamp, suave, lerp, uvMundo } from './base.js';
import { madera, tela, textura, metal, brillo, arcilla } from './materiales.js';
import { punto, direccional, haz, polvo, lucesDeToma } from './luces.js';
import { adobe, paja, flecos, pasto } from './set_llano.js';

const PZ = -3, WX = -1.1, WY = 2.7, WW = 2.6, WH = 2.8, DX = 2.1, DW = 1.9, DH = 4.6, REN = 0.45;

export function rancho(sc) {
  sc.background = new THREE.Color(0x0a1022); sc.fog = new THREE.FogExp2(0x140e14, 0.008);
  const R = azar(41);
  const basico = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o });
  const luzM = o => basico({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });
  // ---------- piso de tierra apisonada ----------
  const tt = textura(1024, 1024, (c) => {
    const r = azar(77); c.fillStyle = '#7a5238'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 130; i++) { const x = r() * 1024, y = r() * 1024, q = 30 + r() * 120, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(${r() < .5 ? '52,30,18' : '170,126,86'},.35)`); g.addColorStop(1, 'rgba(120,80,50,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 15000; i++) { c.fillStyle = `rgba(${r() < .5 ? '30,16,8' : '214,176,130'},${r() * .35})`; c.fillRect(r() * 1024, r() * 1024, 1 + r() * 4, 1 + r() * 3); }
    for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, q = 2 + r() * 5; c.fillStyle = 'rgba(30,16,8,.6)'; c.beginPath(); c.ellipse(x + 2, y + 2, q, q * .7, r() * 3, 0, 7); c.fill(); c.fillStyle = '#9a765a'; c.beginPath(); c.ellipse(x, y, q, q * .7, r() * 3, 0, 7); c.fill(); }
  });
  tt.repeat.set(2, 3);
  mesh(new THREE.PlaneGeometry(8.4, 13), new THREE.MeshStandardMaterial({ map: tt, bumpMap: tt, bumpScale: 3, roughness: 0.97 }), [0, 0, 3.4], sc, { r: [-Math.PI / 2, 0, 0], cast: false });
  // ---------- muros de adobe (uv continua entre piezas) ----------
  const mad = adobe({ base: '#a8744c' });
  const bloque = (x0, x1, y0, y1, z = PZ - 0.14, d = 0.28) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, d); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); uvMundo(g, 0.24); return mesh(g, mad, null, sc); };
  const x0 = WX - WW / 2, x1 = WX + WW / 2, y0 = WY - WH / 2, y1 = WY + WH / 2, d0 = DX - DW / 2, d1 = DX + DW / 2;
  bloque(-4.3, x0, 0, 6.3); bloque(x0, x1, 0, y0); bloque(x0, x1, y1, 6.3); bloque(x1, d0, 0, 6.3); bloque(d0, d1, DH, 6.3); bloque(d1, 4.3, 0, 6.3);
  const relleno = bloque(x0, x1, y0, y1); relleno.visible = false;   // estado lisa: pared entera para sombras chinas
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.28, 6.3, 12); g.translate(s * 4.14, 3.15, 3); uvMundo(g, 0.24); mesh(g, mad, null, sc); }
  // ---------- vigas y techo de palma ----------
  const mviga = madera('#5c3a22', { rug: 0.8 });
  const viga = (a, b, r) => mesh(tubo([V(...a), V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.03, (a[2] + b[2]) / 2), V(...b)], t => r * (1 + 0.08 * Math.sin(t * 23)), 30, 12), mviga, null, sc);
  viga([-4, 5.08, PZ + 0.14], [4, 5.02, PZ + 0.14], 0.16);
  for (const x of [-2.9, -0.3, 2.6]) viga([x, 5.36, PZ], [x + 0.1, 5.4, 7], 0.12);
  for (const s of [-1, 1]) viga([s * 3.9, 0, PZ + 0.15], [s * 3.88, 5.1, PZ + 0.15], 0.14);
  const mpaja = paja({ base: '#80682f', rx: 3, ry: 3 });
  mesh(new THREE.PlaneGeometry(8.4, 11), mpaja, [0, 5.62, 2.4], sc, { r: [Math.PI / 2, 0, 0], cast: false });
  flecos(sc, [-4, 5.58, PZ + 0.32], [4, 5.58, PZ + 0.32], mpaja, { n: 260, largo: 0.45, seed: 3 });
  for (const x of [-2.9, -0.3, 2.6]) flecos(sc, [x, 5.55, PZ + 0.3], [x + 0.05, 5.6, 3], mpaja, { n: 90, largo: 0.22, seed: 11 });

  // ---------- afuera: telón del llano + pasto que se mece ----------
  const afuera = grupo(null, sc);
  const tel = textura(1408, 896, (c) => {
    const r = azar(6), X = x => (x + 11.5) / 22 * 1408, Y = y => (10 - y) / 14 * 896;
    const g = c.createLinearGradient(0, 0, 0, Y(1.8)); g.addColorStop(0, '#0d1c4c'); g.addColorStop(.6, '#22488c'); g.addColorStop(1, '#6e9cd0'); c.fillStyle = g; c.fillRect(0, 0, 1408, 896);
    for (let i = 0; i < 380; i++) { c.fillStyle = `rgba(225,238,255,${r() * .9})`; const s = r() < .92 ? 2 : 4; c.fillRect(r() * 1408, r() * Y(2.8), s, s); }
    const lx = X(-2.02), ly = Y(3.62); let h = c.createRadialGradient(lx, ly, 10, lx, ly, 110); h.addColorStop(0, 'rgba(220,235,255,.8)'); h.addColorStop(1, 'rgba(120,160,240,0)'); c.fillStyle = h; c.fillRect(lx - 110, ly - 110, 220, 220);
    c.fillStyle = '#fbf7e4'; c.beginPath(); c.arc(lx, ly, 27, 0, 7); c.fill(); for (const [dx, dy, q] of [[-9, -6, 7], [8, 5, 9], [2, -13, 4], [-6, 11, 5]]) { c.fillStyle = 'rgba(150,160,185,.35)'; c.beginPath(); c.arc(lx + dx, ly + dy, q, 0, 7); c.fill(); }
    // horizonte, matas y una palma lejana
    c.fillStyle = '#1c3a58'; c.fillRect(0, Y(1.85), 1408, 896);
    for (let x = 0; x < 1408; x += 16) { c.beginPath(); c.arc(x, Y(1.85) + r() * 6, 7 + r() * r() * 26, 0, 7); c.fill(); }
    const px = X(0.75), py = Y(3.3); c.strokeStyle = '#122840'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(px + 12, Y(1.8)); c.quadraticCurveTo(px + 10, py + 50, px, py); c.stroke();
    for (let i = 0; i < 9; i++) { const a = -3.3 + i * .44, q = u => [px + Math.cos(a) * 70 * u, py + Math.sin(a) * 55 * u + 34 * u * u - 12 * Math.sin(u * 3)]; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); for (let u = .1; u <= 1; u += .1) c.lineTo(...q(u)); c.stroke(); c.lineWidth = 2; for (let u = .12; u < 1; u += .07) for (const s of [-1, 1]) { const [x, y] = q(u), [x2, y2] = q(u + .1); c.beginPath(); c.moveTo(x, y); c.lineTo(x2 + s * 4, y2 + 8 + 8 * Math.sin(u * 3) + s * 4); c.stroke(); } }
    c.lineWidth = 2; for (let i = 0; i < 2600; i++) { const x = r() * 1408, y = Y(1.8) + r() * 260; c.strokeStyle = r() < .5 ? '#2c5470' : '#10263c'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - 14, x + 8, y - 20 - r() * 14); c.stroke(); }
    h = c.createLinearGradient(0, Y(2.4), 0, Y(1.2)); h.addColorStop(0, 'rgba(150,190,240,0)'); h.addColorStop(.5, 'rgba(150,190,240,.3)'); h.addColorStop(1, 'rgba(150,190,240,0)'); c.fillStyle = h; c.fillRect(0, Y(2.4), 1408, Y(1.2) - Y(2.4));
  });
  const mtel = basico({ map: tel });
  mesh(new THREE.PlaneGeometry(22, 14), mtel, [-0.5, 3, -6], afuera, { cast: false, recv: false });
  mesh(new THREE.PlaneGeometry(16, 3), new THREE.MeshStandardMaterial({ color: 0x1c3038, roughness: 1 }), [0, -0.012, -4.6], afuera, { r: [-Math.PI / 2, 0, 0], cast: false });
  const hierba = pasto(afuera, 230, (r) => { const x = -5.5 + r() * 9; if (x > 0.6 && x < 3.6) return null; return [x, -5.8 + r() * 1.6, 0.9 + r() * 0.9]; }, { emisivo: 0x16343c });

  // capa cercana: matas y pasto alto recortados (parallax contra el telón) que se mecen
  const tmat = textura(1024, 256, (c) => { const r = azar(23); c.fillStyle = c.strokeStyle = '#0a1a2c'; c.lineCap = 'round';
    for (let x = 0; x < 1040; x += 22) { c.beginPath(); c.arc(x, 236 - r() * 18, 16 + r() * r() * 44, 0, 7); c.fill(); } c.fillRect(0, 232, 1024, 24);
    for (let i = 0; i < 520; i++) { const x = r() * 1024, h = 40 + r() * 110; c.lineWidth = 1.5 + r() * 2.5; c.beginPath(); c.moveTo(x, 236); c.quadraticCurveTo(x, 236 - h * .7, x + (r() - .3) * 34, 236 - h); c.stroke(); } });
  const matas = mesh(new THREE.PlaneGeometry(8, 2), basico({ map: tmat, transparent: true, alphaTest: 0.3 }), [-1.1, 0.85, -4.5], afuera, { cast: false, recv: false });
  const alto = pasto(afuera, 26, (r) => [-3.2 + r() * 3.8, -4.1 - r() * 0.3, 1.7 + r() * 0.5], { seed: 31, emisivo: 0x1c3c48 });

  // ---------- ventana con reja de madera ----------
  const mmar = madera('#6e4226', { rug: 0.65 });
  const ventana = grupo(null, sc);
  mesh(caja(WW + 0.5, 0.24, 0.4, 0.06), mmar, [WX, y1 + 0.08, PZ - 0.04], ventana);
  mesh(caja(WW + 0.55, 0.18, 0.55, 0.06), mmar, [WX, y0 - 0.06, PZ + 0.02], ventana);
  for (const s of [-1, 1]) mesh(caja(0.17, WH + 0.1, 0.36, 0.05), mmar, [WX + s * (WW / 2), WY, PZ - 0.04], ventana);
  const reja = grupo([WX, WY, PZ - 0.1], ventana);
  for (const x of [-0.65, 0, 0.65]) mesh(tubo([V(x, -WH / 2, 0), V(x + 0.012, 0, 0), V(x, WH / 2, 0)], x ? 0.028 : 0.045, 20, 10), mmar, null, reja);
  mesh(tubo([V(-WW / 2, 0.12, 0.02), V(0, 0.1, 0.02), V(WW / 2, 0.12, 0.02)], 0.042, 20, 10), mmar, null, reja);
  const tcr = textura(256, 256, (c) => { c.strokeStyle = 'rgba(255,255,255,.7)'; for (const [x, w] of [[40, 16], [68, 5], [180, 9]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x + 60, 0); c.lineTo(x - 30, 256); c.stroke(); } });
  const vidrio = mesh(new THREE.PlaneGeometry(WW, WH), basico({ map: tcr, color: 0xaaccff, transparent: true, opacity: 0.12, depthWrite: false }), [WX, WY, PZ - 0.14], ventana, { cast: false, recv: false });
  const tvaho = textura(512, 560, (c) => { const r = azar(19); const blob = (x, y, q, a) => { const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(225,238,255,${a})`); g.addColorStop(1, 'rgba(225,238,255,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }; blob(256, 250, 250, .55); for (let i = 0; i < 90; i++) blob(256 + (r() - .5) * 420, 270 + (r() - .5) * 460, 30 + r() * 70, .16); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${r() * .5})`; c.beginPath(); c.arc(256 + (r() - .5) * 440, 280 + (r() - .5) * 440, 1 + r() * 2.5, 0, 7); c.fill(); } });
  const vaho = mesh(new THREE.PlaneGeometry(WW, WH), basico({ map: tvaho, transparent: true, opacity: 0, depthWrite: false }), [WX, WY, PZ - 0.13], ventana, { cast: false, recv: false });
  vidrio.userData.noZ = vaho.userData.noZ = true;

  // ---------- puerta de 6 tablas (bisagra a la izquierda, abre hacia adentro) ----------
  mesh(caja(DW + 0.55, 0.28, 0.42, 0.07), mmar, [DX, DH + 0.12, PZ - 0.02], sc);
  for (const s of [-1, 1]) mesh(caja(0.2, DH, 0.36, 0.05), mmar, [DX + s * (DW / 2 + 0.08), DH / 2, PZ - 0.04], sc);
  const puerta = grupo([d0 + 0.01, 0, PZ - 0.04], sc), mtab = madera('#94603a', { rug: 0.7 }), W = (DW - 0.02) / 6, AH = DH - REN - 0.03;
  for (let i = 0; i < 6; i++) { const h = AH - R() * 0.04; mesh(esculpir(caja(W - 0.028, h, 0.12, 0.025, 0.6), p => { if (p.y < -h / 2 + 0.06) p.y += 0.03 * Math.sin(p.x * 31 + i * 2); }), mtab, [W * (i + 0.5), REN + h / 2, 0], puerta); }
  const mtra = madera('#5e3820', { rug: 0.7 }), mfe = metal(0x6a5a48, 0.55);
  for (const y of [1.15, 3.75]) { mesh(caja(DW - 0.14, 0.3, 0.07, 0.03), mtra, [DW / 2, y, 0.095], puerta); for (let i = 0; i < 6; i++) mesh(esfera(0.028, 10, 8), mfe, [W * (i + 0.5), y, 0.135], puerta); }
  mesh(caja(0.24, 3.0, 0.06, 0.03), mtra, [DW / 2, 2.45, 0.09], puerta, { r: [0, 0, -0.53] });
  mesh(tubo([V(DW - 0.28, 2.35, 0.08), V(DW - 0.24, 2.3, 0.2), V(DW - 0.28, 2.02, 0.2), V(DW - 0.3, 1.98, 0.08)], 0.035, 24, 8), mfe, null, puerta);
  // rendijas de luna entre tablas
  const mren = luzM({ color: 0x86b4ff, opacity: 1 });
  const rens = [];
  for (let i = 1; i < 6; i++) { const r = mesh(new THREE.PlaneGeometry(0.03, AH * (0.55 + R() * 0.42)), mren, [W * i, REN + AH * (0.3 + R() * 0.25) + 0.3, 0.064], puerta, { cast: false, recv: false }); r.userData.noZ = true; rens.push({ r, y: r.position.y, h: r.geometry.parameters.height }); }
  // sombra de algo enorme que se sienta: baja sobre las tablas tapando las rendijas de arriba hacia abajo (estado: baja 0..1)
  const tbj = textura(128, 256, (c) => { c.filter = 'blur(5px)'; c.fillStyle = '#010208'; c.beginPath(); c.moveTo(-10, -10); c.lineTo(138, -10); c.lineTo(138, 205); c.quadraticCurveTo(64, 285, -10, 205); c.fill(); });
  const sbj = mesh(new THREE.PlaneGeometry(DW - 0.1, 1), basico({ map: tbj, transparent: true, opacity: 0.6, depthWrite: false }), [DW / 2, 0, 0.175], puerta, { cast: false, recv: false }); sbj.userData.noZ = true;
  const tps = textura(256, 256, (c) => { c.filter = 'blur(14px)'; c.fillStyle = '#010207'; c.beginPath(); c.ellipse(128, 40, 108, 170, 0, 0, 7); c.fill(); });
  const piso = mesh(new THREE.PlaneGeometry(2.9, 1.9), basico({ map: tps, transparent: true, depthWrite: false, opacity: 0 }), [DX, 0.02, PZ + 0.8], sc, { r: [-Math.PI / 2, 0, 0], cast: false, recv: false }); piso.userData.noZ = true;
  const bajar = (k) => { const yc = lerp(5.2, 0, k ?? 0), techo = REN + AH;
    rens.forEach(({ r, y, h }) => { const d = (r.position.x - DW / 2) / (DW / 2), bot = y - h / 2, v = k === undefined ? h : clamp(yc + 1.1 * d * d - bot, 0, h); r.visible = v > 0.01; r.scale.set(k === undefined ? 1 : 2.4, v / h, 1); r.position.y = bot + v / 2; });
    const alto = techo - yc; sbj.visible = k > 0.001 && alto > 0.02; sbj.scale.y = Math.max(0.02, alto); sbj.position.y = techo - alto / 2; };
  // luz fría detrás de la puerta
  const tfr = textura(128, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1c3468'); g.addColorStop(.75, '#4a7cc0'); g.addColorStop(.9, '#8cb4e8'); g.addColorStop(1, '#4a70a8'); c.fillStyle = g; c.fillRect(0, 0, 128, 256); });
  const mfr = basico({ map: tfr });
  mesh(new THREE.PlaneGeometry(2.5, DH + 0.2), mfr, [DX, (DH + 0.2) / 2, -4.4], afuera, { cast: false, recv: false });
  const msuelo = basico({ color: 0x3c5c90 });
  mesh(new THREE.PlaneGeometry(DW, 1.35), msuelo, [DX, 0.004, PZ - 0.72], afuera, { r: [-Math.PI / 2, 0, 0], cast: false, recv: false });
  // algo ancho que se sienta del otro lado
  const tsm = textura(256, 256, (c) => { c.filter = 'blur(7px)'; c.fillStyle = '#02040a'; c.beginPath(); c.ellipse(128, 236, 118, 100, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(128, 122, 66, 70, 0, 0, 7); c.fill(); });
  const tapaM = mesh(new THREE.PlaneGeometry(2.5, 2.2), basico({ map: tsm, transparent: true, depthWrite: false }), [DX, 0.9, -3.5], afuera, { cast: false, recv: false });
  // charco de luz de la rendija en el piso
  const charcoTex = (tapado) => textura(256, 256, (c) => { c.filter = 'blur(4px)'; const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(150,195,255,.95)'); g.addColorStop(1, 'rgba(90,140,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(56, 0); c.lineTo(200, 0); c.lineTo(250, 250); c.lineTo(6, 250); c.fill(); if (tapado) { c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(78, 0); c.lineTo(178, 0); c.lineTo(226, 256); c.lineTo(30, 256); c.fill(); } });
  const mch = [charcoTex(false), charcoTex(true)].map(t => luzM({ map: t }));
  const charcos = mch.map(m => { const q = mesh(new THREE.PlaneGeometry(2.4, 1.7), m, [DX, 0.014, PZ + 0.87], sc, { r: [-Math.PI / 2, 0, 0], cast: false, recv: false }); q.userData.noZ = true; return q; });
  const luzRen = punto(sc, 0x6a9cff, 0, [DX, 0.3, PZ + 0.45], 4.5);

  // ---------- farol sobre cajón (mover `mesaFarol` mueve su luz) ----------
  const mesaFarol = grupo([-3.1, 0, -1.6], sc), mcaj = madera('#80542e', { tablas: 4, rug: 0.8 });
  mesh(caja(0.95, 1.14, 0.85, 0.04), mcaj, [0, 0.57, 0], mesaFarol);
  for (const y of [0.1, 1.14]) mesh(caja(1.03, 0.12, 0.93, 0.03), mtra, [0, y, 0], mesaFarol);
  const farol = grupo([0, 1.2, 0], mesaFarol), mm = metal(0x8a6a3a, 0.45);
  mesh(torno([[0.01, 0], [0.24, 0], [0.25, 0.05], [0.16, 0.09], [0.14, 0.17], [0.18, 0.2], [0.01, 0.21]], 32), mm, null, farol);
  mesh(torno([[0.19, 0.56], [0.21, 0.58], [0.1, 0.66], [0.07, 0.72], [0.09, 0.75], [0.01, 0.77]], 32), mm, null, farol);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5, c = Math.cos(a), s = Math.sin(a); mesh(tubo([V(c * 0.19, 0.19, s * 0.19), V(c * 0.225, 0.38, s * 0.225), V(c * 0.17, 0.58, s * 0.17)], 0.013, 12, 6), mm, null, farol, { cast: false }); }
  mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 32, Math.PI), mm, [0, 0.74, 0], farol);
  const vid = mesh(torno([[0.13, 0.2], [0.185, 0.32], [0.18, 0.44], [0.13, 0.57]], 32), luzM({ color: 0xff9a40, opacity: 0.22, side: THREE.DoubleSide }), null, farol, { cast: false, recv: false });
  const llamaG = grupo([0, 0.25, 0], farol), mll = basico({ color: new THREE.Color(2.2, 1.05, 0.25) });
  const gota = (r, h) => esculpir(esfera(r, 20, 16), p => { const k = p.y / r; if (k > 0) { p.x *= 1 - k * 0.8; p.z *= 1 - k * 0.8; p.y *= h; } p.y += r; });
  const llama = mesh(gota(0.052, 3.6), mll, null, llamaG, { cast: false, recv: false });
  mesh(gota(0.022, 2.8), basico({ color: new THREE.Color(3, 2.8, 2.2) }), [0, 0.004, 0.05], llamaG, { cast: false, recv: false });
  const th = textura(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,190,90,.9)'); g.addColorStop(.3, 'rgba(255,140,50,.3)'); g.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: th, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.position.y = 0.38; halo.scale.set(1.0, 1.25, 1); halo.userData.noZ = true; farol.add(halo);
  const luzF = new THREE.PointLight(0xffa452, 0, 16, 1.35); luzF.position.set(0.12, 0.62, 0.3); farol.add(luzF);
  const luzS = new THREE.SpotLight(0xffac60, 0, 16, 1.15, 0.8, 1.1); luzS.position.set(0.3, 0.75, 0.35); luzS.target.position.set(3.4, -0.3, -0.2); farol.add(luzS, luzS.target);
  luzS.castShadow = true; luzS.shadow.mapSize.set(1024, 1024); luzS.shadow.bias = -0.0008; luzS.shadow.normalBias = 0.03; luzS.shadow.camera.near = 0.2;

  // ---------- chinchorro (pared izquierda) ----------
  const tch = textura(256, 256, (c) => { const col = ['#d9b878', '#2f7a72', '#d9b878', '#b8763a', '#d9b878', '#355a8c']; for (let i = 0; i < 16; i++) { c.fillStyle = col[i % 6]; c.fillRect(0, i * 16, 256, 15); } for (let x = 0; x < 256; x += 8) { c.fillStyle = 'rgba(30,14,6,.35)'; c.fillRect(x, 0, 3, 256); } });
  const mch_ = new THREE.MeshStandardMaterial({ map: tch, bumpMap: tch, bumpScale: 2, roughness: 0.95, side: THREE.DoubleSide });
  const chin = grupo([-3.15, 0, -0.2], sc), L = 1.9;
  const pc = (u, v) => { const s = Math.sin(Math.PI * u), a = 0.07 + 0.55 * Math.pow(s, 0.7), c = v * 2 - 1; return V(c * a + 0.08 * s * s, 3.55 - 1.3 * s + 0.42 * s * c * c + 0.02 * Math.sin(v * 40) * s, (u - 0.5) * 2 * L); };
  mesh(paramet(pc, 48, 20), mch_, null, chin);
  const mcab = tela('#c9a86c', { rep: 1 });
  for (const v of [0, 1]) mesh(tubo(Array.from({ length: 17 }, (_, i) => pc(i / 16, v)), 0.035, 48, 6), mcab, null, chin);
  for (let i = 0; i <= 26; i++) { const u = 0.12 + i / 26 * 0.76, p = pc(u, 1); mesh(tubo([p, p.clone().add(V(0.04, -0.2 - 0.05 * (i % 2), 0))], 0.012, 2, 4), mcab, null, chin, { cast: false }); }
  for (const u of [0, 1]) { const z = (u - 0.5) * 2 * L; mesh(tubo([V(0, 3.55, z), V(-0.7, 4.0, z + (u ? 0.25 : -0.25))], 0.035, 4, 6), mcab, null, chin); }

  // ---------- ristra de ají, tinaja, repisa ----------
  const aji = new THREE.MeshPhysicalMaterial({ color: 0x84220f, roughness: 0.35, clearcoat: 0.5, emissive: 0x200402 }), verde = arcilla('#4c5a26');
  const ristra = grupo([0.68, 0, PZ + 0.13], sc);
  mesh(tubo([V(0, 5.05, 0.1), V(0.02, 4.2, 0), V(-0.02, 3.05, 0)], 0.02, 20, 6), mcab, null, ristra);
  for (let i = 0; i < 30; i++) { const y = 4.45 - i * 0.047, a = i * 2.4, l = 0.3 + R() * 0.15, p = V(Math.cos(a) * 0.04, y, 0.03), m = V(Math.cos(a) * 0.17, y - l * 0.35, 0.05 + Math.abs(Math.sin(a)) * 0.1), f = V(Math.cos(a) * 0.14, y - l, 0.06 + Math.abs(Math.sin(a)) * 0.12); mesh(tubo([p, m, f], t => 0.06 * Math.sin(Math.min(1, t * 0.85 + 0.12) * Math.PI) + 0.006, 14, 8), aji, null, ristra); mesh(esfera(0.028, 8, 6), verde, [p.x, p.y, p.z], ristra); }
  const barro = arcilla('#a4572e', { rough: 0.8, bump: 2 });
  const tinaja = grupo([3.5, 0, -2.35], sc);
  mesh(torno([[0.01, 0], [0.24, 0], [0.45, 0.28], [0.52, 0.62], [0.44, 0.95], [0.24, 1.12], [0.22, 1.22], [0.3, 1.3], [0.26, 1.33], [0.2, 1.24], [0.01, 1.2]], 48), barro, null, tinaja);
  mesh(new THREE.TorusGeometry(0.5, 0.022, 8, 48), arcilla('#5c2a16'), [0, 0.68, 0], tinaja, { r: [Math.PI / 2, 0, 0] });
  mesh(caja(1.25, 0.11, 0.42, 0.03), mmar, [-3.25, 3.35, PZ + 0.18], sc);
  for (const x of [-3.7, -2.8]) mesh(tubo([V(x, 3.3, PZ + 0.35), V(x, 3.05, PZ + 0.04)], 0.04, 4, 8), mmar, null, sc);
  [[-3.6, 1], [-3.12, 0.75], [-2.8, 0.55]].forEach(([x, k]) => mesh(torno([[0.01, 0], [0.13, 0], [0.19, 0.18], [0.11, 0.36], [0.14, 0.44], [0.01, 0.43]], 28), barro, [x, 3.4, PZ + 0.2], sc, { s: k }));

  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0xc89c80, 0x3a2418, 0.9); sc.add(hemi);
  const relleno_ = direccional(sc, 0xffc498, 0.75, [1.5, 5, 8], [0, 1.5, -2]);
  const luna = direccional(sc, 0x80aaff, 0.35, [4, 5, 4], [0, 1.5, -2]);
  const luzVen = punto(sc, 0x74a4ff, 0, [WX, WY + 0.3, PZ + 0.55], 8);
  const hz = haz(sc, [WX - 0.3, WY + 0.9, PZ + 0.1], [WX + 0.5, 0.1, -0.2], 0.55, 1.3, 0x5a8ae0, 0.05);
  const pol = polvo(sc, 130, [-3.2, 0.6, -2.6], [2.5, 4.6, 1.5], 0xffd8a8, 0.022);
  const toma = lucesDeToma(sc);
  const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

  // estado(t,{farol 0..1, azul 0..1, vaho 0..1, rendija 0..1, llama 0..1 acostada, puerta 0..1 abierta, tapa 0..1 algo del otro lado, lisa bool, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { azul = 0, vaho: vh = 0, rendija = 1, llama: ac = 0, puerta: ab = 0, tapa = 0, lisa = false, baja, vahoZ = PZ - 0.13, viento = 1 } = o;
    bajar(baja); vaho.position.z = vahoZ; piso.material.opacity = baja === undefined ? 0 : 0.85 * tapa; piso.visible = piso.material.opacity > 0.005; piso.scale.set(0.6 + 0.4 * tapa, 0.3 + 0.7 * tapa, 1);
    const far = o.farol ?? lerp(1, 0.35, azul);
    const f = 1 + 0.07 * Math.sin(t * 8.3) + 0.045 * Math.sin(t * 13.7 + 1) + 0.03 * Math.sin(t * 3.9);
    luzF.intensity = 9 * far * f * (1 - ac * 0.35); luzS.intensity = 17 * far * f * (1 - ac * 0.35);
    llama.scale.set(1 + 0.04 * Math.sin(t * 11), (1 + 0.07 * Math.sin(t * 9.4) + 0.04 * Math.sin(t * 17)) * (1 - ac * 0.3), 1);
    llamaG.rotation.z = -ac * 1.35 + Math.sin(t * 6.1) * (0.035 + ac * 0.1); llamaG.visible = far > 0.02;
    halo.material.opacity = 0.75 * far * f; vid.material.opacity = 0.22 * far * f;
    hemi.color.copy(C(0xc89c80, 0x6a86d0, azul)); hemi.groundColor.copy(C(0x3a2418, 0x141828, azul)); hemi.intensity = lerp(0.9, 1.0, azul);
    relleno_.color.copy(C(0xffc498, 0x8aa8f0, azul)); relleno_.intensity = lerp(0.75, 0.65, azul); luna.intensity = lerp(0.35, 0.75, azul);
    luzVen.intensity = lisa ? 0 : lerp(5, 9, azul); hz.material.uniforms.t.value = t; hz.material.uniforms.op.value = lisa ? 0 : lerp(0.045, 0.09, azul);
    relleno.visible = lisa; ventana.visible = !lisa; vaho.material.opacity = clamp(vh) * 0.9; vaho.visible = vh > 0.005;
    puerta.rotation.y = -clamp(ab, -0.05, 1.1) * 1.7;
    const luz = rendija * (1 - 0.6 * tapa);
    mren.opacity = 0.85 * luz; mren.visible = luz > 0.01; mch[0].opacity = 0.6 * rendija * (1 - tapa); mch[1].opacity = 0.6 * rendija * tapa; luzRen.intensity = 5 * luz + 4 * ab;
    mfr.color.setScalar(lerp(0.12, 1.0, rendija)); msuelo.color.set(0x3c5c90).multiplyScalar(lerp(0.12, 1, rendija) * (1 - 0.75 * tapa));
    tapaM.visible = tapa > 0.005; tapaM.material.opacity = clamp(tapa * 1.5); tapaM.position.y = lerp(1.8, 0.75, suave(0, 1, tapa));
    hierba.tic(t, 1.4 * viento); alto.tic(t + 1.3, 1.2 * viento); matas.position.x = -1.1 + 0.035 * Math.sin(t * 0.9); pol(t); toma(o);
  };
  estado(0);
  return { estado, VENTANA: [WX, WY, PZ], PUERTA: [DX, 0, PZ], FAROL: [-3.1, 1.2, -1.6], puerta, ventana, vidrio, afuera, mesaFarol, farol, ristra, tinaja, chinchorro: chin };
}
