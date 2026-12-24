// Escena 3: Nochebuena. Papá Noel de espaldas; gira sólo la cabeza.
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, suave2, suave, lerp, azar, uvMundo } from '../lib/base.js';
import { madera, papel, pintura, alfombra, tela, fieltro, metal, textura } from '../lib/materiales.js';
import { foco, punto, direccional, haz, polvo } from '../lib/luces.js';
import * as P from '../lib/props.js';
import { santa } from '../lib/personajes.js';

export default function ({ giro: g0 = 0.42 } = {}) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x05040a); sc.fog = new THREE.FogExp2(0x100c1a, 0.022);
  const cam = new THREE.PerspectiveCamera(44, 9 / 16, 0.1, 60);
  mesh(uvMundo(new THREE.BoxGeometry(20, 0.2, 20), 0.28), madera('#4a2a18', { tablas: 6 }), [0, -0.1, 0], sc);
  mesh(uvMundo(new THREE.BoxGeometry(20, 14, 0.2), 0.55), papel('#2f4a3e', '#b09050', { rep: 1 }), [0, 7, -4.4], sc);
  const bo = pintura('#5a2a22'); mesh(caja(20, 1.4, 0.14, 0.03), bo, [0, 0.7, -4.25], sc); mesh(caja(20, 0.18, 0.22, 0.05), madera('#3a2012'), [0, 1.45, -4.22], sc); mesh(caja(20, 0.3, 0.4, 0.08), madera('#2a180c'), [0, 8.6, -4.2], sc);
  mesh(new THREE.PlaneGeometry(6.4, 5.4), alfombra('#63171c', '#c2a15a'), [-0.1, 0.015, -0.3], sc, { r: [-Math.PI / 2, 0, -0.06], cast: false });
  const arbol = P.arbol(sc, [-1.15, 0, -2.7], 7.1);
  const ch = P.chimenea(sc, [2.75, 0, -3.5]);
  const cielo = textura(256, 320, (c) => { const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#0a1530'); g.addColorStop(1, '#2c4a76'); c.fillStyle = g; c.fillRect(0, 0, 256, 320); const R = azar(4);
    for (const [x, y, col, r] of [[80, 90, '#ffb347', 55], [185, 150, '#ff5a6a', 45], [120, 200, '#7ad1ff', 30]]) for (let i = 0; i < 90; i++) { const a = R() * 6.283, q = r * (0.45 + R() * 0.55); c.strokeStyle = col; c.globalAlpha = 0.3 + R() * 0.7; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * q * 0.55, y + Math.sin(a) * q * 0.55); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = '#05080f'; c.beginPath(); c.moveTo(0, 320); for (let x = 0; x <= 256; x += 32) { c.lineTo(x, 270 - R() * 30); c.lineTo(x + 16, 245 - R() * 30); } c.lineTo(256, 320); c.fill(); });
  P.ventana(sc, [-3.05, 5.0, -4.15], 1.7, 2.3, cielo, pintura('#9a9a90', { rep: 0.8 }), 1.2);
  const nieve = polvo(sc, 160, [-3.85, 3.9, -4.18], [-2.25, 6.1, -4.12], 0xffffff, 0.045, 9);
  const cm = tela('#6a1a22', { rep: 1 }); P.cortina(sc, [-4.35, 3.4, -4.0], 0.75, 3.0, cm, 1); P.cortina(sc, [-1.75, 3.4, -4.0], 0.55, 3.0, cm, -1); mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 8), metal(), [-3.05, 6.45, -4.0], sc, { r: [0, 0, Math.PI / 2] });
  for (const [p, s, ry, a, b] of [[[-2.0, 0, -1.2], [0.95, 0.8, 0.85], 0.4, '#1f4a3a', 0xc9a23a], [[-1.95, 0.8, -1.2], [0.6, 0.45, 0.55], -0.2, '#8a1c24', 0xd8d0c0], [[-1.45, 0, 0.6], [0.8, 0.55, 0.7], -0.5, '#27406a', 0xb02a2a], [[0.55, 0, -2.0], [0.9, 1.0, 0.8], 0.2, '#8a1c24', 0xc9a23a], [[1.6, 0, -1.6], [0.65, 0.5, 0.65], 0.8, '#54386a', 0xd8c890], [[-2.3, 0, 1.9], [0.6, 0.4, 0.6], 0.3, '#8a5a1c', 0x2a5a3a], [[-0.9, 0, -1.0], [0.55, 0.65, 0.5], 0.1, '#a03030', 0xe0d8c0]]) P.regalo(sc, p, s, ry, a, b);
  P.marco(sc, [2.0, 6.4, -4.2], 0.8, 1.0, 21, 0.06); P.marco(sc, [3.1, 6.0, -4.2], 0.6, 0.7, 22, -0.09);
  // sillón y mesita con leche y galletas
  const tz = fieltro('#2e4a3a', { rep: 3 }); const si = grupo([4.7, 0, -0.3], sc, [0, -0.8, 0]);
  mesh(caja(1.6, 0.8, 1.4, 0.3, 1), tz, [0, 0.65, 0], si); mesh(caja(1.6, 2.1, 0.45, 0.22, 1), tz, [0, 1.6, -0.6], si); for (const s of [-1, 1]) mesh(caja(0.4, 1.3, 1.45, 0.2, 1), tz, [s * 0.85, 0.85, 0], si);
  const mt = madera('#4a2814'); const me = grupo([1.75, 0, 1.4], sc); mesh(torno([[0.01, 0], [0.55, 0.01], [0.56, 0.09], [0.01, 0.1]], 40), mt, [0, 1.1, 0], me); mesh(P.pata(1.1, mt), mt, null, me);
  mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.34, 24), new THREE.MeshPhysicalMaterial({ color: 0xe8e2d4, roughness: 0.15, clearcoat: 1 }), [-0.18, 1.37, 0], me);
  for (let i = 0; i < 4; i++) mesh(torno([[0.01, 0], [0.16, 0.005], [0.17, 0.03], [0.12, 0.055], [0.01, 0.065]], 20), fieltro('#9a6a34'), [0.16 + (i % 2) * 0.06, 1.2 + i * 0.055, 0.08 - i * 0.02], me, { r: [0.05 * i, i, 0] });
  // Papá Noel
  const s = santa(); s.g.position.set(0.02, 0, -0.15); s.g.rotation.y = Math.PI - 0.1; sc.add(s.g);
  // luces
  const amb = new THREE.HemisphereLight(0x46629f, 0x1c0e08, 0.45); sc.add(amb);
  const cols = [[0xff3a22, [-2.1, 2.4, -1.4]], [0xffa030, [0.2, 3.6, -1.6]], [0x35d070, [-1.6, 4.6, -1.5]], [0x3a78ff, [0.1, 2.0, -1.4]]].map(([c, p]) => punto(sc, c, 6, p, 8));
  const estrella = punto(sc, 0xffb850, 5, [-0.75, 6.9, -1.9], 7);
  const fuego = foco(sc, 0xff6a20, 42, [2.6, 0.9, -2.9], [-0.5, 2.4, 0], { ang: 1.25, pen: 1, dist: 14, sombra: 1024 });
  const fuegoP = punto(sc, 0xff5a18, 7, [2.75, 0.8, -2.9], 6);
  const arbolL = foco(sc, 0xffb45a, 24, [-2.6, 6.4, 0.2], [-0.4, 2.0, -2.4], { ang: 0.85, pen: 1, dist: 14, sombra: 1024 });
  const luna = direccional(sc, 0x6a98ff, 0.55, [-5, 7, 3], [0, 3, -1]);
  direccional(sc, 0x88a8ff, 0.7, [3, 8, -3], [0, 4, 0]);
  const relleno = foco(sc, 0xc88a70, 9, [-2.2, 3.6, 6], [0.4, 3.0, 0], { ang: 0.6, pen: 1, dist: 16 });
  const cara = foco(sc, 0xffb88a, 0, [-1.3, 3.5, 3.6], [0.05, 5.05, -0.15], { ang: 0.27, pen: 0.9, dist: 9 });
  haz(sc, [-3.05, 5.4, -4.1], [-0.6, 0, -0.5], 0.6, 1.5, 0x4a70c0, 0.07);
  direccional(sc, 0xff9a60, 1.1, [6, 4, -0.5], [0, 3, 0]);
  direccional(sc, 0x7090ff, 0.9, [-6, 5, 0.5], [0, 3, 0]);
  direccional(sc, 0x6f9cff, 1.7, [-5, 5.5, -3.5], [0, 3, 0]);
  direccional(sc, 0xff8030, 1.5, [5, 4, -3], [0, 3, 0]);
  const pol = polvo(sc, 260, [-3, 0.5, -3.5], [3, 6.5, 2], 0xffc890);
  return { scene: sc, camera: cam, update(t, d) {
    const u = t / d, k = suave(0, 1, u), acerca = suave2(g0, 0.95, u);
    const entra = suave(-0.15, g0 + 0.05, u);
    cam.position.set(-0.3 + 0.3 * k, lerp(3.9, 4.55, acerca), lerp(12.6, 10.3, entra) - 3.7 * acerca); cam.lookAt(lerp(0.6, 0.04, acerca), lerp(3.45, 4.85, acerca), -0.8); cam.fov = lerp(48, 44, acerca);
    // cuerpo quieto, sólo respira; la cabeza gira de más
    const quieto = 1 - suave2(g0 - 0.06, g0, u), resp = Math.sin(t * 3.4) * quieto;
    s.g.scale.set(1 + 0.018 * resp, 1 + 0.009 * resp, 1 + 0.018 * resp);
    const sube = suave2(-0.02, 0.22, u) * (1 - suave2(g0 - 0.08, g0 + 0.08, u));
    s.brazos[1].rotation.set(-1.75 * sube + 0.09 * Math.sin(t * 6) * sube, 0, 0.3 * sube);
    const giro = suave2(g0, g0 + 0.3, u); s.cab.rotation.set(0.1 * giro, giro * (Math.PI + 0.1), -0.3 * suave2(g0 + 0.3, g0 + 0.45, u), 'YXZ');
    s.ojos.forEach(o => o.abrir(0.93 + 0.12 * suave(g0 + 0.3, g0 + 0.38, u)));
    const apaga = suave(g0 + 0.12, g0 + 0.18, u);
    arbol.luces.forEach((l, i) => { const tit = 0.55 + 0.45 * Math.sin(t * 5.5 + l.f); l.m.emissiveIntensity = 5.5 * tit * (l.calida ? 1 : 1 - apaga * 0.985); });
    cols.forEach((l, i) => l.intensity = 6 * (0.75 + 0.25 * Math.sin(t * 3 + i * 2)) * (i < 2 ? 1 : 1 - apaga));
    const f = 1 + 0.13 * Math.sin(t * 9) * Math.sin(t * 5.7) + 0.05 * Math.sin(t * 23); fuego.intensity = 42 * f; fuegoP.intensity = 7 * f; ch.brasas.forEach(([m, v, fz]) => m.emissiveIntensity = v * (0.7 + 0.3 * Math.sin(t * 5 + fz)));
    arbolL.intensity = 24 * (1 - 0.55 * apaga); relleno.intensity = 13 * (1 - 0.5 * apaga); cara.intensity = 26 * suave(g0 + 0.05, g0 + 0.3, u);
    nieve(t + 30, 0.25); pol(t);
    return { foco: cam.position.distanceTo(V(0.02, 4.8, 0.3)), apert: 3.5, expo: 1.28, bloom: 0.15 };
  } };
}
