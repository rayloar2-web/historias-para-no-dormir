// DEMO de lib/movimiento.js: la misma situación con el código viejo (_antes) y con el nuevo (_despues)
// render: node render.cjs ep demo_mov --procesos 4 && python3 montar_demo.py
import { THREE, V, grupo, clamp, lerp, suave } from '../lib/base.js';
import { living } from '../lib/set_living.js';
import { pasillo } from '../lib/set_pasillo.js';
import { pulga } from '../lib/reparto.js';
import { mama } from '../lib/familia.js';
import { ant } from '../lib/episodio.js';
import { pista, resorte, sigue, articular, caminar, vivo, gestoCara, mirarA } from '../lib/movimiento.js';

export default async function () {
  const sc = new THREE.Scene(), scP = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 80);
  const set = living(sc); set.perchero.visible = false;
  const pas = pasillo(scP);
  const puA = pulga(), puD = articular(pulga()), maA = mama(), maD = mama();
  // piernas como en 122: un solo grupo que gira entero
  const piernas = grupo([0, 0.82, 0]);
  { const h = puA.g.children.filter(c => c !== puA.torso); h.forEach(c => { c.position.y -= 0.82; piernas.add(c); }); puA.g.add(piernas); }
  const todos = [puA, puD, maA, maD];
  const base = () => todos.forEach(p => {
    p.g.visible = false; p.g.position.set(0, 0, 0); p.g.rotation.set(0, 0, 0);
    p.torso.rotation.set(0, 0, 0); p.torso.scale.setScalar(1); p.cab.rotation.set(0, 0, 0); p.cab.scale.setScalar(1);
    if (p.sinTaza) p.sinTaza(); else p.reposo(); piernas.rotation.x = 0;
  });
  const D = 2.8, DESDE = [0.75, 0, -5.0], HASTA = [-0.15, 0, 0.1], FRENO = 2.0;
  const brazosRecta = (p, s0, s1) => p.brazos.forEach((b, i) => { const s = i ? 1 : -1, a = i ? s1 : s0; b.poner([s * lerp(0.38, 0.64, a), lerp(-0.02, 0.5, a), lerp(0.05, 0.46, a)], { curva: lerp(0.45, 0.1, a), codo: [s * lerp(0.1, 0.2, a), lerp(-0.02, -0.26, a), lerp(-0.08, -0.04, a)] }); });
  const cams = {
    corre: { p: [1.9, 2.5, 6.6], l: [0, 1.25, -1.2], f: 42 },
    mira: { p: [0, 3.0, 8.2], l: [0, 2.7, 0], f: 33 },
    gesto: { p: [0, 2.3, 7.0], l: [0, 1.75, 1.2], f: 34 },
  };
  const luz = {
    corre: { sub: 0.8, on: 1, expo: 1.3, luzCara: { p: [0.5, 4, 6], a: [0, 1.6, 0], i: 24 } },
    mira: { sub: 0.8, expo: 0.95, luzCara: { p: [-1.5, 4.5, 6], a: [0, 3, 0], i: 24 } },
    gesto: { sub: 0.8, expo: 0.95, luzCara: { p: [-1.5, 3.5, 6], a: [0, 2, 1.2], i: 20 } },
  };
  const pose = {
    corre_antes: t => {
      const p = puA, e = suave(0.15, FRENO, t), para = suave(FRENO - 0.2, FRENO, t), paso = Math.sin(t * 12) * (1 - para);
      p.g.visible = true; p.g.position.set(lerp(DESDE[0], HASTA[0], e), 0.09 * Math.abs(paso), lerp(DESDE[2], HASTA[2], e)); p.g.rotation.y = Math.atan2(HASTA[0] - DESDE[0], HASTA[2] - DESDE[2]);
      p.torso.rotation.x = 0.22 * (1 - para) - 0.16 * ant(FRENO - 0.1, FRENO + 0.35, t); p.cab.rotation.x = -0.15 * (1 - para);
      p.cara(t > FRENO ? 'asustada' : 'sorpresa'); piernas.rotation.x = 0.35 * paso;
      if (t < FRENO) p.brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner([s * 0.48, 0.3 + 0.2 * paso * s, 0.28 - 0.2 * paso * s], { curva: 0.5, codo: [s * 0.15, -0.1, -0.1] }); });
    },
    corre_despues: t => {
      const p = puD; p.g.visible = true;
      gestoCara(p, t, [[0, 'sorpresa'], [FRENO + 0.1, 'asustada']]);
      caminar(p, t, { desde: DESDE, hasta: HASTA, t0: 0.15, t1: FRENO });
      vivo(p, t, { semilla: 3, cuanto: suave(FRENO, FRENO + 0.4, t) });
    },
    mira_antes: t => {
      const p = maA, g = suave(1.0, 1.35, t); p.g.visible = true;
      p.cara(t > 1.75 ? 'sonrisa' : 'neutra', [-0.3 * g, 0]); p.cab.rotation.y = -0.7 * g;
    },
    mira_despues: t => {
      const p = maD; p.g.visible = true;
      gestoCara(p, t, [[0, 'neutra'], [1.85, 'sonrisa']]);
      vivo(p, t, { semilla: 5 });
      mirarA(p, [-4.5, 2.9, 3.2], pista(t, [[0.8, 0], [1.9, 1]]));
      p.torso.rotation.y += -0.13 * resorte(t, 1.25, { rebote: 0.08, dur: 0.9 });
    },
    gesto_antes: t => {
      const p = puA, e = suave(1.1, 1.35, t); p.g.visible = true; p.g.position.z = 1.4;
      p.cara(t > 1.1 ? 'sorpresa' : 'neutra'); p.torso.rotation.x = -0.12 * e; p.cab.rotation.x = -0.1 * e; brazosRecta(p, e, e);
    },
    gesto_despues: t => {
      const p = puD; p.g.visible = true; p.g.position.z = 1.4;
      gestoCara(p, t, [[0, 'neutra'], [1.1, 'sorpresa']]);
      const r = tt => resorte(tt, 1.14, { rebote: 0.25, dur: 0.55 }), junta = pista(t, [[0.8, 0], [1.08, 1], [1.28, 0]]);  // anticipación
      p.torso.rotation.x = 0.09 * junta - 0.13 * r(t); p.g.position.y = 0.05 * sigue(tt => Math.sin(Math.PI * clamp((tt - 1.14) / 0.3)), t, 0.02, 0.08);
      p.cab.rotation.x = 0.08 * junta - 0.12 * r(t - 0.08); p.cab.rotation.z = 0.05 * r(t - 0.14);
      brazosRecta(p, resorte(t, 1.17, { rebote: 0.18, dur: 0.75 }), resorte(t, 1.25, { rebote: 0.18, dur: 0.75 }));
      vivo(p, t, { semilla: 9 });
    },
  };
  const ids = ['corre_antes', 'corre_despues', 'mira_antes', 'mira_despues', 'gesto_antes', 'gesto_despues'];
  const tomas = ids.map((id, i) => ({ id, t0: i * D, t1: (i + 1) * D, foto: 0.6 }));
  const api = { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], t = tg - q.t0, sit = q.id.split('_')[0], c = cams[sit], o = luz[sit];
    api.scene = sit === 'corre' ? scP : sc;
    cam.position.set(...c.p); const l = V(...c.l); cam.fov = c.f; cam.lookAt(l);
    for (const p of todos) api.scene.add(p.g);
    base(); pose[q.id](t);
    set.estado(1000 + t, { fiesta: 0.6 }); pas.estado(1000 + t, o);
    return { ...o, id: q.id, foco: cam.position.distanceTo(l), apert: 1.8, bloom: 0.12 };
  } };
  return api;
}
