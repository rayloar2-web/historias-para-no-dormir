// objetos y actores del 128 (la miel del Pombero). Todo mira a +z y es función pura de lo que se le pasa
import { THREE, V, mesh, grupo, tubo, esfera, torno, caja, esculpir, azar, clamp, lerp, suave } from './base.js';
import { arcilla, fieltro, madera, metal, textura } from './materiales.js';
import { mechones } from './personajes.js';

const pico = k => Math.sin(Math.PI * clamp(k));
const cache = () => { let p = null; return v => { const s = String(v); if (s === p) return false; p = s; return true; }; };
const rehacer = (m, geo) => { m.geometry.dispose(); m.geometry = geo; };
const vidrio = (op = 0.2, color = 0xdfeee8) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 });
const reflejo = (op = 0.35) => new THREE.MeshBasicMaterial({ color: 0xfff2d8, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
const matMiel = () => new THREE.MeshPhysicalMaterial({ color: 0xb45c02, emissive: 0x9c4200, emissiveIntensity: 0.4, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.04, userData: { relieve: 0 } });
const SIN = { cast: false, recv: false };
// franja de brillo vertical pegada a un cilindro de radio r
function franja(parent, r, y0, y1, ang, ancho, op) {
  const geo = new THREE.CylinderGeometry(r, r, y1 - y0, 6, 1, true, ang - ancho / 2, ancho);
  mesh(geo, reflejo(op), [0, (y0 + y1) / 2, 0], parent, SIN).renderOrder = 4;
}

// ---------- frasco de miel: base en y=0, alto .68 (boca .66), radio .27 ----------
export function frascoMiel() {
  const g = new THREE.Group(), R = azar(128);
  const miel = matMiel(), cima = matMiel(); cima.color.set(0xe08c0c); cima.emissiveIntensity = 0.62;
  // luz que atraviesa la miel: más clara al medio y abajo
  miel.emissiveMap = textura(256, 256, (c, W, H) => {
    c.fillStyle = '#6a6a6a'; c.fillRect(0, 0, W, H);
    for (const x of [0, W / 2, W]) { const gr = c.createRadialGradient(x, H * 0.62, 4, x, H * 0.62, 92); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(255,255,255,${0.08 + R() * 0.14})`; c.lineWidth = 2 + R() * 5; const x = R() * W, y = R() * H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + 8, x + 4 + R() * 22, y + 30); c.stroke(); }
  });
  miel.emissiveIntensity = 0.62;
  const cuerpo = grupo([0, 0.035, 0], g);
  const masa = mesh(torno([[0.01, 0], [0.19, 0], [0.228, 0.03], [0.238, 0.09], [0.238, 1]], 48), miel, null, cuerpo);
  const tope = mesh(new THREE.CircleGeometry(0.236, 48), cima, null, cuerpo, { r: [-Math.PI / 2, 0, 0], cast: false });
  const burbujas = [...Array(9)].map(() => { const a = R() * 2.4 - 1.2; return mesh(esfera(0.003 + R() * 0.006, 8, 6), reflejo(0.35), [Math.sin(a) * 0.242, 0, Math.cos(a) * 0.242], cuerpo, SIN); });
  const perfil = [[0.01, 0], [0.22, 0], [0.265, 0.035], [0.27, 0.1], [0.27, 0.48], [0.245, 0.55], [0.19, 0.6], [0.188, 0.65], [0.205, 0.665], [0.19, 0.68], [0.172, 0.66]];
  mesh(torno(perfil, 56), vidrio(0.17), null, g, { cast: false }).renderOrder = 3;
  for (const [y, r] of [[0.655, 0.2], [0.622, 0.19], [0.018, 0.25]]) mesh(new THREE.TorusGeometry(r, 0.008, 8, 56), vidrio(0.55, 0xffffff), [0, y, 0], g, { r: [Math.PI / 2, 0, 0], cast: false }).renderOrder = 4;
  franja(g, 0.273, 0.09, 0.47, -0.62, 0.14, 0.32); franja(g, 0.273, 0.13, 0.44, -0.38, 0.045, 0.28); franja(g, 0.273, 0.1, 0.46, 0.95, 0.07, 0.14);
  // hilo de yute atado al cuello
  const yute = fieltro('#b8945a');
  for (const y of [0.578, 0.6]) mesh(new THREE.TorusGeometry(y > 0.59 ? 0.197 : 0.215, 0.012, 8, 56), yute, [0, y, 0], g, { r: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) mesh(tubo([V(0.02 * s, 0.588, 0.212), V(0.07 * s, 0.56, 0.25), V(0.06 * s, 0.47 - 0.02 * s, 0.285)], 0.01, 14, 6), yute, null, g);
  mesh(esfera(0.022, 10, 8), yute, [0, 0.59, 0.215], g);
  const luz = new THREE.PointLight(0xffa524, 0, 2.2, 2); luz.position.set(0, 0.08, 0.5); g.add(luz);
  let lv = 1, br = 1;
  const poner = () => {
    const h = 0.5 * lv; cuerpo.visible = lv > 0.004;
    // con muy poca miel: charco en el fondo (una cucharada ≈ nivel .12)
    masa.scale.y = Math.max(0.012, h); tope.position.y = masa.scale.y + 0.001;
    burbujas.forEach((b, i) => { b.position.y = 0.03 + (i * 0.137 % 0.9) * h; b.visible = h > 0.08; });
    miel.emissiveIntensity = 0.62 * br; cima.emissiveIntensity = 0.62 * br; luz.intensity = 0.22 * br * Math.min(1, lv * 3);
  };
  const nivel = v => { lv = clamp(v); poner(); };
  const brillo = v => { br = Math.max(0, v); poner(); };
  nivel(1);
  return { g, nivel, brillo, luz };
}

// ---------- cuchara de metal: origen donde se agarra, pala hacia +z, cóncava hacia +y; largo .62 ----------
export function cuchara() {
  const g = new THREE.Group(), me = metal(0xcfd2d6, 0.22);
  mesh(tubo([V(0, 0.012, -0.2), V(0, 0.02, -0.08), V(0, 0.004, 0.1), V(0, -0.022, 0.24)], t => 0.028 - 0.016 * Math.sin(t * Math.PI), 24, 10, 0.55), me, null, g);
  mesh(esfera(0.03, 16, 10), me, [0, 0.012, -0.2], g, { s: [1.1, 0.55, 1.3] });
  const pala = grupo([0, -0.01, 0.33], g);
  mesh(esculpir(new THREE.SphereGeometry(0.1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), p => { p.y *= 0.45; p.z *= 1.3; }), me, null, pala).material.side = THREE.DoubleSide;
  mesh(new THREE.TorusGeometry(0.1, 0.007, 8, 40), me, null, pala, { r: [Math.PI / 2, 0, 0], s: [1, 1.3, 1] });
  const mm = matMiel();
  const copo = mesh(esculpir(esfera(0.094, 32, 20), p => { p.z *= 1.28; p.y *= p.y > 0 ? 0.55 : 0.42; }), mm, null, pala);
  const hilo = mesh(new THREE.BufferGeometry(), mm, null, g, { cast: false }); hilo.frustumCulled = false;
  const gota = mesh(esfera(0.022, 14, 10), mm, null, g, SIN), cambia = cache();
  // k 0..1 cuánta miel lleva; cae (unidades, hacia -y del mundo si la cuchara está horizontal) estira el hilo desde la punta
  const miel = (k = 1, cae = null) => {
    k = clamp(k); copo.visible = k > 0.02; copo.scale.setScalar(0.45 + 0.55 * k); copo.position.y = 0.006 * k;
    const L = cae ?? (k > 0.55 ? (k - 0.55) * 0.28 : 0); hilo.visible = gota.visible = L > 0.01; if (!hilo.visible || !cambia(L.toFixed(3))) return;
    g.updateWorldMatrix(true, false);
    const abajo = V(0, -1, 0).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert()), a = V(0, -0.012, 0.455), b = a.clone().addScaledVector(abajo, L);
    rehacer(hilo, tubo([a, a.clone().lerp(b, 0.5), b], t => 0.013 - 0.008 * Math.sin(t * Math.PI), 16, 8)); gota.position.copy(b);
  };
  miel(0);
  return { g, miel };
}

// ---------- vaso de leche: base en y=0, alto .44, radio .15 ----------
export function vasoLeche() {
  const g = new THREE.Group();
  const leche = new THREE.MeshPhysicalMaterial({ color: 0xf6f0e2, emissive: 0x4a463c, roughness: 0.35, clearcoat: 0.5, userData: { relieve: 0 } });
  const masa = mesh(torno([[0.01, 0], [0.11, 0], [0.122, 0.02], [0.137, 1]], 40), leche, [0, 0.035, 0], g);
  const tope = mesh(new THREE.CircleGeometry(0.135, 40), leche, null, g, { r: [-Math.PI / 2, 0, 0], cast: false });
  mesh(torno([[0.01, 0], [0.12, 0], [0.135, 0.015], [0.152, 0.44], [0.142, 0.445]], 48), vidrio(0.22), null, g, { cast: false }).renderOrder = 3;
  mesh(new THREE.TorusGeometry(0.148, 0.008, 8, 48), vidrio(0.6, 0xffffff), [0, 0.441, 0], g, { r: [Math.PI / 2, 0, 0], cast: false }).renderOrder = 4;
  franja(g, 0.152, 0.06, 0.39, -0.65, 0.16, 0.3); franja(g, 0.152, 0.08, 0.37, 0.9, 0.08, 0.16);
  const nivel = v => { v = clamp(v); masa.visible = tope.visible = v > 0.01; masa.scale.y = Math.max(0.01, 0.34 * v); tope.position.y = 0.036 + masa.scale.y; const r = lerp(0.122, 0.137, v) / 0.137; masa.scale.x = masa.scale.z = r; tope.scale.setScalar(r); };
  nivel(0.85);
  return { g, nivel };
}

// ---------- peine de madera: origen en el lomo (donde se agarra), largo en x (.56), dientes hacia -y ----------
export function peine() {
  const g = new THREE.Group(), m = madera('#c98a48', { rep: 1 });
  mesh(esculpir(caja(0.56, 0.11, 0.05, 0.022, 2), p => { p.y += 0.035 * (1 - (p.x / 0.28) ** 2) * (p.y > 0 ? 1 : 0); }), m, [0, 0.01, 0], g);
  for (let i = 0; i < 15; i++) { const x = -0.245 + i * 0.035; mesh(tubo([V(x, -0.03, 0), V(x, -0.1, 0), V(x, -0.165, 0)], t => 0.012 - 0.008 * t * t, 8, 8), m, null, g); }
  return { g };
}

// ---------- pelota roja gastada: origen en el centro, radio .22 (apoyar en y=.22) ----------
export function pelota({ r = 0.22 } = {}) {
  const g = new THREE.Group(), R = azar(7);
  const t = textura(512, 256, (c, W, H) => {
    c.fillStyle = '#b3201c'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const x = R() * W, y = R() * H, rr = 8 + R() * 34, gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, R() < 0.55 ? 'rgba(235,150,120,.42)' : 'rgba(70,10,8,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); }
    c.fillStyle = '#e8d9b8'; c.fillRect(0, H * 0.46, W, H * 0.085); c.fillStyle = 'rgba(60,25,10,.45)';
    for (let i = 0; i < 260; i++) c.fillRect(R() * W, H * 0.455 + R() * H * 0.1, 2 + R() * 7, 2 + R() * 4);
    c.lineCap = 'round'; for (let i = 0; i < 90; i++) { c.strokeStyle = R() < 0.5 ? 'rgba(245,200,175,.55)' : 'rgba(50,8,6,.6)'; c.lineWidth = 0.8 + R() * 1.8; const x = R() * W, y = R() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R() * 26 - 13, y + R() * 14 - 7); c.stroke(); }
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(70,45,25,.5)'; c.beginPath(); c.ellipse(R() * W, H * (0.6 + R() * 0.3), 4 + R() * 9, 3 + R() * 5, R() * 3, 0, 7); c.fill(); }
  });
  const bola = grupo(null, g, [0.35, -0.5, 0.3]);
  // marcas de dientes: hoyitos
  const dientes = [[0.25, 0.5, 0.83], [0.36, 0.42, 0.83], [0.47, 0.33, 0.82], [0.28, -0.1, 0.95]].map(a => V(...a).normalize());
  mesh(esculpir(esfera(r, 64, 48), p => { const n = p.clone().normalize(); for (const d of dientes) p.multiplyScalar(1 - 0.07 * Math.exp(-n.distanceToSquared(d) / 0.004)); }), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.62, clearcoat: 0.18, clearcoatRoughness: 0.5 }), null, bola);
  // rodar(dist): gira como si hubiera avanzado dist hacia +x
  const rodar = d => { g.rotation.z = -d / r; };
  return { g, rodar, r };
}

// ---------- correa roja + chapita como la del collar de Coco ----------
const rojoCorrea = () => new THREE.MeshPhysicalMaterial({ color: 0xc3161c, roughness: 0.45, clearcoat: 0.3 });
function chapita(k = 1) {
  const g = new THREE.Group(), oro = metal(0xd6a93c, 0.28); oro.emissive = new THREE.Color(0x2a1c04);
  mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 20), oro, [0, 0.035, 0], g);
  mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.018, 28), oro, [0, -0.045, 0.01], g, { r: [Math.PI / 2, 0, 0] });
  mesh(new THREE.TorusGeometry(0.047, 0.005, 6, 32), oro, [0, -0.045, 0.021], g);
  g.scale.setScalar(k); return g;
}
// correa plana: tubo achatado a lo largo de puntos (achata en el eje `plano`)
function cinta(pts, ancho = 0.04, grosor = 0.016) {
  const c = new THREE.CatmullRomCurve3(pts), n = 90, m = 10, pos = [], idx = [], UP = V(0, 1, 0);
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = c.getPointAt(t), d = c.getTangentAt(t);
    let lado = V().crossVectors(UP, d); if (lado.lengthSq() < 0.04) lado = V(1, 0, 0).addScaledVector(d, -d.x); lado.normalize(); const nor = V().crossVectors(d, lado).normalize();
    for (let j = 0; j <= m; j++) { const a = j / m * 6.283; pos.push(...p.clone().addScaledVector(lado, Math.cos(a) * ancho).addScaledVector(nor, Math.sin(a) * grosor).toArray()); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
export function correa({ largo = 3.2 } = {}) {
  const g = new THREE.Group(), cuero = rojoCorrea();
  const tira = mesh(new THREE.BufferGeometry(), cuero, null, g); tira.frustumCulled = false;
  const punta = grupo(null, g), chapa = chapita(1.7); chapa.rotation.x = -Math.PI / 2; chapa.position.set(0.07, 0.012, 0.06); punta.add(chapa);
  const oro = metal(0xd6a93c, 0.3);
  mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 24), oro, [0, 0, 0.03], punta, { r: [Math.PI / 2, 0, 0], s: [0.75, 1.2, 1] });   // mosquetón
  const lazo = mesh(new THREE.BufferGeometry(), cuero, null, g); lazo.frustumCulled = false;
  const cambia = cache();
  // acostada en y=.025 siguiendo pts [[x,y,z]..] (del lazo a la chapita)
  const poner = (pts, conLazo = true) => {
    const P = pts.map(p => Array.isArray(p) ? V(...p) : p);
    if (!cambia(P.map(p => p.toArray().map(v => v.toFixed(3))).join() + conLazo)) return;
    rehacer(tira, cinta(P));
    const c = new THREE.CatmullRomCurve3(P), fin = P.at(-1), dir = c.getTangentAt(1);
    punta.position.copy(fin); punta.quaternion.setFromUnitVectors(V(0, 0, 1), dir);
    lazo.visible = conLazo;
    if (conLazo) { const a = P[0], d = c.getTangentAt(0).negate(), s = V(d.z, 0, -d.x).normalize(), q = (u, v) => a.clone().addScaledVector(d, u).addScaledVector(s, v);
      rehacer(lazo, cinta([q(-0.03, 0), q(0.1, 0.13), q(0.3, 0.14), q(0.4, 0), q(0.3, -0.14), q(0.1, -0.13), q(-0.03, 0)])); }
  };
  // k 0..1: entra por debajo de una puerta. Origen del grupo = la línea de la puerta en el piso; afuera z<0, adentro +z.
  // Primero la chapita; con k=1 entraron `largo` unidades. La puerta (o la pared) tapa lo que sigue afuera.
  const pasar = k => {
    k = clamp(k); const s1 = -0.45 + (largo + 0.45) * k;
    const en = s => s < 0 ? V(0, 0.025, s) : V(0.34 * Math.sin(s * 1.9) * Math.min(1, s), 0.025, s * 0.62);
    const s0 = s1 - largo - 0.3, pts = []; for (let i = 0; i <= 18; i++) pts.push(en(lerp(s0, s1, i / 18)));
    poner(pts);
  };
  // colgando de la boca de coco(): llamar enBoca(co) una vez; balanceo en rad. Usar con co.boca(.18,false)
  let col = null;
  const enBoca = (co, v = true) => {
    if (!col) {
      col = new THREE.Group(); col.position.set(0, -0.155, 0.43); co.c.add(col);
      const m = rojoCorrea(), pieza = pts => mesh(cinta(pts.map(p => V(...p)), 0.032, 0.014), m, null, col);
      pieza([[-0.2, -0.005, 0], [-0.08, 0, 0.06], [0.08, 0, 0.06], [0.2, -0.005, 0]]);
      const a = grupo([-0.2, 0, 0], col), b = grupo([0.2, 0, 0], col);
      mesh(cinta([V(0, 0, 0), V(-0.06, -0.16, 0.03), V(-0.04, -0.42, 0.07)], 0.032, 0.014), m, null, a);
      const ch = chapita(1.5); ch.position.set(-0.04, -0.49, 0.09); a.add(ch);
      mesh(cinta([V(0, 0, 0), V(0.07, -0.22, 0.02), V(0.05, -0.5, 0.05), V(-0.03, -0.62, 0.07), V(-0.02, -0.48, 0.07), V(0.04, -0.4, 0.05)], 0.032, 0.014), m, null, b);
      col.userData.p = [a, b];
    }
    col.visible = !!v; return col;
  };
  const balanceo = r => { if (col) col.userData.p.forEach((q, i) => { q.rotation.z = r * (i ? 0.8 : 1); q.rotation.x = r * 0.4; }); };
  poner([[-1.2, 0.025, 0], [-0.5, 0.025, 0.25], [0.1, 0.025, -0.1], [0.8, 0.025, 0.1]]);
  return { g, poner, pasar, enBoca, balanceo };
}

// ---------- el Coco limpio que se para en dos patas ----------
export function cocoFalso(co) {
  const g = co.g, CAD = V(0, 0.8, -0.45);
  // todo menos las patas traseras cuelga de una cadera
  const cadera = grupo(CAD.toArray(), g), cont = grupo([-CAD.x, -CAD.y, -CAD.z], cadera);
  cont.add(co.delanteras, co.torso, co.cuello);
  // patas delanteras separadas, cada una con su hombro, para que cuelguen
  g.updateMatrixWorld(true);
  const centroX = m => { m.geometry.computeBoundingBox(); return m.position.x + m.geometry.boundingBox.getCenter(V()).x * m.scale.x; };
  const hijas = [...co.delanteras.children];
  const brazos = [-1, 1].map(s => {
    const h = grupo([s * 0.23, 0.76, 0.34], co.delanteras), in_ = grupo([-s * 0.23, -0.76, -0.34], h);
    hijas.filter(m => centroX(m) * s > 0).forEach(m => in_.add(m));
    // tapa redonda del hombro: parado, el tubo de la pata se vería cortado
    const [piel, pelo] = in_.children.filter(m => m.isMesh).map(m => m.material), L = [];
    mesh(esfera(0.15, 24, 18), piel, [0, 0, 0], h);
    for (let i = 0; i < 90; i++) { const y = 1 - 1.7 * (i + 0.5) / 90, q = Math.sqrt(1 - y * y), az = i * 2.39996, n = V(Math.cos(az) * q, y, Math.sin(az) * q), cae = V(0, -1, 0).addScaledVector(n, n.y).normalize(), a0 = n.clone().multiplyScalar(0.135);
      L.push([[a0, n.clone().multiplyScalar(0.17).addScaledVector(cae, 0.05), n.clone().multiplyScalar(0.175).addScaledVector(cae, 0.12)], 0.03]); }
    mechones(L, pelo, h); return h;
  });
  const patas = co.traseras.map(bis => { const pata = bis.children[0]; return { bis, x: bis.position.x, pie: pata.children.find(m => m.isMesh && m.position.y < 0.1) }; });
  // lengua que se pasa por el hocico
  const lengua = mesh(new THREE.BufferGeometry(), arcilla('#d8606c', { rough: 0.32 }), null, co.c, { cast: false }); lengua.frustumCulled = false; lengua.visible = false;
  // ojos: el iris se enciende, la pupila queda negra
  const tLuz = textura(256, 256, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const gr = c.createRadialGradient(128, 128, 34, 128, 128, 118); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(0.45, '#ffc418'); gr.addColorStop(0.85, '#a86800'); gr.addColorStop(1, '#000'); c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.ellipse(128, 128, 26, 42, 0, 0, 7); c.fill(); });
  const iris = []; co.ojos.forEach(o => o.g.traverse(m => { if (m.isMesh && m.material.map && m.material.clearcoat) { m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveMap = tLuz; m.material.emissiveIntensity = 0; iris.push(m.material); } }));
  const brillo = k => iris.forEach(m => { m.emissiveIntensity = 2.2 * clamp(k); });

  const L = 0.72, P = 0.34;
  let alza = 0, giro = { zan: [0, 0], alto: [0, 0], baja: 0, bal: 0 };
  const aplicar = () => {
    const k = alza, a = suave(0.16, 0.9, k), pre = pico(k / 0.34), asienta = pico((k - 0.82) / 0.18), th = 1.27 * a + 0.035 * asienta;
    const baja = 0.11 * pre + giro.baja;
    cadera.position.set(giro.bal, CAD.y - baja, CAD.z + 0.02 * a); cadera.rotation.set(-th + 0.1 * pre, 0, -giro.bal * 0.5);
    // cuello y cabeza: compensan el giro, la cabeza queda mirando al frente con el mentón apenas bajo
    co.cuello.rotation.x = a * 0.86; co.cab.rotation.x = th - a * 0.86 + 0.14 * a;
    co.cola.rotation.x = 0.85 * a;
    brazos.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.set(th + 0.03 * a + giro.zan[1 - i] * 0.4, 0, s * 0.1 * a); h.position.set(s * (0.23 + 0.11 * a), 0.76 - 0.25 * a, 0.34 + 0.12 * a); h.scale.y = 1 + 0.12 * a; });
    patas.forEach((p, i) => {
      const z = giro.zan[i], alto = giro.alto[i], an = -Math.asin(clamp(z / L, -0.8, 0.8));
      p.bis.position.set(p.x * (1 - 0.06 * a), 0.78 - L * (1 - Math.cos(an)) + alto, -0.5);
      p.bis.rotation.x = an; p.pie.rotation.x = -an;
    });
  };
  const reposo = () => { co.reposo(); co.cola.rotation.set(0, 0, 0); alza = 0; giro = { zan: [0, 0], alto: [0, 0], baja: 0, bal: 0 }; lengua.visible = false; patas.forEach(p => p.pie.rotation.x = 0); aplicar(); brillo(0); };
  // k 0 en cuatro patas .. 1 parado. Se agacha un poco antes de subir y asienta arriba. Llamar después de co.cara()
  const parar = k => { alza = clamp(k); aplicar(); };
  // pasos (continuo) estando parado → devuelve cuánto avanzó (mundo): sumarlo a g.position en su rumbo.
  // Con `total` (entero) el último paso cierra los pies: terminar en pasos = total+1
  const caminar = (pasos, total = Infinity) => {
    const p = clamp(pasos, 0, total + 1), n = Math.min(Math.floor(p), total), u = p - n;
    const cierra = n === total, B = n === 0 && !cierra ? 0.5 * P * u * u : cierra ? Math.max(0, n - 0.5) * P + P * (total ? u - u * u / 2 : 0) : (n - 0.5 + u) * P;
    const pie = [0, 0], alto = [0, 0];
    if (total > 0) {
      const sw = n % 2, st = 1 - sw, v = suave(0, 1, u);
      const de = n === 0 ? 0 : (n - 1) * P, a = cierra ? n * P : (n + 1) * P;
      pie[st] = n * P - B; pie[sw] = lerp(de, a, v) - B; alto[sw] = p > 0 ? 0.11 * pico(u) * (cierra || n === 0 ? 0.6 : 1) : 0;
    }
    giro = { zan: pie, alto, baja: L * (1 - Math.cos(Math.asin(clamp(Math.abs(pie[n % 2 ? 0 : 1]) / L, 0, 0.8)))), bal: p > 0 && p < total + 1 ? (n % 2 ? 1 : -1) * 0.045 * pico(u) : 0 };
    aplicar(); return B * g.scale.z;
  };
  // k 0..1 = una relamida de un lado al otro del hocico (0 o 1: boca cerrada)
  const cambia = cache();
  const relamer = k => {
    k = clamp(k); const on = k > 0.01 && k < 0.99; lengua.visible = on;
    co.boca(on ? 0.34 * suave(0, 0.18, k) * (1 - suave(0.82, 1, k)) : 0, false); if (!on || !cambia(k.toFixed(3))) return;
    const x = lerp(-0.15, 0.15, suave(0.12, 0.88, k)), sale = suave(0, 0.15, k) * (1 - suave(0.85, 1, k));
    const raiz = V(x * 0.25, -0.17, 0.46), medio = V(x * 0.7, -0.15, 0.6), punta = V(x, -0.04 - Math.abs(x) * 0.35, 0.615 - Math.abs(x) * 0.6);
    rehacer(lengua, tubo([raiz, raiz.clone().lerp(medio, sale), raiz.clone().lerp(punta, sale)], t => 0.05 * (1 - 0.45 * t * t), 18, 12, 0.5));
  };
  const respirar = t => co.respirar(t);
  reposo();
  return { g, co, parar, caminar, relamer, brillo, reposo, respirar };
}

// ---------- la copia de Pulga ----------
export function otraPulga(pu) {
  const [, sonrisaVieja] = pu.bocas, cabeza = pu.c.children.find(m => m.isMesh);
  // boca pegada a la superficie de la cara
  const rayo = new THREE.Raycaster(), molde = new THREE.Mesh(cabeza.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const sobre = (x, y, d = 0.02) => { rayo.set(V(x, y, 3), V(0, 0, -1)); const h = rayo.intersectObject(molde)[0]; return V(x, y, (h ? h.point.z : 0.85) + d); };
  const labio = arcilla('#8e3038', { rough: 0.45 }), larga = mesh(new THREE.BufferGeometry(), labio, null, pu.c, { cast: false }); larga.visible = false;
  const hoyos = [-1, 1].map(() => mesh(new THREE.BufferGeometry(), labio, null, pu.c, { cast: false }));
  const cS = cache();
  // k 0 sin sonrisa propia (la cara de Pulga) .. 1 apenas demasiado ancha. Llamar DESPUÉS de pu.cara()
  const sonrisa = k => {
    k = clamp(k); const on = k > 0.01; larga.visible = on; hoyos.forEach(h => h.visible = on); if (!on) return;
    pu.bocas.forEach(b => b.visible = false);
    if (!cS(k.toFixed(3))) return;
    const w = lerp(0.19, 0.43, k), y0 = -0.545, sube = lerp(0.05, 0.19, k), f = u => sobre(u * w, y0 + sube * u * u);
    rehacer(larga, tubo([...Array(13)].map((_, i) => f(i / 6 - 1)), t => 0.012 + 0.014 * Math.sin(t * Math.PI), 48, 8));
    hoyos.forEach((h, i) => { const s = i ? 1 : -1, x = s * w, y = y0 + sube; rehacer(h, tubo([sobre(x - s * 0.005, y + 0.055, 0.01), sobre(x + s * 0.016, y, 0.012), sobre(x - s * 0.008, y - 0.05, 0.01)], t => 0.004 + 0.008 * Math.sin(t * Math.PI), 12, 6)); });
  };
  // ojos: un brillo leve, parejo
  const tLuz = textura(256, 256, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const gr = c.createRadialGradient(128, 128, 30, 128, 128, 70); gr.addColorStop(0, '#ffe6a0'); gr.addColorStop(0.7, '#d89c38'); gr.addColorStop(1, '#000'); c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 70, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(128, 128, 33, 0, 7); c.fill(); });
  const iris = []; pu.ojos.forEach(o => o.g.traverse(m => { if (m.isMesh && m.material.map && m.material.clearcoat) { m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveMap = tLuz; m.material.emissiveIntensity = 0; iris.push(m.material); } }));
  const brillo = k => iris.forEach(m => { m.emissiveIntensity = 0.34 * clamp(k); });
  // vaso y cuchara en la mano +x
  const vaso = vasoLeche(); vaso.g.scale.setScalar(0.8); pu.torso.add(vaso.g);
  const cu = cuchara(); pu.torso.add(cu.g);
  const mano = pu.brazos[1];
  // k 0 vaso delante del pecho .. .3 en la boca, toma hasta .8 (se vacía), 1 baja vacío
  const beber = k => {
    k = clamp(k); vaso.g.visible = true; cu.g.visible = false;
    const sube = suave(0.04, 0.3, k) * (1 - suave(0.82, 1, k)), trago = suave(0.3, 0.78, k);
    pu.cab.rotation.x = -0.2 * sube * (0.4 + trago);
    const a = -sube * (0.6 + 0.65 * trago), Q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a);
    pu.cab.updateMatrix();
    const boca = V(0, -0.33, 0.57).applyMatrix4(pu.cab.matrix);
    const enBoca = boca.clone().sub(V(0, 0.352, -0.115).applyQuaternion(Q)), abajo = V(0.11, 0.3, 0.6);
    const p = abajo.lerp(enBoca, sube); p.x += 0.02 * sube; p.z += 0.14 * pico(sube);
    vaso.g.position.copy(p); vaso.g.quaternion.copy(Q); vaso.nivel(0.85 * (1 - trago));
    const h = V(0.2, 0.07, -0.02).applyQuaternion(Q).add(p);
    mano.poner(h, { curva: 1.0, codo: [0.24, -0.12, 0.02], dir: [-0.85, 0.15, 0.45], giro: -1.4 });
    sonrisa(0);
  };
  // k 0..1: levanta la cuchara y la muestra al costado de la cara
  const mostrar = (k, miel = 0) => {
    k = clamp(k); vaso.g.visible = false; cu.g.visible = k > 0.03;
    const e = suave(0, 1, k), h = V(0.38, -0.02, 0.05).lerp(V(0.66, 0.82, 0.6), e); h.z += 0.2 * pico(e);
    mano.poner(h, { curva: lerp(0.45, 1.25, e), codo: [0.2, -0.18 * e - 0.02, -0.06], dir: [-0.3 * e, e * 0.9, 0.35], giro: -1.2 * e });
    cu.g.position.copy(h).add(V(-0.03 * e, 0.1, 0.1)); cu.g.rotation.set(-1.45, 0, 0.06); cu.miel(miel);
  };
  const reposo = () => { vaso.g.visible = cu.g.visible = false; pu.reposo(); pu.cara('neutra'); pu.cab.rotation.set(0, 0, 0); sonrisa(0); brillo(0); };
  reposo();
  return { g: pu.g, pu, sonrisa, brillo, beber, mostrar, reposo, vaso, cuchara: cu };
}

// ---------- sombra del Pombero en la pared: pies en el origen, ≈2.6 de alto, mira +z; el brazo se estira hacia +x ----------
export function sombraPombero({ opacidad = 0.84, borde = 5 } = {}) {
  const g = new THREE.Group(), PX = 110, W = 8, H = 3.6, X0 = 2.2, w = W * PX, h = H * PX;
  const lz = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const [dib, d] = lz(), [sal, s] = lz();
  const tex = new THREE.CanvasTexture(sal); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: opacidad, depthWrite: false, toneMapped: false, fog: false });
  const plano = mesh(new THREE.PlaneGeometry(W, H), mat, [W / 2 - X0, H / 2 - 0.05, 0], g, SIN);
  const disco = (x, y, rx, ry = rx, a = 0) => { d.beginPath(); d.ellipse(x, y, rx, ry, a, 0, 7); d.fill(); };
  // trazo de grosor variable (a → b con curva por c)
  const miembro = (a, c, b, r0, r1) => { for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; disco(u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], lerp(r0, r1, t)); } };
  const manoS = (p, ang, ab) => { disco(p[0], p[1], 0.13, 0.11, ang); for (let i = 0; i < 4; i++) { const a = ang + (i - 1.5) * ab; miembro(p, [p[0] + Math.cos(a) * 0.18, p[1] + Math.sin(a) * 0.18], [p[0] + Math.cos(a - 0.12) * 0.34, p[1] + Math.sin(a - 0.12) * 0.34], 0.05, 0.022); } };
  const cambia = cache();
  let ext = 0, opa = 1;
  const dibujar = () => {
    if (!cambia(ext.toFixed(3))) return;
    d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, w, h); d.setTransform(PX, 0, 0, -PX, X0 * PX, h - 0.05 * PX); d.fillStyle = '#150a06';
    // piernas cortas y chuecas, pies anchos descalzos
    for (const k of [-1, 1]) { miembro([k * 0.2, 0.85], [k * 0.46, 0.5], [k * 0.33, 0.1], 0.19, 0.11); disco(k * 0.45, 0.09, 0.24, 0.09); }
    // tronco encorvado y ancho
    d.beginPath(); d.moveTo(-0.36, 0.72); d.bezierCurveTo(-0.52, 1.1, -0.66, 1.55, -0.42, 1.82); d.bezierCurveTo(-0.2, 2.0, 0.24, 2.0, 0.45, 1.8); d.bezierCurveTo(0.66, 1.52, 0.48, 1.1, 0.36, 0.72); d.closePath(); d.fill();
    disco(0, 1.95, 0.29, 0.28);
    // barba en puntas
    for (const [x, y] of [[-0.24, 1.55], [-0.09, 1.42], [0.08, 1.48], [0.22, 1.6]]) miembro([x * 0.6, 1.88], [x, 1.7], [x, y], 0.12, 0.012);
    // sombrero de paja de ala ancha, deshilachado
    d.beginPath(); d.moveTo(-0.34, 2.12); d.bezierCurveTo(-0.32, 2.72, 0.32, 2.72, 0.34, 2.12); d.closePath(); d.fill();
    disco(0, 2.14, 0.88, 0.085);
    const R = azar(5); for (let i = 0; i < 34; i++) { const x = -0.84 + i * 0.051; miembro([x, 2.13], [x, 2.09], [x * 1.12 + (R() - 0.5) * 0.07, 2.02 - R() * 0.09 + Math.abs(x) * 0.03], 0.022, 0.004); }
    // brazo quieto (-x): largo hasta la rodilla
    miembro([-0.4, 1.74], [-0.86, 1.3], [-0.72, 0.68], 0.17, 0.085); manoS([-0.72, 0.6], -1.65, 0.3);
    // brazo que se estira (+x)
    const e = ext, fin = [lerp(0.74, 4.1, e), lerp(0.68, 1.5, suave(0, 0.5, e))], medio = [lerp(0.88, 2.3, e), lerp(1.28, 1.95, e)];
    miembro([0.4, 1.74], medio, fin, 0.17, lerp(0.085, 0.08, e)); const ang = lerp(-1.5, -0.05, suave(0, 0.6, e)); manoS([fin[0] + Math.cos(ang) * 0.07, fin[1] + Math.sin(ang) * 0.07], ang, lerp(0.3, 0.45, e));
    s.clearRect(0, 0, w, h); s.filter = `blur(${borde}px)`; s.drawImage(dib, 0, 0); s.filter = 'none';
    tex.needsUpdate = true;
  };
  const poner = k => { opa = clamp(k); mat.opacity = opacidad * opa; plano.visible = opa > 0.005; };
  const brazo = k => { ext = clamp(k); dibujar(); };
  dibujar();
  return { g, opacidad: poner, brazo };
}

// ---------- mamá detrás de la silla: peina y sirve la miel ----------
// cabeza = centro de la cabeza de quien está sentada, en coords de mama().g (def: nena en silla baja, .95 adelante de mamá)
export function mamaPeina(ma, { cabeza = [0, 2.08, 0.98], mesa = [0.3, 1.72, 1.15] } = {}) {
  const C = V(...cabeza), D = V(...mesa);
  const pe = peine(); pe.g.scale.setScalar(1.05); ma.torso.add(pe.g);
  const cu = cuchara(); ma.torso.add(cu.g);
  const fr = frascoMiel(); fr.g.scale.setScalar(0.8); ma.torso.add(fr.g); fr.luz.intensity = 0;
  const [izq, der] = ma.brazos;
  const local = p => { ma.torso.updateMatrix(); return p.clone().applyMatrix4(ma.torso.matrix.clone().invert()); };
  const ocultar = () => { pe.g.visible = cu.g.visible = fr.g.visible = false; };
  const pose = (inc, giro, baja) => { ma.sinTaza(); ma.torso.rotation.set(inc, giro, 0); ma.cab.rotation.set(baja, -giro * 0.5, 0.05); };
  const reposo = () => { ocultar(); ma.torso.rotation.set(0, 0, 0); ma.cab.rotation.set(0, 0, 0); ma.reposo(); };
  // t s; k 0..1 cuánto peina (0 = peine quieto arriba). Una pasada cada 1.7 s, de arriba de la cabeza a las puntas
  const peinar = (t, k = 1) => {
    ocultar(); pe.g.visible = true;
    const f = ((t / 1.7) % 1 + 1) % 1, baja = suave(0, 0.62, f), vuelve = suave(0.64, 1, f);
    const u = lerp(0, baja * (1 - vuelve), clamp(k)), despega = 0.17 * pico(vuelve) * clamp(k);
    pose(0.13 + 0.025 * u, -0.06 * u, 0.16 + 0.1 * u);
    const a = lerp(0.45, 1.85, u), n = V(0.95, Math.cos(a), -0.6 * Math.sin(a)).normalize();   // por el costado +x, que se vea
    const diente = C.clone().addScaledVector(n, 0.8 + despega);
    const lomo = diente.clone().addScaledVector(n, 0.13);
    const nl = local(C.clone().add(n)).sub(local(C)).normalize(), x = V(1, 0, 0).addScaledVector(nl, -nl.x).normalize();
    pe.g.position.copy(local(lomo)); pe.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, nl, V().crossVectors(x, nl)));
    const h = pe.g.position.clone().addScaledVector(x, 0.27).addScaledVector(nl, 0.02);
    der.poner(h, { curva: 1.15, codo: [0.34, -0.14, -0.04], dir: [-1, -0.05, 0.25], giro: -0.2 });
    const hi = local(C.clone().add(V(-0.78, -0.4 - 0.015 * u, -0.22)));
    izq.poner(hi, { curva: 0.75, codo: [-0.32, -0.16, -0.02], dir: [0.55, -0.1, 0.8], giro: 0.6 });
  };
  // k 0..1 = una cucharada: moja en el frasco, sube con miel, la lleva sobre `mesa` y la deja caer. nivel = miel del frasco
  const servir = (k, nivel = 1) => {
    k = clamp(k); ocultar(); cu.g.visible = fr.g.visible = true;
    pose(0.16, 0.05, 0.3);
    const boca = local(V(-0.3, 1.9, 0.86)); fr.g.position.copy(boca).add(V(0, -0.5, 0)); fr.g.quaternion.setFromRotationMatrix(ma.torso.matrix.clone().invert()).normalize(); fr.nivel(nivel);
    fr.luz.intensity *= 0.4;
    izq.poner(fr.g.position.clone().add(V(-0.25, 0.25, 0)), { curva: 1.0, codo: [-0.3, -0.18, -0.02], dir: [0.45, 0, 0.9], giro: 1.4 });
    const sale = suave(0.16, 0.42, k), va = suave(0.42, 0.68, k), vuelca = suave(0.68, 0.8, k), moja = pico(k / 0.2);
    // punta de la pala: sobre el frasco → sobre la mesa
    const punta = V(-0.3, 1.94 - 0.2 * moja + 0.22 * sale, 0.86).lerp(D.clone().add(V(0, 0.5, 0)), va); punta.y += 0.1 * pico(va);
    const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(lerp(0.85, 0.06, sale) + 0.55 * vuelca, lerp(-0.45, -0.85, va), 0.5 * vuelca * (1 - suave(0.94, 1, k)), 'YXZ'));
    const pos = punta.clone().sub(V(0, -0.01, 0.36).applyQuaternion(Q));
    cu.g.position.copy(local(pos));
    cu.g.quaternion.setFromRotationMatrix(ma.torso.matrix.clone().invert()).normalize().multiply(Q);
    ma.g.updateMatrixWorld(true);
    const carga = suave(0.14, 0.24, k) * (1 - suave(0.74, 0.97, k));
    cu.miel(carga, vuelca > 0.05 && k < 0.95 ? 0.44 * vuelca * (1 - suave(0.9, 0.95, k)) : 0);
    const h = cu.g.position.clone().add(V(0.05, 0.02, -0.02));
    der.poner(h, { curva: 1.2, codo: [0.34, -0.2, -0.04], dir: [-0.6, -0.05, 0.75], giro: -1.2 });
  };
  reposo();
  return { ma, peinar, servir, reposo, peine: pe, cuchara: cu, frasco: fr };
}
