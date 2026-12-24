// motor: crea el renderer, carga la escena y dibuja el instante t (determinista)
import { THREE } from './base.js';
import { crearPost } from './post.js';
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
window.cuadroEp = (i, t, g) => {
  const o = EP.cuadro(i, t); EP.camera.updateProjectionMatrix(); EP.scene.updateMatrixWorld(true); EP.camera.updateMatrixWorld();
  post(EP.scene, EP.camera, { ...o, cuadro: g });
  const ov = (o.ov || []).map(a => { if (!a.at) return a; const p = a.at.clone().project(EP.camera); return { ...a, at: [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920] }; });
  return [r.domElement.toDataURL('image/jpeg', 0.95), { id: o.id, ov, sub: o.sub ?? 0.70, subHasta: o.subHasta == null ? null : EP.tomas[i].t0 + o.subHasta }];
};
