// Escena 1: dormitorio. La cámara baja de la nena al hueco negro bajo la cama.
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, suave2, suave, lerp, clamp, uvMundo } from '../lib/base.js';
import { madera, tela, retazos, papel, pintura, alfombra, arcilla, fieltro, textura, metal, brillo, negro } from '../lib/materiales.js';
import { foco, punto, direccional, haz, polvo } from '../lib/luces.js';
import * as P from '../lib/props.js';
import { cabezaNena, mano, matPiel } from '../lib/personajes.js';

export default function () {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x04060c); sc.fog = new THREE.FogExp2(0x0a1022, 0.028);
  const cam = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 60);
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
  // nena
  const nena = grupo([0, 0, -2.2], sc), camison = tela('#c3a9b4', { patron: 'flores', p2: '#8d4a68', rep: 2 });
  mesh(esculpir(torno([[0.62, 2.2], [0.5, 2.6], [0.52, 2.95], [0.42, 3.15], [0.16, 3.26], [0.02, 3.28]], 48), p => { p.z *= 0.65; }), camison, null, nena);
  const cn = cabezaNena(); const cab = grupo([0, 3.74, 0.05], nena); cn.g.scale.setScalar(0.66); cab.add(cn.g);
  // borde de colcha que se sube hasta la nariz
  const borde = x => 3.46 - 0.1 * Math.cos(x / 0.52 * Math.PI / 2) * (Math.abs(x) < 0.52 ? 1 : 0) - 0.55 * suave(0.55, 0.95, Math.abs(x));
  mesh(paramet((u, v) => { const x = (u - 0.5) * 2.2, x2 = x * lerp(1.1, 0.93, v); const y = lerp(alto(x2, -0.75) - 0.04, borde(x), Math.pow(v, 0.8));
    return V(x2, y, lerp(-0.75, -1.43, v) + 0.1 * Math.sin(v * 3.14) + 0.045 * Math.sin(u * 27 + v * 2) * (1 - v * 0.6)); }, 80, 40, 0.62, 0.45), colcha, null, sc);
  const bordeP = []; for (let i = 0; i <= 30; i++) { const x = (i / 30 - 0.5) * 2.05; bordeP.push(V(x, borde((x / 0.93)), -1.43 + 0.045 * Math.sin((x / 2.2 + 0.5) * 27 + 2) * 0.4)); }
  mesh(tubo(bordeP, 0.055, 80, 10), tela('#d2c2a0', { rep: 1 }), null, sc);
  const piel = arcilla('#edbb9c');
  for (const s of [-1, 1]) { const m = mano(piel, { tam: 0.82 }); m.g.position.set(s * 0.5, borde(0.5) + 0.075, -1.55); m.g.rotation.set(0.15, -s * 0.12, 0); sc.add(m.g); for (let i = 0; i < 4; i++) m.curvar(i, [0.35, 0.95, 0.9]); m.curvar(4, 0.2);
    mesh(tubo([V(s * 0.5, borde(0.5) + 0.05, -1.56), V(s * 0.72, 3.0, -1.9), V(s * 0.56, 2.85, -2.2)], t => 0.085 + 0.07 * t, 20, 14), camison, null, sc); }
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
  // criatura
  const monstruo = grupo(null, sc);
  const ojoM = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.2, 3.6), fog: false });
  const ojos = [-1, 1].map(s => { const g = grupo([0.42 + s * 0.2, 0.98 + s * 0.015, -0.75], monstruo, [0, 0, s * 0.12]); mesh(esfera(0.07, 24, 16), ojoM, null, g, { s: [1.35, 0.85, 0.5], cast: false }); mesh(esfera(0.022, 10, 8), negro, [0, 0, 0.036], g, { s: [0.7, 1.7, 0.4], cast: false }); return g; });
  const palida = arcilla(0xffffff, { rough: 0.6, bump: 4, sheen: 0 });
  palida.map = textura(256, 256, (c) => { c.fillStyle = '#8b948e'; c.fillRect(0, 0, 256, 256); let s = 3; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 500; i++) { c.fillStyle = ['rgba(60,50,80,.22)', 'rgba(150,100,100,.18)', 'rgba(200,210,190,.2)', 'rgba(30,40,35,.2)'][i % 4]; c.beginPath(); c.arc(R() * 256, R() * 256, 1 + R() * 9, 0, 7); c.fill(); } c.strokeStyle = 'rgba(60,70,110,.35)'; for (let i = 0; i < 30; i++) { c.beginPath(); let x = R() * 256, y = R() * 256; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += R() * 30 - 15; y += R() * 22; c.lineTo(x, y); } c.stroke(); } });
  const mh = grupo(null, monstruo);
  const mm = mano(palida, { tam: 1.75, largo: 1.65, garra: true }); mm.g.rotation.y = -0.12; mh.add(mm.g);
  mesh(tubo([V(0, 0, 0), V(0.07, 0, -0.7), V(0.0, -0.08, -1.7), V(-0.2, -0.1, -3.2)], t => 0.14 + 0.08 * t + 0.035 * Math.exp(-((t - 0.45) ** 2) / 0.006), 40, 16, 0.8), palida, null, mh);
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

  // sombras de contacto bajo la palma y las yemas
  const tc = textura(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.5, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const sombras = [...Array(6)].map((_, i) => mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tc, transparent: true, depthWrite: false }), [0, 0.03 + i * 0.001, 0], sc, { r: [-Math.PI / 2, 0, 0], cast: false, s: i < 5 ? 0.32 : 1.0 }));
  const q = V();
  const desde = V(0.45, 4.35, 4.55), hasta = V(0.3, 1.75, 5.9), m0 = V(-0.12, 3.52, -2.2), m1 = V(0.08, 1.3, -0.2);
  return { scene: sc, camera: cam, update(t, d) {
    const u = t / d, k = suave2(0.2, 0.66, u);
    cam.position.lerpVectors(desde, hasta, k); cam.position.z -= 0.45 * suave(0.66, 1, u) + 0.25 * suave(0, 0.25, u); cam.position.x += Math.sin(t * 0.5) * 0.04;
    const mira = m0.clone().lerp(m1, k); cam.lookAt(mira); cam.fov = lerp(44, 48, k);
    // respiración y mirada
    cab.position.y = 3.74 + Math.sin(t * 2.1) * 0.008; cab.rotation.set(0.04 + 0.1 * suave2(0.15, 0.45, u), 0, 0.05);
    const parp = 1 - Math.max(0, 1 - Math.abs(t - d * 0.13) / 0.09);
    cn.ojos.forEach(o => { o.abrir(parp * (1.04 + 0.05 * suave(0.55, 0.62, u))); o.mirar(0.06, -0.34 * suave2(0.1, 0.3, u)); });
    // criatura
    ojos.forEach(o => { const a = suave2(0.5, 0.57, u) * (1 - 0.95 * Math.max(0, 1 - Math.abs(u - 0.78) * d / 0.1)); o.scale.y = Math.max(0.02, a); o.visible = u > 0.5; });
    // la palma y las yemas van siempre apoyadas: sale arrastrándose del hueco
    const sale = suave2(0.52, 0.84, u); mh.position.set(lerp(-0.25, -0.12, sale), 0.45, lerp(-3.3, 0.28, sale));
    mh.visible = u > 0.52;
    [3, 2, 1, 0, 4].forEach((i, n) => { const lv = Math.sin(suave2(0.68 + n * 0.05, 0.8 + n * 0.05, u) * Math.PI) * 0.16; const ga = Math.sin(sale * 14 + n * 1.7) * 0.09 * (1 - suave(0.8, 0.86, u));
      mm.curvar(i, i === 4 ? [0.3 - lv, 0.4] : [0.06 - lv + ga, 0.34 - ga, 0.42 + lv * 0.5]); });
    sc.updateMatrixWorld();
    sombras.forEach((s, i) => { if (i < 5) { const j = mm.dedos[i].at(-1); q.set(0, 0, j.userData.L).applyMatrix4(j.matrixWorld); } else q.set(0, 0, 0.2).applyMatrix4(mm.g.matrixWorld); s.position.x = q.x; s.position.z = q.z; s.visible = mh.visible && q.z > -1.6; });
    bajo.intensity = 55 * suave(0.35, 0.7, u); rasante.intensity = 7 * suave(0.5, 0.75, u);
    const f = 1 + 0.04 * Math.sin(t * 13) * Math.sin(t * 7.3); vel.intensity = 30 * f; velP.intensity = 9 * f; hv.material.uniforms.t.value = t; pol(t);
    return { foco: cam.position.distanceTo(k < 0.5 ? V(0, 3.6, -1.6) : V(0, 0.7, 0.2)), apert: 4.5, expo: 1.3, bloom: 0.13 };
  } };
}
