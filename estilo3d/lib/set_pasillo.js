// pasillo largo con puertas, cuadros, lámparas en fila que parpadean y ventanal frío al fondo (z=-29)
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, azar, uvMundo, lerp } from './base.js';
import { madera, papel, pintura, alfombra, metal, brillo, textura } from './materiales.js';
import { punto, direccional, haz, polvo, lucesDeToma } from './luces.js';
import * as P from './props.js';

// apagones: cuando = [segundos]; devuelve {on: 0|1, fase: cuántos apagones ya pasaron}
export function apagones(t, cuando, largo = 0.24) {
  let fase = 0, on = 1;
  cuando.forEach(t0 => { if (t >= t0 + largo / 2) fase++; if (t >= t0 && t < t0 + largo) on = 0; });
  return { on, fase };
}
// la figura de personajes.figura(), cada vez más cerca (fase 0..3; en la 3 se inclina sobre la cámara)
export const CERCA = [[0.15, -17], [-0.2, -10.5], [0.3, -5.2], [0.48, -0.55]];
export function figuraEnFase(fig, fase) {
  const pos = CERCA[fase], fin = fase === 3;
  fig.g.position.set(pos[0], 0, pos[1]);
  fig.doblar(fin ? 0.68 : 0.04);
  fig.cab.rotation.set(fin ? 0.12 : 0.05, fin ? -0.1 : 0, fin ? 0.38 : fase * 0.07);
  fig.brazos.forEach((b, i) => b.rotation.set(fin ? -0.12 : 0, 0, fin ? (i ? 0.1 : -0.1) : 0));
  fig.sonrisa.visible = true; fig.g.scale.setScalar(fin ? 0.88 : 1);
  return pos;
}

