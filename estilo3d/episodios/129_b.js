// 129 ¿QUIÉN LLEGÓ ANTES? · tomas 9a a 20 (armador 2). export default (ctx) => { tomas, mitades, escenas }
import { THREE, V, mesh, grupo, caja, esfera, tubo, azar, clamp, lerp, suave, mergeGeometries } from '../lib/base.js';
import { caraEn, hablar, rostro, expresion } from '../lib/caras.js';
import { pombero } from '../lib/pombero.js';
import { pulga } from '../lib/reparto.js';
import { mama, coco } from '../lib/familia.js';
import { farolMano } from '../lib/abuela.js';
import { cocinaDia, casaDia, pastoDia } from '../lib/props_abuela.js';
import { ant, parpadeo } from '../lib/episodio.js';
import { caminar, senalar, articular } from '../lib/movimiento.js';

export default function (ctx) {
  const { T, sc, cam, set, pu, co, ab, po, frasco, escoba, brazos: brazo, util } = ctx;
  const { C, luz, rim, W, sube, golpe, campana, poner, extra, azul, frascoBolsillo, enMundo } = util;
  const PI = Math.PI, std = o => new THREE.MeshStandardMaterial(o);
  // manos de Pulga más chicas en 9a-10b: cerca de la cámara se veían gigantes
  const manitos = () => pu.brazos.forEach(b => b.mano.g.scale.setScalar(0.68));
  const colgando = (x, z, ry) => [-1, 1].forEach((s, i) => brazo(pu, i, V(x + s * 0.34 * Math.cos(ry) + 0.04 * Math.sin(ry), 0.88, z - s * 0.34 * Math.sin(ry) + 0.04 * Math.cos(ry)), { curva: 0.6 }));
  const dist = p => cam.position.distanceTo(Array.isArray(p) ? V(...p) : p);
  const NARANJA = (x = -2.8, z = -2.2, i = 9) => rim([x, 3.2, z], i, 0xff9a40), AZUL = (x = 2.8, z = -2.4, i = 10) => rim([x, 3.4, z], i, 0x7ab4ff);
  const calida = (p, i = 6) => luz(p, [0, 2, -0.6], i, 0xffc488);
  // adentro después de la huida: puerta abierta, sin cadena, huellas hasta la cama
  const ADENTRO = { lugar: 'adentro', puerta: 1, cadena: 0, huellas: 7, bulto: 1, sinSilla: true };

  // la silla 2 tapaba la acción en mis tomas: se apaga solo en las que piden sinSilla
  const silla2 = set.grupos.adentro.children.find(m => m.isGroup && Math.abs(m.position.x + 1.05) < 0.01 && Math.abs(m.position.z - 0.9) < 0.01);
  const estadoSet = set.estado; set.estado = (t, o) => { estadoSet(t, o); if (silla2) silla2.visible = !o?.sinSilla; };

  // ---------- utilería propia ----------
  // pies peludos sueltos (copia de los del Pombero) con su canilla, para bajar de la cama de a uno
  const vello = (() => { const R = azar(1291), L = []; for (let i = 0; i < 520; i++) { const a = R() * PI * 2, y = R(), r = 0.1; const p = V(Math.cos(a) * r, y, Math.sin(a) * r), q = p.clone().add(V(Math.cos(a) * 0.08, -0.17, Math.sin(a) * 0.08)); L.push(tubo([p, p.clone().lerp(q, 0.5).add(V(0, 0.02, 0)), q], t => 0.007 * (1 - t) + 0.0012, 5, 4)); } return mergeGeometries(L); })();
  const mVello = std({ color: 0x3a1e0a, roughness: 0.55, emissive: 0x0a0502 });
  const pieSuelto = i => {
    const g = extra(grupo(null, sc)), s = i ? 1 : -1;
    const pie = po.pies[i].clone(true); pie.position.set(0, 0, 0); pie.rotation.set(0, s * 0.12, 0); pie.scale.setScalar(1.05); g.add(pie);
    // hijos del pie del Pombero: planta, tobillo y 4 piezas por dedo (yema, punta, uña, vello)
    const dedos = [-0.155, -0.035, 0.062, 0.145, 0.22].map((x, j) => { const p = grupo([x * s * 0.75, -0.11, [0.47, 0.52, 0.505, 0.47, 0.42][j] - 0.19], null); return { p, x: (x - 0.045) * s }; });
    const partes = pie.children.slice(2, 22); dedos.forEach((d, j) => { pie.add(d.p); partes.slice(j * 4, j * 4 + 4).forEach(m => { d.p.add(m); m.position.sub(d.p.position); }); });
    const mata = mesh(vello, mVello, [0, -0.04, -0.01], g); mata.scale.set(1.15, 0.22, 1.15);
    const canilla = grupo(null, sc); extra(canilla);
    mesh(new THREE.CylinderGeometry(0.1, 0.085, 1, 20).translate(0, 0.5, 0), po.torso.children[0].material, null, canilla); mesh(vello, mVello, null, canilla);
    return (p, apoyo = 0, abre = 0) => {
      g.visible = canilla.visible = true; g.position.copy(p); pie.scale.set(1.05 * (1 + 0.14 * apoyo), 1.05 * (1 - 0.16 * apoyo), 1.05 * (1 + 0.1 * apoyo));
      const meneo = abre * Math.sin(PI * abre);
      dedos.forEach(d => { d.p.rotation.set(-0.5 * meneo, d.x * 3.2 * abre, 0); d.p.position.x = (d.x / s + 0.045) * s * 0.75 + d.x * 0.22 * abre; });
      const A = p.clone().add(V(0, 0.02, -0.02)), B = V(p.x - s * 0.08, 2.9, -2.25), d = B.sub(A);
      canilla.position.copy(A); canilla.scale.set(1, d.length(), 1); canilla.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    };
  };
  const pieI = pieSuelto(0), pieD = pieSuelto(1);

  const asoma = po.sombrero.clone(true); sc.add(asoma); extra(asoma); asoma.visible = false;
  // la cara que queda en sombra bajo el ala, con sus dos ojos
  const bajoAla = grupo(null, sc); extra(bajoAla);
  mesh(esfera(1, 24, 18), new THREE.MeshBasicMaterial({ color: 0x050302, fog: false }), null, bajoAla, { s: [0.33, 0.17, 0.24], cast: false });
  const ojosAla = [-1, 1].map(s => mesh(esfera(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.6, 0.2), fog: false }), [s * 0.13, 0.015, 0.225], bajoAla, { cast: false }));
  const colcha = set.grupos.adentro.children.find(m => m.isMesh && !m.frustumCulled);
  const inflar = k => { const P = colcha.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > 1.2) P.setY(i, 1.2 + (y - 1.2) * (1 + 0.55 * k)); } P.needsUpdate = true; colcha.geometry.computeVertexNormals(); };
  // la colcha (grilla 73x57 de set_abuela) descansa sobre el ala/copa del sombrero (h = su centro) y después resbala por encima y cae a los pies de la cama
  const resbalar = (h, e, k) => {
    const P = colcha.geometry.attributes.position, NU = 72, NV = 56, TOP = 2.05, BZ0 = -3.55, BZ1 = -1.5;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const n = j * (NU + 1) + i, u = i / NU, v = j / NV, s = v * (TOP + 0.62), d = Math.max(0, s - TOP) / 0.62;
      let x = P.getX(n), y = P.getY(n), z = P.getZ(n);
      const dx = x - h.x, q = Math.exp(-(((dx / 0.56) ** 2 + (d > 0 ? 0 : ((z - h.z) / 0.56) ** 2)) ** 2)) * suave(0, 0.35, e);
      if (d > 0) { const borde = h.y + 0.04; y = lerp(y, Math.max(y, borde), q * suave(0, 0.5, d)); z += 0.06 * q; }   // el borde queda apoyado en el ala
      else y = lerp(y, Math.max(y, h.y + 0.07 + 0.3 * Math.exp(-((dx * dx + (z - h.z) ** 2) / 0.09))), q);
      const kv = suave(0, 1, k * 1.7 - 0.7 * (1 - u));
      if (kv > 0) {
        const arruga = 0.16 * Math.abs(Math.sin(u * 11 + v * 6)) + 0.1 * Math.abs(Math.sin(v * 13 - u * 4));
        const tx = 0.35 + u * 1.15, tz = d > 0 ? BZ1 + 0.08 + 0.22 * d : BZ0 + Math.min(s, TOP), ty = d > 0 ? lerp(1.22, 0.12, d) : 1.22 + arruga;
        x = lerp(x, tx, kv); z = lerp(z, tz, kv); y = lerp(y, ty, kv) + 0.34 * Math.sin(PI * kv) * (1 - d);
      }
      P.setXYZ(n, x, y, z);
    }
    P.needsUpdate = true; colcha.geometry.computeVertexNormals();
  };
  // farol chico en el poste de la cama: la llama se acuesta hacia la puerta
  const vela = farolMano(), llamaV = vela.g.children[0].children.find(o => o.isGroup); sc.add(vela.g); extra(vela.g); vela.g.position.set(0.98, 2.22, -1.55); vela.g.scale.setScalar(0.8);
  const velaK = (a, tg) => { vela.g.visible = true; vela.llama(1.15, tg); llamaV.rotation.z += a * (1.3 + 0.1 * Math.sin(tg * 9)); llamaV.scale.x *= 1 + 0.5 * a; llamaV.scale.y *= 1.5 - 0.6 * a; vela.luz.intensity *= 0.6 - 0.2 * a; };
  // estante del que cuelga el farol
  mesh(caja(0.5, 0.07, 0.34, 0.02), std({ color: 0x3a2214 }), [0, -0.76, 0], vela.g);

  // miel en los dedos del Pombero: solo en UN dedo (el que levanta): baño brillante, gota que baja y destello
  const mMiel = new THREE.MeshPhysicalMaterial({ color: 0xb86a04, emissive: 0x1c0a00, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.82 });
  const falanges = po.brazos[1].m.dedos[1], punta = falanges.at(-1), miel = [];
  { const L = punta.userData.L; miel.push(extra(mesh(tubo([V(0, 0, L * 0.2), V(0, 0, L * 0.6), V(0, 0, L)], t => 0.06 + 0.008 * Math.sin(t * PI * 2), 10, 14), mMiel, null, punta, { cast: false })));
    miel.push(extra(mesh(esfera(0.057, 18, 14), mMiel, [0, 0, L + 0.015], punta, { cast: false }))); }
  // el mismo dedo con luz propia (si no, se pierde contra el ala) y un hilo de miel en la falange del medio
  { const f = falanges[1], L = f.userData.L; miel.push(extra(mesh(tubo([V(0, -0.06, 0), V(0, -0.075, L * 0.5), V(0, -0.06, L)], t => 0.014 + 0.012 * t, 10, 8), mMiel, null, f, { cast: false }))); }
  const luzDedo = extra(new THREE.PointLight(0xffc070, 0, 1.6, 1.5)); sc.add(luzDedo);
  const gota = extra(mesh(esfera(1, 14, 10), mMiel, null, punta, { cast: false }));
  const brilloM = extra(mesh(esfera(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.2, 2), fog: false }), [0.03, 0.08, punta.userData.L], punta, { cast: false }));
  // hilo y gotas que caen del dedo (en el mundo: siempre hacia abajo), sin punta encendida
  const chorro = grupo(null, sc); extra(chorro);
  const hilo = mesh(new THREE.CylinderGeometry(0.017, 0.007, 1, 10).translate(0, -0.5, 0), mMiel, null, chorro, { cast: false });
  const gotas = [0, 1, 2].map(() => mesh(esfera(1, 14, 10), mMiel, null, chorro, { cast: false }));
  miel[0].scale.set(0.8, 0.8, 1); miel[1].scale.setScalar(0.75);
  const conMiel = (k, tg) => { miel.forEach(m => m.visible = k > 0.02); gota.visible = brilloM.visible = false; chorro.visible = k > 0.02;
    po.g.updateMatrixWorld(true); chorro.position.copy(punta.localToWorld(V(0, -0.04, punta.userData.L * 0.95)));
    const largo = 0.2 + 0.1 * ((tg * 0.8) % 1); hilo.scale.y = largo;
    gotas[0].position.set(0, -largo, 0); gotas[0].scale.set(0.036, 0.052, 0.036);
    for (let n = 1; n < 3; n++) { const u = (tg * 0.9 + n * 0.5) % 1; gotas[n].position.set(0, -0.3 - 0.85 * u * u, 0); gotas[n].scale.set(0.03, 0.042 + 0.04 * u, 0.03); gotas[n].visible = u < 0.9; } };
  // la mano derecha con el índice arriba y los demás cerrados (después de todo lo demás del Pombero)
  const indiceArriba = (k, cab) => { const m = po.brazos[1].m; if (k <= 0) return;
    const z = V(-0.93, 0.08, 0.36).normalize(), y = V(0, 1, -0.15).normalize(); y.addScaledVector(z, -y.dot(z)).normalize(); const x = y.clone().cross(z);
    m.g.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), k);
    for (let j = 0; j < 5; j++) { const c = j === 1 ? 0.06 : 1.25; m.curvar(j, [lerp(0.1, c * 0.8, k), lerp(0.14, c * 1.1, k), lerp(0.1, c, k)]); } };
  // palma arriba, abierta o cerrada (llamar después de todo lo demás del Pombero)
  const palma = (i, cierra = 0, arriba = 1) => { const m = po.brazos[i].m; m.g.rotateZ(PI * arriba); for (let j = 0; j < 5; j++) m.curvar(j, [lerp(0.08, 0.85, cierra), lerp(0.14, 1.1, cierra), lerp(0.1, 1.0, cierra)]); };
  const elPombero = (x, y, z, ry = 0, tg = 0) => { po.g.visible = true; po.g.position.set(x, y, z); po.g.rotation.set(0, ry, 0); po.cab.rotation.set(0, 0, 0); po.respirar(tg); };

  // abrazo: la abuela atrás, Pulga pegada a su costado, de frente a `ry`
  const abrazo = (x, z, ry, tg, tiembla = 0) => {
    const h = (dx, y, dz) => V(x + dx * Math.cos(ry) + dz * Math.sin(ry), y, z - dx * Math.sin(ry) + dz * Math.cos(ry));
    const s = tiembla * 0.012 * Math.sin(tg * 4);
    poner(ab, x, 0, z, ry); frascoBolsillo(1); const P = h(-0.55 + s, 0, 0.6); poner(pu, P.x, 0, P.z, ry + 0.35);
    brazo(ab, 0, h(-0.85, 1.65, 0.75), { curva: 0.9, codo: [-0.25, -0.1, 0.1] });
    brazo(ab, 1, h(-0.25, 1.35, 0.85), { curva: 0.9, codo: [0.1, -0.25, 0.15] });
    brazo(pu, 1, h(-0.1, 1.2, 0.45), { curva: 1.0 }); brazo(pu, 0, h(-0.65, 1.15, 0.95), { curva: 1.0 });
  };

  rostro(pu).exp.alto13 = expresion({ sup: 1.34, cs: 0.13, ci: 0.26, w: 0.2, cv: -0.012, ab: 0.16, de: 0.3, le: 0.45, y: -0.03 });
  const pestana = std({ color: 0x1a0d08 });
  const cerrados = [pu, ab].flatMap(p => p.ojos.map(o => { const r = p === ab ? 0.19 : 0.22; return extra(mesh(tubo([V(-r * 0.8, r * 0.05, r * 0.82), V(0, -r * 0.2, r * 1.16), V(r * 0.8, r * 0.05, r * 0.82)], r * 0.09, 16, 6), pestana, null, o.g)); }));
  // silueta a contraluz: cuerpo azul casi negro, filo encendido; de dos caras para que el ala del sombrero exista
  const filo = (color, borde) => { const m = std({ color, roughness: 1, side: THREE.DoubleSide, fog: false });
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float f = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 4.0); totalEmissiveRadiance += vec3(${borde}) * f; }`); }; m.customProgramCacheKey = () => 'filo' + borde; return m; };
  const mCuerpo = filo(0x000000, '0.16,0.07,0.015'), mAla = filo(0x000000, '0.75,0.36,0.08');
  const sombra = pombero(); sombra.g.traverse(o => { if (o.isMesh) o.material = mCuerpo; }); sombra.sombrero.traverse(o => { if (o.isMesh) o.material = mAla; }); sombra.ojos(0); sc.add(sombra.g); extra(sombra.g);
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,215,150,1)'); g.addColorStop(0.5, 'rgba(255,165,70,.45)'); g.addColorStop(1, 'rgba(255,140,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.userData.noZ = true; sc.add(s); return extra(s); })();

  // ---------- el recuerdo: la persiana de la casa y su silueta yéndose (escena propia) ----------
  const scR = new THREE.Scene(); scR.background = new THREE.Color(0x05070d);
  {
    mesh(new THREE.PlaneGeometry(2.6, 4.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.38, 0.75) }), [0, 2.4, -4], scR, { cast: false, recv: false });
    const luna = mesh(new THREE.CircleGeometry(0.34, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.6, 1.8) }), [0.55, 3.55, -3.95], scR, { cast: false });
    const mm = std({ color: 0x3a2418, roughness: 0.8, emissive: 0x060302 });
    for (let i = 0; i < 17; i++) mesh(caja(2.7, 0.085, 0.07, 0.02), mm, [0, 0.55 + i * 0.235, -1.0], scR, { r: [0.5, 0, 0] });
    for (const s of [-1, 1]) { mesh(caja(0.26, 4.5, 0.25, 0.04), mm, [s * 1.4, 2.45, -0.95], scR); mesh(caja(0.04, 4.3, 0.03, 0.01), std({ color: 0xc8b890 }), [s * 0.75, 2.45, -0.9], scR); }
    for (const y of [0.25, 4.7]) mesh(caja(3.1, 0.3, 0.3, 0.05), mm, [0, y, -0.95], scR);
    const pared = std({ color: 0x251a24 }); for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(4, 9), pared, [s * 3.5, 2.5, -1.02], scR, { cast: false }); for (const y of [-2.1, 7.1]) mesh(new THREE.PlaneGeometry(4, 4.5), pared, [0, y, -1.02], scR, { cast: false });
    scR.add(new THREE.HemisphereLight(0x5a80c0, 0x1a1008, 0.9)); const d = new THREE.DirectionalLight(0xffb070, 0.5); d.position.set(-3, 3, 4); scR.add(d);
  }
  const sil = pombero(); { const negro = new THREE.MeshBasicMaterial({ color: 0x010102, fog: false }); sil.g.traverse(o => { if (o.isMesh) o.material = negro; }); sil.ojos(0); scR.add(sil.g); }

  // ---------- escenas de día ----------
  // casa al amanecer
  const scC = new THREE.Scene(), casa = casaDia(scC);
  // cocina: instancias propias y limpias
  const scK = new THREE.Scene(), coc = cocinaDia(scK), pu2 = articular(pulga()), ma2 = mama(), co2 = coco();
  scK.add(pu2.g, ma2.g, co2.g); rostro(pu2); rostro(ma2);
  // claro del monte
  const scP = new THREE.Scene(), claro = pastoDia(scP);

  // fondo oscuro detrás del vaso en el plano B (puerta de alacena): la leche blanca se ve bajar
  const fondoVaso = grupo([-0.55, 2.0, -3.25], scK);
  mesh(caja(1.25, 1.7, 0.08, 0.03), std({ color: 0x2c170c, roughness: 0.8 }), null, fondoVaso);
  for (const x of [-0.31, 0.31]) mesh(caja(0.5, 1.45, 0.05, 0.02), std({ color: 0x3a2010, roughness: 0.75 }), [x, 0, 0.05], fondoVaso);
  let parp = null;
  const sillaCasa = coc.silla2.position.clone();
  // peso que se reparte muy lento (círculo chico, nunca vibra): nadie queda como estatua
  const deriva = (o, tg, fase, a = 0.022) => { o.position.x += a * Math.sin(tg * 2.1 + fase); o.position.z += 0.8 * a * Math.cos(tg * 2.1 + fase); };
  const ladear = (p, tg, fase) => { p.cab.rotation.z += 0.025 * Math.sin(tg * 1.7 + fase); p.cab.rotation.y += 0.03 * Math.cos(tg * 1.7 + fase); };
  const base2 = [pu2, ma2].map(p => [p, p.torso.position.clone()]);
  const brazoK = (pj, i, p, o = {}) => brazo(pj, i, p, o);
  // la cocina viva: Pulga sentada, mamá, Coco sentado al costado, los pies quietos bajo el mantel
  const cocinaViva = (tg, { mantel = 0.18, n1 = 0.85, n2 = 0.85, vasos = true, pies = true } = {}) => {
    for (const [p, b] of base2) p.torso.position.copy(b);
    for (const p of [pu2, ma2]) { p.cab.rotation.set(0, 0, 0); p.torso.rotation.set(0, 0, 0); p.g.visible = true; }
    co2.g.visible = true; fondoVaso.visible = false; coc.grupo.scale.y = 1; coc.piesG.scale.setScalar(1.15); coc.silla2.position.copy(sillaCasa); coc.silla2.rotation.y = -0.75; coc.pan.g.visible = true;
    coc.dedos.flat().forEach(d => { d.userData.p ??= d.position.clone(); d.position.copy(d.userData.p); d.rotation.x = 0; d.scale.set(1, 1, 1); });
    coc.mantel(mantel, tg); coc.pies(pies ? 1 : 0);
    coc.vasos.forEach(v => { v.g.visible = vasos; }); coc.vasos[0].g.position.copy(coc.VASO1); coc.vasos[1].g.position.copy(coc.VASO2);
    coc.vasos[0].nivel(n1); coc.vasos[1].nivel(n2); coc.vasos.forEach(v => v.g.scale.setScalar(1.28));
    pu2.g.position.set(-1.55, -0.28, -2.38); pu2.g.rotation.set(0, 0.15, 0); pu2.reposo(); pu2.cara('neutra');
    for (let i = 0; i < 2; i++) pu2.brazos[i].poner([(i ? 1 : -1) * 0.3, 0.68, 0.5], { curva: 0.6 });
    ma2.g.position.set(-0.28, 0, -2.42); ma2.g.rotation.set(0, -0.22, 0); ma2.reposo(); ma2.sinTaza(); ma2.cara('sonrisa');
    ma2.torso.position.y = 1.75 + 0.012 * Math.sin(tg * 1.9); pu2.torso.position.y = 0.78 + 0.01 * Math.sin(tg * 2.4 + 1);
    co2.reposo(); co2.g.position.set(-2.3, 0, -0.35); co2.g.rotation.set(0, 0.95, 0); co2.g.scale.setScalar(0.72); co2.sentado(1); co2.cara(); co2.respirar(tg); co2.menear(tg, 0.35);
    co2.cab.rotation.set(0.04 * Math.sin(tg * 1.3), 0.14 * Math.sin(tg * 0.9), 0);
  };
  const vidaK = tg => { pu2.cab.rotation.x += 0.018 * Math.sin(tg * 1.9); ma2.cab.rotation.z += 0.025 * Math.sin(tg * 1.5); parp ??= parpadeo(T, tomas, [[pu2, 3.3, 0.5], [ma2, 3.7, 2.2, 0.21], [co2, 2.9, 1.1, 0.082]]); parp(tg); };
  const DIA = (foco, extraO = {}) => ({ escena: 'cocina', expo: 1.08, apert: 0.7, foco, luzCara: luz([0.8, 3.4, 2.4], [-1.1, 1.6, -1.8], 7, 0xffe2bc), borde: [rim([1.6, 3.6, -3.0], 9, 0xffd080), rim([-3.4, 2.6, -1.4], 6, 0xfff0d0)], sub: 0.67, ...extraO });

  // ---------- pantalla partida ----------
  const OPC = { tipo: 'opciones', a: 'SE FUE', ra: 'cobró y se fue', b: 'SIGUE ACÁ', rb: 'mirá bien la cocina', de: 5 };
  const MEDIA = (tan) => 2 * Math.atan(2 * Math.tan(tan * PI / 360)) * 180 / PI;   // fov apaisado -> fov 9:16 cuyo centro (alto 1/2) encuadra igual
  const t19 = () => W(19, 0) - 0.06;
  const arriba = tg => {
    const u = tg - t19(), k = clamp(u / (T.total - t19())), fue = W(19, 4);
    C([1.9 - 0.9 * k, 3.9 - 0.5 * k, 9.3 - 1.1 * k], [1.0, 3.3, 7.6], [0.2, 0.3, 2.1], [0.3, 0.25, 2.5], k, MEDIA(36), MEDIA(34));
    const huellas = clamp(0.12 + 0.88 * suave(t19() - 0.1, fue + 0.25, tg));
    claro.frasco.g.rotation.x = 0.07 * Math.sin(tg * 2.1) * (1 - suave(0, 1, k * 0.5)); claro.frasco.g.rotation.y = -0.35 + 0.18 * golpe(W(20, 2), tg) + 0.05 * Math.sin(tg * 1.3);
    return { escena: 'claro', k: huellas, expo: 1.05, apert: 0.5, foco: dist(claro.FRASCO), corte: 0.25, borde: [rim([-2.5, 3, 1], 8, 0xffd890), rim([3, 2.5, 5], 5, 0xfff0d0)] };
  };
  // mitad B (1080×960): cámara baja y cerca; el vaso que baja solo arriba, los pies grandes al centro, la silla vacía a la derecha
  const abajo = tg => {
    const u = tg - t19(), k = clamp(u / (T.total - t19())), coc_ = W(19, 10), fin = T.total, K = 0.7;
    const sorbo = (a, d = 0.55) => suave(a, a + d, tg);
    const n2 = 0.95 - 0.2 * sorbo(W(19, 6)) - 0.18 * sorbo(coc_) - 0.18 * sorbo(W(20, 2)) - 0.18 * sorbo(W(20, 8)) - 0.21 * sorbo(fin - 2.75, 0.75);
    cocinaViva(tg, { mantel: 0.16, n1: 0.62, n2 });
    pu2.g.visible = ma2.g.visible = co2.g.visible = false; coc.pan.g.visible = false; coc.vasos[0].g.visible = false;
    coc.grupo.scale.y = K; fondoVaso.visible = true;
    const v = coc.vasos[1].g; v.position.set(-0.84, 1.366, -0.95); v.scale.set(2.05, 1.72 / K, 2.05);
    const S = 2.3; coc.piesG.position.set(-0.84, 0, -0.7); coc.piesG.scale.set(S, S / K, S);
    coc.silla2.position.set(0.16, 0, -0.95); coc.silla2.rotation.y = -0.6;
    // último segundo: los dedos de los dos pies se encogen, de a uno
    coc.dedos.forEach((pie, n) => pie.forEach((d, j) => { const m = suave(fin - 1.0 + j * 0.05 + n * 0.08, fin - 0.55 + j * 0.05 + n * 0.08, tg); d.rotation.x = 0.5 * m; d.position.y += 0.03 * m; d.position.z -= 0.035 * m; d.scale.z = 1 - 0.45 * m; }));
    C([-0.55, 0.33, 2.0], [-0.64, 0.31, 1.75], [-0.66, 0.74, -0.3], [-0.72, 0.72, -0.3], k, MEDIA(62), MEDIA(60));
    return DIA(dist([-0.65, 0.5, -0.5]), { corte: 0.25, apert: 0.3, expo: 1.05, luzCara: luz([0.9, 1.6, 1.6], [-0.65, 0.5, -0.6], 5, 0xffe2bc) });
  };
  const partida = (tg, activa, cuenta = null) => ({ ...arriba(tg), mitadB: 'B', subHasta: 0, ov: [{ ...OPC, activa, cuenta, verB: true }] });
  const mitades = { B: { pose: ({ tg }) => abajo(tg) } };

  // ---------- tomas ----------
  const tomas = [
    // la abuela en el medio: mira a la cama, mira a Pulga
    { id: '9a', en: [9, 0], foto: 0.8, pose: ({ t, tg, k }) => {
        const duda = W(9, 2), m1 = sube(W(9, 0), tg, 0.35), m2 = sube(duda - 0.1, tg, 0.3);
        poner(ab, 0.15, 0, -0.35, -0.05); frascoBolsillo(1);
        ab.cara(tg < duda ? 'seria' : 'asustada', [0.35 * m1 - 0.8 * m2, -0.05]);
        ab.cab.rotation.y = 0.75 * m1 - 1.45 * m2; ab.torso.rotation.y = 0.18 * m1 - 0.36 * m2; ab.cab.rotation.z = 0.08 * golpe(duda + 0.1, tg);
        brazo(ab, 0, V(-0.35, 1.5 + 0.35 * m2, 0.15), { curva: 0.7 }); brazo(ab, 1, V(0.65, 1.4, 0.05), { curva: 0.6 });
        poner(pu, -1.2, 0, -1.35, 0.6); caraEn(pu, t, [[0, 'preocupada']], { mira: [0.4, 0.15] }); pu.cab.rotation.y = 0.25; manitos(); colgando(-1.2, -1.35, 0.6);
        C([-0.15, 2.9, 7.3], [0.05, 2.75, 6.1], [0.1, 2.05, -1.2], [0.1, 2.1, -1.1], k, 42);
        return { ...ADENTRO, llama: 0.15, apert: 1.4, foco: dist([0.15, 2.7, -0.2]), luzCara: calida([-1, 3.4, 3]), borde: [NARANJA(), AZUL(-1.8, -3)] }; } },
    // agarra la escoba y la cruza delante de Pulga
    { id: '9b', en: [9, 3], foto: 0.7, pose: ({ t, tg, k }) => {
        const esc = W(9, 5), cierra = W(9, 8), pul = W(9, 12);
        const cruza = suave(esc - 0.3, cierra + 0.4, tg), adel = 0.18 * campana(cierra, cierra + 0.7, tg);
        poner(ab, 0.9, 0, -0.65, -0.8); ab.torso.position.z += adel; frascoBolsillo(1); ab.cara('seria', [-0.2, -0.15]); ab.cab.rotation.y = 0.15; ab.torso.rotation.x = 0.12 * campana(cierra - 0.1, cierra + 0.6, tg);
        escoba.g.visible = true; escoba.enManos(ab, clamp(cruza, 0, 1.05));
        const atras = ant(pul - 0.12, pul + 0.3, tg);
        poner(pu, -1.2 - 0.35 * atras, 0.06 * campana(pul - 0.1, pul + 0.25, tg), 0.05 + 0.05 * atras, 0.8);
        caraEn(pu, t, [[0, 'preocupada'], [cierra - W(9, 3), 'sorpresa'], [pul - W(9, 3) + 0.25, 'puchero']], { mira: [0.3, 0.15] }); pu.torso.rotation.x = -0.14 * atras; pu.cab.rotation.y = -0.1;
        const encoge = 0.14 * suave(esc - 0.4, cierra, tg);
        manitos(); brazo(pu, 0, V(-1.48 - 0.35 * atras + encoge, 0.85 + 0.4 * atras + encoge, -0.18), { curva: 0.6 }); brazo(pu, 1, V(-0.98 - 0.4 * atras, 0.85 + 0.45 * atras, -0.2), { curva: 0.6 });
        C([-0.5, 3.2, 7.4], [-0.15, 2.95, 6.5], [-0.3, 1.85, -0.35], [-0.3, 1.8, -0.3], k, 40);
        return { ...ADENTRO, apert: 1.2, foco: dist([0, 2.1, -0.2]), luzCara: calida([-1.4, 3.2, 3]), borde: [NARANJA(2.6, -2), AZUL(-2.4, -2.4)] }; } },
    // Pulga niega despacio y abre la puerta del todo: viento, hojas, luna
    { id: '10a', en: [10, 0], foto: 0.75, pose: ({ t, tg, k }) => {
        const deja = W(10, 3), abierta = W(10, 6), emp = ant(deja - 0.1, abierta + 0.45, tg);
        const niega = sube(W(10, 1) - 0.1, tg, 0.25) * (1 - sube(deja - 0.2, tg, 0.2));
        const puerta = lerp(0.42, 1, emp), ang = puerta * 1.9;
        const canto = V(-1.6 + 1.75 * Math.cos(ang), 1.55, -3.5 + 1.75 * Math.sin(ang));
        const giro = lerp(0.15, -1.45, suave(deja - 0.6, deja + 0.2, tg)) + 1.55 * suave(abierta - 0.4, abierta + 0.4, tg);
        poner(pu, -0.25, 0, -2.2, 0.15 + 0.35 * (giro - 0.15)); pu.torso.rotation.y = 0.65 * (giro - 0.15);
        caraEn(pu, t, [[0, 'preocupada'], [deja - W(10, 0), 'concentrada'], [abierta - W(10, 0) + 0.2, 'neutra']], { mira: [0, 0] });
        pu.cab.rotation.y = 0.62 * Math.sin((tg - W(10, 0)) * 7.5) * niega;
        const toca = suave(deja - 0.55, deja + 0.02, tg) * (1 - suave(deja + 0.3, deja + 0.95, tg));
        manitos(); brazo(pu, 0, V(-0.58, 0.85, -2.2).lerp(canto, toca), { curva: lerp(0.45, 0.2, toca) }); brazo(pu, 1, V(0.15, 0.85, -2.1), { curva: 0.45 });
        C([0.55, 2.7, 4.6], [0.05, 2.4, 3.3], [-0.55, 1.95, -2.9], [-0.6, 1.9, -2.9], k, 46);
        return { ...ADENTRO, puerta, viento: 1 + emp, llama: 0.35 * emp, apert: 1.0, foco: dist([-0.3, 2, -2.2]), luzCara: calida([1.2, 3.4, 1.4], 5), borde: [AZUL(-1.6, -4.4, 14), NARANJA(2.4, -1.5)] }; } },
    // señala el delantal; el frasquito brilla; la abuela baja la vista
    { id: '10b', en: [10, 7], foto: 0.8, pose: ({ t, tg, k }) => {
        const sen = W(10, 9), del = W(10, 11);
        poner(ab, 0.45, 0, -0.5, -0.3); frascoBolsillo(1 + 1.6 * sube(sen, tg, 0.4) + 0.5 * Math.sin(tg * 11) * sube(del - 0.2, tg));
        const baja = sube(sen + 0.1, tg, 0.3); ab.cara(baja > 0.5 ? 'asustada' : 'seria', [-0.25 * baja, -0.45 * baja]); ab.cab.rotation.x = 0.34 * baja; ab.cab.rotation.y = -0.2;
        brazo(ab, 0, V(-0.15, 1.35, 0.1), { curva: 0.6 }); brazo(ab, 1, V(1.15, 1.35, -0.2), { curva: 0.6 });
        poner(pu, -1.0, 0, 0.25, 1.05); caraEn(pu, t, [[0, 'concentrada']], { mira: [0.25, -0.15] }); pu.cab.rotation.y = -0.15;
        manitos(); senalar(pu, tg, [0.4, 1.05, -0.1], sen - 0.4, { brazo: 1, mira: false });
        C([-0.5, 2.5, 5.4], [0.0, 2.15, 4.5], [-0.05, 1.7, -0.2], [0.1, 1.55, -0.2], k, 38);
        return { ...ADENTRO, puerta: 1, viento: 2, apert: 1.4, foco: dist([0.4, 1.4, 0]), luzCara: calida([-0.8, 2.8, 2.6], 5), borde: [NARANJA(2.6, -1.8), AZUL(-2.6, -2.6)] }; } },
    // SUSTO: la colcha se infla, la llama se acuesta, el ala sale empujando el borde, la colcha resbala y cae; al final, dos ojos
    { id: '11a', en: [10, 11, 1], foto: 0.88, pose: ({ t, tg, k }) => {
        const y0 = W(11, 0) - 0.15, salta = suave(y0, y0 + 0.28, tg), ini = tg - t;
        const infla = suave(ini, y0 - 0.5, tg), acuesta = 0.3 + 0.7 * suave(ini, y0 - 0.25, tg);
        const e = suave(y0 - 0.95, y0 - 0.1, tg), cae = clamp((tg - (y0 - 0.08)) / 0.46), sube_ = suave(y0 + 0.05, y0 + 0.36, tg);
        const h = V(2.2, 1.15 + 0.12 * e + 0.22 * sube_, -2.3 + 0.72 * e + 0.06 * sube_);
        asoma.visible = e > 0.04; asoma.position.copy(h); asoma.rotation.set(0.2 - 0.3 * sube_, 0.15, -0.07); asoma.scale.set(0.62, 0.62 * (0.22 + 0.78 * suave(0, 0.5, cae)), 0.62);   // aplastado mientras tiene la colcha encima
        bajoAla.visible = sube_ > 0.35; bajoAla.position.set(h.x, h.y - 0.08, h.z + 0.27); bajoAla.scale.set(0.8, 0.62, 0.85);
        const abre = suave(y0 + 0.2, y0 + 0.34, tg); ojosAla.forEach(o => o.scale.set(1, 0.05 + 0.95 * abre, 0.6));
        velaK(acuesta, tg);
        const tira = golpe(y0 + 0.08, tg);
        C([0.0, 2.9, 4.8], [0.7, 2.7, 3.2], [1.5, 1.7, -2.3], [2.0, 1.6, -2.1], avanceSusto(k, salta), 38, 35);
        cam.position.y += 0.07 * tira;
        return { ...ADENTRO, puerta: 1, bulto: 1 - suave(y0 - 0.55, y0 + 0.05, tg), respira: 0, hueco: 0, levantar: 0, llama: tg < y0 ? 0.75 * acuesta : 0.75 + 0.25 * salta, viento: 1 + salta, apert: 1.0, expo: 1.08 + 0.12 * campana(y0, y0 + 0.5, tg), foco: dist([2.2, 1.6, -1.6]), luzCara: calida([0, 3.2, 1], 4 + 4 * salta), borde: [AZUL(-0.6, -3.2, 14), NARANJA(3.2, -0.6, 12)],
          despues: () => { inflar(infla * (1 - salta)); resbalar(h, e, cae); } }; } },
    // del tobillo para abajo: bajan dos pies peludos, uno y después otro, apoyan y abren los dedos
    { id: '11b', en: [11, 1], foto: 0.8, pose: ({ tg, k }) => {
        const dos = W(11, 1), pel = W(11, 3);
        const baja = (t0) => { const u = suave(t0 - 0.12, t0 + 0.3, tg); return { y: lerp(0.95, 0.24, u * u), apoyo: campana(t0 + 0.26, t0 + 0.6, tg), abre: suave(t0 + 0.34, t0 + 0.62, tg) }; };
        const a = baja(dos), b = baja(pel), mec = 0.04 * Math.sin(tg * 4);
        pieI(V(1.55, a.y + (tg < dos ? mec : 0), -0.95), a.apoyo, a.abre); pieD(V(2.3, b.y + (tg < pel - 0.1 ? 0.12 - mec : 0), -1.0), b.apoyo, b.abre);
        C([1.4, 2.65, 2.9], [1.6, 2.35, 2.4], [1.92, 0.22, -0.72], [1.92, 0.18, -0.7], k, 42);
        cam.position.y += 0.035 * (golpe(dos + 0.3, tg) + golpe(pel + 0.3, tg));
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 0.9, llama: 0.8, apert: 1.4, expo: 1.15, foco: dist([1.9, 0.2, -0.75]), luzCara: luz([0.4, 1.8, 0.9], [1.9, 0.1, -0.8], 9, 0xffb070), borde: [AZUL(0.1, -0.4, 9), NARANJA(3.6, -0.8, 8)] }; } },
    // sube por el cuerpo hasta la cara; recuerdo de la persiana; vuelve y sonríe
    { id: '11c', en: [11, 4], foto: 0.85, pose: ({ tg, k }) => {
        const nom = W(11, 6), mm = W(11, 9), y = W(11, 10), prim = W(11, 12);
        if (tg >= mm - 0.08 && tg < y + 0.05) {   // recuerdo de 1 s: la persiana, él se va
          const u = clamp((tg - mm + 0.08) / (y - mm + 0.13));
          sil.g.position.set(-0.75 + 1.5 * u, 0.35 + 0.35 * u, -2.2 - 1.1 * u); sil.g.rotation.y = 1.15 + 0.5 * u; sil.caminar(u * 2.6);
          C([0.15, 2.35, 4.4], [-0.1, 2.4, 3.7], [0, 2.4, -1.5], [0.05, 2.4, -1.5], u, 40);
          return { escena: 'recuerdo', apert: 0.4, expo: 1.0, foco: dist([0, 2.4, -1]) };
        }
        const vuelve = tg >= y; elPombero(1.35, 0, -0.9, -0.28, tg);
        po.ojos(sube(nom, tg, 0.15) * (1 + 0.5 * golpe(nom, tg) + 0.35 * sube(prim, tg))); po.sonreir(0.12 + (vuelve ? 0.88 * sube(prim - 0.1, tg, 0.45) : 0)); po.borde(2.6);
        po.mirar(0, -0.08 * sube(nom, tg)); po.cab.rotation.z = 0.12 * sube(prim, tg, 0.5);
        const s = suave(W(11, 4) - 0.1, nom + 0.15, tg);   // la cámara trepa del piso a la cara
        const cabeza = enMundo(po.cab, [0, 0.05, 0.2]);
        const l = V(1.35, 0.55, -0.6).lerp(cabeza, s), p = V(1.15, 0.65, 3.4).lerp(V(0.7, cabeza.y - 0.35, cabeza.z + 3.6 - (vuelve ? 0.9 * suave(y, y + 1.6, tg) : 0.25 * k)), s);
        C(p.toArray(), p.toArray(), l.toArray(), l.toArray(), 0, 40);
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 1, llama: 0.5, viento: 2, apert: 1.1, expo: 1.1, foco: dist(cabeza), luzCara: luz([-1.2, 1.4, 1.6], cabeza.toArray(), 3.2, 0xffa850), borde: [AZUL(-0.4, -2.8, 16), NARANJA(3.4, -1.6, 14)] }; } },
    // se para frente a ellas y estira la mano: se detiene antes de llegar
    { id: '12a', en: [12, 0], foto: 0.9, pose: ({ tg, k }) => {
        const para = W(12, 1), est = W(12, 6), mano = W(12, 8);
        const u = suave(para - 0.3, est - 0.35, tg), z = lerp(-1.75, -0.9, u);
        elPombero(1.0, 0, z, -0.12, tg); po.caminar(2 * u); po.ojos(1.3); po.sonreir(0.55); po.borde(2);
        const s = ant(est - 0.12, mano + 0.35, tg);
        if (tg > est - 0.12) po.brazo(1, [0.2, 1.4, z + 2.3], 0.86 * clamp(s, 0, 1.06));
        po.mirar(-0.2 * sube(mano, tg), 0.02); if (tg > est - 0.12) palma(1, 0, clamp(s));
        abrazo(-1.05, -0.35, 0.4, tg, 1); ab.cara('asustada', [0.35, 0.15]); ab.cab.rotation.y = 0.1; caraEn(pu, tg, [[0, 'miedo']], { mira: [0.4, 0.2] }); pu.cab.rotation.y = 0.2 * sube(est, tg);
        ab.torso.rotation.x = -0.1 * sube(est, tg); pu.torso.rotation.x = -0.1 * sube(est, tg);
        poner(co, -0.25, 0, 1.55, 2.5); co.cara('alerta'); co.cab.rotation.x = -0.2 * sube(est, tg); co.g.position.z += 0.2 * campana(est + 0.2, est + 1.0, tg); co.menear(tg, 0.1);
        C([0.1, 3.5, 9.4], [0.25, 2.9, 7.7], [0.05, 1.85, -0.5], [0.15, 1.85, -0.3], k, 44);
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 1, llama: 0.25, viento: 1.8, apert: 0.9, foco: dist([0, 2, -0.2]), luzCara: calida([-1.8, 3.6, 3.4], 7), borde: [AZUL(0.6, -3.4, 14), NARANJA(3.2, -1, 10)] }; } },
    // detalle: la mano temblando de la abuela con el frasco y la palma peluda, las dos en el centro
    { id: '13a', en: [13, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const tiem = W(13, 2), casi = W(13, 3), frq = W(13, 7);
        const tmb = 0.012 + 0.018 * sube(tiem, tg), j = V(tmb * Math.sin(tg * 7.5) * 0.7, tmb * Math.sin(tg * 9.5 + 1), 0);   // temblor de vieja, no vibración
        const av = suave(casi - 0.15, frq + 0.2, tg);
        const F = V(-0.3 + 0.07 * suave(W(13, 0), tiem, tg) + 0.08 * av, 1.62, 0.1).add(j);
        poner(ab, -1.08, 0, -0.42, 1.0); ab.cara('asustada', [0.2, -0.3]); ab.cab.rotation.x = 0.1;
        frasco.g.visible = true; frasco.g.position.copy(F).add(V(0.08, -0.16, 0.04)); frasco.g.scale.setScalar(0.72); frasco.g.rotation.z = j.x * 1.5; frasco.brillo(0.55);
        brazo(ab, 0, F.clone().add(V(-0.16, -0.02, 0.08)), { curva: 1.15, codo: [-0.1, -0.35, 0.1], dir: [1, 0.05, -0.15] }); ab.brazos[0].mano.g.scale.setScalar(1.15);
        elPombero(1.9, 0, -0.5, -1.2, tg); po.ojos(1.2); po.sonreir(0.5); po.borde(2);
        po.brazo(1, [0.72 - 0.17 * av, 1.56 + 0.02 * Math.sin(tg * 2), 0.22], 0.8); palma(1, 0.05);
        C([0.3, 2.55, 6.1], [0.15, 2.05, 4.2], [-0.15, 1.82, 0], [-0.08, 1.68, 0.08], k, 40);
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 1, llama: 0.3, apert: 2.2, expo: 1.02, foco: dist([0.1, 1.6, 0.15]), luzCara: luz([-0.6, 2.8, 2.6], [-0.3, 1.8, 0], 5.5, 0xfff0e4), borde: [NARANJA(-2, -1.4, 8), AZUL(2.2, -1.8, 10)] }; } },
    // Pulga se mete en el medio y agarra el frasco; la palma se cierra vacía
    { id: '13b', en: [13, 8], foto: 0.65, pose: ({ t, tg, k }) => {
        const salta = W(13, 9), no = W(13, 13), queda = W(13, 16);
        const agarra = sube(salta + 0.02, tg, 0.38), tira = ant(W(13, 11) - 0.05, W(13, 11) + 0.6, tg);
        const vuela = suave(salta - 0.2, salta + 0.15, tg);   // avanza solo con los pies en el aire
        const grita = W(13, 10), envion = ant(grita - 0.16, grita + 0.25, tg);
        poner(pu, -0.55 + 0.45 * vuela + 0.16 * envion, 0.28 * campana(salta - 0.26, salta + 0.2, tg) + 0.12 * campana(grita - 0.1, grita + 0.22, tg), 0.05 + 0.15 * vuela + 0.22 * envion, 0.5 - 0.65 * suave(W(13, 12), no + 0.2, tg));
        pu.torso.rotation.x = 0.17 * envion; pu.torso.rotation.z = -0.09 * envion;
        caraEn(pu, t, [[0, 'miedo'], [salta - W(13, 8), 'alto13']], { mira: [0.12, 0.05] }); hablar(pu, tg, T, 13, 10, 16, { fuerza: 2.9 });
        pu.cab.rotation.y = 0.24 * Math.sin((tg - no) * 11) * campana(no - 0.15, no + 0.5, tg); pu.cab.rotation.x = -0.08 * envion;
        const F = V(0.18, 1.4, 0.62).lerp(V(-0.28, 1.2, 0.86), tira);
        frasco.g.visible = true; frasco.g.scale.setScalar(0.66); frasco.g.position.copy(V(0.3, 1.4, 0.3).lerp(F.clone().add(V(0, -0.2, 0)), agarra)); frasco.brillo(1.6);
        const fp = frasco.g.position.clone().add(V(0, 0.2, 0));
        brazo(pu, 0, fp.clone().add(V(-0.24, -0.14, -0.16)), { curva: lerp(0.3, 1.1, agarra) }); brazo(pu, 1, fp.clone().add(V(0.24, -0.14, -0.16)), { curva: lerp(0.3, 1.1, agarra) });
        const a = sube(salta - 0.1, tg, 0.4);
        poner(ab, -1.5, 0, -0.75, 0.8); ab.torso.position.z -= 0.16 * a; ab.torso.rotation.x = -0.1 * a; ab.cara('asustada', [0.2, -0.2]); brazo(ab, 0, V(-1.35, 1.65, 0.1), { curva: 0.3 });
        elPombero(1.45, 0, -0.35, -0.75, tg); po.ojos(1.25); po.sonreir(0.35 * (1 - sube(queda, tg))); po.borde(2);
        po.brazo(1, [0.6 + 0.25 * suave(salta, no, tg), 1.5 - 0.15 * suave(salta, no, tg), 0.85], 0.82);
        const ladea = sube(queda - 0.1, tg, 0.4); po.mirar(-0.15, -0.12 * ladea); po.cab.rotation.z = -0.38 * ladea;
        palma(1, sube(salta + 0.15, tg, 0.4));
        C([-0.1, 2.75, 6.6], [0.15, 2.55, 5.7], [0.3, 1.9, 0], [0.35, 1.9, 0.05], k, 40);
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 1, llama: 0.3, apert: 1.3, foco: dist([0, 2, 0.4]), luzCara: calida([-1.2, 3.2, 3], 5.5), borde: [NARANJA(-2.8, -1.6), AZUL(2.6, -2.4, 12)] }; } },
    // afuera: Pulga deja el frasco en el pasto, luz dorada
    { id: '14a', en: [14, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const deja = W(14, 2), pasto = W(14, 6), P = set.anclas.PASTO;
        const llega = suave(W(14, 0) - 0.1, deja + 0.05, tg), ag = suave(deja, pasto, tg), sale = suave(pasto + 0.15, pasto + 0.6, tg);
        const Q = V(-1.25, 0, 0.15).lerp(V(-0.65, 0, 0.75), llega);
        if (llega < 0.98) caminar(pu, tg, { desde: [-1.25, 0, 0.1], hasta: [-0.65, 0, 0.75], t0: W(14, 0) - 0.2, t1: deja + 0.05, zancada: 0.6 }); else poner(pu, Q.x, 0, Q.z, 0.9);
        pu.g.visible = true;   // caminar() no lo enciende
        pu.g.position.y -= 0.38 * ag * (1 - sale); pu.torso.rotation.x = 0.55 * ag * (1 - sale); pu.cab.rotation.x = -0.15 * ag * (1 - sale);
        caraEn(pu, t, [[0, 'preocupada'], [pasto - W(14, 0) + 0.2, 'neutra']], { mira: [0, -0.3 * (1 - sale)] });
        const alto = V(Q.x + 0.4, 1.25, Q.z + 0.4), piso = P.clone().add(V(-0.05, 0.02, 0.15));
        const F = alto.clone().lerp(piso, ag);
        frasco.g.visible = true; frasco.g.scale.setScalar(0.72); frasco.g.position.copy(F); frasco.brillo(2.2 + 1.2 * golpe(pasto, tg) + 0.3 * Math.sin(tg * 5));
        const mano = F.clone().add(V(0, 0.22, 0));
        brazo(pu, 0, mano.clone().add(V(-0.22, 0, -0.05)).lerp(V(Q.x - 0.5, 0.9, Q.z - 0.1), sale), { curva: 0.9 }); brazo(pu, 1, mano.clone().add(V(0.05, 0.05, -0.2)).lerp(V(Q.x + 0.1, 0.9, Q.z - 0.5), sale), { curva: 0.9 });
        poner(ab, -1.85, 0, -0.15, 0.6); ab.cara('asustada', [0.3, -0.2]);
        C([2.0, 2.8, 7.4], [1.35, 2.1, 5.8], [-0.55, 1.4, 0.5], [-0.25, 0.9, 0.9], k, 40);
        return { lugar: 'frente', puerta: 1, cadena: 0, apert: 1.5, expo: 1.08, foco: dist([-0.2, 0.9, 1]), luzCara: luz([0.9, 2.2, 2.6], [0, 0.8, 1], 7, 0xffc050), borde: [rim([1.6, 1.8, -0.2], 11, 0xffb040), AZUL(-3.4, -0.5, 10)] }; } },
    // las dos de espaldas a la puerta, ojos cerrados; detrás, borrosa, la sombra sale
    { id: '14b', en: [14, 7], foto: 0.9, pose: ({ t, tg, k }) => {
        const vu = W(14, 10), fin = W(15, 0), x = clamp((tg - W(14, 7) + 0.15) / (vu + 0.25 - W(14, 7))), g = suave(0.12, 0.88, x), salto = 0.17 * Math.sin(PI * x), x2 = clamp(x * 1.12 - 0.12), g2 = suave(0.12, 0.88, x2), cierra = sube(W(14, 9), tg, 0.22);
        poner(ab, 0.05, salto, 2.0, lerp(PI - 0.4, -0.1, g)); frascoBolsillo(0); frasco.g.visible = false;
        poner(pu, -2.15, 0.17 * Math.sin(PI * x2), 2.25, lerp(PI + 0.4, 0.2, g2));
        ab.cara(cierra > 0.6 ? 'neutra' : 'asustada', [0, -0.1]); caraEn(pu, t, [[0, 'miedo'], [vu - W(14, 7) - 0.2, 'neutra']]); ab.ojos.forEach(o => o.abrir(1 - cierra)); pu.ojos.forEach(o => o.abrir(1 - cierra)); cerrados.forEach(c => c.visible = cierra > 0.8);
        const sale = suave(W(14, 8) - 0.3, fin, tg);
        sombra.g.visible = tg > W(14, 8) - 0.35; sombra.g.position.set(-1.25 + 0.15 * sale, 0.5 - 1.3 * (1 - sale), -0.9 + 0.7 * sale); sombra.g.rotation.set(0, 0.1, 0); sombra.caminar(1.6 * sale); sombra.g.scale.setScalar(0.95 + 0.25 * sale); sombra.respirar(tg); sombra.ojos(0);
        sombra.sombrero.scale.setScalar(1.15); sombra.cab.parent.rotation.x = -0.12;
        halo.visible = sombra.g.visible; halo.position.set(sombra.g.position.x, 2.3, sombra.g.position.z - 0.55); halo.scale.set(3.4, 3.8, 1); halo.material.opacity = 0.55 * sale;
        C([0.2, 1.8, 10.8], [-0.2, 1.65, 9.7], [-1.15, 2.2, 1.4], [-1.15, 2.35, 1.4], k, 40);
        return { lugar: 'frente', puerta: 1, cadena: 0, apert: 8, expo: 1.08, foco: dist([-1.1, 2.4, 2.5]), luzCara: luz([-0.4, 2.9, 5.2], [-1.0, 2.2, 2.0], 14, 0xffdcb8), borde: [rim([-3.4, 3.4, 0.6], 10, 0xffa040), rim([1.4, 3, 0.4], 10, 0x8ab4ff)] }; } },
    // él pasa entre las dos y la cámara, de perfil; Coco lo sigue; levanta el frasco
    { id: '15a', en: [15, 0], foto: 0.72, pose: ({ tg, k }) => {
        const pasa = W(15, 1), agarra = W(15, 4), miel_ = W(15, 6), P = set.anclas.PASTO;
        const u = suave(W(15, 0) - 0.35, agarra + 0.05, tg), x = lerp(-3.0, 0.95, u), z = lerp(1.9, 1.25, u);
        const alza = suave(agarra + 0.15, miel_ + 0.3, tg), dob = suave(agarra - 0.35, agarra, tg) * (1 - alza);
        poner(ab, -2.15, 0, -0.1, 0.35); poner(pu, -1.15, 0, 0.0, 0.3); ab.cara('neutra'); ab.ojos.forEach(o => o.abrir(0)); caraEn(pu, tg, [[0, 'preocupada']]); pu.ojos.forEach(o => o.abrir(0)); cerrados.forEach(c => c.visible = true);
        // cuando él ya pasó, Pulga espía: un solo ojo, apenas, mirando hacia él
        const espia = suave(agarra + 0.12, agarra + 0.45, tg);
        if (espia > 0.02) { pu.ojos[1].abrir(0.76 * espia); pu.ojos[1].mirar(0.32, -0.04); cerrados[1].visible = espia < 0.3; }
        elPombero(x, 0, z, lerp(PI / 2, -0.75, suave(agarra - 0.5, agarra + 0.1, tg)), tg); po.caminar(5 * u); po.agachar(0.22 * dob); po.ojos(1.2); po.sonreir(0.6); po.borde(2);
        const arriba_ = V(0.55, 2.2, 2.0), toma = P.clone().add(V(0.05, 0.35, 0));
        const F = P.clone().lerp(arriba_, alza);
        frasco.g.visible = true; frasco.g.scale.setScalar(0.72); frasco.g.position.copy(F); frasco.g.rotation.z = -0.25 * alza; frasco.brillo(2 - alza * 0.6);
        const br = suave(agarra - 0.4, agarra, tg);
        if (br > 0) po.brazo(1, toma.clone().lerp(F.clone().add(V(0.05, 0.22, 0)), alza).toArray(), 0.9 * br);
        poner(co, 1.25, 0, 2.9, -2.5); co.cara('alerta'); const mira = clamp((x + 3.0) / 3.5); co.cab.rotation.y += lerp(0.6, -0.4, mira) + 0.35 * alza; co.cab.rotation.x = -0.25 - 0.2 * alza; co.menear(tg, 0.08);
        C([0.6, 3.1, 12.0], [0.2, 2.9, 10.8], [-0.55, 1.75, 0.8], [-0.35, 1.7, 1.0], k, 40);
        return { lugar: 'frente', puerta: 1, cadena: 0, apert: 1.1, expo: 1.1, foco: dist([x, 2, z]), luzCara: luz([1.8, 2.6, 4], [0, 1.4, 1], 6, 0xffc070), borde: [rim([-3.8, 3.2, 0], 12, 0x8ab4ff), rim([1.8, 2.4, -0.4], 11, 0xffa040)] }; } },
    // primer plano, miel en los dedos; habla; se va al monte y las matas se cierran
    { id: '15b', en: [15, 7], foto: 0.55, pose: ({ tg, k }) => {
        const tu = W(15, 9), casa_ = W(15, 10), tuya = W(15, 12), fin = W(16, 0);
        const va = suave(tuya + 0.25, fin - 0.25, tg), X = 4.95, Z = lerp(3.5, 0.9, va);
        elPombero(X, 0, Z, lerp(-0.22, -2.9, suave(0, 0.6, va)), tg); po.caminar(4.2 * va); deriva(po.g, tg, 1.3);
        po.ojos(tg < tuya + 0.15 ? 1 + 0.7 * sube(tu, tg, 0.2) : 1.7 * (1 - sube(tuya + 0.15, tg, 0.3))); po.sonreir(0.25 + 0.3 * sube(tu - 0.5, tg)); po.borde(2.4);
        // boca: se abre con cada palabra de la frase
        let ab_ = 0; for (let j = 9; j <= 12; j++) { const a = W(15, j), b = W(15, j, 1); if (tg > a && tg < b) ab_ = Math.max(ab_, Math.abs(Math.sin((tg - a) / (b - a) * PI * (b - a > 0.7 ? 2 : 1))) * 0.75); }
        po.mandibula(ab_); po.mirar(-0.12 * (1 - va), 0.03); po.cab.rotation.z = 0.14 * sube(casa_, tg, 0.5) * (1 - va);
        const lame = 1 - suave(0, 0.75, va);
        if (lame > 0.001) {
          po.brazo(-1, [X - 0.75 + 0.02 * Math.cos(tg * 2.1), 1.8 + 0.028 * Math.sin(tg * 2.1), Z + 1.1], 0.86 * lame);
          po.brazo(1, [X + 0.7, 1.32 + 0.14 * sube(W(15, 8), tg) + 0.04 * Math.sin(tg * 2.3), Z + 1.4], 0.86 * lame);
          const c = suave(0, 0.5, lame); for (let j = 0; j < 5; j++) po.brazos[0].m.curvar(j, [lerp(0.1, 0.5, c), lerp(0.14, 0.75, c), lerp(0.1, 0.7, c)]);
          indiceArriba(lame);
        }
        po.g.updateMatrixWorld(true);
        const mano = po.brazos[0].m.g.localToWorld(V(0, 0, 0.18));
        frasco.g.visible = lame > 0.5; frasco.g.position.copy(mano).add(V(0.03, -0.08, 0.12)); frasco.g.scale.setScalar(0.74); frasco.g.rotation.set(0, 0, 0.08); frasco.brillo(1.3);
        conMiel(1, tg);
        po.g.updateMatrixWorld(true); luzDedo.visible = true; luzDedo.intensity = 0.7 * lame; luzDedo.position.copy(punta.getWorldPosition(V())).add(V(-0.15, -0.15, 0.55));
        const s = suave(tuya + 0.2, fin - 0.3, tg);
        C([3.9, 2.9, 9.8], [4.35, 2.7, 8.6], [5.05, 2.05, 3.4], [5.0, 2.1, 3.4], k, 37);
        cam.position.lerp(V(4.5, 2.7, 9.2), s); cam.lookAt(V(5.0, 2.3, 3.4).lerp(V(5.0, 1.7, 1.8), s));
        return { sub: 0.86, lugar: 'frente', puerta: 1, cadena: 0, matas: 1 - suave(fin - 0.75, fin - 0.15, tg), apert: 1.3, expo: 1.12, foco: dist([X, 2.2, Z + 0.4]), luzCara: luz([3.4, 2.4, 6], [X, 2.2, Z], 4.5 * (1 - 0.6 * s), 0xffc070), borde: [rim([2.4, 3.6, 2], 13, 0x8ab4ff), rim([7.4, 3, 2.4], 11, 0xffa040)] }; } },
    // la casa al amanecer
    { id: '16a', en: [16, 0], foto: 0.7, pose: ({ tg, k }) => {
        C([0.7, 3.6, 16.5], [0.15, 3.2, 12.2], [0.2, 4.3, -6], [-0.4, 4.0, -6], k, 46);
        return { escena: 'casa', humo: 0.75 + 0.25 * sube(W(16, 3) - 0.1, tg, 0.9), vuelo: 0.15 + 0.85 * k, apert: 0.5, expo: 0.98, foco: dist([0, 2.5, -6]), borde: [rim([-6, 5, -4], 10, 0xffd080)] }; } },
    // cocina: mamá feliz sirve, Pulga limpia, Coco echado; bajo el mantel, dos pies
    { id: '16b', en: [16, 4], foto: 0.8, pose: ({ t, tg, k }) => {
        const sirve = W(16, 6), des = W(16, 8);
        cocinaViva(tg, { vasos: false, mantel: 0.12 });
        const s = suave(sirve - 0.25, des - 0.15, tg), pn = coc.pan.g;
        const P = V(-0.5, 2.05, -1.75).lerp(V(-1.12, 1.366, -1.5), s); P.y += 0.18 * Math.sin(PI * s); pn.position.copy(P);
        const suelta = sube(des, tg, 0.4);
        brazoK(ma2, 0, P.clone().add(V(0.3, 0.06, -0.05)).lerp(V(-0.6, 1.75, -2.0), suelta), { curva: 0.9, codo: [-0.25, -0.15, 0.1] });
        brazoK(ma2, 1, V(0.2, 1.4, -2.1), { curva: 0.5 }); ma2.torso.rotation.x = 0.16 * Math.sin(PI * s * 0.8); ma2.cab.rotation.y = -0.25;
        caraEn(ma2, tg, [[0, 'sonrisa']], { mira: [-0.4, -0.25] });
        // Pulga: los ojos van al pan, la nariz lo sigue y huele dos veces; recién ahí sonríe y levanta la vista a mamá
        const olor = suave(sirve - 0.2, sirve + 0.35, tg), huele = campana(sirve + 0.05, sirve + 0.45, tg) + campana(sirve + 0.45, sirve + 0.85, tg), gusta = suave(des - 0.1, des + 0.4, tg);
        caraEn(pu2, tg, [[0, 'neutra', { mira: [0.4, -0.3] }], [des - 0.15, 'sonrisa', { mira: [0.4, -0.25] }], [des + 0.5, 'sonrisa', { mira: [0.55, 0.15] }]]);
        pu2.torso.rotation.x = 0.07 * olor * (1 - gusta); pu2.torso.rotation.z = -0.06 * olor * (1 - 0.5 * gusta);
        pu2.cab.rotation.set(0.09 * olor * (1 - gusta) - 0.08 * huele - 0.04 * gusta, 0.2 * olor, -0.04 * olor + 0.09 * gusta);
        ma2.cab.rotation.z = 0.08 * sube(des - 0.1, tg, 0.6); ma2.cab.rotation.x = 0.05 * campana(sirve - 0.2, des + 0.2, tg);
        vidaK(tg);
        C([0.75, 2.85, 7.2], [0.1, 2.5, 5.9], [-0.95, 1.6, -1.6], [-1.0, 1.55, -1.55], k, 40);
        return DIA(dist([-1, 1.7, -1.9])); } },
    // mamá apoya un vaso, y otro, frente a la silla vacía
    { id: '17a', en: [17, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const pone = W(17, 0), dos = W(17, 1), vasos = W(17, 2);
        cocinaViva(tg, { vasos: true, mantel: 0.14 });
        coc.pan.g.position.set(-1.12, 1.366, -1.5);
        const s1 = suave(pone - 0.15, dos - 0.2, tg), s2 = suave(dos + 0.12, vasos + 0.6, tg);
        const alto = V(-0.55, 2.3, -1.75);
        const v1 = V(-1.1, 2.05, -1.6).lerp(coc.VASO1, s1), v2 = alto.clone().lerp(coc.VASO2, s2); v2.y += 0.16 * Math.sin(PI * s2);
        coc.vasos[0].g.position.copy(v1); coc.vasos[1].g.position.copy(v2); coc.vasos[1].g.visible = tg > dos + 0.08;
        const va = v1.clone().lerp(v2, suave(dos - 0.22, dos + 0.2, tg)), m = va.clone().add(V(0.16, 0.22, -0.02));
        brazoK(ma2, 0, m.lerp(V(-0.45, 1.75, -1.95), sube(vasos + 0.6, tg, 0.4)), { curva: 1.05, codo: [-0.2, -0.1, 0.15] }); brazoK(ma2, 1, V(0.25, 1.4, -2.1), { curva: 0.5 });
        ma2.torso.rotation.x = 0.2; ma2.cab.rotation.set(0.2, -0.15, 0);
        caraEn(ma2, tg, [[0, 'sonrisa']], { mira: [-0.1, -0.5] });
        caraEn(pu2, tg, [[0, 'aliviada'], [dos + 0.1, 'neutra']], { mira: [0.45 * sube(dos, tg), -0.35 * sube(dos, tg)] });
        vidaK(tg);
        C([0.2, 3.05, 5.2], [-0.15, 2.65, 4.5], [-1.0, 1.25, -1.35], [-0.92, 1.2, -1.3], k, 40);
        return DIA(dist([-0.55, 1.4, -1.15]), { apert: 1.1 }); } },
    // "El otro es para tu hermana": sonriente y normal; a Pulga se le borra la sonrisa
    { id: '17b', en: [17, 5], foto: 0.85, pose: ({ t, tg, k }) => {
        const el = W(17, 7), herm = W(17, 12);
        cocinaViva(tg, { mantel: 0.16 });
        const g = ant(el - 0.2, el + 0.4, tg), sen = sube(W(17, 8) - 0.2, tg, 0.3) * (1 - sube(herm + 0.35, tg, 0.35));
        caraEn(ma2, tg, [[0, 'sonrisa']], { mira: [-0.45, -0.15 - 0.2 * sen] }); hablar(ma2, tg, T, 17, 7, 12, { fuerza: 1.15 });
        ma2.cab.rotation.set(0.08, -0.3 * g, 0.12 * g);
        brazoK(ma2, 0, V(-0.5, 1.6, -1.95).lerp(V(-0.65, 1.95, -1.45), sen), { curva: lerp(0.6, 0.35, sen), indice: lerp(0.5, 0, sen) }); brazoK(ma2, 1, V(0.25, 1.4, -2.1), { curva: 0.5 });
        caraEn(pu2, tg, [[0, 'aliviada'], [herm - 0.15, 'neutra'], [herm + 0.35, 'preocupada']], { mira: [0.4 * sube(el, tg), 0.1] });
        pu2.cab.rotation.y = 0.2 * sube(el, tg, 0.5);
        vidaK(tg);
        C([0.35, 2.9, 6.2], [0.05, 2.75, 5.3], [-0.85, 1.75, -1.8], [-0.8, 1.75, -1.8], k, 40);
        return DIA(dist([-0.8, 2.5, -2.3])); } },
    // Pulga: avance lento, mira de reojo la silla y traga saliva
    { id: '18a', en: [18, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const no = W(18, 1), herm = W(18, 3), reojo = sube(no, tg, 0.4), traga = campana(herm + 0.05, herm + 0.65, tg);
        cocinaViva(tg, { mantel: 0.14 + 0.35 * sube(herm + 0.2, tg) });
        caraEn(pu2, tg, [[0, 'preocupada'], [herm - 0.05, 'trago'], [herm + 0.7, 'miedo']], { mira: [0.55 * reojo, -0.22 * reojo] });
        pu2.cab.rotation.set(0.14 * traga, 0.16 * sube(W(18, 2), tg, 0.5), 0); pu2.torso.position.y = 0.78 + 0.05 * traga;
        brazoK(ma2, 0, V(-0.5, 1.6, -2.0), { curva: 0.6 }); brazoK(ma2, 1, V(0.25, 1.4, -2.1), { curva: 0.5 });
        const mm = suave(W(18, 2) - 0.2, W(18, 2) + 0.7, tg);
        caraEn(ma2, tg, [[0, 'sonrisa', { mira: [-0.4, -0.2] }], [W(18, 2), 'sonrisa', { mira: [0.1, -0.35] }]]);
        ma2.cab.rotation.set(0.05 * mm, -0.18 + 0.28 * mm, 0.07 * sube(no, tg, 0.8));
        vidaK(tg);
        C([-0.75, 2.35, 4.3], [-0.95, 2.2, 3.35], [-1.2, 1.3, -1.6], [-1.2, 1.28, -1.6], k, 38);
        return DIA(dist([-1.5, 1.9, -2.0]), { apert: 1.2 }); } },
    // La A
    { id: '19a', en: [19, 0], foto: 0.85, pose: ({ tg }) => partida(tg, 'A') },
    // La B
    { id: '19b', en: [19, 5], foto: 0.85, pose: ({ tg }) => partida(tg, 'B') },
    // las dos mitades vivas y la cuenta de 5 a 1
    { id: '20', en: [20, 0], foto: 0.6, pose: ({ tg }) => { const falta = T.total - 0.25 - tg; return partida(tg, null, falta <= 5 ? Math.max(0, falta) : null); } },
  ];
  // vida de fondo en todas las tomas (base() resetea a los compartidos antes de cada pose)
  for (const q of tomas) { const pose = q.pose; q.pose = a => {
    const o = pose(a), tg = a.tg;
    if (o.escena === 'cocina') { deriva(pu2.torso, tg, 0.4); deriva(ma2.torso, tg, 2.6, 0.025); deriva(co2.g, tg, 4.1); }
    else if (!o.escena) {
      if (pu.g.visible) { deriva(pu.torso, tg, 0.4); ladear(pu, tg, 0.9); }
      if (ab.g.visible) { deriva(ab.torso, tg, 2.6); ladear(ab, tg, 3.4); }
      if (co.g.visible) deriva(co.g, tg, 4.1);
      if (po.g.visible && q.id !== '15b') deriva(po.g, tg, 1.3);
    }
    return o; }; }
  function avanceSusto(k, salta) { return clamp(0.35 * k + 0.5 * salta + 0.15 * k * k); }

  const escenas = {
    recuerdo: { scene: scR },
    casa: { scene: scC, estado: (tg, o) => casa.estado(tg, o) },
    cocina: { scene: scK, estado: (tg, o) => coc.estado(tg, o) },
    claro: { scene: scP, estado: (tg, o) => claro.estado(tg, o.k, o) },
  };
  return { tomas, mitades, escenas };
}
