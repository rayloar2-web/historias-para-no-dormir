// dormitorio de 123: cama matrimonial (largo en x, cabecera a +x, hueco oscuro abajo), puerta atrás a la izquierda, noche de verano
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, azar, clamp, suave, lerp, uvMundo } from './base.js';
import { madera, tela, papel, pintura, alfombra, textura, metal, brillo, negro } from './materiales.js';
import { foco, punto, direccional, haz, polvo, lucesDeToma } from './luces.js';
import * as P from './props.js';

// segundos desde el último golpe de la lista (mismos segundos que t); -1 si todavía no hubo
export const golpes = (t, lista) => lista.reduce((r, g) => (t >= g ? t - g : r), -1);

const PZ = -4.2, PX = -4.6, AN = 2.3, AL = 5.5, TOPE = 2.15, HUECO = 1.2;

export function dormitorio(sc) {
  sc.background = new THREE.Color(0x050812); sc.fog = new THREE.FogExp2(0x0a1024, 0.018);
  const mcama = madera('#4e2c1c', { rug: 0.45 }), R = azar(123);
  // piso, alfombra y pared con hueco de puerta
  mesh(uvMundo(new THREE.BoxGeometry(18, 0.2, 18), 0.28), madera('#4a3223', { tablas: 6 }), [0, -0.1, 0], sc);
  mesh(new THREE.PlaneGeometry(6.2, 3.4), alfombra('#27394c', '#8c7a58'), [-0.4, 0.012, 2.3], sc, { r: [-Math.PI / 2, 0, 0.03], cast: false });
  const mpared = papel('#44566c', '#9a8f78', { rep: 1 });
  const pared = (x0, x1, y0, y1) => mesh(uvMundo(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.2), 0.45), mpared, [(x0 + x1) / 2, (y0 + y1) / 2, PZ], sc);
  pared(-9, PX - AN / 2, 0, 11); pared(PX + AN / 2, 9, 0, 11); pared(PX - AN / 2, PX + AN / 2, AL, 11);
  const mz = pintura('#525e66');
  for (const [x0, x1] of [[-9, PX - AN / 2 - 0.15], [PX + AN / 2 + 0.15, 9]]) mesh(caja(x1 - x0, 0.4, 0.14, 0.04), mz, [(x0 + x1) / 2, 0.2, PZ + 0.14], sc);

  // ---------- cama ----------
  const cama = grupo(null, sc);
  for (const x of [-2.75, 2.75]) for (const z of [-1.5, 1.62]) mesh(P.pata(HUECO + 0.05, mcama), mcama, [x, 0, z], cama);
  for (const z of [-1.5, 1.62]) mesh(caja(5.7, 0.34, 0.2, 0.06), mcama, [0, HUECO + 0.17, z], cama);
  for (const x of [-2.75, 2.75]) mesh(caja(0.2, 0.34, 3.3, 0.06), mcama, [x, HUECO + 0.17, 0.06], cama);
  mesh(caja(5.45, 0.14, 3.15, 0.03), mcama, [0, HUECO + 0.3, 0.06], cama);
  mesh(caja(5.45, 0.6, 3.2, 0.24), tela('#9aa2b4', { rep: 1 }), [0, TOPE - 0.3, 0.06], cama);
  // cabecera (+x) y piecera (-x)
  const cabecera = grupo(null, cama);
  mesh(caja(0.2, 2.5, 3.25, 0.08), mcama, [2.9, 2.45, 0.06], cabecera);
  const arco = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; arco.push(V(2.9, 3.7 + 0.45 * (1 - u * u), 0.06 + u * 1.6)); } mesh(tubo(arco, 0.12, 60, 12), mcama, null, cabecera);
  for (const z of [-1.58, 1.7]) mesh(torno([[0.14, 0], [0.16, 2.6], [0.22, 2.68], [0.1, 2.76], [0.2, 2.95], [0.01, 3.1]], 24), mcama, [2.9, HUECO, z], cabecera);
  mesh(caja(0.16, 0.85, 3.25, 0.07), mcama, [-2.9, 1.95, 0.06], cama);
  // almohadas (cabeza a +x)
  const alm = tela('#c6cbd6', { rep: 1.2 });
  for (const [z, ry] of [[0.55, 0.06], [-0.85, -0.08]]) mesh(esculpir(caja(1.05, 0.46, 1.25, 0.22), p => { const k = 1 - (p.z / 0.66) ** 2 * 0.45; p.y *= k; p.x *= 0.85 + 0.15 * k; p.y += 0.025 * Math.sin(p.x * 11) * Math.sin(p.z * 8); }), alm, [2.15, TOPE + 0.18, z], cama, { r: [0, ry, 0.12] });
  // sábana corrida: pies de la cama (-x), arrugada; con `tapa` sube sobre las piernas
  const NU = 70, NV = 50;
  const sabG = paramet(() => V(), NU, NV, 3, 2);
  const sab = mesh(sabG, tela('#7d88a6', { rep: 1.4 }), null, cama); sab.frustumCulled = false;
  let claveS = '';
  const sabana = (t, tapa, ronca) => {
    const r = ronca * Math.sin(t * 2.1), clave = tapa.toFixed(3) + ',' + r.toFixed(3); if (clave === claveS) return; claveS = clave;
    const pos = sabG.attributes.position;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const u = i / NU, v = j / NV, x = lerp(-2.78, 0.35, u), cae = suave(0.84, 1, v), z = lerp(-1.6, 1.74, suave(0, 0.86, v) * 0.5 + Math.min(v / 0.86, 1) * 0.5) + cae * 0.04;
      let y = TOPE + 0.05 + 0.05 * Math.sin(x * 6 + z * 3) * Math.sin(z * 5 - x * 2) + 0.17 * Math.exp(-(((u - 0.93 + 0.07 * Math.sin(v * 9)) / 0.07) ** 2)) * (1 - tapa * 0.5);
      y += tapa * (0.72 * Math.exp(-(((z - 0.45) / 0.5) ** 2)) + 0.2 * Math.exp(-(((z + 0.8) / 0.45) ** 2))) * suave(0, 0.25, u) * (1 - 0.8 * suave(0.6, 1, u));
      // arrugas y orilla redondeada (no una caja)
      y += 0.04 * Math.sin(x * 9 - z * 4 + Math.sin(z * 5)) * Math.sin(z * 8 + x * 3) - 0.05 * suave(0.95, 1, u);
      y += r * 0.07 * Math.exp(-(((x + 0.2) / 0.7) ** 2) - ((z - 0.45) / 0.7) ** 2);
      y -= cae * (0.34 + 0.09 * Math.sin(u * 17));
      pos.setXYZ(j * (NU + 1) + i, x, y, z);
    }
    pos.needsUpdate = true; sabG.computeVertexNormals();
  };
  // oscuridad al fondo del hueco (ocultable para ver piernas del otro lado)
  const fondoBajo = mesh(new THREE.PlaneGeometry(5.4, HUECO + 0.25), negro, [0, (HUECO + 0.25) / 2, -1.36], sc, { cast: false, recv: false });
  // brillo verde bajo la cama
  const brilloG = grupo([0.75, 0.05, 0.55], sc);
  const halo = textura(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(140,255,170,.95)'); g.addColorStop(.35, 'rgba(60,220,120,.35)'); g.addColorStop(1, 'rgba(0,120,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const mh = () => new THREE.MeshBasicMaterial({ map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const h1 = mesh(new THREE.PlaneGeometry(2.0, 1.5), mh(), [0, 0.01, 0], brilloG, { r: [-Math.PI / 2, 0, 0], cast: false, recv: false });
  const h2 = mesh(new THREE.PlaneGeometry(0.8, 0.55), mh(), [0, 0.16, 0], brilloG, { cast: false, recv: false });
  h1.userData.noZ = h2.userData.noZ = true;
  const mpant = brillo(0x58ff9a, 1.3);
  const chispa = mesh(caja(0.2, 0.15, 0.05, 0.04), mpant, [0, 0.14, -0.01], brilloG, { r: [-0.35, 0, 0.12], cast: false });
  const luzBajo = punto(sc, 0x40ff90, 0, [0.75, 0.35, 0.6], 3.2);

  // ---------- mesa de luz (cabecera, atrás) con reloj despertador y velador ----------
  const mesa = grupo([2.35, 0, -2.6], sc);
  mesh(caja(1.55, 0.16, 1.1, 0.05), mcama, [0, 2.45, 0], mesa); mesh(caja(1.4, 0.65, 0.95, 0.05), mcama, [0, 2.05, 0], mesa); mesh(caja(1.1, 0.4, 0.05, 0.02), pintura('#4f6668'), [0, 2.05, 0.5], mesa); mesh(esfera(0.06, 12, 10), metal(), [0, 2.05, 0.56], mesa);
  for (const x of [-0.6, 0.6]) for (const z of [-0.4, 0.4]) mesh(P.pata(1.75, mcama), mcama, [x, 0, z], mesa);
  const reloj = grupo([1.9, 2.53, -2.3], sc, [0, -0.12, 0]);
  const hora = textura(512, 256, (c) => { c.fillStyle = '#120403'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#ff4a30'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 190px monospace'; c.fillText('3:00', 256, 140); });
  mesh(caja(0.98, 0.56, 0.36, 0.13), pintura('#8a2e28', { rep: 1.5, desgaste: 20 }), [0, 0.33, 0], reloj);
  mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: hora, color: new THREE.Color(1.3, 1.3, 1.3), fog: false }), [0, 0.33, 0.183], reloj, { cast: false });
  for (const s of [-1, 1]) { mesh(esfera(0.06, 12, 8), metal(), [s * 0.34, 0.03, 0.05], reloj); mesh(esfera(0.15, 24, 12), metal(0xc0a060), [s * 0.27, 0.65, 0], reloj, { s: [1, 0.65, 1] }); }
  mesh(esfera(0.05, 12, 8), metal(), [0, 0.68, 0], reloj);
  const vel1 = grupo(null, sc); P.velador(vel1, [3.0, 2.53, -2.8]);

  // ---------- cómoda con arbolito y segundo velador ----------
  const com = grupo([-1.95, 0, -3.55], sc), mcom = pintura('#566a70', { rep: 0.7 });
  mesh(caja(2.35, 2.35, 0.9, 0.08), mcom, [0, 1.4, 0], com); mesh(caja(2.55, 0.16, 1.02, 0.05), mcama, [0, 2.65, 0], com);
  for (const y of [0.65, 1.35, 2.05]) { mesh(caja(2.05, 0.56, 0.06, 0.03), mcom, [0, y, 0.47], com); for (const x of [-0.55, 0.55]) mesh(esfera(0.07, 12, 10), metal(), [x, y, 0.55], com); }
  for (const x of [-1, 1]) mesh(torno([[0.06, 0], [0.12, 0.08], [0.1, 0.24]], 16), mcama, [x, 0, 0.3], com);
  const vel2 = grupo(null, com); P.velador(vel2, [-0.7, 2.73, 0]);
  const arb = grupo([0.55, 2.73, 0.05], com), verde = tela('#1f5a3c', { rep: 2 }), luces = [];
  mesh(torno([[0.01, 0], [0.2, 0], [0.25, 0.26], [0.01, 0.27]], 24), pintura('#8a3a2c'), null, arb);
  [[0.58, 0.25], [0.46, 0.62], [0.34, 0.98]].forEach(([r, y]) => mesh(esculpir(torno([[0.02, 0.06], [r, 0], [r * 0.6, 0.24], [0.02, 0.66]], 40), p => { const a = Math.atan2(p.z, p.x); const k = 1 + 0.13 * Math.sin(a * 11) * (p.y < 0.2 ? 1 : 0.4); p.x *= k; p.z *= k; }), verde, [0, y, 0], arb));
  const col = [0xff4a3a, 0xffd060, 0x50a0ff, 0x60ff80];
  for (let i = 0; i < 26; i++) { const k = i / 26, a = i * 2.4, y = 0.3 + k * 1.2, r = 0.55 * (1 - k * 0.82) + 0.02; const m = brillo(col[i % 4], 2); luces.push({ m, f: R() * 6.28 }); mesh(esfera(0.038, 10, 8), m, [Math.cos(a) * r, y, Math.sin(a) * r], arb, { cast: false }); }
  mesh(esfera(0.09, 12, 10), brillo(0xffd060, 2.5), [0, 1.7, 0], arb, { cast: false });
  const luzArbol = punto(sc, 0xffb060, 0, [-1.4, 3.7, -2.9], 6);
  P.marco(sc, [-2.55, 5.35, PZ + 0.18], 0.9, 1.1, 4, 0.04); P.marco(sc, [3.3, 5.5, PZ + 0.18], 0.95, 0.75, 7, -0.05);

  // ---------- ventana, lucecitas de afuera y cortina ----------
  const WX = 0.55, WY = 4.55;
  const cielo = textura(256, 320, (c) => { const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#0b1838'); g.addColorStop(1, '#2c4c7c'); c.fillStyle = g; c.fillRect(0, 0, 256, 320); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(220,235,255,${(i % 7) / 9})`; c.fillRect((i * 97) % 256, (i * 61) % 220, 2, 2); } c.fillStyle = '#dce8ff'; c.beginPath(); c.arc(186, 74, 24, 0, 7); c.fill(); c.fillStyle = '#050a14'; for (let x = 0; x < 256; x += 52) { c.fillRect(x, 262 - (x % 3) * 12, 46, 80); c.beginPath(); c.arc(x + 24, 262 - (x % 3) * 12, 27, 0, 7); c.fill(); } });
  P.ventana(sc, [WX, WY, PZ + 0.16], 2.3, 2.4, cielo, pintura('#98a0a4', { rep: 0.8 }), 1.1);
  const xmas = [];
  for (let i = 0; i < 13; i++) { const u = i / 12, m = brillo(col[i % 4], 3); xmas.push(m); mesh(esfera(0.055, 10, 8), m, [WX - 1.05 + u * 2.1, WY + 1.0 - 0.3 * Math.abs(Math.sin(u * Math.PI * 2)), PZ + 0.13], sc, { cast: false }); }
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.9, 8), metal(), [WX, WY + 1.55, PZ + 0.5], sc, { r: [0, 0, Math.PI / 2] });
  const mcort = tela('#3f4a72', { rep: 1 });
  const cortinas = [-1, 1].map(s => { const geo = paramet(() => V(), 40, 30, 2, 4), m = mesh(geo, mcort, [WX - s * 1.72, WY - 1.7, PZ + 0.5], sc); m.frustumCulled = false; return { geo, lado: s }; });
  const viento = t => cortinas.forEach(({ geo, lado }) => {
    const p = geo.attributes.position;
    for (let j = 0; j <= 30; j++) for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = j / 30, ata = 1 - 0.2 * Math.exp(-((v - 0.4) ** 2) / 0.03), suelto = (1 - v) ** 1.4, o = Math.sin(t * 1.7 + u * 2.4 + v * 2 + lado) * 0.6 + Math.sin(t * 0.9 + lado * 2) * 0.4;
      p.setXYZ(j * 41 + i, lado * (u * 0.75 * ata + suelto * u * 0.3 * (0.6 + o)), v * 3.25 + suelto * u * 0.12 * o, Math.sin(u * 20) * 0.09 + suelto * 0.45 * (o + 0.7) * u);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  });

  // ---------- ventilador de pie ----------
  const vent = grupo([1.05, 0, -3.25], sc), mv = pintura('#9aa8ac', { rep: 1.5, desgaste: 15 }), mm = metal(0x9aa0a8, 0.3);
  mesh(torno([[0.01, 0], [0.62, 0], [0.6, 0.09], [0.14, 0.18], [0.08, 0.3]], 32), mv, null, vent);
  mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.4, 12), mm, [0, 1.95, 0], vent);
  const cabezal = grupo([0, 3.7, 0], vent);
  mesh(esfera(0.26, 24, 16), mv, [0, 0, -0.18], cabezal, { s: [1, 1, 1.4] });
  const aspas = grupo([0, 0, 0.2], cabezal);
  const forma = new THREE.Shape(); forma.moveTo(0, 0); forma.bezierCurveTo(0.34, 0.14, 0.42, 0.62, 0.1, 0.68); forma.bezierCurveTo(-0.22, 0.66, -0.2, 0.24, 0, 0);
  const aspaG = new THREE.ExtrudeGeometry(forma, { depth: 0.025, bevelEnabled: false, curveSegments: 16 });
  for (let i = 0; i < 3; i++) mesh(aspaG, pintura('#3f7c88', { rep: 1, desgaste: 10 }), null, aspas, { r: [0.0, 0.25, i * 2.094] });
  mesh(esfera(0.13, 16, 12), mm, [0, 0, 0.03], aspas);
  for (const [r, z] of [[0.8, 0.06], [0.82, 0.2], [0.78, 0.34], [0.45, 0.39]]) mesh(new THREE.TorusGeometry(r, 0.016, 6, 48), mm, [0, 0, z], cabezal);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, c = Math.cos(a), s = Math.sin(a); mesh(tubo([V(c * 0.82, s * 0.82, 0.2), V(c * 0.62, s * 0.62, 0.38), V(c * 0.08, s * 0.08, 0.42)], 0.012, 8, 5), mm, null, cabezal); }

  // ---------- puerta y pasillo ----------
  const pas = textura(256, 512, (c) => { const g = c.createRadialGradient(150, 150, 20, 128, 250, 380); g.addColorStop(0, '#ffdca0'); g.addColorStop(.5, '#c88a4c'); g.addColorStop(1, '#4a2a18'); c.fillStyle = g; c.fillRect(0, 0, 256, 512); c.fillStyle = 'rgba(60,25,10,.25)'; for (let x = 8; x < 256; x += 40) c.fillRect(x, 0, 12, 380); c.fillStyle = 'rgba(40,18,8,.8)'; c.fillRect(0, 470, 256, 42); });
  const mpas = new THREE.MeshBasicMaterial({ map: pas, fog: false });
  mesh(new THREE.PlaneGeometry(4.6, 7), mpas, [PX, 3.5, PZ - 1.9], sc, { cast: false, recv: false });
  const marcoM = madera('#2e1c12', { rep: 0.6 });
  for (const s of [-1, 1]) mesh(caja(0.24, AL + 0.1, 0.34, 0.05), marcoM, [PX + s * (AN / 2 + 0.06), AL / 2, PZ + 0.04], sc);
  mesh(caja(AN + 0.5, 0.3, 0.4, 0.06), marcoM, [PX, AL + 0.1, PZ + 0.05], sc);
  const porton = grupo([PX - AN / 2 + 0.04, 0, PZ + 0.1], sc), hoja = grupo(null, porton), mp = pintura('#7c8a8c', { rep: 0.4, desgaste: 0 }), W = AN - 0.08;
  mesh(caja(W, AL - 0.28, 0.12, 0.02, 0.4), mp, [W / 2, (AL - 0.28) / 2 + 0.22, 0], hoja);
  for (const [y, a] of [[1.05, 1.1], [2.65, 1.5], [4.45, 1.35]]) for (const x of [W * 0.27, W * 0.73]) { mesh(caja(W * 0.34, a, 0.05, 0.02, 0.4), mp, [x, y, 0.07], hoja); mesh(caja(W * 0.24, a - 0.22, 0.05, 0.025, 0.4), mp, [x, y, 0.105], hoja); }
  mesh(esfera(0.11, 20, 14), metal(), [W - 0.22, 2.6, 0.18], hoja); mesh(caja(0.11, 0.36, 0.04, 0.01), metal(), [W - 0.22, 2.45, 0.08], hoja);
  // pies detrás de la rendija
  const piesG = grupo([PX, 0, PZ - 0.06], sc);
  for (const s of [-1, 1]) mesh(esfera(1, 20, 12), negro, [s * 0.34, 0.08, 0], piesG, { s: [0.23, 0.19, 0.12], cast: false });
  // charco de luz bajo la puerta, con las dos sombras
  const [cw, ch] = [512, 384], canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = ch;
  const cx = canvas.getContext('2d'), charco = new THREE.CanvasTexture(canvas); charco.colorSpace = THREE.SRGBColorSpace;
  let claveP = -1;
  const pintarCharco = pies => {
    const k = Math.round(pies * 50); if (k === claveP) return; claveP = k;
    cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#000'; cx.fillRect(0, 0, cw, ch);
    const g = cx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#ffc478'); g.addColorStop(.35, '#8a5a2c'); g.addColorStop(1, '#000');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(100, 0); cx.lineTo(412, 0); cx.lineTo(505, ch); cx.lineTo(7, ch); cx.fill();
    cx.filter = 'blur(9px)'; cx.fillStyle = `rgba(0,0,0,${k / 50})`;
    for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(256 + s * 30, -10); cx.lineTo(256 + s * 98, -10); cx.lineTo(256 + s * 175, ch * 0.9); cx.lineTo(256 + s * 48, ch * 0.9); cx.fill(); }
    cx.filter = 'none'; charco.needsUpdate = true;
  };
  const mch = new THREE.MeshBasicMaterial({ map: charco, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const charcoM = mesh(new THREE.PlaneGeometry(3.3, 2.3), mch, [PX, 0.03, PZ + 1.32], sc, { r: [-Math.PI / 2, 0, 0], cast: false, recv: false }); charcoM.userData.noZ = true;
  const luzPas = foco(sc, 0xffbc78, 0, [PX + 0.3, 4.6, PZ - 1.5], [PX + 1.2, 1.2, 1.0], { ang: 0.55, pen: 0.6, dist: 16, decay: 1.2 });
  const luzUmbral = punto(sc, 0xffa860, 0, [PX + 0.6, 4.2, PZ - 1.1], 5);

  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0x5a76c0, 0x14100e, 0.68); sc.add(hemi);
  const luna = direccional(sc, 0x7ea4ff, 1.15, [3.5, 8, 6], [0, 1.5, -1]); luna.castShadow = true; luna.shadow.mapSize.set(1024, 1024); Object.assign(luna.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 24 }); luna.shadow.bias = -0.0008; luna.shadow.normalBias = 0.03;
  const contra = direccional(sc, 0x4a78ff, 0.8, [3, 6, -3.6], [0, 2.5, 0]);
  const vl = [[2.95, 3.65, -2.6], [-2.65, 3.9, -3.3]].map(p => punto(sc, 0xff9a48, 0, p, 11));
  const calida = foco(sc, 0xffb070, 0, [-2.5, 6.5, 5], [0, 2.8, 0], { ang: 0.75, pen: 1, dist: 22, decay: 1.1, sombra: 1024 });
  haz(sc, [WX, WY + 0.5, PZ + 0.3], [-1.4, 1.0, 0.8], 0.7, 1.8, 0x5580d0, 0.05);
  const pol = polvo(sc, 200, [-3.5, 1, -3.5], [3.5, 6, 2], 0xbcd0ff, 0.022);
  const toma = lucesDeToma(sc);
  const pantallas = []; for (const v of [vel1, vel2]) v.traverse(o => { if (o.isMesh && o.material.emissive && o.material.emissiveIntensity > 0.5) pantallas.push({ m: o.material, i: o.material.emissiveIntensity }); });
  const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

  // estado(t,{calido 0..1, brilloAbajo 0..1, puerta 0..1, golpe s desde el golpe, luzPasillo 0..1, pies 0..1, ronca 0..1, tapa 0..1, chispa, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { calido: c = 0, brilloAbajo: br = 0, puerta: ab = 0, golpe = -1, luzPasillo: lp = 0, pies = 0, ronca = 0, tapa = 0, chispa: ch_ = true } = o;
    sabana(t, tapa, ronca); viento(t * (1 - c * 0.5));
    aspas.rotation.z = -t * 11; cabezal.rotation.y = -0.42 + 0.22 * Math.sin(t * 0.55);
    xmas.forEach((m, i) => m.emissiveIntensity = 1.4 + 2.6 * suave(-0.3, 0.5, Math.sin(t * 2.2 + i * 1.7)));
    luces.forEach((l, i) => l.m.emissiveIntensity = lerp(0.55, 2.8, c) * (0.75 + 0.25 * Math.sin(t * 2.5 + l.f)));
    luzArbol.intensity = lerp(0.8, 8, c);
    pantallas.forEach(p => p.m.emissiveIntensity = p.i * lerp(0.05, 1, c));
    vl.forEach(l => l.intensity = 14 * c); calida.intensity = 38 * c;
    hemi.color.copy(C(0x5a76c0, 0xffd2a0, c)); hemi.intensity = lerp(0.68, 0.7, c);
    luna.color.copy(C(0x7ea4ff, 0xffc890, c)); luna.intensity = lerp(1.15, 0.7, c); contra.intensity = lerp(0.8, 0.25, c);
    // puerta
    // golpe seco: empuja y se frena, sin rebote ni vibración
    const k = clamp(ab), sac = golpe < 0 ? 0 : golpe < 0.05 ? golpe / 0.05 : Math.exp(-(golpe - 0.05) * 17);
    hoja.rotation.y = k * 1.75 - sac * 0.04; porton.position.z = PZ + 0.1 + sac * 0.09; porton.position.y = 0;
    const luz = clamp(Math.max(lp, k));
    mpas.color.setScalar(0.03 + 1.05 * luz); pintarCharco(pies * (1 - k)); mch.color.setScalar(luz * (1 - k * 0.5));
    piesG.visible = pies > 0.01 && k < 0.05; piesG.scale.x = 0.8 + 0.2 * pies;
    luzPas.intensity = 45 * suave(0, 0.8, k); luzUmbral.intensity = 9 * suave(0, 0.5, k);
    // brillo bajo la cama
    const lat = br * (0.85 + 0.15 * Math.sin(t * 2.3));
    brilloG.visible = br > 0.01; h1.material.opacity = 0.5 * lat; h2.material.opacity = 0.75 * lat; chispa.visible = !!ch_; mpant.emissiveIntensity = 1.3 * lat; luzBajo.intensity = 3.2 * lat;
    pol(t); toma(o);
  };
  estado(0);
  return { estado, TOPE, HUECO, PUERTA: [PX, 0, PZ], puerta: porton, ventilador: vent, reloj, brillo: brilloG, luzBajo, fondoBajo, sabana: sab, cama, cabecera, arbol: arb };
}
