// 128 base compartida. Uso: const B = crearBase(T). Todo es función pura de t.
// EXPORTA en B:
//  T, cam, sc (escena cocina/afuera), sm (escena monte), coc (set_cocina), monte (set_patio), actores (grupo que pasa a la escena activa: colgar ahí lo propio)
//  personajes: pu (Pulga embarrada), otra (otraPulga: .sonrisa .beber .mostrar .vaso .cuchara), otraP (=otra.pu), mama, mp (mamaPeina), coB (Coco embarrado), pom (pombero), mano (manoPeluda)
//  objetos: frasco, cu (cuchara), vaso, sombra (sombra con sombrero, en la pared de la cocina: B.verSombra(x,y,esc))
//  base()  resetea y oculta todo (lo llama 128.js en cada cuadro) · extra(obj) lo registra para ocultarlo en base()
//  C(p0,p1,l0,l1,k,f0,f1) cámara · luz(p,a,i,color) · rim(p,i,color) · W(línea,palabra,fin) = at() · sube(t0,tg,dur) · golpe(t0,tg) · campana(a,b,tg)
//  poner(pj,x,y,z,ry) · brazo(pj,i,puntoMundo,{curva,codo,dir,giro}) · mirarCoco/coco(x,y,z,ry)
//  azul(k) luz de luna sobre pu · barroPu(v) barro/lágrima/pelo · ojosOtra(k) ojos amarillos · sonreir(k) sonrisa quieta de la Otra (sin caraEn en la misma toma)
//  marca(x,y,desde) palma/vaho en el vidrio de 'cocina' (queda desde ese segundo) · vaho(i,pos,k,esc) · ojos(i,pos,k) ojos sueltos · matas, agitar(tg,t0) (monte)
//  estirar(a,b,tiron) tela del pijama estirada entre dos puntos de mundo · VID = {x,y,z} centro del vidrio en 'cocina'
// pose({t,tg,k,d,at}) devuelve {lugar:'cocina'|'afuera'|'monte', borde:[rim,rim], apert, foco(dist), expo, sub, subHasta, ov, luzCara, persiana, puerta, farol, llave, lunaK}
import { THREE, V, mesh, grupo, esfera, tubo, clamp, lerp, suave, azar } from '../lib/base.js';
import { cocina } from '../lib/set_cocina.js';
import { patio } from '../lib/set_patio.js';
import { otraPulga, mamaPeina, frascoMiel, cuchara, vasoLeche, sombraPombero } from '../lib/props_miel.js';
import { pombero, manoPeluda, barroCoco } from '../lib/pombero.js';
import { pulga } from '../lib/reparto.js';
import { mama, coco } from '../lib/familia.js';
import { textura } from '../lib/materiales.js';
import { camara, avance, mundo } from '../lib/episodio.js';
import { rostro } from '../lib/caras.js';
import { articular } from '../lib/movimiento.js';

