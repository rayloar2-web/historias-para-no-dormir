// 122 EL REGALO DE MÁS. La foto es el juego: 5 → 4 → 3 → 2 → 1 → 0
import { THREE, V, mesh, grupo, caja, esfera, torno, tubo, clamp, lerp, suave, azar } from '../lib/base.js';
import { living } from '../lib/set_living.js';
import { pasillo } from '../lib/set_pasillo.js';
import { pulga } from '../lib/reparto.js';
import { mama, papa, tomi, coco } from '../lib/familia.js';
import { cajaViva, correa, etiqueta, fotoFamilia, diente } from '../lib/caja_viva.js';
import { madera, pintura, papel, metal, arcilla, fieltro, tela } from '../lib/materiales.js';
import { foco, punto, direccional } from '../lib/luces.js';
import { brazo } from '../lib/reparto.js';
import * as P from '../lib/props.js';
import { mesita } from '../lib/props_ep.js';
import { ant, mundo, cortes, camara, avance, parpadeo } from '../lib/episodio.js';
import { rostro, caraEn, hablar } from '../lib/caras.js';

export default async function (T) {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 80);
  const set = living(sc); set.perchero.visible = false;
  const pu = pulga(), ma = mama(), pa = papa(), to = tomi(), dog = coco();
  const box = cajaViva(), cor = correa(), tag = etiqueta('COCO'), foto = fotoFamilia(5);
  foto.g.position.set(0, 4.8, -4.45); foto.g.scale.setScalar(1.32);
  // piernas de Pulga con bisagra en la cadera (para sentarse y correr)
  const piernas = grupo([0, 0.82, 0]);
  { const hijos = pu.g.children.filter(c => c !== pu.torso); hijos.forEach(c => { c.position.y -= 0.82; piernas.add(c); }); pu.g.add(piernas); }
  sc.add(pu.g, ma.g, pa.g, to.g, dog.g, box.g, cor.g, tag.g, foto.g);

  // papeles rotos y regalos abiertos (a1a)
  const fiesta = grupo(null, sc);
  { const cols = ['#c8303a', '#2f8a5a', '#e0b030', '#3a62b0', '#e8e0cc'];
    for (let i = 0; i < 26; i++) { const x = Math.sin(i * 2.4) * (0.6 + (i % 7) * 0.45), z = 1.1 + Math.cos(i * 1.7) * 1.5;
      const geo = new THREE.IcosahedronGeometry(0.12 + (i % 4) * 0.035, 0); geo.scale(1.4, 0.35, 1); mesh(geo, pintura(cols[i % 5], { rep: 1 }), [x, 0.07, z], fiesta, { r: [i, i * 2, i * 0.3] }); }
    for (const [x, z, c, ry] of [[-1.6, 1.9, '#2f8a5a', 0.5], [1.7, 1.7, '#3a62b0', -0.4]]) { const g = grupo([x, 0, z], fiesta, [0, ry, 0]), m = pintura(c, { rep: 1 });
      mesh(caja(0.7, 0.08, 0.6, 0.02), m, [0, 0.05, 0], g); for (const s of [-1, 1]) { mesh(caja(0.07, 0.4, 0.6, 0.02), m, [s * 0.34, 0.22, 0], g); mesh(caja(0.7, 0.4, 0.07, 0.02), m, [0, 0.22, s * 0.28], g); } } }

  // mesa con dos platos (a9) y taza humeante (a7b)
  const mes = grupo(null, sc); mesita(mes, [0, 0, 0]);
  const platos = grupo(null, mes);
  for (const x of [-0.5, 0.5]) { mesh(torno([[0.01, 0], [0.26, 0], [0.38, 0.06], [0.36, 0.08], [0.25, 0.035], [0.01, 0.03]], 40), pintura('#e8e4d8', { rep: 1, desgaste: 5 }), [x, 1.14, 0.1], platos); mesh(esfera(0.13, 16, 12), arcilla('#b06a30'), [x, 1.2, 0.1], platos, { s: [1.2, 0.55, 1] }); }
  const tazaG = grupo(null, mes), vapor = [];
  { const loza = pintura('#d8d0c0', { rep: 1, desgaste: 5 }); mesh(torno([[0.01, 0], [0.14, 0], [0.17, 0.05], [0.18, 0.36], [0.16, 0.37], [0.14, 0.33]], 40), loza, [0, 1.13, 0], tazaG); mesh(new THREE.TorusGeometry(0.1, 0.03, 10, 24), loza, [0.2, 1.32, 0], tazaG);
    const mv = new THREE.MeshBasicMaterial({ color: 0xdde4ee, transparent: true, opacity: 0.13, depthWrite: false });
    for (let i = 0; i < 9; i++) vapor.push(mesh(esfera(0.07, 10, 8), mv, [0, 1.6, 0], tazaG, { cast: false })); }
  // brazo de la mamá real (manga mostaza) que sale de la caja y se agarra del borde (a11a)
  const agarre = brazo(box.g, [-0.5, 1.45, -0.1], { r: 0.17, mat: fieltro('#c99521'), piel: arcilla('#edbb9c'), puno: fieltro('#a87a18'), tam: 0.95 });
  // luces de árbol que pasan sobre la caja (a1b)
  const paso = [0xff4030, 0x40e070].map(c => punto(sc, c, 0, [0, -9, 0], 5));

  // ---------- pasillo (a6a) ----------
  const scP = new THREE.Scene(), pas = pasillo(scP);
  // ---------- cuarto vacío (a6b) ----------
  const scV = new THREE.Scene(); scV.background = new THREE.Color(0x060a14);
  { mesh(caja(16, 0.2, 16, 0.01, 0.28), madera('#4b2f1e', { tablas: 7 }), [0, -0.1, 0], scV);
    mesh(caja(16, 12, 0.2, 0.01, 0.6), papel('#3c4c5e', '#a8935f', { rep: 1 }), [0, 6, -4.7], scV);
    const marca = new THREE.MeshStandardMaterial({ color: 0x93683f, roughness: 0.9, transparent: true, opacity: 0.6, depthWrite: false });
    mesh(new THREE.PlaneGeometry(3.0, 4.0), marca, [-0.35, 0.02, -0.4], scV, { r: [-Math.PI / 2, 0, 0], cast: false });
    for (const x of [-1.75, 1.05]) for (const z of [-2.3, 1.5]) mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshStandardMaterial({ color: 0x1c0f08 }), [x, 0.03, z], scV, { r: [-Math.PI / 2, 0, 0], cast: false });
    P.puerta(scV, [2.0, 0, -4.5], 0, '#4f6e66', 1.7);
    mesh(new THREE.PlaneGeometry(1.95, 5.1), new THREE.MeshBasicMaterial({ color: 0xc08850 }), [2.0, 2.55, -4.58], scV, { cast: false });
    const md = grupo([-0.2, 0.14, -0.55], scV); P.media(md, [0, 0, 0], '#d8423a', 0); md.rotation.set(-Math.PI / 2, 0, 0.7); md.scale.setScalar(1.05);
    scV.add(new THREE.HemisphereLight(0x6a86c8, 0x20140c, 1.0));
    direccional(scV, 0x80a8ff, 1.6, [-4, 8, 3], [0, 0, -1]);
    foco(scV, 0xbcd0ff, 45, [-2, 7, 2], [-0.3, 0, 0], { ang: 0.6, pen: 1, dist: 18, sombra: 1024 });
    punto(scV, 0xffb060, 9, [2.0, 3.4, -3.6], 6); punto(scV, 0xffc890, 10, [1.4, 3.0, -2.6], 4); punto(scV, 0xffe0c8, 5, [1.35, 1.9, -2.5], 4); }
  const puV = pulga(); scV.add(puV.g);
  // ---------- ropero (a8a) ----------
  const scR = new THREE.Scene(); scR.background = new THREE.Color(0x07070e);
  const puR = pulga(), boxR = cajaViva(), hojas = [], llave = grupo(null, scR);
  { mesh(caja(16, 0.2, 16, 0.01, 0.28), madera('#4b2f1e', { tablas: 7 }), [0, -0.1, 0], scR);
    mesh(caja(16, 12, 0.2, 0.01, 0.6), papel('#44384e', '#a8935f', { rep: 1 }), [0, 6, -3.2], scR);
    const m = madera('#7a4a28', { rep: 1 }), m2 = madera('#5c3418', { rep: 1 });
    mesh(caja(2.7, 4.6, 0.15, 0.03), madera('#1c100a'), [0, 2.3, -2.6], scR);
    for (const s of [-1, 1]) mesh(caja(0.2, 4.6, 2.0, 0.05), m, [s * 1.3, 2.3, -1.65], scR);
    mesh(caja(3.0, 0.3, 2.2, 0.08), m, [0, 4.7, -1.65], scR);
    for (const s of [-1, 1]) { const h = grupo([s * 1.3, 0, -0.62], scR); mesh(caja(1.28, 4.4, 0.1, 0.03), m, [-s * 0.64, 2.35, 0], h); mesh(caja(0.94, 3.8, 0.06, 0.03), m2, [-s * 0.64, 2.35, 0.07], h); mesh(esfera(0.08, 16, 12), metal(), [-s * 1.12, 2.3, 0.14], h); hojas.push({ h, s }); }
    const oro = new THREE.MeshStandardMaterial({ color: 0xe8b840, metalness: 0.7, roughness: 0.3, emissive: 0x4a3404 });
    mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 28), oro, [0, 0, 0.3], llave); mesh(tubo([V(0, 0, -0.05), V(0, 0, 0.18)], 0.045, 6, 10), oro, null, llave); mesh(caja(0.05, 0.14, 0.07, 0.01), oro, [0, -0.09, 0.02], llave);
    llave.position.set(0.14, 1.85, -0.45);
    scR.add(new THREE.HemisphereLight(0x8a90c8, 0x2a1808, 0.9));
    foco(scR, 0xffc890, 60, [-2.5, 6, 4.5], [0, 1.5, -1], { ang: 0.75, pen: 1, dist: 20, sombra: 1024 });
    punto(scR, 0x8ab4ff, 8, [3, 3, 0.5], 8); punto(scR, 0xffd0a0, 14, [-1.6, 2.8, 1.8], 9); punto(scR, 0xffe0c8, 6, [-0.5, 1.7, 1.4], 4); }
  scR.add(puR.g, boxR.g);

  // ---------- adentro de la caja (a11b): la mamá real, sin moño ----------
  const scC = new THREE.Scene(); scC.background = new THREE.Color(0x030102);
  const mr = mama(); scC.add(mr.g); mr.sinTaza();
  { const R = azar(7), papelD = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.85, emissive: 0x302b20, side: THREE.DoubleSide });
    const rojo = new THREE.MeshStandardMaterial({ color: 0x9c1018, roughness: 0.7, side: THREE.DoubleSide });
    const pieza = (x, y, z, w, h, giro) => { const d = grupo([x, y, z], scC, [0, 0, giro]); mesh(diente(w, h, R), papelD, null, d, { cast: false }); mesh(diente(w * 1.15, h * 0.2, R), rojo, [0, 0, -0.02], d, { cast: false }); };
    // arriba: enmarcan (cortos al medio, largos a los costados); abajo: por delante del pecho
    for (let i = 0; i < 7; i++) { const x = -0.9 + i * 0.3; pieza(x, 4.42, 0.3, 0.27, 0.2 + 0.55 * Math.pow(Math.abs(x) / 0.9, 2) + R() * 0.1, Math.PI); }
    for (let i = 0; i < 6; i++) pieza(-0.73 + i * 0.29, 2.0, 1.05, 0.3, (i % 2 ? 0.34 : 0.48) + R() * 0.08, 0);
    mesh(caja(4, 1.6, 0.06, 0.01), new THREE.MeshStandardMaterial({ color: 0x4a070c, roughness: 0.8 }), [0, 1.22, 1.04], scC, { cast: false });
    scC.add(new THREE.HemisphereLight(0x8090c0, 0x201010, 0.9));
    foco(scC, 0xe4e8ff, 55, [-1.0, 4.8, 5.0], [0, 3.0, 0], { ang: 0.55, pen: 1, dist: 18, sombra: 1024 });
    punto(scC, 0xfff0e0, 4, [0.3, 3.0, 2.6], 6); punto(scC, 0xff7060, 2, [3.0, 3.4, -0.6], 6); punto(scC, 0x80a0ff, 8, [-2.0, 4.0, -0.5], 6); }

  const BX = V(-1.2, 0, 0.9);
  const local = (torso, p) => torso.worldToLocal(p.clone()).toArray();
  const agarra = (pj, pI, pD, o = {}) => { pj.g.updateMatrixWorld(true); [pI, pD].forEach((p, i) => pj.brazos[i].poner(local(pj.torso, p), { curva: 0.4, codo: [(i ? 1 : -1) * 0.14, -0.14, -0.05], ...o })); };
  const caj = (x, y, z, ab, ry = 0, s = 1) => { box.g.position.set(x, y, z); box.g.rotation.y = ry; box.g.scale.setScalar(s); box.abrir(ab); box.g.updateMatrixWorld(true); };
  const et = (x, y, z, s = 1, bal = 0) => { tag.g.visible = true; tag.g.position.set(x, y, z); tag.g.scale.setScalar(s); tag.balanceo(bal); };
  const enCaja = (x, y, z) => box.g.localToWorld(V(x, y, z));
  const pararPulga = (p) => { p.g.position.set(0, 0, 0); p.g.rotation.set(0, 0, 0); p.torso.rotation.set(0, 0, 0); p.torso.position.set(0, 0.78, 0); p.cab.rotation.set(0, 0, 0); p.cara('neutra'); p.reposo(); };

  // Coco orientado por el centro del cuerpo (para meterlo de cabeza en la boca)
  const perro = (c, giro, cabeceo, s = 0.9) => { dog.g.visible = true; dog.g.rotation.set(cabeceo, giro, 0, 'YXZ'); dog.g.scale.setScalar(s); dog.g.position.copy(c).sub(V(0, 0.85, -0.05).multiplyScalar(s).applyEuler(dog.g.rotation)); dog.g.updateMatrixWorld(true); };
  const enEje = (c, ry, u, y) => V(c.x + Math.sin(ry) * u, y, c.z + Math.cos(ry) * u);
  const AP = V(-1.35, 0, 0.9), APR = 1.05;                  // caja de la apertura, boca de tres cuartos

  let apagados = 0;
  const base = (t) => {
    pu.brazos.forEach(b => b.mano.g.scale.setScalar(0.62)); pararPulga(pu); pararPulga(puV); pararPulga(puR); piernas.rotation.x = 0;
    for (const p of [pu, ma, pa, to, dog]) p.g.visible = false;
    dog.delanteras.visible = true;
    for (const p of [ma, pa, to, dog]) { p.g.position.set(0, 0, 0); p.g.rotation.set(0, 0, 0); p.g.scale.setScalar(1); p.reposo(); p.cara('neutra'); if (p.cab) p.cab.rotation.set(0, 0, 0); p.respirar(t); }
    ma.mono.visible = false; ma.torso.rotation.set(0, 0, 0);
    box.g.visible = true; box.crecer(0); box.nudo.visible = true; box.subirOjos(0); box.ojos(0); box.dientes(1); box.respirar(t); caj(0, -20, 0, 0);
    cor.g.visible = false; cor.cortar(0); tag.g.visible = false; tag.nombre('COCO'); tag.balanceo(0);
    foto.g.visible = true; foto.estado(5, 0);
    fiesta.visible = mes.visible = false; agarre.ver(false); box.g.rotation.z = 0; box.paso(null); lazo.rotation.set(0, 0, 0); platos.visible = tazaG.visible = false;
    paso.forEach(l => l.intensity = 0); apagados = 0;
  };

  // dos puños cerrados que agarran el aro de la correa (el aro mira hacia donde mira Pulga)
  const lazo = cor.g.children.find(c => c.geometry.type === 'TorusGeometry');
  const punos = (centro, caja_, opciones) => {
    const PUNO = 0.9, ry = pu.g.rotation.y, der = V(Math.cos(ry), 0, -Math.sin(ry)), fr = V(Math.sin(ry), 0, Math.cos(ry)), R = 0.17;
    cor.poner(centro.clone().addScaledVector(der, -R), caja_, opciones);       // la correa sale del puño del lado de la caja
    lazo.position.copy(centro); lazo.rotation.y = ry;
    pu.g.updateMatrixWorld(true);
    pu.brazos.forEach((b, i) => { const s = i ? 1 : -1;
      const muneca = centro.clone().addScaledVector(der, s * (R + 0.085)).addScaledVector(fr, -0.08);
      const punta = muneca.clone().add(fr).addScaledVector(der, -s * 0.12);
      const a = V(...local(pu.torso, muneca)), dir = V(...local(pu.torso, punta)).sub(a).normalize();
      b.mano.g.scale.setScalar(PUNO);
      b.poner(a.toArray(), { curva: [1.45, 1.6, 1.5], codo: [s * 0.16, -0.14, -0.05], dir: dir.toArray(), giro: -s * 1.5 }); });
  };

  // cuadro de apertura (y cierre): u = segundos; negativo al final del video para empalmar
  const apertura = (u) => {
    const tiron = Math.sin(u * 7) * 0.5 + 0.5 * Math.sin(u * 3.5) ** 2;
    foto.estado(5);
    caj(AP.x, 0, AP.z, 0.4 + 0.05 * Math.sin(u * 7), APR, 0.92); box.respirar(u);
    perro(enEje(AP, APR, 0.74 + 0.025 * Math.sin(u * 7), 1.68), APR + Math.PI, 1.14 + 0.05 * Math.sin(u * 7));
    dog.delanteras.visible = false; dog.olfatear(0.6); dog.cara('alerta'); dog.menear(u, 0.55);
    box.abrir(Math.max(0.4 + 0.05 * Math.sin(u * 7), box.apoyar(dog.g)));
    pu.g.visible = true; pu.g.position.set(1.12 + 0.09 * tiron, 0, 1.45); pu.g.rotation.y = -0.6;
    pu.torso.rotation.x = -0.12 - 0.1 * tiron; pu.cab.rotation.set(0.14, -0.05, 0); caraEn(pu, u, [[0, 'esfuerzo']], { mira: [-0.25, -0.1] });
    pu.g.updateMatrixWorld(true);
    const mano = pu.torso.localToWorld(V(-0.04, 0.36, 0.62));
    cor.g.visible = true; punos(mano, enCaja(0.55, 1.64, 0.6), { tension: 0.45 });
    et(AP.x - 0.45, 1.78, AP.z + 1.3, 0.48, 0.06 * Math.sin(u * 3));
  };
  const A0 = { p: [0, 3.25, 13.6], l: [-0.05, 3.15, 0], f: 37 };
  const azulFrio = (extra = {}) => ({ azul: 1, expo: 0.82, fiesta: 0.2, estable: true, ...extra });
  const fotoCam = (x0, y0, d0, x1, y1, d1) => [{ p: [x0, y0, -4.45 + d0], l: [x0, y0, -4.45], f: 40 }, { p: [x1, y1, -4.45 + d1], l: [x1, y1, -4.45], f: 40 }];

  const tomas = [
    { id: 'a0', en: [0, 0], cam: [A0, { p: [-0.05, 3.15, 12.9], l: [-0.1, 3.05, 0], f: 37 }],
      pose: ({ t }) => { apertura(t); return { ov: [{ tipo: 'gancho' }], sub: 0.815, luzCara: { p: [-1, 4.5, 8], a: [0.5, 2, 1], i: 18 } }; } },

    { id: 'a0b', en: [0, 4], foto: 0.8, cam: [{ p: [0, 3.15, 12.2], l: [0, 3.1, 0.8], f: 36 }, { p: [0.35, 3.1, 11.2], l: [0.35, 3.08, 1.0], f: 36 }],
      pose: ({ t, T: W }) => {
        const c = suave(0.06, 0.28, t), cae = ant(0.12, 0.55, t), mira = suave(W(0, 9) - 0.1, W(0, 9) + 0.35, t);
        caj(AP.x, 0, AP.z, 0.4 * (1 - suave(0.08, 0.26, t)), APR, 0.92);
        const traga = suave(0, 0.2, t);
        if (traga < 0.97) { perro(enEje(AP, APR, lerp(0.74, -0.15, suave(0, 0.8, traga)), lerp(1.72, 0.35, suave(0.78, 1, traga))), APR + Math.PI, lerp(1.14, 1.55, suave(0.62, 1, traga)), lerp(0.9, 0.3, suave(0.3, 0.75, traga))); dog.delanteras.visible = false; dog.olfatear(0.6); dog.cara('alerta'); dog.menear(t, 1); box.abrir(Math.max(0.4 * (1 - suave(0.08, 0.26, t)), box.apoyar(dog.g))); }
        pu.g.visible = true; pu.g.position.set(1.15 + 0.15 * cae, -0.66 * cae, 1.45); pu.g.rotation.y = lerp(-0.6, -0.12, mira);
        piernas.rotation.x = -1.42 * cae; pu.torso.rotation.x = -0.18 * (1 - mira * 0.7);
        pu.cab.rotation.set(0.02, 0, 0.1 * mira); caraEn(pu, t, [[0, 'esfuerzo'], [0.1, 'sorpresa', { dur: 0.16 }], [0.7, 'preocupada'], [1.34, 'puchero']], { mira: [lerp(-0.4, 0, mira), 0.05] }); pu.g.updateMatrixWorld(true);
        const mano = pu.torso.localToWorld(V(0.02, 0.3, 0.55));
        cor.g.visible = true; cor.cortar(c); punos(mano, enCaja(0.55, 1.64, 0.6), { tension: 0.75 });
        return { ov: t + 0.9 < 2.3 ? [{ tipo: 'gancho' }] : [], sub: 0.58, luzCara: { p: [-0.5, 3.5, 6], a: [1.1, 1.4, 1.4], i: 24 } };
      } },

    { id: 'a1a', en: [1, 0], cam: [{ p: [0, 6.0, 17.6], l: [0, 2.6, -1], f: 36 }, { p: [0, 5.6, 15.8], l: [0, 2.65, -1], f: 36 }],
      pose: ({ t }) => {
        fiesta.visible = true; const r = (f) => Math.abs(Math.sin(t * 5.2 + f));
        for (const [p, x, z, ry, f] of [[pa, -2.4, -0.3, 0.2, 0], [ma, 2.35, -0.2, -0.22, 2], [to, -0.95, 0.5, 0.08, 1], [pu, 0.8, 0.7, -0.08, 3]]) { p.g.visible = true; p.g.position.set(x, 0.07 * r(f), z); p.g.rotation.y = ry; p.cab.rotation.set(-0.09 * r(f), 0, 0.06 * Math.sin(t * 2.6 + f)); }
        pa.cara('sonrisa'); ma.cara('sonrisa'); ma.ojos.forEach(o => o.abrir(1.08)); ma.sinTaza(); to.cara('risa'); caraEn(pu, t, [[0, 'risa']]);
        dog.g.visible = true; dog.g.position.set(0.05, 0, 1.5); dog.cara('contento'); dog.menear(t, 1);
        caj(2.6, 0, -1.2, 0, -0.25, 0.8);
        return { sub: 0.815, expo: 0.9, luzCara: { p: [0, 5, 8], a: [0, 2.2, 0], i: 30 } };
      } },

    { id: 'a1b', en: [1, 7], cam: [{ p: [0.4, 0.55, 8.2], l: [1.5, 1.6, -0.6], f: 38 }, { p: [0.9, 0.7, 6.4], l: [1.6, 1.55, -0.6], f: 36 }],
      pose: ({ t }) => {
        caj(1.6, 0, -0.5, 0, -0.18);
        paso.forEach((l, i) => { l.intensity = 8.4; l.position.set(1.6 + Math.sin(t * 1.9 + i * 3.1) * 1.6, 2.7, 0.7); });
        et(1.35, 2.05, 0.65, 0.6, 0.05 * Math.sin(t * 2));
        return { sub: 0.8, frontal: 0.55, expo: 0.85 };
      } },

    { id: 'a2a', en: [2, 0], cam: [{ p: [0, 1.7, 8.4], l: [0, 1.45, 1], f: 33 }, { p: [0.1, 1.6, 7.4], l: [0.1, 1.35, 1], f: 33 }], foto: 0.85,
      pose: ({ t, k }) => {
        caj(-0.55, 0, -0.2, 0.3); et(-0.3, 2.3, 1.6, 0.58, 0.07 * Math.sin(t * 2.4) * (1 - k));
        const e = suave(0.3, 1.0, k);
        dog.g.visible = true; dog.g.position.set(lerp(2.6, 0.8, e), 0, 1.5); dog.g.rotation.y = -Math.PI / 2 + 0.45; dog.cara('alerta'); dog.olfatear(0.25 * suave(0.6, 1, k), t);
        return { sub: 0.8, luzCara: { p: [-1, 3, 6], a: [0.1, 1.2, 1.5], i: 14 } };
      } },

    { id: 'a2b', en: [2, 6], cam: [{ p: [0.6, 2.8, 11.0], l: [0.1, 1.5, 0.3], f: 34 }, { p: [0.4, 2.7, 10.2], l: [0.0, 1.5, 0.3], f: 34 }], foto: 0.35,
      pose: ({ t }) => {
        const CJ = V(-0.75, 0, 0.2), RY = Math.PI / 2 - 0.35;
        const llega = suave(0, 0.45, t), salta = suave(0.45, 0.95, t), muerde = suave(1.47, 1.56, t), arrastra = suave(1.56, 2.06, t), cierra = suave(1.47, 1.66, t);
        const cuelga = salta * (1 - suave(0.45, 0.8, arrastra)), patea = cuelga * Math.sin(t * 8);
        caj(CJ.x, 0, CJ.z, 1 - cierra, RY, 0.8);
        if (t > 2.13) box.g.scale.set(0.8, 0.8 * (1 + 0.05 * Math.sin((t - 2.13) * 30) * (1 - suave(2.13, 2.45, t))), 0.8);
        const u = lerp(lerp(lerp(2.15, 1.6, llega), 0.72, salta), -0.15, suave(0, 0.8, arrastra));
        const cae = suave(0.78, 1, arrastra); // primero entra por la boca, después cae adentro
        const y = lerp(lerp(0.77, 1.66, salta) + 0.45 * Math.sin(Math.PI * salta) + 0.12 * Math.sin(Math.PI * Math.min(1, arrastra / 0.62)), 0.3, cae);
        perro(enEje(CJ, RY, u + 0.03 * patea, y), RY + Math.PI, lerp(0.85 * salta, 1.55, cae) + 0.09 * patea, lerp(0.9, 0.3, suave(0.3, 0.75, arrastra)));
        dog.delanteras.visible = salta < 0.7; dog.olfatear(0.6 * salta); dog.cara(t < 0.5 ? 'contento' : 'alerta'); dog.menear(t, 1);
        dog.cola.rotation.set(0.4 * cuelga * Math.sin(t * 9), 0.3 * Math.sin(t * 9), 0.6 * Math.sin(t * 9));
        dog.traseras.forEach((p, i) => p.rotation.x = 0.55 * cuelga * Math.sin(t * 9 + i * Math.PI));
        // la tapa baja hasta el lomo, lo empuja y solo cierra del todo cuando ya entró
        if (arrastra <= 0.97) box.abrir(Math.max(1 - cierra, box.apoyar(dog.g) + 0.015 * muerde * Math.max(0, Math.sin((t - 1.56) * 14))));
        cor.g.visible = true; cor.poner(enEje(CJ, RY, 2.3, 0.08).add(V(0, 0, 0.5)), dog.cuello.localToWorld(V(0, 0.19, 0.12)), { tension: 0.5 });
        if (arrastra > 0.97) dog.g.visible = false;
        if (t > 2.13) apagados = 1;
        return { sub: 0.8, expo: 0.95, luzCara: { p: [1.5, 4.5, 6], a: [0.1, 1.6, 0.3], i: 30 }, borde: [{ p: [1.4, 3.2, -1.4], i: 14, color: 0xffd8a0 }] };
      } },

    { id: 'a3a', en: [3, 0], cam: [{ p: [-0.1, 2.5, 10.2], l: [-0.1, 1.9, 0.5], f: 36 }, { p: [0.05, 2.4, 9.2], l: [0.05, 1.9, 0.5], f: 36 }],
      pose: ({ t, tg }) => {
        apagados = 1; foto.estado(5);
        caj(-1.35, 0, 0.1, 0, 0.35); cor.g.visible = true; cor.poner([0.35, 0.08, 1.9], [-1.0, 0.08, 1.1], { tension: 0.6 });
        const e = ant(0.05, 0.4, t);
        pu.g.visible = true; pu.g.position.set(0.95, 0, 1.0); pu.g.rotation.y = -0.45; caraEn(pu, t, [[0, 'miedo'], [1.86, 'puchero']], { mira: [0.15, 0] }); hablar(pu, tg, T, 3, 0, 6, { fuerza: 1.55 }); pu.cab.rotation.set(-0.08, 0.15, 0); pu.g.updateMatrixWorld(true);
        const hombro = pu.torso.localToWorld(V(-0.26, 0.66, 0)), punta = hombro.clone().add(V(-0.66 * e, -0.55 + 0.55 * e, 0.22));
        pu.brazos[0].poner(local(pu.torso, punta), { curva: 0.12, codo: [-0.05, -0.08, 0] });
        return { sub: 0.815, luzCara: { p: [-1, 4, 6], a: [0.9, 2, 1], i: 24 } };
      } },

    { id: 'a3b', en: [3, 7], cam: [{ p: [0, 3.0, 9.4], l: [0, 2.85, 0], f: 34 }, { p: [0, 3.05, 8.4], l: [0, 2.9, 0], f: 34 }], foto: 0.85,
      pose: ({ t, tg, T: W }) => {
        apagados = 1; const q = W(3, 11);
        ma.g.visible = true; ma.g.position.set(0.15, 0, 0); ma.g.rotation.y = -0.12; ma.mono.visible = true;
        caraEn(ma, t, [[0, 'sonrisa'], [q - 0.1, 'confundida']], { mira: [0, -0.08] }); hablar(ma, tg, T, 3, 11, 13); ma.cab.rotation.set(0.04, 0, 0.14 * ant(q - 0.15, q + 0.3, t));
        caj(-2.6, 0, -0.5, 0, 0.4);
        return { ov: t > q ? [{ tipo: 'globo', txt: '¿Quién es Coco?', at: mundo(ma.g, [0.1, 4.65, 0.2]), desde: t - q }] : [], sub: 0.8, luzCara: { p: [-2, 4.5, 6], a: [0.1, 3, 0], i: 20 } };
      } },

    { id: 'a4', en: [4, 0], cam: fotoCam(0, 4.75, 13.4, 0, 4.75, 12.2), foto: 0.3,
      pose: ({ t, T: W }) => {
        const a = W(4, 6), f = W(4, 9, true); apagados = 1;
        foto.estado(5, suave(a, f, t));
        return { sub: 0.8, frontal: 0.7, expo: 0.9, luzCara: { p: [-2, 6, 3], a: [0.3, 4.6, -4.4], i: 12 } };
      } },

    { id: 'a5', en: [5, 0], cam: [{ p: [0, 2.5, 8.6], l: [0, 2.0, 0.5], f: 33 }, { p: [0, 2.3, 7.2], l: [0, 1.95, 0.5], f: 33 }], foto: 0.85,
      pose: ({ t, T: W }) => {
        apagados = 1; foto.estado(4);
        caj(0.1, 0, -0.8, 0, -0.1); et(0, 2.9, 1.0, 1, 0.05 * Math.sin(t * 2.2));
        tag.morph('COCO', 'TOMI', suave(W(5, 3), W(5, 6) - 0.1, t));
        return { sub: 0.8, expo: 0.85, luzCara: { p: [-1.5, 3, 5], a: [0, 2, 1], i: 16 } };
      } },

    { id: 'a6a', en: [6, 0], cam: [{ p: [0.4, 3.2, 6.8], l: [0, 1.7, -2], f: 44 }, { p: [0.3, 2.9, 6.4], l: [0, 1.6, -1], f: 44 }], esc: 'pas',
      pose: ({ t, k }) => {
        pu.g.visible = true; const paso_ = Math.sin(t * 12);
        pu.g.position.set(-0.25, 0.09 * Math.abs(paso_), lerp(-2.6, 2.4, k)); pu.g.rotation.y = 0.12; pu.torso.rotation.x = 0.22; pu.cab.rotation.set(-0.15, 0, 0);
        caraEn(pu, t, [[0, 'preocupada'], [0.95, 'bocanada', { dur: 0.15 }], [1.3, 'preocupada']]); piernas.rotation.x = 0.35 * paso_;
        pu.brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner([s * 0.48, 0.3 + 0.2 * paso_ * s, 0.28 - 0.2 * paso_ * s], { curva: 0.5, codo: [s * 0.15, -0.1, -0.1] }); });
        return { sub: 0.8, on: 1, expo: 1.3, luzCara: { p: [0.5, 4, 6], a: [0, 1.8, 0.5], i: 24 } };
      } },

    { id: 'a6b', en: [6, 8], cam: [{ p: [-1.6, 7.2, 9.2], l: [0.2, 1.3, -1.4], f: 38 }, { p: [-1.2, 6.4, 8.2], l: [0.2, 1.3, -1.4], f: 38 }], esc: 'vac',
      pose: ({ t }) => {
        puV.g.position.set(1.85, 0, -3.9); puV.g.rotation.y = -0.25; caraEn(puV, t, [[0, 'neutra', { mira: [0.22, -0.2] }], [0.2, 'sorpresa', { mira: [-0.2, -0.25] }], [0.8, 'preocupada']]); puV.cab.rotation.set(0.12, -0.15, 0.08 * ant(0.8, 1.4, t));
        return { sub: 0.8, expo: 1.05 };
      } },

    { id: 'a7a', en: [7, 0], cam: fotoCam(0, 4.55, 14.5, 0, 4.6, 12.4), foto: 0.8,
      pose: ({ t, T: W }) => {
        apagados = 2; foto.estado(3);
        const q = W(7, 6);
        return { ov: t > q - 0.05 ? [{ tipo: 'num', txt: '3', at: V(0, 2.75, -4.3), desde: t - q }] : [], sub: 0.8, frontal: 0.6, expo: 0.9, luzCara: { p: [-2, 6, 3], a: [0, 4.6, -4.4], i: 12 } };
      } },

    { id: 'a7b', en: [7, 9], cam: [{ p: [0, 2.8, 9.4], l: [0, 2.2, 1.6], f: 38 }, { p: [0, 2.7, 8.7], l: [0, 2.15, 1.6], f: 38 }], foto: 0.3,
      pose: ({ t, d }) => {
        const corte = d * 0.62, sin = t > corte + 0.1; apagados = sin ? 3 : 2; foto.estado(sin ? 2 : 3);
        et(-0.45, 2.75, 2.2, 0.82, 0.04 * Math.sin(t * 2)); tag.nombre('PAPÁ'); caj(-2.4, 0, 0.6, 0, 0.3);
        mes.visible = tazaG.visible = true; mes.position.set(1.0, 0, -0.2);
        vapor.forEach((v, i) => { const u = (t * 0.45 + i / 9) % 1; v.position.set(Math.sin(u * 7 + i) * 0.1 * u, 1.55 + u * 0.9, 0); v.scale.setScalar(0.5 + u * 1.3 * (1 - u)); });
        pa.g.visible = !sin; pa.g.position.set(1.25, 0, -1.3); pa.g.rotation.y = -0.25; pa.cab.rotation.set(0.2, 0, 0); pa.cara('neutra');
        const luz = t > corte && t < corte + 0.22;
        return { sub: 0.8, apert: 3.2, frontal: luz ? 0.05 : 1, azul: luz ? 0.9 : 0.15, expo: luz ? 0.5 : 0.85, luzCara: { p: [-1, 4, 6], a: [0, 2, 1.5], i: luz ? 0 : 16 } };
      } },

    { id: 'a8a', en: [8, 0], cam: [{ p: [1.3, 3.9, 10.0], l: [0.15, 1.6, -0.6], f: 38 }, { p: [0.8, 3.4, 8.6], l: [0.05, 1.75, -1.0], f: 38 }], esc: 'rop', foto: 0.3,
      pose: ({ t }) => {
        // empuja (hasta 1.3 s) -> la caja queda adentro -> cierra las puertas (1.35-1.85 s) -> llave
        const emp = suave(0.05, 1.3, t), cierra = suave(1.35, 1.85, t), atras = suave(1.15, 1.4, t), llega = suave(1.75, 2.0, t), gira = ant(1.98, 2.25, t);
        const bz = lerp(0.8, -1.7, emp);
        boxR.g.position.set(-0.1, 0, bz); boxR.g.scale.setScalar(0.85); boxR.abrir(0); boxR.respirar(t);
        hojas.forEach(({ h, s }) => h.rotation.y = s * 2.0 * (1 - cierra));
        llave.visible = llega > 0.5; llave.rotation.z = -1.5 * gira;
        const x = lerp(lerp(0.85, 0.95, atras), 0.98, llega), z = lerp(lerp(bz + 1.25, 1.05, atras), 0.0, llega);
        puR.g.position.set(x, 0, z); puR.g.rotation.y = lerp(-2.15, -2.5, atras); puR.torso.rotation.x = 0.3 - 0.18 * atras;
        puR.cab.rotation.set(-0.1, 1.25, 0); caraEn(puR, t, [[0, 'esfuerzo'], [1.92, 'alivio']], { mira: [0.25, 0] });
        piernas.rotation.x = 0;
        puR.g.updateMatrixWorld(true);
        const hombro = (i) => puR.torso.localToWorld(V((i ? 1 : -1) * 0.26, 0.66, 0));
        [0, 1].forEach(i => {
          const caja_ = V(i ? 0.55 : 0.15, 1.2, bz + 0.68), puerta = V(i ? 0.5 : 0.1, 1.55, -0.45);
          const fin = caja_.lerp(puerta, atras); if (i && llega > 0) fin.lerp(llave.position.clone().add(V(0.02, -0.02, 0.2)), llega);
          const h = hombro(i), dv = fin.clone().sub(h); if (dv.length() > 0.86) fin.copy(h).add(dv.setLength(0.86));
          puR.brazos[i].poner(local(puR.torso, fin), { curva: 0.25, codo: [(i ? 1 : -1) * 0.1, -0.1, 0] }); });
        return { sub: 0.8, expo: 1.2 };
      } },

    { id: 'a8b', en: [8, 8], cam: [{ p: [0, 3.0, 11.4], l: [0.1, 1.9, 0], f: 37 }, { p: [0.3, 2.7, 9.8], l: [0.25, 1.8, 0], f: 37 }], foto: 0.8,
      pose: ({ t, T: W }) => {
        const freno = W(8, 10) - 0.05, e = suave(0, freno, t); apagados = 3; foto.estado(2);
        caj(1.1, 0, -0.3, 0.14 * suave(freno + 0.3, freno + 0.9, t), -0.3);
        pu.g.visible = true; pu.g.position.set(lerp(-2.1, -0.85, e), 0.05 * Math.abs(Math.sin(t * 10)) * (1 - suave(freno - 0.1, freno, t)), 1.3); pu.g.rotation.y = 0.55;
        piernas.rotation.x = 0.28 * Math.sin(t * 10) * (1 - suave(freno - 0.2, freno, t));
        pu.torso.rotation.x = -0.16 * ant(freno - 0.1, freno + 0.35, t);
        caraEn(pu, t, [[0, 'aliviada'], [freno, 'sorpresa', { dur: 0.15 }], [freno + 0.4, 'miedo']], { mira: [0.25, 0] });
        return { sub: 0.8, frontal: 0.75, azul: 0.3, expo: 0.9, luzCara: { p: [1.5, 4, 6], a: [-0.6, 2, 1], i: 22 } };
      } },

    { id: 'a9a', en: [9, 0], cam: [{ p: [0, 3.3, 11.0], l: [0, 2.25, 0], f: 37 }, { p: [0, 3.2, 10.0], l: [0, 2.25, 0], f: 37 }], foto: 0.4,
      pose: ({ t, tg }) => {
        apagados = 3; foto.estado(2);
        mes.visible = platos.visible = true; mes.position.set(0, 0, 1.1);
        pu.g.visible = true; pu.g.position.set(-1.55, 0, 0.4); pu.g.rotation.y = 0.75; caraEn(pu, t, [[0, 'preocupada'], [1.12, 'desconfiada']], { mira: [0.3, 0.3] }); hablar(pu, tg, T, 9, 0, 2); pu.cab.rotation.set(-0.22, 0.1, 0);
        ma.g.visible = true; ma.g.position.set(1.3, 0, 0); ma.g.rotation.y = -0.8; ma.mono.visible = true; ma.sinTaza(); ma.cara('neutra'); ma.cab.rotation.set(0.14 * ant(0.9, 1.5, t), 0, 0);
        return azulFrio({ sub: 0.8, expo: 0.92, luzCara: { p: [-1, 5, 6], a: [0, 2.3, 0.3], i: 34, color: 0xd8e0ff }, borde: [{ p: [-1.2, 2.8, 2.4], i: 7, color: 0xffcfae }, { p: [3, 3.5, -0.8], i: 7 }] });
      } },

    { id: 'a9b', en: [9, 6], cam: [{ p: [0.3, 3.45, 11.8], l: [0.3, 3.1, 0], f: 36 }, { p: [0.5, 3.3, 10.4], l: [0.45, 2.95, 0], f: 36 }],
      pose: ({ t, tg }) => {
        apagados = 3; foto.estado(2);
        pu.g.visible = true; pu.g.position.set(-0.9, 0, 0.8); pu.g.rotation.y = 0.45; caraEn(pu, t, [[0, 'preocupada']], { mira: [0.3, 0.2] }); pu.cab.rotation.set(-0.15, 0, 0);
        ma.g.visible = true; ma.g.position.set(1.45, 0, 0.3); ma.g.rotation.y = -0.1; ma.mono.visible = true; ma.sinTaza(); caraEn(ma, t, [[0, 'fija']]); hablar(ma, tg, T, 9, 6, 10, { fuerza: 0.4 }); ma.respirar(0); ma.cab.rotation.set(0.02, 0, -0.27);
        return azulFrio({ sub: 0.8, expo: 0.95, luzCara: { p: [-1.5, 4.5, 6], a: [0.6, 2.8, 0.3], i: 34, color: 0xd8e0ff }, borde: [{ p: [-1.1, 2.6, 2.6], i: 9, color: 0xffd8c0 }, { p: [-3, 3, -0.5], i: 7 }] });
      } },

    // la mamá se comprime y se va de la foto
    { id: 'a10a', en: [10, 0], cam: fotoCam(0, 4.75, 13.0, 0, 4.75, 12.0), foto: 0.45,
      pose: ({ t, T: W }) => {
        apagados = 3; foto.estado(2, suave(W(10, 3) - 0.1, W(10, 5, true), t));
        return azulFrio({ sub: 0.8, frontal: 0.9, azul: 0.6, expo: 1.15, luzCara: { p: [-2, 6, 3], a: [0, 4.6, -4.4], i: 24, color: 0xd8e0ff } });
      } },

    // "y la tenía al lado": Pulga corre los ojos; pegada atrás, la impostora
    { id: 'a10b', en: [10, 6], cam: [{ p: [-0.1, 2.75, 9.4], l: [-0.15, 2.65, 2], f: 33 }, { p: [-0.1, 2.75, 8.5], l: [-0.15, 2.65, 2], f: 33 }], foto: 0.85,
      pose: ({ t, T: W }) => {
        apagados = 3; foto.estado(1);
        const q = W(10, 8), mira = suave(q - 0.2, q + 0.25, t);
        pu.g.visible = true; pu.g.position.set(0.3, 0, 2.1); caraEn(pu, t, [[0, 'miedo'], [0.82, 'trago', { dur: 0.17 }], [1.12, 'miedo']], { mira: [-0.5 * mira, 0.18 * mira] });
        ma.g.visible = true; ma.g.position.set(-0.66, -0.12, 1.05); ma.g.rotation.y = 0.12; ma.mono.visible = true; ma.sinTaza(); ma.cara('quieta'); ma.cab.rotation.set(0.06, 0, -0.14);
        return azulFrio({ sub: 0.8, apert: 3.2, expo: 0.92, luzCara: { p: [-0.5, 4, 7], a: [-0.1, 2.6, 1.6], i: 30, color: 0xd8e0ff }, borde: [{ p: [-2.6, 3.6, 0], i: 7 }] });
      } },

    // la caja se sacude y sale el brazo de la mamá real
    { id: 'a11a', en: [11, 0], cam: [{ p: [0, 3.9, 9.6], l: [0, 1.9, 0], f: 34 }, { p: [0.1, 3.6, 8.2], l: [0.1, 1.95, 0], f: 34 }], foto: 0.92,
      pose: ({ t, T: W }) => {
        apagados = 4; foto.estado(1);
        const q = W(11, 5) - 0.1, abre = suave(q, q + 0.18, t), sale = ant(q + 0.05, q + 0.55, t);
        caj(0, 0, 0, 0.08 * suave(0.2, 0.5, t) * (1 - abre) + 0.62 * abre, -0.15, 1.1);
        box.g.rotation.z = 0.055 * Math.sin(t * 13) * suave(0.1, 0.5, t) * (1 - suave(q - 0.1, q + 0.3, t)); box.g.updateMatrixWorld(true);
        box.dientes(1);
        if (sale > 0.02) { // el antebrazo sale del fondo, cruza en diagonal y la mano se apoya en el borde de adelante
          box.paso(0.34, 0.3); agarre.ver(true); agarre.poner([lerp(-0.1, 0.42, sale), lerp(1.55, 1.96, sale), lerp(0.1, 0.84, sale)], { curva: lerp(0.15, 0.8, suave(q + 0.4, q + 0.65, t)), codo: [-0.02, 0.6 * clamp(sale), -0.05], dir: [0.12, -0.3, 1] }); }
        return azulFrio({ sub: 0.8, expo: 0.95, luzCara: { p: [-2, 5, 6], a: [0.2, 1.9, 0.8], i: 34, color: 0xc4d4ff }, borde: [{ p: [2.6, 3, -0.5], i: 8 }] });
      } },

    // adentro: la mamá REAL (sin moño) señala hacia afuera
    { id: 'a11b', en: [11, 7], esc: 'adentro', cam: [{ p: [0, 3.2, 5.7], l: [0, 3.05, 0], f: 33 }, { p: [0, 3.2, 5.25], l: [0, 3.07, 0], f: 33 }], foto: 0.6,
      pose: ({ t, tg }) => {
        const e = ant(0.02, 0.4, t);
        mr.g.position.set(-0.08, 0, 0); mr.g.rotation.set(0, 0.02, 0); mr.respirar(t * 2.4); mr.cab.rotation.set(0.05, 0, 0.07); caraEn(mr, t, [[0, 'terror']], { mira: [0.05, -0.05] }); hablar(mr, tg, T, 11, 7, 10, { fuerza: 1.7 });
        mr.brazos[0].poner([-0.6, 0.0, 0.1], { curva: 0.5, codo: [-0.15, 0, -0.1] });
        // mano abierta apoyada hacia nosotros, como contra un vidrio
        const m = mr.brazos[1]; m.mano.g.scale.setScalar(1.05);
        m.poner([lerp(0.6, 0.63, e), lerp(0.2, 0.58, e), lerp(0.3, 0.92, e)], { curva: 0.08, codo: [0.3, -0.3, 0], dir: [-0.12, 1, 0.08] });
        return { sub: 0.8, expo: 0.6, apert: 1.4, ov: [{ tipo: 'globo', txt: '¡Esa no soy yo!', at: V(-0.5, 3.98, 0.5), desde: t }] };
      } },

    // Pulga se da vuelta: la impostora, alta y oscura, en contrapicado
    { id: 'a12a', en: [12, 0], cam: [{ p: [0.2, 1.35, 8.8], l: [0, 2.7, 0], f: 37 }, { p: [0.2, 1.3, 7.8], l: [0, 2.8, 0], f: 37 }], foto: 0.85,
      pose: ({ t, T: W }) => {
        apagados = 5; foto.estado(1);
        const gira = ant(W(12, 1) - 0.1, W(12, 3), t);
        pu.g.visible = true; pu.g.position.set(-0.8, 0, 1.9); pu.g.rotation.y = lerp(-0.25, 2.75, gira); caraEn(pu, t, [[0, 'preocupada'], [0.62, 'sorpresa', { dur: 0.16 }], [1.12, 'miedo']], { mira: [0, 0.1] }); pu.cab.rotation.set(-0.2 * suave(0, 1, gira), 0, 0);
        ma.g.visible = true; ma.g.position.set(0.35, 0, -0.2); ma.g.scale.setScalar(1.18); ma.g.rotation.y = -0.12; ma.mono.visible = true; ma.sinTaza(); ma.cara('fija'); ma.cab.rotation.set(0.2, 0, -0.05);
        return azulFrio({ sub: 0.8, expo: 0.98, frontal: 0.75, luzCara: { p: [-2.2, 2.2, 4.5], a: [0.35, 3.6, 0], i: 20, color: 0xc4d4ff }, borde: [{ p: [2.4, 4.6, -1.2], i: 11 }, { p: [-2.4, 4.2, -1.0], i: 9, color: 0xff7a40 }] });
      } },

    // le ofrece la etiqueta; en el silencio la sonrisa se estira hasta ser la boca de la caja
    { id: 'a12b', en: [12, 7], cam: [{ p: [0, 2.75, 8.6], l: [0, 2.55, 0.3], f: 33 }, { p: [0, 2.95, 6.3], l: [0, 2.85, 0.3], f: 33 }], foto: 0.97,
      pose: ({ t, tg, T: W, d }) => {
        apagados = 5; foto.estado(0);
        const fin = W(12, 10, true), k = suave(fin + 0.08, Math.min(d - 0.25, fin + 1.0), t), incl = ant(0.05, 0.7, t);
        ma.g.visible = true; ma.g.position.set(0, 0, 0); ma.g.rotation.y = 0; ma.mono.visible = true; ma.sinTaza();
        ma.respirar(Math.min(t, fin)); ma.torso.rotation.x = 0.13 * incl; ma.cab.rotation.set(-0.02 * incl, 0, -0.1 * (1 - k));
        // habla con sonrisa tierna (igual a la impostora con k 0) y después se transforma como siempre
        if (k > 0) ma.cara('impostora', [0, 0], k); else { ma.cara('neutra'); caraEn(ma, t, [[0, 'tierna']]); hablar(ma, tg, T, 12, 7, 10, { fuerza: 0.85 }); }
        ma.g.updateMatrixWorld(true);
        const mano = V(0, 2.04, 1.12);
        ma.brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner(local(ma.torso, mano.clone().add(V(s * 0.57, -0.08, 0))), { curva: 1.0, codo: [s * 0.2, -0.25, -0.1], dir: [-s * 0.95, 0, 0.3] }); });
        et(0, 2.14, 1.24, 0.52, 0.04 * Math.sin(Math.min(t, fin) * 2)); tag.nombre('PULGA');
        return azulFrio({ sub: 0.63, subHasta: fin + 0.08, expo: 0.9, luzCara: { p: [-1.4, 3.6, 5.5], a: [0, 2.8, 0.3], i: 20, color: 0xd0d8ff }, borde: [{ p: [2.4, 3.8, -0.8], i: 9 }, { p: [-2.4, 3.2, -0.6], i: 7, color: 0xff8a50 }] });
      } },

    // otra vez normal y tierna: el moño es la pista
    { id: 'a13a', en: [13, 0], cam: [{ p: [0, 3.3, 8.8], l: [0, 3.25, 0], f: 34 }, { p: [0, 3.3, 8.0], l: [0, 3.27, 0], f: 34 }], foto: 0.6,
      pose: ({ t }) => {
        apagados = 5; foto.estado(0);
        ma.g.visible = true; ma.g.position.set(0, 0, 0); ma.g.rotation.y = -0.08; ma.mono.visible = true; ma.sinTaza(); ma.cara('sonrisa'); ma.ojos.forEach(o => o.abrir(1.08)); ma.cab.rotation.set(0.04, 0, 0.2 * ant(0.1, 0.9, t));
        return azulFrio({ ov: [{ tipo: 'carta', l1: '¿EN QUÉ', l2: 'SEGUNDO?' }], sub: 0.8, expo: 0.95, luzCara: { p: [-1.5, 4.5, 6], a: [0, 3.1, 0], i: 24, color: 0xd8e0ff }, borde: [{ p: [2.2, 4.2, -1.2], i: 8 }] });
      } },

    { id: 'a13b', en: [13, 12], cam: [{ p: [0.1, 3.3, 14.6], l: [0, 3.2, 0], f: 37 }, A0], lazo: true, foto: 0.95,
      pose: ({ t, d }) => { apertura(t - d); return { ov: d - t < 0.4 ? [{ tipo: 'gancho' }] : [], sub: 0.815, luzCara: { p: [-1, 4.5, 8], a: [0.5, 2, 1], i: 18 } }; } },
  ];
  const W = cortes(T, tomas);
  [pu, ma, mr, puV, puR].forEach(rostro);                  // antes de parpadeo(): el párpado inferior va por dentro
  const parpadear = parpadeo(T, tomas, [[pu, 2.9, 0.7], [ma, 3.7, 1.9], [to, 3.1, 0.4], [pa, 4.1, 1.3]]);

  const api = { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    const l = camara(cam, q.cam, q.lazo ? k : avance(k));
    const reloj = 1000 + (q.lazo ? tg - T.total : tg);       // el final empalma con el cuadro 0 (tiempo de luces siempre positivo)
    api.scene = q.esc === 'pas' ? scP : q.esc === 'vac' ? scV : q.esc === 'rop' ? scR : q.esc === 'adentro' ? scC : sc;
    // cada toma ubica a Pulga en su escena
    if (q.esc === 'pas') scP.add(pu.g); else sc.add(pu.g);
    base(reloj); sc.updateMatrixWorld(true);
    const o = q.pose({ t, k, d, tg, T: (li, w, fin) => W(li, w, fin) - q.t0 });
    if (!q.lazo && q.id !== 'a9b' && q.id !== 'a12b') parpadear(tg);
    set.estado(reloj, { fiesta: 0.6, ...o }); pas.estado(reloj, o);
    const n = apagados * 16;                                  // un tramo del árbol por desaparición
    for (const a of [set.arbol, set.arbol2]) for (let j = 0; j < n; j++) a.luces[j].m.emissiveIntensity = 0;
    return { ...o, id: q.id, foco: cam.position.distanceTo(l), apert: o.apert ?? 2.2, expo: o.expo ?? 0.82, bloom: 0.12 };
  } };
  return api;
}
