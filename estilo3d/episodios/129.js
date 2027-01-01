// 129 ¿QUIÉN LLEGÓ ANTES? (ELEGÍ, parte 3). Base y tomas 0a-8b acá; 9a-20 en 129_b.js.
// CONTRATO con 129_b.js:  export default function(ctx) -> { tomas, mitades, escenas }
//  ctx = {T, sc, cam, set, pu, co, ab, mama, po, frasco, escoba, base, brazos, util}
//  toma: { id, en: [línea, palabra, 1?fin], foto, cam?: [{p,l,f},{p,l,f}], pose({t,tg,k,d,at}) -> o }   (at(l,w,fin) = tiempo global)
//  o: lo que entiende set.estado (lugar 'frente'|'adentro' [defecto 'adentro'], puerta, cadena, llama, farol, bulto, gira, hueco, levantar,
//     huellas 0..7, viento, silla2, matas, sombra, luzCara, borde) + ov, sub, apert, foco, expo, bloom, mitadB, despues()
//  Escenas de día: escenas = { nombre: THREE.Scene  o  {scene, estado(tg,o)} } y la pose devuelve o.escena = 'nombre' (ahí no se llama set.estado)
//  base(tg) se llama solo antes de cada pose: oculta y resetea pu, co, ab, po, mama, frasco, escoba (y lo registrado con util.extra(obj))
//  brazos = brazo(pj, i 0|1, puntoMundo, {curva, codo, dir, giro, indice})
//  util: C(p0,p1,l0,l1,k,f0,f1) cámara · luz(p,a,i,color) · rim(p,i,color) · sube(t0,tg,dur) · golpe(t0,tg) · campana(a,b,tg) · W(l,w,fin)
//        poner(pj,x,y,z,ry) · brazo · extra(obj) · azul(k) tinte de luna de Pulga · barroPu(v) · frascoBolsillo() (frasco en el delantal de la abuela) · enMundo(obj,[x,y,z])
//  La piel y el pijama de Pulga ya vienen con barro (barroPu(false) lo saca). Coco ya embarrado, escala 0.72.
import { THREE, V, mesh, grupo, esfera, tubo, clamp, lerp, suave, azar } from '../lib/base.js';
import { setAbuela } from '../lib/set_abuela.js';
import { abuela } from '../lib/abuela.js';
import { pombero, barroCoco } from '../lib/pombero.js';
import { pulga } from '../lib/reparto.js';
import { mama, coco } from '../lib/familia.js';
import { frascoMiel } from '../lib/props_miel.js';
import { escoba, plato, platoPerro } from '../lib/props_abuela.js';
import { textura, arcilla } from '../lib/materiales.js';
import { mano } from '../lib/personajes.js';
import { camara, avance, mundo, cortes, parpadeo, ant } from '../lib/episodio.js';
import { rostro, caraEn, hablar } from '../lib/caras.js';
import { articular, vivo, pista, trotar, sigue } from '../lib/movimiento.js';