export default function crearBase(T) {
  const PI = Math.PI, ESC = 0.7;
  const cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 180);
  const sc = new THREE.Scene(), coc = cocina(sc), sm = new THREE.Scene(), monte = patio(sm);
  const actores = grupo(null, sc);
  const pu = articular(pulga()), otra = otraPulga(pulga()), otraP = otra.pu, ma = mama(), coB = coco(), pom = pombero(), mano = manoPeluda({ tam: 1.3 });
  const mp = mamaPeina(ma);
  const barro = barroCoco(coB, { nivel: 1 }); barro.poner(1);
  articular(otraP); articular(ma);
  actores.add(pu.g, otraP.g, ma.g, coB.g, pom.g, mano.g);
  mano.g.pj.cab = mano.g.pj.torso = mano.g;
  rostro(pu); rostro(otraP); rostro(ma);
  const frasco = frascoMiel(), cu = cuchara(), vaso = vasoLeche(); actores.add(frasco.g, cu.g, vaso.g);
  const extras = [frasco.g, cu.g, vaso.g];
  const extra = o => { extras.push(o); o.visible = false; return o; };

  // ---------- la cocina: sin el parante del medio de la ventana (tapaba la cara) ----------
  const gCoc = coc.grupos.cocina;
  gCoc.children.filter(m => m.isMesh && Math.abs(m.position.x - 1.15) < 0.01 && Math.abs(m.position.z + 3.5) < 0.01 && Math.abs(m.position.y - 2.6) < 0.01).forEach(m => { m.visible = false; });
  const VID = V(1.15, 2.6, -3.45);
  // las dos sillas tapaban a la Otra: apagadas (B.sillas(true) las vuelve a poner en esa toma)
  const sillas_ = gCoc.children.filter(m => m.isGroup && Math.abs(m.position.z + 1.4) < 0.01 && (Math.abs(m.position.x - 0.15) < 0.01 || Math.abs(m.position.x + 2.65) < 0.01));
  const sillas = v => sillas_.forEach(m => { m.visible = v; });

  // ---------- sombra con sombrero en la pared encalada ----------
  const sombra = sombraPombero({ opacidad: 0.9, borde: 3 }); gCoc.add(sombra.g);
  const verSombra = (x = -0.7, y = 0.95, e = 0.85) => { sombra.g.visible = true; sombra.g.position.set(x, y, -3.375); sombra.g.scale.setScalar(e); sombra.opacidad(1); };

  // ---------- Pulga de afuera: copia propia de los materiales para teñirla de luna ----------
  const mats = [], visto = new Map();
  pu.g.traverse(o => { if (!o.isMesh || !o.material.color) return; let m = visto.get(o.material);
    if (!m) { m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; visto.set(o.material, m); mats.push({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null }); }
    o.material = m; });
  // barro, lágrima y pelo mojado
  const barroG = grupo(null, pu.c), std = o => new THREE.MeshStandardMaterial(o);
  { const cab = pu.c.children.find(m => m.isMesh), molde = new THREE.Mesh(cab.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(), R = azar(1282);
    const mB = std({ color: 0x3a1c0c, roughness: 0.35, emissive: 0x070301 });
    for (const [x, y, r] of [[-0.55, -0.38, 0.17], [0.6, -0.3, 0.12], [0.22, 0.52, 0.13], [-0.14, -0.8, 0.11], [0.04, -0.22, 0.06], [-0.68, 0.1, 0.07]]) {
      for (let j = 0; j < 7; j++) { const px = x + (j ? (R() - 0.5) * r * 2.4 : 0), py = y + (j ? (R() - 0.5) * r * 1.6 : 0), q = j ? r * (0.18 + 0.3 * R()) : r;
        ray.set(V(px, py, 3), V(0, 0, -1)); const h = ray.intersectObject(molde)[0]; if (!h) continue;
        const b = mesh(esfera(q, 16, 10), mB, null, barroG, { cast: false }); b.position.copy(h.point); b.lookAt(h.point.clone().add(h.face.normal)); b.scale.set(1, 0.75, 0.14); } }
    const mP = std({ color: 0x241008, roughness: 0.15 });
    for (const [x0, x1, y1] of [[-0.35, -0.62, 0.22], [-0.15, -0.3, 0.36], [0.12, 0.02, 0.3], [0.34, 0.6, 0.18], [-0.6, -0.85, -0.2], [0.62, 0.86, -0.25]]) {
      const p = []; for (let i = 0; i <= 4; i++) { const k = i / 4, x = lerp(x0, x1, k), y = lerp(0.82, y1, k); ray.set(V(x, y, 3), V(0, 0, -1)); const h = ray.intersectObject(molde)[0]; p.push(V(x, y, (h ? h.point.z : 0.6) + 0.05)); }
      mesh(tubo(p, t => 0.032 * (1 - 0.7 * t), 20, 6), mP, null, barroG, { cast: false }); }
    const mT = new THREE.MeshPhysicalMaterial({ color: 0xbfe4ff, roughness: 0.03, clearcoat: 1, emissive: 0x2a5a7a, transparent: true, opacity: 0.85 });
    ray.set(V(0.47, -0.27, 3), V(0, 0, -1)); const h = ray.intersectObject(molde)[0];
    mesh(esfera(0.06, 16, 12), mT, [0.47, -0.27, (h?.point.z ?? 0.9) + 0.035], barroG, { s: [0.85, 1.35, 0.6], cast: false });
  }
  const mBP = std({ color: 0x3a1c0c, roughness: 0.45 }), barroT = grupo(null, pu.torso);
  { const R = azar(1283); for (let i = 0; i < 38; i++) { const x = (R() - 0.5) * 0.36, y = 0.02 + R() * 0.3 + R() * R() * 0.25, z = 0.72 * Math.sqrt(Math.max(0.01, 0.305 ** 2 - x * x)) - 0.002; const q = mesh(esfera(0.012 + R() * R() * 0.04, 10, 8), mBP, [x, y, z], barroT, { s: [1, 0.75, 0.18], cast: false }); q.rotation.y = Math.asin(clamp(x / 0.3, -1, 1)); } }
  const barroPu = v => { barroG.visible = barroT.visible = v; };
  const tinte = V(), blanco = new THREE.Color(1, 1, 1);
  const azul = (k = 1) => mats.forEach(({ m, c, e }) => { m.color.copy(c).multiply(blanco.clone().lerp(new THREE.Color(0.42, 0.66, 1.0), k)); if (e) m.emissive.copy(e).add(new THREE.Color(0.004 * k, 0.022 * k, 0.065 * k)); });

  // dedos de nene más gorditos (de cerca parecían huesos)
  for (const q of [pu, otraP, ma]) q.brazos.forEach(b => b.mano.dedos.forEach((d, i) => { d[0].scale.set(1.12, 1.12, 0.95);
    d.forEach(j => { const m = j.children.find(o => o.isMesh); m.geometry.computeBoundingBox(); const r = m.geometry.boundingBox.max.x, L = j.userData.L; m.geometry = new THREE.CapsuleGeometry(r * 0.94, L, 6, 14); m.geometry.rotateX(PI / 2); m.geometry.translate(0, 0, L / 2); }); }));

  // ---------- ojos amarillos de la Otra ----------
  const tsuave = textura(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
  const sprite = (color, op = 1, padre = actores) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tsuave, color, opacity: op, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); q.userData.noZ = true; padre.add(q); return q; };
  const irisO = []; otraP.ojos.forEach(o => o.g.traverse(m => { if (m.isMesh && m.material.emissiveMap) irisO.push(m.material); }));
  const haloO = otraP.ojos.map(o => { const q = sprite(new THREE.Color(1.6, 1.05, 0.08), 0.5, o.g); q.position.set(0, 0, 0.3); q.scale.setScalar(0.42); q.renderOrder = 5; return q; });
  const ojosOtra = (k = 1) => { irisO.forEach(m => { m.emissiveIntensity = 1.5 * k; }); haloO.forEach(q => { q.visible = k > 0.02; q.material.opacity = clamp(0.28 * k, 0, 0.8); }); };
  const sonreir = (k = 1) => { otraP.cara('neutra'); otra.sonrisa(k); };

  // luz de luna sobre la Otra (susto): base() la devuelve a 0
  const matsO = []; { const v = new Map(), fuera = new Set(); [otra.vaso.g, otra.cuchara.g].forEach(g => g.traverse(o => fuera.add(o)));
    otraP.g.traverse(o => { if (!o.isMesh || fuera.has(o) || !o.material.color || o.material.transparent || irisO.includes(o.material)) return; let m = v.get(o.material);
      if (!m) { m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; v.set(o.material, m); matsO.push({ m, c: m.color.clone() }); }
      o.material = m; }); }
  let lunaO = 0;
  const azulOtra = (k = 0) => { if (!k && !lunaO) return; lunaO = k; matsO.forEach(({ m, c }) => m.color.copy(c).multiply(new THREE.Color(1, 1, 1).lerp(new THREE.Color(0.3, 0.5, 0.95), k))); };

  // ---------- ojos sueltos, vaho y marcas de palma ----------
  const par = () => { const g = grupo(null, actores); for (const s of [-1, 1]) { const a = sprite(new THREE.Color(5, 3.4, 0.6), 1, g); a.position.x = s * 0.17; a.scale.set(0.2, 0.13, 1); const b = sprite(new THREE.Color(1.2, 0.7, 0.1), 0.55, g); b.position.x = s * 0.17; b.scale.setScalar(0.42); } return extra(g); };
  const sueltos = [par(), par(), par(), par()];
  const ojos = (i, p, k = 1) => { const q = sueltos[i]; q.visible = k > 0.01; q.position.set(...p); q.scale.set(k, k * clamp(k * 1.6 - 0.6), k); };
  const tVaho = textura(128, 128, c => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.6, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const tPalma = textura(256, 256, c => { c.clearRect(0, 0, 256, 256); c.filter = 'blur(1.5px)'; c.strokeStyle = c.fillStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round';
    c.beginPath(); c.ellipse(128, 168, 52, 56, 0, 0, 7); c.fill(); c.lineWidth = 27; for (const [x0, y0, x1, y1] of [[96, 130, 66, 58], [118, 120, 108, 32], [144, 120, 152, 34], [166, 134, 196, 66], [86, 182, 40, 138]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    c.globalCompositeOperation = 'destination-out'; const R = azar(9); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${R() * 0.6})`; c.beginPath(); c.arc(R() * 256, R() * 256, 2 + R() * 5, 0, 7); c.fill(); } });
  const planoV = (tex, color, op, w, h) => { const q = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color, opacity: op, transparent: true, depthWrite: false, fog: false }), null, gCoc, { cast: false, recv: false }); q.material.userData.sinRealce = true; q.userData.noZ = true; q.renderOrder = 4; return extra(q); };
  const marcas = [];
  const marca = (x, y, desde) => { const q = planoV(tPalma, 0xc4d8d0, 0.5, 0.42, 0.42); q.position.set(x, y, -3.44); q.rotation.z = x > 1.15 ? -0.2 : 0.2; marcas.push({ q, desde }); return q; };
  const vahos = [0, 1, 2].map(() => planoV(tVaho, 0xcfeaff, 0.5, 1, 0.75));
  const vaho = (i, p, k = 1, e = 0.6) => { const q = vahos[i]; q.visible = k > 0.01; q.position.set(p[0], p[1], -3.443); q.scale.setScalar(e * (0.6 + 0.4 * k)); q.material.opacity = 0.5 * k; };

  // ---------- matas del monte ----------
  const forma = new THREE.Shape(); forma.moveTo(0, -0.22); forma.quadraticCurveTo(0.14, 0, 0, 0.24); forma.quadraticCurveTo(-0.14, 0, 0, -0.22);
  const gHoja = new THREE.ShapeGeometry(forma, 5), Rh = azar(1280);
  const mHojas = [0x1f5a46, 0x2c7458, 0x164034].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide, emissive: 0x04120e }));
  const mata = (pos, r) => { const g = grupo(pos, sm); for (let i = 0; i < 110; i++) { const a = Rh() * 6.28, e = Rh() * 1.45, k = 0.35 + 0.65 * Rh(); mesh(gHoja, mHojas[i % 3], [Math.cos(a) * Math.cos(e) * r * k, Math.sin(e) * r * k * 1.25 + 0.1, Math.sin(a) * Math.cos(e) * r * k * 0.7], g, { r: [Rh() * 2 - 1, Rh() * 6.28, Rh() * 2 - 1], s: 0.8 + Rh() * 0.8 }); } return extra(g); };
  const matas = [mata([-2.3, 0, -1], 0.85), mata([2.4, 0, -2.5], 0.95), mata([-2.6, 0, -6], 1.1), mata([2.5, 0, -8], 1.0)];
  const agitar = (t, t0, k = 1) => matas.forEach((m, i) => { const u = t - t0 - i * 0.09, e = u > 0 ? Math.sin(Math.min(u, 1.6) * 8) * Math.exp(-u * 2.6) * suave(0, 0.12, u) : 0; m.rotation.z = 0.42 * e * k; m.scale.setScalar(1 + 0.22 * Math.abs(e) * k); });

  // ---------- tela del pijama estirada ----------
  const mPant = pu.torso.children.find(m => m.isMesh && m.material.map).material;
  const tela = extra(mesh(new THREE.BufferGeometry(), mPant, null, actores)); tela.frustumCulled = false;
  const estirar = (a, b, tiron = 0) => { const A = Array.isArray(a) ? V(...a) : a, Bb = Array.isArray(b) ? V(...b) : b, m = A.clone().lerp(Bb, 0.5); m.y -= 0.16 * (1 - tiron); tela.visible = true; tela.geometry.dispose(); tela.geometry = tubo([A, m, Bb], u => lerp(0.17, 0.05, Math.min(1, u * 1.5)) * (1 - 0.2 * tiron * Math.sin(PI * u)), 20, 12); };

  // ---------- ayudas ----------
  const B = {};
  const C = (p0, p1, l0, l1, k, f = 40, f1 = f) => { B.mira = camara(cam, [{ p: p0, l: l0, f }, { p: p1, l: l1, f: f1 }], avance(clamp(k))); return B.mira; };
  const luz = (p, a, i = 9, color = 0xffd2b0) => ({ p, a, i, color });
  const rim = (p, i = 12, color = 0x9cc8ff) => ({ p, i, color });
  const W = (l, w, fin) => T.lineas[l][w][fin ? 2 : 1];
  const sube = (a, t, d = 0.3) => suave(a - 0.04, a + d, t);
  const golpe = (a, t) => { const u = t - a; return u > 0 ? Math.sin(Math.min(u, 1.2) * 9) * Math.exp(-u * 4.5) * suave(0, 0.14, u) : 0; };
  const campana = (a, b, t) => Math.sin(PI * clamp((t - a) / (b - a))) ** 2;
  const poner = (pj, x, y, z, ry = 0) => { pj.g.visible = true; pj.g.position.set(x, y, z); pj.g.rotation.set(0, ry, 0); };
  const brazo = (pj, i, p, o = {}) => { const s = i ? 1 : -1; pj.g.updateMatrixWorld(true); const q = pj.torso.worldToLocal(Array.isArray(p) ? V(...p) : p.clone()); pj.brazos[i].poner(q, { curva: 0.45, codo: [s * 0.14, -0.08, -0.02], ...o }); };
  const coco_ = (x, y, z, ry = 0, t = 0) => { poner(coB, x, y, z, ry); coB.respirar(t); };

  const inicial = [pu, otraP, ma].map(p => ({ p, cab: p.cab.position.clone(), torso: p.torso.position.clone() }));
  const base = () => {
    pu.g.visible = otraP.g.visible = ma.g.visible = coB.g.visible = pom.g.visible = mano.g.visible = false;
    for (const { p, cab, torso } of inicial) { p.g.quaternion.identity(); p.g.position.set(0, 0, 0); p.g.scale.setScalar(p === ma ? 0.95 : 1); p.cab.position.copy(cab); p.cab.rotation.set(0, 0, 0); p.torso.position.copy(torso); p.torso.rotation.set(0, 0, 0); p.torso.scale.set(1, 1, 1); p.patas?.forEach(q => q.poner(0, 0, 0, 0)); }
    pu.cara('neutra'); pu.reposo(); otra.reposo(); mp.reposo(); ma.cara('neutra'); ma.sinTaza();
    coB.g.quaternion.identity(); coB.g.position.set(0, 0, 0); coB.g.scale.setScalar(ESC); coB.reposo(); coB.cuello.rotation.set(0, 0, 0); coB.cab.rotation.set(0, 0, 0); coB.torso.rotation.set(0, 0, 0); coB.cara();
    mano.g.scale.setScalar(1); pom.reposo(); pom.g.scale.setScalar(1); pom.g.rotation.set(0, 0, 0); pom.g.position.set(0, -20, 0);
    extras.forEach(o => o.visible = false); sombra.g.visible = false;
    matas.forEach(m => { m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.visible = true; });
    for (const o of [frasco.g, cu.g, vaso.g]) { o.quaternion.identity(); o.scale.setScalar(1); }
    frasco.nivel(1); frasco.brillo(1); vaso.nivel(0.85); cu.miel(0);
    azul(1); barroPu(true); ojosOtra(1); azulOtra(0); sillas(false);
    for (const p of [pu, otraP, ma]) p.brazos.forEach(b => b.mano.g.scale.setScalar(1));
  };
  const verMarcas = tg => marcas.forEach(({ q, desde }) => { q.visible = tg >= desde; });

  Object.assign(B, { sillas, T, cam, sc, sm, coc, monte, actores, pu, otra, otraP, mama: ma, mp, coB, pom, mano, frasco, cu, vaso, sombra, verSombra, base, extra, C, luz, rim, W, at: W, sube, golpe, campana, poner, brazo, coco: coco_, azul, azulOtra, barroPu, ojosOtra, sonreir, marca, verMarcas, vaho, ojos, matas, agitar, estirar, sprite, VID, ESC, mundo, lerp, clamp, suave });
  return B;
}
