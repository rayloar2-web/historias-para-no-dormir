// Escena 1: dormitorio. La cámara baja de la nena al hueco negro bajo la cama.
import { THREE, V, mesh, grupo, tubo, torno, esfera, esculpir, suave2, suave, lerp } from '../lib/base.js';
import { tela, arcilla, textura, negro } from '../lib/materiales.js';
import { cuarto } from '../lib/set_cuarto.js';
import { cabezaNena, mano } from '../lib/personajes.js';

export default function () {
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 60);
  let cab, cn;
  const set = cuarto(sc, { ocupante: ({ taparHasta, borde }) => {
    // nena
    const nena = grupo([0, 0, -2.2], sc), camison = tela('#c3a9b4', { patron: 'flores', p2: '#8d4a68', rep: 2 });
    mesh(esculpir(torno([[0.62, 2.2], [0.5, 2.6], [0.52, 2.95], [0.42, 3.15], [0.16, 3.26], [0.02, 3.28]], 48), p => { p.z *= 0.65; }), camison, null, nena);
    cn = cabezaNena(); cab = grupo([0, 3.74, 0.05], nena); cn.g.scale.setScalar(0.66); cab.add(cn.g);
    taparHasta();
    const piel = arcilla('#edbb9c');
    for (const s of [-1, 1]) { const m = mano(piel, { tam: 0.82 }); m.g.position.set(s * 0.5, borde(0.5) + 0.075, -1.55); m.g.rotation.set(0.15, -s * 0.12, 0); sc.add(m.g); for (let i = 0; i < 4; i++) m.curvar(i, [0.35, 0.95, 0.9]); m.curvar(4, 0.2);
      mesh(tubo([V(s * 0.5, borde(0.5) + 0.05, -1.56), V(s * 0.72, 3.0, -1.9), V(s * 0.56, 2.85, -2.2)], t => 0.085 + 0.07 * t, 20, 14), camison, null, sc); }
  } });
  // criatura
  const monstruo = grupo(null, sc);
  const ojoM = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.2, 3.6), fog: false });
  const ojos = [-1, 1].map(s => { const g = grupo([0.42 + s * 0.2, 0.98 + s * 0.015, -0.75], monstruo, [0, 0, s * 0.12]); mesh(esfera(0.07, 24, 16), ojoM, null, g, { s: [1.35, 0.85, 0.5], cast: false }); mesh(esfera(0.022, 10, 8), negro, [0, 0, 0.036], g, { s: [0.7, 1.7, 0.4], cast: false }); return g; });
  const palida = arcilla(0xffffff, { rough: 0.6, bump: 4, sheen: 0 });
  palida.map = textura(256, 256, (c) => { c.fillStyle = '#8b948e'; c.fillRect(0, 0, 256, 256); let s = 3; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 500; i++) { c.fillStyle = ['rgba(60,50,80,.22)', 'rgba(150,100,100,.18)', 'rgba(200,210,190,.2)', 'rgba(30,40,35,.2)'][i % 4]; c.beginPath(); c.arc(R() * 256, R() * 256, 1 + R() * 9, 0, 7); c.fill(); } c.strokeStyle = 'rgba(60,70,110,.35)'; for (let i = 0; i < 30; i++) { c.beginPath(); let x = R() * 256, y = R() * 256; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += R() * 30 - 15; y += R() * 22; c.lineTo(x, y); } c.stroke(); } });
  const mh = grupo(null, monstruo);
  const mm = mano(palida, { tam: 1.75, largo: 1.65, garra: true }); mm.g.rotation.y = -0.12; mh.add(mm.g);
  mesh(tubo([V(0, 0, 0), V(0.07, 0, -0.7), V(0.0, -0.08, -1.7), V(-0.2, -0.1, -3.2)], t => 0.14 + 0.08 * t + 0.035 * Math.exp(-((t - 0.45) ** 2) / 0.006), 40, 16, 0.8), palida, null, mh);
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
    set.estado(t, { abajo: suave(0.35, 0.7, u), rasante: suave(0.5, 0.75, u) });
    return { foco: cam.position.distanceTo(k < 0.5 ? V(0, 3.6, -1.6) : V(0, 0.7, 0.2)), apert: 4.5, expo: 1.3, bloom: 0.13 };
  } };
}