export default async function (T) {
  const PI = Math.PI, ESC = 0.72;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 170);
  const set = setAbuela(sc), A = set.anclas;
  const pu = articular(pulga()), co = coco(), ab = abuela(), ma = mama(), po = pombero();
  barroCoco(co, { nivel: 1 }).poner(1);
  rostro(pu); rostro(ab);
  const frasco = frascoMiel(), esco = escoba();
  sc.add(pu.g, co.g, ab.g, ma.g, po.g, frasco.g, esco.g);
  const extras = [];
  const extra = o => { extras.push(o); o.visible = false; return o; };
  const std = o => new THREE.MeshStandardMaterial(o);

  // ---------- Pulga: tinte de luna, barro, pelo mojado y lágrima (copiado de 128_base) ----------
  const mats = [], visto = new Map();
  pu.g.traverse(o => { if (!o.isMesh || !o.material.color) return; let m = visto.get(o.material);
    if (!m) { m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; visto.set(o.material, m); mats.push({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null }); }
    o.material = m; });
  const barroG = grupo(null, pu.c);
  { const cab = pu.c.children.find(m => m.isMesh), molde = new THREE.Mesh(cab.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(), R = azar(1282);
    const mB = std({ color: 0x3a1c0c, roughness: 0.35, emissive: 0x070301 });
    for (const [x, y, r] of [[-0.55, -0.38, 0.17], [0.6, -0.3, 0.12], [0.22, 0.52, 0.13], [-0.14, -0.8, 0.11], [-0.68, 0.1, 0.07]]) {
      for (let j = 0; j < 7; j++) { const px = x + (j ? (R() - 0.5) * r * 2.4 : 0), py = y + (j ? (R() - 0.5) * r * 1.6 : 0), q = j ? r * (0.18 + 0.3 * R()) : r;
        ray.set(V(px, py, 3), V(0, 0, -1)); const h = ray.intersectObject(molde)[0]; if (!h) continue;
        const b = mesh(esfera(q, 16, 10), mB, null, barroG, { cast: false }); b.position.copy(h.point); b.lookAt(h.point.clone().add(h.face.normal)); b.scale.set(1, 0.75, 0.14); } }
    const mP = std({ color: 0x241008, roughness: 0.15 });
    for (const [x0, x1, y1] of [[-0.35, -0.62, 0.22], [-0.15, -0.3, 0.36], [0.12, 0.02, 0.3], [0.34, 0.6, 0.18]]) {
      const p = []; for (let i = 0; i <= 4; i++) { const k = i / 4, x = lerp(x0, x1, k), y = lerp(0.82, y1, k); ray.set(V(x, y, 3), V(0, 0, -1)); const h = ray.intersectObject(molde)[0]; p.push(V(x, y, (h ? h.point.z : 0.6) + 0.05)); }
      mesh(tubo(p, t => 0.032 * (1 - 0.7 * t), 20, 6), mP, null, barroG, { cast: false }); }
  }
  const mBP = std({ color: 0x3a1c0c, roughness: 0.45 }), barroT = grupo(null, pu.torso);
  { const R = azar(1283); for (let i = 0; i < 38; i++) { const x = (R() - 0.5) * 0.36, y = 0.02 + R() * 0.3 + R() * R() * 0.25, z = 0.72 * Math.sqrt(Math.max(0.01, 0.305 ** 2 - x * x)) - 0.002; for (const s of [1, -1]) { const q = mesh(esfera(0.012 + R() * R() * 0.04, 10, 8), mBP, [x, y, s * z], barroT, { s: [1, 0.75, 0.18], cast: false }); q.rotation.y = Math.asin(clamp(x / 0.3, -1, 1)) * s; } } }
  const barroPu = v => { barroG.visible = barroT.visible = v; };
  const blanco = new THREE.Color(1, 1, 1);
  const azul = (k = 1) => mats.forEach(({ m, c, e }) => { m.color.copy(c).multiply(blanco.clone().lerp(new THREE.Color(0.5, 0.72, 1.0), k)); if (e) m.emissive.copy(e).add(new THREE.Color(0.003 * k, 0.018 * k, 0.05 * k)); });
  // dedos de nene más gorditos
  pu.brazos.forEach(b => b.mano.dedos.forEach(d => { d[0].scale.set(1.12, 1.12, 0.95); d.forEach(j => { const m = j.children.find(o => o.isMesh); m.geometry.computeBoundingBox(); const r = m.geometry.boundingBox.max.x; m.geometry = new THREE.CapsuleGeometry(r * 0.94, j.userData.L, 6, 14); m.geometry.rotateX(PI / 2); m.geometry.translate(0, 0, j.userData.L / 2); }); }));

  // ---------- ayudas ----------
  let mira = null;
  const C = (p0, p1, l0, l1, k, f = 40, f1 = f) => { mira = camara(cam, [{ p: p0, l: l0, f }, { p: p1, l: l1, f: f1 }], avance(clamp(k))); return mira; };
  const luz = (p, a, i = 9, color = 0xffd2b0) => ({ p, a, i, color });
  const rim = (p, i = 12, color = 0x9cc8ff) => ({ p, i, color });
  const W = (l, w, fin) => T.lineas[l][w][fin ? 2 : 1];
  const sube = (a, t, d = 0.3) => suave(a - 0.04, a + d, t);
  const golpe = (a, t) => { const u = t - a; return u > 0 ? Math.sin(Math.min(u, 1.2) * 9) * Math.exp(-u * 4.5) * suave(0, 0.14, u) : 0; };
  const campana = (a, b, t) => Math.sin(PI * clamp((t - a) / (b - a))) ** 2;
  const poner = (pj, x, y, z, ry = 0) => { pj.g.visible = true; pj.g.position.set(x, y, z); pj.g.rotation.set(0, ry, 0); };
  const brazo = (pj, i, p, o = {}) => { const s = i ? 1 : -1; pj.g.updateMatrixWorld(true); const q = pj.torso.worldToLocal(Array.isArray(p) ? V(...p) : p.clone()); pj.brazos[i].poner(q, { curva: 0.45, codo: [s * 0.14, -0.08, -0.02], ...o }); };
  const enMundo = (o, v = [0, 0, 0]) => { o.updateWorldMatrix(true, false); return mundo(o, v); };
  // el frasco asoma del bolsillo del delantal (lado derecho de cuadro); manosDelantal() lo tapa
  const frascoBolsillo = (k = 1) => { ab.g.add(frasco.g); frasco.g.visible = true; frasco.g.scale.setScalar(0.52); frasco.g.position.set(0.17, 1.02, 0.43); frasco.g.rotation.set(0.12, 0.25, -0.1); frasco.brillo(k); };

  const inicial = [pu, ab, ma].map(p => ({ p, cab: p.cab.position.clone(), torso: p.torso.position.clone() }));
  const base = (t = 0) => {
    pu.g.visible = co.g.visible = ab.g.visible = ma.g.visible = po.g.visible = false;
    for (const { p, cab, torso } of inicial) { p.g.quaternion.identity(); p.g.position.set(0, 0, 0); p.g.scale.setScalar(p === ma ? 0.95 : 1); p.cab.position.copy(cab); p.cab.rotation.set(0, 0, 0); p.torso.position.copy(torso); p.torso.rotation.set(0, 0, 0); p.torso.scale.set(1, 1, 1); p.patas?.forEach(q => q.poner(0, 0, 0, 0)); }
    pu.cara('neutra'); blanca(0); pu.reposo(); ab.brazos.forEach(b => b.ver(true)); ab.reposo(); ab.delantal(true); ab.cara('neutra'); ma.cara('neutra'); ma.reposo?.(); ma.sinTaza?.();
    pu.brazos.forEach(b => b.mano.g.scale.setScalar(1));
    co.g.quaternion.identity(); co.g.position.set(0, 0, 0); co.g.scale.setScalar(ESC); co.reposo(); lengua.scale.set(1, 1, 1); lengua.rotation.set(0, 0, 0); co.cuello.rotation.set(0, 0, 0); co.cab.rotation.set(0, 0, 0); co.torso.rotation.set(0, 0, 0); co.torso.position.set(0, 0.82, 0); co.cara();
    po.reposo(); po.g.scale.setScalar(1); po.g.rotation.set(0, 0, 0); po.g.position.set(0, -20, 0);
    extras.forEach(o => o.visible = false);
    sc.add(frasco.g, esco.g); frasco.g.visible = esco.g.visible = false; frasco.g.quaternion.identity(); frasco.g.scale.setScalar(1); frasco.nivel(1); frasco.brillo(1);
    esco.g.quaternion.identity(); esco.g.position.set(0, 0, 0); esco.g.scale.setScalar(1);
    azul(0.5); barroPu(true);
  };
  const util = { C, luz, rim, W, sube, golpe, campana, poner, brazo, extra, azul, barroPu, frascoBolsillo, enMundo, lerp, clamp, suave, ant, cam, mirar: () => mira };
  const ctx = { T, sc, cam, set, pu, co, ab, mama: ma, po, frasco, escoba: esco, base, brazos: brazo, util };

  const tomasA = [];
  // ---------- utilería propia de la primera parte ----------
  sc.add(cam);
  const basico = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  // viñeta redonda pegada a la cámara: cerradura (1a) y recuerdo (1b, 5b)
  const vineta = (r0, r1, aro) => { const t = textura(512, 512, c => { c.clearRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 256, r0, 256, 256, r1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, aro ? 'rgba(0,0,0,1)' : 'rgba(4,8,20,.93)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
      if (aro) { c.strokeStyle = '#6a5636'; c.lineWidth = 5; c.beginPath(); c.arc(256, 256, r1 + 3, 0, 7); c.stroke(); c.strokeStyle = 'rgba(190,160,100,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(256, 256, r1, 0, 7); c.stroke(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), basico({ map: t, transparent: true, depthTest: false, depthWrite: false })); m.material.userData.sinRealce = true; m.userData.noZ = true; m.renderOrder = 999; m.position.z = -0.3; m.frustumCulled = false; cam.add(m); return extra(m); };
  const cerradura = vineta(60, 74, true), recuerdo = vineta(50, 150, false);
  // miel pegoteada en las manos
  const mMiel = new THREE.MeshPhysicalMaterial({ color: 0xe8960c, emissive: 0x7a3c00, roughness: 0.05, clearcoat: 1 });
  const mieles = pu.brazos.map(() => { const g = grupo(null, sc); for (const [x, y, z, r] of [[0, 0, 0, 0.1], [-0.08, 0.09, 0, 0.055], [0.07, 0.11, 0, 0.05], [0.04, -0.08, 0, 0.065]]) mesh(esfera(r, 14, 10), mMiel, [x, y, z], g, { s: [1, 0.65, 1.2], cast: false }); mesh(tubo([V(0.02, -0.07, 0), V(0.025, -0.22, 0), V(0.025, -0.36, 0)], t => 0.028 - 0.016 * t, 8, 8), mMiel, null, g, { cast: false }); mesh(esfera(0.034, 10, 8), mMiel, [0.025, -0.37, 0], g, { cast: false }); return extra(g); });
  // 1a: miel estirada en las yemas: baño fino translúcido, hilos que se alargan y una lágrima en la punta
  const mGota = new THREE.MeshPhysicalMaterial({ color: 0xe88a06, emissive: 0x6a2800, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.74, depthWrite: false });
  const gLagrima = new THREE.LatheGeometry([[0.001, -1], [0.62, -0.78], [0.72, -0.35], [0.42, 0.3], [0.12, 1.1], [0.001, 1.5]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const chorros = mieles.map((g, n) => { while (g.children.length) g.remove(g.children[0]);
    return [[0, 0.01, 0.46, 0.015, 0], [-0.08, 0.1, 0.36, 0.01, 0.37], [0.07, 0.12, 0.3, 0.009, 0.71], [0.035, -0.02, 0.24, 0.008, 0.55]].map(([x, y, L, r, f]) => {
      const h = grupo([x, y, -0.03], g);
      mesh(esfera(0.022, 14, 10), mGota, [0, -0.012, 0], h, { s: [1.5, 0.9, 0.5], cast: false });
      const hilo = mesh(tubo([V(0, 0, 0), V(0.008, -L * 0.5, 0), V(0, -L, 0)], t => r * (1.2 - 0.95 * Math.sin(t * PI) ** 0.6), 16, 8), mGota, null, h, { cast: false });
      const gota = mesh(gLagrima, mGota, [0, -L, 0], h, { s: r * 1.25, cast: false });
      return { hilo, gota, L, f: f + n * 0.19 }; }); });
  const chorrear = tg => chorros.forEach(c => c.forEach(q => { const u = (tg * 0.55 + q.f) % 1, k = 0.5 + 0.7 * suave(0, 1, u); q.hilo.scale.y = k; q.gota.position.y = -q.L * k; }));
  // 1c: hilos finos de miel, en el espacio de las manos (x = de una mano a la otra, z = adelante)
  const mielF = extra(grupo(null, sc));
  { const hilo = (x, y, z, L, r) => { const h = grupo([x, y, z], mielF); h.userData.cae = true; mesh(tubo([V(0, 0, 0), V(0.006, -L * 0.5, 0), V(0, -L, 0)], t => r * (1 - 0.55 * Math.sin(t * PI)), 12, 6), mMiel, null, h, { cast: false }); mesh(esfera(r * 1.7, 10, 8), mMiel, [0, -L, 0], h, { s: [1, 1.5, 1], cast: false }); };
    for (const s of [-1, 1]) { hilo(s * 0.2, 0.13, 0.04, 0.34, 0.015); hilo(s * 0.17, 0.05, 0.13, 0.2, 0.011); }
    // hilos que se estiran de palma a palma
    for (const [y, z, pz] of [[0.2, 0.08, 0.07], [0.09, 0.11, 0.1]]) mesh(tubo([V(-0.07, y, z), V(0, y - pz, z + 0.01), V(0.07, y + 0.02, z)], t => 0.007, 14, 6), mMiel, null, mielF, { cast: false }); }
  // 4b: brazo de la abuela que sale por la rendija (manga de camisón + mano grande) y lengua de Coco
  const brazoAb = extra(grupo(null, sc)); { const manga = mesh(new THREE.BufferGeometry(), ab.brazos[1].mano.g.parent.children.find(o => o.isMesh && o.frustumCulled === false).material, null, brazoAb); manga.frustumCulled = false;
    const m = mano(arcilla('#d9a07a'), { tam: 0.86 }); brazoAb.add(m.g); const puno = mesh(new THREE.TorusGeometry(0.095, 0.04, 12, 32), std({ color: 0xbcae94, roughness: 0.9 }), null, brazoAb);
    brazoAb.poner = (H, F) => { const C2 = H.clone().lerp(F, 0.5).add(V(0, 0.08, 0.1)), d = F.clone().sub(C2).normalize(); manga.geometry.dispose(); manga.geometry = tubo([H, C2, F], t => 0.15 - 0.055 * t, 24, 16);
      m.g.position.copy(F).addScaledVector(d, -0.03); m.g.quaternion.setFromUnitVectors(V(0, 0, 1), V(0.1, -0.75, 0.65).normalize()); for (let i = 0; i < 5; i++) m.curvar(i, 0.22); puno.position.copy(F); puno.quaternion.setFromUnitVectors(V(0, 0, 1), d); }; }
  const lengua = co.mandibula.children.find(o => o.isGroup).children[1];
  lengua.material = lengua.material.clone(); lengua.material.color.set(0xff8a94); lengua.material.emissive.set(0x4a1418);
  // la otra Pulga (recuerdo): limpia, ojos negros, sonrisita quieta
  const otra = articular(pulga()); rostro(otra); sc.add(otra.g); extra(otra.g);
  // platos
  const pl1 = plato(), pl2 = plato(), perro = platoPerro(); for (const p of [pl1, pl2, perro]) { sc.add(p.g); extra(p.g); }
  // astillas
  const mAst = std({ color: 0xc89860, roughness: 0.7, emissive: 0x241406 });
  const astillas = Array.from({ length: 16 }, () => extra(mesh(new THREE.BoxGeometry(0.018, 0.09, 0.018), mAst, null, sc, { cast: false })));
  // Coco: patas sueltas para rascar
  trotar(co, 0, { desde: [0, 0, 0], hasta: [0, 0, 1], t0: 0, t1: 1 }); co.reposo();
  // ventana de 'frente' sin travesaños (cruzaban la cara de la abuela)
  set.grupos.frente.children.filter(m => m.isMesh && Math.abs(m.position.z + 0.24) < 0.01 && Math.abs(m.position.x - 1.6) < 0.01).forEach(m => { m.visible = false; });
  // huellas mojadas: mancha de agua sin borde, con grumos, que deja ver las tablas y brilla al sesgo (nada de filo claro: parecían calcomanías)
  const mojar = (img, seed) => textura(256, 384, x => { const R = azar(seed); x.clearRect(0, 0, 256, 384); x.filter = 'blur(6px)'; x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'destination-out'; x.filter = 'blur(7px)'; for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(0,0,0,${0.15 + R() * 0.45})`; x.beginPath(); x.arc(R() * 256, R() * 384, 4 + R() * 15, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over'; x.filter = 'blur(3px)'; const d = x.getImageData(0, 0, 256, 384).data;
    for (let i = 0, n = 0; i < 4000 && n < 70; i++) { const px = 20 + R() * 216, py = 20 + R() * 344, al = d[((py | 0) * 256 + (px | 0)) * 4 + 3]; if (al > 10 && al < 150) { n++; x.fillStyle = 'rgba(40,18,8,.6)'; x.beginPath(); x.arc(px, py, 1 + R() * 4, 0, 7); x.fill(); } } });
  set.grupos.adentro.children.filter(g => g.isGroup && g.children[0]?.luz).forEach(g => g.children.forEach((h, n) => {
    const [hu, lu] = h.children, tx = mojar(hu.material.map.image, 900 + n);
    hu.material = hu.material.clone(); hu.material.map = tx; hu.material.color.setRGB(0.3, 0.28, 0.3); hu.material.opacity = 0.96;
    lu.material = new THREE.MeshStandardMaterial({ color: 0x0a0604, roughness: 0.08, metalness: 0.1, map: tx, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 }); lu.material.userData.sinRealce = true;
    h.children.forEach(m => m.scale.set(0.7, 1, 0.7)); h.luz = () => {}; }));
  // piel de la abuela que se queda blanca (solo piel: las arrugas siguen marrones)
  const palidos = [], uPal = { value: 0 }; { const v = new Map(); ab.cab.traverse(o => { if (!o.isMesh || !o.material.color) return; const c = o.material.color, piel = o.material.userData.piel || (c.r > 0.4 && c.r > c.b * 1.6 && c.g > 0.15); if (!piel) return; let m = v.get(o.material);
    if (!m) { m = o.material.clone(); const antes = o.material.onBeforeCompile, clave = o.material.customProgramCacheKey;
      m.onBeforeCompile = (sh, r) => { antes?.call(m, sh, r); sh.uniforms.uPal = uPal; sh.fragmentShader = 'uniform float uPal;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.84,.86), .82*uPal);'); };
      m.customProgramCacheKey = () => 'pal' + (clave ? clave.call(o.material) : ''); v.set(o.material, m); palidos.push({ m, e: m.emissive.clone() }); } o.material = m; }); }
  const blanca = k => { uPal.value = k; palidos.forEach(({ m, e }) => { m.emissive.copy(e).multiplyScalar(1 - k).add(new THREE.Color(0.09 * k, 0.095 * k, 0.11 * k)); m.sheen = 0.25 * (1 - k); }); };
  // ojos amarillos y dedos de nena en el hueco de la colcha (8b)
  const H = A.HUECO, brillo = textura(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
  const ojosG = extra(grupo([H.x, 1.43, -1.6], sc));
  const ojosA = [-1, 1].map(s => { const g = grupo([s * 0.17, 0, 0], ojosG); mesh(esfera(0.075, 24, 16), basico({ color: new THREE.Color(3.2, 2.1, 0.15) }), null, g, { s: [1, 0.9, 0.4], cast: false, recv: false }); mesh(esfera(0.022, 12, 10), basico({ color: 0x100800 }), [0, 0, 0.036], g, { s: [0.75, 1.7, 0.5], cast: false }); mesh(esfera(0.012, 8, 6), basico({ color: new THREE.Color(3, 3, 2.6) }), [0.022, 0.025, 0.045], g, { cast: false });
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: new THREE.Color(1.4, 0.9, 0.08), opacity: 0.45, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); h.userData.noZ = true; h.scale.setScalar(0.36); g.add(h); return g; });
  const mDedo = std({ color: 0xedbb9c, roughness: 0.55, emissive: 0x2a1008 }), mUnia = std({ color: 0xf6d0bc, roughness: 0.25, emissive: 0x2a1410 });
  const cap = (r, L, p) => { const g = new THREE.CapsuleGeometry(r, L, 6, 14); g.rotateX(PI / 2); g.translate(0, 0, L / 2); return mesh(g, mDedo, null, p); };
  // cada dedo: nace adentro, apoya sobre el borde y se dobla hacia abajo por delante
  const dedosG = extra(grupo(null, sc)), dedos = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = H.x + s * (0.2 + i * 0.078), y = 1.675 - 0.012 * i * i, b = grupo([x, y, -1.46], dedosG), j = grupo([0, 0, 0.12], b); cap(0.034, 0.12, b); cap(0.031, 0.11, j); mesh(esfera(0.022, 10, 8), mUnia, [0, 0.022, 0.1], j, { s: [1, 0.5, 1.5], cast: false }); b.rotation.x = 0.08; j.rotation.x = 1.35; dedos.push({ b, j, s, i }); }
  for (const s of [-1, 1]) mesh(esfera(0.11, 20, 14), mDedo, [H.x + s * 0.32, 1.63, -1.53], dedosG, { s: [1.5, 0.6, 0.9] });

  // la cabeza de Pulga en la almohada (solo cabeza y pelo): de nuca en 7b, en 8a rueda hacia cámara con los ojos cerrados
  const enCama = pulga(); const cabCama = extra(grupo(null, sc)); cabCama.add(enCama.cab); enCama.cab.position.set(0, 0, 0); enCama.cara('aliviada');
  const cabezaCama = (g, h = 0) => { (enCama.cejas || []).forEach(c => { c.visible = g > 0.72; }); cabCama.visible = false;   // jurado 2ª vuelta: bajo la colcha solo hay un bulto, la cabeza se veía y desaparecía
     cabCama.position.set(lerp(2.96, 2.4, h), 1.72 - 0.5 * h * h, lerp(lerp(-2.46, -2.02, g), -2.36, h)); cabCama.scale.setScalar(0.64 - 0.3 * h * h); cabCama.rotation.set(0.5 * h, lerp(PI - 0.15, 0.05, 0.16 * suave(0, 0.5, g) + 0.68 * suave(0.42, 0.62, g) + 0.16 * suave(0.55, 1, g)), lerp(-1.15, -0.6, g) + 0.55 * h, 'YXZ'); };

  // peso que pasa lento de un pie al otro (0,35 Hz, en óvalo: nunca se clava del todo)
  const alma = (pj, tg, fase = 0, k = 1) => { const w = 2.2 * tg + fase; pj.torso.position.x += 0.024 * k * Math.sin(w); pj.torso.position.z += 0.02 * k * Math.cos(w); };

  // ---------- luz ----------
  const AZUL = (x, y, z, i = 12) => rim([x, y, z], i, 0x6ab0ff), NAR = (x, y, z, i = 10) => rim([x, y, z], i, 0xff9a48);
  const miraA = (p, x, y) => p.ojos.forEach(o => o.mirar(x, y));
  // bulto de la cama respirando; voz = envolvente de las palabras de la línea
  const voz = (l, tg, desde = 0) => T.lineas[l].reduce((s, [, a, b], i) => i < desde ? s : Math.max(s, campana(a - 0.05, b + 0.05, tg)), 0);

  // ---------- TOMAS 0a - 8b ----------
  tomasA.push(
    { id: '0a', en: [0, 0], foto: 0.35, pose: ({ tg, k }) => {
        const g1 = W(0, 1) + 0.05, g2 = W(0, 3) + 0.08, para = W(0, 6);
        poner(pu, -2.2, 0, 0.86, PI - 0.8); azul(0.85);
        // puño atrás y golpe seco en la puerta, dos veces
        const atras = (g, x = tg) => suave(g - 0.34, g - 0.14, x) * (1 - suave(g - 0.08, g, x)), pega = g => suave(g - 0.08, g, tg) * (1 - suave(g + 0.06, g + 0.22, tg));
        const a = Math.max(atras(g1), atras(g2), 1 - suave(0, g1 - 0.08, tg)), h = Math.max(pega(g1), pega(g2));
        brazo(pu, 1, V(-1.72, 2.0, 0.24).add(V(0.3 * a - 0.04 * h, 0.42 * a, 0.42 * a - 0.17 * h)), { curva: 1.3, codo: [0.3, -0.2, 0], dir: [0, 0.9, -0.4] });
        const eco = g => suave(g - 0.18, g + 0.04, tg) * (1 - suave(g + 0.08, g + 0.42, tg));
        pu.torso.rotation.x = 0.13 * Math.max(eco(g1), eco(g2)) - 0.08 * sigue(x => Math.max(atras(g1, x), atras(g2, x), 1 - suave(0, g1 - 0.08, x)), tg, 0.05, 0.16); alma(pu, tg, 3.6, 0.7); const m = suave(para, para + 0.4, tg); pu.cab.rotation.x = 0.24 * m; pu.cab.rotation.y = -0.74 + 0.12 * m; pu.cara('asustada', [-0.25, -0.4 * m]);
        poner(co, 0.02, 0, 1.4, PI - 0.75); co.cara(m > 0.5 ? 'alerta' : 'neutra', [0, -0.3 * m]); co.menear(tg, 0.3 * (1 - m)); co.orejas(m); co.cuello.rotation.x = 0.35 * m; alma(co, tg, 1.2);
        // la figura ya está en la rendija en el cuadro 0, entra por la derecha y se frena en "abuela"
        const paso = clamp(tg / (para + 0.1)), ez = 1 - (1 - paso) ** 1.6, sombra = lerp(0.36, -0.11, ez);
        C([0.75, 2.2, 9.3], [0.1, 1.65, 7.5], [-1.25, 1.1, 0.4], [-1.42, 1.0, 0.3], k, 39);
        return { lugar: 'frente', sombra, sombraPaso: ez * 2.5 * PI, sombraAnda: 1 - suave(0.75, 1, paso), ov: [{ tipo: 'gancho' }], sub: 0.84, apert: 0.7, expo: 1.15, foco: cam.position.distanceTo(V(-1.4, 1.8, 0.4)), luzCara: luz([1.5, 3.2, 3.0], [-1.7, 2.0, 0.8], 5, 0x9cc8ff), borde: [AZUL(-4.0, 3.4, 1.8, 13), NAR(-1.5, 0.5, 0.9, 5)] }; } },
    { id: '0b', en: [0, 7], foto: 0.8, pose: ({ t, tg, k }) => {
        const cont = W(0, 9), mi = W(0, 11), aca = W(0, 15);
        const m = suave(mi + 0.15, aca + 0.1, tg), luzR = sube(cont - 0.15, tg, 0.5);
        // oreja apoyada: la cara de tres cuartos, la sien contra la madera
        const salta = sube(W(0, 16) - 0.08, tg, 0.14); // al oír "acá" despega la oreja de un tirón
        poner(pu, -1.5, 0, 0.53 + 0.14 * salta, 1.55 - 0.5 * m); azul(0.35);
        pu.cab.rotation.set(0.03 - 0.14 * salta, -0.1 + 0.2 * m, -0.27 + 0.17 * m + 0.16 * salta);
        caraEn(pu, t, [[0, 'concentrada'], [cont - W(0, 7), 'preocupada'], [mi - W(0, 7) + 0.35, 'enormes', { dur: 0.6 }]], { mira: [0, 0] });
        miraA(pu, lerp(-0.45, 0.3, m), lerp(-0.35, 0.0, m)); alma(pu, tg, 0.6);
        brazo(pu, 1, V(-1.25, 1.65 - 0.09 * suave(cont - 0.2, aca, tg), 0.08), { curva: 1.0, codo: [-0.3, -0.2, 0], dir: [0.1, 1, -0.2] });
        const p = V(-1.52, 2.22, 0.68);
        C([2.6, 2.4, 1.9], [1.6, 2.3, 1.4], [-1.4, 2.0, 0.25], [-1.45, 2.1, 0.3], k, 37);
        return { lugar: 'frente', sombra: -0.11, apert: 1.4, expo: 0.98, foco: cam.position.distanceTo(p) - 0.45, luzCara: luz([-1.1, 0.35, 2.3], [-1.5, 2.1, 0.6], 2 + 10 * luzR, 0xff9a40), borde: [AZUL(-3.6, 3.4, 1.2, 11), NAR(-0.4, 1.0, 0.5, 3 + 6 * luzR)] }; } },
    { id: '1a', en: [1, 0], foto: 0.75, pose: ({ t, tg, k }) => {
        const le = W(1, 2), miel = W(1, 5);
        poner(pu, -1.25, 0, 2.55, PI); azul(0.5); const e = sube(miel - 0.25, tg, 0.3);
        caraEn(pu, t, [[0, 'miedo'], [le - W(1, 0) - 0.05, 'grito']], { mira: [0, 0.05] }); hablar(pu, tg, T, 1, 2, 9, { fuerza: 2.1 });
        pu.cab.rotation.set(-0.04 + 0.05 * Math.sin(tg * 5), 0.06 * Math.sin(tg * 2.2), 0); alma(pu, tg, 2); pu.torso.rotation.x = 0.07 * e;
        for (const [i, s] of [[0, -1], [1, 1]]) { mieles[i].visible = e > 0.05; const q = V(-1.25 - s * lerp(0.55, 0.29, e), lerp(0.9, 1.68, e), lerp(2.4, 1.62, e)); brazo(pu, i, q, { curva: 0.9, codo: [s * 0.3, -0.25, 0], dir: [0, 1, -0.1], giro: 0 }); mieles[i].position.copy(q).add(V(s * 0.12, 0.19, -0.24)); }
        chorrear(tg); cerradura.visible = true; cerradura.position.y = 0.012;
        C([-1.18, 2.22, 0.12], [-1.25, 2.12, 0.45], [-1.25, 2.07, 2.2], [-1.25, 2.03, 2.2], k, 52);
        return { lugar: 'frente', matas: 0, apert: 0.5, expo: 1.2, foco: cam.position.distanceTo(V(-1.25, 2.1, 1.95)), luzCara: luz([-0.4, 2.8, 0.4], [-1.25, 2.1, 2.2], 7, 0xffb870), borde: [AZUL(-3.0, 3.6, 4.0, 14), AZUL(0.6, 3.0, 3.8, 10)] }; } },
    { id: '1b', en: [1, 9], foto: 0.75, pose: ({ tg, k }) => {
        const quiere = W(1, 11), lugar = W(1, 13);
        const comp = suave(quiere - 0.2, lugar + 0.05, tg), nace = suave(quiere + 0.1, lugar + 0.25, tg);
        po.g.visible = comp < 0.97; po.g.position.set(5.5, 0, 2.2); po.g.rotation.y = -0.95; po.ojos(0); po.sonreir(0); po.respirar(tg); po.comprimir(comp); po.borde(2.4); po.g.scale.setScalar(0.95);
        if (nace > 0.03) { poner(otra, 5.5 - 0.5 * nace, 0, 2.2 + 0.4 * nace, -0.85); otra.g.scale.set(1 + 0.5 * (1 - nace), 0.12 + 0.88 * nace, 1 + 0.5 * (1 - nace)); otra.cara(tg > lugar - 0.25 ? 'sorpresa' : 'aliviada'); if (tg > lugar - 0.25) otra.cara('neutra'); otra.cab.rotation.set(0.16 * (1 - nace) - 0.06, 0.1, 0.1 * nace); }
        recuerdo.visible = true;
        C([0.9, 2.3, 6.1], [1.6, 2.2, 5.4], [5.3, 1.75, 2.3], [5.25, 1.9, 2.35], k, 40);
        return { lugar: 'frente', matas: 0.9, viento: 1.5, destello: 0.5 * (1 - suave(W(1, 9) - 0.06, W(1, 9) + 0.25, tg)), apert: 1.2, expo: 1.25, bloom: 0.25, foco: cam.position.distanceTo(V(5.2, 1.9, 2.4)), luzCara: luz([2.6, 3.4, 5.6], [5.2, 2.0, 2.5], 7 * nace + 1, 0x9cc8ff), borde: [AZUL(7.4, 3.8, 0.6, 22), AZUL(4.4, 3.6, -0.4, 16)] }; } },
    { id: '1c', en: [1, 14], foto: 0.4, pose: ({ t, tg, k }) => {
        const dame = W(1, 14), otraPal = W(1, 15);
        poner(pu, -1.35, 0, 0.9, 2.05); azul(0.6);
        const g = suave(otraPal - 0.12, otraPal + 0.02, tg), atras = campana(otraPal - 0.4, otraPal - 0.04, tg);
        caraEn(pu, t, [[0, 'puchero'], [otraPal - dame - 0.05, 'grito']], { mira: [0.1, 0.1] }); hablar(pu, tg, T, 1, 14, 16, { fuerza: 1.4 });
        pu.torso.rotation.x = -0.08 * atras + 0.1 * g; pu.cab.rotation.set(-0.1 * (1 - g), 0.22, 0.04);
        const fr = V(Math.sin(2.05), 0, Math.cos(2.05)), lado = V(Math.cos(2.05), 0, -Math.sin(2.05));
        // súplica: dos manos separadas, palma contra palma, dedos hacia arriba, delante del pecho
        const centro = V(-1.35, 1.34 + 0.06 * g, 0.9).addScaledVector(fr, 0.66 - 0.08 * atras + 0.2 * g);
        pu.g.updateMatrixWorld(true);
        const punta = [];
        for (const [i, s] of [[0, -1], [1, 1]]) { pu.brazos[i].mano.g.scale.setScalar(0.72); const q = centro.clone().addScaledVector(lado, s * 0.125); brazo(pu, i, q, { curva: 0.04, codo: [s * 0.3, -0.16, 0.04], dir: [-s * 0.12, 1, 0.16], giro: -s * PI / 2 }); punta.push(q); }
        mielF.visible = true; mielF.position.copy(centro); mielF.rotation.y = 2.05;
        mielF.children.forEach((m, i) => { if (m.userData.cae) m.scale.y = 0.55 + 0.45 * suave(0, 1, t * 1.3 - 0.07 * i); });
        C([1.9, 2.4, 1.45], [1.35, 2.2, 1.12], [-1.05, 1.74, 0.6], [-1.05, 1.76, 0.56], k, 44);
        return { lugar: 'frente', apert: 1.2, expo: 1.15, foco: cam.position.distanceTo(V(-0.9, 1.7, 0.65)), luzCara: luz([0.6, 2.8, 2.2], [-1.3, 2.1, 0.9], 5, 0xffc890), borde: [AZUL(-3.4, 3.2, 2.4, 12), NAR(0.0, 1.2, 0.4, 7)] }; } },
    { id: '2a', en: [2, 0], foto: 0.8, pose: ({ tg, k }) => {
        const abre = W(2, 3), tira = golpe(abre, tg) + 0.9 * suave(abre - 0.1, abre + 0.1, tg);
        poner(ab, -0.8, 0, -2.98, 0.08); ab.cara('asustada', [0.4 * sube(abre - 0.15, tg), 0]); ab.cab.rotation.set(-0.05, 0.28 * sube(abre - 0.15, tg) - 0.1, 0);
        for (const [i, s] of [[0, -1], [1, 1]]) brazo(ab, i, V(-0.8 + s * 0.82, 1.65, -3.38), { curva: 0.15, codo: [s * 0.25, -0.12, -0.05], dir: [s * 0.4, -1, 0] });
        C([1.15, 2.85, 3.2], [0.45, 2.75, 1.9], [-0.55, 2.15, -3.3], [-0.45, 2.35, -3.3], k, 38);
        return { cadena: 1, puerta: 0.05 * tira, apert: 1.2, expo: 1.05, foco: cam.position.distanceTo(V(-0.5, 2.5, -2.9)), luzCara: luz([-1.4, 3.6, 0.4], [-0.6, 2.4, -3.0], 4, 0xffb870), borde: [NAR(-2.8, 3.4, -2.6, 9), AZUL(1.6, 3.4, -3.0, 9)] }; } },
    { id: '2b', en: [2, 4], foto: 0.75, pose: ({ t, tg, k }) => {
        const nieta = W(2, 5), m = sube(nieta - 0.1, tg, 0.25) * (1 - sube(W(2, 10) - 0.1, tg, 0.3));
        poner(ab, -0.8, 0, -2.9, -0.35);
        caraEn(ab, t, [[0, 'asustada'], [nieta - W(2, 4), 'seria']], { mira: [0, 0] }); hablar(ab, tg, T, 2, 4, 13, { fuerza: 0.9 });
        miraA(ab, lerp(-0.1, 0.75, m), -0.05 * m); ab.cab.rotation.set(0.08, -0.22 + 0.3 * m, 0.08);
        alma(ab, tg, 1); brazo(ab, 1, V(-0.35, 2.15 + 0.07 * m, -2.35), { curva: 0.9, codo: [0.35, -0.3, 0], dir: [-0.6, 0.6, 0] });
        C([1.0, 2.9, 1.5], [0.4, 2.8, 0.55], [-0.75, 2.5, -2.9], [-0.78, 2.6, -2.9], k, 36);
        return { cadena: 1, apert: 1.8, expo: 1.0, foco: cam.position.distanceTo(V(-0.75, 2.75, -2.4)), luzCara: luz([-1.9, 3.2, -0.6], [-0.8, 2.7, -2.8], 3.5, 0xffb060), borde: [NAR(-2.6, 3.4, -3.2, 10), AZUL(0.8, 3.4, -3.3, 8)] }; } },
    { id: '3a', en: [3, 0], foto: 0.75, pose: ({ tg, k }) => {
        const fr = W(3, 5), del = W(3, 10);
        poner(ab, 1.18, 0.62, -1.35, 0.06); ab.cara('seria', [0, -0.3]); ab.cab.rotation.set(0.12, 0.2 * Math.sin((tg - W(3, 0)) * 1.4), 0);
        frascoBolsillo(1 + 2.4 * campana(fr - 0.15, fr + 0.75, tg)); frasco.g.scale.setScalar(0.62); frasco.g.position.set(0.16, 1.05, 0.46); frasco.luz.intensity = 2.5 * campana(fr - 0.15, fr + 0.75, tg);
        const tapa = sube(del - 0.3, tg, 0.35);
        const pFr = enMundo(ab.g, [0.18, 1.33, 0.68]), rep = enMundo(ab.g, [0.66, 1.34, 0.2]);
        brazo(ab, 1, rep.lerp(pFr, tapa).add(V(0, 0, 0.18 * campana(del - 0.3, del + 0.05, tg))), { curva: lerp(0.35, 1.2, tapa), codo: [0.34, -0.2, 0], dir: [lerp(0.1, -1, tapa), lerp(-1, -0.35, tapa), 0.25] });
        alma(ab, tg, 0.4);
        poner(pu, 0.18, 0.14 + 0.05 * campana(fr - 0.4, fr + 0.4, tg), 1.15, PI + 0.6); azul(0.8); const asoma = suave(fr - 0.3, del + 0.2, tg); pu.cab.rotation.set(-0.12 - 0.05 * asoma, -0.12, 0.09 * asoma); pu.cara('curiosa', [0.2, 0.1]); alma(pu, tg, 2.6);
        brazo(pu, 1, V(0.75, 1.42 + 0.06 * asoma, 0.22), { curva: 0.8, codo: [0.3, -0.2, 0], dir: [0, 0.3, -1] });
        C([0.55, 3.15, 7.6], [1.15, 2.75, 5.6], [0.95, 2.2, -0.6], [1.15, 2.1, -1.0], k, 38);
        return { lugar: 'frente', ov: tg - W(3, 0) < 2.5 ? [{ tipo: 'carta', l1: 'NADIE SE ANIMÓ', l2: 'A ELEGIR' }] : [], sub: 0.83, apert: 0.8, expo: 1.08, foco: cam.position.distanceTo(V(1.2, 2.2, -1.0)), luzCara: luz([0.4, 2.6, -0.4], [1.25, 2.0, -1.3], 1.6, 0xffb060), borde: [AZUL(-2.8, 3.4, 2.2, 11), NAR(2.9, 3.4, -2.2, 8)] }; } },
    { id: '3b', en: [3, 11], foto: 0.85, pose: ({ tg, k }) => {
        const pero = W(3, 11), dos = W(3, 13), platos = W(3, 14);
        const P1 = V(-2.5, 1.4, 0.3), P2 = V(-1.75, 1.4, 0.42);
        const baja = suave(pero + 0.05, dos + 0.08, tg), q = V(-1.5, 2.05, -0.05).lerp(P2, baja); q.y += 0.2 * Math.sin(PI * baja);
        const sale = suave(dos + 0.22, dos + 0.6, tg);
        pl1.g.visible = pl2.g.visible = true; pl1.g.position.copy(P1); pl2.g.position.copy(q); pl1.g.scale.setScalar(0.92); pl2.g.scale.setScalar(0.92);
        const h = suave(platos - 0.2, platos + 0.1, tg); pl1.humo(tg, 0.5 + 0.9 * h); pl2.humo(tg + 1.3, 0.2 * baja + 1.2 * h);
        poner(ab, -1.25, 0, -0.75, -0.25); ab.cara('quieta'); ab.cab.rotation.set(0.28, -0.1, 0); ab.torso.rotation.x = 0.16;
        brazo(ab, 0, q.clone().add(V(0.28, 0.08, -0.12)).lerp(V(-1.6, 1.85, -0.45), sale), { curva: 1.0, codo: [-0.35, -0.15, 0.05], dir: [-0.8, -0.35, 0.45] });
        frascoBolsillo(1);
        C([-1.55, 4.5, 3.9], [-1.75, 4.15, 3.0], [-1.95, 1.55, 0.15], [-2.05, 1.45, 0.25], k, 38);
        return { apert: 1.2, expo: 0.92, foco: cam.position.distanceTo(P2), luzCara: luz([0.4, 4.2, 1.6], P2.toArray(), 3, 0xffd0a0), borde: [NAR(-3.2, 3.0, -1.4, 8), AZUL(-0.2, 2.6, -0.8, 6)] }; } },
    { id: '4a', en: [4, 0], foto: 0.85, pose: ({ tg, k }) => {
        const rasca = W(4, 3), ella = W(4, 4), abre = W(4, 5);
        // parado en dos patas contra la puerta
        const ry = PI + 0.25, up = -0.62, baseP = V(-1.3, 0, 0.72), piv = V(0, 0, -0.5 * ESC);
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(up, ry, 0, 'YXZ')), ancla = piv.clone().applyAxisAngle(V(0, 1, 0), ry).add(baseP);
        co.g.visible = true; co.g.quaternion.copy(q); co.g.position.copy(ancla.sub(piv.clone().applyQuaternion(q)));
        const ritmo = tg < rasca - 0.35 ? 9 : 16, w = Math.sin(tg * ritmo), fin = 1 - 0.75 * suave(abre, abre + 0.3, tg);
        co.cuatro[0].q.rotation.x = -0.75 - 0.5 * w * fin; co.cuatro[1].q.rotation.x = -0.75 + 0.5 * w * fin;
        co.cuello.rotation.x = 0.35; co.cab.rotation.y = 0.45 * (1 - suave(abre, abre + 0.3, tg)); co.cara(tg > abre ? 'alerta' : 'neutra', [0, 0.3]); co.boca(0.45); co.mandibula.rotation.x = 0.55 * (0.35 + 0.2 * Math.abs(w)); co.menear(tg, 0.9); alma(co, tg, 0.5); co.cuello.rotation.x += 0.07 * Math.sin(2.4 * tg);
        const R2 = azar(41); astillas.forEach((m, i) => { const u = ((tg * 1.9 + R2()) % 1), a = R2() * 2 - 1, v = R2(); const on = tg > rasca - 0.2 && tg < abre; m.visible = on; m.position.set(-1.3 + a * (0.25 + 0.8 * u), 1.0 + v * 0.5 + 0.9 * u - 2.1 * u * u, 0.1 + 0.5 * u * R2()); m.rotation.set(u * 9 * a, u * 5, u * 7 + a); });
        const o = suave(ella, abre + 0.35, tg);
        C([2.1, 0.9, 3.0], [1.35, 1.0, 2.5], [-1.55, 1.15, 0.6], [-1.4, 1.35, 0.4], k, 40);
        return { lugar: 'frente', cadena: 1, puerta: 0.2 * o, apert: 1.2, expo: 1.15, foco: cam.position.distanceTo(V(-1.25, 1.1, 0.4)), luzCara: luz([1.4, 2.6, 2.0], [-1.3, 1.1, 0.5], 5, 0x9cc8ff), borde: [AZUL(-3.4, 2.4, 1.8, 12), NAR(0.2, 2.2, 0.5, 7)] }; } },
    { id: '4b', en: [4, 7], foto: 0.85, pose: ({ tg, k }) => {
        const cad = W(4, 7), le = W(4, 11), lame = W(4, 12);
        poner(ab, -0.86, 0, -0.8, 0.05);
        const baja = suave(cad, le - 0.05, tg), l = sube(le, tg, 0.3), lam = Math.sin((tg - le) * 9) * l;
        ab.cara(tg > lame ? 'sonrisa' : 'asustada', [0.1, -0.5 * baja]); ab.cab.rotation.set(0.16 * baja, 0.05, -0.04);
        alma(ab, tg, 1.5, 0.8);
        // un solo brazo: nace en la rendija y baja; los otros dos no se ven (atravesaban la puerta y el marco)
        ab.brazos.forEach(b => b.ver(false));
        const mano = V(-0.68, 1.7, -0.3).lerp(V(-0.62, 1.3, 0.34), baja); mano.y += 0.025 * lam;
        brazoAb.visible = true; brazoAb.poner(V(-0.82, 1.9, -0.74), mano);
        // Coco de perfil: la lengua llega justo a los dedos
        poner(co, 0, 0, 0.5, -1.25); co.cuello.rotation.x = -0.1 + 0.08 * lam; co.cab.rotation.set(-0.12 * l + 0.1 * lam, 0.12, 0); co.cara('neutra', [0, 0.5]); co.boca(0.2 + 0.6 * l * (0.75 + 0.25 * lam)); co.menear(tg, 0.4 + 1.4 * l);
        lengua.scale.set(1.35, 1, 1 + l * (0.22 + 0.22 * lam)); lengua.rotation.x = -l * (0.12 + 0.3 * lam);
        // el apoyo se calcula con la cabeza sin el lengüeteo: si no, el cuerpo entero iba y venía
        const cx = co.cuello.rotation.x, hx = co.cab.rotation.x; co.cuello.rotation.x = -0.1; co.cab.rotation.x = -0.12 * l;
        const boca = co.mandibula.rotation.x; co.boca(0.2 + 0.45 * l); co.g.updateMatrixWorld(true); const pico = enMundo(co.mandibula, [0, 0.0, 0.43]); co.mandibula.rotation.x = boca; co.cuello.rotation.x = cx; co.cab.rotation.x = hx;
        const llega = suave(cad + 0.1, le + 0.05, tg), meta = V(-0.49, 1.18, 0.4);
        co.g.position.x += (meta.x - pico.x) + 0.35 * (1 - llega); co.g.position.z += meta.z - pico.z;
        C([1.45, 2.35, 4.3], [0.95, 2.1, 3.55], [-0.35, 1.72, 0.1], [-0.42, 1.55, 0.2], k, 38);
        return { lugar: 'frente', cadena: 1, puerta: 0.22, sub: 0.87, apert: 0.9, expo: 1.15, foco: cam.position.distanceTo(V(-0.55, 1.4, 0.35)), luzCara: luz([0.9, 2.6, 1.9], [-0.55, 1.4, 0.3], 6, 0xffb870), borde: [AZUL(-2.8, 2.8, 2.0, 11), AZUL(1.6, 2.2, 1.8, 7)] }; } },
    { id: '5a', en: [5, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const bl = W(5, 4), e = sube(bl - 0.2, tg, 0.5), pal = suave(tg - t + 0.05, tg - t + 0.5, tg);
        poner(ab, -0.68, 0, -0.9, 0.05); blanca(pal);
        ab.cara(tg > bl - 0.15 ? 'asustada' : 'seria', [0, -0.15]); if (e > 0.02) { ab.ojos.forEach(o => { o.abrir(1.25 + 0.2 * e); o.mirar(0, -0.05); }); for (const m of Object.values(ab.bocas)) m.visible = false; ab.bocas.asustada.visible = true; }
        ab.ojos.forEach(o => o.g.scale.setScalar(1 + 0.22 * e)); ab.cab.rotation.set(-0.08 * e, 0.06, 0.03); alma(ab, tg, 2.4, 0.8);
        co.g.visible = false;
        const rap = clamp(k * 1.25);
        C([-0.25, 2.85, 3.3], [-0.5, 2.72, 1.95], [-0.65, 2.65, -0.9], [-0.66, 2.72, -0.9], rap, 36);
        return { lugar: 'frente', cadena: 1, puerta: 0.22, farol: 1 - 0.92 * e, apert: 1.6, expo: 1.1, foco: cam.position.distanceTo(V(-0.65, 2.75, -0.4)), luzCara: luz([0.4, 3.0, 1.6], [-0.65, 2.75, -0.8], 3.5, new THREE.Color(0xffa860).lerp(new THREE.Color(0xcfe4ff), e).getHex()), borde: [AZUL(-2.6, 3.2, 1.0, 9), AZUL(0.8, 3.0, 0.6, 6 + 6 * e)] }; } },
    { id: '5b', en: [5, 5], foto: 0.85, pose: ({ tg, k }) => {
        const sin = W(5, 8), f = suave(sin - 0.25, sin + 0.25, tg);
        perro.g.visible = true; perro.g.position.set(-0.05, 0, 1.45); perro.g.scale.setScalar(1.05);
        recuerdo.visible = true;
        C([0.75, 3.6, 5.0], [0.35, 2.7, 3.9], [-0.75, 0.9, 0.9], [-0.25, 0.25, 1.35], k, 40);
        return { silla2: 0, apert: 2.6, expo: 1.0, farol: 0.8, foco: lerp(cam.position.distanceTo(V(-1.05, 1.3, 0.8)), cam.position.distanceTo(V(-0.05, 0.15, 1.5)), f), luzCara: luz([1.2, 3.4, 2.4], [-0.1 - 0.9 * (1 - f), 0.3, 1.4], 3 + 5 * f, 0xcfe4ff), borde: [AZUL(-2.6, 2.2, 2.4, 9), AZUL(1.6, 1.8, 0.0, 7)] }; } },
    { id: '6a', en: [5, 9, 1], foto: 0.85, pose: ({ tg, k, t0 }) => {
        const suelta = suave(t0 + 0.12, t0 + 0.42, tg), abre = suave(t0 + 0.4, W(6, 0) + 0.15, tg);
        poner(ab, 0.98, 0, -2.75, -0.75); ab.cara('asustada', [0, 0]); ab.cab.rotation.set(0.14 * suelta, -0.15, 0); alma(ab, tg, 0.2);
        brazo(ab, 0, V(0.3, 2.5, -3.08).lerp(V(0.52, 2.16, -2.75), suave(t0 + 0.2, t0 + 0.6, tg)), { curva: 0.7, codo: [-0.3, -0.25, 0], dir: [-1, 0.1 - 0.5 * suelta, -0.4] });
        frascoBolsillo(1);
        C([0.35, 2.85, 2.1], [0.05, 2.7, 1.1], [0.55, 2.3, -3.2], [0.25, 2.3, -3.2], k, 40);
        return { cadena: 1 - suelta, puerta: 0.55 * abre, llama: 0.6 * suelta * (0.6 + 0.4 * Math.sin(tg * 13)), viento: 1.5, apert: 1.2, expo: 1.1, foco: cam.position.distanceTo(V(0.3, 2.4, -3.1)), luzCara: luz([-1.4, 3.4, -0.6], [0.4, 2.4, -3.1], 3, 0xffb870), borde: [AZUL(-1.6, 3.2, -4.6, 12), NAR(2.4, 3.2, -2.4, 7)] }; } },
    { id: '6b', en: [6, 0], foto: 0.8, pose: ({ tg, k, t0 }) => {
        const silla = W(6, 2), para = t0 + 1.5;
        poner(pu, -1.12, 0, -3.7, 0.25); azul(0.7); pu.cara('asustada'); pu.cab.rotation.set(0.06, -0.38 * sube(silla - 0.1, tg, 0.4) + 0.75 * sube(W(6, 7) - 0.2, tg, 0.4), 0);
        poner(co, -0.45, 0, -2.45, -0.3); co.cara('alerta'); co.orejas(0.6 + 0.4 * sube(para, tg, 0.15)); co.menear(tg, 0.15);
        alma(pu, tg, 0.9, 0.8); alma(co, tg, 2.2); co.cuello.rotation.x = 0.12 * suave(silla - 0.2, silla + 0.5, tg) + 0.03 * Math.sin(2 * tg); co.cab.rotation.z = 0.12 * sube(para + 0.1, tg, 0.5);
        const e = sube(silla - 0.15, tg, 0.5);
        C([-0.5, 4.5, -6.6], [-0.5, 4.25, -6.05], [-0.3, 1.4, -0.8], [-0.08, 0.9, 0.1], k, 50, 47);
        // se balancea fuerte y se clava inclinada, en seco
        return { puerta: 1, silla2: 1, sillaAmp: 0.27, sillaT: (2.5 * PI) / 3.6 - 2 * PI / 3.6 + Math.min(0, tg - para), llama: 0.8 * campana(para - 0.05, para + 0.5, tg), viento: 1, apert: 0.9 + 1.0 * e, expo: 1.02, foco: lerp(7.5, cam.position.distanceTo(V(-1.05, 1.5, 0.9)), e), luzCara: luz([1.4, 4.4, 2.4], [-1.05, 1.4, 0.9], 2 + 7 * e, 0xffd0a0), borde: [AZUL(-2.2, 4.0, -5.4, 10), NAR(-2.4, 2.6, 1.8, 8), AZUL(2.6, 2.6, -1.0, 7)] }; } },
    { id: '7a', en: [7, 0], foto: 0.85, pose: ({ tg, k, t0 }) => {
        // huellas chicas, una por una, de la silla a la cama; a mitad de camino la colcha se sacude
        let n = 0; for (let i = 0; i < 7; i++) n += suave(t0 + 0.12 + i * 0.29, t0 + 0.24 + i * 0.29, tg);
        const salto = W(7, 4); cabezaCama(0);
        C([-0.75, 4.5, 3.4], [0.75, 4.3, 1.2], [-0.3, 0, 0.4], [1.05, 0.3, -1.4], k, 38);
        return { huellas: n, bulto: 1, patada: 1.3 * Math.max(0, golpe(salto, tg)), apert: 0.9, expo: 1.15, foco: cam.position.distanceTo(V(lerp(-0.3, 1.0, k), 0, lerp(0.3, -0.9, k))), luzCara: luz([-1.6, 2.6, 0.2], [0.4, 0, -0.3], 5, 0xcfe4ff), borde: [NAR(-2.4, 1.2, -1.0, 8), AZUL(2.6, 1.6, 0.8, 7)] }; } },
    { id: '7b', en: [7, 8], foto: 0.7, pose: ({ tg, k }) => {
        const vuel = W(7, 10, 1) - 0.05, quieto = suave(vuel - 0.15, vuel + 0.15, tg);
        cabezaCama(0);
        C([0.9, 3.6, 3.0], [1.7, 3.15, 2.0], [1.95, 1.0, -2.0], [2.25, 1.2, -2.4], k, 46);
        // respira marcado y se clava inflado en "vuelven"
        return { huellas: 7, bulto: 1, aire: 1.4 * Math.sin(PI / 2 + (Math.min(tg, vuel) - vuel) * 8.5), farol: 1 - 0.18 * quieto, apert: 1.2, expo: 1.08, foco: cam.position.distanceTo(V(2.2, 1.6, -2.2)), luzCara: luz([-1.6, 2.6, -1.4], [2.3, 1.5, -2.4], 5, 0xffd0a0), borde: [AZUL(3.4, 2.8, -1.2, 9), NAR(-0.6, 2.2, -2.6, 7)] }; } },
    { id: '8a', en: [8, 0], foto: 0.8, pose: ({ t, tg, k }) => {
        const v = W(8, 4), habla = voz(8, tg, 8), m = voz(8, tg, 3), fin = W(8, 8) - 0.08, dice = W(8, 7);
        const gira = suave(v - 0.35, dice - 0.25, tg), traga = suave(dice - 0.3, fin, tg), z = suave(dice - 0.2, fin, tg);
        cabezaCama(gira, traga);
        C([0.3, 2.25, 2.5], [2.08, 2.05, 1.7], [2.4, 1.5, -2.3], [2.45, 1.45, -1.55], k, 44, 36);
        // los últimos cuadros llegan a la cámara, la colcha y la luz con que arranca 8b
        const A1 = luz([0.8, 2.6, 0.4], [2.9, 1.6, -2.0], 2.4, 0xffc890), aire = lerp(0.7 * Math.sin(tg * 4.2), 0.39 * Math.sin(tg * 2.6), z);
        return { huellas: 7, farol: lerp(0.75, 1, z), bulto: lerp(0.94 + 0.16 * Math.max(habla, 0.6 * m), 1, z), aire, gira: Math.max(gira, z), hueco: 0.75 * suave(0.55, 1, traga), llama: 0.18 * habla * (1 - z), apert: 1.4, expo: 1.05, bloom: lerp(0.1, 0.22, z), foco: cam.position.distanceTo(V(2.7, 1.65, -2.0).lerp(V(H.x, 1.52, -1.4), z)),
          luzCara: z < 0.5 ? A1 : luz([1.0, 2.7, 0.4], [H.x, 1.6, -1.4], lerp(2.4, 3, z), 0xffc090), borde: [AZUL(lerp(3.4, 3.9, z), 2.8, lerp(-1.4, -1.0, z), 8), NAR(lerp(0.2, 0.9, z), lerp(1.8, 2.2, z), lerp(-2.4, -0.8, z), lerp(7, 6, z))] }; } },
    { id: '8b', en: [8, 8], foto: 0.85, pose: ({ tg, k }) => {
        const afu = W(8, 11), duende = W(8, 14), t0 = W(8, 8) - 0.06;
        const abre = suave(t0, t0 + 0.35, tg), senala = suave(afu - 0.25, afu + 0.2, tg), chico = suave(duende - 0.15, duende + 0.25, tg);
        ojosG.visible = true; ojosG.position.y = 1.43 + 0.012 * Math.sin(tg * 2.4) + 0.01 * voz(8, tg, 8);
        const guino = W(8, 9), parp = 1 - 0.97 * suave(guino - 0.04, guino + 0.07, tg) * (1 - suave(guino + 0.17, guino + 0.3, tg));
        ojosA.forEach((o, i) => { o.scale.set(1 + 0.08 * chico, suave(t0 + 0.05, t0 + 0.4, tg) * parp * lerp(1, 0.42, chico), 1); o.rotation.z = (i ? 1 : -1) * 0.28 * chico; });
        dedosG.visible = abre > 0.03; dedosG.position.y = -0.12 * (1 - abre);
        dedos.forEach(d => { const es = d.s > 0 && d.i === 0; const tamb = d.s < 0 ? campana(t0 + 0.75 + (3 - d.i) * 0.09, t0 + 1.2 + (3 - d.i) * 0.09, tg) : 0; d.b.rotation.set(es ? lerp(0.08, -0.62, senala) : 0.08 - 0.55 * tamb, es ? -0.3 * senala : 0, 0); d.j.rotation.x = es ? lerp(1.35, 0.06, senala) : 1.35 - 0.6 * tamb - 0.1 * campana(t0 + 0.2 + d.i * 0.08, t0 + 0.7 + d.i * 0.08, tg) * (d.s < 0 ? 1 : 0.5); d.b.scale.setScalar(es ? 1 + 0.08 * senala : 1); });
        C([2.08, 2.05, 1.7], [2.42, 1.72, 0.65], [2.45, 1.45, -1.55], [2.46, 1.5, -1.55], k, 36);
        return { huellas: 7, bulto: 1, respira: 0.6, gira: 1, hueco: 0.75 + 0.25 * abre, llama: 0.12 * senala, apert: 1.4, expo: 1.05, bloom: 0.22, foco: cam.position.distanceTo(V(H.x, 1.52, -1.4)), luzCara: luz([1.0, 2.7, 0.4], [H.x, 1.6, -1.4], 3, 0xffc090), borde: [AZUL(3.9, 2.8, -1.0, 8), NAR(0.9, 2.2, -0.8, 6)] }; } },
  );

  let b = { tomas: [], mitades: {}, escenas: {} };
  try { b = { ...b, ...(await import('./129_b.js')).default(ctx) }; } catch (e) { console.warn('129_b no cargó:', e.message); }
  const tomas = [...tomasA, ...b.tomas];
  cortes(T, tomas);
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [ab, 3.7, 1.9, 0.19], [co, 2.9, 0.4, 0.082]]);
  let escena = sc;
  return { get scene() { return escena; }, camera: cam, tomas, mitades: b.mitades || {}, cuadro(i, tg, q = tomas[i]) {
    const de = tomas[i], d = de.t1 - de.t0, t = tg - de.t0, k = clamp(t / d);
    base(tg); mira = null;
    if (q.cam) mira = camara(cam, q.cam, avance(k));
    sc.updateMatrixWorld(true);
    const o = q.pose({ t, tg, k, d, at: W, t0: de.t0 });
    // vida: respiración y cabeceo apenas
    for (const [p, s] of [[pu, 3], [ab, 7]]) if (p.g.visible && !o.quietos) vivo(p, tg, { semilla: s, cuanto: 0.6 });
    if (ab.g.visible) ab.respirar(tg);
    if (co.g.visible) { co.respirar(tg); co.cab.rotation.y += 0.05 * Math.sin(tg * 1.4); }
    parpadear(tg);
    const otra = o.escena ? (b.escenas || {})[o.escena] || o.escena : null;
    if (otra) { escena = otra.isScene ? otra : otra.scene || otra.sc; otra.estado?.(tg, o); }
    else { escena = sc; set.estado(tg, { lugar: 'adentro', ...o }); }
    o.despues?.();
    return { ov: [], sub: 0.8, ...o, id: de.id, foco: o.foco ?? (mira ? cam.position.distanceTo(mira) : 5), apert: o.apert ?? 1.6, expo: o.expo ?? 1.05, bloom: o.bloom ?? 0.1 };
  } };
}
