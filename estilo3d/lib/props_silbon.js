// props del 124: huesos tipo hueso de perro (limpios, sin gore), fila con hueco, cartelitos y sombras chinas
import { THREE, mesh, grupo, tubo, esfera, clamp, lerp, suave, azar } from './base.js';
import { arcilla, textura } from './materiales.js';

let _mh;
export const matHueso = () => { if (!_mh) { _mh = arcilla('#e8dfc6', { rough: 0.55, bump: 0.5 }); _mh.emissive = new THREE.Color(0x2e2b22); } return _mh; };

// largo sobre x, centrado; las dos bolitas de cada punta se abren en z (acostado se lee desde arriba)
export function hueso({ largo = 0.62, r = 0.085, mat = matHueso() } = {}) {
  const g = new THREE.Group(), m = largo / 2 - r * 0.8;
  mesh(tubo([[-m, 0, 0], [0, 0, 0], [m, 0, 0]], t => r * (0.66 + 0.2 * (2 * t - 1) ** 4), 16, 14), mat, null, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(esfera(r, 20, 14), mat, [sx * m, 0, sz * r * 0.68], g);
  g.userData = { largo, r };
  return g;
}

// fila: n huesos cada `paso` en x, con UN lugar vacío (índice `hueco`). Huesos a lo largo de z, origen en el piso, centro de la fila
export function filaHuesos({ n = 9, paso = 0.36, hueco = 6, largo = 0.62, ancho = 1 } = {}) {
  const g = new THREE.Group(), R = azar(204), huesos = [], lugares = n + ancho, x = i => (i - (lugares - 1) / 2) * paso;
  for (let i = 0; i < lugares; i++) {
    if (i >= hueco && i < hueco + ancho) continue;
    const h = hueso({ largo }); h.position.set(x(i), 0.085, (R() - 0.5) * 0.05); h.rotation.y = Math.PI / 2 + (R() - 0.5) * 0.12; g.add(h); huesos.push(h);
  }
  // k 0..n: cuántos huesos hay puestos (el que entra baja apenas)
  const poner = (k = n) => huesos.forEach((h, i) => { const a = clamp(k - i); h.visible = a > 0.001; h.position.y = 0.085 + 0.25 * (1 - suave(0, 1, a)); });
  return { g, huesos, poner, hueco: new THREE.Vector3(x(hueco + (ancho - 1) / 2), 0.085, 0), x };
}

// huesos que entran rodando desde -z (debajo de la puerta) y quedan quietos. rodar(k) 0..1
export function huesosRodando({ n = 4, desde = -1.1, largo = 0.62 } = {}) {
  const g = new THREE.Group(), R = azar(31), D = [];
  for (let i = 0; i < n; i++) {
    const h = hueso({ largo }), eje = grupo(null, g); eje.add(h);
    D.push({ h, eje, x: (i - (n - 1) / 2) * 0.55 + (R() - 0.5) * 0.2, z: 0.1 + R() * 0.9, ry: (R() - 0.5) * 0.9, t0: i / n * 0.6 });
  }
  const rodar = (k = 1) => D.forEach(d => {
    const u = clamp((k - d.t0) / 0.4), e = 1 - (1 - u) ** 2; d.eje.visible = u > 0;
    d.eje.position.set(d.x * (0.5 + 0.5 * e), 0.11, lerp(desde, d.z, e)); d.eje.rotation.y = d.ry * e; d.h.rotation.x = (d.z - desde) / 0.11 * e;
  });
  rodar(1);
  return { g, rodar, huesos: D.map(d => d.h) };
}

// cartelito de número (203, 204, 205): plano .34×.2 mirando +z, origen abajo al centro
export function cartelNumero(txt) {
  const g = new THREE.Group(), p = grupo(null, g);
  const t = textura(340, 200, (c, w, h) => {
    c.fillStyle = '#e9d9ab'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 34); c.fill(); c.lineWidth = 10; c.strokeStyle = '#4a2e14'; c.stroke();
    c.fillStyle = '#2a150a'; c.font = 'bold 132px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 8);
  });
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.28, roughness: 0.9, transparent: true });
  mesh(new THREE.PlaneGeometry(0.34, 0.2), m, [0, 0.1, 0], p, { cast: false });
  // k 0..1: brota con un rebotito
  const aparecer = (k = 1) => { k = clamp(k); g.visible = k > 0.001; const s = k + 0.35 * Math.sin(Math.PI * k) * k; p.scale.setScalar(s); };
  return { g, aparecer };
}

