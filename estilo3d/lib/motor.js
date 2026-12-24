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