export function pasillo(sc) {
  sc.background = new THREE.Color(0x0b1224); sc.fog = new THREE.FogExp2(0x101a30, 0.043);
  mesh(uvMundo(new THREE.BoxGeometry(5.2, 0.2, 40), 0.3), madera('#4a2c1c', { tablas: 6, rug: 0.38 }), [0, -0.1, -12], sc);
  const al = alfombra('#6a1f22', '#b0904e', { largo: true });
  for (let i = 0; i < 3; i++) mesh(new THREE.PlaneGeometry(2.3, 10), al, [0.05, 0.02, 2 - i * 10], sc, { r: [-Math.PI / 2, 0, 0.004 * (i - 1)], cast: false });
  const pp = papel('#34505a', '#b09558', { rep: 1 }), zoc = pintura('#3b2d24', { rep: 0.5 }), R = azar(31);
  for (const s of [-1, 1]) {
    mesh(uvMundo(new THREE.BoxGeometry(0.2, 11, 40), 0.55), pp, [s * 2.55, 5.5, -12], sc);
    mesh(caja(0.14, 1.5, 40, 0.03), zoc, [s * 2.42, 0.75, -12], sc); mesh(caja(0.2, 0.14, 40, 0.04), madera('#2c1a10'), [s * 2.4, 1.55, -12], sc);
    let i = 0;
    for (let z = (s < 0 ? -1.5 : -4.2); z > -27; z -= 5.6, i++) {
      P.puerta(sc, [s * 2.38, 0, z], -s * Math.PI / 2, ['#4f6e66', '#7a4a3c', '#6c6448'][(i + (s > 0 ? 1 : 0)) % 3], i === 2 && s > 0 ? 0.3 : 0);
      for (let j = 0; j < 2; j++) P.marco(sc, [s * 2.37, 2.9 + j * 1.5 + R() * 0.6, z - 2.7 + (R() - .5)], 0.5 + R() * 0.5, 0.65 + R() * 0.6, i * 7 + j + (s > 0 ? 40 : 20), (R() - .5) * 0.35, -s * Math.PI / 2);
    }
    mesh(caja(0.4, 0.3, 40, 0.08), madera('#24160e'), [s * 2.35, 7.4, -12], sc);
  }
  for (let z = 0; z > -28; z -= 3.2) mesh(caja(5.2, 0.22, 0.3, 0.05), madera('#24160e'), [0, 8.3, z], sc);
  // fondo: pared con ventanal frío para recortar la silueta
  mesh(uvMundo(new THREE.BoxGeometry(5.2, 11, 0.2), 0.55), pp, [0, 5.5, -29], sc);
  const cielo = textura(128, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#31528a'); g.addColorStop(1, '#8fb4e8'); c.fillStyle = g; c.fillRect(0, 0, 128, 256); });
  const vent = P.ventana(sc, [0, 4.0, -28.7], 2.6, 6.2, cielo, pintura('#27303a'), 1.5);
  // muebles: mesita con florero, silla volcada, juguetes
  const mm = madera('#4f2d18');
  const mes = grupo([1.95, 0, -0.9], sc); mesh(caja(0.7, 0.1, 1.0, 0.04), mm, [0, 1.6, 0], mes); for (const x of [-0.27, 0.27]) for (const z of [-0.4, 0.4]) mesh(P.pata(1.55, mm), mm, [x, 0, z], mes, { s: [0.65, 1, 0.65] });
  mesh(torno([[0.02, 0], [0.18, 0.02], [0.24, 0.25], [0.09, 0.5], [0.13, 0.62]], 24), pintura('#5a7a8a', { rep: 1, desgaste: 10 }), [0, 1.65, 0.1], mes);
  for (let i = 0; i < 6; i++) { const a = i * 1.1; mesh(tubo([V(0, 2.2, 0.1), V(Math.cos(a) * 0.15, 2.6, 0.1 + Math.sin(a) * 0.15), V(Math.cos(a) * 0.45, 2.7 + (i % 3) * 0.12, 0.1 + Math.sin(a) * 0.35)], 0.012, 12, 5), mm, null, mes); }
  P.tren(sc, [-1.5, 0, -0.4], 1.0); P.bloques(sc, [[1.2, 0.22, 1.0, 0.5, 'N'], [0.9, 0.22, -2.4, -0.4, 'O']]);
  P.peluche(sc, [-1.7, 0, -2.9], '#7a5a44').rotation.set(0, 0.7, 0.2);
  // lámparas en fila
  const lamparas = [];
  for (const [i, z] of [-0.5, -7, -13.5, -20, -26].entries()) {
    const g = grupo([-1.3, 0, z], sc), bulbo = brillo(0xffc478, 5);
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.4, 6), metal(0x332a22), [0, 7.2, 0], g);
    mesh(torno([[0.06, 0.42], [0.14, 0.34], [0.55, 0.06], [0.6, 0]], 40), Object.assign(pintura('#2f4a42', { rep: 1, desgaste: 25 }), { side: THREE.DoubleSide }), [0, 5.75, 0], g, { cast: false });
    mesh(esfera(0.13, 16, 12), bulbo, [0, 5.78, 0], g, { cast: false });
    const l = i < 3 ? punto(sc, 0xffa858, 17, [-1.0, 5.35, z], 9) : null;
    const h = haz(sc, [-1.3, 5.9, z], [-0.7, 0, z], 0.2, 1.7, 0xffb060, 0.075);
    lamparas.push({ bulbo, l, h });
  }
  const amb = new THREE.HemisphereLight(0x4568b8, 0x140c0a, 0.6); sc.add(amb);
  const contorno = direccional(sc, 0x6f98ff, 1.3, [-1.5, 6, -8], [0, 2, 3]);
  const pol = polvo(sc, 420, [-2, 0.3, -14], [2, 6, 3]);
  const toma = lucesDeToma(sc);
  // estado(t, {on 0..1 (0 = apagón), primera: factor de la lámpara más cercana, ventana: brillo del fondo, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { on = 1, primera = 1, ventana = 1.5 } = o;
    lamparas.forEach((l, i) => { const k = on * (1 + 0.05 * Math.sin(t * 17 + i * 3)) * (i === 0 ? primera : 1); l.bulbo.emissiveIntensity = 5 * k + 0.02; if (l.l) l.l.intensity = 17 * k; l.h.material.uniforms.op.value = 0.075 * k; l.h.material.uniforms.t.value = t + i; });
    amb.intensity = on ? 0.6 : 0.05; contorno.intensity = on ? 0.8 : 0.06;
    vent.children[0].material.color.setScalar(on ? ventana : 0.05);
    pol(t); toma(o);
  };
  return { estado, lamparas };
}
