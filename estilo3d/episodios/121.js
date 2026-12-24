// Episodio 121: DOS PAPÁ NOEL. Lista de tomas (desde [línea, palabra], cámara de→a, poses, luces, carteles)
import { THREE, V, mesh, grupo, suave, suave2, lerp, clamp } from '../lib/base.js';
import { tela, arcilla, fieltro } from '../lib/materiales.js';
import { living } from '../lib/set_living.js';
import { pulga, noel1, noel2, brazo, local } from '../lib/reparto.js';
import * as P from '../lib/props.js';
import { huellas as rastro, mesita as mesaBaja, telefono, manoTelefono, gordos } from '../lib/props_ep.js';
import { ant, mundo, suelto, cortes, camara, avance, parpadeo } from '../lib/episodio.js';

export default async function (T) {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 80);
  const set = living(sc), pu = pulga(), n1 = noel1(), n2 = noel2();
  n1.g.scale.setScalar(0.9); n2.g.scale.setScalar(0.92); sc.add(pu.g, n1.g, n2.g);
  // brazo suelto (entra en cuadro): el de Pulga y el de Noel 1
  const pj = tela('#7fc4ac', { patron: 'lunares', p2: '#f2eee0', rep: 2 });
  const bp = brazo(sc, [0, -5, 0], { r: 0.16, mat: pj, piel: arcilla('#edbb9c'), puno: tela('#e8e0d0', { rep: 1 }), tam: 0.95 });
  const bn = brazo(sc, [0, -5, 0], { r: 0.24, mat: fieltro('#c4141c'), piel: arcilla('#dca184'), puno: fieltro('#f0ebe0'), tam: 0.85, liso: true });
  // mano del teléfono: dedos redondos, piel de Pulga con luz propia
  const bt = manoTelefono(pu.torso, { mat: pj });
  // regalo gigante, huellas, mesita y teléfono
  const regaloG = P.regalo(sc, [-0.1, 0, 3.2], [1.5, 1.7, 1.0], 0.08, '#c02430', 0xe8c040);
  const huellas = rastro(sc);
  const mesita = mesaBaja(sc, [0.2, 0, 4.6]);
  const fono = await telefono(sc, '/build/121/foto.jpg');
  // lentes en el dorso: que se lea como teléfono visto de atrás
  for (const y of [0.45, 0.3]) mesh(new THREE.CircleGeometry(0.055, 24), new THREE.MeshStandardMaterial({ color: 0x6a7a90, metalness: 0.8, roughness: 0.2 }), [0.16, y, -0.047], fono, { r: [0, Math.PI, 0], cast: false });

  // parpadeo determinista sobre la apertura que pida cada toma
  let parpadear; // se arma abajo, cuando ya están las tomas
  const ojosDe = [[pu, 2.9, 0.7], [n1, 3.4, 2.1, 0.17], [n2, 4.1, 1.3, 0.14]];

  // ---------- estado base: todo se fija en cada cuadro ----------
  const N1 = [-1.55, 0, -0.4], N2 = [1.65, 0, -0.4];
  const base = (t) => {
    pu.g.visible = n1.g.visible = n2.g.visible = true; bp.ver(false); bn.ver(false); bt.ver(false); pu.brazos[1].ver(true); regaloG.visible = false; mesita.visible = false; fono.visible = false; huellas.forEach(h => h.visible = false);
    pu.g.position.set(0, 0, 2.0); pu.g.rotation.set(0, Math.PI, 0); pu.cab.rotation.set(0, 0, 0); pu.torso.rotation.set(0, 0, 0); pu.torso.position.y = 0.78 + Math.sin(t * 2.3) * 0.006; pu.cara('neutra'); pu.reposo();
    for (const [n, p, yaw, y0] of [[n1, N1, 0.16, 0.9], [n2, N2, -0.16, 1.15]]) { n.g.position.set(...p); n.g.rotation.set(0, yaw, 0); n.cab.rotation.set(0, 0, 0); n.torso.rotation.set(0, 0, 0); n.torso.position.y = y0 + Math.sin(t * 1.9 + yaw * 9) * 0.012; n.reposo(); n.ojos.forEach(o => { o.mirar(0, 0); }); }
    n1.sacarBarba(true); n1.estirar(0, 0); n1.barba.rotation.set(0, 0, 0); n1.correr(0); n1.ojos.forEach(o => o.abrir(0.92)); n2.sonreir(0); n2.barba.position.set(0, 0, 0); n2.barba.scale.set(1, 1, 1); fono.rotation.order = 'XYZ'; gordos(bp.mano, 1); gordos(n1.brazos[1].mano, 1); n1.brazos[1].mano.g.scale.setScalar(1.05);  n1.cinturon(true); n2.cinturon(true); n1.ojos.forEach(o => o.abrir(0.92)); pu.g.scale.setScalar(1);
  };
  const nums = () => [{ tipo: 'num', txt: '1', at: mundo(n1.cab, [-0.95, 0.55, 0.3]) }, { tipo: 'num', txt: '2', at: mundo(n2.cab, [0.95, 0.55, 0.3]) }];

  // ---------- tomas ----------
  const general = (t, k, inclina) => { pu.cab.rotation.set(-0.12 * inclina, 0, 0); for (const [n, s] of [[n1, 1], [n2, -1]]) { n.cab.rotation.set(0.3 * inclina, s * 0.12 * inclina, -s * 0.14 * inclina); n.ojos.forEach(o => o.mirar(0, -0.25 * inclina)); } };
  const C0 = { p: [0, 2.25, 14.6], l: [0, 2.95, 0], f: 38 }, C1 = { p: [0, 2.35, 13.7], l: [0, 3.0, 0], f: 38 };
  const tomas = [
    { id: 'a0', en: [0, 0], cam: [C0, C1], foto: 0.5, pose: ({ t, k }) => { general(t, k, ant(0.3, 1.0, t)); return { ov: [...nums(), ...(t < 2.3 ? [{ tipo: 'gancho' }] : [])] }; } },
    { id: 'a0b', en: [0, 11], cam: [{ p: [-0.9, 1.5, 5.2], l: [-1.5, 3.0, -0.3], f: 34 }, { p: [-1.0, 1.55, 4.8], l: [-1.52, 3.05, -0.3], f: 34 }], pose: ({ t }) => { pu.g.visible = false; n1.cab.rotation.set(0.28, 0, 0.1); n1.ojos.forEach(o => o.mirar(0, -0.3)); return { sub: 0.8, ov: [{ tipo: 'num', txt: '1', at: mundo(n1.cab, [-0.8, 0.9, 0.4]) }], luzCara: { p: [-3, 3, 4], a: [-1.5, 3.0, 0], i: 25 } }; } },
    { id: 'a0c', en: [0, 13], cam: [{ p: [1.1, 1.9, 6.0], l: [1.65, 3.75, -0.3], f: 36 }, { p: [1.2, 1.95, 5.5], l: [1.65, 3.8, -0.3], f: 36 }], pose: () => { pu.g.visible = false; n2.cab.rotation.set(0.3, 0, -0.1); n2.ojos.forEach(o => o.mirar(0, -0.3)); return { sub: 0.8, ov: [{ tipo: 'num', txt: '2', at: mundo(n2.cab, [0.8, 0.9, 0.4]) }], luzCara: { p: [3.5, 3.4, 4], a: [1.65, 3.7, 0], i: 14 } }; } },
    { id: 'a1a', en: [1, 0], cam: [{ p: [0, 3.6, 7.5], l: [0, 5.3, -5], f: 40 }, { p: [0, 4.0, 5.8], l: [0, 5.55, -5], f: 40 }], pose: () => { pu.g.visible = n1.g.visible = n2.g.visible = false; return { ov: [] }; } },
    { id: 'a1b', en: [1, 4], cam: [{ p: [0.3, 2.5, 10.2], l: [-0.1, 1.95, 2.8], f: 34 }, { p: [0.1, 2.45, 9.4], l: [-0.1, 2.0, 2.8], f: 34 }], foto: 0.8, pose: ({ t, k }) => { regaloG.visible = true; n1.g.visible = n2.g.visible = false; const sube = suave2(0.05, 0.6, k); pu.g.position.set(-0.1, lerp(-0.75, 0.02, sube), 2.45); pu.g.rotation.y = 0; pu.cara('curiosa', [0.25 * Math.sin(k * 6), 0]); pu.cab.rotation.set(0, 0, 0.14 * sube);
      pu.brazos.forEach((b, i) => b.poner(local(pu.torso, [-0.1 + (i ? 0.52 : -0.52), 1.76 + 0.0, 2.95]), { curva: 0.9, codo: [(i ? 1 : -1) * 0.25, -0.2, 0], dir: [0, -0.15, 1] })); return { ov: [], sub: 0.74 }; } },
    { id: 'a1c', en: [1, 9], cam: [{ p: [1.0, 1.4, 9.6], l: [1.55, 3.0, -2.4], f: 44 }, { p: [1.1, 1.5, 8.8], l: [1.6, 3.05, -2.4], f: 44 }], pose: ({ t, T }) => { pu.g.visible = false; n1.g.position.set(0.35, 0, -2.4); n2.g.position.set(2.75, 0, -2.2); n1.g.rotation.y = 0.05; n2.g.rotation.y = -0.1; const tf = T(1, 11) - 0.04, sube = suave(tf, tf + 5 / 24, t), fl = 0.75 * sube * Math.max(0, 1 - Math.max(0, t - tf - 5 / 24) / 0.6); return { ov: [], frontal: 0.08 + 0.3 * sube, destello: fl }; } },
    { id: 'a2a', en: [2, 0], cam: [{ p: [0, 3.0, 10.4], l: [0, 2.95, 0], f: 44 }, { p: [0, 2.95, 9.7], l: [0, 2.92, 0], f: 44 }], foto: 0.9, pose: ({ t, k }) => { pu.g.visible = false; const e = ant(0.05, 0.9, k);
      for (const [n, s] of [[n1, -1], [n2, 1]]) { n.g.position.set(s * 1.3, 0, -0.2); n.g.rotation.y = -s * 0.2; n.cab.rotation.set(0.16 * e, 0, -s * 0.09 * e); n.torso.rotation.x = 0.1 * e; n.ojos.forEach(o => o.mirar(0, -0.2)); }
      for (const [b, n, s] of [[n1.brazos[1], n1, -1], [n2.brazos[0], n2, 1]]) b.poner(local(n.torso, V(s * 0.95, 1.6, 0.9).lerp(V(s * 0.6, 1.85, 2.0), e)), { curva: 0.14, giro: Math.PI, codo: [s * 0.25, -0.35, -0.1], dir: [-s * 0.12, -0.5, 0.86] });
      return { ov: nums(), sub: 0.81, luzCara: { p: [0, 4.2, 7.5], a: [0, 2.4, 0.8], i: 34 }, apert: 1 }; } },
    { id: 'a2b', en: [2, 6], cam: [{ p: [0, 2.35, 6.6], l: [0, 2.1, 2], f: 33 }, { p: [0, 2.3, 6.1], l: [0, 2.12, 2], f: 33 }], pose: ({ k }) => { pu.g.rotation.y = 0; const m = lerp(-0.55, 0.55, suave2(0.3, 0.7, k)); pu.cara('curiosa', [m, 0.1]); pu.cab.rotation.set(-0.08, m * 0.55, 0); return { ov: [], luzCara: { p: [-2, 3.5, 6], a: [0, 2.2, 2], i: 22 } }; } },
    { id: 'a3a', en: [3, 0], cam: [{ p: [0.6, 0.5, 5.6], l: [-0.7, 0.34, -0.3], f: 36 }, { p: [-0.8, 0.45, 4.1], l: [-1.08, 0.29, -0.3], f: 36 }], pose: () => { pu.g.visible = false; n1.cinturon(false); n2.cinturon(false); n1.g.rotation.y = 0.8; n2.g.rotation.y = -0.6; return { ov: [{ tipo: 'carta', l1: 'PISTA 1', l2: 'LOS PIES' }], luzCara: { p: [-0.3, 1.8, 3], a: [-1.3, 0.2, 0], i: 10 }, apert: 1.2 }; } },
    { id: 'a3b', en: [3, 4], cam: [{ p: [-0.55, 0.62, 3.8], l: [-1.02, 0.3, -0.25], f: 36 }, { p: [-0.65, 0.56, 3.35], l: [-1.02, 0.29, -0.25], f: 36 }], pose: ({ t, T }) => { pu.g.visible = false; n1.cinturon(false); n1.g.rotation.y = 0.8; const tc = T(3, 8); return { ov: [{ tipo: 'carta', l1: 'PISTA 1', l2: 'LOS PIES' }, ...(t > tc ? [{ tipo: 'check', at: V(-0.62, 0.72, 0), desde: t - tc }] : [])], luzCara: { p: [-0.3, 2, 2.8], a: [-1.15, 0.2, 0], i: 9 }, apert: 1.2 }; } },
    { id: 'a4a', en: [4, 0], cam: [{ p: [0.55, 0.6, 5.0], l: [1.2, 0.4, -0.3], f: 36 }, { p: [0.8, 0.52, 4.2], l: [1.15, 0.37, -0.3], f: 36 }], pose: () => { pu.g.visible = false; n2.cinturon(false); n2.g.rotation.y = -0.7; huellas.slice(9).forEach(h => h.visible = true); return { ov: [{ tipo: 'num', txt: '2', at: V(1.75, 1.0, 0) }], luzCara: { p: [0, 2.2, 3], a: [1.2, 0.2, 0], i: 14 }, apert: 1.2 }; } },
    { id: 'a4b', en: [4, 4], cam: [{ p: [-0.5, 12.2, 5.6], l: [-0.85, 0, -1.25], f: 44 }, { p: [-0.4, 11.4, 5.0], l: [-0.75, 0, -1.15], f: 44 }], foto: 0.95, pose: ({ t }) => { pu.g.visible = n1.g.visible = false; huellas.forEach((h, i) => { const u = clamp((t - 0.05 - i * 0.13) / 0.12); h.visible = u > 0; h.scale.setScalar(1 + 0.3 * (1 - u)); }); return { ov: [], sub: 0.76, luzCara: { p: [0.5, 9, 3], a: [-1.0, 0, -0.8], i: 110, color: 0xfff0dc }, apert: 0.8 }; } },
    { id: 'a5a', en: [5, 0], cam: [{ p: [0.3, 2.3, 7.8], l: [0, 1.95, 2], f: 33 }, { p: [0.15, 2.25, 7.0], l: [0, 2.0, 2], f: 33 }], pose: ({ t, T }) => { pu.g.rotation.y = -0.15; pu.cara(t > T(5, 2) && Math.sin(t * 16) > -0.2 ? 'curiosa' : 'neutra', [0, 0.12]); pu.cab.rotation.set(-0.14, 0, 0.1); pu.brazos[1].poner([0.2, 0.62, 0.42], { curva: 0.3 }); return { ov: [{ tipo: 'carta', l1: 'PISTA 2', l2: '¿CÓMO ME DICE?' }], sub: 0.74, luzCara: { p: [-2, 3.5, 6], a: [0, 2.1, 2], i: 20 } }; } },
    { id: 'a5b', en: [5, 6], cam: [{ p: [-1.2, 3.1, 4.6], l: [-1.53, 3.0, -0.3], f: 34 }, { p: [-1.3, 3.08, 4.1], l: [-1.53, 3.0, -0.3], f: 34 }], foto: 0.75, pose: ({ t, k, T }) => { pu.g.visible = false; const d = suave2(0.15, 0.45, k), trago = Math.exp(-(((t - T(5, 9) - 0.25) / 0.12) ** 2)); n1.ojos.forEach(o => { o.abrir(0.85); o.mirar(0.55 * d, -0.1 * d); }); n1.cab.rotation.set(0.06 * trago, 0.22 * d, 0.05 * d); n1.cab.position.y = 2.5 - 0.06 * trago; return { ov: [{ tipo: 'num', txt: '1', at: mundo(n1.cab, [-0.9, 0.9, 0.3]) }, ...(k > 0.5 ? [{ tipo: 'duda', at: mundo(n1.cab, [0.2, 1.8, 0.3]), desde: (k - 0.5) * 2 }] : [])], luzCara: { p: [-3, 4, 4], a: [-1.5, 3.0, 0], i: 14 } }; } },
    { id: 'a6a', en: [6, 0], cam: [{ p: [1.0, 2.7, 6.0], l: [1.62, 3.05, 0], f: 34 }, { p: [1.15, 2.75, 5.2], l: [1.62, 3.0, 0.1], f: 34 }], foto: 0.85, pose: ({ t, T }) => { pu.g.visible = false; const a = suave2(0.0, T(6, 2), t), s = suave2(T(6, 2) - 0.15, T(6, 2) + 0.35, t); n2.torso.position.y = 1.15 - 0.55 * a; n2.torso.rotation.x = 0.2 * a; n2.cab.rotation.set(-0.12 * a, 0.07, -0.06); n2.sonreir(0.35 * s); n2.ojos.forEach(o => { o.abrir(0.92); o.mirar(-0.03, 0.04 * a); }); const tp = T(6, 3);
      return { sub: 0.81, ov: [{ tipo: 'num', txt: '2', at: mundo(n2.cab, [1.0, 0.9, 0.3]) }, ...(t > tp ? [{ tipo: 'globo', txt: '“Pulga”', at: mundo(n2.cab, [-0.75, 0.85, 0.6]), desde: t - tp }] : [])], luzCara: { p: [-0.6, 3.2, 4.5], a: [1.62, 3.0, 0.3], i: 6 + 18 * a } }; } },
    { id: 'a6b', en: [6, 6], cam: [{ p: [0, 2.3, 6.5], l: [0, 2.12, 2], f: 33 }, { p: [0, 2.28, 5.9], l: [0, 2.15, 2], f: 33 }], pose: ({ t, T }) => { pu.g.rotation.y = 0; pu.cara('sorpresa', [0.3, 0.06]); const tc = T(6, 9); return { ov: t > tc ? [{ tipo: 'check', at: V(0.55, 2.95, 2), desde: t - tc }] : [], luzCara: { p: [2, 3.5, 6], a: [0, 2.2, 2], i: 22 } }; } },
    { id: 'a7a', en: [7, 0], cam: [{ p: [0, 2.6, 12.6], l: [0, 3.3, 0], f: 42 }, { p: [0, 2.7, 11.6], l: [0, 3.3, 0], f: 42 }], pose: () => { pu.g.visible = false; n1.g.position.x = -1.4; n2.g.position.x = 1.45; return { ov: [{ tipo: 'carta', l1: 'PISTA 3', l2: 'LA BARBA' }, ...nums()] }; } },
    { id: 'a7b', en: [7, 4], cam: [{ p: [-0.45, 3.0, 4.1], l: [-1.3, 2.8, -0.2], f: 34 }, { p: [-0.6, 2.95, 3.5], l: [-1.3, 2.8, -0.2], f: 34 }], pose: ({ k }) => { pu.g.visible = n2.g.visible = false; n1.g.rotation.y = -0.72; n1.cab.rotation.z = 0.06 * ant(0.1, 0.7, k); return { ov: [], sub: 0.8, luzCara: { p: [1, 3.6, 3.5], a: [-1.2, 2.8, 0], i: 14 }, apert: 2 }; } },
    { id: 'a8a', en: [8, 0], cam: [{ p: [0.7, 2.5, 6.4], l: [1.6, 2.8, 0], f: 36 }, { p: [0.85, 2.45, 5.8], l: [1.6, 2.75, 0], f: 36 }], foto: 0.8, pose: ({ t, k }) => { pu.g.visible = n1.g.visible = false; const llega = suave2(0.0, 0.3, k), tira = suave2(0.36, 0.56, k) - 0.35 * suave2(0.6, 0.72, k) + 0.35 * suave2(0.74, 0.88, k);
      n2.torso.position.y = 1.15 - 0.15 * llega - 0.3 * tira; n2.torso.rotation.x = 0.2 * tira; n2.cab.rotation.x = 0.28 * tira;
      const est = 1 + 0.24 * tira; n2.barba.scale.y = est; gordos(bp.mano, 1.35);
      const m = mundo(n2.c, [-0.18, -0.74 * est, 1.55]); suelto(bp, [0.1, 0.5, 2.4], [lerp(0.6, m.x, llega), lerp(1.2, m.y, llega), lerp(2.4, m.z, llega)], { r: 0.16, curva: lerp(0.3, 1.45, suave2(0.25, 0.36, k)), giro: 1.57, codo: [-0.3, -0.35, 0.2], dir: [0.9, 0.35, -0.25] });
      return { ov: [{ tipo: 'num', txt: '2', at: mundo(n2.cab, [1.0, 0.9, 0.3]) }], luzCara: { p: [-0.5, 3.5, 4.5], a: [1.6, 2.8, 0.3], i: 18 } }; } },
    { id: 'a8b', en: [8, 6], cam: [{ p: [1.5, 3.55, 3.9], l: [1.65, 3.6, -0.2], f: 32 }, { p: [1.57, 3.56, 3.1], l: [1.65, 3.62, -0.2], f: 32 }], foto: 0.85, pose: ({ t, T }) => { pu.g.visible = n1.g.visible = false; const a = suave2(T(8, 10) - 0.08, T(8, 10) + 0.22, t); n2.g.rotation.y = -0.03; n2.ojos.forEach(o => { o.abrir(lerp(1.02, 1.2, a)); o.mirar(0, -0.1); }); return { ov: [], sub: 0.78, luzCara: { p: [1.6, 2.2, 3.6], a: [1.65, 3.6, 0], i: 6 + 8 * a } }; } },
    { id: 'a9a', en: [9, 0], cam: [{ p: [-0.8, 2.6, 5.8], l: [-1.45, 2.7, -0.2], f: 36 }, { p: [-0.9, 2.62, 5.3], l: [-1.45, 2.7, -0.2], f: 36 }], foto: 0.6, pose: ({ t, T }) => { pu.g.visible = n2.g.visible = false; const salto = T(9, 5), tira = suave2(0.1, salto, t), d = Math.max(0, t - salto); n1.cab.rotation.set(0.1 * tira * (d ? Math.exp(-d * 5) : 1), 0, 0);
      if (!d) n1.estirar(0.75 * tira, 0.3 * tira); else { n1.estirar(0.75 + d * 5, 0.3 + d * 1.2); n1.barba.rotation.z = d * 2.5; if (d > 0.3) n1.sacarBarba(false); }
      const m = mundo(n1.c, [0, -1.25 - (d ? 0.75 + d * 5 : 0.75 * tira), 1.2 + (d ? 0.3 + d * 1.2 : 0.3 * tira)]); suelto(bp, [-0.3, 0.2, 2.6], [m.x, m.y, m.z], { curva: 0.95, codo: [0.3, -0.3, 0.2], dir: [-0.2, 0.7, -0.65] });
      return { ov: [{ tipo: 'num', txt: '1', at: mundo(n1.cab, [-0.95, 0.9, 0.3]) }], luzCara: { p: [1, 3.5, 4.5], a: [-1.45, 2.7, 0], i: 14 } }; } },
    { id: 'a9b', en: [9, 6], cam: [{ p: [-1.3, 3.05, 4.5], l: [-1.52, 3.02, -0.3], f: 32 }, { p: [-1.4, 3.05, 3.9], l: [-1.52, 3.04, -0.3], f: 32 }], pose: ({ k }) => { pu.g.visible = n2.g.visible = false; n1.sacarBarba(false); n1.g.rotation.y = 0.05; n1.cab.rotation.set(0.04, 0, 0.1 * suave2(0, 0.6, k)); n1.ojos.forEach(o => o.abrir(0.85)); return { ov: [], sub: 0.76, luzCara: { p: [0, 3.8, 4.5], a: [-1.5, 3.0, 0], i: 16 } }; } },
    { id: 'a9c', en: [9, 8], cam: [{ p: [-0.1, 2.55, 8.3], l: [-0.22, 2.1, 0.3], f: 36 }, { p: [-0.2, 2.45, 7.4], l: [-0.25, 2.08, 0.3], f: 36 }], foto: 0.85, pose: ({ k }) => { const a = ant(0.02, 0.6, k); n1.sacarBarba(false);
      n1.g.position.set(-0.88, -0.62, 0.05); n1.g.rotation.y = 0.42; n1.torso.rotation.set(0.04 * a, 0, -0.08 * a); n1.cab.rotation.set(0.04, -0.12, -0.04 - 0.08 * a); n1.ojos.forEach(o => o.abrir(1 - clamp(a)));
      n2.g.position.set(1.0, 0, -3.2); n2.cab.rotation.set(0.14, 0, -0.08);
      pu.g.position.set(0.5 - 0.12 * a, -0.22, 0.55); pu.g.rotation.y = -0.62; pu.cara('aliviada'); pu.cab.rotation.set(0.04, -0.06, 0.2 * a); pu.torso.rotation.z = 0.1 * a;
      n1.brazos[1].poner(local(n1.torso, [lerp(0.95, 0.72, a), 1.42, lerp(0.6, 0.12, a)]), { curva: 0.6, codo: [0.45, 0.25, -0.25], dir: [-0.35, -0.15, 1] });
      n1.brazos[0].poner(local(n1.torso, [lerp(0.3, 0.55, a), 0.98, lerp(1.6, 1.02, a)]), { curva: 0.55, codo: [-0.35, -0.35, 0.55], dir: [1, 0.12, -0.45] });
      pu.brazos.forEach((b, i) => b.poner(local(pu.torso, [-0.42 - i * 0.04, 1.02 + i * 0.3, 0.42 + (1 - i) * 0.5]), { curva: 0.6, codo: [0, -0.2, 0.1], dir: [-1, 0.1, -0.2] }));
      return { ov: [], sub: 0.78, luzCara: { p: [0.8, 3.6, 5.5], a: [-0.2, 2.0, 0.5], i: 22 }, apert: 4.5 }; } },
    { id: 'a10', en: [10, 0], cam: [{ p: [-0.5, 3.5, 11.0], l: [0.7, 1.75, 1.5], f: 40 }, { p: [-0.35, 3.3, 10.0], l: [0.6, 1.6, 1.8], f: 40 }], foto: 0.8, pose: ({ t, T }) => { const tr = T(10, 2), v = t > tr && (t - tr) % 1.0 < 0.55 ? 1 : 0, gira = ant(tr + 0.08, tr + 0.75, t);
      n1.g.position.x = -2.1; n2.g.position.set(1.7, 0, -1.0);
      mesita.visible = true; mesita.position.set(0.65, 0, 4.0); fono.visible = true; fono.position.set(0.65 + v * 0.018 * Math.sin(t * 90), 1.2, 4.0); fono.rotation.set(-Math.PI / 2 + 0.06, 0, -0.18 + v * 0.02 * Math.sin(t * 80)); fono.scale.setScalar(1);
      pu.g.position.set(-0.55, 0, 2.6); pu.g.rotation.y = 0.05; pu.cara(gira > 0.6 ? 'sorpresa' : 'curiosa', [lerp(-0.4, 0.45, clamp(gira)), -0.25 * clamp(gira)]); pu.cab.rotation.set(0.2 * gira, lerp(-0.75, 0.6, gira), 0);
      return { ov: [], sub: 0.3, expo: 0.92, azul: suave(tr + 0.15, tr + 1.1, t), luzCara: { p: [-1.5, 4, 7], a: [0, 1.6, 3], i: 12, color: 0xa8c0ff }, borde: [{ p: [0.65, 1.9, 4.0], i: t > tr ? 3.5 : 0, color: 0x9fd0ff }], apert: 1.2 }; } },
    { id: 'a11a', en: [11, 0], cam: [{ p: [0, 3.1, 8.6], l: [0, 3.05, 5], f: 30 }, { p: [0, 3.08, 7.9], l: [0, 3.05, 5], f: 30 }], pose: ({ t }) => { pu.g.visible = false; fono.visible = true; fono.position.set(0, 2.98, 5); fono.rotation.set(0, 0.06 * Math.sin(t * 1.4), 0.014 * Math.sin(t * 34)); fono.scale.setScalar(1.45); return { ov: [], azul: 1, sub: 0.8, apert: 3, expo: 0.62 }; } },
    { id: 'a11b', en: [11, 3], cam: [{ p: [0.15, 2.4, 9.7], l: [-0.12, 2.05, 1.8], f: 34 }, { p: [0.1, 2.35, 8.9], l: [-0.1, 2.05, 1.8], f: 34 }], foto: 0.8, pose: ({ k }) => { pu.g.rotation.y = 0; pu.cara('sorpresa', [-0.25 * suave2(0.4, 0.7, k), 0.0]); pu.cab.rotation.z = -0.05 * ant(0.1, 0.6, k); n2.g.visible = false;
      // teléfono pegado a la oreja, delante del pelo; pantalla hacia la mejilla
      fono.visible = true; fono.position.set(0.66, 2.13, 2.36); fono.rotation.order = 'ZYX'; fono.rotation.set(0, -2.25, -0.3); fono.scale.setScalar(0.6);
      pu.brazos[1].ver(false); bt.ver(true); bt.poner(local(pu.torso, [0.86, 1.98, 2.42]), { curva: [0.25, 0.8, 1.1], giro: -1.57, codo: [0.3, -0.3, 0.15], dir: [-0.85, 0.5, 0] }); bt.mano.g.scale.setScalar(0.74); gordos(bt.mano, 1.4);
      // el 1 detrás del hombro, en penumbra: barba y traje; su mano baja y se apoya
      const a = suave2(0.02, 0.8, k); n1.g.position.set(-1.68, -0.45, 0.5); n1.g.rotation.y = 0.28; n1.cab.rotation.set(0.12, 0.1, -0.06); gordos(n1.brazos[1].mano, 1.2);
      n1.brazos[1].poner(local(n1.torso, [lerp(-0.62, -0.34, a), lerp(1.78, 1.56, a), lerp(1.95, 2.12, a)]), { curva: 0.45, giro: 1.3, codo: [0.1, -0.12, 0.2], dir: [1, -0.3, 0.25] }); n1.brazos[1].mano.g.scale.setScalar(0.95);
      return { ov: [], azul: 1, sub: 0.78, expo: 0.66, luzCara: { p: [-0.6, 3.0, 6], a: [0.05, 2.15, 2], i: 16, color: 0xc4d4ff }, borde: [{ p: [0.5, 2.15, 2.3], i: 0.7, color: 0x9fd8ff }, { p: [-2.6, 3.4, 1.2], i: 4 }] }; } },
    { id: 'a12', en: [12, 0], cam: [{ p: [-1.3, 0.55, 3.8], l: [-1.4, 0.3, -0.3], f: 38 }, { p: [-1.45, 2.95, 4.5], l: [-1.53, 2.86, -0.3], f: 38 }], foto: 0.97, pose: ({ t }) => { pu.g.visible = n2.g.visible = false; n1.sacarBarba(false); n1.g.rotation.y = 0.04; n1.ojos.forEach(o => o.abrir(0.95));
      const a = suave2(1.12, 1.45, t), fuera = suave2(1.35, 1.72, t); n1.correr(a, fuera); n1.cab.rotation.z = -0.07 * ant(1.12, 1.9, t);
      return { ov: [], azul: 1, sub: 0.82, subHasta: 1.5, expo: 0.72, luzCara: { p: [-1.2, 2.2, 4.2], a: [-1.53, lerp(0.3, 2.9, suave2(0.08, 1.12, t)), 0], i: 12, color: 0xbcccff }, borde: [{ p: [-3.0, 3.6, 0.6], i: 11 * suave(0.6, 1.3, t) }, { p: [-0.1, 3.3, 0.6], i: 11 * suave(0.6, 1.3, t) }], apert: 1.5 }; } },
    { id: 'a13a', en: [13, 0], cam: [{ p: [0, 2.4, 13.4], l: [0, 2.95, 0], f: 43 }, { p: [0, 2.45, 12.4], l: [0, 2.95, 0], f: 43 }], pose: ({ t, k }) => { pu.g.rotation.y = 0; pu.g.position.z = 1.4; const m = Math.sin(t * 1.3); pu.cara('curiosa', [0.5 * m, 0.1]); pu.cab.rotation.set(0, 0.35 * m, 0); for (const [n, s] of [[n1, 1], [n2, -1]]) { n.cab.rotation.set(0.1, s * 0.15, -s * 0.16 * suave2(0, 0.2, k)); } n2.sonreir(1);
      return { ov: [...nums(), { tipo: 'grande', txt: '¿1 O 2?' }], azul: 1, sub: 0.74, expo: 1.2, luzCara: { p: [0, 4, 9], a: [0, 3.2, 0], i: 40, color: 0xd0dcff } }; } },
    { id: 'a13b', en: [13, 14], cam: null, foto: 0.95, pose: ({ t, d }) => { general(0, 0, 0); return { ov: nums() }; } },
  ];
  // tiempos de corte
  const W = cortes(T, tomas);
  parpadear = parpadeo(T, tomas, ojosDe);
  // vuelta exacta al encuadre inicial (loop)
  const ult = tomas.at(-1); ult.cam = [{ p: [0, 2.2, 15.4], l: [0, 2.95, 0], f: 38 }, C0]; ult.final = true;

  return { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    const Tr = (l, w, fin) => W(l, w, fin) - q.t0;
    // la cámara nunca se detiene: ease suave con un resto de velocidad
    let e = q.final ? suave2(0, 1, clamp(t / (d - 1 / 30))) : q.id === 'a12' ? suave2(0.08, 1.12, t) + 0.035 * clamp((t - 1.12) / (d - 1.12)) : avance(k);
    const l = camara(cam, q.cam, e);
    base(q.final ? 0 : tg); sc.updateMatrixWorld(true);
    const o = q.pose({ t, k, d, T: Tr });
    if (!q.final) parpadear(tg, q.id === 'a6a' || q.id === 'a8b' ? 2 : -1);
    set.estado(q.final ? lerp(tg, 0, suave(d - 0.5, d - 0.05, t)) : tg, o);
    return { ...o, id: q.id, foco: cam.position.distanceTo(l), apert: o.apert ?? 2.5, expo: o.expo ?? 0.82, bloom: 0.12 };
  } };
}