// ---------- sombras chinas: recortes planos (#1a0c08) para poner 1 cm delante de la pared, miran +z ----------
const TINTA = '#1a0c08', PX = 160;
// pieza: w×h en unidades; (ax, ay) = punto de la pieza (desde abajo-centro) que queda en el origen del grupo (pivote)
function pieza(parent, mat, w, h, dibujar, [ax, ay] = [0, 0], pos = [0, 0, 0]) {
  const t = textura(Math.round(w * PX), Math.round(h * PX), (c, W, H) => {
    c.translate(W / 2, H); c.scale(PX, -PX); c.filter = 'blur(1.6px)'; c.fillStyle = c.strokeStyle = TINTA; c.lineCap = c.lineJoin = 'round'; dibujar(c);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const piv = grupo(pos, parent), m = mat.clone(); m.map = t;
  // cada pieza un pelo más atrás que la anterior y dibujada después: donde se pisan no se oscurece dos veces
  const n = mat.userData.n = (mat.userData.n || 0) + 1;
  mesh(new THREE.PlaneGeometry(w, h), m, [-ax, h / 2 - ay, -0.0006 * n], piv, { cast: false, recv: false }).renderOrder = n;
  return piv;
}
const forma = (c, pts) => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.closePath(); c.fill(); };
const disco = (c, x, y, rx, ry = rx, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); };
const palo = (c, pts, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.stroke(); };
const huesito = (c, x, y, a, L = 0.55) => { c.save(); c.translate(x, y); c.rotate(a); palo(c, [[0, 0], [L, 0]], 0.085); for (const s of [-1, 1]) disco(c, L, s * 0.075, 0.085); c.restore(); };

