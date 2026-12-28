// 126 LA LLORONA. ¿Quién falta en el abrazo? (COCO; no se dice). Pulga, Coco, la Llorona y mamá.
// Llora = boca triste y abierta, manos a la cara. No llora = sonrisa grande con dientes.
import { THREE, V, mesh, grupo, clamp, lerp, suave, azar } from '../lib/base.js';
import { rio } from '../lib/set_rio.js';
import { llorona } from '../lib/llorona.js';
import { pulga } from '../lib/reparto.js';
import { coco, mama } from '../lib/familia.js';
import { farolMano } from '../lib/props_silbon.js';
import { textura, madera } from '../lib/materiales.js';
import { cortes, camara, avance, parpadeo, mundo } from '../lib/episodio.js';
import { rostro, caraEn, hablar } from '../lib/caras.js';
import { pista, vivo, articular, caminar } from '../lib/movimiento.js';

export default async function (T) {
  const PI = Math.PI;
  const cam = new THREE.PerspectiveCamera(36, 9 / 16, 0.1, 180);
  const sc = new THREE.Scene(), set = rio(sc);
  const L = llorona(), pu = articular(pulga()), co = coco(), ma = articular(mama()); ma.sinTaza();
  sc.add(L.g, pu.g, co.g, ma.g); rostro(pu); rostro(ma);
  const farol = farolMano(); sc.add(farol.g);
  let vg = 0, barca = null, foco = null;

  // ---------- pelo y pijama mojados (desde a3a) ----------
  const mojables = new Map();
  mojables.set(pu.g.children.find(o => o.isGroup && o !== pu.torso)?.children.find(o => o.isMesh)?.material, null);
  pu.g.traverse(m => { if (m.isMesh && m.material.color && (m.material.color.getHex() === 0x3b1b10)) mojables.set(m.material, null); });
  pu.torso.children.forEach(m => { if (m.isMesh && m.material.map) mojables.set(m.material, null); });
  mojables.delete(undefined);
  for (const m of mojables.keys()) mojables.set(m, m.color.clone());
  const mojar = k => mojables.forEach((c, m) => m.color.copy(c).multiplyScalar(1 - 0.3 * k));

  // ---------- farolito lejano (la mamá que busca) y ventana que se prende ----------
  const tsuave = textura(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
  const sprite = (color, add = true) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tsuave, color, transparent: true, depthWrite: false, fog: false, ...(add ? { blending: THREE.AdditiveBlending } : {}) })); q.userData.noZ = true; sc.add(q); return q; };
  const lejos = [sprite(new THREE.Color(3, 1.7, 0.6)), sprite(new THREE.Color(0.8, 0.4, 0.1))];
  const casita = grupo(null, sc); { const mc = new THREE.MeshBasicMaterial({ color: 0x0b1024, fog: false }), mv = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 1.7, 0.55), fog: false });
    mesh(new THREE.BoxGeometry(2.2, 1.6, 0.2), mc, [0, 0, 0], casita); const s = new THREE.Shape(); s.moveTo(-1.35, 0); s.lineTo(1.35, 0); s.lineTo(0, 0.95); s.closePath(); mesh(new THREE.ShapeGeometry(s), mc, [0, 0.8, 0.11], casita);
    casita.userData.v = mesh(new THREE.PlaneGeometry(0.65, 0.75), mv, [0.3, -0.05, 0.12], casita); }
  // coloca en la pantalla (ndc) a distancia d de la cámara
  const enPantalla = (x, y, d) => { cam.updateMatrixWorld(true); const p = V(x, y, 0.5).unproject(cam).sub(cam.position).normalize(); return p.multiplyScalar(d).add(cam.position); };
  const farolLejos = (x, y, t, d = 17, k = 1) => { const p = enPantalla(x + 0.02 * Math.sin(t * 0.7), y + 0.008 * Math.sin(t * 5), d);
    lejos.forEach((q, i) => { q.visible = true; q.position.copy(p); q.scale.setScalar((i ? 0.75 : 0.22) * k * (1 + 0.06 * Math.sin(t * 8.3))); }); };

  // ---------- gotas, lágrimas, burbujas, astillas, tela, surcos, huellas, reflejo ----------
  const R = azar(1260), az = Array.from({ length: 90 }, () => [R(), R(), R(), R()]);
  const mAgua = new THREE.MeshStandardMaterial({ color: 0xbfd8ff, emissive: 0x2a4470, roughness: 0.15, transparent: true, opacity: 0.75, depthWrite: false });
  const gotas = Array.from({ length: 50 }, () => mesh(new THREE.SphereGeometry(0.024, 8, 6), mAgua, null, sc, { cast: false }));
  // cae agua del pelo, los brazos y la falda de la Llorona
  const chorrea = (t, n = 50, k = 1) => { L.g.updateMatrixWorld(true); const e = L.g.scale.x; gotas.forEach((q, i) => { if (i >= n) return; const [a, b, c, d] = az[i], u = (t * (0.9 + 0.5 * d) + c) % 1;
    const base = i % 3 === 0 ? mundo(L.cab, [(a - 0.5) * 1.2, -0.3 - b * 0.9, 0.35]) : mundo(L.g, [(a - 0.5) * (i % 3 === 1 ? 2.6 : 1.6), 1.2 + b * 2.6, 0.4 + 0.2 * d]);
    q.visible = true; q.position.copy(base); q.position.y -= 2.6 * u * u * e; q.scale.set(k, k * (1.5 + 2 * u), k); }); };
  const burbujas = Array.from({ length: 26 }, () => mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0xcfe4ff, emissive: 0x3a5a8a, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false }), null, sc, { cast: false }));
  const tabla = madera('#8a6440', { rug: 0.65 }); tabla.emissive.set(0x1a1410);
  const astillas = Array.from({ length: 18 }, (_, i) => mesh(new THREE.BoxGeometry(0.2 + 0.55 * az[i][0], 0.11, 0.2 + 0.1 * az[i][1]), tabla, null, sc));
  const tablones = set.grupos.puente.children.filter(m => m.isMesh && Math.abs(m.position.y + 0.065) < 0.02);
  // baranda del lado de la cámara: se saca solo cuando Pulga se cuelga del borde (a7a)
  const baranda = set.grupos.puente.children.filter(m => { if (!m.isMesh) return false; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().translate(m.position); return b.min.x > 0.9 && b.max.x < 1.8; });   // también los puntales, para que el bote pase por debajo
  const agujero = mesh(new THREE.PlaneGeometry(2.55, 1.5), new THREE.MeshBasicMaterial({ color: 0x03060f }), null, sc, { cast: false, recv: false }); agujero.rotation.x = -PI / 2;
  // jirón de vestido que Coco tira
  const jg = new THREE.PlaneGeometry(1, 1, 16, 4), jiron = mesh(jg, new THREE.MeshStandardMaterial({ color: 0xc4d0e4, emissive: 0x3a4c70, roughness: 0.65, side: THREE.DoubleSide }), null, sc); jiron.frustumCulled = false;
  const tirar = (A, B, ancho, roto, suelto = false) => { const p = jg.attributes.position, lado = V().subVectors(B, A).cross(V(0, 1, 0)).normalize();
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 16; i++) { const u = i / 16, v = j / 4 - 0.5, q = A.clone().lerp(B, roto ? lerp(0.45, 1, u) : u), w = suelto ? ancho * (1 - 0.55 * u) * (u < 0.01 ? 1 + 0.6 * Math.sin(j * 2.6) : 1) : ancho * (1 - 0.75 * Math.sin(PI * u) * 0.8 - 0.45 * u) * (1 + (roto && u < 0.01 ? 0.5 * Math.sin(j * 2.6) : 0));
      q.addScaledVector(lado, v * w * 0.4); q.y += v * w - (suelto ? 0.55 * Math.sin(PI * u) : roto ? 0.45 * (1 - u) : 0.12 * Math.sin(PI * u)); p.setXYZ(j * 17 + i, q.x, q.y, q.z); }
    p.needsUpdate = true; jg.computeVertexNormals(); jiron.visible = true; };
  // jirón arrancado: cuelga de la boca, toca el piso y arrastra, con los bordes deshilachados (cae = 0 recién rasgado → 1 colgado)
  const colgar = (boca, cae) => { const p = jg.attributes.position, fin = boca.clone().add(V(lerp(-1.5, -1.25, cae), lerp(-0.1, -2, cae), 0.55)), medio = boca.clone().add(V(lerp(-0.7, -0.1, cae), lerp(-0.5, -1.7, cae), 0.35));
    fin.y = Math.max(0.1, fin.y); medio.y = Math.max(0.1, medio.y);
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 16; i++) { const u = i / 16, v = j / 4 - 0.5, q = boca.clone().multiplyScalar((1 - u) ** 2).addScaledVector(medio, 2 * u * (1 - u)).addScaledVector(fin, u * u);
      const tg_ = medio.clone().sub(boca).multiplyScalar(1 - u).add(fin.clone().sub(medio).multiplyScalar(u)).normalize(), ancho = V().crossVectors(tg_, V(0.15, 0.1, 1)).normalize();
      const w = lerp(0.16, 0.62, Math.min(1, u * 2.2)) * (1 + (j % 4 ? 0 : 0.16 * Math.sin(i * 2.4 + j)));
      q.addScaledVector(ancho, v * w); q.z += 0.04 * Math.sin(u * 9 + j * 0.8); if (i === 16) q.addScaledVector(tg_, j % 2 ? -0.18 : 0.04); p.setXYZ(j * 17 + i, q.x, q.y, q.z); }
    p.needsUpdate = true; jg.computeVertexNormals(); jiron.visible = true; };
  // jirón con la MISMA tela del vestido (a2a, a2b) y el colgajo que queda en la falda al rasgarse
  const mJiron = jiron.material; let mVestido = null; L.g.traverse(m => { if (m.isMesh && m.geometry.attributes.position.count === 121 * 37 && !mVestido) mVestido = m.material; });
  const colgajo = mesh(new THREE.PlaneGeometry(1, 1, 16, 4), mVestido, null, sc); colgajo.frustumCulled = false;
  // tela angosta con pliegues entre A (vestido) y B (boca); tensa 0..1 = cuánto se estira (se afina y se endereza)
  const estirar = (geo, A, B, a0, a1, tensa, t, desgarro = 0) => { const p = geo.attributes.position, d = V().subVectors(B, A).normalize(), lado = V().crossVectors(d, V(0, 0, 1)).normalize(), frente = V().crossVectors(lado, d).normalize();
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 16; i++) { const u = i / 16, v = j / 4 - 0.5, q = A.clone().lerp(B, u), w = lerp(a0, a1, suave(0, 0.65, u)) * (1 - 0.35 * tensa * Math.sin(PI * u));
      q.addScaledVector(lado, v * w * (1 + (j % 4 ? 0 : 0.14 * Math.sin(i * 2.3 + j)))); q.addScaledVector(frente, (j % 2 ? 0.085 : -0.03) * (0.5 + w) * (1 + 0.3 * Math.sin(u * 7 + t * 2)));
      q.y -= (1 - tensa) * 0.45 * Math.sin(PI * u); if (i === 16 && desgarro) q.addScaledVector(d, j % 2 ? -0.2 * desgarro : 0.05); p.setXYZ(j * 17 + i, q.x, q.y, q.z); }
    p.needsUpdate = true; geo.computeVertexNormals(); };
  // estela del bote a la deriva (a7b)
  const testela = textura(64, 256, c => { const r = azar(9); c.fillStyle = '#000'; c.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 9) { const a = (1 - y / 256) * (0.55 + 0.45 * r()); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.ellipse(32, y + 4, 8 + 22 * r(), 2.6, 0, 0, 7); c.fill(); } });
  const estelas = Array.from({ length: 2 }, () => mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xa9c6f5, transparent: true, opacity: 0.75, alphaMap: testela, depthWrite: false }), null, sc, { cast: false, recv: false }));
  const tsur = textura(64, 256, c => { const r = azar(31); c.fillStyle = '#000'; c.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 4) { const a = Math.min(1, y / 70, (256 - y) / 30); c.fillStyle = `rgba(255,255,255,${a * (0.5 + 0.5 * r())})`; c.fillRect(20 + 9 * r(), y, 14 + 12 * r(), 6); } });
  const msurco = new THREE.MeshBasicMaterial({ color: 0x07040a, transparent: true, opacity: 0.95, alphaMap: tsur, depthWrite: false });
  const surcos = Array.from({ length: 4 }, () => mesh(new THREE.PlaneGeometry(1, 1), msurco, null, sc, { cast: false, recv: false, r: [-PI / 2, 0, 0] }));
  const thu = textura(64, 128, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, 64, 27, 56, 0, 0, 7); c.fill(); });
  const huellas = Array.from({ length: 10 }, () => mesh(new THREE.PlaneGeometry(0.26, 0.43), new THREE.MeshBasicMaterial({ color: 0x140b07, alphaMap: thu, transparent: true, depthWrite: false }), null, sc, { cast: false, recv: false }));
  // reflejo de los dos chicos en el agua (a5a)
  const tref = textura(512, 640, c => { const forma = new OffscreenCanvas(512, 640).getContext('2d'); forma.fillStyle = '#fff';
    const chico = (x, k, nena) => { const c = forma; c.save(); c.translate(x, 600); c.scale(k, k); c.beginPath(); c.arc(0, -420, 48, 0, 7); c.fill(); c.fillRect(-12, -385, 24, 30);
      if (nena) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 52, -398, 15, 36, -s * 0.35, 0, 7); c.fill(); }
      c.beginPath(); c.moveTo(-34, -365); c.lineTo(34, -365); c.lineTo(nena ? 74 : 40, -180); c.lineTo(nena ? -74 : -40, -180); c.fill();
      for (const s of [-1, 1]) { c.fillRect(s * 22 - 13, -190, 26, 180); c.beginPath(); c.ellipse(s * 27, -10, 23, 12, 0, 0, 7); c.fill(); c.save(); c.translate(s * 32, -350); c.rotate(-s * 0.5); c.fillRect(-10, 0, 20, 150); c.restore(); } c.restore(); };
    chico(158, 1.06, true); chico(362, 0.82, false);
    forma.strokeStyle = '#fff'; forma.lineWidth = 22; forma.lineCap = 'round'; forma.beginPath(); forma.moveTo(262, 372); forma.lineTo(286, 408); forma.lineTo(305, 385); forma.stroke();
    // borde de luna alrededor y cuerpo azul oscuro translúcido
    c.shadowColor = 'rgba(170,200,240,.55)'; c.shadowBlur = 16; for (let i = 0; i < 1; i++) c.drawImage(forma.canvas, 0, 0);
    c.shadowBlur = 0; forma.globalCompositeOperation = 'source-in'; forma.fillStyle = 'rgba(14,30,66,.92)'; forma.fillRect(0, 0, 512, 640); c.filter = 'blur(2px)'; c.drawImage(forma.canvas, 0, 0); });
  const gref = new THREE.PlaneGeometry(2.7, 3.4, 24, 40), ref0 = gref.attributes.position.array.slice();
  const reflejo = mesh(gref, new THREE.MeshBasicMaterial({ map: tref, color: new THREE.Color(0.95, 1.0, 1.1), transparent: true, depthWrite: false }), null, sc, { cast: false, recv: false }); reflejo.userData.noZ = true;

  // ---------- ayudas ----------
  const ponerL = (x, y, z, ry = 0, s = 1) => { L.g.visible = true; L.g.position.set(x, y, z); L.g.rotation.set(0, ry, 0); L.g.scale.setScalar(s); };
  // mueve a la Llorona para que su cabeza quede en p (llamar al final de su pose)
  const cabezaEn = (p) => { p = [p[0] + 0.07 * Math.sin(vg * 1.3), p[1] + 0.05 * Math.sin(vg * 1.9), p[2] + 0.04 * Math.sin(vg * 0.9)]; L.g.updateMatrixWorld(true); const h = mundo(L.cab); L.g.position.add(V(...p).sub(h)); L.g.updateMatrixWorld(true); return V(...p); };
  const ponerPu = (x, y, z, ry = 0) => { pu.g.visible = true; pu.g.position.set(x, y, z); pu.g.rotation.set(0, ry, 0); };
  const ponerCo = (x, y, z, ry = 0, { orejas = 0, cara = 'neutra', mira = [0, 0], menea = 0.4, ladra = 0, t = vg } = {}) => {
    co.g.visible = true; co.g.position.set(x, y, z); co.g.rotation.set(0, ry, 0); co.cara(cara, mira); co.orejas(orejas); co.menear(t * 0.45, menea); co.respirar(t);
    if (ladra) { co.boca(0.85 * ladra); co.cab.rotation.x -= 0.3 * ladra; co.torso.rotation.x -= 0.08 * ladra; } };
  const brazoPu = (i, p, curva = 0.4, codo = null) => { const s = i ? 1 : -1; pu.brazos[i].poner([p[0], p[1] + 0.02 * Math.sin(vg * 1.9 + i * 1.4), p[2] + 0.015 * Math.sin(vg * 1.3 + i)], { curva, codo: codo || [s * 0.14, -0.08, -0.02] }); };
  const brazoMa = (i, p, dir = null, curva = 0.45) => { const s = i ? 1 : -1; ma.brazos[i].poner(p, { curva, codo: [s * 0.3, -0.2, -0.05], ...(dir ? { dir } : {}) }); };
  // personajes subidos al bote: se llama después de set.estado
  const enBote = (g, [x, y, z], ry = 0, rx = 0) => { barca.updateMatrixWorld(true); g.position.copy(barca.localToWorld(V(x, y, z))); g.quaternion.copy(barca.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ'))); };
  const C = (p0, p1, l0, l1, k, f = 36, f1 = f) => { const e = avance(clamp(k)); foco = camara(cam, [{ p: p0, l: l0, f }, { p: p1, l: l1, f: f1 }], e); return foco; };
  const luz = (p, a, i = 9, color = 0xffd2b0) => ({ p, a, i, color });
  const rim = (p, i = 12, color = 0xbcd0ff) => ({ p, i, color });
  const sube = (a, t, d = 0.32) => suave(a - 0.04, a + d, t);
  const golpe = (a, t) => { const u = t - a; return u > 0 ? Math.sin(Math.min(u, 1.2) * 9) * Math.exp(-u * 4.5) * suave(0, 0.16, u) : 0; };
  const campana = (a, b, t) => Math.sin(Math.PI * clamp((t - a) / (b - a))) ** 2;
  // luz de luna propia para el lomo de Coco (siempre en escena, apagada)
  const lomo = new THREE.PointLight(0xbcd4ff, 0, 6, 1.6); sc.add(lomo);
  const lunaEnCoco = i => { co.g.updateMatrixWorld(true); lomo.position.copy(co.g.position).add(V(-0.5, 2.3, -0.7)); lomo.intensity = i; };
  // la mano de pj queda clavada en un punto del mundo (o del torso de otro)
  const enTorso = (pj, w) => { pj.torso.updateWorldMatrix(true, false); return pj.torso.worldToLocal(w.clone()); };

  // ---------- cuadro 0 y cierre (u = tiempo en a0; u<0 en la última toma) ----------
  const camA0 = (u, dz = 0) => { const e = avance(clamp((u + 1) / 4)); return { p: [lerp(0.25, 0.05, e), lerp(2.2, 2.3, e), lerp(11.9, 10.8, e) + dz], l: [0, lerp(3.2, 3.15, e), lerp(1.5, 1.6, e) + dz], f: 38 }; };
  const velo0 = 0.74, cierne0 = u => 0.25 * suave(-0.7, 0.7, u);
  // u = tiempo de a0 (<= 0 en la última toma, que termina en u = 0); dz corre toda la composición; chicos = Pulga y Coco adelante
  const apertura = (u, velo, cierne, dz = 0, chicos = true) => {
    vg = u;
    L.reposo(); L.respirar(u); ponerL(0, -0.15, 0.4 + 0.3 * u + dz, 0, 1.24);
    L.hundir(0.12 - 0.05 * u); L.agachar(0.48 + 0.07 * u + 0.2 * cierne); L.abrirBrazos(0.3 + 0.05 * u + 0.55 * cierne); L.velo(velo); L.sonreir(0.8, 0); L.borde(1.25); L.mirar(0, 0.12);
    if (chicos) {
      ponerPu(-0.68, 0, 4.4, PI + 0.12); vivo(pu, u, { semilla: 2, cuanto: 0.5 }); pu.cab.rotation.x -= 0.25 + 0.08 * cierne; pu.torso.rotation.x -= 0.06 + 0.05 * u + 0.08 * cierne; caraEn(pu, u, [[-9, 'miedo']]);
      brazoPu(0, [-0.6, 0.2, 0.1]); brazoPu(1, [0.6, 0.2, 0.1]);
      ponerCo(0.72, 0, 4.5, PI - 0.2, { t: u, orejas: -0.8 + 0.2 * Math.sin(u * 2.4), menea: 0.15 }); co.cab.rotation.x -= 0.2 + 0.1 * cierne; co.cab.rotation.y += 0.12 * u; co.torso.rotation.x -= 0.04 * u;
    }
    set.salpicar(vg - u - 0.45, [0, 0, 0.9 + dz], 0.9);
    chorrea(u);
    return { lugar: 'orilla', expo: 1.12, apert: 0.5, niebla: 1.0, foco: 10, luna: [-4.4, 10.5, -30 + dz], lunaK: 1.15,
      luzCara: luz([-2, 5.5, 7 + dz], [0, 4, 1 + dz], 9, 0xcfe0ff), borde: [rim([3.6, 6, -2 + dz], 18), rim([-3.8, 5.5, -1.5 + dz], 12)] };
  };
  const tUlt = (Math.ceil(T.total * 24 - 1e-6) - 1) / 24;

  let W;
  const tomas = [
    { id: 'a0', en: [0, 0], foto: 0.04, pose: ({ tg, at }) => { const dj = at(0, 2), cierne = cierne0(tg) + 0.75 * suave(at(0, 4) - 0.2, at(0, 4) + 0.8, tg);
        const o = apertura(tg, lerp(velo0, 1, suave(0, dj + 0.25, tg)), cierne); const c = camA0(tg); foco = camara(cam, [c, c], 0); farolLejos(0.66, 0.16, tg);
        return { ...o, ov: tg < 2.4 ? [{ tipo: 'gancho' }] : [] }; } },
    // primer plano: la sonrisa se abre
    { id: 'a0b', en: [0, 5], foto: 0.9, pose: ({ t, k, tg, at }) => { L.reposo(); L.respirar(tg); ponerL(0, -0.15, 1); L.agachar(0.2); const ab_ = sube(at(0, 8), tg, 0.4); L.sonreir(lerp(0.8, 1, ab_), ab_); const lado = sube(at(0, 6), tg, 0.35); L.mirar(0.05 * Math.sin(t) - 0.28 * lado, 0.05 - 0.14 * lado); L.borde(1.1);
        const h = cabezaEn([0, 4.4, 1]);
        C([-1.3, 4.15, 6.6], [-0.75, 4.2, 5.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.1, h.z], k, 29);
        chorrea(tg, 24, 0.6); farolLejos(0.72, 0.36, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 1.4, ov: tg < 2.4 ? [{ tipo: 'gancho' }] : [], luna: [3.5, 11, -30], luzCara: luz([-2, 5, 5], [h.x, h.y, h.z], 6, 0xd6e4ff), borde: [rim([2.5, 6, -2], 14), rim([-3, 5, 0], 8)] }; } },
    // sale del río y agarra a Pulga (de costado)
    { id: 'a1a', en: [1, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const ag = at(1, 5), ext = suave(at(1, 3) - 0.1, ag + 0.28, tg);
        C([2.4, 3.3, 16.6], [0.8, 3.0, 15.2], [0, 2.7, 3], [0.2, 2.45, 3], k, 34);
        ponerPu(1.45, 0, 3.3, -PI / 2 + 0.45); vivo(pu, tg, { semilla: 3, cuanto: 0.4 }); const tiron = sube(ag + 0.1, tg);
        pu.torso.rotation.x -= 0.12 * tiron; pu.g.position.x -= 0.18 * tiron; const pisa = campana(ag + 0.05, ag + 0.45, tg); pu.patas.forEach((p, i) => p.poner(i ? 0 : 0.14 * tiron, i ? 0 : 0.16 * pisa, 0, 0)); caraEn(pu, t, [[0, 'preocupada'], [ag - W.t0, 'enormes']]);
        brazoPu(0, [-0.45, 0.15, 0.1]); brazoPu(1, [0.62, 0.45, 0.35]);
        L.reposo(); L.respirar(tg); ponerL(lerp(-1.75, -1.2, suave(0, 1.8, t)), -0.15, 2.9, PI / 2 - 0.65); L.hundir(0.12 * (1 - suave(0, 1.2, t))); L.mirar(0.35, 0); L.agachar(0.2 + 0.3 * ext); L.sonreir(0.85); L.deslizar(0, 0.6);
        pu.g.updateMatrixWorld(true); const m = mundo(pu.brazos[1].mano.g); L.estirarBrazo(-1, m.clone().add(V(-0.12, 0.06, 0.06)), ext);
        chorrea(tg); set.salpicar(W.t0 - 0.2, [-1.8, 0, 1.9], 0.7); farolLejos(0.7, 0.38, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.6, foco: 11.5, luzCara: luz([2, 4.5, 8], [0.5, 2.5, 3], 10, 0xdfe6ff), borde: [rim([-4, 6, 0], 18), rim([4, 4, 1], 8)] }; } },
    // la acerca a su cara
    { id: 'a1b', en: [1, 8], foto: 0.85, pose: ({ t, k, tg, at }) => { const sb = sube(W.t0 + 0.05, tg, 0.35), pega = sube(at(1, 9), tg);
        L.reposo(); L.respirar(tg); ponerL(-1.5, -0.15, 2.8, PI / 2 - 0.72); L.agachar(0.75 + 0.15 * pega); L.sonreir(1); L.mirar(0.15, 0.05 * pega);
        const h = cabezaEn([-0.72 + 0.14 * pega, 3.5, 3.0]);
        const px = h.x + lerp(1.75, 1.28, pega), py = lerp(0.3, h.y - 2.3, sb);
        ponerPu(px, py, 3.12, -PI / 2 + 0.55); vivo(pu, tg, { semilla: 4, cuanto: 0.5 }); pu.cab.rotation.x -= 0.22 * pega; pu.torso.rotation.x -= 0.1 * pega; caraEn(pu, t, [[0, 'enormes']], { mira: [0.1, 0.1] });
        pu.patas.forEach((p, i) => p.poner(0.18 * Math.sin(tg * 9 + i * PI) * sb, 0, 0, 0.06 * sb));
        brazoPu(0, [-0.6, 0.55, 0.15]); brazoPu(1, [0.55, 0.3, 0.3]);
        L.estirarBrazo(-1, [px - 0.12, py + 1.1, 3.62], 1); L.estirarBrazo(1, [px - 0.1, py + 1.05, 2.55], 1);
        C([1.3, h.y + 0.1, 13.2], [0.5, h.y, 11.7], [h.x + 0.7, h.y - 0.45, 3], [h.x + 0.66, h.y - 0.35, 3], k, 28);
        chorrea(tg, 24, 0.7); farolLejos(0.72, 0.3, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 1.0, luzCara: luz([1.2, 4.6, 8], [0, 3.2, 3], 8, 0xe4e8ff), borde: [rim([-4, 6, 0], 16), rim([4, 5, 0], 8)] }; } },
    // Coco muerde el vestido y tironea
    { id: 'a2a', en: [2, 0], foto: 0.9, pose: ({ t, k, tg, at }) => { const m = at(2, 2), r = at(2, 4), salta = clamp((tg - W.t0 + 0.04) / (m + 0.06 - W.t0)), tira = suave(m + 0.08, r + 0.12, tg), roto = tg > r + 0.12;
        L.reposo(); L.respirar(tg); ponerL(-0.55, -0.15, 3.1 - 0.12 * t, 0.2); L.sonreir(1); L.agachar(0.22); L.mirar(0.3, -0.25); L.deslizar(0, 0.5);
        const px = -1.45, pz = 3.7 - 0.1 * t; ponerPu(px, 0, pz, 0.7); vivo(pu, tg, { semilla: 5, cuanto: 0.5 }); pu.torso.rotation.z -= 0.12; pu.cab.rotation.y += 0.25; caraEn(pu, t, [[0, 'miedo']], { mira: [0.3, -0.3] }); brazoPu(0, [-0.45, 0.2, 0.2]); brazoPu(1, [0.55, 0.45, 0.25]);
        L.estirarBrazo(-1, [px - 0.3, 1.4, pz - 0.05], 1);
        // salto en arco hasta la falda, muerde y tironea hacia atrás con las patas clavadas (dos sacudones lentos)
        const suelta_ = suave(r + 0.12, r + 0.5, tg), da = campana(r - 0.34, r - 0.02, tg), jx = lerp(2.6, 0.55, salta) + 0.95 * tira + 0.14 * da + 0.22 * suelta_, jz = lerp(5.0, 4.15, salta), clav = salta >= 1 ? sube(m + 0.06, tg, 0.2) * (1 - 0.6 * suelta_) : 0;
        ponerCo(jx, 1.25 * Math.sin(PI * salta), jz, -PI * 0.54, { orejas: salta < 1 ? 0.7 : -0.6, menea: 0.2 }); co.boca(salta < 0.85 ? 0.85 : 0.22, false); co.serio();
        // en el aire: nariz arriba y después abajo; clavado: pecho al piso, cola arriba
        co.g.rotation.order = 'YXZ'; co.g.rotation.x = salta < 1 ? -0.55 * Math.cos(PI * salta) * Math.sin(PI * salta) - 0.15 * Math.sin(PI * salta) : 0.2 * clav + 0.05 * da;
        co.traseras.forEach(q => q.rotation.x = salta < 1 ? 0.8 * Math.sin(PI * salta) : -0.2 * clav); co.cab.rotation.x += 0.12 * clav - 0.2 * da; co.g.position.y += 0.1 * clav; co.cab.rotation.z += 0.24 * clav * (1 - suelta_) * Math.sin((tg - m) * 10); co.torso.rotation.y += 0.1 * clav * (1 - suelta_) * Math.sin((tg - m) * 10 - 0.6);
        co.g.updateMatrixWorld(true); const boca = mundo(co.c, [0, -0.15, 0.55]); L.g.updateMatrixWorld(true);
        const A = mundo(L.g, [-0.05, 2.3, 0.75]);
        if (tg > m - 0.03) { jiron.material = mVestido; jiron.visible = true;
          if (!roto) estirar(jg, A, boca, 0.95, 0.24, tira * (0.7 + 0.3 * sube(r - 0.2, tg, 0.2)), tg);
          else { colgar(boca.clone().add(V(0.03, 0.02, 0.05)), suelta_); colgajo.visible = true; estirar(colgajo.geometry, A, A.clone().add(V(lerp(0.55, 0.08, suelta_), lerp(-0.25, -0.8, suelta_), 0.1)), 0.9, 0.35, 1 - suelta_, tg, 1); } }
        C([1.0, 3.1, 15.4], [0.6, 2.8, 14.1], [0.1, 2.75, 3.4], [0.3, 2.55, 3.6], k, 35);
        chorrea(tg, 24); farolLejos(0.7, 0.45, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.6, foco: 8.8, luzCara: luz([2.5, 4, 9], [0, 1.5, 4], 10, 0xffe2cc), borde: [rim([-4, 6, 0], 16), rim([4, 5, 1], 9)] }; } },
    // pero ella los arrastra al agua
    { id: 'a2b', en: [2, 5], foto: 0.8, pose: ({ t, k, tg, at, d }) => { const a = at(2, 8), ag = at(2, 13), cae = sube(a - 0.06, tg, 0.24), bote_ = campana(a + 0.14, a + 0.42, tg);
        const z = pista(tg, [[W.t0, 3.5], [a, 3.15], [ag, 0.85], [W.t1 + 0.3, 0.25]]), y = (x, zz) => set.altura.orilla(x, zz);
        L.reposo(); L.respirar(tg); ponerL(0, -0.15, z - 1.15, 0.65); L.sonreir(1); L.agachar(0.42); L.deslizar(0, 0.9); L.mirar(-0.2, -0.2);
        // Pulga: de frente a la que la arrastra (3/4 a cámara), cae sentada con las piernas adelante
        const zp = z + 1.0, py = y(-0.55, zp) - 0.55 * cae + 0.09 * bote_; ponerPu(-0.55, py, zp, 2.15); caraEn(pu, t, [[0, 'miedo'], [a - W.t0, 'enormes']]);
        pu.torso.rotation.x += 0.12 * (1 - cae) - 0.3 * cae; pu.cab.rotation.x += 0.12 * cae; pu.cab.rotation.y -= 0.3 * cae;
        const paso = Math.sin(tg * 9) * (1 - cae); pu.patas.forEach((p, i) => p.poner(lerp(0.2 * (i ? 1 : -1) * paso, 0.62, cae), lerp(0, 0.55 + 0.04 * Math.sin(tg * 11 + i * 2), cae), 0.35 * cae));
        brazoPu(0, [-0.6, lerp(0.4, 0.15, cae), 0.15]); brazoPu(1, [0.5, 0.82, 0.6]);
        pu.g.updateMatrixWorld(true); const muneca = mundo(pu.brazos[1].mano.g); L.estirarBrazo(-1, muneca.clone().add(V(0.02, 0.06, -0.06)), 1);
        const zc = z + 1.65; ponerCo(-2.15, y(-2.15, zc) + 0.02, zc, 2.45, { orejas: -0.8, menea: 0 }); co.sentado(cae); co.boca(0.22, false); co.serio(); co.cab.rotation.x += 0.15;
        co.g.updateMatrixWorld(true); L.g.updateMatrixWorld(true); jiron.material = mVestido; jiron.visible = true; estirar(jg, mundo(L.g, [-0.5, 1.7, 0.6]), mundo(co.c, [0, -0.15, 0.55]), 0.75, 0.22, 1, tg);
        surcos.forEach((s, i) => { const x = [-0.75, -0.35, -2.35, -1.95][i], ini = i < 2 ? 4.3 : 4.9, fin = Math.max(2.1, i < 2 ? zp : zc), largo = ini - fin; s.visible = tg > a && largo > 0.05; s.position.set(x, 0.035, (ini + fin) / 2); s.scale.set(0.5, Math.max(0.01, largo), 1); });
        if (tg > ag - 0.04) set.salpicar(ag - 0.04, [-1.0, 0, 1.35], 1.7);
        C([10.2, 5.6, 11.6], [9.0, 4.9, 8.6], [-0.45, 1.6, 3.6], [-0.45, 1.3, 2.0], k, 37);
        chorrea(tg, 20); farolLejos(0.7, 0.52, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.5, foco: 13, niebla: 0.8, luna: [-30, 13, -16], luzCara: luz([6, 4.5, 4], [-0.6, 1.2, 2.5], 14, 0xffe2cc), borde: [rim([-5, 6, -2], 18), rim([-2, 5, 6], 10)] }; } },
    // se suelta y salta al bote
    { id: 'a3a', en: [3, 0], foto: 0.9, pose: ({ t, k, tg, at }) => { const su = at(3, 2), sa = at(3, 5), j = clamp((tg - (su + 0.16)) / (sa + 0.42 - su - 0.16)), cayo = sa + 0.42;
        barca = set.bote(0.75, -3, 0, 1.4);
        L.reposo(); L.respirar(tg); ponerL(-2.0, -0.15, -3.5, 0.75); L.hundir(0.2); L.sonreir(lerp(1, 0.6, sube(su, tg))); L.agachar(0.3); L.mirar(0.2, -0.1);
        // tensa: la tiene de la muñeca; en "suelta" el tirón la zafa y la mano queda abierta atrás
        const tensa = suave(W.t0, su - 0.02, tg), zafa = sube(su, tg, 0.18), x0 = -0.72 + 0.16 * tensa + 0.14 * zafa;
        ponerPu(x0, -0.7, -2.8, 0.7); vivo(pu, tg, { semilla: 6, cuanto: 0.4 }); pu.torso.rotation.z -= 0.2 * tensa * (1 - zafa); pu.torso.rotation.x += 0.2 * zafa * (1 - j) + 0.16 * campana(su + 0.05, su + 0.45, tg); caraEn(pu, t, [[0, 'miedo'], [su - W.t0, 'esfuerzo'], [cayo - W.t0, 'trago']]);
        brazoPu(0, [lerp(-1.05, -0.5, zafa), lerp(0.66, 0.8, zafa), lerp(0.05, 0.55, zafa)]); brazoPu(1, [0.6, lerp(0.3, 0.7, zafa), 0.35]);
        pu.g.updateMatrixWorld(true); const muneca = mundo(pu.brazos[0].mano.g).add(V(-0.04, 0.05, 0));
        const agarre = V(-1.5 + 0.16 * tensa, 0.72, -2.55);   // donde estaba la muñeca justo antes del tirón
        const toma_ = muneca.clone().add(V(0.06, -0.2, 0.22));
        L.estirarBrazo(-1, tg < su ? toma_ : toma_.lerp(agarre, zafa).add(V(-0.35 * zafa, 0.35 * zafa, 0)), 1);
        L.brazos[0].m.g.scale.set(1.1, 0.95, 1.1);
        ponerCo(-0.45, -0.7, -0.45, PI / 2, { orejas: -0.4 });
        const dip = tg > cayo ? 0.3 * Math.sin(Math.min(tg - cayo, 1.4) * 8) * Math.exp(-(tg - cayo) * 3) : 0;
        if (tg > cayo) set.salpicar(cayo, [0.75, 0, -2.4], 0.6);
        C([3.4, 4.0, 9.2], [2.2, 3.6, 8.0], [-0.55, 1.5, -3], [-0.15, 1.4, -3], k, 37);
        chorrea(tg, 20); farolLejos(0.68, 0.5, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.6, foco: 10, niebla: 0.7, luzCara: luz([2.5, 4, 3], [0.3, 1.5, -3], 10, 0xffe2cc), borde: [rim([-4, 6, -6], 18), rim([4, 4, -5], 10)],
          post: () => { barca.position.y -= dip; barca.updateMatrixWorld(true);
              if (j > 0) { const p = barca.localToWorld(V(0, -0.28, -0.35)), a = V(x0, -0.7, -2.8); pu.g.position.lerpVectors(a, p, suave(0, 1, j)); pu.g.position.y += 1.5 * Math.sin(PI * j); pu.g.rotation.y = lerp(0.7, 0.25, suave(0, 1, j)); }
              // Coco: primero sube, recién después pasa la borda y cae adentro
              const q = barca.localToWorld(V(0.02, 0.12, 0.75)), b = V(-0.45, -0.7, -0.45), jc = clamp((tg - (su + 0.2)) / (cayo - su - 0.2)), h = suave(0.25, 0.85, jc);
              co.g.position.set(lerp(b.x, q.x, h), lerp(b.y, q.y, jc) + 2.1 * Math.sin(PI * jc), lerp(b.z, q.z, h)); co.g.rotation.y = lerp(PI / 2, 0.25, suave(0, 1, jc)); co.g.rotation.order = 'YXZ'; co.g.rotation.x = -0.3 * Math.sin(2 * PI * jc); co.traseras.forEach(r => r.rotation.x = 0.8 * Math.sin(PI * jc)); co.cab.rotation.x -= 0.2 * campana(su + 0.2, cayo, tg); } }; } },
    // rema con las manos, mira atrás: nadie
    { id: 'a3b', en: [3, 8], foto: 0.92, pose: ({ t, k, tg, at }) => { const re = at(3, 9), mi = at(3, 12), atras = sube(mi - 0.1, tg, 0.4), zb = -5 + 0.55 * t;
        barca = set.bote(0, zb, 0, 1.2); L.g.visible = false;
        const rema = sube(re - 0.2, tg, 0.2) * (1 - atras), f = tg * 7.5;
        ponerPu(0, 0, zb, 0); caraEn(pu, t, [[0, 'esfuerzo'], [mi - W.t0 - 0.05, 'atonita']], { mira: [0.3 * atras, 0] }); vivo(pu, tg, { semilla: 7, cuanto: 0.3 });
        pu.torso.rotation.x += 0.24 * rema + 0.05 * Math.sin(f) * rema; pu.torso.rotation.y += 0.3 * atras; pu.cab.rotation.y += 0.8 * atras; pu.cab.rotation.x -= 0.1 * rema;
        brazoPu(0, [-0.82, 0.05 + 0.34 * Math.max(0, Math.sin(f)) * rema, 0.25 + 0.35 * Math.cos(f) * rema]); brazoPu(1, [0.82, 0.05 + 0.34 * Math.max(0, -Math.sin(f)) * rema, 0.25 - 0.35 * Math.cos(f) * rema]);
        ponerCo(0, 0, 0, 0, { orejas: atras > 0.5 ? 0.7 : -0.3 }); co.cab.rotation.y += 1.2 * atras;
        const paso = Math.floor((tg - re) / 0.42); if (rema > 0.5 && paso >= 0) set.salpicar(re + paso * 0.42, [paso % 2 ? 1.15 : -1.15, 0, zb + 0.2], 0.38);
        C([2.7, 4.1, 6.0], [1.7, 3.8, 5.2], [0, 1.25, zb], [0, 1.35, zb - 0.2], k, 37);
        farolLejos(-0.62, 0.5, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.5, niebla: 0.9, luzCara: luz([1.5, 3.8, zb + 5], [0, 1.6, zb], 9, 0xffe2cc), borde: [rim([-4, 5, zb - 3], 14), rim([4, 4, zb - 3], 10)],
          post: () => { enBote(pu.g, [0, -0.28, 0.35]); enBote(co.g, [0.1, 0.05, -1.05], 0.35); } }; } },
    // camina al lado, hundida hasta la cintura
    { id: 'a4a', en: [4, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const ca = at(4, 2), ci = at(4, 8), mira = sube(ci - 0.05, tg, 0.4), xb = -0.2 + 0.2 * t;
        barca = set.bote(xb, -3, PI / 2, 1);
        L.reposo(); L.respirar(tg); const lx = pista(tg, [[W.t0, -4.2], [ca, -2.8], [ca + 0.45, -1.95], [W.t1 + 0.2, -1.55]]);
        ponerL(lx + 0.14 * t, -0.15, -5.2, 0.3, 1.6); L.hundir(0.48); L.sonreir(1); L.velo(1); L.mirar(-0.35 * (1 - mira) + 0.42 * mira, -0.22 * mira); L.deslizar(0, 0.4);
        ponerPu(0, 0, 0, 0); vivo(pu, tg, { semilla: 8, cuanto: 0.4 }); caraEn(pu, t, [[0, 'trago'], [ci - W.t0, 'enormes']], { mira: [-0.3, 0.4] }); pu.cab.rotation.y -= 0.5 * sube(ca, tg, 0.5); pu.cab.rotation.x -= 0.2 * mira;
        brazoPu(0, [-0.45, 0.25, 0.3]); brazoPu(1, [0.45, 0.25, 0.3]);
        const lad = 0.8 * (campana(at(4, 5), at(4, 5) + 0.36, tg) + campana(at(4, 5) + 0.36, at(4, 5) + 0.72, tg)); ponerCo(0, 0, 0, 0, { orejas: -0.8 * mira + lad, menea: 0, ladra: lad });
        C([-0.6, 3.4, 10.4], [0.8, 3.1, 9.4], [xb - 0.5, 1.75, -3.6], [xb - 0.1, 1.8, -3.6], k, 39);
        set.salpicar(W.t0 - 0.4, [lx + 0.14 * t, 0, -4.6], 0.5); chorrea(tg, 30);
        farolLejos(0.66, 0.46, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.4, foco: 12, niebla: 0.7, luna: [5, 12, -36], luzCara: luz([1, 4.5, 3], [0, 2.5, -4], 11, 0xdfe6ff), borde: [rim([-5, 6, -8], 18), rim([4, 6, -8], 14)],
          post: () => { enBote(pu.g, [0, -0.28, 0.15], -0.6); enBote(co.g, [0, 0.1, -1.05], -0.25); } }; } },
    // y les frena el bote
    { id: 'a4b', en: [4, 9], foto: 0.85, pose: ({ t, k, tg, at }) => { const fr = at(4, 11), agarra = suave(W.t0 - 0.05, fr + 0.15, tg), lurch = 0.7 * campana(fr + 0.08, fr + 0.62, tg) - 0.2 * campana(fr + 0.55, fr + 1.05, tg);
        const xb = pista(tg, [[W.t0, -0.95], [fr + 0.12, 0.05, 0], [W.t1 + 1, 0.05]]);
        barca = set.bote(xb, -3, PI / 2, 1);
        L.reposo(); L.respirar(tg); ponerL(1.5, -0.15, -5.0, -0.1, 1.6); L.hundir(0.48); L.sonreir(1); L.mirar(0.25, -0.25); L.agachar(0.25 * agarra);
        L.estirarBrazo(1, [lerp(2.8, xb + 1.85, agarra), lerp(2.6, 0.55, agarra), lerp(-3.4, -2.85, agarra)], 1);
        ponerPu(0, 0, 0, 0); caraEn(pu, t, [[0, 'miedo'], [fr - W.t0 + 0.1, 'enormes']], { mira: [0.3, 0] }); vivo(pu, tg, { semilla: 9, cuanto: 0.3 }); pu.torso.rotation.x += 0.4 * lurch;
        brazoPu(0, [-0.55, 0.45, 0.45]); brazoPu(1, [0.55, 0.45, 0.45]);
        ponerCo(0, 0, 0, 0, { orejas: -0.6 }); co.torso.rotation.x += 0.2 * lurch; co.cab.rotation.x += 0.35 * lurch;
        if (tg > fr + 0.12) set.salpicar(fr + 0.12, [xb + 1.9, 0, -2.7], 0.65);
        C([5.0, 4.0, 7.9], [2.2, 2.7, 4.6], [0.2, 1.5, -3.3], [0.9, 1.45, -3.2], k, 40);
        chorrea(tg, 30); farolLejos(-0.7, 0.45, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.5, foco: 10, niebla: 0.7, luzCara: luz([3, 4, 2], [0.5, 1.5, -3], 10, 0xffe2cc), borde: [rim([-4, 6, -8], 16), rim([5, 6, -6], 14)],
          post: () => { enBote(pu.g, [0, -0.28, 0.35], -0.5, 0.12 * lurch); enBote(co.g, [0, 0.1, -1.05], 0.25); } }; } },
    // los dos nenes: solo un reflejo
    { id: 'a5a', en: [5, 0], foto: 0.62, pose: ({ t, k, tg, at }) => { const ri = at(5, 4), ah = at(5, 5), ve = sube(ri - 0.2, tg, 0.35), onda = sube(ah + 0.15, tg, 0.9);
        L.g.visible = false;
        C([0.9, 6.8, 2.8], [0.1, 4.9, 0.2], [0, -0.15, -4.9], [0, -0.15, -5], k, 34);
        reflejo.visible = true; reflejo.position.set(0, -0.1, -5); reflejo.rotation.set(-PI / 2, 0, 0); reflejo.material.opacity = 0.96 * ve * (1 - 0.95 * onda);
        const p = gref.attributes.position; for (let i = 0; i < p.count; i++) { const x = ref0[i * 3], y = ref0[i * 3 + 1], r = Math.hypot(x, y); p.setX(i, x + (0.035 + 0.3 * onda) * Math.sin(y * 7 + tg * 3.2) + 0.015 * Math.sin(y * 19 - tg * 5)); p.setY(i, y + 0.2 * onda * Math.sin(r * 8 - tg * 9)); }
        p.needsUpdate = true;
        if (tg > ah) set.salpicar(ah, [0.1, 0, -5], 0.45); else if (tg > at(5, 1)) set.salpicar(at(5, 1), [-0.2, 0, -4.6], 0.3);
        return { lugar: 'orilla', expo: 1.15, apert: 0.6, foco: 8.2, niebla: 0.45, luciernagas: 0.4, calma: 0.7, luna: [-2.5, 9, -22], borde: [rim([-4, 4, -8], 10)] }; } },
    // contrapicado: la encierra con las dos manos
    { id: 'a5b', en: [5, 9], foto: 0.92, pose: ({ t, k, tg, at }) => { const so = at(5, 16), cae = sube(so - 0.12, tg, 0.4), alza = suave(W.t0 - 0.1, at(5, 11) + 0.4, tg);
        barca = set.bote(0, -3, 0, 0.8);
        L.reposo(); L.respirar(tg); ponerL(0.1, -0.15, -5.6, 0, 1.6); L.hundir(0.48 - 0.1 * alza); L.sonreir(1); L.agachar(0.12 + 0.22 * alza); L.mirar(0, -0.15);
        L.estirarBrazo(-1, [-1.15, 0.55, -2.75], 1); L.estirarBrazo(1, [lerp(2.7, 1.15, cae), lerp(3.6, 0.55, cae), lerp(-3.8, -2.75, cae)], 1);
        ponerPu(0, 0, 0, 0); caraEn(pu, t, [[0, 'miedo'], [so - W.t0, 'enormes']], { mira: [0.0, 0.3] }); vivo(pu, tg, { semilla: 10, cuanto: 0.4 }); pu.cab.rotation.x -= 0.22 * cae; pu.cab.rotation.y -= 0.35 * suave(0, 0.4, t) - 0.8 * cae;
        brazoPu(0, [-0.3, 0.4, 0.42]); brazoPu(1, [0.3, 0.4, 0.42]);
        ponerCo(0, 0, 0, 0, { orejas: -1, menea: 0 });
        if (tg > so + 0.15) set.salpicar(so + 0.15, [1.2, 0, -2.75], 0.5);
        C([0.6, 1.0, 6.6], [0.2, 0.75, 5.6], [0, 2.3, -3.6], [0, 2.45, -3.8], k, 41);
        chorrea(tg, 36);
        return { lugar: 'orilla', expo: 1.2, apert: 0.4, foco: 9.5, niebla: 0.7, luna: [-5, 13, -30], luzCara: luz([-1.5, 3.5, 3], [0, 2, -3], 9, 0xffe0cc), borde: [rim([-4, 7, -8], 18), rim([4, 7, -8], 16)],
          post: () => { enBote(pu.g, [0, -0.28, 0.6]); enBote(co.g, [0.35, 0.02, -0.9], 0.3); } }; } },
    // ¡No soy tu hija!
    { id: 'a6a', en: [6, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const hi = at(6, 3), emp = sube(hi - 0.15, tg, 0.3);
        barca = set.bote(0, -3, 0, 0.8);
        L.reposo(); L.respirar(tg); ponerL(-3.0, -0.15, -4.3, 0.6, 1.45); L.hundir(0.46); L.sonreir(0.95); L.mirar(0.35, -0.2); L.agachar(0.35);
        L.estirarBrazo(1, [-0.95 - 0.55 * emp, 1.62 + 0.15 * golpe(hi, tg), -2.55], 1);
        ponerPu(0, 0, 0, 0); vivo(pu, tg, { semilla: 11, cuanto: 0.3 }); caraEn(pu, t, [[0, 'concentrada'], [hi - W.t0 - 0.02, 'alarido', { dur: 0.1 }], [at(6, 3) + 0.34 - W.t0, 'concentrada', { dur: 0.14 }]], { mira: [-0.3, 0.25] }); hablar(pu, tg, T, 6, 0, 2, { fuerza: 1.5 }); pu.cab.rotation.y -= 0.35; pu.torso.rotation.x += 0.1 * emp;
        brazoPu(0, [lerp(-0.55, -0.82, emp), lerp(0.6, 0.85, emp), 0.35]); brazoPu(1, [0.4, 0.2, 0.35]);
        const lad = 0.8 * (campana(hi, hi + 0.34, tg) + campana(hi + 0.34, hi + 0.68, tg));
        ponerCo(0, 0, 0, 0, { orejas: 0.5, ladra: lad }); co.serio();
        C([1.1, 2.6, 4.9], [0.55, 2.45, 3.9], [-0.05, 1.65, -3], [-0.1, 1.75, -3], k, 34);
        chorrea(tg, 20); farolLejos(0.66, 0.5, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 1.2, niebla: 0.8, luzCara: luz([1.2, 3.2, 2], [0, 1.9, -3], 8, 0xffe2cc), borde: [rim([-4, 5, -6], 14), rim([4, 4, -6], 12)],
          post: () => { enBote(pu.g, [0, -0.28, 0]); enBote(co.g, [1.0, -0.05, 0.85], -0.3); } }; } },
    // la Llorona sonríe más y le peina el pelo
    { id: 'a6b', en: [6, 4], foto: 0.72, pose: ({ t, k, tg, at }) => { const mas = at(6, 7), pe = at(6, 10), mo = at(6, 13), ag = sube(mo - 0.08, tg), pasa = suave(pe - 0.1, mo + 0.1, tg);
        barca = set.bote(0, -3, 0, 0.6); co.g.visible = false;
        const px = -0.5 - 0.25 * ag, py = -0.33 - 0.55 * ag;
        L.reposo(); L.respirar(tg); ponerL(1.4, -0.15, -5, -0.3, 1.25); L.agachar(0.85); L.sonreir(lerp(0.55, 1, sube(mas, tg))); L.mirar(-0.15, 0);
        const h = cabezaEn([0.68, 2.3 + 0.1 * sube(mas, tg), -3.35]);
        L.estirarBrazo(-1, [-0.35 - 0.6 * pasa, 2.78 - 0.1 * pasa, -2.75 - 0.25 * pasa], sube(W.t0, tg, 0.5));
        ponerPu(px, py, -3, 0.35); vivo(pu, tg, { semilla: 12, cuanto: 0.3 }); pu.torso.rotation.x += 0.28 * ag; pu.torso.rotation.z += 0.12 * ag; pu.cab.rotation.x += 0.15 * ag; caraEn(pu, t, [[0, 'trago'], [pe - W.t0, 'enormes'], [mo - W.t0, 'esfuerzo']], { mira: [0.3, 0.1] });
        const enc = suave(mas - 0.1, mas + 0.6, tg), pei = suave(pe, mo - 0.1, tg); pu.torso.rotation.z -= 0.1 * enc * (1 - ag); pu.cab.rotation.z -= 0.14 * enc * (1 - ag) + 0.08 * pei * (1 - ag); pu.cab.rotation.y -= 0.18 * pei;
        brazoPu(0, [-0.45 + 0.2 * enc, 0.2 + 0.4 * enc, 0.3 + 0.12 * enc]); brazoPu(1, [0.45 - 0.2 * enc, 0.2 + 0.36 * enc, 0.3 + 0.12 * enc]);
        C([-0.6, 2.6, 4.8], [-0.2, 2.45, 3.7], [0.0, 1.95, -3], [0.05, 1.95, -3.2], k, 29);
        chorrea(tg, 16, 0.6);
        return { lugar: 'orilla', expo: 1.2, apert: 1.0, niebla: 0.8, luzCara: luz([-1.5, 3.6, 1.5], [0, 2, -3], 8, 0xe8e4ff), borde: [rim([-4, 5, -6], 12), rim([4, 5, -6], 14)] }; } },
    // se le escurre y trepa al puente
    { id: 'a7a', en: [7, 0], foto: 0.5, pose: ({ t, k, tg, at }) => { const es = at(7, 3), tr = at(7, 5), sal = suave(es - 0.55, es - 0.05, tg), arr = suave(tr + 0.2, tr + 0.92, tg), mano_ = suave(es - 0.5, es + 0.2, tg) * (1 - 0.5 * suave(tr + 0.75, tr + 1.1, tg));
        const bx = pista(tg, [[W.t0, 2.2], [es - 0.45, 2.0], [es + 0.35, -0.1], [W.t1 + 0.9, -0.6]]), bz = pista(tg, [[W.t0, 1.0], [es - 0.45, 0.6], [es + 0.35, -1.2], [W.t1 + 0.9, -1.5]]);
        barca = set.bote(bx, bz, -PI / 2, 1);
        // Pulga: del bote al borde del tablero (x = 1.3) y arriba
        const colg = V(1.66, -2.08, 0.9), alto = lerp(colg.y, -0.4, arr), px = lerp(colg.x, 0.85, suave(0.4, 1, arr));
        const p1 = campana(es, es + 0.36, tg), p2 = campana(es + 0.38, es + 0.74, tg);   // las dos patadas
        L.reposo(); L.respirar(tg); ponerL(3.6 - 0.1 * t, -1.6, -0.7, -PI / 2 + 0.55, 1.3); L.hundir(0.42); L.sonreir(1); L.mirar(0.1, 0.25 * mano_); L.agachar(0.2 * mano_);
        const pie = V(colg.x + 0.55, -0.85 + 0.4 * arr, colg.z + 0.45);
        L.estirarBrazo(-1, V(3.2, -1.9, -0.1).lerp(pie, mano_), 1);
        L.brazos[0].m.g.scale.set(1.15, 1.0, 0.95);
        baranda.forEach(m => m.visible = false);
        ponerPu(0, 0, 0, -PI / 2); caraEn(pu, t, [[0, 'miedo'], [tr - W.t0 - 0.05, 'esfuerzo']], { mira: [0.35, -0.45] });
        pu.cab.rotation.y += 1.3 * sal * (1 - 0.6 * arr) * suave(es - 0.1, es + 0.3, tg); pu.cab.rotation.x += 0.2 * sal * (1 - arr);
        pu.torso.rotation.x += 0.75 * Math.sin(PI * arr) ** 2 + 0.2 * suave(0.55, 1, arr) - 0.12 * (p1 + p2); pu.torso.rotation.z += 0.1 * (p1 - p2);
        const cuelga = sal * (1 - suave(0.55, 1, arr));
        pu.patas.forEach((p, i) => { const g_ = i ? p2 : p1; p.poner((0.1 - 0.8 * g_) * cuelga, (0.04 + 0.75 * g_) * cuelga + 0.35 * campana(tr + 0.25, tr + 0.95, tg) * (i ? 1 : 0.4), 0.3 * cuelga); });
        if (p2 + p1 > 0) set.salpicar(tg < es + 0.55 ? es + 0.18 : es + 0.56, [1.9, 0, colg.z + 0.45], 0.22);
        ponerCo(0, 0, 0, 0, { orejas: -0.5 }); co.cab.rotation.x -= 0.25 * sal; co.cab.rotation.y += 0.7 * sal;
        C([8.4, 1.0, 4.9], [7.3, 0.7, 4.5], [1.5, -0.75, 0.75], [1.2, -0.3, 0.8], k, 37);
        chorrea(tg, 24); farolLejos(-0.55, 0.62, tg);
        return { lugar: 'puente', expo: 1.2, apert: 0.45, foco: 8.6, niebla: 0.6, luna: [-20, 12, -20], luzCara: luz([5, 3, 4], [1.5, -0.3, 0.9], 13, 0xffe2cc), borde: [rim([-2, 3, -4], 14), rim([6, 1, -3], 14)],
          post: () => { enBote(co.g, [0.05, 0.1, 0.3], 0.6); lunaEnCoco(11); barca.updateMatrixWorld(true);
            // manga de la mano que persigue: la misma tela del vestido, desde el codo hasta la muñeca
            L.g.updateMatrixWorld(true); const mu_ = mundo(L.brazos[0].m.g), de_ = L.brazos[0].m.g.getWorldDirection(V()); colgajo.visible = true; estirar(colgajo.geometry, mu_.clone().addScaledVector(de_, -2.1), mu_.clone().addScaledVector(de_, -0.05), 0.8, 0.5, 1, tg, 1);
            const enb = barca.localToWorld(V(0, -0.28, -0.45)); pu.g.position.lerpVectors(enb, V(px, alto, colg.z), sal); pu.g.position.y += 0.55 * Math.sin(PI * sal) - 0.05 * (p1 + p2);
            pu.g.updateMatrixWorld(true); [-1, 1].forEach((s, i) => { const borde = V(lerp(1.3, 0.85, suave(0.5, 1, arr)), 0.1, colg.z + (i ? -1 : 1) * 0.82), libre = mundo(pu.torso, [s * 0.5, 0.45, 0.4]);
              const q = enTorso(pu, libre.lerp(borde, sal)); pu.brazos[i].poner(q, { curva: 0.9, codo: [s * 0.32, -0.12, 0.05] }); }); } }; } },
    // por el puente; las tablas se parten; abajo se aleja Coco
    { id: 'a7b', en: [7, 8], foto: 0.8, pose: ({ t, k, tg, at, d }) => { const ta = at(7, 10), pa = at(7, 12), pega = suave(ta - 0.25, ta + 0.28, tg);
        const zp = -0.6 + 1.7 * t, bx = -4.1 - 0.2 * t, bz = -0.3 - 0.45 * t;
        barca = set.bote(bx, bz, PI + 0.2, 1);
        estelas.forEach((q, i) => { const s_ = i ? 1 : -1, giro = 0.26 + s_ * 0.22; q.visible = false; q.rotation.set(-PI / 2, 0, giro); q.position.set(bx + s_ * 0.45 + Math.sin(giro) * 1.7, -1.555, bz + 1.2 + Math.cos(giro) * 1.7); q.scale.set(0.42, 3.4, 1); });
        L.reposo(); L.respirar(tg); ponerL(0.35, -0.9, -4.6 + 0.7 * t, 0, 1.12); L.sonreir(1); L.agachar(0.2 + 0.25 * pega); L.deslizar(0, 0.7); L.abrirBrazos(0.35);
        L.estirarBrazo(1, [0.5, lerp(4.4, 0.0, pega), lerp(-2.6, -1.3, pega)], sube(ta - 0.3, tg, 0.3));
        ponerPu(0, 0, zp, 0); caminar(pu, tg, { desde: [-0.15, 0, -0.6], hasta: [-0.15, 0, -0.6 + 1.7 * 3.2], t0: W.t0 - 0.35, t1: W.t0 + 3.6, brio: 1, zancada: 0.95 }); caraEn(pu, t, [[0, 'miedo'], [pa - W.t0, 'enormes']]);
        const br = Math.sin(tg * 8); brazoPu(0, [-0.55, 0.3 + 0.2 * br, 0.1 + 0.35 * br]); brazoPu(1, [0.55, 0.3 - 0.2 * br, 0.1 - 0.35 * br]);
        ponerCo(0, 0, 0, 0, { orejas: -0.4, mira: [0.0, 0.3], menea: 0 }); co.sentado(1); co.cab.rotation.x -= 0.12;
        const roto = tg > pa - 0.05; tablones.forEach(m => m.visible = !(roto && m.position.z > -2.4 && m.position.z < -0.9)); agujero.visible = roto; agujero.position.set(0, -0.13, -1.65);
        const u = tg - pa + 0.05; if (u > 0) astillas.forEach((q, i) => { const [a, b, c, e] = az[i]; q.visible = true; q.position.set((a - 0.5) * 2 + (a - 0.5) * 3.4 * u, 0.1 + (3 + 3.5 * b) * u - 7 * u * u, -1.6 + (c - 0.35) * 2.4 * u); q.rotation.set(e * 6 + u * 7 * (b - 0.5), c * 6, a * 6 + u * 6); });
        if (tg > pa + 0.35) set.salpicar(pa + 0.35, [1.9, 0, -1.6], 0.7);
        C([-0.9, 10.2, 13.6], [-1.7, 9.6, 13.0], [-2.2, 0.5, -0.2], [-2.25, 0.6, 0.4], k, 43);
        chorrea(tg, 30); farolLejos(-0.45, 0.66, tg);
        return { lugar: 'puente', expo: 1.5, apert: 0.2, foco: 16, niebla: 0.7, luna: [-6, 9, -38], luzCara: luz([1.5, 4, zp + 4.5], [0, 2, zp], 9, 0xffe2cc), borde: [rim([-4, 6, -7], 18), rim([4, 5, -6], 14)],
          post: () => { enBote(co.g, [0, 0.14, 0.15], -2.35); co.g.scale.setScalar(1.3); lunaEnCoco(24); } }; } },
    // Pulga grita hacia el pueblo
    { id: 'a8a', en: [8, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const pal = r => T.lineas[8].flatMap((p, i) => r.test(p[0]) ? [i] : []), mamas = pal(/mam/i), gr = at(8, pal(/grita/i)[0]), m1 = at(8, mamas[0]), m2 = at(8, mamas[1]), boca = sube(gr - 0.1, tg, 0.35), sombra = suave(W.t0, m2 + 0.6, tg);
        tablones.forEach(m => m.visible = true);
        L.reposo(); L.respirar(tg); ponerL(-1.25, -0.35, lerp(0.3, 1.8, sombra), 0.35, 1.08); L.sonreir(1); L.agachar(0.3 + 0.25 * sombra); L.mirar(0.1, -0.1); L.abrirBrazos(0.55 * sombra); L.deslizar(0, 0.6);
        ponerPu(0.45, 0, 5.3, 0.55); vivo(pu, tg, { semilla: 13, cuanto: 0.4 }); const dice = mamas.flatMap(w => [[at(8, w) - 0.03 - W.t0, 'alarido', { dur: 0.1 }], [T.lineas[8][w][2] - 0.02 - W.t0, 'preocupada', { dur: 0.12 }]]);
        caraEn(pu, t, [[0, 'miedo'], [gr - W.t0, 'preocupada'], ...dice], { mira: [0.3, 0] });
        const atras = 1 - sube(at(8, 1) - 0.05, tg, 0.4); pu.cab.rotation.y -= 1.0 * atras; pu.torso.rotation.y -= 0.35 * atras; pu.torso.rotation.x += 0.12 * boca + 0.08 * (golpe(m1, tg) + golpe(m2, tg)); pu.cab.rotation.x -= 0.08 * boca;
        brazoPu(0, [lerp(-0.45, -0.66, boca), lerp(0.1, 1.04, boca), lerp(0.1, 0.45, boca)], 0.25, [-0.3, -0.2, 0]); brazoPu(1, [lerp(0.45, 0.66, boca), lerp(0.1, 1.04, boca), lerp(0.1, 0.45, boca)], 0.25, [0.3, -0.2, 0]);
        C([2.5, 3.2, 14.6], [1.7, 3.0, 13.3], [-0.2, 2.8, 4], [-0.1, 2.7, 4.2], k, 34);
        const anda = suave(W.t0, m2, tg), prende = sube(m2 + 0.05, tg, 0.25);
        farolLejos(lerp(0.92, 0.6, anda), 0.16, tg * (1 - prende), 17, 1.15);
        casita.visible = true; casita.position.copy(enPantalla(0.6, 0.26, 22)); casita.quaternion.copy(cam.quaternion); casita.userData.v.visible = tg > m2 + 0.05; casita.userData.v.scale.setScalar(0.2 + 0.8 * prende);
        chorrea(tg, 24);
        return { lugar: 'puente', expo: 1.2, apert: 0.4, foco: 9.5, niebla: 0.8, luna: [-12, 13, -36], luzCara: luz([2.5, 3.8, 9], [0.4, 2.2, 5.3], lerp(9, 5.5, sombra), 0xffe2cc), borde: [rim([-4, 6, -3], 18), rim([4, 4, 2], 8)] }; } },
    // la sonrisa se cae
    { id: 'a9a', en: [9, 0], foto: 0.92, pose: ({ t, k, tg, at }) => { const so = at(9, 4), ti = at(9, 7), cae = suave(so - 0.15, so + 1.15, tg), ve = sube(ti, tg, 0.45);
        L.reposo(); L.respirar(tg); ponerL(0, -0.6, 1); L.agachar(0.15); L.sonreir(lerp(1, -1, cae)); const duda = sube(at(9, 1), tg, 0.4) * (1 - cae); L.mirar(0.42 * ve - 0.3 * duda, 0.05 - 0.08 * cae + 0.06 * ve - 0.12 * duda); L.borde(1.1);
        const h = cabezaEn([0, 3.9, 1]); L.ojos.forEach(o => o.bola.position.x = 0.018 * ve);
        C([-0.55, 3.8, 5.6], [-1.1, 3.75, 4.9], [h.x, h.y - 0.08, h.z], [h.x + 0.05, h.y - 0.08, h.z], k, 30);
        farolLejos(0.62, 0.3, tg, 17, 1.2);
        return { lugar: 'puente', expo: 1.25, apert: 1.4, luna: [-9, 13, -34], luzCara: luz([-1.8, 4.8, 5], [h.x, h.y, h.z], 6, 0xd6e4ff), borde: [rim([2.5, 5.5, -2], 14, 0xffc080), rim([-3, 5, 0], 8)] }; } },
    // y rompe en llanto
    { id: 'a9b', en: [9, 9], foto: 0.92, pose: ({ t, k, tg, at }) => { const ro = at(9, 10), ll = at(9, 12), m = sube(ro - 0.08, tg, 0.34), h_ = sube(ll, tg, 0.3);
        L.reposo(); L.respirar(tg); ponerL(0, -0.7, 0.6); L.agachar(0.08 * h_); L.llorar(m); L.sonreir(-1); L.mirar(0, -0.12 * m);
        L.g.updateMatrixWorld(true); const h = mundo(L.cab); 
        C([-1.5, 2.5, 9.2], [-0.5, 2.7, 7.9], [0, h.y - 0.6, 0.6], [0, h.y - 0.45, 0.6], k, 34);
        // lágrimas negras que caen
        gotas.slice(0, 16).forEach((q, i) => { const [a, b, c] = az[i], u = (tg * 1.1 + c) % 1; q.visible = tg > ll; q.material = mNegro; const p = mundo(L.cab, [(i % 2 ? 1 : -1) * (0.14 + 0.1 * a), -0.45 - 0.2 * b, 0.55]); p.y -= 2.4 * u * u; q.position.copy(p); q.scale.set(0.6, 2.2, 0.6); });
        const hombro = 0.1 * Math.max(0, Math.sin((tg - ll) * 11)) * h_; L.g.position.y += hombro;
        return { lugar: 'puente', expo: 1.2, apert: 0.6, foco: 8.5, luna: [1.6, 10.5, -30], lunaK: 1.4, luzCara: luz([-2, 4.5, 6], [0, 3.5, 1], 8, 0xd6e4ff), borde: [rim([3, 6, -3], 18), rim([-3, 6, -3], 18)] }; } },
    // se hunde llorando
    { id: 'a10a', en: [10, 0], foto: 0.62, pose: ({ t, k, tg, at, d }) => { const hu = at(10, 1), ll = at(10, 5);
        barca = set.bote(-1.25 - 0.08 * t, -7.0 - 0.2 * t, PI + 0.7, 0.8);
        const hk = pista(tg, [[W.t0, 0.14], [hu, 0.2], [hu + 0.5, 0.3], [ll, 0.36], [ll + 0.4, 0.45], [W.t1 + 0.6, 0.58]]);
        L.reposo(); L.respirar(tg); ponerL(0.45, -0.15, -2.6, -0.1, 1.15); L.llorar(1); L.sonreir(-1); L.hundir(hk); L.agachar(0.1 * suave(hu, ll, tg));
        const paso = Math.floor((tg - hu) / 0.75); if (tg > hu) set.salpicar(hu + paso * 0.75, [0.45, 0, -2.4], 0.55);
        ponerCo(0, 0, 0, 0, { orejas: -0.7 });
        C([1.0, 5.0, 7.8], [0.4, 3.9, 6.6], [-0.1, 1.5, -3], [-0.1, 0.9, -3], k, 38);
        farolLejos(0.62, 0.62, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.4, foco: 10, niebla: 0.6, luna: [-3, 8, -34], luzCara: luz([-1.5, 4, 2], [0.4, 2, -2.6], 9, 0xd6e4ff), borde: [rim([-4, 5, -9], 16), rim([4, 5, -6], 14)],
          post: () => { enBote(co.g, [0, 0.14, 0.3], -2.3); co.g.scale.setScalar(1.35); lunaEnCoco(18); } }; } },
    // llega a los brazos de la mamá
    { id: 'a10b', en: [10, 6], foto: 0.92, pose: ({ t, k, tg, at, d }) => { const ll = at(10, 8), br = at(10, 11), choca = suave(br - 0.1, br + 0.3, tg), baja = suave(ll - 0.3, ll + 0.22, tg), gira = suave(br + 0.05, W.t1 + 0.4, tg);
        L.g.visible = false;
        const post = abrazo(t, tg, { choca, baja, abre: sube(ll - 0.2, tg, 0.36) * (1 - choca), gira: -0.3 * gira, fuerte: 0, atras: golpe(br, tg), corre: { t0: W.t0 - 0.12, t1: br } });
        caraEn(ma, t, [[0, 'confundida'], [ll - W.t0, 'tierna'], [br - W.t0 + 0.15, 'sonrisa']]);
        caraEn(pu, t, [[0, 'preocupada'], [br - W.t0, 'alivio']]);
        C([0.2, 3.3, 12.6], [0.7, 2.9, 9.8], [-0.35, 1.6, 1.2], [0.25, 1.85, 1.9], k, 34);
        return { lugar: 'pueblo', expo: 1.05, apert: 0.6, foco: 9.5, luzCara: luz([-1.5, 3.8, 7], [0.3, 2, 2], 8, 0xffd9b0), borde: [rim([3, 4, -1], 10, 0xffb060), rim([-4, 5, -1], 12)],
          post: () => { post(); const cae = clamp((tg - ll) / 0.4); ma.g.updateMatrixWorld(true); if (tg <= ll) farol.g.position.copy(mundo(ma.brazos[1].mano.g)); else { farol.g.position.lerpVectors(V(1.45, 1.3, 2.9), V(1.18, 0.62, 3.3), cae * cae); farol.g.rotation.z = 0.25 * golpe(ll + 0.4, tg); } } }; } },
    // se abrazan fuerte: cámara detrás del hombro de la mamá
    { id: 'a11a', en: [11, 0], foto: 0.8, pose: ({ t, k, tg, at }) => { const fu = at(11, 2), aprieta = sube(fu - 0.05, tg, 0.45);
        const post = abrazo(t, tg, { fuerte: aprieta, sep: 1.8 }); caraEn(ma, t, [[0, 'sonrisa'], [fu - W.t0, 'tierna', { dur: 0.3 }]]); caraEn(pu, t, [[0, 'alivio']]);
        const a = lerp(-0.05, 0.65, avance(k)), r = lerp(7.6, 6.4, avance(k)), P = [0.2 + r * Math.sin(a), 3.3, 2 + r * Math.cos(a)];
        C(P, P, [0.2, 2.05, 2], [0.2, 2.05, 2], 0, 34);
        return { lugar: 'pueblo', luciernagas: 0, expo: 1.05, apert: 1.2, foco: r, post, luzCara: luz([-1.8, 3.6, 5.5], [0, 2.2, 2], 8, 0xffcf9a), borde: [rim([3, 4, -1], 12, 0xffa850), rim([-3, 4, 0], 8, 0xffa850)] }; } },
    // y en el río el llanto se corta
    { id: 'a11b', en: [11, 3], foto: 0.4, pose: ({ t, k, tg, at }) => { const go = at(11, 8), co_ = at(11, 12), vivos = 1 - sube(go, tg, 0.2), calma = 1 - sube(co_ - 0.05, tg, 0.3);
        L.g.visible = false;
        C([1.2, 3.6, 4.6], [-0.2, 2.5, 2.4], [0, -0.1, -4.2], [0, -0.1, -4.4], k, 36);
        const bj = at(11, 5); if (tg > bj && tg < go) set.salpicar(bj, [-0.1, 0, -4.2], 0.7); else if (vivos > 0.3) { const paso = Math.floor((tg - W.t0 + 0.3) / 0.5); set.salpicar(W.t0 - 0.3 + paso * 0.5, [0.15 * (paso % 3 - 1), 0, -4.3], 0.3); }
        burbujas.forEach((q, i) => { const [a, b, c, e] = az[i], u = (tg * (0.8 + e) + c) % 1; q.visible = vivos > 0.05; q.position.set((a - 0.5) * 1.9, -0.17 + 0.16 * Math.sin(PI * u), -4.3 + (b - 0.5) * 1.7); q.scale.setScalar((0.4 + 1.4 * e) * Math.sin(PI * u) * vivos + 0.001); });
        // un jirón del velo queda flotando y se hunde
        const h = sube(go, tg, 1.2); tirar(V(-0.9 + 0.1 * t, -0.1 - 0.5 * h, -4.0), V(0.9 + 0.1 * t, -0.12 - 0.5 * h, -4.7), 0.35, false);
        farolLejos(0.5, 0.7, tg);
        return { lugar: 'orilla', expo: 1.15, apert: 0.4, foco: 8, niebla: 1.4 - 0.7 * sube(co_, tg), calma: 0.15 + 0.85 * calma, luna: [-2, 8, -34], borde: [rim([-4, 4, -8], 12), rim([4, 4, -8], 12)] }; } },
    // en la pausa: levanta la cabeza y busca a Coco
    { id: 'a11c', en: [11, 12], foto: 0.8, pose: ({ t, k, tg }) => { const up = sube(W.t0 + 0.05, tg, 0.4), mira = sube(W.t0 + 0.4, tg, 0.45), post = abrazo(t, tg, { fuerte: 1 - up, mira }); caraEn(ma, t, [[0, 'tierna']]); caraEn(pu, t, [[0, 'alivio'], [0.35, 'atonita']], { mira: [-0.3 * mira, -0.3 * mira] });
        C([0.9, 3.8, 10.8], [0.5, 3.5, 9.6], [0.0, 1.9, 2.1], [-0.2, 1.8, 2.1], k, 34);
        return { lugar: 'pueblo', post, luciernagas: 0, expo: 1.05, apert: 1.0, foco: 8.5, luzCara: luz([-2.5, 3.6, 5.5], [0, 2.2, 2], 8, 0xffd6a8), borde: [rim([3, 4, -1], 12, 0xffa850), rim([-3, 4, 0], 8)] }; } },
    // quién falta en el abrazo
    { id: 'a12a', en: [12, 0], foto: 0.93, pose: ({ t, k, tg, at }) => { const fa = at(12, 1), ab = at(12, 4), mira = sube(fa - 0.1, tg), solta = sube(ab - 0.05, tg, 0.7), post = abrazo(t, tg, { mira, solta }); caraEn(ma, t, [[0, 'sonrisa'], [ab - W.t0, 'confundida']]); caraEn(pu, t, [[0, 'atonita']], { mira: [-0.3 * mira, -0.3 * mira] });
        huellas.forEach((q, i) => { const lado = i % 2 ? 1 : -1; q.visible = true; q.position.set(-0.75 - 0.27 * i + lado * 0.2, 0.05, 2.9 + 0.44 * i + lado * 0.05); q.rotation.set(-PI / 2, 0, 0.55); q.material.opacity = 0.72; });
        C([-1.0, 6.2, 10.2], [-1.3, 7.4, 12.2], [-0.45, 1.2, 2.6], [-0.55, 1.0, 2.9], k, 36);
        return { lugar: 'pueblo', post, luciernagas: 0, expo: 1.15, apert: 0.4, foco: 10, luzCara: luz([-2.2, 3.6, 7], [-0.6, 1.3, 3], 24, 0xffdcb8), borde: [rim([3, 4, -1], 10, 0xffa850), rim([-4, 3, 2], 10)] }; } },
    // Coco solo en el bote; detrás, ella se levanta
    { id: 'a12b', en: [12, 5], foto: 0.93, pose: ({ t, k, tg, at, d }) => { const no = at(12, 7), po = at(12, 8), gira = sube(no - 0.08, tg, 0.45), sale = suave(po - 0.12, tUlt - 0.08, tg), u = tg - tUlt, dz = -7;
        const fin = suave(po - 0.1, tUlt, tg), e = avance(clamp(t / (tUlt - W.t0)));
        barca = set.bote(0.45, 2.7 + dz, 0, 1);
        const o = apertura(u, velo0, cierne0(u), dz, false);
        // se levanta del agua hasta quedar como en el cuadro 0
        L.hundir(lerp(1.05, 0.12 - 0.05 * u, sale)); L.velo(lerp(0.1, velo0, fin)); L.abrirBrazos(lerp(0, 0.3 + 0.05 * u + 0.55 * cierne0(u), sale)); L.agachar(lerp(0.1, 0.48 + 0.07 * u + 0.2 * cierne0(u), suave(po + 0.2, tUlt, tg)));
        L.g.visible = tg > po - 0.14; if (tg > po - 0.1) set.salpicar(po - 0.1 - tUlt, [0.1, 0, 0.3 + dz], 1.1);
        ponerCo(0, 0, 0, 0, { t: u, orejas: -1, menea: 0, mira: [0.0, -0.1] }); co.serio(); co.sentado(1);
        const A = { p: [1.0, 3.7, 4.9 + dz + 7], l: [0.15, 0.5, -2.6], f: 41 }, B = camA0(u, dz);
        foco = camara(cam, [A, B], e); farolLejos(0.66, lerp(0.34, 0.16, e), u);
        const m = (a, b) => lerp(a, b, fin);
        return { ...o, expo: m(1.2, 1.12), apert: m(0.4, 0.5), foco: m(8, 10), niebla: m(0.8, 1.0), luna: [m(-0.4, -4.4), m(6.0, 10.5), m(-28, -30) + dz * fin], lunaK: m(1.35, 1.15),
          post: () => { enBote(co.g, [0, 0.14, 0.45], 0.3); co.g.scale.setScalar(1.15); co.cab.rotation.y += 2.0 * gira; co.cuello.rotation.y = 0.5 * gira; lunaEnCoco(8 * (1 - 0.5 * fin)); } }; } },
  ];

  // abrazo en el pueblo (a10b-a12a): la mamá de rodillas y Pulga con la cara en su hombro, cabezas lado a lado.
  // fuerte = hunde la cara, mira = busca el hueco, solta = se separa, corre = {t0,t1} llega corriendo, baja = se arrodilla, abre = brazos abiertos.
  // Devuelve post(): los brazos se cierran en la espalda del otro cuando ya está todo colocado.
  function abrazo(t, tg, { fuerte = 0, mira = 0, solta = 0, choca = 1, baja = 1, abre = 0, gira = 0, corre = null, atras = 0, sep = 0 } = {}) {
    L.g.visible = false;
    const A = 0.7 + gira, d = V(-Math.sin(A), 0, -Math.cos(A)), lado = V(-Math.cos(A), 0, Math.sin(A));   // d: de la mamá a Pulga
    const M = V(0.35, 0, 2.0).addScaledVector(lado, -0.3).addScaledVector(d, -0.3);
    const P = M.clone().addScaledVector(d, lerp(0.64, 0.56, fuerte)).addScaledVector(lado, lerp(0.66, 0.6, fuerte));
    ma.g.visible = true; ma.g.scale.setScalar(1.14); ma.g.position.set(M.x, -0.95 * baja - 0.06 * campana(0, 1, choca), M.z); ma.g.rotation.set(0, A + PI, 0);
    vivo(ma, tg, { semilla: 3, cuanto: 0.6 });
    ma.torso.rotation.x += 0.08 * baja + 0.05 * fuerte - 0.13 * campana(0.05, 1, choca) + 0.012 * Math.sin(tg * 2.3);
    ma.cab.rotation.z += (-0.1 - 0.07 * fuerte) * choca * (1 - solta); ma.cab.rotation.y += -0.25 * (1 - solta) * choca; ma.cab.rotation.x += 0.05 * fuerte + 0.02 * baja;
    const S = M.clone().addScaledVector(d, 1.35).addScaledVector(lado, 0.95); S.z = Math.max(S.z, 2.3);
    ma.g.position.addScaledVector(d, -0.2 * atras); ma.torso.rotation.x -= 0.16 * atras;
    ma.cab.rotation.z += 0.14 * sep;
    ponerPu(0, 0, 0, A);
    if (corre) caminar(pu, tg, { desde: P.clone().addScaledVector(d, 4.2).toArray(), hasta: P.toArray(), t0: corre.t0, t1: corre.t1, brio: 1, zancada: 1.15 });
    else pu.g.position.lerpVectors(P, S, solta);
    pu.g.rotation.y = lerp(A, 0.15, solta); pu.g.position.y += (0.12 + 0.04 * fuerte) * choca * (1 - solta);
    if (!corre) vivo(pu, tg, { semilla: 14, cuanto: 0.3 });
    const pega = choca * (1 - solta);
    pu.cab.rotation.z += 0.13 * sep; pu.cab.position.x -= 0.09 * sep; pu.cab.position.y -= 0.035 * sep;
    const corriendo = corre ? 1 - choca : 0; pu.torso.rotation.x += 0.1 * corriendo;
    pu.torso.rotation.x += 0.1 * pega + 0.06 * fuerte; pu.torso.rotation.z -= 0.06 * pega;
    pu.cab.rotation.z -= (0.1 + 0.16 * fuerte) * pega * (1 - mira); pu.cab.rotation.x += (0.08 + 0.14 * fuerte) * pega + 0.34 * solta * mira; pu.cab.rotation.y += 0.1 * fuerte - 0.85 * mira * (1 - solta) - 0.35 * solta * mira;
    farol.g.visible = true; farol.encender(tg, corre ? 1 : 0.8); farol.g.position.set(2.0, 0.62, 2.7);
    return () => {
      ma.g.updateMatrixWorld(true); pu.g.updateMatrixWorld(true);
      [-1, 1].forEach((s, i) => {
        // Pulga: manos en la espalda de la mamá
        const lejosPu = V(s * lerp(0.55, 0.45, solta), lerp(0.35, 0.02, solta), lerp(0.4, 0.1, solta)), enMa = enTorso(pu, mundo(ma.torso, i ? [0.52, 0.5, -0.32] : [0.02, 0.28, -0.46]));
        if (corre) lejosPu.add(V(0, 0.08 * corriendo, s * 0.34 * Math.sin(tg * 11) * corriendo));
        pu.brazos[i].poner(lejosPu.lerp(enMa, pega), { curva: 0.6, codo: [s * lerp(0.2, 0.3, pega), -0.06, lerp(-0.05, 0.12, pega)] });
        // mamá: brazos abiertos -> cerrados en la espalda de Pulga
        const bajo = V(s * 0.6, 0.05, 0.4), abierto = corre ? V(s * 1.3, 0.3, 0.3) : V(s * 1.1, 0.72, 0.5), cerrado = enTorso(ma, mundo(pu.torso, i ? [-0.16, lerp(0.32, 0.12, mira), -0.34] : [0.2, 0.2, -0.36]));
        const q = bajo.lerp(abierto, abre).lerp(cerrado, pega);
        ma.brazos[i].poner(q, { curva: lerp(0.4, 0.65, pega), codo: [s * lerp(0.3, 0.5, pega), lerp(-0.15, -0.6, pega * i), lerp(-0.05, 0.2, pega)] });
      });
    };
  }

  const cortesT = cortes(T, tomas);
  const at = (l, w) => cortesT(l, w);
  { const i = tomas.findIndex(q => q.id === 'a11c'); tomas[i].t0 = tomas[i - 1].t1 = cortesT(11, 12, true) + 0.12; }
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [co, 3.7, 2.0, 0.082], [ma, 2.9, 0.4]]);
  const mNegro = new THREE.MeshPhysicalMaterial({ color: 0x010103, roughness: 0.12, clearcoat: 1 });

  const base = () => {
    pu.g.visible = co.g.visible = ma.g.visible = farol.g.visible = jiron.visible = reflejo.visible = casita.visible = agujero.visible = false; L.g.visible = false;
    L.reposo(); L.g.scale.setScalar(1); L.ojos.forEach(o => o.bola.position.x = 0);
    pu.g.quaternion.identity(); pu.cab.position.set(0, 1.42, 0.02); co.g.scale.setScalar(1); ma.g.scale.setScalar(0.95); lomo.intensity = 0; pu.cab.rotation.set(0, 0, 0); pu.torso.rotation.set(0, 0, 0); pu.torso.position.set(0, 0.78, 0); pu.torso.scale.set(1, 1, 1); pu.cara('neutra'); pu.reposo(); pu.patas.forEach(p => p.poner(0, 0, 0, 0));
    co.g.quaternion.identity(); co.reposo(); co.cuello.rotation.y = 0; co.cab.rotation.set(0, 0, 0); co.torso.rotation.set(0, 0, 0); co.cara();
    ma.g.quaternion.identity(); ma.cab.rotation.set(0, 0, 0); ma.torso.rotation.set(0, 0, 0); ma.torso.position.set(0, 1.75, 0); ma.torso.scale.set(1, 1, 1); ma.patas.forEach(p => p.poner(0, 0, 0, 0));
    farol.g.rotation.set(0, 0, 0);
    jiron.material = mJiron; colgajo.visible = false; L.brazos[0].m.g.scale.set(0.62, 0.55, 0.94); co.g.rotation.order = 'XYZ';
    [...estelas, ...lejos, ...gotas, ...burbujas, ...astillas, ...surcos, ...huellas].forEach(q => q.visible = false);
    gotas.forEach(q => q.material = mAgua); tablones.forEach(m => m.visible = true); baranda.forEach(m => m.visible = true);
  };

  return { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    base(); vg = tg; W = q; barca = null;
    mojar(i >= 6 && i <= 24 ? 1 : 0);
    const o = q.pose({ t, tg, k, d, at });
    const v = q.id === 'a12b' ? tg - tUlt : tg;
    if (pu.g.visible) { pu.torso.position.x += 0.02 * Math.sin(v * 1.9); pu.torso.rotation.z += 0.02 * Math.sin(v * 1.6 + 1); pu.cab.rotation.x += 0.02 * Math.sin(v * 1.7 + 0.5); pu.cab.rotation.y += 0.03 * Math.sin(v * 0.95 + 2); }
    if (co.g.visible) { co.cab.rotation.y += 0.08 * Math.sin(v * 1.7 + 0.7); co.cab.rotation.x += 0.04 * Math.sin(v * 2.3); }
    if (!['a0', 'a11c'].includes(q.id)) parpadear(tg);
    set.estado(v, { cam, ...o });
    o.post?.();
    const { post, ...meta } = o;
    return { ov: [], sub: 0.8, ...meta, id: q.id, foco: meta.foco ?? cam.position.distanceTo(foco), apert: meta.apert ?? 1.0, expo: meta.expo ?? 1.15, bloom: 0.1 };
  } };
}
