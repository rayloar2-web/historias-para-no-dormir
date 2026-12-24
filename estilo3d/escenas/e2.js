// Escena 2: pasillo. Cada apagón, la figura está más cerca (nunca se la ve moverse).
import { THREE, V, suave2, suave, lerp } from '../lib/base.js';
import { foco, punto, haz } from '../lib/luces.js';
import { pasillo, apagones, figuraEnFase } from '../lib/set_pasillo.js';
import { nene, figura } from '../lib/personajes.js';

export default function () {
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(48, 9 / 16, 0.1, 80);
  const set = pasillo(sc);
  // nene con linterna
  const n = nene(); n.g.position.set(-0.52, 0, 1.6); n.g.rotation.y = Math.PI - 0.95; sc.add(n.g);
  const fig = figura(); sc.add(fig.g);
  const cara = foco(sc, 0x9ab8ff, 7, [2.2, 4.2, 3.2], [-0.7, 2.6, 1.7], { ang: 0.42, pen: 1, dist: 8 });
  const lint = foco(sc, 0xffe2b0, 60, [0, 2, 0], [0.2, 2, -12], { ang: 0.33, pen: 0.55, dist: 30, decay: 1.3, sombra: 1024 });
  const lintP = punto(sc, 0xffca88, 2.5, [0, 2, 0], 4);
  const hl = haz(sc, [0, 0, 0], [0, 0, -12], 0.14, 1.25, 0xffe0b0, 0.001);
  hl.material.uniforms.ex.value = 0.9;
  const caraFig = foco(sc, 0x7f9cd8, 0, [-1.9, 2.5, 3.0], [0.4, 4.3, 0], { ang: 0.4, pen: 1, dist: 9 });
  const lado = foco(sc, 0x5a7cd0, 0, [-2.3, 5.5, -3.0], [0.5, 3.0, -0.3], { ang: 0.6, pen: 1, dist: 9 });
  const punta = V(), meta = V();
  const APAG = [0.23, 0.46, 0.69], LARGO = 0.24;
  return { scene: sc, camera: cam, update(t, d) {
    const u = t / d, { on, fase } = apagones(t, APAG.map(a => a * d), LARGO);
    // figura quieta por fase
    const pos = figuraEnFase(fig, fase), fin = fase === 3;
    // nene: respira, levanta apenas la cabeza al final
    n.torso.position.y = 1.0 + Math.sin(t * 2.6) * 0.006; n.cab.rotation.set(-0.05 - 0.1 * (fin ? suave2(0.69, 0.8, u) : 0), -0.55 + 0.04 * Math.sin(t * 0.8), 0.03);
    n.ojos.forEach(o => { o.abrir(0.95); o.mirar(-0.6, -0.04); });
    meta.set(fin ? 0.5 : pos[0] * 0.6, fin ? lerp(1.2, 3.6, suave2(0.71, 0.86, u)) : 0.3, fin ? -0.6 : -6.5);
    sc.updateMatrixWorld(); n.linterna.lookAt(meta); n.linterna.updateMatrixWorld(); n.linterna.getWorldPosition(punta);
    punta.add(meta.clone().sub(punta).normalize().multiplyScalar(0.34));
    lint.position.copy(punta); lint.target.position.copy(meta); lintP.position.copy(punta).add(V(0.1, 0, -0.5));
    const dir = meta.clone().sub(punta).normalize(); hl.position.copy(punta); hl.quaternion.setFromUnitVectors(V(0, -1, 0), dir); 
    lint.intensity = (fin ? 16 : 85) * on; lintP.intensity = 0.5 * on; hl.material.uniforms.op.value = (fin ? 0.025 : 0.5) * on; hl.scale.y = Math.max(0.1, (punta.z - pos[1] - (fin ? 2.6 : 0.6)) / 12); hl.material.uniforms.t.value = t;
    cara.intensity = on ? 7 : 0; caraFig.intensity = fin && on ? 8 : 0; lado.intensity = fin && on ? 14 : 0;
    const k = suave(0, 1, u);
    cam.position.set(0.55 - 0.15 * k, 3.62, 6.1 - 0.75 * k); const sube = fin ? suave2(0.69, 0.88, u) : 0; cam.lookAt(0.02, 2.6 + 0.85 * sube, -5); cam.fov = 48;
    set.estado(t, { on, primera: fin ? 0.55 : 1, ventana: fin ? 0.1 : 1.5 });
    return { foco: fin ? 5.0 : lerp(5, 9, 0.3), apert: fin ? 3.2 : 2.2, expo: 1.3, bloom: 0.15 };
  } };
}
