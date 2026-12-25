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
import { pista, resorte, articular, arrastrar, caminar, trotar, vivo, senalar, retroceder, mirarA } from '../lib/movimiento.js';

export default async function (T) {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 80);
  const set = living(sc); set.perchero.visible = false;
  const pu = pulga(), ma = mama(), pa = papa(), to = tomi(), dog = coco();
  const box = cajaViva(), cor = correa(), tag = etiqueta('COCO'), foto = fotoFamilia(5);
  foto.g.position.set(0, 4.8, -4.45); foto.g.scale.setScalar(1.32);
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

  // ---------- animación ----------
  // mueve las manos ya puestas (misma pose, desplazada d en coords del torso)
  const suma = (pj, i, d) => { const [F, o] = pj.brazos[i].args; pj.brazos[i].poner(F.clone().add(V(...d)), o); };
  // vivo + las manos respiran con el pecho (se llama con la pose ya armada)
  const vida = (pj, t, semilla = 1, cuanto = 1) => { vivo(pj, t, { semilla, cuanto }); const a = t * 1.75 + semilla * 2.1; pj.brazos.forEach((b, i) => b.args && suma(pj, i, [(i ? 1 : -1) * 0.008 * Math.sin(a - 0.4) * cuanto, 0.02 * Math.sin(a - 0.5 - i * 0.3) * cuanto, 0.012 * Math.sin(a - 0.9) * cuanto])); };
  // piernas: cadera baja dy (local), tobillos en z (adelante +), levantados alto, punta (+ abajo)
  const piernasEn = (pj, dy, z, alto = [0, 0], punta = [0, 0]) => { pj.g.position.y += dy * pj.g.scale.x; pj.patas.forEach((p, i) => p.poner(z[i], alto[i], punta[i], dy)); };
  const pulso = (t, a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a))) ** 2;
  // Pulga inquieta: se agarra el pijama, respira hondo y pasa el peso de un pie al otro
  const agarrada = (p, t) => { const peso = Math.sin(t * 2.2);
    p.brazos[0].poner([-0.12, 0.2, 0.3], { curva: 1.5, codo: [-0.24, -0.1, -0.02] }); p.brazos[1].poner([0.06, 0.26 + 0.035 * Math.sin(t * 3), 0.31], { curva: 1.5, codo: [0.24, -0.1, -0.02] });
    piernasEn(p, -0.012 * peso * peso, [0.02, -0.03]); p.torso.position.x = 0.04 * peso; p.torso.rotation.z = -0.04 * peso; p.cab.rotation.z += 0.04 * Math.sin(t * 2.2 - 0.6); vida(p, t, 3, 1.6); };
  // tirón de la correa (periodo 0.9 s): 0 = la caja se la lleva, 1 = echada atrás del todo
  const tiron = (u) => pista((((u / 0.9) % 1) + 1) % 1, [[0, 0.45, 3.2], [0.2, 1, 0], [0.38, 0.8, 0], [0.52, 0.9, 0], [0.82, 0, 0], [1, 0.45, 3.2]]);
  [pu, puV, puR].forEach(articular); [pu, puV, puR, ma, mr, pa, to].forEach(p => vivo(p, 0, { cuanto: 0 }));
  trotar(dog, 0, { desde: [0, 0, 0], hasta: [0, 0, 1] });   // arma las patas una sola vez: mismo perro en cualquier cuadro
  const orejas = [0.2, -0.27].map(x => dog.c.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.01));
  // libro de papá (a7b): tapa, dos hojas y la página que pasa
  const libro = grupo([0, 0.84, 0.86], pa.torso, [-0.3, 0, 0]), pagina = grupo([0, 0.045, 0], libro);
  { const tapaL = pintura('#7a2a22', { rep: 1 }), hoja = pintura('#e8e0c8', { rep: 1 });
    for (const k of [-1, 1]) { mesh(caja(0.46, 0.05, 0.6, 0.012), tapaL, [k * 0.23, -0.02, 0], libro); mesh(caja(0.42, 0.035, 0.54, 0.01), hoja, [k * 0.22, 0.022, 0], libro); }
    mesh(caja(0.4, 0.012, 0.52, 0.004), hoja, [0.2, 0, 0], pagina); }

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
    pu.brazos.forEach(b => b.mano.g.scale.setScalar(0.62)); pararPulga(pu); pararPulga(puV); pararPulga(puR); boxR.g.rotation.x = 0; puR.pies.forEach((q, i) => q.position.x = (i ? 1 : -1) * 0.21);
    dog.cuello.rotation.set(0, 0, 0); orejas.forEach(o => o.rotation.x = 0); libro.visible = false;
    ma.taza.position.set(0, 0.3, 0.7); ma.taza.rotation.set(0, 0, 0);
    pu.cab.position.y = 1.42;
    for (const p of [pu, puR, puV]) p.pies.forEach((q, i) => q.rotation.set(0, (i ? 1 : -1) * 0.12, 0));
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
    const k = tiron(u), w = 2 * Math.PI * u;
    foto.estado(5);
    caj(AP.x + 0.035 * k, 0, AP.z, 0.4, APR, 0.92); box.respirar(u);
    perro(enEje(AP, APR, 0.7 + 0.11 * k, 1.68), APR + Math.PI + 0.07 * Math.sin(w * 1.6 + 1), 1.14 + 0.08 * Math.sin(w * 1.6));
    dog.delanteras.visible = false; dog.olfatear(0.6); dog.cara('alerta');
    dog.traseras.forEach((p, i) => p.rotation.x = 0.65 * Math.sin(w * 1.7 + i * Math.PI));     // patalea
    dog.cola.rotation.set(0.25 * Math.sin(w * 1.7 - 0.6), 0.25 * Math.sin(w * 1.5), 0.65 * Math.sin(w * 1.8 - 0.3));
    box.abrir(Math.max(0.4 + 0.05 * k, box.apoyar(dog.g)));
    const ry = -0.85, atras = 0.02 + 0.12 * k;
    pu.g.visible = true; pu.g.rotation.y = ry; pu.g.position.set(0.95 - Math.sin(ry) * atras, 0, 1.45 - Math.cos(ry) * atras);
    piernasEn(pu, -0.1 - 0.08 * k, [0.24 + atras, -0.05 + atras], [0, 0.01], [-0.22 - 0.12 * k, 0.1]);   // pies clavados
    pu.torso.rotation.set(-0.14 - 0.24 * k, 0.04 * k, -0.04 - 0.07 * k);
    pu.cab.rotation.set(0.1 + 0.16 * tiron(u - 0.09), 0.1, 0.05 * tiron(u - 0.14)); caraEn(pu, u, [[0, 'esfuerzo']], { mira: [-0.25, -0.1] });
    arrastrar(pu, u, { av: tt => -0.3 * tiron(tt) });
    pu.g.updateMatrixWorld(true);
    const mano = pu.torso.localToWorld(V(-0.04, 0.4, 0.62));
    cor.g.visible = true; punos(mano, enCaja(0.55, 1.64, 0.6), { tension: 0.4 + 0.55 * k });
    et(AP.x - 0.45 + 0.035 * k, 1.78, AP.z + 1.3, 0.48, 0.07 * Math.sin(w * 1.1));
  };
  const A0 = { p: [0, 3.25, 13.6], l: [-0.05, 3.15, 0], f: 37 };
  const azulFrio = (extra = {}) => ({ azul: 1, expo: 0.82, fiesta: 0.2, estable: true, ...extra });
  const fotoCam = (x0, y0, d0, x1, y1, d1) => [{ p: [x0, y0, -4.45 + d0], l: [x0, y0, -4.45], f: 40 }, { p: [x1, y1, -4.45 + d1], l: [x1, y1, -4.45], f: 40 }];

  const tomas = [
    { id: 'a0', en: [0, 0], cam: [A0, { p: [-0.05, 3.15, 12.9], l: [-0.1, 3.05, 0], f: 37 }],
      pose: ({ t }) => { apertura(t); return { ov: [{ tipo: 'gancho' }], sub: 0.815, luzCara: { p: [-1, 4.5, 8], a: [0.5, 2, 1], i: 18 } }; } },

    { id: 'a0b', en: [0, 4], foto: 0.8, cam: [{ p: [0, 3.15, 12.2], l: [0, 3.1, 0.8], f: 36 }, { p: [0.35, 3.1, 11.2], l: [0.35, 3.08, 1.0], f: 36 }],
      pose: ({ t, T: W }) => {
        const c = suave(0.08, 0.3, t), mira = suave(W(0, 9) - 0.1, W(0, 9) + 0.35, t);
        caj(AP.x, 0, AP.z, 0.4 * (1 - suave(0.1, 0.28, t)), APR, 0.92);
        const traga = suave(0, 0.26, t);
        if (traga < 0.97) { perro(enEje(AP, APR, lerp(0.76, -0.15, suave(0, 0.8, traga)), lerp(1.7, 0.35, suave(0.78, 1, traga))), APR + Math.PI, lerp(1.16, 1.55, suave(0.62, 1, traga)), lerp(0.9, 0.3, suave(0.3, 0.75, traga))); dog.delanteras.visible = false; dog.olfatear(0.6); dog.cara('alerta'); dog.menear(t, 1); dog.traseras.forEach((p, i) => p.rotation.x = 0.5 * Math.sin(t * 11 + i * Math.PI)); box.abrir(Math.max(0.4 * (1 - suave(0.1, 0.28, t)), box.apoyar(dog.g))); }
        // cae: último tirón (anticipa), se corta, vuela, pega de cola en 0.44 y rebota chico
        const ry = pista(t, [[0.08, -0.85], [0.44, -0.4]]), dy = pista(t, [[0, -0.18], [0.09, -0.21, 0], [0.2, -0.12, -0.3], [0.44, -0.64, -3], [0.55, -0.55, 0], [0.66, -0.62, 0], [0.76, -0.6, 0], [0.86, -0.62]]);
        const atras = pista(t, [[0, 0.14], [0.08, 0.16], [0.44, 0.5], [0.6, 0.53]]);
        pu.g.visible = true; pu.g.rotation.y = ry; pu.g.position.set(0.86 + 0.55 * atras, 0, 1.45 - 0.66 * atras * 0.5);
        const pie = i => pista(t, [[0.06, i ? 0.09 : 0.38], [0.2 + i * 0.04, i ? 0.16 : 0.3], [0.46 + i * 0.04, i ? 0.56 : 0.66]]);
        piernasEn(pu, dy, [pie(0), pie(1)], [pista(t, [[0.1, 0], [0.3, 0.34], [0.48, 0.02], [0.58, 0.11], [0.7, 0.02]]), pista(t, [[0.16, 0], [0.38, 0.24], [0.54, 0.02], [0.64, 0.07], [0.76, 0.02]])], [pista(t, [[0, -0.34], [0.46, -0.9]]), pista(t, [[0, 0.1], [0.52, -0.8]])]);
        const lomo = pista(t, [[0, -0.38], [0.09, -0.46, 0], [0.3, -0.5, 0], [0.46, -0.04, 1.5], [0.58, 0.14, 0], [0.82, -0.12, 0], [1.1, -0.04]]);
        pu.torso.rotation.set(lomo, 0, pista(t, [[0, -0.11], [0.3, -0.05], [0.6, 0.02]]));
        pu.cab.rotation.set(pista(t, [[0, 0.24], [0.14, 0.3], [0.32, -0.22, 0], [0.5, 0.34, 0], [0.68, -0.08, 0], [0.95, 0.04]]), 0.1 + 0.28 * resorte(t, W(0, 9) - 0.02, { rebote: 0.06, dur: 0.6 }), 0.11 * mira);
        caraEn(pu, t, [[0, 'esfuerzo'], [0.1, 'sorpresa', { dur: 0.16 }], [0.7, 'preocupada'], [1.34, 'puchero']], { mira: [lerp(-0.4, 0, suave(W(0, 9) - 0.2, W(0, 9) + 0.1, t)), 0.05] });
        arrastrar(pu, t, { av: tt => -pista(tt, [[0.08, 0], [0.44, 0.55]]), alto: tt => pista(tt, [[0.2, 0], [0.44, -0.55, -3], [0.55, -0.46, 0], [0.66, -0.52]]) });
        vivo(pu, t, { semilla: 3, cuanto: 1.6 * suave(0.8, 1.2, t) }); pu.g.updateMatrixWorld(true);
        const aire = 0.014 * Math.sin((t - 0.9) * 2.6) * suave(0.9, 1.3, t);
        const mano = pu.torso.localToWorld(V(pista(t, [[0.1, -0.02], [0.9, 0.02]]), pista(t, [[0, 0.4], [0.1, 0.38], [0.34, 0.86, 0], [0.62, 0.2, 0], [0.74, 0.28, 0], [0.95, 0.2]]) + aire, pista(t, [[0.1, 0.62], [0.34, 0.44], [0.7, 0.55]])));
        cor.g.visible = true; cor.cortar(c); punos(mano, enCaja(0.55, 1.64, 0.6), { tension: 0.85 });
        return { ov: t + 0.9 < 2.3 ? [{ tipo: 'gancho' }] : [], sub: 0.58, luzCara: { p: [-0.5, 3.5, 6], a: [1.1, 1.4, 1.4], i: 24 } };
      } },

    { id: 'a1a', en: [1, 0], cam: [{ p: [0, 6.0, 17.6], l: [0, 2.6, -1], f: 36 }, { p: [0, 5.6, 15.8], l: [0, 2.65, -1], f: 36 }],
      pose: ({ t }) => {
        fiesta.visible = true; ma.sinTaza();
        // cada uno con su risa: hombros que suben y bajan de a tandas, a su ritmo
        const risa = (tt, f, hz) => Math.abs(Math.sin(tt * hz + f)) * (0.35 + 0.65 * suave(-0.5, 0.6, Math.sin(tt * 2.1 + f * 1.9)));
        const G = [[pa, -2.4, -0.3, 0.2, 0.4, 4.3, 1], [ma, 2.35, -0.2, -0.22, 2.3, 5.1, 3], [to, -0.95, 0.5, 0.08, 1.1, 4.4, 5], [pu, 0.8, 0.7, -0.08, 3.6, 5.5, 7]];
        for (const [p, x, z, ry, f, hz] of G) { const r = risa(t, f, hz); p.g.visible = true; p.g.position.set(x, 0, z); p.g.rotation.y = ry; p.torso.position.y += 0.045 * r; p.torso.rotation.x = -0.07 * risa(t - 0.07, f, hz); p.cab.rotation.set(-0.11 * risa(t - 0.14, f, hz), 0, 0.05 * Math.sin(t * 1.9 + f)); p.brazos.forEach((b, i) => suma(p, i, [0, 0.07 * risa(t - 0.09 - i * 0.04, f, hz), 0.02 * Math.sin(t * 1.6 + f + i)])); }
        pa.cara('sonrisa'); ma.cara('sonrisa'); ma.ojos.forEach(o => o.abrir(1.08)); to.cara('risa'); caraEn(pu, t, [[0, 'risa']]);
        for (const [p, , , , , , s] of G) vivo(p, t, { semilla: s, cuanto: 1.3 });
        // se miran entre ellos
        mirarA(pa, [0.8, 2.3, 0.7], pista(t, [[0.15, 0.15], [0.9, 0.75], [1.7, 0.7], [2.4, 0.25]]));
        mirarA(ma, [-0.95, 2.4, 0.5], pista(t, [[0.5, 0], [1.2, 0.7]]));
        to.cab.rotation.y += pista(t, [[0.3, 0], [0.9, 0.4], [1.5, 0.4], [2.1, -0.25]]);
        pu.cab.rotation.y += pista(t, [[0.1, 0], [0.7, -0.35], [1.4, -0.3], [2.0, 0.2]]);
        dog.g.visible = true; dog.g.position.set(0.05, 0, 1.5); dog.cara('contento'); vivo(dog, t, { semilla: 4 }); dog.menear(t, 1);
        dog.cab.rotation.y += 0.32 * Math.sin(t * 2.4); dog.cab.rotation.x += -0.14 - 0.08 * Math.sin(t * 3.1); dog.cab.rotation.z += 0.14 * pista(t, [[0.6, 0], [1.0, 1], [1.6, 1], [2.0, 0]]); dog.torso.rotation.y += 0.08 * Math.sin(t * 6.3 - 0.5);
        orejas.forEach((o, i) => o.rotation.x = 0.12 * Math.sin(t * 5 - i));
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
        dog.g.visible = true; dog.cara('alerta');
        trotar(dog, t, { desde: [2.6, 0, 0.72], hasta: [1.25, 0, 1.5], t0: 0.5, t1: 1.75 });
        const h = suave(1.55, 2.0, t), sn = Math.sin(t * 2 * Math.PI * 1.8) * h;    // llega y olfatea la etiqueta
        dog.olfatear(0.25 * suave(0.6, 1, k), t);
        dog.cuello.rotation.x += 0.3 * h + 0.045 * sn; dog.cab.rotation.x += 0.08 * h + 0.07 * sn; dog.cab.rotation.z += 0.16 * resorte(t, 1.9, { rebote: 0.15, dur: 0.5 });
        orejas.forEach((o, i) => o.rotation.x += -0.1 * resorte(t, 1.75 + i * 0.07, { rebote: 0.4, dur: 0.4 }));
        dog.cola.rotation.z += 0.55 * h * Math.sin(t * 9); dog.cola.rotation.y += 0.2 * h * Math.sin(t * 9 + 0.7);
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
        const husmea = (1 - salta) * Math.sin(t * 2 * Math.PI * 1.9); dog.cab.rotation.x += 0.09 * husmea; dog.cuello.rotation.x += 0.05 * husmea;
        orejas.forEach((o, i) => o.rotation.x = 0.1 * husmea - 0.3 * pulso(t, 0.5 + i * 0.05, 1.0 + i * 0.05) + 0.35 * cuelga * Math.sin(t * 9 - 1 - i));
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
      pose: ({ t, tg, T: W }) => {
        apagados = 1; foto.estado(5);
        caj(-1.35, 0, 0.1, 0, 0.35); cor.g.visible = true; cor.poner([0.35, 0.08, 1.9], [-1.0, 0.08, 1.1], { tension: 0.6 });
        pu.g.visible = true; pu.g.position.set(0.82, 0, 1.0); pu.g.rotation.y = -0.45; caraEn(pu, t, [[0, 'miedo'], [1.86, 'puchero']], { mira: [0.15, 0] }); hablar(pu, tg, T, 3, 0, 6, { fuerza: 1.55 }); pu.cab.rotation.set(-0.08, 0.15, 0);
        const grita = pulso(t, W(3, 6) - 0.2, W(3, 6) + 0.45);
        pu.torso.rotation.x = 0.1 * grita; pu.cab.rotation.x -= 0.1 * grita;
        pu.brazos[1].poner([0.2, 0.3, 0.32], { curva: 1.4, codo: [0.22, -0.12, -0.04] }); suma(pu, 1, [0, 0.07 * grita, 0]);
        vida(pu, t, 3, 1.2);
        senalar(pu, t, [-1.6, 1.85, 0.7], -0.05, { brazo: 0, mira: false });
        suma(pu, 0, [0, 0.09 * grita + 0.025 * Math.sin(t * 4.2), 0]);
        mirarA(pu, [-1.35, 1.6, 1.6], pista(t, [[0, 0], [0.45, 0.62], [0.95, 0.62], [1.4, 0.05]]));
        const pisa = pulso(t, W(3, 6) - 0.25, W(3, 6) + 0.15);      // pisotón
        piernasEn(pu, -0.03 * pulso(t, W(3, 6) + 0.1, W(3, 6) + 0.5), [0.02, -0.02], [0, 0.17 * pisa]);
        return { sub: 0.815, luzCara: { p: [-1, 4, 6], a: [0.9, 2, 1], i: 24 } };
      } },

    { id: 'a3b', en: [3, 7], cam: [{ p: [0, 3.0, 9.4], l: [0, 2.85, 0], f: 34 }, { p: [0, 3.05, 8.4], l: [0, 2.9, 0], f: 34 }], foto: 0.85,
      pose: ({ t, tg, T: W }) => {
        apagados = 1; const q = W(3, 11);
        ma.g.visible = true; ma.g.position.set(0.15, 0, 0); ma.g.rotation.y = -0.12; ma.mono.visible = true;
        const lado = resorte(t, q - 0.12, { rebote: 0.14, dur: 0.75 });
        caraEn(ma, t, [[0, 'sonrisa'], [q - 0.1, 'confundida']], { mira: [0, -0.08] }); hablar(ma, tg, T, 3, 11, 13); ma.cab.rotation.set(0.04 + 0.05 * pulso(t, 0.1, 0.8), 0, 0.17 * lado);
        ma.torso.rotation.z = -0.035 * resorte(t, q, { rebote: 0.1, dur: 0.8 });
        // la taza acompaña: sube apenas, y al no entender baja y se ladea
        const d = [0.05 * lado, 0.05 * pulso(t, 0, q) - 0.09 * resorte(t, q + 0.02, { rebote: 0.15, dur: 0.7 }) + 0.014 * Math.sin(t * 2), 0.02 * Math.sin(t * 1.5)];
        ma.taza.position.add(V(...d)); ma.taza.rotation.z = -0.13 * resorte(t, q + 0.05, { rebote: 0.2, dur: 0.7 }); [0, 1].forEach(i => suma(ma, i, d));
        vivo(ma, t, { semilla: 5, cuanto: 1.2 });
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
      pose: ({ t }) => {
        pu.g.visible = true;
        caraEn(pu, t, [[0, 'preocupada'], [0.95, 'bocanada', { dur: 0.15 }], [1.3, 'preocupada']]);
        caminar(pu, t, { desde: [-0.25, 0, -3.0], hasta: [-0.05, 0, 1.15], t0: -0.4, t1: 1.72, brio: 1 });
        vivo(pu, t, { semilla: 2, cuanto: 1.5 * suave(1.7, 2.0, t) });
        return { sub: 0.8, on: 1, expo: 1.3, luzCara: { p: [0.5, 4, 6], a: [0, 1.8, 0.5], i: 24 } };
      } },

    { id: 'a6b', en: [6, 8], cam: [{ p: [-1.6, 7.2, 9.2], l: [0.2, 1.3, -1.4], f: 38 }, { p: [-1.2, 6.4, 8.2], l: [0.2, 1.3, -1.4], f: 38 }], esc: 'vac',
      pose: ({ t, T: W }) => {
        caraEn(puV, t, [[0, 'neutra', { mira: [0.22, -0.2] }], [0.2, 'sorpresa', { mira: [-0.2, -0.25] }], [0.8, 'preocupada']]);
        // entra un paso, se asoma con la cabeza primero y, al ver que no hay nada, se le caen los hombros
        const asoma = resorte(t, 0.15, { rebote: 0.1, dur: 0.9 }), cae = resorte(t, W(6, 11) - 0.1, { rebote: 0.18, dur: 0.9 }), paso = suave(0, 0.55, t);
        puV.g.position.set(1.85, 0, lerp(-4.12, -3.9, paso)); puV.g.rotation.y = -0.25;
        piernasEn(puV, -0.03 * asoma * (1 - cae), [lerp(-0.14, 0.16, paso), lerp(0.08, -0.14, paso)], [0.13 * pulso(t, 0, 0.55), 0]);
        puV.torso.rotation.set(0.22 * asoma - 0.08 * cae, -0.3 * pista(t, [[0.5, 0], [1.2, 1], [1.8, 0.2]]), -0.14 * asoma + 0.1 * cae); puV.torso.position.y -= 0.07 * cae;
        puV.cab.rotation.set(0.04 + 0.2 * cae, -0.15 - 0.32 * pista(t, [[0.3, 0], [0.8, 1], [1.5, -0.6], [2.2, 0]]), 0.14 * asoma * (1 - cae) + 0.08 * cae);
        puV.brazos.forEach((b, i) => { const s = i ? 1 : -1; suma(puV, i, [-s * 0.07 * cae, -0.09 * cae, 0.05 * asoma - 0.03 * cae]); });
        vida(puV, t, 6, 1.2);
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
        pa.g.visible = !sin; pa.g.position.set(1.25, 0, -1.3); pa.g.rotation.y = -0.25; pa.cab.rotation.set(0.26, 0, 0); pa.cara('neutra'); pa.ojos.forEach(o => o.mirar(lerp(-0.2, 0.2, suave(0.1, 1.0, t)), -0.25));
        libro.visible = !sin;
        const pasa = suave(0.28, 0.85, t); pagina.rotation.z = Math.PI * pasa; pagina.position.y = 0.045 + 0.02 * Math.sin(Math.PI * pasa);
        const hoja = V(Math.cos(Math.PI * pasa) * 0.4, 0.04 + Math.sin(Math.PI * pasa) * 0.4, 0.1).applyEuler(libro.rotation).add(libro.position);
        pa.brazos[0].poner([-0.5, 0.8, 0.8], { curva: 0.9, codo: [-0.3, -0.25, 0], dir: [0.9, 0.1, 0.45] });
        const va = pulso(t, 0.05, 1.15);
        pa.brazos[1].poner(V(0.5, 0.8, 0.8).lerp(hoja, clamp(va * 1.3)), { curva: 0.9, codo: [0.3, -0.25, 0], dir: [-0.9, 0.1, 0.45] });
        pa.cab.rotation.y = 0.1 * pista(t, [[0.2, -1], [0.9, 1]]);
        vivo(pa, t * 1.4, { semilla: 8, cuanto: 1.5 });
        const luz = t > corte && t < corte + 0.22;
        return { sub: 0.8, apert: 3.2, frontal: luz ? 0.05 : 1, azul: luz ? 0.9 : 0.15, expo: luz ? 0.5 : 0.85, luzCara: { p: [-1, 4, 6], a: [0, 2, 1.5], i: luz ? 0 : 16 } };
      } },

    { id: 'a8a', en: [8, 0], cam: [{ p: [1.3, 3.9, 10.0], l: [0.15, 1.6, -0.6], f: 38 }, { p: [0.8, 3.4, 8.6], l: [0.05, 1.75, -1.0], f: 38 }], esc: 'rop', foto: 0.3,
      pose: ({ t }) => {
        // empuja la caja (hasta 1.2 s) -> se aparta del recorrido de las puertas -> las cierra con las manos desde afuera -> llave con la muñeca
        const caminoCaja = tt => pista(tt, [[0.1, 0.8, 0], [0.45, 0.16, -1.6], [0.62, -0.06, -1.3], [0.9, -0.74, -2.2], [1.02, -0.98, -1.9], [1.3, -1.7, 0]]);
        const bz = caminoCaja(t);
        const cierraEn = tt => suave(1.45, 1.93, tt), anguloEn = tt => 2.0 * (1 - cierraEn(tt));
        const cierra = cierraEn(t), ang = anguloEn(t), llega = suave(1.78, 2.05, t), gira = pista(t, [[1.98, 0], [2.06, -0.18, 0], [2.24, 1.05, 0], [2.32, 1]]);
        const envite = pulso(t, 0.1, 0.65) + pulso(t, 0.65, 1.2);
        boxR.g.position.set(-0.1, 0, bz); boxR.g.scale.setScalar(0.85); boxR.abrir(0); boxR.respirar(t);
        boxR.g.rotation.x = -0.022 * envite * (1 - suave(1.1, 1.25, t));      // la caja cede: se cabecea con cada envite
        hojas.forEach(({ h, s }) => h.rotation.y = s * ang);
        llave.visible = llega > 0.5; llave.rotation.z = -1.5 * gira;
        // recorrido del cuerpo: detrás de la caja -> atrás y al centro (fuera de las hojas) -> sigue a las hojas -> a la llave
        const cuerpo = tt => {
          const sale = suave(1.14, 1.62, tt), th = anguloEn(tt), lg = suave(1.74, 2.18, tt);
          const x = lerp(lerp(0.88, 0.34, sale), 1.02, lg);
          const sigue = lerp(0.6 + 0.85 * Math.sin(Math.min(th, 1.45)), 0.36, suave(1.85, 2.05, tt));
          const z = lerp(caminoCaja(tt) + 1.73, sigue, sale);
          const ry = lerp(lerp(Math.PI + 0.75, Math.PI, sale), 3.78, lg);
          return { x, z, ry };
        };
        const { x, z, ry } = cuerpo(t);
        puR.g.position.set(x, 0, z); puR.g.rotation.y = ry;
        // pasos: cada pie queda clavado donde pisa; solo se mueve cuando se levanta
        const nominal = (i, tt) => { const c = cuerpo(tt), lx = i ? 0.21 : -0.21, lz = 0.04 + (i ? -0.1 : 0.1) * (1 - suave(1.2, 1.5, tt)); return [c.x + lx * Math.cos(c.ry) + lz * Math.sin(c.ry), c.z - lx * Math.sin(c.ry) + lz * Math.cos(c.ry)]; };
        const pasos = [[[0.18, 0.36, 0.54], [0.44, 0.62, 0.8], [0.72, 0.9, 1.04], [0.98, 1.12, 1.18], [1.14, 1.3, 1.38], [1.38, 1.54, 1.62], [1.6, 1.74, 1.76], [1.8, 1.94, 1.97], [2.02, 2.16, 2.3]], [[0.3, 0.49, 0.66], [0.58, 0.76, 0.92], [0.86, 1.02, 1.14], [1.08, 1.22, 1.28], [1.26, 1.42, 1.5], [1.49, 1.65, 1.7], [1.72, 1.86, 1.88], [1.91, 2.05, 2.09], [2.12, 2.24, 2.3]]];
        const pies = pasos.map((l, i) => { let p = nominal(i, 0), alto = 0;
          for (const [a, b, meta] of l) { if (t <= a) break; const q = nominal(i, meta), u = suave(a, b, t); if (t < b) alto = 0.17 * Math.sin(Math.PI * clamp((t - a) / (b - a))) ** 2; p = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; }
          return { x: p[0] - x, z: p[1] - z, alto }; });
        const esc = puR.g.scale.x, adelante = pies.map(p => (p.x * Math.sin(ry) + p.z * Math.cos(ry)) / esc), costado = pies.map(p => (p.x * Math.cos(ry) - p.z * Math.sin(ry)) / esc);
        const empuja = 1 - suave(1.15, 1.45, t);
        // la cadera baja lo justo para que la pierna llegue al pie (nunca se despega) y se abre hacia el costado
        const ladoR = costado.map((c, i) => c - (i ? 0.21 : -0.21)), L = puR.patas[0].largo;
        const llegaPie = Math.min(...pies.map((p, i) => p.alto / esc + Math.sqrt(Math.max(0.12, L * L - adelante[i] ** 2 - ladoR[i] ** 2)) - L));
        const dy = Math.min(-0.11 * empuja - 0.02 * envite - 0.02, llegaPie);
        puR.g.position.y += dy * esc;
        puR.patas.forEach((p, i) => { const alto = pies[i].alto / esc, h = L - alto + dy, hp = Math.hypot(h, ladoR[i]);
          p.cadera.rotation.order = 'ZXY'; p.poner(adelante[i], alto - (hp - h), 0, dy);      // la pierna se abre de costado y el tobillo queda dentro del pie
          p.cadera.rotation.z = Math.atan2(ladoR[i], h); p.pie.position.x = costado[i]; p.pie.position.y += hp - h; });
        puR.torso.rotation.set(0.04 + 0.2 * empuja + 0.035 * envite, -0.08 * empuja, 0);
        puR.cab.rotation.set(-0.12 * empuja, lerp(1.38, 1.25, suave(1.8, 2.05, t)), 0); caraEn(puR, t, [[0, 'esfuerzo'], [1.92, 'alivio']], { mira: [0.25, 0] });
        arrastrar(puR, t, { av: tt => pista(tt, [[0.12, 0], [0.6, 0.6], [1.2, 1.3]]) * 0.4 });
        puR.g.updateMatrixWorld(true);
        const hombro = (i) => puR.torso.localToWorld(V((i ? 1 : -1) * 0.26, 0.66, 0));
        const dirT = (w) => w.clone().applyQuaternion(puR.torso.getWorldQuaternion(new THREE.Quaternion()).invert()).toArray();
        [0, 1].forEach(i => {
          const s = i ? -1 : 1, th = Math.min(ang, 1.25);                    // mano 0: hoja derecha; mano 1: hoja izquierda
          const enCaja = V(i ? 0.08 : 0.44, i ? 0.98 : 0.86, bz + 0.85);
          const lista = V(x + s * 0.45, 1.35, z - 0.5);
          const enHoja = V(s * (1.3 - 1.15 * Math.cos(th)) + s * 0.25 * Math.sin(th), 1.6, -0.62 + 1.15 * Math.sin(th) + 0.32 * Math.cos(th));
          const fin = enCaja.lerp(lista, suave(1.18, 1.42, t)).lerp(enHoja, suave(1.54, 1.74, t));
          if (i && llega > 0) fin.lerp(llave.position.clone().add(V(0.02, -0.02, 0.16)), llega);
          const h = hombro(i), dv = fin.clone().sub(h), tope = lerp(1.15, 0.9, llega); if (dv.length() > tope) fin.copy(h).add(dv.setLength(tope));
          const enLlave = i ? llega : 0;
          puR.brazos[i].poner(local(puR.torso, fin), { curva: lerp(0.12, 0.9, enLlave), codo: [(i ? 1 : -1) * 0.2, -0.16, 0], dir: dirT(V(0, 1, -0.25).lerp(V(0, 0, -1), enLlave).normalize()), giro: enLlave * (0.4 - 1.9 * gira) }); });
        return { sub: 0.8, expo: 1.2 };
      } },

    { id: 'a8b', en: [8, 8], cam: [{ p: [0, 3.0, 11.4], l: [0.1, 1.9, 0], f: 37 }, { p: [0.3, 2.7, 9.8], l: [0.25, 1.8, 0], f: 37 }], foto: 0.8,
      pose: ({ t, T: W }) => {
        const freno = W(8, 10) - 0.05; apagados = 3; foto.estado(2);
        caj(1.1, 0, -0.3, 0.14 * suave(freno + 0.3, freno + 0.9, t), -0.3);
        pu.g.visible = true;
        caraEn(pu, t, [[0, 'aliviada'], [freno, 'sorpresa', { dur: 0.15 }], [freno + 0.4, 'miedo']], { mira: [0.25, 0] });
        caminar(pu, t, { desde: [-1.45, 0, -0.85], hasta: [-0.72, 0, 1.45], t0: -0.25, t1: freno });
        if (t >= freno + 0.22) retroceder(pu, t, freno + 0.22, { paso: 0.34 });
        vivo(pu, t, { semilla: 4, cuanto: 1.5 * suave(freno + 0.5, freno + 0.8, t) });
        return { sub: 0.8, frontal: 0.75, azul: 0.3, expo: 0.9, luzCara: { p: [1.5, 4, 6], a: [-0.6, 2, 1], i: 22 } };
      } },

    { id: 'a9a', en: [9, 0], cam: [{ p: [0, 3.3, 11.0], l: [0, 2.25, 0], f: 37 }, { p: [0, 3.2, 10.0], l: [0, 2.25, 0], f: 37 }], foto: 0.4,
      pose: ({ t, tg }) => {
        apagados = 3; foto.estado(2);
        mes.visible = platos.visible = true; mes.position.set(0, 0, 1.1);
        pu.g.visible = true; pu.g.position.set(-1.55, 0, 0.4); pu.g.rotation.y = 0.75; caraEn(pu, t, [[0, 'preocupada'], [1.12, 'desconfiada']], { mira: [0.3, 0.3] }); hablar(pu, tg, T, 9, 0, 2); pu.cab.rotation.set(-0.22, 0.1, 0);
        agarrada(pu, t);
        // la impostora, a propósito casi inmóvil: solo gira la cabeza, demasiado parejo
        ma.g.visible = true; ma.g.position.set(1.3, 0, 0); ma.g.rotation.y = -0.8; ma.mono.visible = true; ma.sinTaza(); ma.cara('neutra'); ma.respirar(0);
        const g = suave(0.45, 2.15, t); ma.cab.rotation.set(0.13 * g, -0.42 * g, 0);
        return azulFrio({ sub: 0.8, expo: 0.92, luzCara: { p: [-1, 5, 6], a: [0, 2.3, 0.3], i: 34, color: 0xd8e0ff }, borde: [{ p: [-1.2, 2.8, 2.4], i: 7, color: 0xffcfae }, { p: [3, 3.5, -0.8], i: 7 }] });
      } },

    { id: 'a9b', en: [9, 6], cam: [{ p: [0.3, 3.45, 11.8], l: [0.3, 3.1, 0], f: 36 }, { p: [0.5, 3.3, 10.4], l: [0.45, 2.95, 0], f: 36 }],
      pose: ({ t, tg }) => {
        apagados = 3; foto.estado(2);
        pu.g.visible = true; pu.g.position.set(-0.9, 0, 0.8); pu.g.rotation.y = 0.45; caraEn(pu, t, [[0, 'preocupada']], { mira: [0.3, 0.2] }); pu.cab.rotation.set(-0.15, 0, 0);
        agarrada(pu, t + 2.3);
        ma.g.visible = true; ma.g.position.set(1.45, 0, 0.3); ma.g.rotation.y = -0.1; ma.mono.visible = true; ma.sinTaza(); caraEn(ma, t, [[0, 'fija']]); hablar(ma, tg, T, 9, 6, 10, { fuerza: 0.4 }); ma.respirar(0); ma.cab.rotation.set(0.02, 0, lerp(-0.1, -0.27, suave(0, 1.5, t)));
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
        // traga saliva: suben los hombros, baja el mentón y suelta despacio
        const hombros = pista(t, [[0.55, 0], [0.92, 1], [1.05, 0.95], [1.42, 0.35]]);
        pu.torso.position.y += 0.07 * hombros; pu.cab.rotation.set(0.1 * pulso(t, 0.72, 1.12) - 0.02, 0, 0); pu.cab.position.y = 1.42 - 0.04 * hombros;
        pu.brazos.forEach((b, i) => suma(pu, i, [-(i ? 1 : -1) * 0.08 * hombros, 0.09 * hombros, 0.05 * hombros]));
        vida(pu, t, 3, 1.4);
        ma.g.visible = true; ma.g.position.set(-0.66, -0.12, 1.05); ma.g.rotation.y = 0.12; ma.mono.visible = true; ma.sinTaza(); ma.cara('quieta'); ma.cab.rotation.set(0.06, 0, -0.14);
        return azulFrio({ sub: 0.8, apert: 3.2, expo: 0.92, luzCara: { p: [-0.5, 4, 7], a: [-0.1, 2.6, 1.6], i: 30, color: 0xd8e0ff }, borde: [{ p: [-2.6, 3.6, 0], i: 7 }] });
      } },

    // la caja se sacude y sale el brazo de la mamá real
    { id: 'a11a', en: [11, 0], cam: [{ p: [0, 3.9, 9.6], l: [0, 1.9, 0], f: 34 }, { p: [0.1, 3.6, 8.2], l: [0.1, 1.95, 0], f: 34 }], foto: 0.92,
      pose: ({ t, T: W }) => {
        apagados = 4; foto.estado(1);
        const q = W(11, 5) - 0.1, abre = resorte(t, q, { rebote: 0.12, dur: 0.3 }), sale = t > q + 0.04 ? resorte(t, q + 0.04, { rebote: 0.16, dur: 0.5 }) : 0;
        // dos golpes desde adentro: la caja se levanta sobre un borde, cae con peso y rebota
        const giro = pista(t, [[0.12, 0], [0.34, 0.11, 0], [0.55, -0.012, 0], [0.64, 0.008, 0], [0.72, 0], [0.94, -0.13, 0], [1.16, 0.016, 0], [1.26, -0.008, 0], [1.36, 0]]);
        caj(Math.sign(giro) * 1.05 * (1 - Math.cos(giro)), Math.abs(Math.sin(giro)) * 1.05, 0, clamp(0.1 * pulso(t, 0.2, 0.55) + 0.14 * pulso(t, 0.8, 1.18) + 0.62 * abre), -0.15, 1.1);
        box.g.rotation.z = giro; box.g.updateMatrixWorld(true);
        box.dientes(1);
        if (sale > 0.02) { // el brazo sale con impulso, la mano cae sobre el borde y los dedos se agarran de a uno
          box.paso(0.34, 0.3); agarre.ver(true); agarre.poner([lerp(-0.1, 0.42, sale), lerp(1.55, 1.96, sale) + 0.2 * pulso(t, q + 0.04, q + 0.42), lerp(0.1, 0.84, sale)], { curva: 0.15, codo: [-0.02, 0.6 * clamp(sale), -0.05], dir: [0.12, -0.3, 1] });
          for (let i = 0; i < 5; i++) agarre.mano.curvar(i, lerp(0.05, 0.95, resorte(t, q + 0.34 + (4 - i) * 0.09, { rebote: 0.2, dur: 0.22 }))); }
        return azulFrio({ sub: 0.8, expo: 0.95, luzCara: { p: [-2, 5, 6], a: [0.2, 1.9, 0.8], i: 34, color: 0xc4d4ff }, borde: [{ p: [2.6, 3, -0.5], i: 8 }] });
      } },

    // adentro: la mamá REAL (sin moño) señala hacia afuera
    { id: 'a11b', en: [11, 7], esc: 'adentro', cam: [{ p: [0, 3.2, 5.7], l: [0, 3.05, 0], f: 33 }, { p: [0, 3.2, 5.25], l: [0, 3.07, 0], f: 33 }], foto: 0.6,
      pose: ({ t, tg }) => {
        const e = resorte(t, 0.14, { rebote: 0.16, dur: 0.6 }), junta = pulso(t, 0, 0.3), mas = suave(0.95, 1.6, t);
        mr.g.position.set(-0.08, 0, 0); mr.g.rotation.set(0, 0.02, 0); mr.torso.rotation.set(0.11 * e + 0.04 * mas - 0.05 * junta, -0.1 * e, 0); mr.respirar(t * 2.4); mr.cab.rotation.set(0.05 - 0.05 * e, 0.05 * Math.sin(t * 3.4), 0.07); caraEn(mr, t, [[0, 'terror']], { mira: [0.05, -0.05] }); hablar(mr, tg, T, 11, 7, 10, { fuerza: 1.7 });
        mr.brazos[0].poner([-0.6, 0.06 * e, 0.1 + 0.18 * e], { curva: 0.5, codo: [-0.15, 0, -0.1] });
        // toma impulso y estira la mano abierta hacia afuera, hacia nosotros
        const m = mr.brazos[1]; m.mano.g.scale.setScalar(lerp(0.95, 1.14, clamp(e)));
        m.poner([lerp(0.52, 0.65, e), lerp(0.18, 0.6, e) - 0.05 * junta + 0.03 * mas, lerp(0.42, 0.94, e) - 0.12 * junta + 0.1 * mas], { curva: lerp(0.7, 0.05, clamp(e)), codo: [0.3, -0.3, 0], dir: [-0.12, 1, 0.08] });
        return { sub: 0.8, expo: 0.6, apert: 1.4, ov: [{ tipo: 'globo', txt: '¡Esa no soy yo!', at: V(-0.5, 3.98, 0.5), desde: t }] };
      } },

    // Pulga se da vuelta: la impostora, alta y oscura, en contrapicado
    { id: 'a12a', en: [12, 0], cam: [{ p: [0.2, 1.35, 8.8], l: [0, 2.7, 0], f: 37 }, { p: [0.2, 1.3, 7.8], l: [0, 2.8, 0], f: 37 }], foto: 0.85,
      pose: ({ t, T: W }) => {
        apagados = 5; foto.estado(1);
        const q = W(12, 1) - 0.1, A = -0.25, B = 2.75;
        const cabeza = pista(t, [[q, A], [q + 0.4, B]]), hombros = pista(t, [[q + 0.1, A], [q + 0.58, B]]);
        // tres pasitos: cada pie gira solo mientras está en el aire
        const f = [pista(t, [[q + 0.18, A], [q + 0.36, 0.95, 0], [q + 0.54, 0.95, 0], [q + 0.72, B]]), pista(t, [[q + 0.36, A], [q + 0.54, 1.85, 0], [q + 0.72, 1.85, 0], [q + 0.88, B]])];
        const alto = [0.14 * (pulso(t, q + 0.18, q + 0.36) + pulso(t, q + 0.54, q + 0.72)), 0.14 * (pulso(t, q + 0.36, q + 0.54) + pulso(t, q + 0.72, q + 0.88))];
        const ry = (f[0] + f[1]) / 2;
        pu.g.visible = true; pu.g.position.set(-0.8, 0, 1.9); pu.g.rotation.y = ry;
        caraEn(pu, t, [[0, 'preocupada'], [0.62, 'sorpresa', { dur: 0.16 }], [1.12, 'miedo']], { mira: [0.4 * pulso(t, q - 0.2, q + 0.5), 0.1] });
        piernasEn(pu, -0.03 * pulso(t, q + 0.82, q + 1.15), [0, 0], alto);
        pu.patas.forEach((p, i) => { const v = V((i ? 1 : -1) * 0.21, 0, 0.07).applyAxisAngle(V(0, 1, 0), f[i] - ry); p.pie.position.x = v.x; p.pie.position.z = v.z; p.pie.rotation.y = f[i] - ry + (i ? 1 : -1) * 0.12; });
        pu.torso.rotation.set(-0.08 * resorte(t, q + 0.55, { rebote: 0.2, dur: 0.6 }), clamp(hombros - ry, -0.7, 0.7), 0);
        pu.cab.rotation.set(-0.2 * suave(q, q + 0.8, t), clamp(cabeza - ry - pu.torso.rotation.y, -0.8, 0.8), 0);
        arrastrar(pu, t, { av: () => 0, lado: tt => 0.12 * pista(tt, [[q + 0.1, 0], [q + 0.6, 1]]) });
        vida(pu, t, 3, suave(q + 0.8, q + 1.1, t) * 1.3 + (1 - suave(0, q, t)) * 1.3);
        ma.g.visible = true; ma.g.position.set(0.35, 0, -0.2); ma.g.scale.setScalar(1.18); ma.g.rotation.y = -0.12; ma.mono.visible = true; ma.sinTaza(); ma.respirar(0); ma.cara('fija'); ma.cab.rotation.set(0.2, 0, -0.05);
        return azulFrio({ sub: 0.8, expo: 0.98, frontal: 0.75, luzCara: { p: [-2.2, 2.2, 4.5], a: [0.35, 3.6, 0], i: 20, color: 0xc4d4ff }, borde: [{ p: [2.4, 4.6, -1.2], i: 11 }, { p: [-2.4, 4.2, -1.0], i: 9, color: 0xff7a40 }] });
      } },

    // le ofrece la etiqueta; en el silencio la sonrisa se estira hasta ser la boca de la caja
    { id: 'a12b', en: [12, 7], cam: [{ p: [0, 2.75, 8.6], l: [0, 2.55, 0.3], f: 33 }, { p: [0, 2.95, 6.3], l: [0, 2.85, 0.3], f: 33 }], foto: 0.97,
      pose: ({ t, tg, T: W, d }) => {
        apagados = 5; foto.estado(0);
        const fin = W(12, 10, true), k = suave(fin + 0.08, Math.min(d - 0.25, fin + 1.0), t), incl = suave(0.05, 1.9, t);
        ma.g.visible = true; ma.g.position.set(0, 0, 0); ma.g.rotation.y = 0; ma.mono.visible = true; ma.sinTaza();
        ma.respirar(Math.min(t, fin)); ma.torso.rotation.x = 0.13 * incl; ma.cab.rotation.set(-0.02 * incl, 0, -0.1 * (1 - k));
        // habla con sonrisa tierna (igual a la impostora con k 0) y después se transforma como siempre
        if (k > 0) ma.cara('impostora', [0, 0], k); else { ma.cara('neutra'); caraEn(ma, t, [[0, 'tierna']]); hablar(ma, tg, T, 12, 7, 10, { fuerza: 0.85 }); }
        ma.g.updateMatrixWorld(true);
        const mano = V(0, 2.04, 1.0 + 0.12 * incl);
        ma.brazos.forEach((b, i) => { const s = i ? 1 : -1; b.poner(local(ma.torso, mano.clone().add(V(s * 0.57, -0.08, 0))), { curva: 1.0, codo: [s * 0.2, -0.25, -0.1], dir: [-s * 0.95, 0, 0.3] }); });
        et(0, 2.14, 1.12 + 0.12 * incl, 0.52, 0.04 * Math.sin(Math.min(t, fin) * 2)); tag.nombre('PULGA');
        return azulFrio({ sub: 0.63, subHasta: fin + 0.08, expo: 0.9, luzCara: { p: [-1.4, 3.6, 5.5], a: [0, 2.8, 0.3], i: 20, color: 0xd0d8ff }, borde: [{ p: [2.4, 3.8, -0.8], i: 9 }, { p: [-2.4, 3.2, -0.6], i: 7, color: 0xff8a50 }] });
      } },

    // otra vez normal y tierna: el moño es la pista
    { id: 'a13a', en: [13, 0], cam: [{ p: [0, 3.3, 8.8], l: [0, 3.25, 0], f: 34 }, { p: [0, 3.3, 8.0], l: [0, 3.27, 0], f: 34 }], foto: 0.6,
      pose: ({ t }) => {
        apagados = 5; foto.estado(0);
        ma.g.visible = true; ma.g.position.set(0, 0, 0); ma.g.rotation.y = -0.08; ma.mono.visible = true; ma.sinTaza(); ma.cara('sonrisa'); ma.ojos.forEach(o => o.abrir(1.08)); ma.respirar(0); ma.cab.rotation.set(0.04, 0, 0.2 * suave(0.15, 1.5, t));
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
