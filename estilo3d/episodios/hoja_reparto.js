// hoja de giro: frente, 3/4, cuerpo entero y caras
import { THREE, V, mesh } from '../lib/base.js';
import { pulga, noel1, noel2 } from '../lib/reparto.js';
export default function () {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x34303a);
  const cam = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 100);
  sc.add(new THREE.HemisphereLight(0xbfd0ff, 0x402818, 1.3));
  const l = new THREE.DirectionalLight(0xffdcc0, 2.2); l.position.set(3, 6, 8); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -6, right: 6, top: 8, bottom: -2 }); l.shadow.normalBias = 0.03; sc.add(l);
  const r = new THREE.DirectionalLight(0x80a0ff, 1.5); r.position.set(-5, 4, -5); sc.add(r);
  const P = [pulga(), noel1(), noel2()]; P.forEach(p => sc.add(p.g));
  return { scene: sc, camera: cam, poner(i, yaw, zoom, cara, extra) {
    P.forEach((p, k) => p.g.visible = k === i); const p = P[i]; p.g.rotation.y = yaw; const H = [2.3, 4.2, 5.2][i];
    if (cara) p.cara(cara); if (i === 1) { p.correr(extra === 'falsa' ? 1 : 0); p.sacarBarba(!extra); p.sinGorro(extra === 'foto'); }
    if (zoom) { const hy = [2.2, 3.4, 4.6][i]; cam.position.set(0, hy, [4.2, 5.4, 6.8][i]); cam.lookAt(0, hy - 0.1, 0); } else { cam.position.set(0, H * 0.6, H * 3.1); cam.lookAt(0, H * 0.47, 0); }
    return { foco: cam.position.distanceTo(V(0, cam.position.y, 0.5)), apert: 1, expo: 1.1 };
  } };
}
