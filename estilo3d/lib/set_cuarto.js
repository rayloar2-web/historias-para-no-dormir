// cuarto de noche (cama con colcha, velador, ventana con luna, juguetes, hueco negro bajo la cama)
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, suave, lerp, uvMundo } from './base.js';
import { madera, tela, retazos, papel, pintura, alfombra, textura, metal, negro } from './materiales.js';
import { foco, punto, direccional, haz, polvo, lucesDeToma } from './luces.js';
import * as P from './props.js';

// ocupante({taparHasta, borde}): se llama en el momento de crear a quien está en la cama
// (antes que mesa y juguetes, para que las texturas salgan iguales)
export function cuarto(sc, { ocupante = null } = {}) {
  sc.background = new THREE.Color(0x04060c); sc.fog = new THREE.FogExp2(0x0a1022, 0.028);
  const mcama = madera('#6d3c22', { rug: 0.42 }), colcha = retazos();
  // cuarto
  mesh(uvMundo(new THREE.BoxGeometry(16, 0.2, 16), 0.28), madera('#4b2f1e', { tablas: 6 }), [0, -0.1, 0], sc);
  mesh(uvMundo(new THREE.BoxGeometry(16, 13, 0.2), 0.62), papel('#3c4c5e', '#a8935f', { rep: 1 }), [0, 6.5, -4.7], sc);
  mesh(caja(16, 0.45, 0.14, 0.04), pintura('#4c5a58'), [0, 0.22, -4.55], sc); mesh(caja(16, 0.16, 0.18, 0.04), mcama, [0, 6.6, -4.55], sc);
  mesh(new THREE.PlaneGeometry(5.0, 4.6), alfombra(), [0.15, 0.015, 0.6], sc, { r: [-Math.PI / 2, 0, 0.09], cast: false });
  // cama
  for (const x of [-1.62, 1.62]) { P.pilar(3.15, mcama, sc, [x, 0, 0.35]); P.pilar(4.9, mcama, sc, [x, 0, -3.95]); }
  mesh(caja(3.1, 0.34, 0.18, 0.05), mcama, [0, 1.86, 0.35], sc);
  for (const x of [-1.62, 1.62]) mesh(caja(0.18, 0.34, 4.2, 0.05), mcama, [x, 1.86, -1.8], sc);
  mesh(caja(3.1, 2.3, 0.14, 0.05), mcama, [0, 3.3, -3.98], sc);
  const arco = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; arco.push(V(u * 1.55, 4.45 + 0.55 * (1 - u * u) + 0.08 * Math.cos(u * 9), -3.98)); } mesh(tubo(arco, 0.11, 60, 12), mcama, null, sc);
  for (let x = -1.1; x <= 1.15; x += 0.55) mesh(torno([[0.05, 0], [0.09, 0.3], [0.05, 0.6], [0.1, 1.0], [0.05, 1.35]], 16), mcama, [x, 3.2, -3.87], sc);
  mesh(caja(3.15, 0.5, 4.1, 0.2), tela('#b9b0a0', { rep: 1 }), [0, 2.17, -1.8], sc);
  mesh(esculpir(caja(2.3, 1.15, 0.6, 0.28), p => { const k = 1 - (p.x / 1.2) ** 2 * 0.5; p.z *= k; p.y *= 0.8 + 0.2 * k; p.z += 0.03 * Math.sin(p.x * 9) * Math.sin(p.y * 8); }), tela('#c9bfae', { patron: 'flores', p2: '#a8606a', rep: 1.2 }), [0, 3.0, -3.45], sc, { r: [-0.18, 0, 0.03] });
  // colcha: arriba de la cama y colgando al frente y costados, con pliegues
  const alto = (x, z) => 2.46 + 0.42 * Math.exp(-(((x + 0.42) / 0.38) ** 2)) * suave(0.4, -0.5, z) * suave(-2.0, -1.2, z) + 0.36 * Math.exp(-(((x - 0.42) / 0.38) ** 2)) * suave(0.4, -0.4, z) * suave(-2.0, -1.2, z) + 0.035 * Math.sin(x * 7 + z * 3) * Math.sin(z * 5);
  mesh(paramet((u, v) => { // v: 0 borde inferior colgante -> 1 fondo
    const x = (u - 0.5) * 3.5;
    if (v < 0.3) { const k = v / 0.3; const borde = 1.62 - 0.28 * suave(0.15, 0.5, u) * suave(0.95, 0.6, u) + 0.09 * Math.sin(u * 19) + (u < 0.2 ? -0.35 * (0.2 - u) * 5 : 0); return V(x * 1.02, lerp(borde, alto(x, 0.5) - 0.04, k), 0.53 + (1 - k) * 0.1 * Math.sin(u * 26) + 0.06 * Math.sin(k * 3.14)); }
    const z = lerp(0.53, -2.6, (v - 0.3) / 0.7); return V(x, alto(x, z) - 0.04 * suave(0.4, 0.53, z), z); }, 90, 70, 1, 1), colcha, null, sc);
  for (const s of [-1, 1]) mesh(paramet((u, v) => V(s * (1.76 + 0.09 * Math.sin(u * 30) * (1 - v) + 0.04 * Math.sin(v * 3.14)), lerp(1.5 + 0.14 * Math.sin(u * 13 + s), alto(s * 1.7, 0) - 0.02, v), lerp(0.53, -2.6, u)), 60, 14, 1.2, 0.35), colcha, null, sc);
  const borde = x => 3.46 - 0.1 * Math.cos(x / 0.52 * Math.PI / 2) * (Math.abs(x) < 0.52 ? 1 : 0) - 0.55 * suave(0.55, 0.95, Math.abs(x));
  // colcha subida hasta la altura borde(x) (≈3.4 en el centro, z=-1.43): tapa hasta la nariz
  const taparHasta = () => {
  // borde de colcha que se sube hasta la nariz
  mesh(paramet((u, v) => { const x = (u - 0.5) * 2.2, x2 = x * lerp(1.1, 0.93, v); const y = lerp(alto(x2, -0.75) - 0.04, borde(x), Math.pow(v, 0.8));
    return V(x2, y, lerp(-0.75, -1.43, v) + 0.1 * Math.sin(v * 3.14) + 0.045 * Math.sin(u * 27 + v * 2) * (1 - v * 0.6)); }, 80, 40, 0.62, 0.45), colcha, null, sc);
  const bordeP = []; for (let i = 0; i <= 30; i++) { const x = (i / 30 - 0.5) * 2.05; bordeP.push(V(x, borde((x / 0.93)), -1.43 + 0.045 * Math.sin((x / 2.2 + 0.5) * 27 + 2) * 0.4)); }
  mesh(tubo(bordeP, 0.055, 80, 10), tela('#d2c2a0', { rep: 1 }), null, sc);
  };
  if (ocupante) ocupante({ taparHasta, borde });
  // mesa de luz + velador
  const mesa = grupo([-2.28, 0, -2.55], sc);
  mesh(caja(1.15, 0.14, 1.1, 0.05), mcama, [0, 2.5, 0], mesa); mesh(caja(1.0, 0.62, 0.95, 0.05), mcama, [0, 2.12, 0], mesa); mesh(caja(0.82, 0.4, 0.05, 0.02), pintura('#66786a'), [0, 2.12, 0.5], mesa); mesh(esfera(0.06, 12, 10), metal(), [0, 2.12, 0.56], mesa);
  for (const x of [-0.42, 0.42]) for (const z of [-0.4, 0.4]) mesh(P.pata(1.82, mcama), mcama, [x, 0, z], mesa);
  P.velador(sc, [-2.02, 2.57, -2.55]);
  P.libro(mesa, [0.25, 2.64, 0.32], 0.3, '#3e5a46', 0.5, 0.12, 0.34);
  // juguetes y utilería
  P.peluche(sc, [1.08, 2.55, -1.65], '#94633a').rotation.y = -0.35;
  P.bloques(sc, [[-1.55, 0.22, 1.5, 0.4, 'A'], [-1.22, 0.22, 1.9, -0.3, 'M'], [-1.5, 0.64, 1.55, 0.9, 'O'], [2.1, 0.22, 0.9, 0.2, 'R']]);
  P.tren(sc, [1.15, 0, 1.55], -0.35);
  mesh(esfera(0.34, 32, 24), tela('#9a4a3a', { patron: 'rayas', p2: '#d8c49a', rep: 1 }), [-2.1, 0.34, 0.2], sc);
  P.libro(sc, [1.9, 0.08, 2.3], 0.6, '#6a3540'); P.libro(sc, [1.85, 0.2, 2.3], 0.9, '#35506a', 0.5, 0.1, 0.4);
  P.marco(sc, [-0.95, 5.95, -4.55], 0.85, 1.05, 3, 0.07); P.marco(sc, [-2.7, 5.2, -4.55], 0.6, 0.75, 6, -0.11); P.marco(sc, [0.05, 6.15, -4.55], 0.55, 0.55, 9, -0.05);
  // ventana con luna
  const cielo = textura(256, 320, (c) => { const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#0d1c3c'); g.addColorStop(1, '#30568a'); c.fillStyle = g; c.fillRect(0, 0, 256, 320); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(220,235,255,${(i % 7) / 8})`; c.fillRect((i * 97) % 256, (i * 61) % 240, 2, 2); }
    const h = c.createRadialGradient(170, 90, 20, 170, 90, 90); h.addColorStop(0, 'rgba(190,215,255,.7)'); h.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = h; c.fillRect(0, 0, 256, 320); c.fillStyle = '#eef4ff'; c.beginPath(); c.arc(170, 90, 34, 0, 7); c.fill(); c.fillStyle = 'rgba(130,150,190,.45)'; for (const [x, y, r] of [[160, 80, 9], [182, 100, 6], [168, 104, 4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.strokeStyle = '#04070e'; c.lineCap = 'round'; const rama = (x, y, a, l, w) => { if (l < 8) return; const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); rama(nx, ny, a - 0.55, l * .72, w * .65); rama(nx, ny, a + 0.4, l * .68, w * .65); }; rama(0, 320, -1.15, 80, 14); });
  const marcoV = pintura('#8c9490', { rep: 0.8 });
  P.ventana(sc, [1.45, 5.0, -4.45], 1.6, 2.1, cielo, marcoV, 1.25);
  const cm = tela('#5b2f45', { rep: 1 }); mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.9, 8), metal(), [1.45, 6.3, -4.3], sc, { r: [0, 0, Math.PI / 2] });
  P.cortina(sc, [0.18, 3.6, -4.3], 0.6, 2.68, cm, 1); P.cortina(sc, [2.72, 3.6, -4.3], 0.6, 2.68, cm, -1);
  // oscuridad bajo la cama
  mesh(new THREE.PlaneGeometry(3.4, 1.9), negro, [0, 0.95, -2.0], sc, { cast: false });
  // luces
  sc.add(new THREE.HemisphereLight(0x4a6cb8, 0x1a100c, 0.5));
  const vel = foco(sc, 0xffa552, 30, [-1.95, 4.0, -2.3], [0.2, 2.2, -1.0], { ang: 1.45, pen: 0.8, sombra: 1024, dist: 20 });
  const velP = punto(sc, 0xff9a48, 9, [-2.0, 3.7, -2.4], 12);
  const luna = direccional(sc, 0x6f9cff, 0.75, [4.5, 8, 0.5], [0, 2, -2]); luna.castShadow = true; luna.shadow.mapSize.set(1024, 1024); Object.assign(luna.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 22 }); luna.shadow.bias = -0.0008; luna.shadow.normalBias = 0.03;
  direccional(sc, 0x4a78ff, 0.9, [2, 5.5, -4.2], [0, 3, -2]);                         // contorno frío
  foco(sc, 0xffc79a, 11, [-0.9, 4.6, 2.2], [0, 3.4, -2.2], { ang: 0.4, pen: 1, dist: 14 });   // cara
  const bajo = foco(sc, 0x6a8cd8, 0, [-3.2, 1.7, 3.2], [0.1, 0.1, 0.5], { ang: 0.55, pen: 1, dist: 14, sombra: 1024 });
  const rasante = foco(sc, 0xffa552, 0, [3.0, 0.9, 1.9], [0, 0.2, 0.5], { ang: 0.6, pen: 1, dist: 9 });
  haz(sc, [1.45, 5.4, -4.35], [-0.3, 1.2, 0.3], 0.55, 1.5, 0x5580d0, 0.085);
  const hv = haz(sc, [-2.02, 4.05, -2.55], [-1.6, 1.2, -1.9], 0.25, 1.3, 0xff9a40, 0.05);
  const pol = polvo(sc, 260, [-2.6, 1, -4], [2.4, 5.5, 1.5]);

  const toma = lucesDeToma(sc);
  // estado(t, {abajo 0..1 luz bajo la cama, rasante 0..1 luz del piso, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { abajo = 0, rasante: ras = 0 } = o;
    bajo.intensity = 55 * abajo; rasante.intensity = 7 * ras;
    const f = 1 + 0.04 * Math.sin(t * 13) * Math.sin(t * 7.3); vel.intensity = 30 * f; velP.intensity = 9 * f; hv.material.uniforms.t.value = t; pol(t);
    toma(o);
  };
  return { estado, borde, taparHasta };
}
