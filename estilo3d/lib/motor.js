// motor: crea el renderer, carga la escena y dibuja el instante t (determinista)
import { THREE } from './base.js';
import { crearPost } from './post.js';
import { instalarRealce, realzar, informe } from './realce.js';
if (!new URLSearchParams(location.search).has('sinRealce') && !window.SIN_REALCE) instalarRealce();
window.tecnicas = () => informe();
const W = 720, H = 1280;
const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; document.body.append(r.domElement);
const post = crearPost(r, W, H);
let E, dur;
window.preparar = async (n, d, marcas) => { dur = d; E = (await import(`../escenas/e${n}.js`)).default(marcas || {}); };
window.cuadro = (t, i) => {
  const o = E.update(t, dur);
  E.camera.updateProjectionMatrix(); E.scene.updateMatrixWorld();
  post(E.scene, E.camera, { ...o, cuadro: i });
  return r.domElement.toDataURL('image/jpeg', 0.95);
};
window.listo = true;
window.reparto = async (lista) => { const E2 = (await import('../episodios/hoja_reparto.js')).default(); return lista.map((a, i) => { const o = E2.poner(...a); E2.camera.updateProjectionMatrix(); E2.scene.updateMatrixWorld(); post(E2.scene, E2.camera, { ...o, cuadro: i }); return r.domElement.toDataURL('image/jpeg', 0.92); }); };

// ---------- episodios por tomas ----------
let EP;
window.prepararEp = async (n) => { const T = await (await fetch(`/build/${n}/tiempos.json`)).json(); EP = await (await import(`../episodios/${n}.js`)).default(T); return EP.tomas.map(q => ({ id: q.id, t0: q.t0, t1: q.t1, foto: q.foto ?? 0.6 })); };
// solo la pose (sin dibujar): posiciones en mundo de cada personaje visible y de la cámara, cuadro por cuadro
const nombres = new Map(), red = v => [+v.x.toFixed(4), +v.y.toFixed(4), +v.z.toFixed(4)];
const nombrar = o => { if (!nombres.has(o)) { const n = [...nombres.values()].filter(x => x.replace(/\d*$/, '') === o.pj.nombre.replace(/\d*$/, '')).length; nombres.set(o, o.pj.nombre + (n ? '_' + (n + 1) : '')); } return nombres.get(o); };
window.medirEp = (lista) => lista.map(({ i, t }) => {
  EP.cuadro(i, t); const sc = EP.scene; sc.updateMatrixWorld(true); EP.camera.updateMatrixWorld();
  const pjs = {}, P = (o, v = [0, 0, 0]) => red(new THREE.Vector3(...v).applyMatrix4(o.matrixWorld));
  const ver = (o) => { if (!o.visible) return; if (o.pj) { const j = o.pj, d = {};
      d.cab = P(j.cab, j.nombre === 'coco' ? [0, 0.15, 0.4] : [0, 0.5, 0.45]); d.torso = P(j.torso, [0, 0.5, 0]);
      (j.brazos || []).forEach((b, k) => { if (b.mano.g.visible) d['mano_' + (k ? 'd' : 'i')] = P(b.mano.g, [0, 0, 0.15]); });
      (j.pies || []).forEach((p, k) => { d['pie_' + (k ? 'd' : 'i')] = P(p); });
      d.esc = +o.scale.y.toFixed(3);
      pjs[nombrar(o)] = d; }
    o.children.forEach(ver); };
  ver(sc); return { t, id: EP.tomas[i].id, cam: red(EP.camera.position), dir: red(EP.camera.getWorldDirection(new THREE.Vector3())), pj: pjs };
});
const lz = document.createElement('canvas'); lz.width = W; lz.height = H; const g2 = lz.getContext('2d');
const pasar = (o, g) => { if (!window.SIN_REALCE) realzar(EP.scene); EP.camera.updateProjectionMatrix(); EP.scene.updateMatrixWorld(true); EP.camera.updateMatrixWorld(); post(EP.scene, EP.camera, { ...o, cuadro: g }); };
window.cuadroEp = (i, t, g) => {
  const o = EP.cuadro(i, t); pasar(o, g);
  const ov = (o.ov || []).map(a => { if (!a.at) return a; const p = a.at.clone().project(EP.camera); return { ...a, at: [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920] }; });
  let url;
  // pantalla partida: o.mitadB = nombre en EP.mitades ({nombre: {pose}}, el episodio las devuelve y cuadro(i,tg,q) acepta esa q); arriba va la franja central (alto 1/2, `corte` .25) de esta toma y abajo la de la otra
  if (o.mitadB) {
    const c0 = o.corte ?? 0.25; g2.drawImage(r.domElement, 0, c0 * H, W, H / 2, 0, 0, W, H / 2);
    const o2 = EP.cuadro(i, t, EP.mitades[o.mitadB]); pasar(o2, g);
    g2.drawImage(r.domElement, 0, (o2.corte ?? 0.25) * H, W, H / 2, 0, H / 2, W, H / 2); url = lz.toDataURL('image/jpeg', 0.95);
  } else url = r.domElement.toDataURL('image/jpeg', 0.95);
  return [url, { id: o.id, ov, sub: o.sub ?? 0.70, subHasta: o.subHasta == null ? null : EP.tomas[i].t0 + o.subHasta }];
};