const DIBUJOS = {
  // hombre mayor, de perfil hacia +x: panza, sombrero chico, bigote
  padre(c) {
    palo(c, [[-0.22, 0.05], [-0.18, 1.2]], 0.26); palo(c, [[0.2, 0.05], [0.08, 1.2]], 0.26); disco(c, -0.1, 0.08, 0.22, 0.09); disco(c, 0.34, 0.08, 0.22, 0.09);
    forma(c, [[-0.35, 1.05], [0.3, 1.05], [0.52, 1.45], [0.42, 1.9], [0.22, 2.3], [-0.25, 2.34], [-0.5, 1.95], [-0.38, 1.45]]);
    palo(c, [[0.05, 2.12], [0.34, 1.65], [0.62, 1.55]], 0.19); disco(c, 0.66, 1.55, 0.11);
    disco(c, 0.04, 2.55, 0.27, 0.3); forma(c, [[0.24, 2.66], [0.46, 2.47], [0.26, 2.42]]); forma(c, [[0.22, 2.46], [0.48, 2.34], [0.42, 2.27], [0.18, 2.35]]);
    disco(c, 0.02, 2.77, 0.46, 0.06); forma(c, [[-0.24, 2.77], [-0.2, 3.02], [0.22, 3.02], [0.28, 2.77]]);
  },
  // joven, de perfil hacia -x: flaco, jopo
  hijo(c) {
    palo(c, [[0.14, 0.05], [0.08, 1.25]], 0.17); palo(c, [[-0.24, 0.05], [-0.06, 1.25]], 0.17); disco(c, 0.04, 0.07, 0.19, 0.07); disco(c, -0.33, 0.07, 0.19, 0.07);
    forma(c, [[-0.2, 1.15], [0.24, 1.15], [0.22, 1.75], [0.25, 2.15], [-0.14, 2.18], [-0.24, 1.75]]);
    palo(c, [[0, 2.02], [-0.28, 1.6], [-0.5, 1.42]], 0.13); disco(c, -0.52, 1.4, 0.09);
    disco(c, -0.02, 2.42, 0.23, 0.26); forma(c, [[-0.2, 2.5], [-0.37, 2.34], [-0.2, 2.3]]);
    for (const [x, y] of [[-0.42, 2.78], [-0.2, 2.9], [0.05, 2.86], [0.3, 2.72]]) forma(c, [[x, y], [-0.02, 2.5], [x * 0.3 + 0.14, 2.6]]);
  },
  // saco al hombro del joven (se suma a `hijo`), con puntas de hueso asomando
  bolsa(c) {
    huesito(c, 0.42, 2.35, 1.95); huesito(c, 0.55, 2.35, 1.3); huesito(c, 0.66, 2.28, 0.55);
    disco(c, 0.62, 1.82, 0.44, 0.55, -0.25); disco(c, 0.82, 1.62, 0.3); disco(c, 0.42, 1.5, 0.24);
    forma(c, [[0.34, 2.1], [0.3, 2.45], [0.55, 2.36], [0.76, 2.46], [0.8, 2.15]]); palo(c, [[0.45, 2.25], [0.1, 2.2], [-0.12, 1.92]], 0.1);
  },
  // abuelo alto de perfil hacia +x: barba larga, sombrero (el brazo con la vara va aparte)
  abuelo(c) {
    palo(c, [[-0.3, 0.05], [-0.12, 1.6]], 0.22); palo(c, [[0.25, 0.05], [0.06, 1.6]], 0.22); disco(c, -0.2, 0.08, 0.22, 0.08); disco(c, 0.38, 0.08, 0.22, 0.08);
    forma(c, [[-0.34, 1.4], [0.3, 1.45], [0.26, 2.2], [0.3, 2.7], [-0.2, 2.82], [-0.42, 2.4], [-0.32, 1.9]]);
    palo(c, [[-0.2, 2.55], [-0.42, 2.0], [-0.3, 1.65]], 0.16);
    disco(c, 0.12, 3.0, 0.24, 0.27); forma(c, [[0.3, 3.1], [0.5, 2.94], [0.3, 2.9]]);
    forma(c, [[0.12, 2.92], [0.46, 2.85], [0.62, 2.1], [0.34, 2.45], [0.02, 2.75]]);
    disco(c, 0.1, 3.2, 0.52, 0.065); forma(c, [[-0.14, 3.2], [-0.08, 3.5], [0.28, 3.5], [0.36, 3.2]]);
  },
  vara(c) { palo(c, [[0, 0], [0.55, 0.32]], 0.19); disco(c, 0.58, 0.34, 0.11); palo(c, [[0.5, 0.05], [0.72, 1.75]], 0.075); },
  latigo(c) {
    palo(c, [[0, 0], [0.55, 0.32]], 0.19); disco(c, 0.58, 0.34, 0.11); c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.58, 0.35);
    c.bezierCurveTo(0.6, 1.5, -0.3, 1.8, -0.75, 1.25); c.bezierCurveTo(-1.0, 0.9, -0.55, 0.6, -0.65, 0.3); c.stroke();
  },
  // perro de perfil hacia +x, orejas paradas, cola arriba (la mandíbula va aparte)
  perro(c) {
    disco(c, -0.18, 0.72, 0.55, 0.3, 0.08); disco(c, 0.22, 0.82, 0.3, 0.36);
    for (const [a, b] of [[[-0.55, 0.7], [-0.78, 0.04]], [[-0.3, 0.6], [-0.3, 0.04]], [[0.2, 0.62], [0.24, 0.04]], [[0.38, 0.68], [0.62, 0.04]]]) palo(c, [a, [(a[0] + b[0]) / 2 - 0.05, 0.33], b], 0.14);
    palo(c, [[-0.66, 0.85], [-0.88, 1.15], [-0.78, 1.42]], 0.12); palo(c, [[0.3, 0.95], [0.52, 1.2]], 0.3);
    disco(c, 0.55, 1.24, 0.23); forma(c, [[0.62, 1.36], [1.06, 1.24], [1.06, 1.13], [0.66, 1.1]]); forma(c, [[0.38, 1.38], [0.36, 1.75], [0.56, 1.44]]); forma(c, [[0.56, 1.42], [0.68, 1.72], [0.74, 1.38]]);
  },
  mandibula(c) { forma(c, [[-0.06, 0.1], [0.42, 0.07], [0.4, -0.01], [-0.04, -0.07]]); },
  // la flaca que huye, encogida, de perfil hacia +x
  flaca(c) {
    palo(c, [[-0.7, 0.05], [-0.45, 0.65], [-0.08, 1.15]], 0.12); palo(c, [[0.45, 0.05], [0.42, 0.7], [-0.08, 1.15]], 0.12);
    forma(c, [[-0.4, 1.0], [0.16, 1.1], [0.42, 1.9], [0.18, 2.05], [-0.16, 1.7]]);
    palo(c, [[0.24, 1.88], [0.72, 1.65], [0.78, 2.2]], 0.085); palo(c, [[0.14, 1.9], [-0.35, 2.05], [-0.2, 2.5]], 0.085);
    disco(c, 0.46, 2.18, 0.2, 0.22); forma(c, [[0.62, 2.22], [0.76, 2.1], [0.6, 2.08]]);
    for (const [x, y] of [[-0.18, 2.42], [-0.3, 2.2], [-0.14, 2.0]]) forma(c, [[x, y], [0.4, 2.38], [0.36, 2.05]]);
  },
  aji(c) {
    palo(c, [[0, 1.75], [0.02, 0.2]], 0.035);
    for (let i = 0; i < 11; i++) { const y = 1.55 - i * 0.135, s = i % 2 ? 1 : -1; c.lineWidth = 0.02; c.save(); c.translate(0.01, y); c.scale(s, 1);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.36, 0.03, 0.34, -0.4); c.quadraticCurveTo(0.2, -0.14, 0, -0.1); c.fill(); c.restore(); }
  },
};

