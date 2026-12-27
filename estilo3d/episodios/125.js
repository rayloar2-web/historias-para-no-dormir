// 125 EL CADEJO. ¿De qué color es el del barro? (BLANCO; no se dice). Pulga, Coco (collar rojo) y los dos Cadejos.
// Pistas sin nombrar: el falso Coco no tiene collar, deja huellas de casco, un destello rojo; al del barro le asoma un mechón blanco.
import { THREE, V, mesh, grupo, clamp, lerp, suave, azar } from '../lib/base.js';
import { monte } from '../lib/set_monte.js';
import { cadejo, cascoPie, huellaCasco, pataYCola, PASO_CAMINA, PASO_GALOPE, SALTO } from '../lib/cadejo.js';
import { farolMano } from '../lib/props_silbon.js';
import { pulga } from '../lib/reparto.js';
import { coco } from '../lib/familia.js';
import { textura } from '../lib/materiales.js';
import { cortes, camara, avance, parpadeo, mundo } from '../lib/episodio.js';
import { rostro, caraEn } from '../lib/caras.js';
import { pista, vivo, articular, caminar, trotar } from '../lib/movimiento.js';

export default async function (T) {
  const PI = Math.PI, E = 1.15;                               // E = escala de los Cadejos
  const cam = new THREE.PerspectiveCamera(34, 9 / 16, 0.1, 180);
  const sc = new THREE.Scene(), set = monte(sc);
  const pu = articular(pulga()), co = coco(); sc.add(pu.g, co.g); rostro(pu);
  const bl = cadejo({ color: 'blanco' }), ne = cadejo({ color: 'negro' });
  [bl, ne].forEach(c => { c.g.scale.setScalar(E); sc.add(c.g); });
  const farol = farolMano(); sc.add(farol.g);
  const hundido = pataYCola(); sc.add(hundido.pata, hundido.cola);
  let vg = 0;                                                  // tiempo global: respiración de las manos
  const yc = z => 0.12 * z, yb = (x, z) => set.altura.arroyo(x, z);

  // ---------- falso Coco: sin collar, cascos en vez de patitas ----------
  const collar = co.cuello.children.find(o => o.isGroup && Math.abs(o.position.y - 0.19) < 0.01);
  collar.scale.set(1.12, 1.3, 1.12);                          // que ningún mechón lo tape
  const patitas = []; co.g.traverse(m => { if (m.isMesh && Math.abs(m.position.y - 0.085) < 1e-3) patitas.push(m); });
  const cascos = patitas.map(p => { const c = cascoPie(0.95); c.position.set(p.position.x, 0, p.position.z - 0.04); p.parent.add(c); return c; });
  const falso = (v, patas = false) => { collar.visible = !v; patitas.forEach(p => p.visible = !v || patas); cascos.forEach(c => c.visible = v && !patas); };   // patas: todavía disimula
  // reflejo de los ojos de Pulga (1 = normal)
  const brillos = []; pu.ojos.forEach(o => o.g.traverse(m => { if (m.isMesh && (m.material.isMeshBasicMaterial || m.material.clearcoat === 1)) brillos.push([m.material, m.material.color.clone(), m.material.clearcoat]); }));
  const brillo = k => brillos.forEach(([m, c, cc]) => { m.color.copy(c).multiplyScalar(m.isMeshBasicMaterial ? k : 0.75 + 0.25 * k); if (cc) m.clearcoat = cc * k; });
  // patas delanteras del falso (para pisar) y dientes del blanco (para acortarlos en a11b)
  const delant = cascos.find(c => c.position.z > 0).parent, delY = delant.position.y;
  const dientesBl = []; bl.g.traverse(m => { if (m.isMesh && m.material.color?.getHex() === 0xbfb294) dientesBl.push([m, m.parent === bl.cab ? -0.105 : 0.012]); });
  const acortar = s => dientesBl.forEach(([m, base]) => { m.scale.y = s; m.position.y = base * (1 - s); });
  // destello rojo en los ojos
  const tluz = (rgb) => textura(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.3, `rgba(${rgb},.45)`); q.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
  const mRojo = new THREE.SpriteMaterial({ map: tluz('255,30,10'), color: new THREE.Color(2.2, 0.6, 0.6), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  const destellos = [-1, 1].map(s => { const q = new THREE.Sprite(mRojo); q.position.set(s * 0.135, 0.045, 0.37); co.c.add(q); return q; });
  const destello = k => destellos.forEach(q => { q.visible = k > 0.02; q.scale.setScalar(0.05 * k); });

  // ---------- vapor, polvo, piedras, gotas ----------
  const tsuave = tluz('255,255,255');
  const nubes = (n, color) => Array.from({ length: n }, () => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tsuave, color, transparent: true, depthWrite: false })); sc.add(q); return q; });
  const vapor = nubes(16, 0xbfd0ee), polvos = nubes(26, 0x8a7864);
  const R = azar(1250), azares = Array.from({ length: 80 }, () => [R(), R(), R(), R()]);
  const piedras = Array.from({ length: 26 }, (_, i) => mesh(new THREE.DodecahedronGeometry(0.1 + 0.2 * azares[i][0], 0), new THREE.MeshStandardMaterial({ color: 0x6a6e7c, roughness: 0.85 }), null, sc));
  const gotitas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 6, 5), new THREE.MeshStandardMaterial({ color: 0xbfd8ff, emissive: 0x20365a, roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }), 60);
  gotitas.frustumCulled = false; sc.add(gotitas);
  // vaho que sale del hocico (dos por Cadejo, en ciclo)
  const aliento = (c, n0, t) => { sc.updateMatrixWorld(true); for (let i = 0; i < 8; i++) { const q = vapor[n0 + i], u = ((t * 0.75 + i / 8) % 1 + 1) % 1, s = i % 2 ? 1 : -1;
    q.visible = u < 0.7; q.position.copy(mundo(c.cab, [s * (0.06 + 0.25 * u), -0.08 - 0.3 * u, 1.18 + 0.9 * u])); q.scale.setScalar(0.18 + 0.85 * u); q.material.opacity = 0.34 * Math.sin(PI * clamp(u / 0.7)); } };
  const huellas = Array.from({ length: 14 }, () => { const h = huellaCasco({ tam: 1.55, color: 0x050201, opacidad: 0.98 }); const mh = h.g.children[0].material; h.g.children[0].material = new THREE.MeshBasicMaterial({ color: 0x030100, alphaMap: mh.alphaMap, transparent: true, depthWrite: false }); sc.add(h.g); return h; });

  // la ramita que le engancha el collar (a9)
  const enganche = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(2.9, 1.75, -0.6), V(2.2, 1.0, -0.15), V(1.62, 0.66, 0.02), V(1.43, 0.56, 0.12), V(1.4, 0.74, 0.14)]), 30, 0.055, 7), new THREE.MeshStandardMaterial({ color: 0x5a4432, roughness: 0.9, emissive: 0x0a0806 }), null, sc);

  // ---------- la sombra del falso: silueta del Cadejo negro echada en el empedrado ----------
  const sombra = cadejo({ color: 'negro' }), msom = new THREE.MeshBasicMaterial({ color: 0x03040a, fog: false, side: THREE.DoubleSide });
  sombra.g.traverse(m => { if (m.isMesh) { m.material = msom; m.castShadow = m.receiveShadow = false; } if (m.isSprite) m.visible = false; }); sombra.g.pj = null;
  const somG = new THREE.Group(), somAplasta = grupo(null, somG), somAcuesta = grupo(null, somAplasta); somAcuesta.rotation.x = -PI / 2; somAcuesta.add(sombra.g); somAplasta.scale.y = 0.004; sc.add(somG);

  // sombra de contacto de la bola (a5a): la apoya en la pendiente
  const contacto = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tsuave, color: 0x000000, transparent: true, depthWrite: false }), null, sc, { cast: false, recv: false });
  // ---------- poses ----------
  const lunaTras = (p, q, d = 36) => V(...q).sub(V(...p)).normalize().multiplyScalar(d).add(V(...p)).toArray();
  const ponerPu = (x, z, ry, y = 0) => { pu.g.visible = true; pu.g.position.set(x, y, z); pu.g.rotation.set(0, ry, 0); };
  const patas = (z = 0, dy = 0) => pu.patas.forEach(p => p.poner(z, 0, 0, dy));
  const brazoPu = (i, p, curva = 0.4, dir = null) => { const s = i ? 1 : -1; pu.brazos[i].poner([p[0], p[1] + 0.022 * Math.sin(vg * 1.9 + i * 1.4), p[2] + 0.016 * Math.sin(vg * 1.3 + i)], { curva, codo: [s * 0.12, -0.08, -0.02], ...(dir ? { dir } : {}) }); };
  const conFarol = (t, k = 1, p = [-0.6, 0.34, 0.3]) => { farol.g.visible = true; farol.encender(t, k); brazoPu(0, p); };
  const ponerCo = (x, z, ry, { y = 0, orejas = 0, cara = 'neutra', mira = [0, 0], t = 0, fal = false, disimula = false, menea = 0.45, ladra = 0 } = {}) => {
    co.g.visible = true; co.g.position.set(x, y, z); co.g.rotation.set(0, ry, 0); co.cara(cara, mira); co.orejas(orejas); co.menear(t * 0.45, menea); co.respirar(t); falso(fal, disimula);
    if (ladra) { co.boca(0.8 * ladra); co.cab.rotation.x -= 0.28 * ladra; co.torso.rotation.x -= 0.08 * ladra; co.g.position.y += 0.07 * ladra; }
  };
  // ladridos: pulsos de 0,28 s desde t0 cada `cada`
  const ladrido = (t, t0, n = 4, cada = 0.42) => { let k = 0; for (let i = 0; i < n; i++) { const u = (t - t0 - i * cada) / 0.28; if (u > 0 && u < 1) k = Math.sin(PI * u) ** 2; } return k; };
  const vida = (c, t) => { c.cola(t); c.cadena(t); c.respirar(t); };
  const lobo = (c, x, z, ry, t, { y = 0, yaw = 0, pitch = 0, orejas = 0, grun = 0, boca = 0, ojos = 1, gacha = 0, inc = 0 } = {}) => {
    c.g.visible = true; c.g.position.set(x, y, z); c.g.rotation.set(-0.119 * inc, ry, 0);      // inc: apoya en la bajada
    const f = c === bl ? 0 : 2; c.mirar(yaw + 0.07 * Math.sin(t * 1.5 + f), pitch + 0.05 * Math.sin(t * 2.1 + f)); c.orejas(orejas); c.gruñir(grun); c.mandibula(boca); c.ojos(ojos); c.agachar(gacha); vida(c, t);
  };
  // caminando / galopando en línea recta: en el instante 0 está en (x,z); avanza v por segundo sin patinar
  const andando = (c, x, z, ry, v, t, fase = 0, o = {}) => { c.caminar(v * t / (PASO_CAMINA * E) + fase); lobo(c, x + Math.sin(ry) * v * t, z + Math.cos(ry) * v * t, ry, t, o); };
  const corriendo = (c, x, z, ry, v, t, fase = 0, o = {}) => { c.galopar(v * t / (PASO_GALOPE * E) + fase); lobo(c, x + Math.sin(ry) * v * t, z + Math.cos(ry) * v * t, ry, t, o); };
  // Pulga y Coco en línea recta a velocidad pareja (pasan por (x,z) en t=0)
  const puAnda = (t, x, z, ry, v, o = {}) => { const d = [Math.sin(ry) * v, Math.cos(ry) * v]; pu.g.visible = true;
    caminar(pu, t, { desde: [x - d[0] * 6, o.y0 ?? 0, z - d[1] * 6], hasta: [x + d[0] * 8, o.y1 ?? 0, z + d[1] * 8], t0: -6, t1: 8, ...(o.zancada ? { zancada: o.zancada } : {}) }); };
  const coAnda = (t, x, z, ry, v, o = {}) => { const d = [Math.sin(ry) * v, Math.cos(ry) * v]; ponerCo(x, z, ry, { t, ...o });
    trotar(co, t, { desde: [x - d[0] * 6, o.y0 ?? 0, z - d[1] * 6], hasta: [x + d[0] * 8, o.y1 ?? 0, z + d[1] * 8], t0: -6, t1: 8, zancada: o.zancada ?? 0.6 }); };
  const luzCara = (x, y, z, i = 9, a = [x - 1, y - 2, z - 6], color = 0xffd0a8) => ({ p: [x, y, z], a, i, color });
  const contraluz = (x, y, z, i = 8, color = 0xbcd0ff) => ({ p: [x, y, z], i, color });

  // ---------- cuadro 0 y cierre: los tres perros detrás de ella (u = tiempo global en a0; u<0 al final) ----------
  const V0 = 1.0;
  const apertura = u => { vg = u;
    const z = V0 * u;
    puAnda(u, -0.55, 3.2, 0, V0, { zancada: 0.8 });
    coAnda(u, 0.75, 3.45, 0, V0, { mira: [-0.1, 0.05] });
    andando(bl, -1.95, -2.5, 0.07, V0, u, 0.1, { pitch: -0.12, yaw: 0.05 });
    andando(ne, 1.95, -2.8, -0.07, V0, u, 0.6, { pitch: -0.12, yaw: -0.05 });
    vivo(pu, u, { semilla: 2, cuanto: 0.4 });
    caraEn(pu, u, [[-9, 'preocupada']], { mira: [0.25, 0] });
    brazoPu(1, [0.42, 0.02, 0.1]); conFarol(u);
    aliento(bl, 0, u); aliento(ne, 8, u);
    return { lugar: 'camino', expo: 1.1, apert: 0.5, niebla: 1.25, foco: 14, marco: 0.8, luna: [0, 8.6, -30], lunaK: 1.2,
      luzCara: luzCara(1.5, 4.5, 11 + z, 9, [0, 1.8, 3.4 + z]), borde: [contraluz(3.6, 6, -4 + z, 16), contraluz(-3.8, 5.5, -3.5 + z, 8)] };
  };
  const camApertura = u => ({ p: [0, 2.6, 17.4 + V0 * u], l: [0, 2.05, 3 + V0 * u], f: 36 });
  const tUlt = (Math.ceil(T.total * 24 - 1e-6) - 1) / 24;      // el último cuadro es exactamente el cuadro 0

  const bola = (t, d) => { const k = clamp(t / (d + 0.15)), e = 0.35 * k + 0.65 * k * k, cx = lerp(1.6, 7.6, e); return [cx, set.altura.camino(cx, 0) + 1.05 + 0.6 * Math.abs(Math.sin(k * PI * 2.6)), e]; };

  const tomas = [
    // 0: los cuatro caminan; atrás, enormes, los dos Cadejos
    { id: 'a0', en: [0, 0], foto: 0.05, cam: (t, tg) => camApertura(tg), pose: ({ tg }) => ({ ...apertura(tg), u: tg, ov: tg < 2.4 ? [{ tipo: 'gancho' }] : [] }) },
    // "Ella tiene uno solo": abraza el farol, mira de reojo; las dos cabezas sobre sus hombros
    { id: 'a0b', en: [0, 5], foto: 0.65, cam: (t, tg) => ({ p: [-0.05, 2.9, 11.9 - 0.25 * t - 0.9 * suave(0.45, 1.2, t) + V0 * tg], l: [0, 2.6, 3 + V0 * tg], f: 33 }),
      pose: ({ t, tg }) => { puAnda(tg, -0.15, 3.2, 0, V0, { zancada: 0.8 }); coAnda(tg, 1.05, 3.5, -0.02, V0, { mira: [-0.3, 0.1] });
        andando(bl, -1.5, -0.1, 0.12, V0, tg, 0.1, { gacha: 0.75, yaw: 0.15 }); andando(ne, 1.45, -0.35, -0.12, V0, tg, 0.6, { gacha: 0.7, yaw: -0.15 });
        const k = pista(t, [[0.05, 0], [0.5, 1]]); vivo(pu, tg, { semilla: 2, cuanto: 0.4 });
        caraEn(pu, t, [[0, 'preocupada'], [0.3, 'miedo', { dur: 0.3 }]], { mira: [pista(t, [[0.15, 0.1], [0.4, -0.95], [1.1, -0.95], [1.5, 0.95]]), 0.15] });
        pu.cab.rotation.y += pista(t, [[0.3, 0], [0.6, -0.14], [1.2, -0.14], [1.7, 0.14]]); pu.cab.rotation.z += 0.08 * k;
        farol.g.visible = true; farol.encender(tg, 0.8); brazoPu(0, [lerp(-0.55, -0.16, k), lerp(0.3, 0.5, k), lerp(0.3, 0.55, k)], 0.6); brazoPu(1, [lerp(0.42, 0.16, k), lerp(0.02, 0.5, k), lerp(0.1, 0.55, k)], 0.7);
        aliento(bl, 0, tg); aliento(ne, 8, tg);
        return { lugar: 'camino', expo: 1.1, apert: 1.1, niebla: 1.3, luna: [0, 14, -30], luzCara: luzCara(1, 3.8, 8 + V0 * tg, 8, [0, 2.2, 3.2 + V0 * tg]), borde: [contraluz(3, 5, -1 + V0 * tg, 14), contraluz(-3, 5, -1 + V0 * tg, 8)] }; } },
    // cascos y cadenas arrastrando junto a las pantuflas
    { id: 'a1a', en: [1, 0], foto: 0.6, cam: (t) => { const k = suave(0, 1.1, t), z = 4.75 + 1.0 * t + 0.55 * k; return { p: [9.6 - 1.4 * k, 1.7, z], l: [0, 1.35, z], f: 37 }; },
      pose: ({ t }) => { puAnda(t, 0.55, 5.95, 0, 1.0, { zancada: 0.8 }); brazoPu(1, [0.42, 0.02, 0.1]); conFarol(t);
        caraEn(pu, t, [[0, 'trago']], { mira: [-0.9, -0.3] }); pu.cab.rotation.y -= 0.25;
        andando(bl, -0.35, 2.55, 0, 1.0, t, 0.3, { gacha: 0.9 }); andando(ne, -2.4, 3.6, 0, 1.0, t, 0.75, { gacha: 0.5 });
        return { lugar: 'camino', expo: 1.3, apert: 1.0, niebla: 1.2, foco: 9.3, luna: [-30, 9, -8], luciernagas: 0.6, luzCara: luzCara(5, 2.5, 9 + t, 10, [0, 0.4, 5 + t]), borde: [contraluz(-2.5, 2, 3 + t, 14), contraluz(-1.5, 1.2, 7 + t, 6)] }; } },
    // "ya le pisan los talones": plano general de costado, el tamaño de los dos
    { id: 'a1b', en: [1, 7], foto: 0.55, cam: (t) => ({ p: [15.5, 3.6, 11.8 + 0.9 * t], l: [0, 3.0, 1.1 + 0.9 * t], f: 37 }),
      pose: ({ t }) => { const v = 0.9; puAnda(t, 0.9, 3.0, 0, v, { zancada: 0.8 }); brazoPu(1, [0.42, 0.02, 0.1]); conFarol(t);
        caraEn(pu, t, [[0, 'miedo']], { mira: [0.3, 0] });
        coAnda(t, 1.5, 4.6, 0, v);
        andando(bl, -0.1, -1.6, 0, v, t, 0.15, { gacha: 0.35 }); andando(ne, -3.4, -0.6, 0.05, v, t, 0.65, { pitch: 0.3 });
        aliento(bl, 0, t); aliento(ne, 8, t);
        return { lugar: 'camino', expo: 1.15, apert: 0.6, niebla: 1.3, foco: 17, luna: [-30, 13, -12], luzCara: luzCara(8, 5, 8 + v * t, 9, [0.5, 2, 2 + v * t]), borde: [contraluz(-4, 6, -3 + v * t, 16), contraluz(-3, 5, 3 + v * t, 8)] }; } },
    // Es El Cadejo: contrapicado del blanco contra la luna, se pone entre ella y el monte
    { id: 'a2a', en: [2, 0], foto: 0.75, cam: [{ p: [0.6, 1.25, 11.6], l: [0.1, 3.7, 0], f: 40 }, { p: [0.45, 1.15, 10.7], l: [0, 3.8, 0], f: 40 }],
      pose: ({ t }) => { const z = pista(t, [[0, -2.0], [1.3, -0.9]]); const s = z + 2; bl.caminar(s / (PASO_CAMINA * E) + 0.1); lobo(bl, -0.55 + Math.sin(0.42) * s, -2.1 + Math.cos(0.42) * s, 0.42, t, { yaw: -0.25, pitch: pista(t, [[0.7, -0.45], [1.4, -0.25]]), orejas: 1 });
        ponerPu(1.5, 3.7, PI - 0.65); vivo(pu, t, { semilla: 6, cuanto: 0.5 }); const atras = suave(0.5, 1.2, t); pu.torso.rotation.x -= 0.09 * atras; pu.cab.rotation.x = -0.16 - 0.14 * atras; brazoPu(1, [0.42, 0.02, 0.1]); conFarol(t, 0.8);
        caraEn(pu, t, [[0, 'enormes']], { mira: [0, 0.3] }); aliento(bl, 0, t);
        const p = [0.5, 1.2, 11.2];
        return { lugar: 'camino', expo: 1.1, apert: 0.7, niebla: 1.0, foco: 10, luna: lunaTras(p, [-0.5, 6.0, 0.5]), lunaK: 1.5, marco: 0.6, luzCara: luzCara(3, 3.5, 7, 7, [-0.3, 4, 0]), borde: [contraluz(-3, 6, -2, 14), contraluz(2.6, 5, -1.5, 10)] }; } },
    // y el negro: sale de la sombra, tapa la luna; el farol baja y tiembla lento
    { id: 'a2b', en: [2, 9], foto: 0.75, cam: [{ p: [0.5, 1.45, 11.6], l: [0, 3.3, 0], f: 40 }, { p: [0.45, 1.4, 11.1], l: [0, 3.4, 0], f: 40 }],
      pose: ({ t, d }) => { const k = pista(t, [[0, 0], [Math.min(1.5, d - 0.2), 1]]), s = 4.4 * k; ne.caminar(s / (PASO_CAMINA * E)); lobo(ne, 0.45 + Math.sin(-0.1) * (s - 4.4), -5 + Math.cos(-0.1) * s, -0.1, t, { pitch: 0.1, grun: pista(t, [[0.7, 0], [1.3, 0.7]]), orejas: -0.3, ojos: lerp(0.5, 1.1, k) });
        ne.borde(lerp(0.15, 1.3, k));
        ponerPu(-1.2, 4.4, PI - 0.95); vivo(pu, t, { semilla: 7, cuanto: 0.4 }); pu.cab.rotation.x = -0.22; brazoPu(1, [0.42, 0.02, 0.1]);
        caraEn(pu, t, [[0, 'miedo']], { mira: [-0.2, 0.3] });
        const baja = pista(t, [[0.4, 0], [1.6, 1]]), tiembla = 0.035 * baja * Math.sin(t * 2 * PI * 1.6);
        conFarol(t, lerp(1, 0.55, baja), [-0.6 - 0.04 * baja, lerp(0.75, 0.05, baja) + tiembla, 0.3]); farol.g.rotation.z = 0.12 * baja * Math.sin(t * 2 * PI * 1.1);
        const p = [0.47, 1.42, 11.35];
        return { lugar: 'camino', expo: 1.1, apert: 0.7, niebla: 1.45, foco: 11, luna: lunaTras(p, [0.3, 5.3, 1.0]), lunaK: 1.9, borde: [contraluz(-2.8, 6, -3, 16), contraluz(3.2, 5.5, -2.5, 16)] }; } },
    // si le hablás: se tapa la boca, ojos grandes
    { id: 'a3a', en: [3, 0], foto: 0.75, cam: [{ p: [0.35, 2.35, 9.3], l: [0, 2.3, 3], f: 25 }, { p: [0.25, 2.3, 8.2], l: [0, 2.28, 3], f: 25 }],
      pose: ({ t, T }) => { ponerPu(0, 3, 0.12); const s = Math.max(0.35, T(3, 8) - 0.2), k = pista(t, [[s - 0.3, 0], [s + 0.15, 1]]);
        vivo(pu, t, { semilla: 8, cuanto: 0.4 }); pu.torso.rotation.x -= 0.1 * suave(s - 0.1, s + 0.45, t); caraEn(pu, t, [[0, 'miedo'], [s + 0.1, 'enormes', { dur: 0.2 }]], { mira: [pista(t, [[0, -0.5], [s, -0.5], [s + 0.6, 0.5]]), 0.25] });
        brazoPu(1, [lerp(0.4, -0.06, k), lerp(0.2, 0.94, k), lerp(0.2, 0.78, k)], lerp(0.4, 0.15, k), [-0.55 * k, 0.75, -0.05]); conFarol(t, 0.8, [-0.62, 0.55, 0.35]);
        andando(bl, -1.75, -2.6, 0.2, 0.35, t, 0.2, { gacha: 0.45 }); andando(ne, 1.75, -2.9, -0.2, 0.35, t, 0.7, { gacha: 0.4 });
        return { lugar: 'camino', expo: 1.15, apert: 1.4, niebla: 1.2, luzCara: luzCara(1.2, 3.4, 7.5, 9, [0, 2.2, 3]), borde: [contraluz(-2.6, 5, 0, 12), contraluz(2.6, 4.5, 0, 12)] }; } },
    // caminó para atrás, de espaldas a la barranca, sin sacarles los ojos de encima
    { id: 'a3b', en: [3, 12], foto: 0.6, cam: [{ p: [2.0, 5.2, 20.5], l: [0.9, 1.9, 1.5], f: 36 }, { p: [2.2, 5.0, 19.5], l: [1.1, 1.9, 1.5], f: 36 }],
      pose: ({ t, d }) => { const v = 0.85, a = [1.55, 0, 2.6], dir = [0.93, 0, -0.36]; pu.g.visible = true;
        caminar(pu, 4 - t, { desde: [a[0] + dir[0] * v * 4, 0, a[2] + dir[2] * v * 4], hasta: [a[0] - dir[0] * v * 4, 0, a[2] - dir[2] * v * 4], t0: 0, t1: 8, zancada: 0.6 });
        pu.cab.rotation.y += 0.12; caraEn(pu, t, [[0, 'concentrada'], [0.6, 'miedo']], { mira: [0.1, 0.25] }); pu.cab.rotation.x -= 0.15;
        brazoPu(1, [0.55, 0.35, 0.35]); conFarol(t, 0.9, [-0.55, 0.45, 0.45]);
        andando(bl, -2.3, 3.8, PI / 2 - 0.12, v, t, 0.3, { gacha: 0.45, grun: 0.3 }); andando(ne, -1.5, -1.2, PI / 2 - 0.55, v, t, 0.8, { gacha: 0.25, grun: 0.4 });
        aliento(bl, 0, t); aliento(ne, 8, t);
        return { lugar: 'camino', expo: 1.15, apert: 0.6, niebla: 1.3, foco: 18.5, luzCara: luzCara(3, 5, 10, 10, [0.5, 2, 2.5]), borde: [contraluz(-2, 6, -1.5, 16), contraluz(3.5, 4, 0, 10)] }; } },
    // El negro saltó: hacia la cámara
    { id: 'a4a', en: [4, 0], foto: 0.52, cam: [{ p: [0.3, 1.7, 11.6], l: [0, 3.3, 0], f: 42 }, { p: [0.3, 1.6, 11.3], l: [0, 3.5, 0], f: 42 }],
      pose: ({ t, d }) => { const k = pista(t, [[0, 0.08], [0.3, 0.21], [d, 0.74]]), av = ne.saltar(k) * E; lobo(ne, 0.2, -3.0 + av, 0, t, { boca: 0.85, grun: 1, orejas: -0.8, ojos: 1.2, pitch: 0.1 });
        ponerPu(-1.35, 5.2, PI - 0.45); vivo(pu, t, { semilla: 3, cuanto: 0.3 }); pu.cab.rotation.x = -0.3; conFarol(t, 0.7); brazoPu(1, [0.6, 0.5, 0.3]); caraEn(pu, t, [[0, 'enormes']], { mira: [0.2, 0.3] });
        return { lugar: 'camino', expo: 1.15, apert: 0.7, niebla: 1.5, foco: 9, luna: [0.5, 12, -30], lunaK: 1.8, luzCara: luzCara(2.5, 2.5, 8, 6, [0, 3.5, 0]), borde: [contraluz(-3, 6, -1, 18), contraluz(3, 6, -1, 18)] }; } },
    // El blanco lo agarra en el aire: choque de costado y giran
    { id: 'a4b', en: [4, 3], foto: 0.55, cam: [{ p: [0, 2.5, 19], l: [0, 4.15, 0], f: 34 }, { p: [0, 2.5, 17.6], l: [0, 4.2, 0], f: 34 }],
      pose: ({ t, d }) => { const choque = d * 0.42, giro = 2.1 * suave(choque - 0.05, d + 0.25, t), k = t < choque ? lerp(0.34, 0.5, t / choque) : lerp(0.5, 0.58, clamp((t - choque) / (d - choque)));
        [[ne, -1, 0.85, 0.3], [bl, 1, -0.85, -0.35]].forEach(([c, s, ry, dz]) => { const av = c.saltar(k) * E, ang = s * (PI / 2) + (s < 0 ? -0.35 : 0.35);
          const d0 = SALTO * E * 0.5 + 2.7, resta = d0 - av;
          const h = s < 0 ? PI / 2 - 0.35 : -PI / 2 + 0.35;
          let x = -Math.sin(h) * resta, z = -Math.cos(h) * resta + dz;
          const cs = Math.cos(giro), sn = Math.sin(giro); [x, z] = [x * cs + z * sn, -x * sn + z * cs];
          lobo(c, x, z, h + giro, t, { y: (s < 0 ? 0.3 : -0.1) + 0.5 * Math.sin(PI * clamp(t / d)), boca: 0.75, grun: 1, orejas: -0.8 }); });
        const gk = t - choque; polvos.forEach((q, i) => { const [a, b, c, e] = azares[i]; q.visible = gk > 0 && gk < 0.7; const r = (0.4 + 2.6 * a) * Math.sqrt(clamp(gk / 0.7)); q.position.set(Math.cos(b * 7) * r, 3.4 + Math.sin(b * 7) * r * 0.8, 1.2 + c); q.scale.setScalar(0.3 + e); q.material.opacity = 0.45 * (1 - clamp(gk / 0.7)); });
        return { lugar: 'camino', expo: 1.15, apert: 0.5, niebla: 0.55, foco: 18.3, luna: [0, 9, -30], lunaK: 2.2, destello: gk > 0 ? 0.35 * Math.exp(-gk * 14) : 0, luzCara: luzCara(3, 4, 12, 9, [0, 3.3, 0]), borde: [contraluz(-5, 6, -2, 20), contraluz(5, 6, -2, 20)] }; } },
    // Y Coco: corre ladrando y se mete en el medio
    { id: 'a4c', en: [4, 10], foto: 0.75, cam: [{ p: [0.4, 3.6, 14.2], l: [0, 1.9, 1], f: 38 }, { p: [0.25, 3.3, 12.8], l: [0, 1.85, 1], f: 38 }],
      pose: ({ t, d }) => { const emp = pista(t, [[0, 0], [d, 1]]);
        lobo(ne, -3.3 + 0.2 * emp, -0.3, PI / 2 - 0.45, t, { boca: 0.6, grun: 1, orejas: -0.8, gacha: 0.45 }); lobo(bl, 3.3 - 0.2 * emp, -0.3, -PI / 2 + 0.45, t, { boca: 0.6, grun: 1, orejas: -0.8, gacha: 0.45 });
        const llega = Math.min(0.95, d * 0.7), l = ladrido(t, llega - 0.05, 4, 0.34);
        ponerCo(0.05, 2.0, -0.25, { t, orejas: 0.8, cara: 'alerta', menea: 0.2, ladra: l });
        if (t < llega) trotar(co, t, { desde: [2.3, 0, 6.0], hasta: [0.05, 0, 2.0], t0: -0.25, t1: llega, zancada: 0.9 });
        else { const g = suave(llega, llega + 0.36, t); co.g.rotation.y = lerp(Math.atan2(-2.25, -4.0), -0.25, g); co.g.position.y += 0.22 * Math.sin(PI * g); }
        ponerPu(-1.3, 5.0, 0.55); vivo(pu, t, { semilla: 4, cuanto: 0.3 }); brazoPu(1, [0.75, 0.6, 0.5], 0.2); conFarol(t, 0.9);
        caraEn(pu, t, [[0, 'miedo'], [0.15, 'alarido', { dur: 0.14 }], [0.75, 'preocupada']], { mira: [0.55, -0.15] });
        return { lugar: 'camino', expo: 1.15, apert: 0.6, niebla: 1.4, foco: 11.5, luzCara: luzCara(1, 4, 9, 10, [-0.3, 1.5, 2.5]), borde: [contraluz(-4, 6, -2, 16), contraluz(4, 6, -2, 16)] }; } },
    // Rodaron por la barranca: bola de pelo blanco, negro y canela
    { id: 'a5a', en: [5, 0], foto: 0.45, cam: (t, tg, d) => { const [cx, cy] = bola(t, d); return { p: [cx - 1.2, cy + 5.2, 19.0], l: [cx - 0.1, cy - 0.5, 0], f: 36 }; },
      pose: ({ t, d }) => { const [cx, cy, e] = bola(t, d), a = -e * 7.2;
        const orbita = (rad, f) => [cx + Math.cos(a + f) * rad, cy + Math.sin(a + f) * rad];
        const enBola = (c, f, ry, fk) => { c.galopar(0.2 + 0.25 * fk + t * 1.3); lobo(c, 0, 0, ry, t, { boca: 0.6, grun: 1, orejas: -0.8, gacha: 0.8 }); c.g.scale.setScalar(E * 0.82);
          const centro = V(0, 2.75 * E * 0.82, 0), giro = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a + f), q = giro.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry)); c.g.quaternion.copy(q);
          const [x, y] = orbita(0.75, f); c.g.position.set(x, y, fk * 0.4).sub(centro.applyQuaternion(q)); };
        enBola(bl, 0.4, PI / 2 - 0.3, 1); enBola(ne, 0.4 + PI, PI / 2 + 0.35, -1);
        ponerCo(0, 0, 0.5, { t, orejas: -0.9, cara: 'alerta', ladra: 0.7 }); { const [x, y] = orbita(1.55, 2.1), q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a * 1.15); co.g.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.4)); co.g.position.set(x, y, 1.9).sub(V(0, 0.85, 0).applyQuaternion(q)); }
        piedras.forEach((p, i) => { const [r1, r2, r3, r4] = azares[i], u = clamp((t - r1 * 0.5) / 0.8), x = lerp(2.6, 6.5 + 3 * r2, u) + (r4 - 0.5); p.visible = t > r1 * 0.5; p.position.set(x, set.altura.camino(x, 0) + 0.2 + Math.abs(Math.sin(u * PI * (2 + r3 * 2))) * (1.6 * (1 - u)), -0.5 + 4 * r3); p.rotation.set(u * 9 * r2, u * 6, u * 7 * r4); });
        { const gx = cx + 0.1, alto = clamp((cy - set.altura.camino(cx, 0) - 1.05) / 0.6); contacto.visible = true; contacto.position.set(gx, set.altura.camino(gx, 0) + 0.2, 0.4); contacto.quaternion.setFromUnitVectors(V(0, 0, 1), V(set.altura.camino(gx - 0.5, 0) - set.altura.camino(gx + 0.5, 0), 1, 0).normalize()); contacto.scale.set(5.2 - 1.2 * alto, 3.6, 1); contacto.material.opacity = 0.85 - 0.3 * alto; }
        // polvo desde el punto de contacto: nace bajo la bola, por delante, y queda flotando sobre la pendiente
        polvos.forEach((q, i) => { const [r1, r2, r3, r4] = azares[i + 26], nace = (i / 26) * (d + 0.1) - 0.15, edad = t - nace, x = bola(Math.max(0, nace), d)[0] - 0.3 + (r1 - 0.5) * 2.2; q.visible = edad > 0 && edad < 0.9; q.material.color.set(0xa8896a); q.position.set(x - edad * 0.8 * r4, set.altura.camino(x, 0) + 0.3 + edad * 1.1 * r2, 1.6 + 1.8 * r3); q.scale.setScalar(0.5 + 1.8 * edad + 0.5 * r4); q.material.opacity = 0.55 * (1 - clamp(edad / 0.9)); });
        return { lugar: 'camino', expo: 1.25, apert: 0.12, niebla: 0.55, foco: 20, luna: [8, 9, -30], lunaK: 1.8, luzCara: luzCara(6, cy + 5, 9, 20, [cx, cy - 1.4, 0]), borde: [contraluz(2, 5, -3, 18), contraluz(10, 2, -2, 18)] }; } },
    // se los tragó el arroyo: la bola cae desde arriba, salpica todo, quedan una pata y la cola; el farol cae y se apaga
    { id: 'a5b', en: [5, 6], foto: 0.45, cam: [{ p: [0, 4.6, 10.4], l: [0, 1.0, -1.1], f: 42 }, { p: [0, 4.3, 9.6], l: [0, 0.75, -1.1], f: 42 }],
      pose: ({ t, tg, d }) => { const golpe = 0.55, u = clamp(t / golpe), cy = lerp(4.7, 0.35, 0.45 * u + 0.55 * u * u) - 4.5 * suave(golpe, golpe + 0.32, t), a = -7.2 - 6.5 * t, esc = E * 0.55;
        const enBola = (c, f, ry) => { c.galopar(0.3 + t * 1.3 + f * 0.1); lobo(c, 0, 0, ry, t, { boca: 0.6, grun: 1, orejas: -0.8, gacha: 0.85 }); c.g.scale.setScalar(esc);
          const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a + f).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry)); c.g.quaternion.copy(q);
          c.g.position.set(Math.cos(a + f) * 0.65, cy + Math.sin(a + f) * 0.65, -1.2).sub(V(0, 2.6 * esc, 0).applyQuaternion(q)); c.g.visible = t < golpe + 0.22; };
        enBola(bl, 0, PI / 2 - 0.3); enBola(ne, PI, PI / 2 + 0.35);
        ponerCo(0, 0, 0.4, { t, orejas: -1, cara: 'alerta' }); { const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a * 0.8); co.g.quaternion.copy(q); co.g.position.set(Math.cos(a + 2) * 1.0, cy + Math.sin(a + 2) * 1.0, 0.1).sub(V(0, 0.85, 0).applyQuaternion(q)); co.g.visible = t < golpe + 0.16; }
        set.salpicar(tg - t + golpe, [0, 0, -1.2], 2.1);
        // al final: una pata con casco y la cola hundiéndose
        const sale = pista(t, [[golpe + 0.22, 0], [golpe + 0.55, 1], [golpe + 1.0, 0.85], [d + 0.05, 0]]), ver = t > golpe + 0.22;
        hundido.pata.visible = hundido.cola.visible = ver;
        hundido.pata.position.set(-0.75, lerp(-0.8, 1.15, sale), -0.5); hundido.pata.rotation.set(0, 0.3, 0.3 - 0.2 * sale + 0.1 * Math.sin(t * 5));
        hundido.cola.position.set(0.55, lerp(-1.0, 0.95, sale), -0.4); hundido.cola.rotation.set(0, -0.2, -0.15 + 0.22 * Math.sin(t * 3.4));
        set.burbujas(suave(golpe + 0.3, golpe + 0.9, t), [0, 0, -0.9]);
        // el farol: cae a la orilla, rebota y se apaga
        const c = clamp((t - 0.25) / 0.6), reb = t > 0.85 && t < 1.15 ? 0.25 * Math.sin((t - 0.85) / 0.3 * PI) : 0, apaga = 1 - suave(1.15, 1.75, t);
        farol.g.visible = true; farol.g.position.set(lerp(1.6, 1.05, c), lerp(5.5, 0.9, c * c) + reb, 2.5); farol.encender(t, apaga); farol.g.rotation.z = -1.35 * suave(0.8, 1.05, t) + (1 - c) * 2.5;
        farol.g.children[0].children.forEach(m => { if (m.isMesh && m.material.color.r > 1.5) m.visible = apaga > 0.15; });
        const g = t - golpe; if (g > 0) cam.position.y -= 0.22 * (g / 0.09) * Math.exp(1 - g / 0.09);
        return { lugar: 'arroyo', expo: 1.25, apert: 0.6, niebla: 0.8, foco: 11.3, luna: [0, 14, -31], lunaK: 1.4, luzCara: luzCara(2, 5, 8, 10, [0, 0.8, -1]), borde: [contraluz(-3, 3, -3.5, 12), contraluz(3, 3, -3.5, 12)] }; } },
    // Salieron dos: agua quieta, burbujas; sale el gigante cubierto de barro
    { id: 'a6a', en: [6, 0], foto: 0.85, cam: [{ p: [0.5, 2.1, 10.8], l: [0, 2.4, -1.5], f: 40 }, { p: [0.4, 2.0, 9.8], l: [0, 2.6, -1.5], f: 40 }],
      pose: ({ t, tg, T }) => { const s = Math.min(0.55, T(6, 2) - 0.1), k = pista(t, [[s - 0.1, 0], [s + 1.0, 1]]);
        set.burbujas(pista(t, [[0, 0.9], [s, 1], [s + 1.2, 0.35]]), [0, 0, -0.5]); set.salpicar(t > s ? tg - t + s : null, [0, 0, -2.2]);
        lobo(bl, -0.05, -2.5, 0.12, t, { y: lerp(pista(t, [[0, -4.7], [s, -3.9]]), -0.75, k), gacha: lerp(0.7, 0.2, k), pitch: -0.1, ojos: pista(t, [[s, 0.4], [s + 0.8, 1.1]]), orejas: -0.3 }); bl.barro(1, t); bl.borde(1.6);
        return { lugar: 'arroyo', expo: 1.25, apert: 0.7, niebla: 1.1, calma: 0.35, foco: 10, luna: [3.5, 12, -31], lunaK: 1.5, luzCara: luzCara(3, 5, 7, 10, [0, 2.8, 0]), borde: [contraluz(-3, 5, -3, 18), contraluz(3, 4, -3.5, 16)] }; } },
    // el otro era Coco (sin collar): sale y se sacude, patas bajo el agua
    { id: 'a6b', en: [6, 6], foto: 0.6, cam: [{ p: [1.0, 2.3, 7.8], l: [0.2, 1.1, -0.2], f: 34 }, { p: [0.85, 2.15, 6.9], l: [0.2, 1.1, -0.2], f: 34 }],
      pose: ({ t }) => { const s = pista(t, [[0, 0], [0.45, 1]]), sac = pista(t, [[0.5, 0], [0.7, 1], [1.15, 0]]), osc = sac * Math.sin((t - 0.5) * 2 * PI * 2);
        ponerCo(0.45, -0.1, -0.2, { t, y: lerp(-1.3, -0.3, s), orejas: -0.5 + 0.9 * suave(1.1, 1.4, t) + 0.5 * osc, cara: t > 1.2 ? 'contento' : 'neutra', fal: true, menea: 0.3 + 0.7 * suave(1.1, 1.4, t) });
        co.g.rotation.z = 0.16 * osc; co.cab.rotation.z += 0.35 * osc; co.torso.rotation.z = -0.2 * osc;
        const gk = t - 0.6, m = new THREE.Object3D(); gotitas.visible = gk > 0 && gk < 0.9;
        for (let i = 0; i < 60; i++) { const [a, b, c, e] = azares[i % 80], u = gk - e * 0.25, ang = a * 7, v = 1.2 + 2.2 * b; m.position.set(0.45 + Math.cos(ang) * (0.4 + v * u), 0.75 + (1 + 2 * c) * u - 5 * u * u, 0.1 + Math.sin(ang) * (0.3 + v * u * 0.6)); m.scale.setScalar(u > 0 && m.position.y > 0 ? 0.5 + e : 0.001); m.updateMatrix(); gotitas.setMatrixAt(i, m.matrix); }
        gotitas.instanceMatrix.needsUpdate = true;
        set.burbujas(0.35 * (1 - s), [0.45, 0, 0]);
        // detrás queda el del barro, a oscuras; adelante, Pulga de espaldas
        lobo(bl, -2.7, -3.6, 0.55, t, { y: -0.75, gacha: 0.4 }); bl.barro(1, t); bl.borde(1.5);
        ponerPu(-0.85, 2.5, PI - 0.35, yb(-0.85, 2.5)); vivo(pu, t, { semilla: 5, cuanto: 0.6 }); brazoPu(0, [-0.45, 0.3, 0.45]); brazoPu(1, [0.5, 0.4, 0.55], 0.2);
        caraEn(pu, t, [[0, 'preocupada']], { mira: [0.3, -0.2] });
        return { lugar: 'arroyo', expo: 1.25, apert: 0.8, niebla: 0.9, calma: 0.5, foco: 7, luna: [-4, 13, -31], luzCara: luzCara(2.2, 3.2, 4.5, 10, [0.4, 0.8, -0.2]), borde: [contraluz(-2, 2.6, -2, 14), contraluz(2.4, 2.2, -1.6, 10)] }; } },
    // Pulga lo abraza de rodillas; él mira a la cámara por encima del hombro, destello rojo
    { id: 'a7a', en: [7, 0], foto: 0.62, cam: [{ p: [0.35, 2.4, 8.9], l: [0.15, 1.9, 3], f: 28 }, { p: [0.3, 2.3, 8.0], l: [0.18, 1.9, 3], f: 28 }],
      pose: ({ t, d }) => { const base = yb(0, 3), k = pista(t, [[0, 0], [0.4, 1]]);
        ponerPu(-0.55, 3.0, 0.5, base - 0.5 * k); patas(-0.45 * k, -0.5 * k);
        ponerCo(0.52, 2.55, -0.18, { t, y: base + 0.16 * k, orejas: -0.35, fal: true, disimula: true, menea: 0.8, mira: [0, 0.05] }); co.cab.rotation.y += 0.05; co.cab.rotation.z = -0.06;
        pu.cab.rotation.z = 0.2 * k; pu.cab.rotation.y = -0.06 * k; pu.torso.rotation.x = 0.1 * k; vivo(pu, t, { semilla: 9, cuanto: 0.3 });
        caraEn(pu, t, [[0, 'preocupada'], [0.3, 'alivio', { dur: 0.3 }]]);
        brazoPu(1, [lerp(0.4, 0.74, k), lerp(0.1, 0.34, k), lerp(0.15, 0.36, k)], 0.6); brazoPu(0, [lerp(-0.4, 0.1, k), lerp(0.1, 0.24, k), lerp(0.15, 0.8, k)], 0.6);
        const r = Math.min(d - 0.55, 0.85); destello(pista(t, [[r, 0], [r + 0.1, 1], [r + 0.4, 1], [r + 0.5, 0]]));
        lobo(bl, -3.2, -3.8, 0.6, t, { y: -0.75, gacha: 0.5, ojos: 0.9 }); bl.barro(1, t); bl.borde(1.4);
        return { lugar: 'arroyo', expo: 1.2, apert: 1.3, niebla: 1.0, calma: 0.4, foco: 5.6, luna: [-4, 12, -31], luzCara: luzCara(1.6, 3.2, 6.8, 9, [0.1, 1.4, 2.8]), borde: [contraluz(-2, 3, 1, 9), contraluz(2.4, 3, 1, 9)] }; } },
    // corrió con él hacia las luces: de atrás; quedan huellas de casco
    { id: 'a7b', en: [7, 3], foto: 0.75, cam: (t) => ({ p: [0.1, yc(3 - 2.3 * t) + 6.0, 11.4 - 2.3 * t], l: [0, yc(3 - 2.3 * t) + 0.1, -0.2 - 2.3 * t], f: 40 }),
      pose: ({ t }) => { const v = 2.3; puAnda(t, -0.75, 2.6, PI, v, { y0: yc(2.6 + v * 6), y1: yc(2.6 - v * 8), zancada: 1.0 }); brazoPu(1, [0.55, 0.3, 0.2]);
        coAnda(t, 0.65, 1.7, PI, v, { y0: yc(1.7 + v * 6), y1: yc(1.7 - v * 8), fal: true, zancada: 0.8, orejas: 0.4 });
        caraEn(pu, t, [[0, 'aliviada']]);
        huellas.forEach((h, i) => { const z = 7.9 - i * 0.66, nace = (1.7 - z) / v; h.g.visible = t > nace; h.g.position.set(0.65 + (i % 2 ? 0.3 : -0.3), yc(z) + 0.085, z); h.g.rotation.set(-0.119, PI + (i % 2 ? -0.1 : 0.1), 0, 'XYZ'); });
        return { lugar: 'bajada', expo: 1.2, apert: 0.5, foco: 10, luna: [-6, 8, -40], lunaK: 1.1, luzCara: luzCara(1.5, 6, 6 - v * t, 12, [0.6, 0, 2.5 - v * t], 0xffd8b0), borde: [contraluz(-2.5, 3, -2 - v * t, 9, 0xffb060), contraluz(2.5, 3, -2 - v * t, 9, 0xffb060)] }; } },
    // El del barro los corría: de frente; atrás galopa, enorme
    { id: 'a8a', en: [8, 0], foto: 0.6, cam: (t) => ({ p: [0, yc(-2 - 2.6 * t) + 2.0, -10 - 2.6 * t], l: [0, yc(-2 - 2.6 * t) + 2.9, -2 - 2.6 * t], f: 39 }),
      pose: ({ t, d }) => { const v = 2.6; puAnda(t, 0.62, -2.7, PI, v, { y0: yc(-2.7 + v * 6), y1: yc(-2.7 - v * 8), zancada: 1.0 }); brazoPu(0, [-0.55, 0.3, 0.3]); brazoPu(1, [0.55, 0.3, 0.3]);
        coAnda(t, -0.68, -2.9, PI, v, { y0: yc(-2.9 + v * 6), y1: yc(-2.9 - v * 8), fal: true, disimula: true, zancada: 0.8, cara: 'contento' });
        caraEn(pu, t, [[0, 'preocupada'], [d * 0.45, 'miedo']], { mira: [pista(t, [[0.4, 0], [0.7, 0.9]]), 0] }); pu.cab.rotation.y += 0.3 * pista(t, [[0.45, 0], [0.8, 1], [1.4, 0.2]]);
        const z = 2.6 - v * t - 0.9 * t; bl.galopar((v + 0.9) * t / (PASO_GALOPE * E)); lobo(bl, 0.1, z, PI, t, { y: yc(z), grun: 0.8, boca: 0.4, orejas: -0.6, pitch: 0.15, ojos: 1.2, inc: 1 }); bl.barro(1, t); bl.borde(2);
        return { lugar: 'bajada', expo: 1.3, apert: 0.6, foco: 8.5, niebla: 0.9, luna: [2, 12, 36], lunaK: 1.2, luzCara: luzCara(1.5, 3.5, -8 - v * t, 9, [0, 1.6, -2.8 - v * t]), borde: [contraluz(-3, 5.5, 2 - v * t, 20), contraluz(3, 5.5, 2 - v * t, 20)] }; } },
    // cada vez más cerca: primer plano; el barro se cae, mechón blanco en la oreja
    { id: 'a8b', en: [8, 6], foto: 0.65, cam: (t, tg, d) => { const z = -2 - 3.0 * t, k = clamp(t / d), D = lerp(7.2, 5.6, k); return { p: [1.9 * D / 6.4, yc(z) + 3.9, z - D], l: [0.05, yc(z) + 4.15, z], f: 33 }; },
      pose: ({ t }) => { const v = 3.0, z = 0.4 - v * t; bl.galopar(v * t / (PASO_GALOPE * E) + 0.15); lobo(bl, 0.1, z, PI, t, { y: yc(z), grun: 0.7, boca: 0.35, orejas: 0.2, pitch: 0.05, ojos: 1.15, inc: 1 }); bl.barro(1, t * 1.4); bl.mechon(true); bl.borde(2);
        polvos.forEach((q, i) => { const [a, b, c, e] = azares[i], u = ((t * 1.6 + a) % 1); q.visible = i < 16; const h = mundo(bl.cab, [(b - 0.5) * 1.2, -0.4 - u * 2.4, -0.2 + c * 0.6]); q.position.copy(h); q.scale.setScalar(0.07 + 0.09 * e); q.material.color.set(0x3a2008); q.material.opacity = 0.95 * (1 - u); });
        return { lugar: 'bajada', expo: 1.35, apert: 1.1, niebla: 0.9, luna: [-9, 14, 34], lunaK: 1.2, luzCara: luzCara(2.4, 5.5, -6.5 - v * t, 9, [0, 3.8, -2 - v * t]), borde: [contraluz(-2.6, 5.5, 0.5 - v * t, 20), contraluz(2.6, 5, 0.5 - v * t, 16)] }; } },
    // Entonces oyó ladrar a Coco: el de verdad, mojado, enganchado por el collar en una rama
    { id: 'a9', en: [9, 1], foto: 0.6, cam: [{ p: [0.3, 2.3, 6.4], l: [1.2, 0.85, -0.7], f: 36 }, { p: [0.55, 1.9, 4.8], l: [1.25, 0.85, -0.7], f: 34 }],
      pose: ({ t }) => { const l = ladrido(t, 0.25, 7, 0.46);
        ponerCo(1.2, -0.55, -0.22, { t, y: -0.42, orejas: -0.55 + 0.6 * l, cara: 'alerta', menea: 0.1, ladra: l, mira: [-0.15, 0.15] });
        co.cab.rotation.x -= 0.08; co.cab.rotation.z = 0.07 * Math.sin(t * 2.1); 
        const m = new THREE.Object3D(); gotitas.visible = true;
        for (let i = 0; i < 60; i++) { const [a, b, c, e] = azares[i], u = ((t * 1.1 + a) % 1); m.position.set(1.2 + (b - 0.5) * 0.75, 1.15 - 0.3 * c - u * u * 1.1, -0.2 + (e - 0.5) * 0.4); m.scale.setScalar(i < 26 ? 0.6 : 0.001); m.scale.y *= 1.8; m.updateMatrix(); gotitas.setMatrixAt(i, m.matrix); }
        gotitas.instanceMatrix.needsUpdate = true;
        enganche.visible = true; enganche.position.set(0.02 * Math.sin(t * 3.1), 0.05 * l, 0);
        set.burbujas(0.5 + 0.4 * l, [1.2, 0, -0.5]);
        return { lugar: 'arroyo', expo: 1.3, apert: 1.0, niebla: 0.8, calma: 0.8, foco: cam.position.distanceTo(V(1.2, 1.0, -0.2)), luna: [-4, 13, -31], luzCara: luzCara(0.2, 3.2, 3.5, 10, [1.2, 0.8, -0.5]), borde: [contraluz(3.2, 2.6, -2, 14), contraluz(-1, 2, -2.4, 10)] }; } },
    // Bajó la vista: frena, duda, baja los ojos despacio
    { id: 'a10a', en: [10, 0], foto: 0.85, cam: [{ p: [-0.2, yc(0) + 2.7, -7.8], l: [-0.55, yc(0) + 2.3, 0], f: 29 }, { p: [-0.25, yc(0) + 2.6, -6.8], l: [-0.6, yc(0) + 2.25, 0], f: 29 }],
      pose: ({ t, d }) => { pu.g.visible = true; caminar(pu, t, { desde: [-0.3, yc(0.9), 0.9], hasta: [-0.3, yc(0), 0], t0: -0.5, t1: 0.55, zancada: 0.6 });
        ponerCo(-1.2, -0.25, PI + 0.2, { t, y: yc(-0.1), fal: true, cara: 'contento', menea: 0.9, mira: [-0.2, 0.2] }); co.boca(0.5);
        const bj = pista(t, [[0.9, 0], [d - 0.35, 1]]);
        brillo(0.3); caraEn(pu, t, [[0, 'concentrada'], [0.5, 'desconfiada', { dur: 0.3 }], [d - 0.55, 'preocupada', { dur: 0.25 }]], { mira: [0.55 * suave(0.55, 1.1, t), -0.7 * bj] });
        pu.cab.rotation.x += 0.3 * bj; pu.cab.rotation.y += 0.22 * suave(0.6, 1.4, t);
        brazoPu(0, [-0.42, 0.02, 0.15]); brazoPu(1, [0.42, 0.02, 0.15]);
        lobo(bl, 0.6, 8.5, PI, t, { y: yc(8.5), gacha: 0.3, inc: 1 }); bl.barro(1, t); bl.borde(1.4);
        return { lugar: 'bajada', expo: 1.3, apert: 1.4, niebla: 1.0, luna: [2, 12, 36], luzCara: luzCara(0.8, yc(0) + 3.6, -4, 9, [-0.3, 2.1, 0]), borde: [contraluz(-2.6, 3.6, 1.5, 12), contraluz(2.4, 3.4, 1.5, 12)] }; } },
    // no tenía patas, tenía cascos: arriba, ella bajando la vista y el falso mirándola; al decir "cascos" la cámara cae de golpe
    { id: 'a10b', en: [10, 9], foto: 0.8, cam: (t) => { const c = W(10, 13) - W(10, 9) + 0.06, k = clamp((t - (c - 0.31)) / 0.35) ** 5, q = Math.max(0, t - c);
        const m = (a, b) => lerp(a, b, k); return { p: [-0.55, yc(0) + m(2.35, 1.5), m(-6.4 + 0.12 * t, -4.6 + 0.2 * q)], l: [m(-0.48, -0.53), yc(0) + m(1.98, 0.32) + 0.04 * Math.sin(PI * clamp((t - c - 0.04) / 0.25)), 0], f: m(26, 29 - 1.2 * q) }; },
      pose: ({ t, T }) => { const c = T(10, 13), bj = pista(t, [[0.05, 0.35], [1.0, 1]]);
        ponerPu(-0.2, 0.05, PI, yc(0.05)); patas(0, 0); brazoPu(0, [-0.42, 0.02, 0.15]); brazoPu(1, [0.42, 0.02, 0.15]); vivo(pu, t, { semilla: 13, cuanto: 1 }); pu.torso.rotation.x += 0.05 * Math.sin(t * 2.3); pu.torso.rotation.z += 0.03 * Math.sin(t * 1.7 + 1);
        brillo(0.3); caraEn(pu, t, [[0, 'preocupada'], [0.7, 'trago', { dur: 0.3 }], [c, 'enormes', { dur: 0.2 }]], { mira: [0.6, -0.55 * bj] }); pu.cab.rotation.x += 0.24 * bj; pu.cab.rotation.y += 0.2;
        ponerCo(-0.86, -0.1, PI, { t, y: yc(-0.1), fal: true, cara: 'contento', menea: 1, mira: [-0.3, 0.2] }); co.boca(0.35);
        const gira = pista(t, [[0.25, 0], [1.2, 1]]); co.cab.rotation.y -= 0.6 * gira; co.cab.rotation.z -= 0.14 * gira + 0.07 * Math.sin(t * 2.4); co.cab.rotation.x += 0.1 * Math.sin(t * 2.9);
        // pisa con los cascos al nombrarlos (y otra vez, más corto): polvo en cada golpe
        const golpes = [c + 0.3, c + 1.15];
        delant.position.y += pista(t, [[c + 0.04, 0], [c + 0.22, 0.2], [c + 0.3, 0], [c + 0.95, 0], [c + 1.09, 0.1], [c + 1.15, 0]]);
        const g = golpes.filter(x => t >= x).pop(); if (g !== undefined) { const u = t - g; polvos.forEach((q, i) => { const [a, b, cc, e] = azares[i], lado = i % 2 ? 1 : -1; q.visible = i < 18 && u < 0.6; q.position.set(-0.86 + lado * (0.15 + 0.7 * a * Math.sqrt(clamp(u / 0.6))), yc(-0.4) + 0.06 + 0.3 * cc * u, -0.45 - 0.25 * b); q.scale.setScalar(0.1 + 0.25 * e + 0.35 * u); q.material.color.set(0xb8a48a); q.material.opacity = 0.6 * (1 - clamp(u / 0.6)); }); }
        pu.torso.rotation.x -= 0.07 * suave(c + 0.1, c + 0.5, t);
        // atrás, el del barro se va acercando
        const zb = 9.5 - 1.1 * t; bl.caminar(1.1 * t / (PASO_CAMINA * E)); lobo(bl, -1.95, zb, PI, t, { y: yc(zb) - 1.3, gacha: 1, pitch: 0.5, inc: 1, grun: 0.3 }); bl.barro(1, t); bl.borde(1.4);
        return { lugar: 'bajada', expo: 1.3, apert: 1.3, niebla: 1.0, foco: cam.position.distanceTo(V(-0.6, yc(0) + lerp(2.0, 0.3, suave(c - 0.1, c + 0.05, t)), -0.2)), luna: [2, 12, 36], luciernagas: 0, luzCara: luzCara(0.8, yc(0) + 3.6, -4, 9, [-0.3, 2.1, 0]), borde: [contraluz(-2.6, 3.6, 1.5, 12), contraluz(2.4, 3.4, 1.5, 12)] }; } },
    // Y el del barro cae delante y les cierra el paso
    { id: 'a11a', en: [11, 0], foto: 0.8, cam: [{ p: [1.3, yc(3) + 4.3, 12.2], l: [0, yc(-1) + 2.4, -1.5], f: 40 }, { p: [1.1, yc(3) + 4.0, 11.4], l: [0, yc(-1) + 2.5, -1.5], f: 40 }],
      pose: ({ t, T }) => { const toca = Math.max(0.55, T(11, 5) + 0.05), k = t < toca ? lerp(0.3, 0.78, (t / toca)) : lerp(0.78, 1, clamp((t - toca) / 0.5)), av = bl.saltar(k) * E, fin = -2.6;
        const z = fin - SALTO * E + av; lobo(bl, 0.15, z, 0, t, { y: yc(fin) + (yc(z) - yc(fin)) * 0.3, grun: suave(toca - 0.2, toca + 0.2, t), boca: 0.75 * suave(toca - 0.1, toca + 0.25, t), orejas: -0.7, ojos: 1.2, inc: suave(toca - 0.1, toca, t), gacha: 0.35 * suave(toca, toca + 0.4, t) }); bl.barro(1, t); bl.borde(2);
        const gk = t - toca; polvos.forEach((q, i) => { const [a, b, c, e] = azares[i], r = 0.6 + 2.4 * a * Math.sqrt(clamp(gk / 0.6)); q.material.color.set(0x8a7864); q.visible = gk > 0 && gk < 0.8; q.position.set(Math.cos(b * 7) * r, yc(fin) + 0.25 + c * 0.6 * gk, fin + 0.8 + Math.sin(b * 7) * r * 0.6); q.scale.setScalar(0.4 + e * 0.9); q.material.opacity = 0.5 * (1 - clamp(gk / 0.8)); });
        const frena = suave(toca - 0.4, toca, t); if (gk > 0) cam.position.y -= 0.2 * (gk / 0.1) * Math.exp(1 - gk / 0.1);
        ponerPu(-0.85, 3.1, PI + 0.1, yc(3.1)); vivo(pu, t, { semilla: 10, cuanto: 0.3 }); pu.torso.rotation.x -= 0.14 * frena; pu.cab.rotation.x -= 0.15; caraEn(pu, t, [[0, 'miedo']]); brazoPu(0, [-0.65, 0.5, 0.2]); brazoPu(1, [0.65, 0.5, 0.2]);
        ponerCo(0.9, 2.9, PI - 0.1, { t, y: yc(2.9), fal: true, orejas: -0.7, menea: 0 }); co.serio();
        return { lugar: 'bajada', expo: 1.3, apert: 0.6, foco: 12, luna: [3, 6, -40], lunaK: 1.4, destello: gk > 0 ? 0.25 * Math.exp(-gk * 12) : 0, luzCara: luzCara(3, 4.5, 4, 10, [0, 3, -3]), borde: [contraluz(-3.2, 4, -4.5, 18, 0xffb060), contraluz(3.2, 4, -4.5, 18, 0xffb060)] }; } },
    // mostrando los dientes: primer plano del hocico, mirando al falso
    { id: 'a11b', en: [11, 7], foto: 0.7, cam: [{ p: [0, 3, 6], l: [0, 3, 0], f: 34 }, { p: [0, 3, 6], l: [0, 3, 0], f: 34 }],
      pose: ({ t, d }) => { const k = clamp(t / d);
        lobo(bl, -0.6, -1.0, 0.35, t, { y: yc(-1.0), inc: 1, yaw: 0.25, pitch: 0.05, grun: lerp(0.55, 1, suave(0, 0.4, t)), boca: pista(t, [[0, 0.25], [0.45, 0.8]]), orejas: -0.4 * suave(0, 0.5, t), gacha: 0.45, ojos: 1.2 }); bl.barro(1, t); bl.mechon(true); bl.borde(2); acortar(0.72);
        sc.updateMatrixWorld(true);
        const m = mundo(bl.cab, [0, -0.1, 0.72]), ad = mundo(bl.cab, [0, -0.1, 1.72]).sub(m).normalize(), lado = V(ad.z, 0, -ad.x).normalize(), D = lerp(4.5, 3.9, k);
        cam.position.copy(m).addScaledVector(ad, D * 0.66).addScaledVector(lado, -D * 0.74); cam.position.y += 0.25; cam.lookAt(m.x, m.y - 0.05, m.z);
        const c = cam.position;
        return { lugar: 'bajada', expo: 1.4, apert: 1.0, niebla: 0.8, foco: D, luciernagas: 0, luna: [-9, 14, 34], luzCara: luzCara(c.x + 0.8, c.y + 1.2, c.z + 0.5, 7, [m.x, m.y, m.z]), borde: [contraluz(m.x - 3, m.y + 2.5, m.z - 2.5, 16, 0xffb060), contraluz(m.x + 3, m.y + 1.5, m.z - 2, 12)] }; } },
    // ...y el falso: su sombra en el empedrado es la del Cadejo negro, y crece
    { id: 'a11c', en: [11, 10], foto: 0.85, cam: [{ p: [1.2, 8.4, 9.4], l: [0.9, -0.1, 0.4], f: 34 }, { p: [1.15, 7.8, 8.8], l: [0.9, -0.1, 0.35], f: 34 }],
      pose: ({ t, d }) => { const k = pista(t, [[0.1, 0], [d - 0.15, 1]]);
        ponerPu(-1.0, 2.6, PI - 0.5, yc(2.6)); vivo(pu, t, { semilla: 11, cuanto: 0.3 }); pu.cab.rotation.x -= 0.1; caraEn(pu, t, [[0, 'trago']]); brazoPu(0, [-0.42, 0.1, 0.2]); brazoPu(1, [0.42, 0.1, 0.2]);
        ponerCo(0.9, 2.0, PI + 0.55, { t, y: yc(2.0), fal: true, orejas: -0.9 * suave(0, 0.3, t), menea: 0 }); co.serio();
        const s = lerp(0.2, 0.95, k); somG.visible = true; somG.position.set(1.15, yc(1.55) + 0.075, 1.55); somG.rotation.set(-0.119, 0, 0, 'XYZ'); somG.scale.set(s, 1, s);
        sombra.reposo(); sombra.g.scale.setScalar(E); sombra.g.rotation.y = -PI / 2; sombra.g.position.set(0, 0.05, 0); sombra.gruñir(1); sombra.mandibula(0.6); sombra.orejas(1); sombra.cola(t * 1.6); sombra.cadena(t);
        return { lugar: 'bajada', expo: 1.45, apert: 0.4, niebla: 0.7, foco: 11.5, luciernagas: 0, luzCara: luzCara(3, 9, 9, 12, [0.5, 0, 1], 0xdfe8ff), borde: [contraluz(-3, 4, -4.5, 14, 0xffb060), contraluz(3, 3, 1.5, 6, 0xffb060)] }; } },
    // ¿De qué color es el del barro? Pulga en el medio; a un lado el del barro, al otro el falso
    { id: 'a12a', en: [12, 0], foto: 0.6, cam: [{ p: [0, yc(0) + 3.1, 11.8], l: [0, yc(0) + 3.0, 0], f: 34 }, { p: [0, yc(0) + 3.05, 11.0], l: [0, yc(0) + 2.95, 0], f: 34 }],
      pose: ({ t, T }) => { lobo(bl, -2.0, -1.9, 0.52, t, { inc: 1, y: yc(-1.9) + 0.1, yaw: 0.05, gacha: 0.45, pitch: -0.05, grun: 0.25, orejas: 0.3 }); bl.barro(1, t); bl.mechon(true); bl.borde(2);
        ponerPu(0.05, 1.2, 0, yc(1.2)); vivo(pu, t, { semilla: 12, cuanto: 0.4 }); brazoPu(0, [-0.4, 0.1, 0.25]); brazoPu(1, [0.4, 0.1, 0.25]);
        const va = pista(t, [[0.5, 0], [0.9, -1], [1.7, -1], [2.2, 1], [3.0, 1], [3.4, 0]]); caraEn(pu, t, [[0, 'atonita'], [2.2, 'trago']], { mira: [0.75 * va, va < 0 ? 0.3 : -0.2] }); pu.cab.rotation.y += 0.22 * va; pu.cab.rotation.x -= 0.1 * Math.max(0, -va);
        ponerCo(1.05, 1.7, -0.4, { t, y: yc(1.9), fal: true, cara: 'contento', menea: 1, orejas: 0.5 }); co.boca(0.55); co.cab.rotation.z = -0.18;
        // la gota que le lava la oreja
        sc.updateMatrixWorld(true); const oreja = mundo(bl.cab, [-0.3, 0.62, 0.05]), u = clamp((t - 0.7) / 0.6), m = new THREE.Object3D(); gotitas.visible = u > 0 && t < 2.6;
        for (let i = 0; i < 60; i++) { m.position.set(oreja.x, oreja.y + 1.6 * (1 - u * u) - Math.max(0, t - 1.3 - i * 0.12) * 1.4, oreja.z + 0.2); m.scale.setScalar(i === 0 ? 3.2 : i < 4 && t > 1.3 + i * 0.12 ? 1.4 : 0.001); m.scale.y *= 1.7; m.updateMatrix(); gotitas.setMatrixAt(i, m.matrix); }
        gotitas.instanceMatrix.needsUpdate = true;
        return { ov: [{ tipo: 'carta', l1: '¿DE QUÉ COLOR ES?', l2: 'BLANCO / NEGRO' }], lugar: 'bajada', expo: 1.3, apert: 0.6, foco: 9.5, niebla: 1.0, luna: [6, 9, -40], luzCara: luzCara(1.8, 4.2, 6, 10, [0, 2.2, 1]), borde: [contraluz(-3.6, 5.5, -2.5, 20), contraluz(3, 3.5, 0, 10, 0xffb060)] }; } },
    // porque esta noche... vuelve el camino: los tres perros detrás de ella (termina en el cuadro 0)
    { id: 'a12b', en: [12, 13], foto: 0.5, cam: (t, tg) => camApertura(tg - tUlt), pose: ({ tg }) => ({ ...apertura(tg - tUlt), ov: [], u: tg - tUlt }) },
  ];
  const W = cortes(T, tomas);
  { const i = tomas.findIndex(q => q.id === 'a11c'), m = tomas[i].t1 - 1.3; tomas[i].t0 = tomas[i - 1].t1 = m; }
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [co, 3.7, 2.0, 0.082]]);

  const base = () => {
    pu.g.visible = co.g.visible = farol.g.visible = bl.g.visible = ne.g.visible = somG.visible = gotitas.visible = false;
    [bl, ne].forEach(c => { c.reposo(); c.barro(0); c.mechon(false); c.g.scale.setScalar(E); c.g.quaternion.identity(); c.g.position.set(0, 0, 0); });
    pu.g.scale.setScalar(1); pu.cab.rotation.set(0, 0, 0); pu.cab.scale.set(1, 1, 1); pu.torso.rotation.set(0, 0, 0); pu.torso.position.set(0, 0.78, 0); pu.torso.scale.set(1, 1, 1); pu.cara('neutra'); pu.reposo(); patas(0, 0);
    co.reposo(); co.g.position.set(0, 0, 0); co.g.quaternion.identity(); co.cab.rotation.set(0, 0, 0); co.torso.rotation.set(0, 0, 0); co.cara(); falso(false); destello(0);
    farol.g.rotation.set(0, 0, 0); farol.g.children[0].children.forEach(m => m.visible = true);
    hundido.pata.visible = hundido.cola.visible = false; [...vapor, ...polvos].forEach(q => q.visible = false); polvos.forEach(q => q.material.color.set(0x8a7864));
    brillo(1); acortar(1); contacto.visible = false; delant.position.y = delY;
    enganche.visible = false; piedras.forEach(p => p.visible = false); huellas.forEach(h => h.g.visible = false);
  };

  return { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    let l;
    if (typeof q.cam === 'function') { const c = q.cam(t, tg, d); l = camara(cam, [c, c], 0); } else l = camara(cam, q.cam, avance(k));
    base(); vg = tg;
    const o = q.pose({ t, tg, k, d, T: (li, w, fin) => W(li, w, fin) - q.t0 });
    const v = o.u ?? tg;
    if (pu.g.visible) { pu.torso.position.x += 0.022 * Math.sin(v * 1.9); pu.torso.rotation.z += 0.024 * Math.sin(v * 1.6 + 1); pu.torso.position.y += 0.012 * Math.sin(v * 2.4); pu.torso.scale.z *= 1 + 0.02 * Math.sin(v * 1.9); pu.cab.rotation.x += 0.02 * Math.sin(v * 1.7 + 0.5); pu.cab.rotation.y += 0.035 * Math.sin(v * 0.95 + 2); }
    if (co.g.visible) { co.cab.rotation.y += 0.09 * Math.sin(v * 1.7 + 0.7); co.cab.rotation.x += 0.045 * Math.sin(v * 2.3); co.torso.rotation.x += 0.03 * Math.sin(v * 2.1); }
    if (!['a0', 'a3a', 'a7a', 'a12b'].includes(q.id)) parpadear(tg);
    set.estado(v, { cam, ...o });
    if (farol.g.visible && q.id !== 'a5b') { pu.g.updateMatrixWorld(true); farol.g.position.copy(mundo(pu.brazos[0].mano.g)); }
    return { ov: [], sub: 0.8, ...o, id: q.id, foco: o.foco ?? cam.position.distanceTo(l), apert: o.apert ?? 1.2, expo: o.expo ?? 1.1, bloom: 0.1 };
  } };
}
