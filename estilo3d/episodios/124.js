// 124 EL SILBÓN. Si lo oís lejos, ya está en tu puerta. Pulga y Coco (con un hueso en la boca desde el cuadro 1)
import { THREE, V, clamp, lerp, suave } from '../lib/base.js';
import { rancho } from '../lib/set_rancho.js';
import { llano } from '../lib/set_llano.js';
import { silbon, ala, manoSilbon } from '../lib/silbon.js';
import { filaHuesos, huesosRodando, cartelNumero, sombraChina, hueso } from '../lib/props_silbon.js';
import { pulga } from '../lib/reparto.js';
import { coco } from '../lib/familia.js';
import { textura } from '../lib/materiales.js';
import { cortes, camara, avance, parpadeo, ant, mundo } from '../lib/episodio.js';
import { rostro, caraEn, hablar } from '../lib/caras.js';
import { pista, resorte, vivo, articular } from '../lib/movimiento.js';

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

  // sombras chinas sobre la pared lisa
  const chinas = { padre: sombraChina('padre'), hijo: sombraChina('hijo'), abuelo: sombraChina('abuelo'), aji: sombraChina('aji'), perro: sombraChina('perro'), flaca: sombraChina('flaca') };
  Object.values(chinas).forEach(c => sc.add(c.g));
  const sombra = (n, x, y, s, t, f = 0) => { set.ristra.visible = false; const c = chinas[n]; c.g.visible = true; c.opacidad(1); // balanceo suave de la llama
    c.g.position.set(x + 0.06 * Math.sin(t * 1.9 + f) + 0.012 * Math.sin(t * 4.3), y, -2.988); c.g.rotation.z = 0.035 * Math.sin(t * 1.9 + f - 0.7); c.g.scale.set(s * (1 - 0.012 * Math.sin(t * 2.8 + f)), s * (1 + 0.025 * Math.sin(t * 2.8 + f)), 1); return c; };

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
  const enVidrio = (t, x, y, s = 0.9, z = -3.55) => { al.g.visible = true; al.g.position.set(x, y, z); al.g.scale.set(s, s, s * 0.3); al.respirar(t); al.borde(0.55); };
  const luzPu = (p, a, i = 12, color = 0xffc090) => ({ p, a, i, color });

  // cuadro de apertura y cierre (u = tiempo global; u<0 al final para empalmar)
  const A0 = [{ p: [-0.5, 2.7, 8], l: [-0.62, 2.12, -2.5], f: 31 }, { p: [-0.55, 2.68, 7.6], l: [-0.62, 2.12, -2.5], f: 30.6 }];
  // el Silbón en la ventana: sube en a12b, está en el cuadro 0, se agacha bajo el marco (cerca..tranquilo), vuelve más pegado (lejos) y se inclina (corré)
  const vigia = u => {
    const y = pista(u, [[-1.5, 0.1], [-0.12, 3.05], [0.3, 3.05], [0.82, 0.1], [1.84, 0.1], [2.38, 3.02]]), cerca = u > 1.2 ? 1 : 0, inclina = pista(u, [[2.45, 0], [3.05, 1]]), sigue = pista(u, [[3.0, 0], [4.7, 1]]);
    al.g.visible = true; al.g.position.set(-0.76 - 0.34 * inclina, y - 0.18 * inclina, -3.55 + 0.1 * cerca); const s = 0.85 + 0.15 * cerca + 0.05 * sigue;
    al.g.scale.set(s, s, s * 0.3); al.g.rotation.z = 0.27 * inclina + 0.05 * sigue; al.cab.rotation.x += 0.12 * inclina; al.respirar(u); al.borde(0.2);
  };
  const apertura = u => {
    const gira = pista(u, [[0.36, 0], [0.9, 1], [1.3, 1], [1.82, 0]]);   // se da vuelta a mirar: ya no hay nadie
    const salto = (a, b) => Math.sin(PI * clamp((u - a) / (b - a)));   // saltito en cada giro: los pies no patinan
    ponerPu(-1.62, -1.1, lerp(1.2, 2.3, gira), 0.11 * (salto(0.36, 0.9) + salto(1.3, 1.82))); pu.cab.rotation.z = -0.14 * (1 - gira); pu.cab.rotation.x = 0.02; vivo(pu, u, { semilla: 2, cuanto: 0.5 });
    pu.cab.rotation.y += 0.15 * gira + 0.55 * (pista(u + 0.13, [[0.36, 0], [0.9, 1], [1.3, 1], [1.82, 0]]) - gira);   // la cabeza va adelante del cuerpo
    caraEn(pu, u, [[-9, 'preocupada'], [1.3, 'aliviada', { dur: 0.3 }]], { mira: [lerp(0.35, -0.1, gira), 0.05] });
    ponerCo(0.28, -1.75, -0.42, { t: u, mira: [0.1, 0] }); vigia(u);
    return { expo: 1.0, sub: 0.8, apert: 1.0, viento: 2.6, luzCara: luzPu([-0.2, 4, 3], [-1.0, 2.1, -1.5], 11), borde: [{ p: [-2.2, 3.4, -2.6], i: 5 }] };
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

  const tomas = [
    { id: 'a0', en: [0, 0], foto: 0.05, cam: A0, pose: ({ tg }) => ({ ...apertura(tg), u: tg, ov: tg < 2.3 ? [{ tipo: 'gancho' }] : [] }) },
    // "lejos": vuelve a subir, más pegado al vidrio, y en "corré" se le inclina encima
    { id: 'a0b', en: [0, 5], foto: 0.75, cam: [A0[1], { p: [-0.65, 2.7, 7.0], l: [-0.68, 2.3, -2.5], f: 30 }],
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
    { id: 'a2a', en: [2, 0], ext: true, foto: 0.7, cam: [{ p: [-3.6, 1.5, 14.6], l: [-4.75, 3.85, -3], f: 40 }, { p: [-3.7, 1.45, 13.8], l: [-4.85, 3.9, -3], f: 40 }],
      pose: ({ t }) => { sil.g.visible = true; sil.reposo(); const dz = sil.caminar(0.3 + t / 1.6); sil.respirar(t); sil.vaiven(1); sil.borde(1.7); sil.g.rotation.y = -0.85; sil.g.position.set(-3.45 - Math.sin(0.85) * dz, 0, -1.6 + Math.cos(0.85) * dz); campo.luna.position.set(-10.2, 12.6, -30); campo.luna.scale.setScalar(1.8);
        return { expo: 1.05, sub: 0.81, apert: 0.5, silueta: false, ventana: 0.6, viento: 1.1 }; } },
    // sombras chinas: el hijo, el padre que ya no está, la bolsa
    { id: 'a2b', en: [2, 5], foto: 0.85, cam: [{ p: [-0.5, 2.75, 5.6], l: [-0.1, 2.55, -3], f: 36 }, { p: [-0.25, 2.75, 5.0], l: [0.0, 2.55, -3], f: 36 }],
      pose: ({ t, T }) => { const papa = Math.max(T(2, 8), 0.45), carga = Math.max(T(2, 10), 1.0);
        const p = sombra('padre', -0.85, 1.05, 0.92, t); p.opacidad(1 - suave(papa, papa + 0.6, t)); p.g.position.y += 0.14 * suave(papa, papa + 0.6, t);
        const h = sombra('hijo', 0.25, 1.05, 0.92, t, 2); h.bolsa(t > carga - 0.06); h.g.rotation.z += -0.1 * resorte(t, carga, { rebote: 0.3, dur: 0.6 });
        ponerPu(-0.72, -0.35, 1.12, -0.45); pu.cab.rotation.set(-0.14, 0.12, 0); vivo(pu, t, { semilla: 7, cuanto: 0.6 }); caraEn(pu, t, [[0, 'preocupada']], { mira: [0.12, 0.25] });
        return { expo: 0.95, sub: 0.82, lisa: true, apert: 0.9, foco: 8.2, farol: 0.9, luzCara: luzPu([0.6, 3, 2], [-0.9, 2, -0.35], 8) }; } },
    { id: 'a3a', en: [3, 0], cam: [{ p: [0.4, 2.8, 5.2], l: [0.1, 2.7, -3], f: 37 }, { p: [0.15, 2.8, 4.7], l: [0.05, 2.7, -3], f: 37 }],
      pose: ({ t, T }) => { const a = sombra('abuelo', -0.7, 1.1, 0.98, t); a.alzar(pista(t, [[0, 0.3], [T(3, 3) - 0.3, 0.18], [T(3, 3) + 0.25, 1.05], [T(3, 3) + 0.65, 0.88], [T(3, 3) + 1.2, 0.95]])); a.g.rotation.z += pista(t, [[0, 0], [T(3, 3) - 0.25, 0.06], [T(3, 3) + 0.3, -0.07], [T(3, 3) + 0.9, 0]]);
        sombra('aji', 0.62, 2.0, 1.05, t, 1.4);
        ponerPu(0.72, -0.35, -1.12, -0.47); pu.cab.rotation.set(-0.14, -0.12, 0); set.mesaFarol.position.set(-1.05, -0.05, -1.4); vivo(pu, t, { semilla: 8, cuanto: 0.6 }); caraEn(pu, t, [[0, 'trago']], { mira: [-0.12, 0.25] });
        return { expo: 0.95, sub: 0.82, lisa: true, apert: 0.9, foco: 7.8, farol: 0.55, luzCara: luzPu([-0.6, 3, 2], [0.95, 2, -0.35], 8) }; } },
    // le echó un perro: ladra y la flaca huye. Abajo, Coco con su hueso mira
    { id: 'a3b', en: [3, 7], foto: 0.4, cam: [{ p: [0.1, 2.3, 6], l: [0.05, 2.15, -3], f: 36 }, { p: [0.1, 2.3, 5.4], l: [0.05, 2.15, -3], f: 36 }],
      pose: ({ t, T }) => { const lad = t > 0.15 ? Math.sin((t - 0.15) * 7) ** 2 * (1 - 0.5 * suave(1.0, 1.5, t)) : 0;
        const pe = sombra('perro', -0.72, 1.55, 0.85, t); pe.ladrar(lad); pe.g.position.x += 0.07 * lad; pe.g.rotation.z += -0.06 * lad; const fl = sombra('flaca', 0.45, 1.5, 0.85, t, 2), h = pista(t, [[0.25, 0], [0.8, 0.2], [1.9, 0.75]]); fl.huir(h); fl.g.position.y += 0.08 * Math.sin(t * 6) ** 2 * suave(0.3, 0.7, t); fl.g.rotation.z += -0.08 * suave(0.2, 0.8, t);
        ponerCo(0.6, 0.4, -1.75, { t, orejas: 0.7 }); co.cab.rotation.y += -0.2; co.cab.rotation.x += -0.1;
        return { expo: 1.0, sub: 0.13, lisa: true, apert: 0.9, foco: 8, luzCara: luzPu([-2.5, 2.5, 2.5], [0.5, 1.3, 0.55], 10) }; } },
    // silbido BAJITO: sombra pegada al vidrio, se empaña. Pulga de espaldas
    { id: 'a4a', en: [3, 14], tras: true, cam: [{ p: [-0.35, 2.6, 7.2], l: [-0.95, 2.4, -2.5], f: 33 }, { p: [-0.5, 2.6, 6.3], l: [-1.0, 2.45, -2.5], f: 33 }],
      pose: ({ t }) => { const k = pista(t, [[0, 0], [0.55, 1]]); enVidrio(t, -0.5, lerp(2.3, 3.12, k), 0.68, -3.45); al.silbar(0.8);
        ponerPu(-1.55, -1.6, -0.45); vivo(pu, t, { semilla: 9, cuanto: 0.5 }); caraEn(pu, t, [[0, 'sonrisa'], [0.3, 'neutra', { dur: 0.55 }], [0.95, 'preocupada', { dur: 0.35 }], [1.45, 'miedo', { dur: 0.3 }]], { mira: [-0.5, 0] });
        ponerCo(0.22, -1.6, -0.45, { t, orejas: pista(t, [[0.1, 0], [0.4, 1]]), cara: t > 0.3 ? 'alerta' : 'neutra' });
        return { expo: 1.0, sub: 0.8, vaho: 0.85 * suave(0.3, 1.8, t), vahoZ: -3.85, apert: 1.2, azul: 0.35, luzCara: luzPu([-0.3, 3.6, 2.5], [-1.6, 2.2, -1.5], 11) }; } },
    { id: 'a4b', en: [4, 5], foto: 0.75, cam: [{ p: [-0.6, 2.5, 5.3], l: [-1.05, 2.55, -2.3], f: 32 }, { p: [-0.65, 2.5, 4.95], l: [-1.07, 2.55, -2.3], f: 32 }],
      pose: ({ t, tg, T }) => { enVidrio(tg, -0.48, 3.2, 0.56, -3.45);
        const g = T(4, 7); ponerPu(-1.55, -1.5, 0.15, 0.02 * Math.sin(t * 20) * 0); pu.cab.rotation.x = -0.1 * suave(g - 0.1, g + 0.15, t); vivo(pu, t, { semilla: 3, cuanto: 0.4 });
        caraEn(pu, t, [[0, 'miedo'], [g - 0.04, 'alarido', { dur: 0.14 }], [T(4, 9, 1) + 0.05, 'miedo']]);
        { const { P, mira } = pu.actual, k = suave(g - 0.05, g + 0.1, t) * (1 - suave(T(4, 9, 1), T(4, 9, 1) + 0.15, t));   // ojos y boca bien abiertos; la boca marca las sílabas
          const cierra = [T(4, 8) - 0.02, T(4, 9) - 0.02].reduce((s, c) => Math.max(s, Math.exp(-(((t - c) / 0.05) ** 2))), 0);
          pu.rostro.aplicar({ ...P, sup: P.sup + 0.18 * k, ab: P.ab * (1 - 0.5 * cierra * k), w: P.w + 0.015 * k }, mira); }
        const gk = pista(t, [[g - 0.3, 0], [g - 0.12, -0.25], [g + 0.14, 1], [g + 0.6, 0.55]]); pu.torso.position.y += 0.06 * gk; pu.torso.rotation.x += 0.07 * gk; pu.cab.rotation.x += 0.06 * gk;
        brazoPu(0, [-0.42, 0.2 + 0.18 * gk, 0.2]); brazoPu(1, [0.42, 0.2 + 0.18 * gk, 0.2]);
        return { expo: 1.0, sub: 0.8, azul: 0.35, vaho: 0.85, vahoZ: -3.85, apert: 1.4, luzCara: luzPu([-0.2, 3.8, 1.8], [-1.55, 2.4, -1.5], 12) }; } },
    // Coco suelta el hueso y ladra
    { id: 'a5a', en: [5, 0], foto: 0.7, cam: [{ p: [1.7, 1.7, 3.9], l: [0.1, 1.15, -1.7], f: 34 }, { p: [1.55, 1.65, 3.6], l: [0.08, 1.15, -1.7], f: 34 }],
      pose: ({ t, T }) => { const para = pista(t, [[0, 1], [0.26, 0]]), suelta = 0.2, l0 = Math.max(0.34, T(5, 1));
        let lad = 0, pre = 0; for (let n = 0; n < 3; n++) { const u = (t - l0 - 0.35 * n) / 0.34; if (u > 0 && u < 1) lad = Math.sin(PI * u) ** 2; }
        ponerCo(0.4, -1.55, -0.5, { t: 0, sienta: para, orejas: -0.62 - 0.2 * lad, cara: 'alerta', mira: [-0.2, 0.1], hueso: t < suelta }); if (t >= suelta) co.boca(0.75 * lad, false);
        co.cab.rotation.y += -0.18; co.cab.rotation.x += -0.04 - 0.2 * lad; co.cab.rotation.z += 0.12 * lad; co.torso.rotation.x += -0.1 * lad; co.g.position.x -= 0.13 * lad; co.g.position.y = 0.11 * lad; co.g.position.z -= 0.06 * lad; co.menear(0, 0);
        if (t >= suelta) { const u = t - suelta, y0 = 1.3, caida = Math.min(u / 0.42, 1), reb = u > 0.42 && u < 0.72 ? 0.2 * Math.sin((u - 0.42) / 0.3 * PI) : 0;
          suelto.visible = true; suelto.position.set(lerp(-0.02, 0.28, caida), lerp(y0, 0.09, caida * caida) + reb, lerp(-0.6, -0.5, caida)); suelto.rotation.set(0, lerp(-0.2, 0.55, caida), (1 - caida) * 1.2); }
        return { expo: 1.05, sub: 0.82, azul: 0.3, apert: 1.6, luzCara: luzPu([1.8, 3.2, 1.5], [0.2, 1.2, -1.4], 10), borde: [{ p: [-1, 3, -2.5], i: 6 }] }; } },
    // los pasos se alejan: patas larguísimas que se achican en el llano. Salvados
    { id: 'a5b', en: [5, 4], foto: 0.65, cam: [{ p: [-0.45, 3.4, 7.6], l: [-0.75, 1.85, -3], f: 35 }, { p: [-0.5, 3.35, 7.2], l: [-0.75, 1.85, -3], f: 35 }],
      pose: ({ t, T }) => { const fin = T(5, 9) - 0.05, k = clamp(t / fin); lejos.g.visible = t < fin; lejos.reposo(); lejos.caminar(0.25 + t / 0.65); lejos.respirar(t); lejos.vaiven(1); lejos.borde(1.4);
        lejos.g.scale.setScalar(lerp(0.5, 0.13, suave(0, 1, k * 0.9 + 0.05))); lejos.g.rotation.y = PI - 0.95; lejos.g.position.set(lerp(-0.75, 0.95, k), lerp(0.3, 1.75, k), lerp(-4.3, -5.7, k));
        const s = T(5, 9); ponerPu(-1.65, -1.4, 0.35); vivo(pu, t, { semilla: 6 }); caraEn(pu, t, [[0, 'preocupada'], [s - 0.1, 'aliviada']], { mira: [0.1, 0] });
        ponerCo(0.2, -1.4, -0.35, { t, sienta: pista(t, [[s - 0.3, 0], [s + 0.2, 1]]), hueso: false, orejas: 0.3, cara: t > s ? 'contento' : 'alerta' }); co.menear(t, 0.45 + 0.55 * suave(s, s + 0.4, t));
        suelto.visible = true; suelto.position.set(-0.62, 0.09, -2.6); suelto.rotation.set(0, 0.35, 0);
        return { expo: 1.05, sub: 0.82, azul: 0.3, apert: 0.8, foco: 9, luzCara: luzPu([-0.4, 4, 2.5], [-1.2, 1.8, -1.4], 9) }; } },
    // algo se sienta en la puerta
    { id: 'a6a', en: [6, 0], foto: 0.8, cam: [{ p: [1.4, 2.2, 6.4], l: [1.7, 1.65, -3], f: 36 }, { p: [1.6, 1.9, 5.4], l: [1.8, 1.35, -3], f: 36 }],
      pose: ({ t, T }) => { const s = T(6, 3); const baja = pista(t, [[s - 0.45, 0], [s + 0.1, 0.45], [s + 0.55, 1.0]]), tapa = pista(t, [[s + 0.1, 0], [s + 0.55, 0.95], [s + 0.75, 1]]);
        ponerCo(0.7, -1.7, 1.5, { t, sienta: 1, hueso: false, cara: 'alerta', orejas: -0.8 - 0.2 * suave(s, s + 0.4, t) }); co.serio(); co.boca(0); co.cab.rotation.y += -0.6; co.cab.rotation.x += 0.2;
        suelto.visible = true; suelto.position.set(1.35, 0.09, -1.4); suelto.rotation.set(0, 0.25, 0);
        return { expo: 1.1, sub: 0.82, azul: 1, tapa, baja, apert: 0.8, foco: 8.4, borde: [{ p: [0.6, 3, -1.8], i: 6 }] }; } },
    // vuelca la bolsa: huesos ruedan bajo la puerta, asoman dedos
    { id: 'a6b', en: [6, 7], foto: 0.85, cam: [{ p: [1.15, 1.6, 3.0], l: [2.05, 0.2, -2.3], f: 43 }, { p: [1.3, 1.45, 2.6], l: [2.05, 0.18, -2.3], f: 43 }],
      pose: ({ t, T }) => { rueda.g.visible = true; rueda.rodar(pista(t, [[0, 0.1], [1.5, 1]]));
        const e = T(6, 11); manos.forEach((m, i) => { m.salir(0.62 * suave(e - 0.1, e + 0.8, t) - 0.08 * i);
          const u = Math.max(0, t - e - 0.3) * 0.9 + i * 0.5, f = u % 1, alza = Math.sin(PI * f) ** 2 * suave(e + 0.3, e + 0.6, t), lado = Math.sin(PI * u);   // levanta, corre y apoya, por turnos
          m.g.position.set((i ? 2.95 : 1.2) + 0.12 * lado * suave(e + 0.3, e + 0.6, t), -0.17 + 0.16 * alza, -3.35 + 0.12 * alza); m.g.rotation.y = (i ? -0.14 : 0.14) + 0.08 * lado; m.acomodar(t, 0.3); m.golpecito(0.5 * alza); m.borde(1.6); });
        return { expo: 1.2, sub: 0.2, azul: 1, tapa: 0.75, apert: 1.4 }; } },
    { id: 'a7', en: [7, 0], foto: 0.65, cam: [{ p: [1.7, 2.6, 6.0], l: [0.25, 1.05, -1.5], f: 35 }, { p: [1.45, 2.45, 5.3], l: [0.15, 1.08, -1.5], f: 35 }],
      pose: ({ t, T }) => { sentadaPiso(-0.55, -1.35, 0.8); vivo(pu, t, { semilla: 11, cuanto: 0.5 }); brazoPu(0, [-0.3, 0.02, 0.25]); brazoPu(1, [0.3, 0.02, 0.25]);
        const n = pista(t, [[T(7, 6) - 0.1, 0], [T(7, 6) + 0.4, 1]]); caraEn(pu, t, [[0, 'trago'], [T(7, 11), 'puchero']], { mira: [0.35 - 0.6 * n, -0.15] }); pu.cab.rotation.y += 0.12 - 0.3 * n;
        ponerCo(0.65, -0.9, 0.35, { t, hueso: false, orejas: -1 }); co.serio(); co.boca(0); co.cab.rotation.y += 0.5;
        suelto.visible = true; suelto.position.set(0.3, 0.09, 0.05); suelto.rotation.y = 0.4;
        fila.g.visible = true; fila.poner(pista(t, [[0, 2], [2.8, 6]]));
        const m = manos[0]; m.salir(0.45); m.g.position.set(2.2, 0, -3.3); m.g.rotation.y = 0.12 * Math.sin(t * 2.2); m.acomodar(t, 0.7); m.golpecito(0.5 + 0.5 * Math.sin(t * 4.4)); m.borde(1.6);
        return { expo: 1.1, sub: 0.82, azul: 0.85, farol: 0.7, tapa: 0.8, apert: 1.1, luzCara: luzPu([-2.2, 2.2, 0.8], [-0.4, 1.4, -1.2], 11, 0xffc492), borde: [{ p: [-2.2, 2.6, -2.2], i: 5, color: 0xffa860 }] }; } },
    // Pulga cuenta con él; atrás Coco levanta el hueso
    { id: 'a8a', en: [8, 0], foto: 0.75, cam: [{ p: [0.3, 2.2, 5.1], l: [-0.22, 1.3, -1.5], f: 33 }, { p: [0.2, 2.1, 4.7], l: [-0.25, 1.32, -1.5], f: 33 }],
      pose: ({ t, tg, T, d }) => { sentadaPiso(-0.95, -1.0, 0.45); vivo(pu, t, { semilla: 12, cuanto: 0.5 }); brazoPu(0, [-0.3, 0.02, 0.25]); brazoPu(1, [0.28, 0.12, 0.3]);
        caraEn(pu, t, [[0, 'concentrada']], { mira: [0.4, -0.2] });
        { const { P, mira } = pu.actual; pu.rostro.aplicar({ ...P, ab: 0.075 * Math.sin(PI * 1.8 * t) ** 2 }, mira); }   // cuenta moviendo los labios
        const g = pista(t, [[0.22, 0], [0.62, 1], [0.8, 1], [1.2, 0]]), tiene = t > 0.78;
        ponerCo(0.4, -1.45, -0.3, { t, sienta: 1 - g * 0.9, hueso: tiene, orejas: -0.95 }); co.serio(); co.olfatear(g * 0.75); if (tiene) co.boca(0.07);
        if (!tiene) { suelto.visible = true; suelto.position.set(0.18, 0.09, -0.55); suelto.rotation.y = -0.2; }
        return { expo: 1.05, sub: 0.82, azul: 1, apert: 1.6, foco: 6, luzCara: luzPu([0.6, 3.2, 1.2], [-0.9, 1.8, -0.9], 10, 0xffd0a8), borde: [{ p: [1.2, 2.4, -2.6], i: 6 }] }; } },
    // cada número apoya un hueso y aparece su cartelito
    { id: 'a8b', en: [8, 6], foto: 0.95, cam: [{ p: [2.3, 4.15, 2.55], l: [2.85, 0.05, -1.45], f: 34 }, { p: [2.72, 3.05, 1.45], l: [3.0, 0.05, -1.45], f: 34 }],
      pose: ({ t, T }) => { const cuando = [6, 8, 10].map(w => T(8, w)); fila.g.visible = true;
        fila.poner(6 + cuando.reduce((s, c) => s + suave(c - 0.14, c + 0.04, t), 0));
        cuando.forEach((c, j) => { const u = clamp((t - c + 0.2) / 0.22), r = clamp((t - c - 0.02) / 0.2); fila.huesos[6 + j].visible = t > c - 0.2; fila.huesos[6 + j].position.y = 0.085 + 0.45 * (1 - u * u) + 0.11 * Math.sin(PI * r); });
        carteles.forEach((c, j) => c.aparecer(pista(t, [[cuando[j] + 0.02, 0], [cuando[j] + 0.22, 1]])));
        const j = cuando.filter(c => t > c + 0.22).length, xm = 1.57 + pista(t, [[0, fila.x(8)], [cuando[0] + 0.25, fila.x(8)], [cuando[1] - 0.1, fila.x(9)], [cuando[1] + 0.25, fila.x(9)], [cuando[2] - 0.1, fila.x(10)]]);
        const m = manos[0]; m.salir(1); m.g.scale.set(1, 1, 0.52); m.g.position.set(xm - 0.05, 0.08, -3.05); m.g.rotation.y = 0; m.acomodar(t, 0.3); m.borde(1.8);
        return { expo: 1.2, sub: 0.14, azul: 1, apert: 0.9, tapa: 0.7, luzCara: luzPu([2.6, 2.6, 1.4], [3, 0.2, -1.4], 9, 0xffd8b0) }; } },
    // ahí paró: la mano sobre el hueco
    { id: 'a9a', en: [9, 0], foto: 0.75, cam: [{ p: [2.11, 2.16, 1.16], l: [2.11, 0.18, -1.92], f: 34 }, { p: [2.11, 2.08, 1.04], l: [2.11, 0.18, -1.92], f: 34 }],
      pose: ({ t, d }) => { fila.g.visible = true; fila.poner(9); marca.visible = true;
        const fr = d * 0.34, w = (d - fr) / 2, golpe = pista(t, [[fr - 0.05, 0], [fr + w * 0.45, 1], [fr + w * 0.7, 0], [fr + w * 1.25, 1], [fr + w * 1.5, 0]]);
        const m = manos[0]; m.salir(1); m.g.scale.set(1, 1, 0.56); m.g.rotation.y = -0.82; m.solo(1); m.golpecito(golpe); m.borde(1.8);
        // se apoya la punta del índice adentro de la marca: se mide con el dedo abajo y se corre el brazo
        m.golpecito(0); m.g.position.set(0, 0, 0); m.g.updateMatrixWorld(true); const falange = m.mano.dedos[1][2], punta = falange.localToWorld(V(0, 0, falange.userData.L)); m.golpecito(golpe);
        const llega = 1 - suave(0, fr, t); m.g.position.set(marca.position.x + 0.06 - punta.x + 0.55 * llega, 0.05 - punta.y + 0.14 * llega, marca.position.z - punta.z - 0.1 * llega);
        return { expo: 1.2, sub: 0.19, azul: 1, apert: 0.9, tapa: 0.7, luzCara: luzPu([1.4, 2.8, 0.2], [2.1, 0, -1.6], 6, 0xffd8b0) }; } },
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
    { id: 'a12b', en: [12, 10], foto: 0.7, cam: [{ p: [-0.45, 2.72, 8.4], l: [-0.62, 2.12, -2.5], f: 31.4 }, A0[0]], pose: ({ t, d }) => ({ ...apertura(t - d), ov: [], u: t - d }) },
  ];
  const TT = T;
  const W = cortes(T, tomas);
  // el silbido bajito arranca con la última palabra de la línea 3: ahí entra la sombra
  tomas.forEach((q, i) => { if (q.tras) { q.t0 = W(...q.en) + 0.1; tomas[i - 1].t1 = q.t0; } });
  tomas.forEach((q, i) => { if (q.id === 'a2b') { q.t0 = Math.max(q.t0, tomas[i - 1].t0 + 2.5); tomas[i - 1].t1 = q.t0; } });
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [co, 3.7, 2.0, 0.082]]);

  let escena = sc;
  const base = () => {
    pu.g.visible = co.g.visible = false; lejos.g.visible = al.g.visible = sil.g.visible = false; al.silbar(0); al.g.rotation.set(0, 0, 0); al.cab.rotation.x = 0.14; sil.g.scale.setScalar(1); matas.visible = somala.visible = false;
    pu.g.scale.setScalar(1); pu.cab.rotation.set(0, 0, 0); pu.cab.scale.set(1, 1, 1); pu.torso.rotation.set(0, 0, 0); pu.torso.position.set(0, 0.78, 0); pu.torso.scale.set(1, 1, 1); pu.cara('neutra'); pu.reposo(); patas(0, 0);
    co.reposo(); co.g.position.set(0, 0, 0); co.cab.rotation.set(0, 0, 0); co.torso.rotation.z = 0; co.cara(); co.hueso(false);
    [...manos, ofrece].forEach(m => { m.g.scale.set(1, 1, 1); m.g.rotation.set(0, 0, 0); m.golpecito(0); m.palma(0); m.acomodar(0, 0); m.salir(0); });
    fila.g.visible = rueda.g.visible = suelto.visible = marca.visible = false; set.ristra.visible = true; set.mesaFarol.position.set(-3.1, 0, -1.6); campo.luna.position.set(-5, 13, -30); campo.luna.scale.setScalar(1); carteles.forEach(c => c.aparecer(0));
    Object.values(chinas).forEach(c => c.g.visible = false); chinas.hijo.bolsa(false);
  };

  return { get scene() { return escena; }, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    const l = camara(cam, q.cam, avance(k));
    base(); escena = q.ext ? ex : sc; escena.updateMatrixWorld(true);
    const o = q.pose({ t, tg, k, d, T: (li, w, fin) => W(li, w, fin) - q.t0 });
    // vida de base suave en todo lo visible (misma fase en a0 y a12b para empalmar el loop)
    const v = o.u ?? tg;
    if (pu.g.visible) { pu.torso.position.x += 0.02 * Math.sin(v * 1.35); pu.torso.rotation.z += 0.022 * Math.sin(v * 1.05 + 1); pu.torso.scale.z *= 1 + 0.02 * Math.sin(v * 1.9); pu.cab.rotation.x += 0.03 * Math.sin(v * 1.7 + 0.5); pu.cab.rotation.y += 0.05 * Math.sin(v * 0.95 + 2); }
    if (co.g.visible) { co.cab.rotation.y += 0.08 * Math.sin(v * 1.2 + 0.7); co.cab.rotation.x += 0.035 * Math.sin(v * 1.85); co.torso.rotation.z += 0.022 * Math.sin(v * 1.1); }
    if (!['a2b', 'a3a', 'a4a', 'a4b', 'a7', 'a12b'].includes(q.id)) parpadear(tg);
    (q.ext ? campo : set).estado(o.u ?? tg, o);
    return { ov: [], ...o, id: q.id, foco: o.foco ?? cam.position.distanceTo(l), apert: o.apert ?? 1.6, expo: o.expo ?? 1, bloom: 0.1 };
  } };
}
