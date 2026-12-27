// 124 EL SILBÓN. Si lo oís lejos, ya está en tu puerta. Pulga y Coco (con un hueso en la boca desde el cuadro 1)
import { THREE, V, clamp, lerp, suave } from '../lib/base.js';
import { rancho } from '../lib/set_rancho.js';
import { llano } from '../lib/set_llano.js';
import { silbon, ala, manoSilbon } from '../lib/silbon.js';
import { filaHuesos, huesosRodando, cartelNumero, hueso, farolMano, figura, matSilueta } from '../lib/props_silbon.js';
import { pulga } from '../lib/reparto.js';
import { coco } from '../lib/familia.js';
import { textura } from '../lib/materiales.js';
import { cortes, camara, avance, parpadeo, ant, mundo } from '../lib/episodio.js';
import { rostro, caraEn, hablar } from '../lib/caras.js';
import { pista, sigue, resorte, vivo, articular, caminar, trotar } from '../lib/movimiento.js';

export default async function (T) {
  const cam = new THREE.PerspectiveCamera(34, 9 / 16, 0.1, 140);
  const sc = new THREE.Scene(), ex = new THREE.Scene();      // interior y llano
  const set = rancho(sc), campo = llano(ex);
  const pu = articular(pulga()), co = coco(); sc.add(pu.g, co.g); rostro(pu);

  // Silbón: entero en el llano, otro que se aleja por la ventana, sombrero+hombros y manos
  const sil = silbon(); ex.add(sil.g);
  const lejos = silbon(); sc.add(lejos.g);
  const al = ala(); sc.add(al.g);
  const manos = [0, 1].map(() => manoSilbon()), ofrece = manoSilbon({ tam: 1.1, largo: 1.5, dedos: 2.0, gruesa: true }); sc.add(manos[0].g, manos[1].g, ofrece.g); [...manos, ofrece].forEach(m => m.g.pj = null);   // sin cabeza: que `ep.py fluidez` no las mida

  // huesos en la puerta
  const fila = filaHuesos({ ancho: 2 }); sc.add(fila.g); fila.g.position.set(1.57, 0, -1.6);
  // la marca del hueso que falta, en la tierra: misma forma y medida que el de Coco
  const marca = new THREE.Group(); sc.add(marca); marca.position.set(1.57 + fila.hueco.x, 0, -1.6);
  for (const [color, gordo, y] of [[0xb08a6c, 1.24, 0.006], [0x0d0705, 1, 0.013]]) { const h = hueso({ largo: 0.66, r: 0.085, mat: new THREE.MeshBasicMaterial({ color }) }); h.scale.set(0.96 + 0.08 * (gordo - 1) * 4, 0.04, gordo); h.position.y = y; marca.add(h); }
  const rueda = huesosRodando({ n: 4, desde: -0.75 }); sc.add(rueda.g); rueda.g.position.set(2.05, 0, -2.6);
  const carteles = [['203', 8], ['204', 9], ['205', 10]].map(([n, lugar], j) => { const c = cartelNumero(n); sc.add(c.g); c.g.position.set(1.57 + fila.x(lugar), j === 1 ? 0.2 : 0.03, j === 1 ? -0.98 : -0.9); c.g.rotation.x = -0.75; c.g.scale.setScalar(1.12); return c; });
  const suelto = hueso({ largo: 0.66, r: 0.085 }); sc.add(suelto);

  // ---------- patio (otra copia del llano, con el rancho donde haga falta) ----------
  const pa = new THREE.Scene(), patio = llano(pa, { patio: true });
  const farol = farolMano(); pa.add(farol.g);
  const puerta9 = new THREE.Group(); puerta9.position.set(-2.1, 0.012, 3.62); pa.add(puerta9);   // mismas coordenadas que la puerta de adentro
  // figuras del recuerdo
  const abuelo = figura({ alto: 1.12, barba: true }), joven = figura({ alto: 0.95, rodillas: 1, sombrero: false }); pa.add(abuelo.g, joven.g);
  const negro = matSilueta();
  const perro = coco(); perro.g.traverse(m => { if (m.isMesh) m.material = negro; }); perro.g.pj = null; pa.add(perro.g);
  const cuero = new THREE.MeshStandardMaterial({ color: 0x140806, roughness: 0.9, emissive: 0x200a04 });
  const vara = new THREE.Mesh(new THREE.BufferGeometry(), cuero), soga = new THREE.Mesh(new THREE.BufferGeometry(), cuero); pa.add(soga); abuelo.torso.add(vara);
  // pasto suelto que se abre o se sacude al paso de algo
  const gbri0 = new THREE.ConeGeometry(0.04, 1, 4); gbri0.translate(0, 0.5, 0);
  const mmata2 = new THREE.MeshStandardMaterial({ color: 0x9ccaa0, emissive: 0x16342c, roughness: 0.85 });
  const volcados = Array.from({ length: 7 }, () => { const h = hueso({ largo: 0.6, r: 0.085 }); pa.add(h); return h; });
  const sendero = new THREE.Group(); pa.add(sendero);
  const hojitas = Array.from({ length: 40 }, (_, i) => { const g = new THREE.Group(), r = n => (Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453 % 1 + 1) % 1;
    for (let j = 0; j < 9; j++) { const b = new THREE.Mesh(gbri0, mmata2); b.rotation.set((r(j) - .5) * .5, 0, (j - 4) * .11); b.scale.set(1.4, 1.1 + 0.7 * r(j + 20), 1.4); g.add(b); }
    sendero.add(g); return { g, lado: i % 2 ? 1 : -1, n: Math.floor(i / 2) / 19, r: r(3) }; });
  // fila de matas de x0 a x1 (z0 a z1); abre(n) 0..1 cuánto está doblada la mata n
  const matasEn = ([x0, z0], [x1, z1], t, abre) => { sendero.visible = true; hojitas.forEach(q => { const a = abre(q.n); q.g.position.set(x0 + (x1 - x0) * q.n + q.lado * (0.25 + 0.25 * a + 0.3 * q.r), 0, z0 + (z1 - z0) * q.n + 0.3 * q.r); q.g.rotation.z = -q.lado * 0.95 * a + 0.06 * Math.sin(t * 2.1 + q.n * 9 + q.lado); }); };

  // ---------- poses ----------
  const PI = Math.PI;
  const acecho = (t, k) => { lejos.g.visible = true; lejos.reposo(); lejos.respirar(t); lejos.doblar(0.1 + 0.8 * k); lejos.agachar(0.02 + 0.38 * k); lejos.vaiven(1); lejos.borde(1.25);
    lejos.g.scale.setScalar(0.72); lejos.g.rotation.set(0.05 * k, 0.78, -0.05 * k); lejos.g.position.set(-2.2, 0, -2.25); };
  const patas = (z = 0, dy = 0) => pu.patas.forEach(p => p.poner(z, 0, 0, dy));
  const ponerPu = (x, z, ry, y = 0) => { pu.g.visible = true; pu.g.position.set(x, y, z); pu.g.rotation.set(0, ry, 0); };
  const sentadaPiso = (x, z, ry) => { ponerPu(x, z, ry, -0.46); patas(0.66, -0.46); };
  const brazoPu = (i, p, curva = 0.4) => { const s = i ? 1 : -1; pu.brazos[i].poner(p, { curva, codo: [s * 0.12, -0.08, -0.02] }); };
  const ponerCo = (x, z, ry, { sienta = 1, orejas = 0, cara = 'neutra', mira = [0, 0], hueso: h = true, t = 0 } = {}) => {
    co.g.visible = true; co.g.position.set(x, 0, z); co.g.rotation.set(0, ry, 0); co.cara(cara, mira); co.sentado(sienta); co.orejas(orejas);
    co.menear(t * 0.45, 0.45); co.respirar(t); co.cab.rotation.x += 0.025 * Math.sin(t * 1.3); co.cab.rotation.y += 0.05 * Math.sin(t * 0.9);
    co.hueso(h); co.boca(h ? 0.07 : 0);
  };
  const luzPu = (p, a, i = 12, color = 0xffc090) => ({ p, a, i, color });
  // a saltitos: avanza solo mientras está en el aire (no patina). -> [avance 0..1, altura 0..1]
  const brinco = (t, t0, dur, n) => { const u = clamp((t - t0) / dur) * n, i = Math.floor(u), aire = clamp((u - i - 0.15) / 0.7); return [(Math.min(i, n) + suave(0, 1, aire)) / n, i < n ? Math.sin(PI * aire) ** 2 : 0]; };
  const enPatio = (x = 5.4, z = -3.5, ry = -0.55, k = 1.3) => { pa.add(pu.g, co.g, sil.g, suelto, rueda.g); patio.ponerRancho(x, z, ry, k); };
  const conFarol = t => { farol.g.visible = true; farol.encender(t); brazoPu(0, [-0.6, 0.34, 0.3]); };
  const silEn = (x, y, z, ry, S, t, borde = 1.5) => { sil.g.visible = true; sil.respirar(t); sil.vaiven(1); sil.borde(borde); sil.g.scale.setScalar(S); sil.g.rotation.set(0, ry, 0); sil.g.position.set(x, y, z); };
  const luna = (x, y, k = 1.6) => { patio.luna.position.set(x, y, -30); patio.luna.scale.setScalar(k); };
  const luzPatio = (x = 0, z = 4.8, i = 13) => luzPu([x + 1.6, 4.6, z + 5], [x, 1.8, z], i);

  // cuadro de apertura y cierre en el patio (u = tiempo global; u<0 al final: llegan corriendo y el último cuadro es el 0)
  const A0 = [{ p: [0, 2.35, 14.3], l: [-0.02, 3.1, 0], f: 37 }, { p: [-0.02, 2.35, 13.8], l: [-0.02, 3.1, 0], f: 36.6 }];
  // el Silbón en el pasto: sube en a12b, está en el cuadro 0, se hunde (cerca..tranquilo), sube más cerca (lejos) y se inclina (corré)
  const vigia = u => {
    const h = pista(u, [[-1.5, 1], [-1.25, 1], [-0.12, 0], [0.3, 0], [0.82, 1], [1.84, 1], [2.38, 0]]), inclina = pista(u, [[2.45, 0], [3.05, 1]]), sigue = pista(u, [[3.0, 0], [4.7, 1]]), cerca = u > 1.2;
    sil.reposo(); sil.agachar(0.9 * h); sil.doblar(0.12 + 0.5 * h + 0.75 * inclina + 0.1 * sigue); sil.silbar(0.5);
    silEn(cerca ? -0.15 : 0.4, -5.4 * h, cerca ? -0.8 : -3.2, cerca ? -0.12 : 0.15, 0.85, u, 1.9);
    sil.g.rotation.x = 0.09 * inclina + 0.03 * sigue; sil.g.visible = h < 0.97;
  };
  const apertura = u => {
    enPatio();
    const gira = pista(u, [[0.36, 0], [0.9, 1], [1.3, 1], [1.82, 0]]);   // se da vuelta a mirar: solo pasto moviéndose
    const salto = (a, b) => Math.sin(PI * clamp((u - a) / (b - a)));   // saltito en cada giro: los pies no patinan
    ponerPu(-0.75, 4.6, lerp(0.25, 0.6, gira), 0.11 * (salto(0.36, 0.9) + salto(1.3, 1.82)));
    if (u < -0.02) caminar(pu, u, { desde: [-0.98, 0, 3.7], hasta: [-0.75, 0, 4.6], t0: -1.45, t1: -0.5 });
    pu.cab.rotation.z = 0; pu.cab.rotation.x = 0.02; vivo(pu, u, { semilla: 2, cuanto: 0.5 });
    pu.cab.rotation.y += 0.12 * gira + 0.25 * (pista(u + 0.13, [[0.36, 0], [0.9, 1], [1.3, 1], [1.82, 0]]) - gira) + pista(u, [[-1.3, -0.55], [-0.55, -0.55], [-0.08, 0]]);
    if (u < 0) { const j = 1 - suave(-0.5, -0.05, u); pu.torso.position.y += 0.035 * j * Math.sin(u * 2 * PI * 1.8); pu.cab.rotation.x += 0.1 * j; }   // jadea
    brazoPu(1, [0.42, 0.02, 0.1]); conFarol(u);
    caraEn(pu, u, [[-9, 'preocupada'], [1.3, 'aliviada', { dur: 0.3 }]], { mira: [u < 0 ? pista(u, [[-0.55, -0.8], [-0.1, 0.35]]) : lerp(0.35, -0.1, gira), 0.05] });
    const [av, alto] = brinco(u, -1.4, 0.95, 3);
    ponerCo(0.72, lerp(3.9, 5.15, av), -0.35, { t: u, mira: [0.1, 0], sienta: pista(u, [[-0.42, 0], [0, 1]]) }); co.g.position.y = 0.16 * alto;
    vigia(u); luna(0.9, 10.6, 1.7);
    const sacude = pista(u, [[0.35, 0], [0.75, 1], [1.4, 0.7], [1.9, 0]]);
    matasEn([0.4, -1.4], [-2.4, 0.2], u, n => sacude * Math.sin(PI * clamp(sacude * 1.6 - n * 0.6)) );
    return { expo: 1.05, sub: 0.8, apert: 0.55, viento: 2.2, ventana: 0.9, luzCara: luzPatio(-0.3, 4.8, 13), borde: [{ p: [-2.4, 3.6, 3], i: 7 }] };
  };
  // pasto que se abre al paso de algo (a1b) y sombra del ala entrando por el borde del muro
  const matas = new THREE.Group(); ex.add(matas);
  const mmata = new THREE.MeshStandardMaterial({ color: 0xc4e8b4, emissive: 0x24483a, roughness: 0.85 });
  const gbri = new THREE.ConeGeometry(0.04, 1, 4); gbri.translate(0, 0.5, 0);
  const tufos = Array.from({ length: 54 }, (_, i) => { const g = new THREE.Group(), r = n => (Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453 % 1 + 1) % 1;
    for (let j = 0; j < 9; j++) { const b = new THREE.Mesh(gbri, mmata); b.rotation.set((r(j) - .5) * .5, 0, (j - 4) * .1 + (r(j + 9) - .5) * .2); b.scale.set(1.3, (0.85 + 0.55 * r(j + 20)), 1.3); b.position.x = (r(j + 30) - .5) * .12; g.add(b); }
    const x = -4.0 + (i % 18) * 0.2 + (r(1) - .5) * .12, z = 2.3 + Math.floor(i / 18) * 0.42 + (r(2) - .5) * .2; g.position.set(x, 0, z); g.scale.setScalar(0.95 + 0.3 * r(3)); matas.add(g); return { g, x, z }; });
  const tsom = textura(256, 746, c => { c.filter = 'blur(2px)'; c.fillStyle = '#070512';
    c.beginPath(); c.moveTo(66, 190); c.quadraticCurveTo(70, 82, 98, 80); c.quadraticCurveTo(126, 108, 154, 80); c.quadraticCurveTo(182, 84, 188, 190); c.closePath(); c.fill();   // copa hundida
    c.beginPath(); c.moveTo(4, 222); c.quadraticCurveTo(40, 172, 126, 176); c.quadraticCurveTo(215, 172, 250, 218); c.quadraticCurveTo(190, 204, 126, 212); c.quadraticCurveTo(60, 206, 4, 222); c.closePath(); c.fill();   // ala ancha
    c.beginPath(); c.moveTo(96, 205); c.lineTo(156, 205); c.lineTo(166, 232); c.lineTo(140, 270); c.lineTo(138, 318); c.lineTo(112, 318); c.lineTo(108, 262); c.closePath(); c.fill();   // cara flaca, pera y cuello largo
    // hombros en punta, bolsa al costado y jirones
    c.beginPath(); c.moveTo(112, 310); c.lineTo(72, 322); c.quadraticCurveTo(2, 300, 0, 400); c.lineTo(14, 480); c.lineTo(0, 540); c.lineTo(34, 510); c.lineTo(48, 746); c.lineTo(186, 746); c.lineTo(192, 520); c.lineTo(222, 560); c.lineTo(212, 470); c.lineTo(240, 488); c.lineTo(214, 346); c.lineTo(138, 310); c.closePath(); c.fill(); });
  tsom.wrapS = tsom.wrapT = THREE.ClampToEdgeWrapping;
  const somala = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 3.35), new THREE.MeshBasicMaterial({ map: tsom, transparent: true, opacity: 0.85, depthWrite: false }));
  somala.position.set(-2.1, 1.675, 1.775); ex.add(somala);

  const tuboS = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 7);
  const afueraPuerta = () => { enPatio(-1.7, -2, 0, 1.45); puerta9.add(fila.g, marca, ...carteles.map(c => c.g), manos[0].g); puerta9.updateMatrixWorld(true); };
  // apoya la punta del índice (dedo abajo) en (x,y,z) de puerta9
  const apoyar = (m, x, y, z) => { m.golpecito(0); m.g.position.set(0, 0, 0); puerta9.updateMatrixWorld(true); const f = m.mano.dedos[1][2], p = puerta9.worldToLocal(f.localToWorld(V(0, 0, f.userData.L))); m.g.position.set(x - p.x, y - p.y, z - p.z); };

  const tomas = [
    { id: 'a0', en: [0, 0], pa: true, foto: 0.05, cam: A0, pose: ({ tg }) => ({ ...apertura(tg), u: tg, ov: tg < 2.3 ? [{ tipo: 'gancho' }] : [] }) },
    // "lejos": vuelve a subir, más pegado al vidrio, y en "corré" se le inclina encima
    { id: 'a0b', en: [0, 5], pa: true, foto: 0.75, cam: [A0[1], { p: [-0.1, 2.3, 12.7], l: [-0.12, 3.05, 0], f: 36 }],
      pose: ({ tg }) => ({ ...apertura(tg), u: tg, ov: tg < 2.3 ? [{ tipo: 'gancho' }] : [] }) },
    // cerca se oye: está LEJOS, chico y clarísimo contra la luna, viniendo para el rancho
    { id: 'a1a', en: [1, 0], ext: true, foto: 0.6, cam: [{ p: [-3.5, 2.4, 19], l: [-3.7, 4.0, 0], f: 40 }, { p: [-3.4, 2.4, 17.6], l: [-3.5, 3.9, 0], f: 40 }],
      pose: ({ t }) => { const S = 0.95, ry = 1.15; sil.g.visible = true; sil.reposo(); const dz = sil.caminar(0.25 + t / 0.85) * S; sil.respirar(t); sil.vaiven(1); sil.borde(0.3); sil.g.scale.setScalar(S); sil.g.rotation.y = ry; sil.g.position.set(-7.4 + Math.sin(ry) * dz, 0, -20 + Math.cos(ry) * dz);
        campo.luna.position.set(-7.6, 5.6, -31); campo.luna.scale.setScalar(2.5);
        return { expo: 0.95, sub: 0.8, apert: 0.4, viento: 1.2 }; } },
    // silbido FUERTE: afuera no hay nadie
    { id: 'a1b', en: [1, 5], ext: true, foto: 0.7, cam: [{ p: [-2.9, 2.3, 10.2], l: [-2.25, 2.0, 0], f: 36 }, { p: [-1.75, 2.2, 7.4], l: [-1.65, 1.95, 0], f: 36 }],
      pose: ({ t, k }) => { matas.visible = somala.visible = true;
        const cx = lerp(-3.05, -1.75, suave(0, 1, k)), abre = pista(t, [[0.05, 0], [0.55, 1]]);
        tufos.forEach(q => { const dx = q.x - cx, peso = Math.exp(-((dx / 0.8) ** 4)); q.g.scale.y = (1 - 0.82 * Math.exp(-((dx / 0.45) ** 4)) * abre); q.g.rotation.z = -Math.tanh(dx * 5) * 1.25 * peso * abre + 0.07 * Math.sin(t * 2.2 - q.x * 1.4 - q.z); q.g.rotation.x = 0.25 * peso * abre; });
        tsom.offset.x = pista(t, [[0.1, 0.95], [0.9, 0.36], [1.9, 0.04]]);
        return { expo: 0.95, sub: 0.8, apert: 0.8, viento: 2.2, silueta: false }; } },
    { id: 'a1c', en: [1, 11], foto: 0.75, cam: [{ p: [0.6, 2.5, 3.4], l: [-1.25, 2.25, -2.2], f: 32 }, { p: [0.45, 2.5, 3.0], l: [-1.25, 2.25, -2.2], f: 32 }],
      pose: ({ t, T }) => { const r = T(1, 13) - 0.1, k = resorte(t, r, { rebote: 0.25 }); const gira = pista(t, [[r - 0.45, 0], [r + 0.1, 1]]); ponerPu(-1.55, -2.0, lerp(1.2, 0.45, gira), 0.06 * Math.sin(PI * gira)); pu.cab.rotation.z = -0.2 * (1 - k) + 0.1 * k; vivo(pu, t, { semilla: 4 });
        caraEn(pu, t, [[0, 'desconfiada'], [r, 'risa'], [r + 0.66, 'sonrisa']], { mira: [0.1, 0] });
        const ja = suave(r, r + 0.12, t) * (1 - suave(r + 0.75, r + 1.05, t)), sube = ja * Math.sin((t - r) * PI * 1.8) ** 2;
        pu.torso.position.y += 0.07 * sube; pu.torso.scale.y *= 1 + 0.02 * sube; pu.cab.rotation.x += -0.1 * ja + 0.07 * sube;
        brazoPu(0, [-0.42 - 0.04 * sube, 0.02 + 0.16 * sube, 0.14]); brazoPu(1, [0.42 + 0.04 * sube, 0.02 + 0.16 * sube, 0.14]);
        return { expo: 1.0, sub: 0.8, apert: 1.4, luzCara: luzPu([0.5, 4, 2], [-1.4, 2.3, -2], 12) }; } },
    // Es El Silbón: de cuerpo entero contra la luna
    { id: 'a2a', en: [2, 0], pa: true, foto: 0.7, cam: [{ p: [-3.3, 1.6, 13.6], l: [-4.3, 3.7, -3], f: 40 }, { p: [-3.45, 1.5, 12.4], l: [-4.5, 3.8, -3], f: 40 }],
      pose: ({ t }) => { enPatio(6, -9, -0.5, 1.2); sil.reposo(); const dz = sil.caminar(0.3 + t / 1.6); silEn(-3.45 - Math.sin(0.85) * dz, 0, -1.6 + Math.cos(0.85) * dz, -0.85, 1, t, 1.8); luna(-8.2, 10.4, 1.8);
        return { expo: 1.05, sub: 0.81, apert: 0.6, ventana: 0.6, viento: 1.4, borde: [{ p: [-6.5, 5, -0.5], i: 7 }] }; } },
    // cuentan: de tres cuartos en el camino, se acomoda la bolsa; al fondo, la cruz sola
    { id: 'a2b', en: [2, 5], pa: true, foto: 0.6, cam: [{ p: [0.9, 1.9, 13.4], l: [0.25, 3.3, -2], f: 37 }, { p: [0.55, 1.85, 11.8], l: [0.2, 3.35, -2], f: 37 }],
      pose: ({ t, T }) => { enPatio(9, -9, -0.6, 1.1); const c = Math.max(T(2, 10), 0.8), h = pista(t, [[c - 0.8, 0], [c - 0.4, -0.25], [c + 0.25, 1], [c + 1.0, 0]]);
        sil.reposo(); sil.doblar(0.25 - 0.12 * h); sil.agachar(0.06 * Math.abs(h)); sil.volcar(0.2 * Math.max(0, h)); silEn(-0.55, 0, -0.6, 0.6, 0.9, t, 1.8);
        patio.cruz.visible = true; patio.cruz.position.set(1.7, 0, -5.5); patio.cruz.rotation.y = -0.15; patio.cruz.scale.setScalar(1.45); luna(-3.4, 11, 1.5);
        return { expo: 1.1, sub: 0.82, apert: 0.6, ventana: 0.5, viento: 1.5, borde: [{ p: [-3, 5, 1], i: 8 }, { p: [2.4, 2.6, -4], i: 6 }] }; } },
    // recuerdo (atardecer rojo): el abuelo con el rebenque en alto, él de rodillas, el perro tira de la soga. No hay golpe
    { id: 'a3a', en: [3, 0], pa: true, foto: 0.65, cam: [{ p: [-0.35, 1.8, 15.4], l: [-0.4, 2.6, 1], f: 37.5 }, { p: [-0.55, 1.7, 14.6], l: [-0.6, 2.7, 1], f: 37.5 }],
      pose: ({ t, T }) => { enPatio(16, -12, -0.6, 1); patio.rancho.visible = false; patio.arbol.visible = true; patio.arbol.position.set(-1.7, 0, -0.4); luna(0.6, 5.2, 2.2);
        const g = T(3, 3), alzaDe = u => pista(u, [[0, 0.32], [0.24, 0.06], [g + 0.42, 1]]), alza = alzaDe(t), cuerpoA = alzaDe(t + 0.09), punta = sigue(alzaDe, t, 0.16, 0.12), arco = Math.sin(PI * alza);   // toma impulso abajo y sube pesado
        const tiembla = suave(g + 0.2, g + 0.45, t) * Math.sin((t - g) * 2 * PI * 1.8);   // en lo alto, le tiembla (lento)
        abuelo.g.visible = joven.g.visible = perro.g.visible = soga.visible = true;
        abuelo.g.position.set(-1.15, 0, 1.6); abuelo.g.rotation.y = 0.95; abuelo.torso.rotation.set(0.24 - 0.42 * cuerpoA, 0.3 - 0.55 * cuerpoA, 0.12 * cuerpoA - 0.04 + 0.012 * tiembla); abuelo.cab.rotation.set(0.3 * punta - 0.06, 0.38 * punta - 0.2, 0);
        const M = [-0.8 - 0.05 * alza - 0.3 * arco, lerp(0.55, 2.85, alza) + 0.06 * tiembla, lerp(0.7, 0.05, alza)]; abuelo.brazo(0, M); abuelo.brazo(1, [0.75, 0.5 + 0.35 * cuerpoA, 0.65 + 0.15 * arco]);
        vara.geometry.dispose(); vara.geometry = tuboS([V(M[0], M[1] - 0.2, M[2] + 0.05), V(M[0], M[1] + 0.55, M[2] - 0.1), V(M[0] - 0.1, M[1] + 0.8 - 0.5 * (alza - punta), M[2] - 0.55), V(M[0] - 0.2, M[1] + 0.2 + 0.08 * tiembla - 1.5 * (alza - punta), M[2] - 1.1 - 0.5 * (alza - punta))], 0.045);
        joven.g.position.set(0.5, 0, 2.2); joven.g.rotation.y = -1.15; const enc = suave(g - 0.15, g + 0.4, t);
        joven.torso.rotation.x = 0.22 + 0.25 * enc + 0.02 * Math.sin(t * 2.2); joven.cab.rotation.x = 0.1 + 0.25 * enc;
        joven.brazo(0, [-0.45, lerp(0.2, 1.75, enc), lerp(0.55, 0.75, enc)]); joven.brazo(1, [0.45, lerp(0.2, 2.0, enc), lerp(0.55, 0.5, enc)]);
        const tira = Math.sin(PI * ((t * 1.3) % 1)) ** 2;
        perro.reposo(); perro.cara('alerta'); perro.orejas(0.6); perro.boca(0.6 * tira); perro.g.scale.setScalar(0.85); perro.g.rotation.set(-0.2 * tira, 1.45, 0); perro.g.position.set(1.75 + 0.14 * tira, 0.08 * tira, 3.4); perro.menear(t * 0.4, 0.5); perro.respirar(t);
        soga.geometry.dispose(); soga.geometry = tuboS([V(-1.7, 1.5, -0.3), V(0.1, 0.75 + 0.4 * tira, 2.2), V(2.05 + 0.14 * tira, 0.95 + 0.1 * tira, 3.45)], 0.032);
        return { ocaso: true, expo: 1.05, sub: 0.82, apert: 0.6, ventana: 0, viento: 0.9, luciernagas: 0, borde: [{ p: [-2.6, 4, 0], i: 14, color: 0xff6a20 }, { p: [2.8, 2.6, 1], i: 10, color: 0xff7a30 }] }; } },
    // le echó un perro: ladra y la flaca huye. Abajo, Coco con su hueso mira
    // le echó un perro: le corre por el pasto y él, enorme, retrocede tapándose con la bolsa
    { id: 'a3b', en: [3, 7], pa: true, foto: 0.55, cam: [{ p: [0.4, 2.1, 14.4], l: [-0.15, 2.9, 0], f: 37 }, { p: [0.1, 2.0, 13.2], l: [-0.3, 2.95, 0], f: 37 }],
      pose: ({ t, d }) => { enPatio(8, -8, -0.6, 1.2); const atras = pista(t, [[0.1, 0], [d * 0.9, 1]]), S = 0.82, ry = 1.25;
        sil.reposo(); const dz = sil.caminar(1.9 - 1.5 * atras) * S; sil.volcar(0.38 * suave(0.15, 0.75, t)); sil.doblar(0.25 - 0.2 * suave(0.2, 0.8, t)); silEn(-2.7 + Math.sin(ry) * dz, 0, 0.4 + Math.cos(ry) * dz, ry, S, t, 1.8);
        const [av, alto] = brinco(t, 0, 1.5, 5), lad = t > 1.45 ? Math.sin((t - 1.45) * 6.5) ** 2 : 0;
        perro.g.visible = true; perro.reposo(); perro.cara('alerta'); perro.orejas(0.8); perro.boca(Math.max(0.6 * alto, 0.75 * lad)); perro.respirar(t); perro.menear(t * 0.4, 0.4);
        perro.g.scale.setScalar(0.95); perro.g.rotation.set(0, -1.2, 0); perro.g.position.set(lerp(2.6, 0.55, av), 0.45 * alto + 0.1 * lad, lerp(2.6, 1.9, av)); perro.traseras.forEach(p => p.rotation.x = 0.7 * alto);
        matasEn([2.4, 0.2], [0.2, 0.6], t, n => suave(0, 0.3, av - n));
        luna(-1.2, 10.5, 1.6);
        return { expo: 1.1, sub: 0.82, apert: 0.6, viento: 1.8, ventana: 0.5, borde: [{ p: [2.8, 3, 3.5], i: 9 }, { p: [-3.5, 5, 1.5], i: 7 }] }; } },
    // silbido BAJITO: sombra pegada al vidrio, se empaña. Pulga de espaldas
    // silbido BAJITO: salió al patio y mira a lo lejos; él está del otro lado, contra la pared del rancho
    { id: 'a4a', en: [3, 14], tras: true, pa: true, foto: 0.8, cam: [{ p: [-0.1, 2.5, 14.8], l: [0.1, 3.0, 0], f: 38 }, { p: [0.05, 2.45, 13.6], l: [0.15, 3.0, 0], f: 38 }],
      pose: ({ t, tg }) => { enPatio(-1.7, -3, 0, 1.45); const k = pista(t, [[0.1, 0], [1.6, 1]]);
        sil.reposo(); sil.agachar(0.75 * (1 - k)); sil.doblar(0.6 - 0.35 * k); sil.silbar(0.8); silEn(1.55, 0, 0.4, -0.3, 0.86, tg, 2.0); sil.g.rotation.z = 0.05 * k;
        ponerPu(-0.8, 4.9, -0.5); vivo(pu, t, { semilla: 9, cuanto: 0.5 }); caraEn(pu, t, [[0, 'sonrisa'], [0.3, 'neutra', { dur: 0.55 }], [0.95, 'preocupada', { dur: 0.35 }], [1.45, 'miedo', { dur: 0.3 }]], { mira: [-0.6, 0.05] });
        pu.cab.rotation.y += -0.15 * pista(t, [[0.4, 0], [1.1, 1]]); brazoPu(1, [0.42, 0.02, 0.1]); conFarol(tg);
        ponerCo(0.55, 5.4, -0.4, { t, orejas: pista(t, [[0.1, 0], [0.4, 1]]), cara: t > 0.3 ? 'alerta' : 'neutra' }); co.cab.rotation.y += -0.2 * suave(0.2, 0.7, t);
        luna(-3.2, 10.5, 1.5);
        return { expo: 1.05, sub: 0.8, puerta: 1, silueta: false, apert: 0.7, viento: 1.1, luzCara: luzPatio(-0.3, 5, 12), borde: [{ p: [3, 5, 2], i: 9 }] }; } },
    { id: 'a4b', en: [4, 5], pa: true, foto: 0.75, cam: [{ p: [-0.3, 2.5, 11.8], l: [0.0, 2.95, 0], f: 36 }, { p: [-0.35, 2.45, 11.1], l: [-0.02, 2.95, 0], f: 36 }],
      pose: ({ t, tg, T }) => { enPatio(-1.7, -3, 0, 1.45); sil.reposo(); sil.doblar(0.55 + 0.25 * suave(0, 1.4, t)); sil.silbar(0.6); silEn(1.15, 0, 0.3, -0.35, 0.86, tg, 2.1); sil.g.rotation.z = 0.05 + 0.09 * suave(0, 1.5, t);
        conFarol(tg); luna(-2.6, 9.5, 1.5);
        const g = T(4, 7); ponerPu(-0.55, 5.0, 0.15); farol.g.visible = true; pu.cab.rotation.x = -0.1 * suave(g - 0.1, g + 0.15, t); vivo(pu, t, { semilla: 3, cuanto: 0.4 });
        caraEn(pu, t, [[0, 'miedo'], [g - 0.04, 'alarido', { dur: 0.14 }], [T(4, 9, 1) + 0.05, 'miedo']]);
        { const { P, mira } = pu.actual, k = suave(g - 0.05, g + 0.1, t) * (1 - suave(T(4, 9, 1), T(4, 9, 1) + 0.15, t));   // ojos y boca bien abiertos; la boca marca las sílabas
          const cierra = [T(4, 8) - 0.02, T(4, 9) - 0.02].reduce((s, c) => Math.max(s, Math.exp(-(((t - c) / 0.05) ** 2))), 0);
          pu.rostro.aplicar({ ...P, sup: P.sup + 0.18 * k, ab: P.ab * (1 - 0.5 * cierra * k), w: P.w + 0.015 * k }, mira); }
        const gk = pista(t, [[g - 0.3, 0], [g - 0.12, -0.25], [g + 0.14, 1], [g + 0.6, 0.55]]); pu.torso.position.y += 0.06 * gk; pu.torso.rotation.x += 0.07 * gk; pu.cab.rotation.x += 0.06 * gk;
        brazoPu(0, [-0.6, 0.34 + 0.12 * gk, 0.3]); brazoPu(1, [0.42, 0.2 + 0.18 * gk, 0.2]);
        ponerCo(0.7, 4.8, -0.4, { t, orejas: -0.4, cara: 'alerta' });
        return { expo: 1.05, sub: 0.8, puerta: 1, silueta: false, apert: 0.9, viento: 1.1, luzCara: luzPatio(-0.3, 5, 13), borde: [{ p: [3, 5, 2], i: 9 }] }; } },
    // Coco suelta el hueso y ladra
    { id: 'a5a', en: [5, 0], pa: true, foto: 0.7, cam: [{ p: [1.5, 2.5, 11.2], l: [-0.1, 1.5, 4.4], f: 35 }, { p: [1.35, 2.4, 10.8], l: [-0.12, 1.5, 4.4], f: 35 }],
      pose: ({ t, T }) => { const para = pista(t, [[0, 1], [0.26, 0]]), suelta = 0.2, l0 = Math.max(0.34, T(5, 1));
        let lad = 0, pre = 0; for (let n = 0; n < 3; n++) { const u = (t - l0 - 0.35 * n) / 0.34; if (u > 0 && u < 1) lad = Math.sin(PI * u) ** 2; }
        enPatio(); luna(-2.5, 7.5, 1.8);
        ponerPu(-0.95, 2.9, 0.35); vivo(pu, t, { semilla: 5 }); caraEn(pu, t, [[0, 'enormes']], { mira: [0.5, -0.2] }); brazoPu(1, [0.42, 0.02, 0.1]); conFarol(t);
        matasEn([-0.8, -2.2], [-2.6, 0.4], t, n => 0.8 * Math.sin(PI * clamp(t * 0.9 - n * 0.7)));
        ponerCo(0.35, 5.0, -0.5, { t: 0, sienta: para, orejas: -0.62 - 0.2 * lad, cara: 'alerta', mira: [-0.2, 0.1], hueso: t < suelta }); if (t >= suelta) co.boca(0.75 * lad, false);
        co.cab.rotation.y += -0.18; co.cab.rotation.x += -0.04 - 0.2 * lad; co.cab.rotation.z += 0.12 * lad; co.torso.rotation.x += -0.1 * lad; co.g.position.x -= 0.13 * lad; co.g.position.y = 0.11 * lad; co.g.position.z -= 0.06 * lad; co.menear(0, 0);
        if (t >= suelta) { const u = t - suelta, y0 = 1.3, caida = Math.min(u / 0.42, 1), reb = u > 0.42 && u < 0.72 ? 0.2 * Math.sin((u - 0.42) / 0.3 * PI) : 0;
          suelto.visible = true; suelto.position.set(lerp(-0.07, 0.23, caida), lerp(y0, 0.09, caida * caida) + reb, lerp(5.95, 6.05, caida)); suelto.rotation.set(0, lerp(-0.2, 0.55, caida), (1 - caida) * 1.2); }
        return { expo: 1.05, sub: 0.82, apert: 0.9, viento: 2.2, luzCara: luzPu([2, 3.4, 9], [0.2, 1.3, 5], 11), borde: [{ p: [-1.6, 3, 3.6], i: 7 }] }; } },
    // los pasos se alejan: patas larguísimas que se achican en el llano. Salvados
    // el pasto se abre en línea: él, chico, corre hacia la luna. Salvados: Coco levanta el hueso y van a la puerta
    { id: 'a5b', en: [5, 4], pa: true, foto: 0.45, cam: [{ p: [0.1, 4.2, 14.2], l: [-0.05, 2.0, 0], f: 37 }, { p: [0.05, 4.1, 13.5], l: [0, 2.0, 0], f: 37 }],
      pose: ({ t, tg, T, d }) => { enPatio(); const s = T(5, 9) - 0.05, ry = PI - 0.04;
        sil.reposo(); const dz = sil.caminar(t / 0.3) * 0.6; sil.doblar(0.6); silEn(0.35 + Math.sin(ry) * dz, 0, -5.5 + Math.cos(ry) * dz, ry, 0.6, t, 2.2); sil.g.visible = t < s + 0.5; luna(0.2, 6.6, 2.4);
        matasEn([0.5, -0.5], [0.6, -9], t, n => suave(0, 0.12, t * 0.55 - n + 0.1) * (1 - 0.4 * suave(n + 0.5, n + 1, t * 0.55)));
        // Pulga mira por donde se fue y después camina hacia la casa (pasos apoyados)
        const t0 = s + 0.25; ponerPu(-1.1, 4.5, 1.1); caminar(pu, t, { desde: [-1.1, 0, 4.5], hasta: [-0.25, 0, 4.95], t0, t1: d + 0.7, zancada: 0.75 });
        const mira = pista(t, [[s + 0.1, -0.75], [t0 + 0.6, -0.4]]);
        vivo(pu, t, { semilla: 6, cuanto: 0.4 }); pu.cab.rotation.y += mira; pu.cab.rotation.x += 0.1 * suave(s - 0.1, s + 0.3, t);
        caraEn(pu, t, [[0, 'preocupada'], [s, 'aliviada']], { mira: [0.1, t < s ? 0.1 : -0.1] }); conFarol(tg);
        const baja = pista(t, [[s - 0.45, 0], [s - 0.05, 1], [s + 0.1, 1], [s + 0.45, 0]]), tiene = t > s + 0.05;
        ponerCo(0.15, 5.35, 1.29, { t, sienta: 0, hueso: tiene, orejas: 0.3, cara: t > s ? 'contento' : 'alerta' });
        co.olfatear(baja * 0.9); if (tiene) co.boca(0.07); co.cab.rotation.y += -0.55 * (1 - baja); co.menear(t, 0.45 + 0.4 * suave(s, s + 0.4, t));
        if (t > s + 0.45) trotar(co, t, { desde: [0.15, 0, 5.35], hasta: [0.85, 0, 5.55], t0: s + 0.45, t1: d + 0.5, zancada: 0.5 });
        if (!tiene) { suelto.visible = true; suelto.position.set(0.95, 0.09, 5.85); suelto.rotation.set(0, 1.0, 0); }
        return { expo: 1.05, sub: 0.82, apert: 0.6, viento: 1.8, luzCara: luzPatio(0, 4.9, 12), borde: [{ p: [-2.2, 3.4, 3], i: 6 }] }; } },
    // algo se sienta en la puerta
    // algo se sienta en la puerta: de espaldas, larguísimo, rodillas por encima de los hombros
    { id: 'a6a', en: [6, 0], pa: true, foto: 0.9, cam: [{ p: [1.3, 2.3, 14.0], l: [0.15, 2.45, 0], f: 36 }, { p: [0.8, 2.0, 11.0], l: [0.3, 2.1, 0], f: 36 }],
      pose: ({ t, tg, T }) => { enPatio(-1.7, -2, 0, 1.45); const s = T(6, 3), S = 0.85, ry = PI - 0.55;
        sil.reposo(); const k = pista(t, [[0, 0], [s + 0.15, 1.1]]), dz = sil.caminar(k) * S, total = 1.1 * 1.5 * S; sil.sentar(suave(s - 0.05, s + 0.8, t));
        silEn(0.55 - Math.sin(ry) * (total - dz), 0, 3.4 - Math.cos(ry) * (total - dz), ry, S, tg, 2.0); luna(-3.4, 10.5, 1.4);
        return { expo: 1.1, sub: 0.82, silueta: false, rendija: 1, apert: 0.7, viento: 1, borde: [{ p: [-2.4, 3, 4], i: 10 }, { p: [2.6, 4, 2], i: 7 }] }; } },
    // vuelca la bolsa: huesos ruedan bajo la puerta, asoman dedos
    // vuelca la bolsa: los huesos ruedan en la tierra
    { id: 'a6b', en: [6, 7], pa: true, foto: 0.85, cam: [{ p: [-3.0, 1.6, 12.0], l: [-0.5, 1.7, 2.8], f: 41 }, { p: [-2.8, 1.45, 11.2], l: [-0.55, 1.55, 2.8], f: 41 }],
      pose: ({ t, tg, T }) => { enPatio(-1.7, -2, 0, 1.45); const v = pista(t, [[0, 0], [0.75, 1]]);
        sil.reposo(); sil.sentar(1); sil.verter(v); silEn(0.55, 0, 3.4, PI - 0.55, 0.85, tg, 2.0); sil.g.rotation.z = 0; luna(-6, 10, 1.4);
        // los huesos salen de la boca de la bolsa, caen y ruedan hacia la cámara
        const M = sil.bocaBolsa(); volcados.forEach((h, i) => { const t0 = 0.55 + i * 0.17, cae = clamp((t - t0) / 0.34), rueda_ = clamp((t - t0 - 0.34) / 1.0), e = 1 - (1 - rueda_) ** 2;
          const a = -0.12 + (i % 3 - 1) * 0.22 + 0.04 * i, far = 0.9 + 0.5 * ((i * 3) % 5), dx = Math.sin(a), dz = Math.cos(a);
          h.visible = t > t0; h.position.set(M.x + dx * far * e, lerp(M.y, 0.11, cae * cae) + 0.16 * Math.sin(PI * clamp(rueda_ * 3)), M.z + dz * far * e);
          h.rotation.set((1 - cae) * 2 + far * e * 5, a + (1 - cae) * 1.5 + 0.35 * (i % 2 ? 1 : -1), (1 - cae) * 1.2, 'YXZ'); });
        return { expo: 1.2, sub: 0.2, silueta: false, luciernagas: 0, rendija: 1, apert: 0.9, viento: 1, luzCara: luzPu([3.5, 3.2, 6], [1.0, 0.2, 2.4], 9, 0xffd8b0), borde: [{ p: [-2.2, 2.6, 3], i: 10 }] }; } },
    { id: 'a7', en: [7, 0], foto: 0.65, cam: [{ p: [1.7, 2.6, 6.0], l: [0.25, 1.05, -1.5], f: 35 }, { p: [1.45, 2.45, 5.3], l: [0.15, 1.08, -1.5], f: 35 }],
      pose: ({ t, T }) => { sentadaPiso(-0.55, -1.35, 0.8); vivo(pu, t, { semilla: 11, cuanto: 0.5 }); brazoPu(0, [-0.3, 0.02, 0.25]); brazoPu(1, [0.3, 0.02, 0.25]);
        const n = pista(t, [[T(7, 6) - 0.1, 0], [T(7, 6) + 0.4, 1]]); caraEn(pu, t, [[0, 'trago'], [T(7, 11), 'puchero']], { mira: [0.35 - 0.6 * n, -0.15] }); pu.cab.rotation.y += 0.12 - 0.3 * n;
        ponerCo(0.65, -0.9, 0.35, { t, orejas: -1 }); co.serio(); co.boca(0.07); co.cab.rotation.y += 0.5;
        fila.g.visible = true; fila.poner(pista(t, [[0, 2], [2.8, 6]]));
        const m = manos[0]; m.salir(0.45); m.g.position.set(2.2, 0, -3.3); m.g.rotation.y = 0.12 * Math.sin(t * 2.2); m.acomodar(t, 0.7); m.golpecito(0.5 + 0.5 * Math.sin(t * 4.4)); m.borde(1.6);
        return { expo: 1.1, sub: 0.82, azul: 0.85, farol: 0.7, tapa: 0.8, apert: 1.1, luzCara: luzPu([-2.2, 2.2, 0.8], [-0.4, 1.4, -1.2], 11, 0xffc492), borde: [{ p: [-2.2, 2.6, -2.2], i: 5, color: 0xffa860 }] }; } },
    // Pulga cuenta con él; Coco aprieta su hueso
    { id: 'a8a', en: [8, 0], foto: 0.75, cam: [{ p: [0.3, 2.2, 5.1], l: [-0.22, 1.3, -1.5], f: 33 }, { p: [0.2, 2.1, 4.7], l: [-0.25, 1.32, -1.5], f: 33 }],
      pose: ({ t, tg, T, d }) => { sentadaPiso(-0.95, -1.0, 0.45); vivo(pu, t, { semilla: 12, cuanto: 0.5 }); brazoPu(0, [-0.3, 0.02, 0.25]); brazoPu(1, [0.28, 0.12, 0.3]);
        caraEn(pu, t, [[0, 'concentrada']], { mira: [0.4, -0.2] });
        { const { P, mira } = pu.actual; pu.rostro.aplicar({ ...P, ab: 0.075 * Math.sin(PI * 1.8 * t) ** 2 }, mira); }   // cuenta moviendo los labios
        ponerCo(0.4, -1.45, -0.3, { t, orejas: -0.95 }); co.serio(); co.boca(0.07); co.cab.rotation.x += 0.14 * pista(t, [[0.3, 0], [0.9, 1], [1.5, 0.35]]); co.cab.rotation.y += -0.2 * pista(t, [[0.5, 0], [1.1, 1]]);
        return { expo: 1.05, sub: 0.82, azul: 1, apert: 1.6, foco: 6, luzCara: luzPu([0.6, 3.2, 1.2], [-0.9, 1.8, -0.9], 10, 0xffd0a8), borde: [{ p: [1.2, 2.4, -2.6], i: 6 }] }; } },
    // cada número apoya un hueso y aparece su cartelito
    // afuera, al ras: sus dedos apoyan un hueso por número y aparece el cartelito
    { id: 'a8b', en: [8, 6], pa: true, foto: 0.95, cam: [{ p: [1.05, 2.8, 6.5], l: [1.09, 0.3, 2.05], f: 36 }, { p: [1.08, 2.55, 6.0], l: [1.11, 0.3, 2.05], f: 36 }],
      pose: ({ t, T }) => { afueraPuerta(); const cuando = [6, 8, 10].map(w => T(8, w)); fila.g.visible = true; fila.poner(9);
        // la mano trae cada hueso en alto, lo apoya justo al decir el número, lo suelta y va por el otro
        const [a, b, c] = cuando, alto = pista(t, [[a - 0.45, 1], [a, 0], [a + 0.1, 0], [(a + b) / 2, 1], [b, 0], [b + 0.1, 0], [(b + c) / 2, 1], [c, 0], [c + 0.12, 0], [c + 0.5, 0.8]]);
        const xm = pista(t, [[a + 0.1, fila.x(8)], [b - 0.12, fila.x(9)], [b + 0.1, fila.x(9)], [c - 0.12, fila.x(10)]]);
        cuando.forEach((q, j) => { const h = fila.huesos[6 + j], viene = j ? (cuando[j - 1] + q) / 2 : q - 0.45; h.visible = t > viene; h.position.y = 0.085 + (t < q ? 0.6 * alto : 0); });
        carteles.forEach((q, j) => q.aparecer(pista(t, [[cuando[j] + 0.02, 0], [cuando[j] + 0.22, 1]])));
        const m = manos[0]; m.salir(1); m.g.scale.setScalar(1.3); m.g.rotation.set(0.42, -PI / 2 - 0.3, 0, 'YXZ'); m.acomodar(t, 0.25); m.borde(2.2);
        apoyar(m, 1.57 + xm + 0.03, 0.17 + 0.6 * alto, -1.55);
        return { expo: 1.2, sub: 0.14, silueta: false, rendija: 1, apert: 0.9, viento: 0.8, luzCara: luzPu([0.4, 2.8, 5.6], [0.9, 0.2, 2.2], 9, 0xffd8b0), borde: [{ p: [-1.6, 2, 1.4], i: 6 }, { p: [2.8, 1.8, 3], i: 7 }] }; } },
    // ahí paró: la mano sobre el hueco
    // ahí paró: la mano sobre el hueco
    { id: 'a9a', en: [9, 0], pa: true, foto: 0.75, cam: [{ p: [0.01, 2.2, 4.9], l: [0.01, 0.18, 1.7], f: 34 }, { p: [0.01, 2.1, 4.72], l: [0.01, 0.18, 1.7], f: 34 }],
      pose: ({ t, d }) => { afueraPuerta(); fila.g.visible = true; fila.poner(9); marca.visible = true;
        const fr = d * 0.34, w = (d - fr) / 2, golpe = pista(t, [[fr - 0.05, 0], [fr + w * 0.45, 1], [fr + w * 0.7, 0], [fr + w * 1.25, 1], [fr + w * 1.5, 0]]);
        const m = manos[0]; m.salir(1); m.g.rotation.y = PI + 0.8; m.solo(1); m.borde(1.8);
        const llega = 1 - suave(0, fr, t); apoyar(m, marca.position.x + 0.06 + 0.55 * llega, 0.05 + 0.14 * llega, marca.position.z + 0.1 * llega); m.golpecito(golpe);
        return { expo: 1.2, sub: 0.19, silueta: false, rendija: 1, apert: 0.9, viento: 0.8, luzCara: luzPu([-0.8, 2.8, 4], [0, 0, 2], 7, 0xffd8b0) }; } },
    // silbido lejísimos: plano quieto; el ala ya está ADENTRO, detrás de Pulga
    { id: 'a9b', en: [9, 6], foto: 0.9, cam: [{ p: [0.6, 2.9, 8.4], l: [-0.85, 2.3, -2], f: 36 }, { p: [0.55, 2.85, 7.8], l: [-0.85, 2.3, -2], f: 36 }],
      pose: ({ t, d }) => { sentadaPiso(-0.6, -0.75, 0.15); vivo(pu, t, { semilla: 13, cuanto: 0.4 }); brazoPu(0, [-0.3, 0.02, 0.25]); brazoPu(1, [0.3, 0.02, 0.25]);
        caraEn(pu, t, [[0, 'enormes']], { mira: [pista(t, [[0, 0.62], [d * 0.3, 0.62], [d * 0.5, -0.1], [d * 0.62, 0.3], [d * 0.85, -0.6]]), pista(t, [[0, 0], [d * 0.5, -0.12]])] });
        ponerCo(0.55, -1.15, -0.3, { t, orejas: -0.6 });
        const u = clamp(t / d); acecho(t, 0.6 * u + 0.4 * suave(0, 1, u));
        set.mesaFarol.position.set(0.85, 1.0, -2.55);
        const m = manos[0]; m.salir(pista(t, [[0.1, 0.7], [1.1, 0]])); m.g.position.set(2.1, 0, -3.35); m.g.rotation.y = 0;
        return { expo: 1.05, sub: 0.82, azul: 0.85, farol: 0.75, llama: pista(t, [[0.2, 0], [d * 0.75, 1]]), apert: 0.9, foco: 9, luzCara: luzPu([0.6, 3, 2], [-1, 1.7, -0.8], 8, 0xffd0a8), borde: [{ p: [-0.4, 4.4, -1.6], i: 5 }] }; } },
    // ¡Ladrá, Coco!
    { id: 'a10', en: [10, 0], foto: 0.4, cam: [{ p: [0.6, 2.7, 7.4], l: [-0.85, 2.3, -2], f: 35 }, { p: [0.55, 2.65, 6.9], l: [-0.85, 2.28, -2], f: 35 }],
      pose: ({ t, tg, T }) => { const giro = pista(t, [[0, 0.15], [0.12, 0.02], [0.45, 0.85], [0.7, 0.62]]); ponerPu(-0.6, -1.0, giro, 0.16 * Math.sin(PI * clamp((t - 0.1) / 0.36))); pu.cab.rotation.x = 0.1; pu.cab.rotation.y = pista(t, [[0.2, 0], [0.6, -0.15]]);
        caraEn(pu, t, [[0, 'enormes'], [0.2, 'alarido', { dur: 0.14 }], [0.85, 'puchero']], { mira: [0.2, -0.15] });
        brazoPu(1, [0.5, 0.38, 0.42], 0.15);
        ponerCo(0.55, -1.15, -0.3, { t, orejas: -0.8 });
        acecho(tg, 1);   // sigue adentro, donde quedó
        return { expo: 1.05, sub: 0.82, azul: 0.9, apert: 1.1, luzCara: luzPu([0.4, 3.6, 2], [-0.6, 2, -1.3], 11, 0xffd0a8), borde: [{ p: [-2, 3.4, -2.4], i: 6 }] }; } },
    // Coco: tenía un hueso en la boca. Detrás, el ala dentro de la pieza
    { id: 'a11', en: [11, 0], foto: 0.7, cam: [{ p: [1.4, 1.95, 2.8], l: [-0.05, 1.72, -1.7], f: 31 }, { p: [1.12, 1.86, 2.1], l: [-0.05, 1.7, -1.7], f: 31 }],
      pose: ({ t, T }) => { const o = pista(t, [[0.15, 0], [0.85, -1]]); ponerCo(0.1, -1.55, 0.36, { t, orejas: o, mira: [0, pista(t, [[0.8, -0.55], [1.25, 0.18]])] }); co.cab.rotation.x += pista(t, [[0, 0.1], [0.8, 0.24], [1.5, -0.03]]); co.cab.rotation.z = pista(t, [[T(11, 5), 0], [T(11, 5) + 0.8, 0.09]]);
        al.g.visible = true; al.g.position.set(-0.42, pista(t, [[0, 3.0], [T(11, 5) + 0.25, 2.55], [T(11, 5) + 2, 2.42]]), -2.7); al.g.scale.set(0.84, 0.84, 0.32); al.respirar(t); al.borde(0.12);
        return { expo: 1.05, sub: 0.82, azul: 0.85, apert: 1.8, foco: cam.position.distanceTo(V(0.3, 1.65, -1.1)), luzCara: luzPu([1.2, 3, 1], [0.2, 1.6, -1.3], 9, 0xffd0a8), borde: [{ p: [-1.2, 2.6, -2], i: 5 }] }; } },
    // la mano abierta frente a Coco: ¿se lo devolvés?
    { id: 'a12a', en: [12, 0], foto: 0.6, cam: [{ p: [0.2, 3.35, 6.3], l: [0.0, 1.2, -1.5], f: 33 }, { p: [0.18, 3.25, 5.9], l: [0.0, 1.2, -1.5], f: 33 }],
      pose: ({ t, k }) => { ponerCo(-0.68, -1.35, 0.55, { t, orejas: -0.8, mira: [0.2, 0] }); co.cab.rotation.y += -0.15;
        ofrece.salir(pista(t, [[0, 0.75], [0.6, 1]])); ofrece.palma(1); ofrece.abrir(pista(t, [[0.15, 0], [1.6, 0.85]])); ofrece.g.position.set(lerp(2.85, 1.9, k), 0.12, -0.25); ofrece.g.rotation.y = -1.66; ofrece.g.rotation.z = -0.55; ofrece.borde(3.2);
        ponerPu(0.55, -2.25, -0.45); vivo(pu, t, { semilla: 14, cuanto: 0.5 }); const m = pista(t, [[0.9, 0], [1.3, 1], [2.3, 1], [2.7, 0]]); pu.cab.rotation.x = 0.08; pu.cab.rotation.y += -0.1 * m;
        caraEn(pu, t, [[0, 'atonita']], { mira: [lerp(-0.2, -0.55, m), lerp(-0.3, -0.05, m)] });
        return { ov: [{ tipo: 'carta', l1: '¿SE LO DEVOLVÉS?', l2: 'SÍ / NO' }], expo: 1.05, sub: 0.81, azul: 0.8, apert: 0.9, foco: 7, luzCara: luzPu([0.6, 3.8, 2.4], [-0.3, 1.8, -1.4], 10, 0xffd0a8), borde: [{ p: [1.4, 2.2, -0.6], i: 4 }] }; } },
    // huyeron al patio: llegan jadeando, miran para el lado equivocado y él sube del pasto. Empalma con a0
    { id: 'a12b', en: [12, 10], pa: true, foto: 0.7, cam: [{ p: [0, 2.4, 15.0], l: [-0.02, 3.1, 0], f: 37.5 }, A0[0]], pose: ({ t, d }) => ({ ...apertura(t - d), ov: [], u: t - d }) },
  ];
  const TT = T;
  const W = cortes(T, tomas);
  // el silbido bajito arranca con la última palabra de la línea 3: ahí entra la sombra
  tomas.forEach((q, i) => { if (q.tras) { q.t0 = W(...q.en) + 0.1; tomas[i - 1].t1 = q.t0; } });
  tomas.forEach((q, i) => { if (q.id === 'a2b') { q.t0 = Math.max(q.t0, tomas[i - 1].t0 + 2.5); tomas[i - 1].t1 = q.t0; } });
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [co, 3.7, 2.0, 0.082]]);

  let escena = sc;
  const base = () => {
    sc.add(pu.g, co.g, fila.g, marca, ...carteles.map(c => c.g), manos[0].g, rueda.g, suelto); ex.add(sil.g);
    patio.rancho.visible = true; patio.arbol.visible = patio.cruz.visible = false; farol.g.visible = sendero.visible = false; volcados.forEach(h => h.visible = false); abuelo.g.visible = joven.g.visible = perro.g.visible = soga.visible = false;
    rueda.g.position.set(2.05, 0, -2.6); rueda.g.rotation.set(0, 0, 0); sil.g.rotation.set(0, 0, 0); sil.g.position.set(0, 0, 0); manos[0].solo(0);
    pu.g.visible = co.g.visible = false; lejos.g.visible = al.g.visible = sil.g.visible = false; al.silbar(0); al.g.rotation.set(0, 0, 0); al.cab.rotation.x = 0.14; sil.g.scale.setScalar(1); matas.visible = somala.visible = false;
    pu.g.scale.setScalar(1); pu.cab.rotation.set(0, 0, 0); pu.cab.scale.set(1, 1, 1); pu.torso.rotation.set(0, 0, 0); pu.torso.position.set(0, 0.78, 0); pu.torso.scale.set(1, 1, 1); pu.cara('neutra'); pu.reposo(); patas(0, 0);
    co.reposo(); co.g.position.set(0, 0, 0); co.cab.rotation.set(0, 0, 0); co.torso.rotation.z = 0; co.cara(); co.hueso(false);
    [...manos, ofrece].forEach(m => { m.g.scale.set(1, 1, 1); m.g.rotation.set(0, 0, 0); m.golpecito(0); m.palma(0); m.acomodar(0, 0); m.salir(0); });
    fila.g.visible = rueda.g.visible = suelto.visible = marca.visible = false; set.mesaFarol.position.set(-3.1, 0, -1.6); campo.luna.position.set(-5, 13, -30); campo.luna.scale.setScalar(1); carteles.forEach(c => c.aparecer(0));
  };

  return { get scene() { return escena; }, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    const l = camara(cam, q.cam, avance(k));
    base(); escena = q.ext ? ex : q.pa ? pa : sc; escena.updateMatrixWorld(true);
    const o = q.pose({ t, tg, k, d, T: (li, w, fin) => W(li, w, fin) - q.t0 });
    // vida de base suave en todo lo visible (misma fase en a0 y a12b para empalmar el loop)
    const v = o.u ?? tg;
    if (pu.g.visible) { pu.torso.position.x += 0.02 * Math.sin(v * 1.35); pu.torso.rotation.z += 0.022 * Math.sin(v * 1.05 + 1); pu.torso.scale.z *= 1 + 0.02 * Math.sin(v * 1.9); pu.cab.rotation.x += 0.03 * Math.sin(v * 1.7 + 0.5); pu.cab.rotation.y += 0.05 * Math.sin(v * 0.95 + 2); }
    if (co.g.visible) { co.cab.rotation.y += 0.08 * Math.sin(v * 1.2 + 0.7); co.cab.rotation.x += 0.035 * Math.sin(v * 1.85); co.torso.rotation.z += 0.022 * Math.sin(v * 1.1); }
    if (!['a4a', 'a4b', 'a7', 'a12b'].includes(q.id)) parpadear(tg);
    (q.ext ? campo : q.pa ? patio : set).estado(o.u ?? tg, o);
    if (farol.g.visible) { pu.g.updateMatrixWorld(true); farol.g.position.copy(mundo(pu.brazos[0].mano.g)); }
    return { ov: [], ...o, id: q.id, foco: o.foco ?? cam.position.distanceTo(l), apert: o.apert ?? 1.6, expo: o.expo ?? 1, bloom: 0.1 };
  } };
}
