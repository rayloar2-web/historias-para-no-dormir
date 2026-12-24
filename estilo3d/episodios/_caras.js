// lámina de expresiones (lib/caras.js):  node render.cjs ep _caras --uno --procesos 4 && python3 caras_lamina.py
import { THREE, V } from '../lib/base.js';
import { pulga } from '../lib/reparto.js';
import { mama } from '../lib/familia.js';
import { rostro } from '../lib/caras.js';
import { foco, punto } from '../lib/luces.js';

export default async function () {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 80); sc.background = new THREE.Color(0x2a2030);
  sc.add(new THREE.HemisphereLight(0xb0b8e0, 0x3a2414, 1.4));
  foco(sc, 0xffe0c0, 60, [-3, 6, 7], [0, 2.5, 0], { ang: 0.6, pen: 1, dist: 24, sombra: 1024 }); punto(sc, 0xa0b8ff, 10, [3, 3, 2], 9);
  const pu = pulga(), ma = mama(); sc.add(pu.g, ma.g); ma.sinTaza(); rostro(pu); rostro(ma);
  const L = [];
  for (const [pj, lista, y, d] of [[pu, Object.keys(pu.rostro.exp), 2.2, 6.0], [ma, ['neutra', 'sonrisa', 'confundida', 'tierna', 'fija', 'terror'], 3.2, 6.6]]) {
    for (const n of lista) L.push({ pj, n, y, d, giro: 0 });
    for (const n of pj === pu ? ['miedo', 'sorpresa', 'esfuerzo', 'puchero'] : ['fija', 'sonrisa']) L.push({ pj, n, y, d, giro: -0.75 });
  }
  const tomas = L.map((q, i) => ({ id: `${q.pj.nombre}_${q.n}${q.giro ? '_lado' : ''}`, t0: i, t1: i + 1, foto: 0.5 }));
  return { scene: sc, camera: cam, tomas, cuadro(i) {
    const q = L[i]; pu.g.visible = q.pj === pu; ma.g.visible = q.pj === ma;
    q.pj.g.rotation.y = q.giro; q.pj.cara('neutra'); q.pj.rostro(q.n);
    const x = q.giro ? -0.45 : 0; cam.position.set(x, q.y + 0.25, q.d); cam.lookAt(x, q.y + 0.15, 0);
    return { id: tomas[i].id, foco: q.d - 0.5, apert: 1, expo: 1.0, bloom: 0.08, frontal: 0.4 };
  } };
}
