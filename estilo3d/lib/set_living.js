// living de Nochebuena reutilizable: estado de luz por parámetros (noche azul, árbol, destello)
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, uvMundo, azar, suave, lerp } from './base.js';
import { madera, papel, pintura, alfombra, tela, fieltro, metal, textura, brillo } from './materiales.js';
import { foco, punto, direccional, polvo } from './luces.js';
import * as P from './props.js';

export function living(sc) {
  sc.background = new THREE.Color(0x0a0810); sc.fog = new THREE.FogExp2(0x1a1018, 0.008);
  mesh(uvMundo(new THREE.BoxGeometry(34, 0.2, 34), 0.25), madera('#6a3c20', { tablas: 6 }), [0, -0.1, 0], sc);
  mesh(uvMundo(new THREE.BoxGeometry(34, 18, 0.2), 0.5), papel('#7a2f2c', '#e0b870', { rep: 1 }), [0, 9, -5.1], sc);
  const zoc = pintura('#2f5040'); mesh(caja(34, 1.5, 0.14, 0.03), zoc, [0, 0.75, -4.95], sc); mesh(caja(34, 0.18, 0.22, 0.05), madera('#5a3418'), [0, 1.55, -4.92], sc);
  mesh(new THREE.PlaneGeometry(9, 7), alfombra('#8a2026', '#dcb860'), [0, 0.015, 0], sc, { r: [-Math.PI / 2, 0, 0.03], cast: false });
  const arbol = P.arbol(sc, [3.35, 0, -3.5], 7.0); const arbol2 = P.arbol(sc, [3.35, 0, -3.52], 6.4); arbol2.g.rotation.y = 2.4;
  const ch = P.chimenea(sc, [-3.45, 0, -4.35]);
  // llamas
  const llama = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.85, 0.15), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
  const llamas = []; for (let i = 0; i < 9; i++) { const l = mesh(torno([[0.02, 0], [0.13, 0.12], [0.09, 0.32], [0.01, 0.62]], 12), llama, [-3.45 + (i - 4) * 0.14, 0.34, -4.25 + (i % 3) * 0.08], sc, { cast: false, recv: false }); l.userData.noZ = true; llamas.push(l); }
  // ventana con fuegos artificiales animados
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const cx = cv.getContext('2d');
  const cielo = new THREE.CanvasTexture(cv); cielo.colorSpace = THREE.SRGBColorSpace;
  const F = [[75, 90, '#ffb347'], [185, 130, '#ff5a6a'], [130, 60, '#7ad1ff'], [60, 180, '#8dff8a'], [190, 70, '#e28bff']], COL = F.map(f => new THREE.Color(f[2]));
  const fuegos = (t) => { const g = cx.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#0c1838'); g.addColorStop(1, '#2c4a80'); cx.fillStyle = g; cx.fillRect(0, 0, 256, 320);
    let col = COL[0], fuerza = 0;
    for (let i = 0; i < 4; i++) { const u = ((t + i * 0.47) % 1.9) / 1.9, n = Math.floor((t + i * 0.47) / 1.9) * 4 + i, [x, y, c] = F[(n % F.length + F.length) % F.length], R = azar(n + 77), r = 12 + 62 * (1 - (1 - u) ** 3), a = 1 - u;
      cx.strokeStyle = cx.fillStyle = c; cx.lineWidth = 2.5; for (let j = 0; j < 44; j++) { const an = j / 44 * 6.283 + R() * 0.1, q = r * (0.7 + R() * 0.3); cx.globalAlpha = a; cx.beginPath(); cx.moveTo(x + Math.cos(an) * q * 0.62, y + Math.sin(an) * q * 0.62 + u * u * 25); cx.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q + u * u * 25); cx.stroke(); }
      if (a * a > fuerza) { fuerza = a * a; col = COL[F.findIndex(f => f[2] === c)]; } }
    cx.globalAlpha = 1; const R = azar(4); cx.fillStyle = '#070b16'; cx.beginPath(); cx.moveTo(0, 320); for (let x = 0; x <= 256; x += 32) { cx.lineTo(x, 275 - R() * 30); cx.lineTo(x + 16, 248 - R() * 30); } cx.lineTo(256, 320); cx.fill(); cx.fillStyle = '#e8eef8'; cx.fillRect(0, 306, 256, 14);
    cielo.needsUpdate = true; return { col, fuerza }; };
  const marcoV = pintura('#d8d0bc', { rep: 0.8 });
  P.ventana(sc, [0, 4.35, -4.85], 2.7, 3.1, cielo, marcoV, 1.15);
  const cm = tela('#8a1a24', { rep: 1 }); P.cortina(sc, [-2.0, 1.75, -4.65], 0.75, 4.4, cm, 1); P.cortina(sc, [2.0, 1.75, -4.65], 0.75, 4.4, cm, -1); mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), metal(), [0, 6.2, -4.65], sc, { r: [0, 0, Math.PI / 2] });
  // reloj a las 12
  const esfTex = textura(512, 512, (c) => { c.fillStyle = '#f2e8d0'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#20140c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 62px serif'; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283; c.fillText(String(i), 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); } for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; c.fillRect(256 + Math.sin(a) * 236 - 2, 256 - Math.cos(a) * 236 - 2, 5, 5); } });
  const reloj = grupo([0, 7.15, -4.85], sc); mesh(new THREE.CircleGeometry(0.72, 48), new THREE.MeshStandardMaterial({ map: esfTex, roughness: 0.6, emissive: 0x302820, emissiveMap: esfTex }), [0, 0, 0.07], reloj);
  mesh(new THREE.TorusGeometry(0.76, 0.11, 16, 56), madera('#4a2812'), [0, 0, 0.06], reloj);
  const nm = new THREE.MeshStandardMaterial({ color: 0x120a06 }); mesh(caja(0.09, 0.38, 0.03, 0.01), nm, [0, 0.17, 0.11], reloj); const min = grupo([0, 0, 0.14], reloj); mesh(caja(0.05, 0.58, 0.03, 0.01), nm, [0, 0.27, 0], min); mesh(esfera(0.06, 12, 8), metal(), [0, 0, 0.16], reloj);
  // perchero con ganchos rotulados
  const per = grupo([-2.36, 6.0, -3.85], sc); per.scale.setScalar(0.93); mesh(caja(2.55, 0.3, 0.14, 0.05), madera('#8a5a30'), null, per);
  for (const [i, nom] of ['MAMÁ', 'PULGA', 'PAPÁ'].entries()) { const x = (i - 1) * 0.82;
    mesh(new THREE.PlaneGeometry(0.72, 0.26), new THREE.MeshStandardMaterial({ map: textura(256, 92, c => { c.fillStyle = '#f0e4c4'; c.fillRect(0, 0, 256, 92); c.fillStyle = '#2a1608'; c.font = 'bold 60px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nom, 128, 50); }), roughness: 0.8, emissive: 0x151008 }), [x, 0.3, 0.09], per);
    mesh(tubo([V(x, 0, 0.08), V(x, -0.08, 0.22), V(x, 0.02, 0.25)], 0.028, 10, 8), metal(), null, per);
    if (i < 2) { const t = fieltro(i ? '#d8708a' : '#3a6a8a'); mesh(torno([[0.02, 0], [0.34, 0.02], [0.24, 0.55], [0.17, 0.85], [0.03, 0.95]], 20), t, [x, i ? -1.0 : -1.05, 0.2], per, { s: [1, i ? 0.95 : 1, 0.45] }); for (const s of [-1, 1]) mesh(tubo([V(x + s * 0.12, -0.25, 0.22), V(x + s * 0.3, -0.55, 0.24), V(x + s * 0.33, -0.82, 0.24)], 0.075, 12, 10), t, null, per); } }
  // regalos, tren, sillón
  for (const [p, s, ry, a, b] of [[[2.5, 0, -1.9], [1.0, 0.85, 0.9], 0.3, '#1f6a4a', 0xe0b830], [[3.5, 0, -1.6], [0.75, 0.55, 0.7], -0.4, '#b0202c', 0xf0e8d8], [[2.6, 0.85, -1.9], [0.6, 0.45, 0.55], -0.2, '#2a50a0', 0xe0b830], [[4.3, 0, -2.6], [0.9, 1.1, 0.8], 0.2, '#8a3a90', 0xf0d890], [[-3.9, 0, -0.8], [0.8, 0.6, 0.7], 0.5, '#c08020', 0x2a7a4a], [[1.9, 0, -3.3], [0.8, 0.7, 0.7], 0.1, '#b83030', 0xf0e8d0]]) P.regalo(sc, p, s, ry, a, b);
  const tren = P.tren(sc, [-3.3, 0, 1.6], 0.5);
  P.marco(sc, [2.55, 6.9, -4.9], 0.8, 1.0, 21, 0.05);
  const nieve = polvo(sc, 130, [-1.35, 2.8, -4.88], [1.35, 5.9, -4.83], 0xffffff, 0.05, 9);
  const pol = polvo(sc, 220, [-4, 0.5, -4], [4, 7, 4], 0xffd8a0);
  // luces
  const amb = new THREE.HemisphereLight(0x8a90c8, 0x4a2814, 1); sc.add(amb);
  const key = foco(sc, 0xffd6b0, 1, [-4, 8.5, 9], [0, 2, -0.5], { ang: 0.8, pen: 1, dist: 40, decay: 1.1, sombra: 1024 });
  const fuego = foco(sc, 0xff7a28, 1, [-3.45, 1.0, -3.7], [0.5, 2.2, 0.5], { ang: 1.3, pen: 1, dist: 18, sombra: 512 });
  const fp = punto(sc, 0xff6018, 1, [-3.45, 1.0, -3.55], 8);
  const lt = [[0xff5030, [2.3, 2.6, -2.3]], [0xffb040, [3.2, 4.6, -2.2]], [0x40e080, [4.0, 3.0, -2.2]]].map(([c, p]) => punto(sc, c, 1, p, 9));
  const vent = punto(sc, 0xffb347, 1, [0, 4.4, -3.9], 12);
  const contra = direccional(sc, 0x7aa0ff, 1, [4, 7, -3.5], [0, 2.5, 0]);
  const frente = direccional(sc, 0xffc8a0, 1, [1.5, 3, 10], [0, 2, 0]);
  const cara = foco(sc, 0xffd0a8, 0, [0, 5, 6], [0, 3, 0], { ang: 0.3, pen: 1, dist: 20, decay: 1.2 });
  const bordes = [0, 1].map(() => punto(sc, 0x8ab4ff, 0, [0, -5, 0], 7));
  const flash = direccional(sc, 0xdfe8ff, 0, [-1, 5, 6], [1.5, 2.5, -2.5]);
  const calido = new THREE.Color(0x9a90b8), frio = new THREE.Color(0x3a58c0);
  // estado(t, {azul 0..1, frontal 0..1, destello 0..1, luzCara:{p,a,i}})
  const estado = (t, { azul = 0, frontal = 1, destello = 0, luzCara = null, borde = null, fiesta = 1, estable = false } = {}) => {
    const c = 1 - azul, f = estable ? 1 + 0.03 * Math.sin(t * 5.3) : 1 + 0.12 * Math.sin(t * 9) * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 23);
    const { col, fuerza } = fuegos(t); vent.color.copy(col); vent.intensity = (5 + 30 * fuerza * (1 + azul * 0.3)) * fiesta;
    if (estable) { vent.color.set(0x3a6ae0); vent.intensity = 40 * fiesta; }   // azul frío parejo, sin fuegos sobre el cuarto
    amb.color.copy(calido).lerp(frio, azul); amb.intensity = lerp(0.7, 0.45, azul) * (0.3 + 0.7 * frontal);
    key.intensity = 70 * c * frontal; frente.intensity = lerp(0.85, 0.12, azul) * frontal; contra.intensity = lerp(1.0, 1.5, azul);
    fuego.intensity = lerp(38, 18, azul) * f; fp.intensity = lerp(16, 9, azul) * f; ch.brasas.forEach(([m, v, fz]) => m.emissiveIntensity = v * (0.7 + 0.3 * Math.sin(t * 5 + fz)) * lerp(1, 0.55, azul));
    llamas.forEach((l, i) => { l.scale.set(1, (0.7 + 0.45 * Math.sin(t * 11 + i * 2.1) * Math.sin(t * 7 + i)) * lerp(1, 0.25, azul) + 0.1, 1); });
    arbol.luces.forEach((l, i) => l.m.emissiveIntensity = 5.5 * (0.55 + 0.45 * Math.sin(t * 4.5 + l.f)) * c * lerp(1, fiesta, 0.5));
    arbol2.luces.forEach((l, i) => l.m.emissiveIntensity = 5 * (0.55 + 0.45 * Math.sin(t * 5.5 + l.f)) * c * lerp(1, fiesta, 0.5));
    lt.forEach((l, i) => l.intensity = 9 * (0.7 + 0.3 * Math.sin(t * 4 + i * 2)) * c * fiesta);
    flash.intensity = 5 * destello;
    if (luzCara) { cara.position.set(...luzCara.p); cara.target.position.set(...luzCara.a); cara.intensity = luzCara.i; cara.color.set(luzCara.color ?? 0xffd0a8); } else cara.intensity = 0;
    bordes.forEach((l, i) => { const b = borde && borde[i]; l.intensity = b ? b.i : 0; if (b) { l.position.set(...b.p); l.color.set(b.color ?? 0x8ab4ff); } });
    min.rotation.z = -0.02 * Math.floor(t % 2);
    nieve(t + 30, 0.25); pol(t);
  };
  return { estado, tren, arbol, arbol2, perchero: per };
}