// sombraChina(tipo, {arma:'vara'|'latigo'}) tipo: 'padre'|'hijo'|'abuelo'|'perro'|'flaca'|'aji'
// -> {g (origen en los pies), opacidad(k 0..1), y según tipo: bolsa(v), alzar(k), ladrar(k), huir(k)}
export function sombraChina(tipo, { arma = 'vara', opacidad = 0.75 } = {}) {
  const g = new THREE.Group(), c = grupo(null, g), api = { g };
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: opacidad, alphaTest: 0.2, toneMapped: false });
  const M = (w, h, d, a, p) => pieza(c, mat, w, h, d, a, p);
  if (tipo === 'padre') M(1.6, 3.2, DIBUJOS.padre);
  else if (tipo === 'hijo') { M(1.6, 3.1, DIBUJOS.hijo); const b = M(2.4, 3.2, DIBUJOS.bolsa, [0, 0]); api.bolsa = v => { b.visible = !!v; }; }
  else if (tipo === 'abuelo') {
    M(1.6, 3.6, DIBUJOS.abuelo);
    const br = pieza(c, mat, 2.4, 2.4, k => { k.translate(0, 0.4); DIBUJOS[arma](k); }, [0, 0.4], [0, 2.55, 0]);
    api.alzar = k => { br.rotation.z = lerp(-1.25, 0.15, k); }; api.alzar(1);
  } else if (tipo === 'perro') {
    M(2.4, 1.85, DIBUJOS.perro);
    const j = pieza(c, mat, 1.2, 0.5, k => { k.translate(0, 0.25); DIBUJOS.mandibula(k); }, [0, 0.25], [0.66, 1.08, 0]);
    api.ladrar = k => { j.rotation.z = -0.55 * k; c.rotation.z = 0.06 * k; }; api.ladrar(0);
  } else if (tipo === 'flaca') {
    M(2, 2.7, DIBUJOS.flaca);
    // k 0..1: se encoge y sale corriendo hacia +x, desvaneciéndose
    api.huir = k => { c.position.set(2.2 * k * k, 0.09 * Math.abs(Math.sin(k * 14)), 0); c.scale.set(1, 1 - 0.18 * suave(0, 0.4, k), 1); c.rotation.z = -0.15 * suave(0, 0.4, k); api.opacidad(1 - suave(0.65, 1, k)); };
  } else if (tipo === 'aji') M(0.9, 1.8, DIBUJOS.aji);
  api.opacidad = k => { g.traverse(m => { if (m.isMesh) { m.material.opacity = opacidad * k; m.material.alphaTest = 0.2 * k; } }); c.visible = k > 0.01; };
  return api;
}
