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
  const gotas = Array.from({ length: 50 }, () => mesh(new THREE.SphereGeometry(0.035, 8, 6), mAgua, null, sc, { cast: false }));
  // cae agua del pelo, los brazos y la falda de la Llorona
  const chorrea = (t, n = 50, k = 1) => { L.g.updateMatrixWorld(true); const e = L.g.scale.x; gotas.forEach((q, i) => { if (i >= n) return; const [a, b, c, d] = az[i], u = (t * (0.9 + 0.5 * d) + c) % 1;
    const base = i % 3 === 0 ? mundo(L.cab, [(a - 0.5) * 1.2, -0.3 - b * 0.9, 0.35]) : mundo(L.g, [(a - 0.5) * (i % 3 === 1 ? 2.6 : 1.6), 1.2 + b * 2.6, 0.4 + 0.2 * d]);
    q.visible = true; q.position.copy(base); q.position.y -= 2.6 * u * u * e; q.scale.set(k, k * (1.5 + 2 * u), k); }); };
  const burbujas = Array.from({ length: 26 }, () => mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0xcfe4ff, emissive: 0x3a5a8a, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false }), null, sc, { cast: false }));
  const tabla = madera('#8a6440', { rug: 0.65 }); tabla.emissive.set(0x1a1410);
  const astillas = Array.from({ length: 18 }, (_, i) => mesh(new THREE.BoxGeometry(0.2 + 0.55 * az[i][0], 0.11, 0.2 + 0.1 * az[i][1]), tabla, null, sc));
  const tablones = set.grupos.puente.children.filter(m => m.isMesh && Math.abs(m.position.y + 0.065) < 0.02);
  const agujero = mesh(new THREE.PlaneGeometry(2.55, 1.5), new THREE.MeshBasicMaterial({ color: 0x03060f }), null, sc, { cast: false, recv: false }); agujero.rotation.x = -PI / 2;
  // jirón de vestido que Coco tira
  const jg = new THREE.PlaneGeometry(1, 1, 16, 4), jiron = mesh(jg, new THREE.MeshStandardMaterial({ color: 0xf2f6ff, emissive: 0x6a7ea4, roughness: 0.6, side: THREE.DoubleSide }), null, sc); jiron.frustumCulled = false;
  const tirar = (A, B, ancho, roto) => { const p = jg.attributes.position, lado = V().subVectors(B, A).cross(V(0, 1, 0)).normalize();
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 16; i++) { const u = i / 16, v = j / 4 - 0.5, q = A.clone().lerp(B, roto ? lerp(0.45, 1, u) : u), w = ancho * (1 - 0.75 * Math.sin(PI * u) * 0.8 - 0.45 * u) * (1 + (roto && u < 0.01 ? 0.5 * Math.sin(j * 2.6) : 0));
      q.addScaledVector(lado, v * w * 0.4); q.y += v * w - (roto ? 0.45 * (1 - u) : 0.12 * Math.sin(PI * u)); p.setXYZ(j * 17 + i, q.x, q.y, q.z); }
    p.needsUpdate = true; jg.computeVertexNormals(); jiron.visible = true; };
  const tsur = textura(64, 256, c => { const r = azar(31); c.fillStyle = '#000'; c.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 4) { const a = Math.min(1, y / 70, (256 - y) / 30); c.fillStyle = `rgba(255,255,255,${a * (0.5 + 0.5 * r())})`; c.fillRect(20 + 9 * r(), y, 14 + 12 * r(), 6); } });
  const msurco = new THREE.MeshBasicMaterial({ color: 0x140d09, transparent: true, opacity: 0.75, alphaMap: tsur, depthWrite: false });
  const surcos = Array.from({ length: 4 }, () => mesh(new THREE.PlaneGeometry(1, 1), msurco, null, sc, { cast: false, recv: false, r: [-PI / 2, 0, 0] }));
  const thu = textura(64, 128, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(8, 40); c.bezierCurveTo(8, -6, 56, -6, 56, 40); c.bezierCurveTo(56, 66, 49, 76, 50, 100); c.bezierCurveTo(52, 132, 12, 132, 14, 100); c.bezierCurveTo(15, 76, 8, 66, 8, 40); c.fill(); c.strokeStyle = '#444'; c.lineWidth = 5; for (let y = 22; y < 110; y += 17) { c.beginPath(); c.moveTo(14, y); c.lineTo(50, y); c.stroke(); } });
  const huellas = Array.from({ length: 10 }, () => mesh(new THREE.PlaneGeometry(0.36, 0.72), new THREE.MeshBasicMaterial({ color: 0x140b07, alphaMap: thu, transparent: true, depthWrite: false }), null, sc, { cast: false, recv: false }));
  // reflejo de los dos chicos en el agua (a5a)
  const tref = textura(512, 640, c => { c.filter = 'blur(3px)'; c.fillStyle = '#cfe0ff';
    const chico = (x, k, nena) => { c.save(); c.translate(x, 600); c.scale(k, k); c.beginPath(); c.arc(0, -420, 46, 0, 7); c.fill(); c.fillRect(-12, -385, 24, 30);
      if (nena) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 52, -398, 14, 34, -s * 0.35, 0, 7); c.fill(); }
      c.beginPath(); c.moveTo(-34, -365); c.lineTo(34, -365); c.lineTo(nena ? 74 : 38, -180); c.lineTo(nena ? -74 : -38, -180); c.fill();
      for (const s of [-1, 1]) { c.fillRect(s * 22 - 11, -190, 22, 180); c.beginPath(); c.ellipse(s * 27, -10, 22, 11, 0, 0, 7); c.fill(); c.save(); c.translate(s * 32, -350); c.rotate(-s * 0.5); c.fillRect(-9, 0, 18, 150); c.restore(); } c.restore(); };
    chico(165, 1.06, true); chico(350, 0.9, false); });
  const gref = new THREE.PlaneGeometry(2.7, 3.4, 24, 40), ref0 = gref.attributes.position.array.slice();
  const reflejo = mesh(gref, new THREE.MeshBasicMaterial({ map: tref, color: new THREE.Color(0.75, 0.9, 1.1), transparent: true, depthWrite: false }), null, sc, { cast: false, recv: false }); reflejo.userData.noZ = true;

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
  const golpe = (a, t) => { const u = t - a; return u > 0 ? Math.sin(Math.min(u, 1.2) * 9) * Math.exp(-u * 4.5) : 0; };

  // ---------- cuadro 0 y cierre (u = tiempo en a0; u<0 en la última toma) ----------
  const apertura = (u, velo, cierne = 0) => {
    vg = u;
    C([0.25, 2.2, 11.9], [0.05, 2.3, 10.8], [0, 3.15, 1.5], [0, 3.1, 1.6], (u + 1) / 4, 38);
    L.reposo(); L.respirar(u); ponerL(0, -0.15, 0.4 + 0.28 * u, 0, 1.24);
    L.hundir(0.11 - 0.05 * u); L.agachar(0.3 + 0.07 * u + 0.16 * cierne); L.abrirBrazos(0.34 + 0.06 * u + 0.4 * cierne); L.velo(velo); L.sonreir(0.45); L.borde(1.25); L.mirar(0, 0.1); L.deslizar(0, 0.4);
    ponerPu(-0.68, 0, 4.4, PI + 0.12); vivo(pu, u, { semilla: 2, cuanto: 0.5 }); pu.cab.rotation.x -= 0.25; pu.torso.rotation.x -= 0.06 + 0.02 * u; caraEn(pu, u, [[-9, 'miedo']]);
    brazoPu(0, [-0.6, 0.2, 0.1]); brazoPu(1, [0.6, 0.2, 0.1]);
    ponerCo(0.72, 0, 4.5, PI - 0.2, { t: u, orejas: -0.8, menea: 0 }); co.cab.rotation.x -= 0.2;
    set.salpicar(-0.45, [0, 0, 0.9], 0.9);
    chorrea(u);
    farolLejos(0.66, 0.16, u);
    return { lugar: 'orilla', expo: 1.12, apert: 0.5, niebla: 1.0, foco: 10, luna: [-4.4, 10.5, -30], lunaK: 1.15,
      luzCara: luz([-2, 5.5, 7], [0, 4, 1], 9, 0xcfe0ff), borde: [rim([3.6, 6, -2], 18), rim([-3.8, 5.5, -1.5], 12)] };
  };
  const tUlt = (Math.ceil(T.total * 24 - 1e-6) - 1) / 24;

  let W;
  const tomas = [
    { id: 'a0', en: [0, 0], foto: 0.04, pose: ({ tg, at }) => ({ ...apertura(tg, lerp(0.22, 1, sube(at(0, 2), tg)), sube(at(0, 4), tg)), ov: tg < 2.4 ? [{ tipo: 'gancho' }] : [] }) },
    // primer plano: la sonrisa se abre
    { id: 'a0b', en: [0, 5], foto: 0.9, pose: ({ t, k, tg, at }) => { L.reposo(); L.respirar(tg); ponerL(0, -0.15, 1); L.agachar(0.2); L.sonreir(lerp(0.45, 1, sube(at(0, 8), tg, 0.4))); const lado = sube(at(0, 6), tg, 0.35); L.mirar(0.05 * Math.sin(t) - 0.28 * lado, 0.05 - 0.14 * lado); L.borde(1.1);
        const h = cabezaEn([0, 4.4, 1]);
        C([-1.3, 4.15, 6.6], [-0.75, 4.2, 5.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.1, h.z], k, 29);
        chorrea(tg, 24, 0.6); farolLejos(0.72, 0.36, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 1.4, ov: tg < 2.4 ? [{ tipo: 'gancho' }] : [], luna: [3.5, 11, -30], luzCara: luz([-2, 5, 5], [h.x, h.y, h.z], 6, 0xd6e4ff), borde: [rim([2.5, 6, -2], 14), rim([-3, 5, 0], 8)] }; } },
    // sale del río y agarra a Pulga (de costado)
    { id: 'a1a', en: [1, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const ag = at(1, 5), ext = suave(at(1, 3) - 0.1, ag + 0.28, tg);
        C([2.4, 3.3, 16.6], [0.8, 3.0, 15.2], [0, 2.7, 3], [0.2, 2.45, 3], k, 34);
        ponerPu(1.45, 0, 3.3, -PI / 2 + 0.45); vivo(pu, tg, { semilla: 3, cuanto: 0.4 }); const tiron = sube(ag + 0.1, tg);
        pu.torso.rotation.x -= 0.12 * tiron; pu.g.position.x -= 0.18 * tiron; caraEn(pu, t, [[0, 'preocupada'], [ag - W.t0, 'enormes']]);
        brazoPu(0, [-0.45, 0.15, 0.1]); brazoPu(1, [0.62, 0.45, 0.35]);
        L.reposo(); L.respirar(tg); ponerL(lerp(-1.75, -1.2, suave(0, 1.8, t)), -0.15, 2.9, PI / 2 - 0.25); L.hundir(0.12 * (1 - suave(0, 1.2, t))); L.agachar(0.2 + 0.3 * ext); L.sonreir(0.85); L.deslizar(0, 0.6);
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
    { id: 'a2a', en: [2, 0], foto: 0.9, pose: ({ t, k, tg, at }) => { const m = at(2, 2), r = at(2, 4), salta = suave(W.t0 - 0.05, m + 0.12, tg), tira = sube(m + 0.15, tg, 0.6), roto = tg > r + 0.12;
        L.reposo(); L.respirar(tg); ponerL(-0.55, -0.15, 3.1 - 0.12 * t, 0.2); L.sonreir(1); L.agachar(0.22); L.mirar(0.3, -0.25); L.deslizar(0, 0.5);
        const px = -1.45, pz = 3.7 - 0.1 * t; ponerPu(px, 0, pz, 0.7); vivo(pu, tg, { semilla: 5, cuanto: 0.5 }); pu.torso.rotation.z -= 0.12; pu.cab.rotation.y += 0.25; caraEn(pu, t, [[0, 'miedo']], { mira: [0.3, -0.3] }); brazoPu(0, [-0.45, 0.2, 0.2]); brazoPu(1, [0.55, 0.45, 0.25]);
        L.estirarBrazo(-1, [px - 0.3, 1.4, pz - 0.05], 1);
        const jx = lerp(2.7, 1.0, salta) + 0.55 * tira + (roto ? 0.25 * sube(r + 0.12, tg, 0.25) : 0), jz = lerp(4.9, 4.15, salta);
        ponerCo(jx, 0.8 * Math.sin(PI * salta), jz, -PI * 0.54, { orejas: -0.6, menea: 0.2 }); co.boca(0.22, false); co.serio();
        co.torso.rotation.x -= 0.14 * tira; co.cab.rotation.x += 0.22 * tira; co.cab.rotation.y += 0.1 * Math.sin(tg * 11) * tira; co.g.position.y -= 0.08 * tira;
        co.g.updateMatrixWorld(true); const boca = mundo(co.c, [0, -0.15, 0.55]); L.g.updateMatrixWorld(true);
        const A = mundo(L.g, [-0.05, 1.8, 0.85]); if (tg > m - 0.05) tirar(A, boca, 1.0, roto);
        C([0.9, 3.1, 15.2], [0.4, 2.8, 13.8], [-0.1, 2.75, 3.4], [0.05, 2.55, 3.6], k, 35);
        chorrea(tg, 24); farolLejos(0.7, 0.45, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.6, foco: 8.8, luzCara: luz([2.5, 4, 9], [0, 1.5, 4], 10, 0xffe2cc), borde: [rim([-4, 6, 0], 16), rim([4, 5, 1], 9)] }; } },
    // pero ella los arrastra al agua
    { id: 'a2b', en: [2, 5], foto: 0.8, pose: ({ t, k, tg, at, d }) => { const a = at(2, 8), ag = at(2, 13), cae = sube(a, tg, 0.35);
        const z = pista(tg, [[W.t0, 3.5], [a, 3.0], [ag, 0.8], [W.t1 + 0.3, 0.2]]), y = x => set.altura.orilla(x, z);
        L.reposo(); L.respirar(tg); ponerL(0, -0.15, z - 1.0, 0); L.sonreir(1); L.agachar(0.25); L.deslizar(0, 0.9); L.mirar(0, -0.15);
        const zp = z + 1.0; ponerPu(-0.85, set.altura.orilla(-0.85, zp) - 0.42 * cae, zp, 0.3); caraEn(pu, t, [[0, 'miedo'], [a - W.t0, 'enormes']]);
        pu.torso.rotation.x -= 0.1 + 0.28 * cae; pu.cab.rotation.x += 0.1 * cae; pu.patas.forEach((p, i) => p.poner(lerp(0.25, 0.6, cae) + 0.05 * Math.sin(tg * 13 + i * 2), 0, 0, 0.3 * cae));
        brazoPu(0, [-0.75, lerp(0.5, 0.75, cae), 0.25]); brazoPu(1, [0.65, 0.8, -0.1]);
        L.estirarBrazo(1, [-0.55, set.altura.orilla(-0.85, zp) + 1.45 - 0.42 * cae, zp - 0.35], 1);
        const zc = z + 1.4; ponerCo(0.95, set.altura.orilla(0.95, zc) + 0.02, zc, -PI * 0.85, { orejas: -0.8, menea: 0 }); co.sentado(cae); co.boca(0.22, false); co.serio(); co.cab.rotation.x += 0.2;
        co.g.updateMatrixWorld(true); L.g.updateMatrixWorld(true); tirar(mundo(L.g, [0.7, 1.5, 0.6]), mundo(co.c, [0, -0.15, 0.55]), 0.6, false);
        surcos.forEach((s, i) => { const x = [-1.05, -0.65, 0.75, 1.15][i], ini = i < 2 ? 4.5 : 4.9, fin = i < 2 ? zp : zc, largo = Math.max(0.01, ini - fin); s.visible = tg > a && fin > 2.2 - 3; const zm = Math.max(2.4, fin); s.position.set(x, 0.03, (ini + zm) / 2); s.scale.set(0.42, Math.max(0.01, ini - zm), 1); });
        if (tg > ag - 0.02) set.salpicar(ag, [-0.1, 0, z + 0.7], 1.0);
        C([3.6, 4.4, 14.4], [2.4, 3.9, 12.2], [-0.1, 2.5, 2.6], [0, 2.1, 1.4], k, 37);
        chorrea(tg, 20); farolLejos(0.7, 0.52, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.5, foco: 9, niebla: 0.8, luzCara: luz([2, 4.5, 8], [0, 1.5, 2], 10, 0xffe2cc), borde: [rim([-4, 6, -2], 18), rim([4, 5, -2], 10)] }; } },
    // se suelta y salta al bote
    { id: 'a3a', en: [3, 0], foto: 0.9, pose: ({ t, k, tg, at }) => { const su = at(3, 2), sa = at(3, 5), j = clamp((tg - (su + 0.22)) / (sa + 0.2 - su - 0.22)), cayo = sa + 0.2;
        barca = set.bote(0.75, -3, 0, 1.4);
        L.reposo(); L.respirar(tg); ponerL(-1.75, -0.15, -3.4, 0.55); L.hundir(0.2); L.sonreir(lerp(1, 0.6, sube(su, tg))); L.agachar(0.2); L.mirar(0.2, -0.1);
        const zafa = sube(su, tg), x0 = -0.75 + 0.25 * zafa; L.estirarBrazo(1, [-0.75 - 0.25 * zafa, 1.0 + 0.5 * zafa, -2.9], 1);
        ponerPu(x0, -0.75, -2.8, PI / 2 - 0.4); vivo(pu, tg, { semilla: 6, cuanto: 0.4 }); pu.torso.rotation.z -= 0.18 * golpe(su, tg); pu.torso.rotation.x += 0.2 * zafa * (1 - j); caraEn(pu, t, [[0, 'miedo'], [su - W.t0, 'esfuerzo'], [cayo - W.t0, 'trago']]);
        brazoPu(0, [-0.55, lerp(0.2, 0.9, zafa), 0.25]); brazoPu(1, [0.6, lerp(0.8, 0.5, zafa), 0.3]);
        ponerCo(0.2, -0.6, -1.5, PI / 2, { orejas: -0.4 });
        const dip = tg > cayo ? 0.3 * Math.sin(Math.min(tg - cayo, 1.4) * 8) * Math.exp(-(tg - cayo) * 3) : 0;
        if (tg > cayo) set.salpicar(cayo, [0.75, 0, -2.4], 0.6);
        C([3.4, 4.0, 9.2], [2.2, 3.6, 8.0], [-0.55, 1.5, -3], [-0.15, 1.4, -3], k, 37);
        chorrea(tg, 20); farolLejos(0.68, 0.5, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.6, foco: 10, niebla: 0.7, luzCara: luz([2.5, 4, 3], [0.3, 1.5, -3], 10, 0xffe2cc), borde: [rim([-4, 6, -6], 18), rim([4, 4, -5], 10)],
          post: () => { barca.position.y -= dip; if (j > 0) { barca.updateMatrixWorld(true);
              const p = barca.localToWorld(V(0, -0.28, -0.35)), a = V(x0, -0.75, -2.8); pu.g.position.lerpVectors(a, p, suave(0, 1, j)); pu.g.position.y += 1.5 * Math.sin(PI * j); pu.g.rotation.y = lerp(PI / 2 - 0.4, 0.25, j);
              const q = barca.localToWorld(V(0.05, 0.1, 0.95)), b = V(0.2, -0.6, -1.5), jc = clamp((tg - (su + 0.4)) / (cayo - su - 0.3)); co.g.position.lerpVectors(b, q, jc); co.g.position.y += 1.2 * Math.sin(PI * jc); co.g.rotation.y = lerp(PI / 2, 0.55, jc); } } }; } },
    // rema con las manos, mira atrás: nadie
    { id: 'a3b', en: [3, 8], foto: 0.92, pose: ({ t, k, tg, at }) => { const re = at(3, 9), mi = at(3, 12), atras = sube(mi - 0.1, tg, 0.4), zb = -5 + 0.55 * t;
        barca = set.bote(0, zb, 0, 1.2); L.g.visible = false;
        const rema = sube(re - 0.2, tg, 0.2) * (1 - atras), f = tg * 7.5;
        ponerPu(0, 0, zb, 0); caraEn(pu, t, [[0, 'esfuerzo'], [mi - W.t0 - 0.05, 'atonita']], { mira: [-0.3 * atras, 0] }); vivo(pu, tg, { semilla: 7, cuanto: 0.3 });
        pu.torso.rotation.x += 0.24 * rema + 0.05 * Math.sin(f) * rema; pu.torso.rotation.y -= 0.65 * atras; pu.cab.rotation.y -= 1.0 * atras; pu.cab.rotation.x -= 0.1 * rema;
        brazoPu(0, [-0.82, 0.05 + 0.34 * Math.max(0, Math.sin(f)) * rema, 0.25 + 0.35 * Math.cos(f) * rema]); brazoPu(1, [0.82, 0.05 + 0.34 * Math.max(0, -Math.sin(f)) * rema, 0.25 - 0.35 * Math.cos(f) * rema]);
        ponerCo(0, 0, 0, 0, { orejas: atras > 0.5 ? 0.7 : -0.3 }); co.cab.rotation.y -= 1.2 * atras;
        const paso = Math.floor((tg - re) / 0.42); if (rema > 0.5 && paso >= 0) set.salpicar(re + paso * 0.42, [paso % 2 ? 1.15 : -1.15, 0, zb + 0.2], 0.38);
        C([2.7, 4.1, 6.0], [1.7, 3.8, 5.2], [0, 1.25, zb], [0, 1.35, zb - 0.2], k, 37);
        farolLejos(-0.62, 0.5, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.5, niebla: 0.9, luzCara: luz([1.5, 3.8, zb + 5], [0, 1.6, zb], 9, 0xffe2cc), borde: [rim([-4, 5, zb - 3], 14), rim([4, 4, zb - 3], 10)],
          post: () => { enBote(pu.g, [0, -0.28, 0.35]); enBote(co.g, [0.1, 0.05, -1.05], 0.35); } }; } },
    // camina al lado, hundida hasta la cintura
    { id: 'a4a', en: [4, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const ca = at(4, 2), ci = at(4, 8), mira = sube(ci - 0.05, tg, 0.4), xb = -0.2 + 0.2 * t;
        barca = set.bote(xb, -3, PI / 2, 1);
        L.reposo(); L.respirar(tg); const lx = pista(tg, [[W.t0, -4.4], [ca, -3.0], [ca + 0.45, -1.7], [W.t1 + 0.2, -0.6]]);
        ponerL(lx + 0.2 * t, -0.15, -5.2, PI / 2 - 0.8, 1.6); L.hundir(0.48); L.sonreir(1); L.mirar(-0.75 * mira + 0.5 * (1 - mira), -0.3 * mira); L.deslizar(0, 0.4);
        ponerPu(0, 0, 0, 0); vivo(pu, tg, { semilla: 8, cuanto: 0.4 }); caraEn(pu, t, [[0, 'trago'], [ci - W.t0, 'enormes']], { mira: [-0.3, 0.4] }); pu.cab.rotation.y -= 0.5 * sube(ca, tg, 0.5); pu.cab.rotation.x -= 0.2 * mira;
        brazoPu(0, [-0.45, 0.25, 0.3]); brazoPu(1, [0.45, 0.25, 0.3]);
        const lad = tg > at(4, 5) && tg < at(4, 5) + 0.6 ? Math.max(0, Math.sin((tg - at(4, 5)) * 13)) : 0; ponerCo(0, 0, 0, 0, { orejas: -0.8 * mira + lad, menea: 0, ladra: lad });
        C([-0.6, 3.4, 10.4], [0.8, 3.1, 9.4], [xb - 0.5, 1.75, -3.6], [xb - 0.1, 1.8, -3.6], k, 39);
        set.salpicar(W.t0 - 0.4, [lx + 0.2 * t, 0, -4.6], 0.5); chorrea(tg, 30);
        farolLejos(0.66, 0.46, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.4, foco: 12, niebla: 0.7, luna: [5, 12, -36], luzCara: luz([1, 4.5, 3], [0, 2.5, -4], 11, 0xdfe6ff), borde: [rim([-5, 6, -8], 18), rim([4, 6, -8], 14)],
          post: () => { enBote(pu.g, [0, -0.28, 0.15], -0.6); enBote(co.g, [0, 0.1, -1.05], -0.25); } }; } },
    // y les frena el bote
    { id: 'a4b', en: [4, 9], foto: 0.85, pose: ({ t, k, tg, at }) => { const fr = at(4, 11), agarra = suave(W.t0 - 0.05, fr + 0.15, tg), lurch = golpe(fr + 0.12, tg);
        const xb = pista(tg, [[W.t0, -0.95], [fr + 0.12, 0.05, 0], [W.t1 + 1, 0.05]]);
        barca = set.bote(xb, -3, PI / 2, 1);
        L.reposo(); L.respirar(tg); ponerL(1.5, -0.15, -5.0, -0.1, 1.6); L.hundir(0.48); L.sonreir(1); L.mirar(0.25, -0.25); L.agachar(0.25 * agarra);
        L.estirarBrazo(1, [lerp(2.8, xb + 1.85, agarra), lerp(2.6, 0.55, agarra), lerp(-3.4, -2.85, agarra)], 1);
        ponerPu(0, 0, 0, 0); caraEn(pu, t, [[0, 'miedo'], [fr - W.t0 + 0.1, 'enormes']], { mira: [0.3, 0] }); vivo(pu, tg, { semilla: 9, cuanto: 0.3 }); pu.torso.rotation.x += 0.45 * Math.max(0, lurch) + 0.1 * lurch;
        brazoPu(0, [-0.55, 0.45, 0.45]); brazoPu(1, [0.55, 0.45, 0.45]);
        ponerCo(0, 0, 0, 0, { orejas: -0.6 }); co.torso.rotation.x += 0.2 * lurch; co.cab.rotation.x += 0.35 * lurch;
        if (tg > fr + 0.12) set.salpicar(fr + 0.12, [xb + 1.9, 0, -2.7], 0.65);
        C([4.4, 3.8, 7.6], [3.3, 3.3, 6.6], [0.3, 1.5, -3.3], [0.7, 1.4, -3.2], k, 39);
        chorrea(tg, 30); farolLejos(-0.7, 0.45, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.5, foco: 10, niebla: 0.7, luzCara: luz([3, 4, 2], [0.5, 1.5, -3], 10, 0xffe2cc), borde: [rim([-4, 6, -8], 16), rim([5, 6, -6], 14)],
          post: () => { enBote(pu.g, [0, -0.28, 0.35], -0.5, 0.14 * Math.max(0, lurch)); enBote(co.g, [0, 0.1, -1.05], 0.25); } }; } },
    // los dos nenes: solo un reflejo
    { id: 'a5a', en: [5, 0], foto: 0.62, pose: ({ t, k, tg, at }) => { const ri = at(5, 4), ah = at(5, 5), ve = sube(ri - 0.2, tg, 0.35), onda = sube(ah + 0.15, tg, 0.9);
        L.g.visible = false;
        C([0.9, 6.4, 2.0], [-0.3, 5.6, 0.8], [0, -0.15, -4.7], [0, -0.15, -5], k, 34);
        reflejo.visible = true; reflejo.position.set(0, -0.1, -5); reflejo.rotation.set(-PI / 2, 0, PI); reflejo.material.opacity = 0.92 * ve * (1 - 0.95 * onda);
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
        ponerPu(0, 0, 0, 0); vivo(pu, tg, { semilla: 11, cuanto: 0.3 }); caraEn(pu, t, [[0, 'grito']], { mira: [-0.3, 0.25] }); hablar(pu, tg, T, 6, 0, 3, { fuerza: 2.4 }); pu.cab.rotation.y -= 0.35; pu.torso.rotation.x += 0.1 * emp;
        brazoPu(0, [lerp(-0.55, -0.82, emp), lerp(0.6, 0.85, emp), 0.35]); brazoPu(1, [0.4, 0.2, 0.35]);
        const lad = Math.max(0, Math.sin((tg - hi - 0.05) * 14)) * (tg > hi && tg < hi + 0.55 ? 1 : 0);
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
        brazoPu(0, [-0.45, 0.2, 0.3]); brazoPu(1, [0.45, 0.2, 0.3]);
        C([-0.6, 2.6, 4.8], [-0.2, 2.45, 3.7], [0.0, 1.95, -3], [0.05, 1.95, -3.2], k, 29);
        chorrea(tg, 16, 0.6);
        return { lugar: 'orilla', expo: 1.2, apert: 1.0, niebla: 0.8, luzCara: luz([-1.5, 3.6, 1.5], [0, 2, -3], 8, 0xe8e4ff), borde: [rim([-4, 5, -6], 12), rim([4, 5, -6], 14)] }; } },
    // se le escurre y trepa al puente
    { id: 'a7a', en: [7, 0], foto: 0.75, pose: ({ t, k, tg, at }) => { const es = at(7, 3), tr = at(7, 5), sal = suave(es - 0.15, es + 0.3, tg), sube_ = suave(tr - 0.05, tr + 0.75, tg);
        const xb = pista(tg, [[W.t0, 3.1], [es, 2.4], [W.t1 + 1.2, -1.6]]);
        barca = set.bote(xb, 0.9, -PI / 2, 1);
        L.reposo(); L.respirar(tg); ponerL(6.4 - 0.1 * t, -1.6, -0.6, -PI / 2 + 0.5, 1.45); L.hundir(0.47); L.sonreir(1); L.mirar(0.2, -0.1);
        L.estirarBrazo(-1, [lerp(5.0, 5.6, sal), lerp(-0.9, 0.3, sal), 0.5], 1 - 0.6 * sube(es, tg));
        // Pulga: del bote a la tabla, y arriba
        const hx = 1.62, col = V(hx + 0.12, -2.2, 0.9);
        ponerPu(0, 0, 0, -PI / 2 + 1.0); pu.cab.rotation.y += 0.55 * sube_; caraEn(pu, t, [[0, 'miedo'], [es - W.t0, 'esfuerzo']]); 
        const arr = V(lerp(col.x, 0.55, suave(0.45, 1, sube_)), lerp(col.y, 0.02, suave(0, 0.8, sube_)), 0.9);
        const pata = Math.sin(tg * 14) * (1 - sube_) * sal; pu.patas.forEach((p, i) => p.poner(0.35 * pata * (i ? 1 : -1), 0, 0, 0));
        const arriba = sal; pu.torso.rotation.x += 0.35 * sube_ * (1 - suave(0.8, 1, sube_));
        brazoPu(0, [-0.34, lerp(0.3, 1.75, arriba) - 1.2 * suave(0.5, 1, sube_), lerp(0.3, 0.45, arriba)]); brazoPu(1, [0.34, lerp(0.3, 1.75, arriba) - 1.2 * suave(0.5, 1, sube_), lerp(0.3, 0.45, arriba)]);
        ponerCo(0, 0, 0, 0, { orejas: -0.5 }); co.cab.rotation.y += 1.2 * sube_;
        C([7.6, 2.0, 9.4], [6.6, 1.7, 8.2], [1.7, -0.5, 0.4], [1.0, -0.1, 0.4], k, 36);
        chorrea(tg, 24); farolLejos(-0.55, 0.42, tg);
        return { lugar: 'puente', expo: 1.2, apert: 0.5, foco: 10, niebla: 0.7, luna: [-20, 12, -20], luzCara: luz([5, 2.5, 4], [1.5, -0.3, 0.9], 10, 0xffe2cc), borde: [rim([-2, 3, -4], 14), rim([8, 3, -4], 14)],
          post: () => { enBote(co.g, [0.1, 0.1, 0.9], 0.3); barca.updateMatrixWorld(true); const enb = barca.localToWorld(V(0, -0.28, -0.3)); pu.g.position.lerpVectors(enb, arr, sal); pu.g.position.y += 0.5 * Math.sin(PI * sal); } }; } },
    // por el puente; las tablas se parten; abajo se aleja Coco
    { id: 'a7b', en: [7, 8], foto: 0.8, pose: ({ t, k, tg, at, d }) => { const ta = at(7, 10), pa = at(7, 12), pega = suave(ta - 0.25, ta + 0.28, tg);
        const zp = -0.6 + 1.7 * t;
        barca = set.bote(-2.3, 2.6 - 1.25 * t, PI + 0.5, 1);
        L.reposo(); L.respirar(tg); ponerL(0.35, -0.9, -4.6 + 0.7 * t, 0, 1.12); L.sonreir(1); L.agachar(0.2 + 0.25 * pega); L.deslizar(0, 0.7); L.abrirBrazos(0.35);
        L.estirarBrazo(1, [0.5, lerp(4.4, 0.0, pega), lerp(-2.6, -1.3, pega)], sube(ta - 0.3, tg, 0.3));
        ponerPu(0, 0, zp, 0); caminar(pu, tg, { desde: [-0.15, 0, -0.6], hasta: [-0.15, 0, -0.6 + 1.7 * 3.2], t0: W.t0 - 0.35, t1: W.t0 + 3.6, brio: 1, zancada: 0.95 }); caraEn(pu, t, [[0, 'miedo'], [pa - W.t0, 'enormes']]);
        const br = Math.sin(tg * 10); brazoPu(0, [-0.55, 0.3 + 0.2 * br, 0.1 + 0.35 * br]); brazoPu(1, [0.55, 0.3 - 0.2 * br, 0.1 - 0.35 * br]);
        ponerCo(0, 0, 0, 0, { orejas: -0.4, mira: [0.0, 0.3] }); co.cab.rotation.x -= 0.25;
        const roto = tg > pa - 0.05; tablones.forEach(m => m.visible = !(roto && m.position.z > -2.4 && m.position.z < -0.9)); agujero.visible = roto; agujero.position.set(0, -0.13, -1.65);
        const u = tg - pa + 0.05; if (u > 0) astillas.forEach((q, i) => { const [a, b, c, e] = az[i]; q.visible = true; q.position.set((a - 0.5) * 2 + (a - 0.5) * 3.4 * u, 0.1 + (3 + 3.5 * b) * u - 7 * u * u, -1.6 + (c - 0.35) * 2.4 * u); q.rotation.set(e * 6 + u * 7 * (b - 0.5), c * 6, a * 6 + u * 6); });
        if (tg > pa + 0.35) set.salpicar(pa + 0.35, [1.9, 0, -1.6], 0.7);
        C([1.5, 5.4, 11.6], [0.7, 5.0, 11.4], [-0.75, 0.85, 0], [-0.75, 1.05, 0.7], k, 41);
        chorrea(tg, 30); farolLejos(0.66, 0.5, tg);
        return { lugar: 'puente', expo: 1.25, apert: 0.35, foco: 10, niebla: 0.7, luna: [-6, 9, -38], luzCara: luz([1.5, 4, zp + 4.5], [0, 2, zp], 9, 0xffe2cc), borde: [rim([-4, 6, -7], 18), rim([4, 5, -6], 14)],
          post: () => { enBote(co.g, [0, 0.1, 0.1], 0.3); } }; } },
    // Pulga grita hacia el pueblo
    { id: 'a8a', en: [8, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const gr = at(8, 1), m1 = at(8, 5), m2 = at(8, 6), boca = sube(gr - 0.1, tg, 0.35), sombra = suave(W.t0, m2 + 0.6, tg);
        tablones.forEach(m => m.visible = true);
        L.reposo(); L.respirar(tg); ponerL(-1.25, -0.35, lerp(0.3, 1.8, sombra), 0.35, 1.08); L.sonreir(1); L.agachar(0.3 + 0.25 * sombra); L.mirar(0.1, -0.1); L.abrirBrazos(0.55 * sombra); L.deslizar(0, 0.6);
        ponerPu(0.45, 0, 5.3, 0.55); vivo(pu, tg, { semilla: 13, cuanto: 0.4 }); caraEn(pu, t, [[0, 'miedo'], [gr - W.t0, 'preocupada']], { mira: [0.3, 0] });
        hablar(pu, tg, T, 8, 5, 6, { fuerza: 1.9 });
        pu.torso.rotation.x += 0.12 * boca + 0.08 * (golpe(m1, tg) + golpe(m2, tg)); pu.cab.rotation.x -= 0.08 * boca;
        brazoPu(0, [lerp(-0.45, -0.66, boca), lerp(0.1, 1.04, boca), lerp(0.1, 0.45, boca)], 0.25, [-0.3, -0.2, 0]); brazoPu(1, [lerp(0.45, 0.66, boca), lerp(0.1, 1.04, boca), lerp(0.1, 0.45, boca)], 0.25, [0.3, -0.2, 0]);
        C([2.5, 3.2, 14.6], [1.7, 3.0, 13.3], [-0.2, 2.8, 4], [-0.1, 2.7, 4.2], k, 34);
        const anda = suave(W.t0, m2, tg), prende = sube(m2 + 0.05, tg, 0.25);
        farolLejos(lerp(0.92, 0.6, anda), 0.16, tg * (1 - prende), 17, 1.15);
        casita.visible = true; casita.position.copy(enPantalla(0.6, 0.26, 22)); casita.quaternion.copy(cam.quaternion); casita.userData.v.visible = tg > m2 + 0.05; casita.userData.v.scale.setScalar(0.2 + 0.8 * prende);
        chorrea(tg, 24);
        return { lugar: 'puente', expo: 1.2, apert: 0.4, foco: 9.5, niebla: 0.8, luna: [-12, 13, -36], luzCara: luz([2.5, 3.8, 9], [0.4, 2.2, 5.3], lerp(9, 5.5, sombra), 0xffe2cc), borde: [rim([-4, 6, -3], 18), rim([4, 4, 2], 8)] }; } },
    // la sonrisa se cae
    { id: 'a9a', en: [9, 0], foto: 0.92, pose: ({ t, k, tg, at }) => { const so = at(9, 4), ti = at(9, 7), cae = suave(so - 0.05, so + 0.7, tg), ve = sube(ti, tg, 0.45);
        L.reposo(); L.respirar(tg); ponerL(0, -0.6, 1); L.agachar(0.15); L.sonreir(lerp(1, -0.25, cae)); const duda = sube(at(9, 1), tg, 0.4) * (1 - cae); L.mirar(0.42 * ve - 0.3 * duda, 0.05 - 0.08 * cae + 0.06 * ve - 0.12 * duda); L.borde(1.1);
        const h = cabezaEn([0, 3.9, 1]); L.ojos.forEach(o => o.bola.position.x = 0.018 * ve);
        C([-0.55, 3.8, 5.6], [-1.1, 3.75, 4.9], [h.x, h.y - 0.08, h.z], [h.x + 0.05, h.y - 0.08, h.z], k, 30);
        farolLejos(0.62, 0.3, tg, 17, 1.2);
        return { lugar: 'puente', expo: 1.25, apert: 1.4, luna: [-9, 13, -34], luzCara: luz([-1.8, 4.8, 5], [h.x, h.y, h.z], 6, 0xd6e4ff), borde: [rim([2.5, 5.5, -2], 14, 0xffc080), rim([-3, 5, 0], 8)] }; } },
    // y rompe en llanto
    { id: 'a9b', en: [9, 9], foto: 0.92, pose: ({ t, k, tg, at }) => { const ro = at(9, 10), ll = at(9, 12), m = sube(ro - 0.08, tg, 0.34), h_ = sube(ll, tg, 0.3);
        L.reposo(); L.respirar(tg); ponerL(0, -0.7, 0.6); L.agachar(0.08 * h_); L.llorar(m); L.sonreir(lerp(-0.25, -1, m)); L.mirar(0, -0.12 * m);
        L.g.updateMatrixWorld(true); const h = mundo(L.cab); 
        C([-1.5, 2.5, 9.2], [-0.5, 2.7, 7.9], [0, h.y - 0.6, 0.6], [0, h.y - 0.45, 0.6], k, 34);
        // lágrimas negras que caen
        gotas.slice(0, 16).forEach((q, i) => { const [a, b, c] = az[i], u = (tg * 1.1 + c) % 1; q.visible = tg > ll; q.material = mNegro; const p = mundo(L.cab, [(i % 2 ? 1 : -1) * (0.14 + 0.1 * a), -0.45 - 0.2 * b, 0.55]); p.y -= 2.4 * u * u; q.position.copy(p); q.scale.set(0.6, 2.2, 0.6); });
        const hombro = 0.1 * Math.max(0, Math.sin((tg - ll) * 11)) * h_; L.g.position.y += hombro;
        return { lugar: 'puente', expo: 1.2, apert: 0.6, foco: 8.5, luna: [1.6, 10.5, -30], lunaK: 1.4, luzCara: luz([-2, 4.5, 6], [0, 3.5, 1], 8, 0xd6e4ff), borde: [rim([3, 6, -3], 18), rim([-3, 6, -3], 18)] }; } },
    // se hunde llorando
    { id: 'a10a', en: [10, 0], foto: 0.62, pose: ({ t, k, tg, at, d }) => { const hu = at(10, 1), ll = at(10, 5);
        barca = set.bote(-1.55 - 0.1 * t, -7.6 - 0.25 * t, PI + 0.7, 0.8);
        const hk = pista(tg, [[W.t0, 0.14], [hu, 0.2], [hu + 0.5, 0.3], [ll, 0.36], [ll + 0.4, 0.45], [W.t1 + 0.6, 0.58]]);
        L.reposo(); L.respirar(tg); ponerL(0.45, -0.15, -2.6, -0.1, 1.15); L.llorar(1); L.sonreir(-1); L.hundir(hk); L.agachar(0.1 * suave(hu, ll, tg));
        const paso = Math.floor((tg - hu) / 0.75); if (tg > hu) set.salpicar(hu + paso * 0.75, [0.45, 0, -2.4], 0.55);
        ponerCo(0, 0, 0, 0, { orejas: -0.7 });
        C([1.0, 5.0, 7.8], [0.4, 3.9, 6.6], [-0.1, 1.5, -3], [-0.1, 0.9, -3], k, 38);
        farolLejos(0.62, 0.62, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.4, foco: 10, niebla: 0.6, luna: [-3, 8, -34], luzCara: luz([-1.5, 4, 2], [0.4, 2, -2.6], 9, 0xd6e4ff), borde: [rim([-4, 5, -9], 16), rim([4, 5, -6], 14)],
          post: () => { enBote(co.g, [0, 0.12, 0.3], -2.3); } }; } },
    // llega a los brazos de la mamá
    { id: 'a10b', en: [10, 6], foto: 0.92, pose: ({ t, k, tg, at, d }) => { const ll = at(10, 8), br = at(10, 11), choca = sube(br - 0.12, tg, 0.3), suelta = suave(ll - 0.1, ll + 0.3, tg), gira = suave(br + 0.1, W.t1 + 0.3, tg);
        L.g.visible = false;
        const cx = 0.55, cz = 2, ang = -0.55 * gira;                 // eje del abrazo
        const rot = (x, z) => [cx + x * Math.cos(ang) + z * Math.sin(ang), cz - x * Math.sin(ang) + z * Math.cos(ang)];
        const [mx, mz] = rot(0.55, 0); ma.g.visible = true; ma.g.position.set(mx, -0.32 * suelta, mz); ma.g.rotation.set(0, -PI / 2 + 0.35 + ang, 0);
        caraEn(ma, t, [[0, 'confundida'], [ll - W.t0, 'tierna'], [br - W.t0 + 0.1, 'sonrisa']]);
        const open = [1.05, 0.75, 0.45], abraza = [0.34, 0.22, 1.08];
        for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, a = [s * 0.55, 0.1, 0.55], b = [s * open[0], open[1], open[2]], c = [s * abraza[0], abraza[1], abraza[2]];
          brazoMa(i, a.map((v, j) => lerp(lerp(v, b[j], suelta), c[j], choca)), choca > 0.5 ? [-s * 0.7, 0, 0.5] : null); }
        const corre = pista(tg, [[W.t0, -2.9], [br - 0.05, -0.42], [W.t1, -0.42]]);
        const [px, pz] = rot(tg < br ? corre : -0.42, 0.12);
        ponerPu(px, 0, pz, PI / 2 - 0.15 + ang);
        caminar(pu, tg, { desde: [rot(-2.9, 0.12)[0], 0, pz], hasta: [rot(-0.42, 0.12)[0], 0, pz], t0: W.t0 - 0.3, t1: br, brio: 1 }); pu.g.rotation.y = PI / 2 - 0.15 + ang;
        caraEn(pu, t, [[0, 'preocupada'], [br - W.t0, 'alivio']]); pu.g.position.y += 0.28 * choca; pu.torso.rotation.x += 0.1 * choca;
        brazoPu(0, [lerp(-0.55, -0.45, choca), lerp(0.35, 0.75, choca), lerp(0.4, 0.7, choca)]); brazoPu(1, [lerp(0.55, 0.45, choca), lerp(0.35, 0.75, choca), lerp(0.4, 0.7, choca)]);
        farol.g.visible = true; farol.encender(tg, 1);
        const mano = () => { ma.g.updateMatrixWorld(true); return mundo(ma.brazos[0].mano.g); };
        C([0.5, 3.4, 13.2], [-0.1, 3.0, 11.6], [-0.25, 1.75, 2], [0.45, 1.85, 2], k, 34);
        return { lugar: 'pueblo', expo: 1.05, apert: 0.6, foco: 10.5, luzCara: luz([-1.5, 3.8, 7], [0.3, 2, 2], 8, 0xffd9b0), borde: [rim([3, 4, -1], 10, 0xffb060), rim([-4, 5, -1], 12)],
          post: () => { const piso = V(1.6, 0.02, 3.3), cae = clamp((tg - ll) / 0.4); if (tg <= ll) farol.g.position.copy(mano()); else { farol.g.position.lerpVectors(V(1.0, 1.2, 2.8), piso.add(V(0, 0.6, 0)), cae * cae); farol.g.rotation.z = 0.25 * golpe(ll + 0.4, tg); } } }; } },
    // se abrazan fuerte
    { id: 'a11a', en: [11, 0], foto: 0.8, pose: ({ t, k, tg, at }) => { const fu = at(11, 2); abrazo(t, tg, sube(fu - 0.05, tg, 0.35), 0, 0); const upa = sube(W.t0 + 0.05, tg, 0.4); pu.g.position.y += 0.24 * upa; pu.patas.forEach((p, i) => p.poner(-0.12 * upa + 0.08 * Math.sin(tg * 7 + i * 3) * upa, 0, 0, 0));
        const a = lerp(-0.15, 0.6, avance(k)), r = lerp(7.4, 6.3, avance(k));
        C([0.3 + r * Math.sin(a), 3.1, 2 + r * Math.cos(a)], [0.3 + r * Math.sin(a), 3.1, 2 + r * Math.cos(a)], [0.25, 2.1, 2], [0.25, 2.1, 2], 0, 33);
        return { lugar: 'pueblo', luciernagas: 0, expo: 1.05, apert: 1.2, foco: r, luzCara: luz([-1.8, 3.6, 5.5], [0, 2.2, 2], 8, 0xffcf9a), borde: [rim([3, 4, -1], 12, 0xffa850), rim([-3, 4, 0], 8, 0xffa850)] }; } },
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
    { id: 'a11c', en: [11, 12], foto: 0.8, pose: ({ t, k, tg }) => { const up = sube(W.t0 + 0.05, tg, 0.4), mira = sube(W.t0 + 0.4, tg, 0.45); abrazo(t, tg, 1 - up, mira, 0);
        C([-2.0, 3.6, 10.8], [-1.6, 3.5, 9.7], [-0.1, 1.95, 2.2], [-0.45, 1.75, 2.2], k, 34);
        return { lugar: 'pueblo', luciernagas: 0, expo: 1.05, apert: 1.0, foco: 6.5, luzCara: luz([-2.5, 3.6, 5.5], [0, 2.2, 2], 8, 0xffd6a8), borde: [rim([3, 4, -1], 12, 0xffa850), rim([-3, 4, 0], 8)] }; } },
    // quién falta en el abrazo
    { id: 'a12a', en: [12, 0], foto: 0.93, pose: ({ t, k, tg, at }) => { const fa = at(12, 1), ab = at(12, 4), mira = sube(fa - 0.1, tg), solta = sube(ab - 0.05, tg, 0.4); abrazo(t, tg, 0, mira, solta);
        huellas.forEach((q, i) => { const lado = i % 2 ? 1 : -1; q.visible = true; q.position.set(-0.75 - 0.27 * i + lado * 0.2, 0.05, 2.9 + 0.44 * i + lado * 0.05); q.rotation.set(-PI / 2, 0, 0.55); q.material.opacity = 0.9; });
        C([-1.0, 6.2, 10.2], [-1.3, 7.4, 12.2], [-0.45, 1.2, 2.6], [-0.55, 1.0, 2.9], k, 36);
        return { lugar: 'pueblo', luciernagas: 0, expo: 1.15, apert: 0.4, foco: 10, luzCara: luz([-3, 4, 5], [-0.6, 0.5, 3], 11, 0xffe0bc), borde: [rim([3, 4, -1], 10, 0xffa850), rim([-4, 3, 2], 10)] }; } },
    // Coco solo en el bote; detrás, ella se levanta
    { id: 'a12b', en: [12, 5], foto: 0.93, pose: ({ t, k, tg, at, d }) => { const no = at(12, 7), po = at(12, 8), gira = sube(no - 0.08, tg, 0.4), sale = suave(po - 0.08, W.t1 - 0.05, tg);
        barca = set.bote(0, -3, 0, 1);
        L.reposo(); L.respirar(tg); ponerL(0.15, -0.15, -7.4, 0, 1.45); const hk = lerp(1.05, 0.2, sale); L.hundir(hk); L.velo(0.1); L.sonreir(0.45); L.abrirBrazos(0.4 * sale);
        L.g.visible = tg > po - 0.1; if (tg > po - 0.05) set.salpicar(po - 0.05, [0.15, 0, -7], 1.1);
        ponerCo(0, 0, 0, 0, { orejas: -1, menea: 0, mira: [0.0, -0.1] }); co.serio(); co.sentado(1); co.cab.rotation.y += 2.0 * gira; co.cuello.rotation.y = 0.5 * gira;
        const P = C([0.9, 3.7, 4.8], [0.3, 3.4, 6.0], [0, 0.7, -2.6], [0, 1.9, -3.6], k, 40);
        chorrea(tg, L.g.visible ? 40 : 0); farolLejos(0.66, 0.34, tg);
        return { lugar: 'orilla', expo: 1.2, apert: 0.4, foco: 8, niebla: 0.8, luna: [-1.6, 8.6, -28], lunaK: 1.3, luzCara: luz([1.5, 3.5, 2], [0, 1.4, -2.5], 8, 0xffe2cc), borde: [rim([-4, 6, -10], 18), rim([4, 6, -10], 16)],
          post: () => { enBote(co.g, [0, 0.12, 0.5], 0.3); co.cuello.rotation.y = 0.5 * gira; } }; } },
    // porque esta noche: el cuadro 0
    { id: 'a12c', en: [12, 10], foto: 0.5, pose: ({ tg }) => ({ ...apertura(tg - tUlt, 0.22), ov: [] }) },
  ];

  // abrazo en el pueblo (a11a, a11c, a12a): fuerte = cara hundida, mira = busca el hueco, solta = se separa
  function abrazo(t, tg, fuerte, mira, solta) {
    L.g.visible = false;
    ma.g.visible = true; ma.g.position.set(1.15, -0.32, 1.9); ma.g.rotation.set(0, -PI / 2 + 0.35, 0);
    caraEn(ma, t, [[0, solta > 0.5 ? 'confundida' : 'sonrisa']]); ma.cab.rotation.x += 0.12 * fuerte; ma.cab.rotation.y += 0.45 * (1 - solta); vivo(ma, tg, { semilla: 3, cuanto: 0.8 }); ma.torso.rotation.z += 0.035 * Math.sin(tg * 1.9); ma.torso.rotation.x += 0.03 * Math.sin(tg * 2.3);
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; brazoMa(i, [s * lerp(0.34, 0.62, solta), 0.22 - 0.05 * solta, lerp(1.27 - 0.05 * fuerte, 0.6, solta)], solta > 0.5 ? null : [-s * 0.7, 0, 0.5]); }
    ponerPu(-0.1 - 0.55 * solta, 0.28 * (1 - solta), 2.22 + 0.28 * (1 - solta), lerp(PI / 2 - 0.15, 0.1, solta));
    vivo(pu, tg, { semilla: 14, cuanto: 0.3 }); pu.torso.rotation.x += 0.08 * fuerte * (1 - solta);
    pu.cab.rotation.x += 0.1 * fuerte + 0.34 * solta * mira; pu.cab.rotation.z += 0.18 * fuerte + 0.16 * (1 - solta) * (1 - mira); pu.cab.rotation.y -= 0.9 * mira * (1 - solta) + 0.35 * solta * mira;
    caraEn(pu, t, [[0, mira > 0.5 ? 'atonita' : 'alivio']], { mira: [-0.3 * mira, -0.3 * mira] });
    brazoPu(0, [lerp(-0.45, -0.42, solta), lerp(0.75, 0.05, solta), lerp(0.7, 0.1, solta)]); brazoPu(1, [lerp(0.45, 0.42, solta), lerp(0.75, 0.05, solta), lerp(0.7, 0.1, solta)]);
    farol.g.visible = true; farol.encender(tg, 0.8); farol.g.position.set(1.6, 0.62, 3.3);
  }

  const cortesT = cortes(T, tomas);
  const at = (l, w) => cortesT(l, w);
  { const i = tomas.findIndex(q => q.id === 'a11c'); tomas[i].t0 = tomas[i - 1].t1 = cortesT(11, 12, true) + 0.12; }
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [co, 3.7, 2.0, 0.082], [ma, 2.9, 0.4]]);
  const mNegro = new THREE.MeshPhysicalMaterial({ color: 0x010103, roughness: 0.12, clearcoat: 1 });

  const base = () => {
    pu.g.visible = co.g.visible = ma.g.visible = farol.g.visible = jiron.visible = reflejo.visible = casita.visible = agujero.visible = false; L.g.visible = false;
    L.reposo(); L.g.scale.setScalar(1); L.ojos.forEach(o => o.bola.position.x = 0);
    pu.g.quaternion.identity(); pu.cab.rotation.set(0, 0, 0); pu.torso.rotation.set(0, 0, 0); pu.torso.position.set(0, 0.78, 0); pu.torso.scale.set(1, 1, 1); pu.cara('neutra'); pu.reposo(); pu.patas.forEach(p => p.poner(0, 0, 0, 0));
    co.g.quaternion.identity(); co.reposo(); co.cuello.rotation.y = 0; co.cab.rotation.set(0, 0, 0); co.torso.rotation.set(0, 0, 0); co.cara();
    ma.g.quaternion.identity(); ma.cab.rotation.set(0, 0, 0); ma.torso.rotation.set(0, 0, 0); ma.torso.position.set(0, 1.75, 0); ma.torso.scale.set(1, 1, 1); ma.patas.forEach(p => p.poner(0, 0, 0, 0));
    farol.g.rotation.set(0, 0, 0);
    [...lejos, ...gotas, ...burbujas, ...astillas, ...surcos, ...huellas].forEach(q => q.visible = false);
    gotas.forEach(q => q.material = mAgua); tablones.forEach(m => m.visible = true);
  };

  return { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    base(); vg = tg; W = q; barca = null;
    mojar(i >= 6 && i <= 24 ? 1 : 0);
    const o = q.pose({ t, tg, k, d, at });
    const v = q.id === 'a12c' ? tg - tUlt : q.id === 'a0' ? tg : tg;
    if (pu.g.visible) { pu.torso.position.x += 0.02 * Math.sin(v * 1.9); pu.torso.rotation.z += 0.02 * Math.sin(v * 1.6 + 1); pu.cab.rotation.x += 0.02 * Math.sin(v * 1.7 + 0.5); pu.cab.rotation.y += 0.03 * Math.sin(v * 0.95 + 2); }
    if (co.g.visible) { co.cab.rotation.y += 0.08 * Math.sin(v * 1.7 + 0.7); co.cab.rotation.x += 0.04 * Math.sin(v * 2.3); }
    if (!['a0', 'a12c', 'a11c'].includes(q.id)) parpadear(tg);
    set.estado(v, { cam, ...o });
    o.post?.();
    const { post, ...meta } = o;
    return { ov: [], sub: 0.8, ...meta, id: q.id, foco: meta.foco ?? cam.position.distanceTo(foco), apert: meta.apert ?? 1.0, expo: meta.expo ?? 1.15, bloom: 0.1 };
  } };
}
