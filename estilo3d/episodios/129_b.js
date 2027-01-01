// 129 ¿QUIÉN LLEGÓ ANTES? · tomas 9a a 20 (armador 2). export default (ctx) => { tomas, mitades, escenas }
import { THREE, V, mesh, grupo, caja, esfera, tubo, azar, clamp, lerp, suave, mergeGeometries } from '../lib/base.js';
import { caraEn, hablar, rostro } from '../lib/caras.js';
import { pombero } from '../lib/pombero.js';
import { pulga } from '../lib/reparto.js';
import { mama, coco } from '../lib/familia.js';
import { cocinaDia, casaDia, pastoDia } from '../lib/props_abuela.js';
import { ant, parpadeo } from '../lib/episodio.js';
import { caminar, senalar, articular } from '../lib/movimiento.js';

export default function (ctx) {
  const { T, sc, cam, set, pu, co, ab, po, frasco, escoba, brazos: brazo, util } = ctx;
  const { C, luz, rim, W, sube, golpe, campana, poner, extra, azul, frascoBolsillo, enMundo } = util;
  const PI = Math.PI, std = o => new THREE.MeshStandardMaterial(o);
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
    const pie = po.pies[i].clone(true); pie.position.set(0, 0, 0); pie.rotation.set(0, 0.75 + s * 0.15, 0); pie.scale.setScalar(1.05); g.add(pie);
    const mata = mesh(vello, mVello, [0, -0.04, -0.01], g); mata.scale.set(1.15, 0.22, 1.15);
    const canilla = grupo(null, sc); extra(canilla);
    mesh(new THREE.CylinderGeometry(0.11, 0.085, 1, 20).translate(0, 0.5, 0), po.torso.children[0].material, null, canilla); mesh(vello, mVello, null, canilla);
    return (p, apoyo = 0) => {
      g.visible = canilla.visible = true; g.position.copy(p); pie.scale.set(1.05 * (1 + 0.14 * apoyo), 1.05 * (1 - 0.16 * apoyo), 1.05 * (1 + 0.1 * apoyo));
      const A = p.clone().add(V(0, 0.05, -0.02)), B = V(p.x - s * 0.1, 2.7, -2.0), d = B.sub(A);
      canilla.position.copy(A); canilla.scale.set(1, d.length(), 1); canilla.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    };
  };
  const pieI = pieSuelto(0), pieD = pieSuelto(1);

  // miel en los dedos del Pombero
  const mMiel = new THREE.MeshPhysicalMaterial({ color: 0xe8960c, emissive: 0x7a3c00, roughness: 0.08, clearcoat: 1 });
  const gotas = po.brazos[1].m.g, miel = [];
  po.brazos[1].m.dedos.slice(0, 4).forEach((d, i) => { const u = d.at(-1), q = extra(mesh(esfera(1, 14, 10), mMiel, [0, -0.015, u.userData.L * 0.9], u, { s: [0.058, 0.042, 0.07], cast: false })); const h = extra(mesh(esfera(1, 10, 8), mMiel, [0, -0.09, u.userData.L * 0.9], u, { s: [0.02, 0.12, 0.02], cast: false })); miel.push([q, h, i]); });
  const conMiel = (k, tg) => miel.forEach(([q, h, i]) => { q.visible = h.visible = k > 0.02; h.position.y = -0.1 - 0.12 * ((tg * 0.7 + i * 0.3) % 1); h.scale.y = 0.07 + 0.13 * ((tg * 0.7 + i * 0.3) % 1); });
  // palma arriba, abierta o cerrada (llamar después de todo lo demás del Pombero)
  const palma = (i, cierra = 0, arriba = 1) => { const m = po.brazos[i].m; m.g.rotateZ(PI * arriba); for (let j = 0; j < 5; j++) m.curvar(j, [lerp(0.08, 0.85, cierra), lerp(0.14, 1.1, cierra), lerp(0.1, 1.0, cierra)]); };
  const elPombero = (x, y, z, ry = 0, tg = 0) => { po.g.visible = true; po.g.position.set(x, y, z); po.g.rotation.set(0, ry, 0); po.cab.rotation.set(0, 0, 0); po.respirar(tg); };

  // abrazo: la abuela atrás, Pulga pegada a su costado, de frente a `ry`
  const abrazo = (x, z, ry, tg, tiembla = 0) => {
    const h = (dx, y, dz) => V(x + dx * Math.cos(ry) + dz * Math.sin(ry), y, z - dx * Math.sin(ry) + dz * Math.cos(ry));
    const s = tiembla * 0.012 * Math.sin(tg * 23);
    poner(ab, x, 0, z, ry); frascoBolsillo(1); const P = h(-0.55 + s, 0, 0.6); poner(pu, P.x, 0, P.z, ry + 0.35);
    brazo(ab, 0, h(-0.85, 1.65, 0.75), { curva: 0.9, codo: [-0.25, -0.1, 0.1] });
    brazo(ab, 1, h(-0.25, 1.35, 0.85), { curva: 0.9, codo: [0.1, -0.25, 0.15] });
    brazo(pu, 1, h(-0.1, 1.2, 0.45), { curva: 1.0 }); brazo(pu, 0, h(-0.65, 1.15, 0.95), { curva: 1.0 });
  };

  const pestana = std({ color: 0x1a0d08 });
  const cerrados = [pu, ab].flatMap(p => p.ojos.map(o => { const r = p === ab ? 0.19 : 0.22; return extra(mesh(tubo([V(-r * 0.8, r * 0.05, r * 0.82), V(0, -r * 0.2, r * 1.16), V(r * 0.8, r * 0.05, r * 0.82)], r * 0.09, 16, 6), pestana, null, o.g)); }));
  const negro_ = new THREE.MeshBasicMaterial({ color: 0x070a16, fog: false });
  const sombra = pombero(); sombra.g.traverse(o => { if (o.isMesh) o.material = negro_; }); sombra.ojos(0); sc.add(sombra.g); extra(sombra.g); sombra.sombrero?.scale.multiplyScalar(1.25);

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

  let parp = null;
  const quien = new THREE.Vector3();
  const brazoK = (pj, i, p, o = {}) => brazo(pj, i, p, o);
  // la cocina viva: Pulga sentada, mamá, Coco sentado al costado, los pies quietos bajo el mantel
  const cocinaViva = (tg, { mantel = 0.18, n1 = 0.85, n2 = 0.85, vasos = true, pies = true } = {}) => {
    for (const p of [pu2, ma2]) { p.cab.rotation.set(0, 0, 0); p.torso.rotation.set(0, 0, 0); }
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
  const vidaK = tg => { pu2.cab.rotation.x += 0.018 * Math.sin(tg * 1.9); ma2.cab.rotation.z += 0.025 * Math.sin(tg * 1.5); parp ??= parpadeo(T, tomas, [[pu2, 3.3, 0.5], [ma2, 3.7, 2.2], [co2, 2.9, 1.1, 0.082]]); parp(tg); };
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
  const abajo = tg => {
    const u = tg - t19(), k = clamp(u / (T.total - t19())), coc_ = W(19, 10), fin = T.total;
    const mueve = 0.45 + 0.4 * Math.sin(u * 1.7) ** 2;
    // el segundo vaso baja solo, a sorbos
    const n2 = 0.85 - 0.22 * suave(W(19, 6), W(19, 6) + 0.6, tg) - 0.18 * suave(coc_, coc_ + 0.6, tg) - 0.16 * suave(W(20, 2), W(20, 2) + 0.6, tg) - 0.14 * suave(fin - 3.4, fin - 2.8, tg) - 0.1 * suave(fin - 1.5, fin - 0.9, tg);
    cocinaViva(tg, { mantel: mueve, n1: 0.62, n2 });
    // en el último segundo los dedos se encogen apenas, pero los pies siguen ahí
    const enc = sube(fin - 1.1, tg, 0.5); coc.pies(1 - 0.06 * enc);
    caraEn(pu2, tg, [[0, 'preocupada'], [W(20, 0), 'miedo']], { mira: [0.4 * sube(W(19, 6), tg), -0.35] }); pu2.cab.rotation.y = 0.28 * sube(W(19, 6), tg, 0.6);
    brazoK(ma2, 0, V(-0.62 + 0.04 * Math.sin(u * 2), 1.5, -2.0), { curva: 0.8 }); brazoK(ma2, 1, V(0.08, 1.5 + 0.05 * Math.sin(u * 2.3), -2.0), { curva: 0.8 });
    caraEn(ma2, tg, [[0, 'sonrisa']], { mira: [-0.4, -0.2] }); ma2.cab.rotation.y = 0.1 * Math.sin(u * 1.4);
    vidaK(tg);
    C([0.1, 1.8, 3.25], [-0.15, 1.7, 2.9], [-0.9, 0.98, -1.15], [-0.82, 0.96, -1.15], k, MEDIA(41), MEDIA(40));
    return DIA(dist([-0.7, 1, -1.1]), { corte: 0.25, apert: 0.35, expo: 1.1 });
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
        poner(pu, -1.2, 0, -1.35, 0.6); caraEn(pu, t, [[0, 'preocupada']], { mira: [0.4, 0.15] }); pu.cab.rotation.y = 0.25;
        C([-0.15, 2.9, 7.3], [0.05, 2.75, 6.1], [0.1, 2.05, -1.2], [0.1, 2.1, -1.1], k, 42);
        return { ...ADENTRO, llama: 0.15, apert: 1.4, foco: dist([0.15, 2.7, -0.2]), luzCara: calida([-1, 3.4, 3]), borde: [NARANJA(), AZUL(-1.8, -3)] }; } },
    // agarra la escoba y la cruza delante de Pulga
    { id: '9b', en: [9, 3], foto: 0.7, pose: ({ t, tg, k }) => {
        const esc = W(9, 5), cierra = W(9, 8), pul = W(9, 12);
        const cruza = ant(esc - 0.05, cierra + 0.2, tg), adel = 0.18 * campana(cierra, cierra + 0.7, tg);
        poner(ab, 0.9 - adel, 0, -0.65, -0.8); frascoBolsillo(1); ab.cara('seria', [-0.2, -0.15]); ab.cab.rotation.y = 0.15; ab.torso.rotation.x = 0.12 * campana(cierra - 0.1, cierra + 0.6, tg);
        escoba.g.visible = true; escoba.enManos(ab, clamp(cruza, 0, 1.05));
        const atras = ant(pul - 0.12, pul + 0.3, tg);
        poner(pu, -1.2 - 0.35 * atras, 0.06 * campana(pul - 0.1, pul + 0.25, tg), 0.05 + 0.05 * atras, 0.8);
        caraEn(pu, t, [[0, 'preocupada'], [cierra - W(9, 3), 'sorpresa'], [pul - W(9, 3) + 0.25, 'puchero']], { mira: [0.3, 0.15] }); pu.torso.rotation.x = -0.14 * atras; pu.cab.rotation.y = -0.1;
        brazo(pu, 0, V(-1.7 - 0.35 * atras, 0.65 + 0.6 * atras, 0.05), { curva: 0.4 }); brazo(pu, 1, V(-0.9 - 0.4 * atras, 0.65 + 0.65 * atras, 0.25), { curva: 0.4 });
        C([-0.5, 3.2, 7.4], [-0.15, 2.95, 6.5], [-0.3, 1.85, -0.35], [-0.3, 1.8, -0.3], k, 40);
        return { ...ADENTRO, apert: 1.2, foco: dist([0, 2.1, -0.2]), luzCara: calida([-1.4, 3.2, 3]), borde: [NARANJA(2.6, -2), AZUL(-2.4, -2.4)] }; } },
    // Pulga niega despacio y abre la puerta del todo: viento, hojas, luna
    { id: '10a', en: [10, 0], foto: 0.75, pose: ({ t, tg, k }) => {
        const deja = W(10, 3), abierta = W(10, 6), emp = ant(deja - 0.1, abierta + 0.45, tg);
        const niega = sube(W(10, 1) - 0.1, tg, 0.25) * (1 - sube(deja - 0.2, tg, 0.2));
        const puerta = lerp(0.42, 1, emp), ang = puerta * 1.9;
        const canto = V(-1.6 + 1.75 * Math.cos(ang), 1.55, -3.5 + 1.75 * Math.sin(ang));
        poner(pu, -0.25, 0, -2.2, lerp(0.15, -1.45, sube(deja - 0.3, tg, 0.3)) + 1.55 * sube(abierta - 0.25, tg, 0.35));
        caraEn(pu, t, [[0, 'preocupada'], [deja - W(10, 0), 'concentrada'], [abierta - W(10, 0) + 0.2, 'neutra']], { mira: [0, 0] });
        pu.cab.rotation.y = 0.62 * Math.sin((tg - W(10, 0)) * 7.5) * niega;
        const toca = sube(deja - 0.25, tg, 0.2) * (1 - sube(deja + 0.35, tg, 0.3));
        brazo(pu, 0, V(-0.62, 0.85, -2.1).lerp(canto, toca), { curva: lerp(0.45, 0.2, toca) }); brazo(pu, 1, V(0.15, 0.85, -2.1), { curva: 0.45 });
        C([0.55, 2.7, 4.6], [0.05, 2.4, 3.3], [-0.55, 1.95, -2.9], [-0.6, 1.9, -2.9], k, 46);
        return { ...ADENTRO, puerta, viento: 1 + emp, llama: 0.35 * emp, apert: 1.0, foco: dist([-0.3, 2, -2.2]), luzCara: calida([1.2, 3.4, 1.4], 5), borde: [AZUL(-1.6, -4.4, 14), NARANJA(2.4, -1.5)] }; } },
    // señala el delantal; el frasquito brilla; la abuela baja la vista
    { id: '10b', en: [10, 7], foto: 0.8, pose: ({ t, tg, k }) => {
        const sen = W(10, 9), del = W(10, 11);
        poner(ab, 0.45, 0, -0.5, -0.3); frascoBolsillo(1 + 1.6 * sube(sen, tg, 0.4) + 0.5 * Math.sin(tg * 11) * sube(del - 0.2, tg));
        const baja = sube(sen + 0.1, tg, 0.3); ab.cara(baja > 0.5 ? 'asustada' : 'seria', [-0.25 * baja, -0.45 * baja]); ab.cab.rotation.x = 0.34 * baja; ab.cab.rotation.y = -0.2;
        brazo(ab, 0, V(-0.15, 1.35, 0.1), { curva: 0.6 }); brazo(ab, 1, V(1.15, 1.35, -0.2), { curva: 0.6 });
        poner(pu, -1.0, 0, 0.25, 1.05); caraEn(pu, t, [[0, 'concentrada']], { mira: [0.25, -0.15] }); pu.cab.rotation.y = -0.15;
        senalar(pu, tg, [0.4, 1.05, -0.1], sen - 0.4, { brazo: 1, mira: false });
        C([-0.5, 2.5, 5.4], [0.0, 2.15, 4.5], [-0.05, 1.7, -0.2], [0.1, 1.55, -0.2], k, 38);
        return { ...ADENTRO, puerta: 1, viento: 2, apert: 1.4, foco: dist([0.4, 1.4, 0]), luzCara: calida([-0.8, 2.8, 2.6], 5), borde: [NARANJA(2.6, -1.8), AZUL(-2.6, -2.6)] }; } },
    // SUSTO: la colcha se levanta sola, asoma el ala del sombrero, la llama se acuesta
    { id: '11a', en: [10, 11, 1], foto: 0.88, pose: ({ tg, k }) => {
        const y0 = W(11, 0) - 0.15, salta = suave(y0, y0 + 0.28, tg), baja = suave(y0 + 0.28, y0 + 0.9, tg);
        const lev = 0.52 * salta + 0.14 * baja;
        const sale = ant(y0 - 0.02, y0 + 0.4, tg);
        if (tg > y0) { elPombero(2.05, -1.9 + 1.25 * clamp(sale, 0, 1.08), -2.5, -0.35, tg); po.comprimir(0.6 * (1 - clamp(sale))); po.sentar(0); po.ojos(0); po.cab.rotation.x = 0.32; po.borde(2); }
        const tira = golpe(y0 + 0.08, tg);
        C([0.0, 2.9, 4.8], [0.7, 2.7, 3.2], [1.5, 1.7, -2.3], [1.85, 1.7, -2.4], avanceSusto(k, salta), 38, 35);
        cam.position.y += 0.07 * tira;
        return { ...ADENTRO, puerta: 1, bulto: tg > y0 ? 1 - salta : 1, respira: (1 + 2.5 * campana(y0 - 1.0, y0 - 0.45, tg)) * (1 - suave(y0 - 0.45, y0 - 0.3, tg)), levantar: lev, llama: salta, viento: 1 + salta, apert: 1.0, expo: 1.08 + 0.12 * campana(y0, y0 + 0.5, tg), foco: dist([2, 1.7, -2.4]), luzCara: calida([0, 3.2, 1], 4 + 4 * salta), borde: [AZUL(-0.6, -3.2, 14), NARANJA(3.2, -0.6, 12)] }; } },
    // a ras de piso: bajan dos pies peludos, uno y otro
    { id: '11b', en: [11, 1], foto: 0.8, pose: ({ tg, k }) => {
        const dos = W(11, 1), pel = W(11, 3);
        const baja = (t0) => { const u = suave(t0 - 0.06, t0 + 0.34, tg); return { y: lerp(1.25, 0.26, u * u), apoyo: campana(t0 + 0.3, t0 + 0.62, tg) }; };
        const a = baja(dos), b = baja(pel - 0.08), mec = 0.06 * Math.sin(tg * 5.5);
        pieI(V(1.45, a.y + (tg < dos ? mec : 0), -1.05), a.apoyo); pieD(V(2.25, b.y + (tg < pel - 0.1 ? 0.09 - mec : 0), -1.0), b.apoyo);
        C([0.35, 0.75, 3.3], [1.0, 0.55, 2.3], [1.8, 0.68, -1.2], [1.85, 0.55, -1.15], k, 42);
        cam.position.y += 0.035 * (golpe(dos + 0.34, tg) + golpe(pel + 0.26, tg));
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 0.9, llama: 0.8, apert: 1.1, expo: 1.15, foco: dist([1.85, 0.3, -1.0]), luzCara: luz([0.2, 1.3, 1.2], [1.8, 0.2, -1.0], 8, 0xffb070), borde: [AZUL(0.1, -0.4, 9), NARANJA(3.6, -0.8, 8)] }; } },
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
        poner(co, -0.25, 0, 1.55, 2.5); co.cara('alerta'); co.cab.rotation.x = -0.2 * sube(est, tg); co.g.position.z += 0.2 * campana(est, est + 0.7, tg); co.menear(tg, 0.1);
        C([0.1, 3.5, 9.4], [0.25, 2.9, 7.7], [0.05, 1.85, -0.5], [0.15, 1.85, -0.3], k, 44);
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 1, llama: 0.25, viento: 1.8, apert: 0.9, foco: dist([0, 2, -0.2]), luzCara: calida([-1.8, 3.6, 3.4], 7), borde: [AZUL(0.6, -3.4, 14), NARANJA(3.2, -1, 10)] }; } },
    // detalle: la mano temblando de la abuela con el frasco y la palma peluda
    { id: '13a', en: [13, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const tiem = W(13, 2), casi = W(13, 3), frq = W(13, 7);
        const tmb = (0.5 + 0.5 * sube(tiem, tg)) * 0.03, j = V(tmb * Math.sin(tg * 27), tmb * Math.sin(tg * 33 + 1), 0);
        const av = suave(casi - 0.15, frq + 0.2, tg);
        const F = V(-0.52 + 0.22 * suave(W(13, 0), tiem, tg) + 0.14 * av, 1.62, 0.05).add(j);
        poner(ab, -1.55, 0, -0.5, 1.05); ab.cara('asustada', [0.2, -0.3]);
        frasco.g.visible = true; frasco.g.position.copy(F).add(V(0.08, -0.16, 0.04)); frasco.g.scale.setScalar(0.72); frasco.g.rotation.z = 0.06 * Math.sin(tg * 21); frasco.brillo(1.5);
        brazo(ab, 0, F.clone().add(V(-0.16, -0.02, 0.08)), { curva: 1.15, codo: [-0.1, -0.35, 0.1], dir: [1, 0.05, -0.15] }); ab.brazos[0].mano.g.scale.setScalar(1.15);
        elPombero(1.9, 0, -0.5, -1.2, tg); po.ojos(1.2); po.sonreir(0.5); po.borde(2);
        po.brazo(1, [0.82 - 0.18 * av, 1.52 + 0.02 * Math.sin(tg * 2), 0.18], 0.8); palma(1, 0.05);
        C([0.45, 2.3, 4.5], [0.25, 1.95, 3.45], [0.12, 1.65, 0.05], [0.18, 1.62, 0.1], k, 34);
        return { ...ADENTRO, puerta: 1, bulto: 0, levantar: 1, llama: 0.3, apert: 2.2, expo: 1.02, foco: dist([0, 1.6, 0.1]), luzCara: luz([-1, 3, 2], [0, 1.6, 0], 3.5, 0xffc488), borde: [NARANJA(-2, -1.4, 8), AZUL(2.2, -1.8, 8)] }; } },
    // Pulga se mete en el medio y agarra el frasco; la palma se cierra vacía
    { id: '13b', en: [13, 8], foto: 0.65, pose: ({ t, tg, k }) => {
        const salta = W(13, 9), no = W(13, 13), queda = W(13, 16);
        const en = ant(salta - 0.28, salta + 0.22, tg), agarra = sube(salta + 0.05, tg, 0.22), tira = ant(W(13, 11), W(13, 11) + 0.4, tg);
        poner(pu, -0.55 + 0.45 * clamp(en, 0, 1.08), 0.28 * campana(salta - 0.26, salta + 0.2, tg), 0.05 + 0.15 * en, 0.5 - 0.65 * suave(W(13, 12), no + 0.2, tg));
        caraEn(pu, t, [[0, 'miedo'], [salta - W(13, 8) + 0.1, 'esfuerzo']], { mira: [0.15, 0.05] }); hablar(pu, tg, T, 13, 10, 16, { fuerza: 1.2 });
        const F = V(0.18, 1.62, 0.55).lerp(V(-0.28, 1.35, 0.82), tira);
        frasco.g.visible = true; frasco.g.scale.setScalar(0.66); frasco.g.position.copy(V(0.3, 1.5, 0.3).lerp(F.clone().add(V(0, -0.2, 0)), agarra)); frasco.brillo(1.6);
        const fp = frasco.g.position.clone().add(V(0, 0.2, 0));
        brazo(pu, 0, fp.clone().add(V(-0.24, -0.14, -0.16)), { curva: lerp(0.3, 1.1, agarra) }); brazo(pu, 1, fp.clone().add(V(0.24, -0.14, -0.16)), { curva: lerp(0.3, 1.1, agarra) });
        const a = sube(salta - 0.1, tg, 0.4);
        poner(ab, -1.5 - 0.2 * a, 0, -0.75, 0.8); ab.cara('asustada', [0.2, -0.2]); brazo(ab, 0, V(-1.35, 1.65, 0.1), { curva: 0.3 });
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
        const vu = W(14, 10), fin = W(15, 0), g = ant(W(14, 7) - 0.1, vu + 0.25, tg), cierra = sube(vu, tg, 0.3);
        poner(ab, 0.05, 0, 2.0, lerp(PI - 0.4, -0.1, g)); frascoBolsillo(0); frasco.g.visible = false;
        poner(pu, -2.15, 0, 2.25, lerp(PI + 0.4, 0.2, g));
        ab.cara(cierra > 0.6 ? 'neutra' : 'asustada', [0, -0.1]); caraEn(pu, t, [[0, 'miedo'], [vu - W(14, 7) + 0.1, 'neutra']]); ab.ojos.forEach(o => o.abrir(1 - cierra)); pu.ojos.forEach(o => o.abrir(1 - cierra)); cerrados.forEach(c => c.visible = cierra > 0.8);
        
        const sale = suave(W(14, 9) - 0.2, fin + 0.1, tg);
        sombra.g.visible = tg > W(14, 9) - 0.25; sombra.g.position.set(-1.2 + 0.2 * sale, 0.15 - 1.3 * (1 - sale), -0.2 + 0.9 * sale); sombra.g.rotation.set(0, 0.1, 0); sombra.caminar(1.6 * sale); sombra.g.scale.setScalar(0.8 + 0.32 * sale); sombra.respirar(tg); sombra.ojos(0);
        C([0.2, 1.8, 10.8], [-0.2, 1.65, 9.7], [-1.15, 2.2, 1.4], [-1.15, 2.35, 1.4], k, 40);
        return { lugar: 'frente', puerta: 1, cadena: 0, apert: 2.8, expo: 1.08, foco: dist([-1.1, 2.4, 2.4]), luzCara: luz([0.6, 3.2, 5], [-1.1, 2, 2], 6, 0xcfe0ff), borde: [rim([-3.4, 3.4, 0.6], 10, 0xffa040), rim([1.4, 3, 0.4], 10, 0x8ab4ff)] }; } },
    // él pasa entre las dos y la cámara, de perfil; Coco lo sigue; levanta el frasco
    { id: '15a', en: [15, 0], foto: 0.72, pose: ({ tg, k }) => {
        const pasa = W(15, 1), agarra = W(15, 4), miel_ = W(15, 6), P = set.anclas.PASTO;
        const u = suave(W(15, 0) - 0.35, agarra + 0.05, tg), x = lerp(-3.0, 0.95, u), z = lerp(1.9, 1.25, u);
        const alza = suave(agarra + 0.15, miel_ + 0.3, tg), dob = suave(agarra - 0.35, agarra, tg) * (1 - alza);
        poner(ab, -2.15, 0, -0.1, 0.35); poner(pu, -1.15, 0, 0.0, 0.3); ab.cara('neutra'); ab.ojos.forEach(o => o.abrir(0)); caraEn(pu, tg, [[0, 'preocupada']]); pu.ojos.forEach(o => o.abrir(0));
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
        elPombero(X, 0, Z, lerp(-0.22, -2.9, suave(0, 0.35, va)), tg); if (va > 0) po.caminar(4.2 * va);
        po.ojos(tg < tuya + 0.15 ? 1 + 0.7 * sube(tu, tg, 0.2) : 1.7 * (1 - sube(tuya + 0.15, tg, 0.3))); po.sonreir(0.25 + 0.3 * sube(tu - 0.5, tg)); po.borde(2.4);
        // boca: se abre con cada palabra de la frase
        let ab_ = 0; for (let j = 9; j <= 12; j++) { const a = W(15, j), b = W(15, j, 1); if (tg > a && tg < b) ab_ = Math.max(ab_, Math.abs(Math.sin((tg - a) / (b - a) * PI * (b - a > 0.7 ? 2 : 1))) * 0.75); }
        po.mandibula(ab_); po.mirar(-0.12 * (1 - va), 0.03); po.cab.rotation.z = 0.14 * sube(casa_, tg, 0.5) * (1 - va);
        const lame = 1 - va;
        if (lame > 0.05) po.brazo(1, [X + 0.25, 1.6 + 0.2 * sube(W(15, 8), tg) + 0.04 * Math.sin(tg * 2.3), Z + 1.35], 0.86 * lame);
        palma(1, 0.25 + 0.2 * Math.sin(tg * 2.6), lame * 0.65); conMiel(1, tg);
        const s = suave(tuya + 0.2, fin - 0.3, tg);
        C([3.9, 2.9, 9.8], [4.35, 2.7, 8.6], [5.05, 2.05, 3.4], [5.0, 2.1, 3.4], k, 37);
        cam.position.lerp(V(4.5, 2.7, 9.2), s); cam.lookAt(V(5.0, 2.3, 3.4).lerp(V(5.0, 1.7, 1.8), s));
        return { lugar: 'frente', puerta: 1, cadena: 0, matas: 1 - suave(fin - 0.75, fin - 0.15, tg), apert: 1.3, expo: 1.12, foco: dist([X, 2.2, Z + 0.4]), luzCara: luz([3.4, 2.4, 6], [X, 2.2, Z], 4.5 * (1 - 0.6 * s), 0xffc070), borde: [rim([2.4, 3.6, 2], 13, 0x8ab4ff), rim([7.4, 3, 2.4], 11, 0xffa040)] }; } },
    // la casa al amanecer
    { id: '16a', en: [16, 0], foto: 0.7, pose: ({ tg, k }) => {
        C([0.7, 3.6, 16.5], [0.15, 3.2, 12.2], [0.2, 4.3, -6], [-0.4, 4.0, -6], k, 46);
        return { escena: 'casa', humo: 0.35 + 0.65 * sube(W(16, 3) - 0.1, tg, 0.9), apert: 0.5, expo: 1.05, foco: dist([0, 2.5, -6]), borde: [rim([-6, 5, -4], 10, 0xffd080)] }; } },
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
        caraEn(pu2, tg, [[0, 'aliviada']], {}); if (tg > des - 0.2) caraEn(pu2, tg, [[0, 'aliviada'], [des - 0.2, 'sonrisa']], { mira: [0.1, -0.3] });
        pu2.cab.rotation.z = 0.1 * Math.sin(tg * 3.2);
        vidaK(tg);
        C([0.75, 2.85, 7.2], [0.1, 2.5, 5.9], [-0.95, 1.6, -1.6], [-1.0, 1.55, -1.55], k, 40);
        return DIA(dist([-1, 1.7, -1.9])); } },
    // mamá apoya un vaso, y otro, frente a la silla vacía
    { id: '17a', en: [17, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const pone = W(17, 0), dos = W(17, 1), vasos = W(17, 2);
        cocinaViva(tg, { vasos: true, mantel: 0.14 });
        coc.pan.g.position.set(-1.12, 1.366, -1.5);
        const s1 = suave(pone - 0.15, dos - 0.05, tg), s2 = suave(dos + 0.15, vasos + 0.35, tg);
        const alto = V(-0.55, 2.3, -1.75);
        const v1 = V(-1.1, 2.05, -1.6).lerp(coc.VASO1, s1), v2 = alto.clone().lerp(coc.VASO2, s2); v2.y += 0.16 * Math.sin(PI * s2);
        coc.vasos[0].g.position.copy(v1); coc.vasos[1].g.position.copy(v2); coc.vasos[1].g.visible = tg > dos - 0.05;
        const va = s1 < 1 && tg < dos + 0.1 ? v1 : v2, m = va.clone().add(V(0.16, 0.22, -0.02));
        brazoK(ma2, 0, m.lerp(V(-0.45, 1.75, -1.95), sube(vasos + 0.35, tg, 0.4)), { curva: 1.05, codo: [-0.2, -0.1, 0.15] }); brazoK(ma2, 1, V(0.25, 1.4, -2.1), { curva: 0.5 });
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
        caraEn(ma2, tg, [[0, 'sonrisa']], { mira: [-0.4, -0.2] });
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
  function avanceSusto(k, salta) { return clamp(0.35 * k + 0.5 * salta + 0.15 * k * k); }

  const escenas = {
    recuerdo: { scene: scR },
    casa: { scene: scC, estado: (tg, o) => casa.estado(tg, o) },
    cocina: { scene: scK, estado: (tg, o) => coc.estado(tg, o) },
    claro: { scene: scP, estado: (tg, o) => claro.estado(tg, o.k, o) },
  };
  return { tomas, mitades, escenas };
}
