// PLANTILLA: copiar a episodios/N.js (N = número). Probar: mkdir -p build/_plantilla; cp build/121/tiempos.json build/_plantilla/
//   node render.cjs ep _plantilla --uno --procesos 2 && python3 montar_ep.py _plantilla --hoja
import { THREE, clamp, lerp } from '../lib/base.js';
import { living } from '../lib/set_living.js';   // o cuarto (set_cuarto.js) / pasillo (set_pasillo.js): usar expo ≈1.3
import { pulga, noel1, noel2 } from '../lib/reparto.js';
import { ant, mundo, cortes, camara, avance, parpadeo } from '../lib/episodio.js';

export default async function (T) {             // T = build/N/tiempos.json
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 80);
  const set = living(sc), pu = pulga(), n1 = noel1(), n2 = noel2();   // crear TODO acá, nunca dentro de pose
  n1.g.scale.setScalar(0.9); n2.g.scale.setScalar(0.92); sc.add(pu.g, n1.g, n2.g);

  // estado base: se ejecuta en cada cuadro; todo lo que una toma cambie hay que restablecerlo acá
  const base = (t) => {
    pu.g.visible = n1.g.visible = n2.g.visible = true;
    pu.g.position.set(0, 0, 2); pu.g.rotation.set(0, Math.PI, 0); pu.cab.rotation.set(0, 0, 0); pu.cara('neutra'); pu.reposo();
    for (const [n, x, y0] of [[n1, -1.55, 0.9], [n2, 1.65, 1.15]]) {
      n.g.position.set(x, 0, -0.4); n.g.rotation.set(0, x < 0 ? 0.16 : -0.16, 0); n.cab.rotation.set(0, 0, 0);
      n.torso.position.y = y0 + Math.sin(t * 1.9 + x) * 0.012; n.reposo(); n.ojos.forEach(o => o.mirar(0, 0));
    }
    n1.ojos.forEach(o => o.abrir(0.92)); n2.sonreir(0);
  };

  const tomas = [
    // en: [línea, palabra] donde empieza; cam: [desde, hasta]; foto: punto 0..1 para --uno
    { id: 'a0', en: [0, 0], cam: [{ p: [0, 2.25, 14.6], l: [0, 2.95, 0], f: 38 }, { p: [0, 2.35, 13.7], l: [0, 3.0, 0], f: 38 }],
      pose: ({ t }) => {
        const e = ant(0.3, 1.0, t); n1.cab.rotation.x = n2.cab.rotation.x = 0.3 * e;
        return { ov: [{ tipo: 'num', txt: '1', at: mundo(n1.cab, [-0.95, 0.55, 0.3]) }, ...(t < 2.3 ? [{ tipo: 'gancho' }] : [])] };
      } },
    { id: 'a1', en: [1, 0], cam: [{ p: [0, 2.35, 6.6], l: [0, 2.1, 2], f: 33 }, { p: [0, 2.3, 6.1], l: [0, 2.12, 2], f: 33 }], foto: 0.7,
      pose: ({ k }) => {
        pu.g.rotation.y = 0; pu.cara('curiosa', [lerp(-0.5, 0.5, k), 0.1]); pu.cab.rotation.set(-0.08, lerp(-0.2, 0.2, k), 0);
        return { ov: [], sub: 0.74, luzCara: { p: [-2, 3.5, 6], a: [0, 2.2, 2], i: 22 } };
      } },
  ];
  const W = cortes(T, tomas);
  const parpadear = parpadeo(T, tomas, [[pu, 2.9, 0.7], [n1, 3.4, 2.1, 0.17], [n2, 4.1, 1.3, 0.14]]);

  return { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    const l = camara(cam, q.cam, avance(k));
    base(tg); sc.updateMatrixWorld(true);
    const o = q.pose({ t, k, d, T: (li, w, fin) => W(li, w, fin) - q.t0 });
    parpadear(tg);
    set.estado(tg, o);
    return { ...o, id: q.id, foco: cam.position.distanceTo(l), apert: o.apert ?? 2.5, expo: o.expo ?? 0.82, bloom: 0.12 };
  } };
}
