// DEMO 2 de lib/movimiento.js: Papá Noel camina y frena, Coco trota, mamá camina con falda, Pulga señala y retrocede
// render: node render.cjs ep demo_mov2 --procesos 3 && python3 montar_demo.py --mov2
import { THREE, V, suave } from '../lib/base.js';
import { living } from '../lib/set_living.js';
import { pasillo } from '../lib/set_pasillo.js';
import { pulga, noel2 } from '../lib/reparto.js';
import { mama, coco } from '../lib/familia.js';
import { pista, caminar, trotar, vivo, gestoCara, mirarA, senalar, retroceder } from '../lib/movimiento.js';
import { rostro, caraEn } from '../lib/caras.js';

export default async function () {
  const sc = new THREE.Scene(), scP = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 80);
  const set = living(sc); set.perchero.visible = false;
  const pas = pasillo(scP);
  const no = noel2(), co = coco(), ma = mama(), pu = pulga();
  ma.codo = pu.codo = no.codo = true;
  [ma, pu].forEach(rostro);
  const todos = [no, co, ma, pu];
  const base = () => todos.forEach(p => {
    p.g.visible = false; p.g.position.set(0, 0, 0); p.g.rotation.set(0, 0, 0);
    if (p.sinTaza) p.sinTaza(); else p.reposo();
    p.cara?.();
  });
  const D = 2, sit = {
    noel: { sc: scP, p: [2.3, 3.2, 8.4], l: [-0.3, 2.0, -2.6], f: 37, o: { sub: 0.8, on: 1, expo: 1.75, luzCara: { p: [1.8, 4.6, 3.5], a: [0, 2.6, -2], i: 34 } }, pose: t => {
      no.g.visible = true;
      gestoCara(no, t, [[0, 'neutra'], [1.55, 'sonrisa']]);
      caminar(no, t, { desde: [-1.3, 0, -5.6], hasta: [0.3, 0, -1.8], t0: 0.08, t1: 1.45 });
      vivo(no, t, { semilla: 2, cuanto: suave(1.45, 1.9, t) });
    } },
    coco: { sc, p: [1.2, 2.5, 7.6], l: [0, 0.65, 0.2], f: 36, o: { sub: 0.8, expo: 1.05, luzCara: { p: [-1, 3.5, 5], a: [0, 0.8, 1], i: 20 } }, pose: t => {
      co.g.visible = true;
      gestoCara(co, t, [[0, 'neutra'], [1.35, 'contento']]);
      trotar(co, t, { desde: [-1.3, 0, -1.6], hasta: [0.2, 0, 1.2], t0: 0.05, t1: 1.4 });
      vivo(co, t, { semilla: 4, cuanto: suave(1.4, 1.85, t) });
    } },
    mama: { sc, p: [0.6, 2.8, 8.6], l: [-0.1, 1.6, -0.4], f: 36, o: { sub: 0.8, expo: 1.0, luzCara: { p: [-1.5, 4, 6], a: [0, 2, 0], i: 24 } }, pose: t => {
      ma.g.visible = true;
      caraEn(ma, t, [[0, 'neutra'], [1.6, 'sonrisa']]);
      caminar(ma, t, { desde: [-0.9, 0, -1.3], hasta: [0.35, 0, 0.6], t0: 0.05, t1: 1.45 });
      vivo(ma, t, { semilla: 5, cuanto: suave(1.45, 1.9, t) });
    } },
    pulga: { sc, p: [0.3, 2.2, 7.0], l: [0.15, 1.4, 0.8], f: 36, o: { sub: 0.8, expo: 0.95, luzCara: { p: [-1.5, 3.5, 6], a: [0, 1.8, 1], i: 20 } }, pose: t => {
      pu.g.visible = true; pu.g.position.set(-0.2, 0, 1.3); pu.g.rotation.y = 0.25;
      // señala preocupada con la boca cerrada; susto < 0,5 s y miedo de labios apretados
      caraEn(pu, t, [[0, 'neutra'], [0.2, 'preocupada'], [1.12, 'sorpresa', { dur: 0.16 }], [1.42, 'miedo', { dur: 0.16 }]]);
      vivo(pu, t, { semilla: 9, cuanto: 0.7 });
      senalar(pu, t, [1.8, 1.9, 3.4], 0.15, { hasta: 1.1 });
      retroceder(pu, t, 1.1);
    } },
  };
  const ids = Object.keys(sit), tomas = ids.map((id, i) => ({ id, t0: i * D, t1: (i + 1) * D, foto: 0.6 }));
  const api = { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], t = tg - q.t0, c = sit[q.id];
    api.scene = c.sc;
    cam.position.set(...c.p); const l = V(...c.l); cam.fov = c.f; cam.lookAt(l);
    for (const p of todos) c.sc.add(p.g);
    base(); c.pose(t);
    set.estado(1000 + t, { fiesta: 0.6 }); pas.estado(1000 + t, c.o);
    return { ...c.o, id: q.id, foco: cam.position.distanceTo(l), apert: 1.8, bloom: 0.12 };
  } };
  return api;
}
