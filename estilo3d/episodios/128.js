// 128 MAMÁ PEINA A OTRA (ELEGÍ, parte 2). Base en 128_base.js; tomas a0-a9b acá, a10a-a18 en 128_b.js.
import { THREE, V, mesh, grupo, caja, esfera, tubo, clamp, lerp, suave } from '../lib/base.js';
import { madera } from '../lib/materiales.js';
import { peine } from '../lib/props_miel.js';
import { ant } from '../lib/episodio.js';
import { caraEn, hablar } from '../lib/caras.js';
import { pista, caminar, trotar, vivo } from '../lib/movimiento.js';
import { cortes, parpadeo } from '../lib/episodio.js';
import crearBase from './128_base.js';

export default async function (T) {
  const B = crearBase(T), { cam, sc, sm, coc, monte, pu, mama, coB, pom } = B;
  let b = { tomas: [], mitades: {} };
  try { b = (await import('./128_b.js')).default(T, B); } catch (e) { console.warn('128_b no cargó:', e.message); }
  const { W, sube, golpe, campana, poner, brazo, C, luz, rim, ojosOtra, sonreir, otra, mp, frasco, cu, vaso, mano } = B;
  const otraP = B.otraP, gC = coc.grupos.cocina, PI = Math.PI;
  const std = o => new THREE.MeshStandardMaterial(o);
  const hacia = (ry, x, y, z) => V(x * Math.cos(ry) + z * Math.sin(ry), y, -x * Math.sin(ry) + z * Math.cos(ry));

  // ---------- utilería propia ----------
  const pe = peine(); pe.g.scale.setScalar(1.45); B.actores.add(B.extra(pe.g));
  const lengua = pj => { const m = mesh(esfera(1, 20, 14), std({ color: 0xe0626e, roughness: 0.3, emissive: 0x3a0c10 }), null, pj.c, { cast: false }); return B.extra(m); };
  const lenPu = lengua(pu), lenO = lengua(otraP);
  const sacar = (m, k, y = -0.62) => { m.visible = k > 0.03; m.position.set(0, y - 0.06 * k, 0.86 + 0.12 * k); m.scale.set(0.11, 0.05, 0.05 + 0.13 * k); m.rotation.x = 0.35 * k; };
  const bigote = B.extra(mesh(tubo([V(-0.2, -0.5, 0.9), V(-0.09, -0.45, 0.97), V(0, -0.47, 0.99), V(0.09, -0.45, 0.97), V(0.2, -0.5, 0.9)], t => 0.012 + 0.026 * Math.sin(t * PI), 24, 8), std({ color: 0xfaf6ea, emissive: 0x55504a, roughness: 0.4 }), null, otraP.c, { cast: false }));
  const rama = B.extra(grupo(null, sm));
  mesh(tubo([V(-1.5, 0.12, 0), V(-0.4, 0.3, 0.1), V(0.5, 0.22, -0.05), V(1.6, 0.34, 0.05)], t => 0.15 - 0.05 * t, 30, 10), madera('#6a5038', { rug: 0.95 }), null, rama);
  for (const [x, h] of [[-0.7, 0.55], [0.3, 0.4], [1.0, 0.6]]) mesh(tubo([V(x, 0.25, 0), V(x + 0.15, h, 0.05), V(x + 0.35, h + 0.12, 0.02)], 0.035, 8, 6), madera('#6a5038', { rug: 0.95 }), null, rama);
  const picaG = B.extra(grupo([3.5, 2.52, -3.33], gC)), fierro = std({ color: 0x34373e, metalness: 0.8, roughness: 0.32, emissive: 0x07080b }), remache = std({ color: 0x8a8e96, metalness: 0.8, roughness: 0.35 });
  mesh(caja(0.3, 0.52, 0.07, 0.04), fierro, null, picaG); for (const y of [-0.19, 0.19]) mesh(esfera(0.036, 10, 8), remache, [0, y, 0.05], picaG);
  const pica = grupo([0, 0, 0.13], picaG);
  mesh(tubo([V(-0.52, 0, 0), V(-0.25, 0.015, 0.02), V(0, 0, 0)], 0.062, 16, 12), fierro, null, pica); mesh(esfera(0.098, 16, 12), fierro, [-0.54, 0, 0], pica); mesh(esfera(0.085, 16, 12), fierro, null, pica); mesh(tubo([V(0, 0, 0), V(0, 0, -0.12)], 0.05, 2, 10), fierro, null, pica);

  // manija de bronce de la puerta de afuera (la argolla de la puerta es muy chica para dos manos)
  const manija = B.extra(grupo([-1.86, 1.47, -3.21], coc.grupos.afuera));
  const bronce = std({ color: 0xe0a93e, metalness: 0.7, roughness: 0.3, emissive: 0x3a2604 }), negro = std({ color: 0x25272c, metalness: 0.7, roughness: 0.45 });
  mesh(tubo([V(0, -0.4, 0), V(0, 0, 0.02), V(0, 0.4, 0)], 0.062, 16, 12), bronce, null, manija);
  for (const y of [-0.38, 0.38]) { mesh(esfera(0.085, 14, 10), bronce, [0, y, 0], manija); mesh(tubo([V(0, y, 0), V(0, y, -0.19)], 0.05, 2, 10), bronce, null, manija); mesh(caja(0.24, 0.17, 0.05, 0.02), negro, [0, y, -0.18], manija); }
  // cuchara de metal con brillo propio (afuera se veía negra)
  cu.g.traverse(o => { if (o.isMesh && o.material.metalness > 0.5) o.material.emissive.set(0x4a4e58); });

  // anillo del puñetazo contra el vidrio
  const anillos = [0, 1].map(() => { const q = mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, depthWrite: false, fog: false }), null, gC, { cast: false, recv: false }); q.material.userData.sinRealce = true; q.userData.noZ = true; q.renderOrder = 6; return B.extra(q); });
  // miel ámbar solo en a2a (afuera se veía lavada); en las demás tomas queda la de siempre
  const mieles = []; frasco.g.traverse(o => { const m = o.material; if (m?.emissive?.getHex() === 0x9c4200) mieles.push({ m, c: m.color.getHex(), r: m.roughness, e: m.envMapIntensity, cc: m.clearcoat }); });
  const ambar = on => mieles.forEach(({ m, c, r, e, cc }) => { m.color.setHex(on ? 0xb86000 : c); m.emissive.setHex(on ? 0xff8a00 : 0x9c4200); m.roughness = on ? 0.3 : r; m.envMapIntensity = on ? 0.15 : e; m.clearcoat = on ? 0.25 : cc; });

  // ---------- Pulga del otro lado del vidrio ----------
  const VZ = -3.56;
  const ventana = (x = 1.15, y = 0, z = -4.16, ry = 0) => poner(pu, x, y, z, ry);
  // mano de Pulga abierta contra el vidrio; sale 0 = apoyada, 1 = atrás
  const palma = (i, x, y, sale = 0, o = {}) => { pu.brazos[i].mano.g.scale.setScalar(1.05); brazo(pu, i, [x, y, VZ - 0.22 * sale], { curva: 0.2, dir: [(i ? 1 : -1) * 0.12, 1, 0.06], codo: [(i ? 1 : -1) * 0.22, -0.16, -0.05], giro: (i ? 1 : -1) * 0.0, ...o }); };
  // golpe contra el vidrio: se retira antes de t0 y pega en t0
  const pega = (t0, tg) => suave(t0 - 0.32, t0 - 0.14, tg) * (1 - suave(t0 - 0.1, t0, tg));
  const AZUL = () => rim([2.3, 2.9, -3.75], 9, 0x5aa8ff), NARANJA = (x = -1.4, z = -1.0) => rim([x, 2.8, z], 9, 0xff9a40);

  // ---------- la Otra sentada y mamá que la peina ----------
  const sentada = (x, z, ry = 0, y = -0.45) => { poner(otraP, x, y, z, ry); brazo(otraP, 0, V(x, y + 0.95, z).add(hacia(ry, -0.2, 0, 0.45)), { curva: 0.5 }); brazo(otraP, 1, V(x, y + 0.95, z).add(hacia(ry, 0.2, 0, 0.45)), { curva: 0.5 }); return V(x, y + 2.2, z); };
  const peinando = (H, tg, t0) => {
    poner(mama, H.x - 0.72, -0.72, H.z - 0.7, 0.7); mama.cab.rotation.set(0.18, 0.1, 0.08); mama.torso.rotation.x = 0.22;
    const f = (((tg - t0) / 1.5) % 1 + 1) % 1, k = suave(0, 0.65, f) * (1 - suave(0.68, 1, f)), a = lerp(-0.1, 1.0, k);
    const n = V(-Math.sin(a), Math.cos(a), 0), x = V(Math.cos(a), Math.sin(a), 0.45).normalize(), pos = H.clone().addScaledVector(n, 0.7 + 0.1 * campana(0.68, 1, f)); pos.z += 0.68;
    pe.g.visible = true; pe.g.position.copy(pos); pe.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, x.clone().cross(n).normalize()));
    brazo(mama, 0, pos.clone().addScaledVector(x, -0.36).add(V(0, 0.03, 0)), { curva: 1.1, codo: [-0.3, -0.2, 0], dir: [0.3, 0, -1] });
    brazo(mama, 1, H.clone().add(V(-0.55, -0.45, -0.3)), { curva: 0.7, codo: [0.3, -0.2, 0] });
  };

  B.marca(1.72, 1.78, W(0, 8)).material.opacity = 0.28; for (const q of [B.marca(0.52, 1.62, W(5, 1)), B.marca(0.66, 1.45, W(5, 3))]) q.material.opacity = 0.09;

  const tomasA = [
    { id: 'a0', en: [0, 0], foto: 0.8, pose: ({ tg, k }) => {
        const H = sentada(-0.02, -1.55, 0.2, -0.62); peinando(H, tg, W(0, 2) - 0.1);
        const s = sube(W(0, 4) - 0.1, tg, 0.45); if (s > 0.02) sonreir(s);
        ventana(1.27, 0.12); pu.g.scale.setScalar(1.14); palma(0, 0.74, 2.02); palma(1, 1.9, 1.97); pu.cara('asustada', [-0.3, -0.2]); B.azul(0.62);
        B.verSombra(-0.45, 1.7, 0.76);
        C([0.25, 2.35, 3.4], [0.2, 2.2, 2.75], [0.22, 2.0, -2.0], [0.2, 1.98, -2.0], k, 47);
        return { lugar: 'cocina', ov: [{ tipo: 'gancho' }], apert: 0.8, expo: 1.12, foco: 5.2, luzCara: luz([0.2, 3.2, 1.5], H.toArray(), 4, 0xffb060), borde: [AZUL(), NARANJA()] }; } },
    { id: 'a0b', en: [0, 5], foto: 0.7, pose: ({ t, tg, k }) => {
        const gol = W(0, 8), mir = W(0, 9); ventana(1.15);
        palma(0, 0.55, 1.5); palma(1, 1.75, 1.55, pega(gol, tg));
        const m = sube(mir - 0.1, tg, 0.3); caraEn(pu, t, [[0, 'miedo']], { mira: [lerp(0, -0.75, m), -0.25 * m] }); pu.cab.rotation.y = -0.22 * m; pu.cab.rotation.x = 0.05 * golpe(gol, tg);
        sentada(-0.25, -1.55, 0.1); otraP.g.visible = k < 0.45;
        B.vaho(0, [1.15, 1.72, 0], 0.35 + 0.45 * campana(gol, gol + 1.3, tg));
        C([0.62, 2.35, 1.0], [1.08, 2.2, -0.7], [0.9, 2.0, -4], [1.16, 1.98, -4], k * 1.15, 43);
        return { lugar: 'cocina', apert: 2.0, foco: cam.position.distanceTo(V(1.15, 2.1, -3.6)), luzCara: luz([0.2, 3, -2.2], [1.15, 2.1, -4], 5, 0x80b8ff), borde: [AZUL(), rim([0.1, 2.6, -3.75], 6, 0x6ab0ff)] }; } },
    { id: 'a1a', en: [1, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const pom_ = W(1, 5); const H = sentada(-0.1, -1.55, 0.1); peinando(H, tg, W(1, 0));
        const e = sube(pom_ - 0.08, tg, 0.3); ojosOtra(0.3 + 1.1 * e); otraP.cab.rotation.set(0.14 * e, -0.02 * e - 0.1 * (1 - e) - 0.0, 0);
        caraEn(otraP, t, [[0, 'neutra']], { mira: [lerp(0.55, 0, e), 0.05] }); if (e > 0.02) sonreir(e * 0.85);
        C([0.35, 2.15, 2.9], [-0.03, 1.8, 1.9], [-0.1, 1.8, -1.55], [-0.1, 1.74, -1.55], k, 36);
        B.verSombra(-0.75, 1.3, 0.76);
        return { lugar: 'cocina', apert: 2.0, expo: 1.1 - 0.12 * e, foco: cam.position.distanceTo(H) - 0.5, luzCara: luz([1.2, 2.6, 0.8], H.toArray(), 3, 0xffb060), borde: [NARANJA(-1.5, -2.4), NARANJA(1.2, -2.3)] }; } },
    { id: 'a1b', en: [1, 6], foto: 0.45, pose: ({ t, tg, k }) => {
        const duende = W(1, 7), copia = W(1, 9), quer = W(1, 13);
        const baja = suave(duende - 0.14, duende + 0.14, tg), vuelve = suave(quer - 0.12, quer + 0.3, tg);
        const kO = baja * (1 - vuelve), sube_ = suave(duende, duende + 0.35, tg) * (1 - suave(quer - 0.38, quer - 0.02, tg));
        sentada(-0.1, -1.6, 0, lerp(-0.45, 0, kO)); otraP.g.scale.set(1 + 0.6 * kO, 1 - 0.9 * kO, 1 + 0.6 * kO); otraP.g.visible = kO < 0.93;
        if (vuelve > 0.4) { sonreir(sube(quer + 0.1, tg, 0.3)); }
        pom.g.visible = sube_ > 0.03; pom.g.position.set(-0.1, 0, -1.75); pom.respirar(tg); pom.comprimir(1 - sube_); pom.ojos(1.3); pom.sonreir(0.4 + 0.6 * sube(copia - 0.1, tg)); pom.mirar(0.3 * golpe(copia, tg), 0.05); pom.borde(2.2);
        B.verSombra(-0.95, 1.3, 0.78);
        C([0.6, 2.3, 3.4], [0.0, 2.05, 2.8], [-0.15, 1.45, -1.7], [-0.12, 1.55, -1.7], k, 48);
        return { lugar: 'cocina', apert: 1.0, expo: 1.15, foco: cam.position.distanceTo(V(-0.1, 1.4, -1.2)), luzCara: luz([1.0, 3.0, 0.8], [-0.1, 1.4, -1.6], 6, 0xffb060), borde: [NARANJA(-1.8, -2.5), rim([1.5, 2.4, -2.4], 10, 0x8ab4ff)] }; } },
    { id: 'a2a', en: [2, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const miel = W(2, 4), noche = W(2, 6), J = V(-2.3, 0.05, -2.75);
        frasco.g.visible = true; frasco.g.scale.setScalar(1.15); frasco.g.position.copy(J); ambar(true); frasco.brillo(2.3 + 1.0 * golpe(noche, tg));
        const e = suave(W(2, 1) + 0.1, noche, tg); mano.g.visible = tg > W(2, 1);
        const centro = J.clone().add(V(0.04, 0.7, 0)), desde = V(-0.55, 1.75, -2.4); mano.g.scale.setScalar(0.55);
        mano.poner(desde, desde.clone().lerp(centro, lerp(0.35, 1, e)), { eje: [0, 1, 0], arriba: [0.3, 0.8, 0.5], radio: 0.26, escalona: true }); mano.cerrar(suave(noche - 0.15, noche + 0.45, tg)); mano.borde(3.5);
        frasco.g.rotation.z = -0.1 * golpe(noche + 0.1, tg);
        C([-2.0, 2.1, 0.9], [-2.3, 1.5, 0.0], [-2.05, 0.55, -2.75], [-2.15, 0.5, -2.75], k, 36);
        return { lugar: 'afuera', farol: 0.3, apert: 1.6, expo: 1.0, foco: cam.position.distanceTo(J.clone().add(V(0, 0.35, 0))), luzCara: luz([-3.4, 1.6, -1.2], J.toArray(), 2.5, 0xffa838), borde: [rim([-3.2, 1.2, -2.6], 9, 0xffa040), rim([-0.6, 1.6, -2.4], 8, 0x6ab0ff)] }; } },
    { id: 'a2b', en: [2, 7], foto: 0.85, pose: ({ t, tg, k }) => {
        const lame = W(2, 9), comio = W(2, 12), y = -0.25, z = -2.8;
        ojosOtra(0); poner(otraP, -2.3, y, z, 0.05);
        const l = sube(lame - 0.12, tg, 0.3) * (1 - sube(comio - 0.25, tg, 0.25)), da = ant(comio - 0.15, comio + 0.3, tg);
        caraEn(otraP, t, [[0, 'sonrisa'], [lame - W(2, 7), 'risa'], [comio - W(2, 7) - 0.1, 'sorpresa']], { mira: [-0.25 * da, -0.2] });
        sacar(lenO, l, -0.56); otraP.cab.rotation.set(0.06 * l, 0.12 * l - 0.14 * da, 0.08 * l);
        const boca = V(-2.2, y + 1.82 + 0.04 * Math.sin(tg * 9) * l, z + 0.68);
        const reposoC = V(-2.0, y + 1.6, z + 0.7), punta = reposoC.clone().lerp(boca, sube(lame - 0.25, tg, 0.3) * (1 - sube(comio - 0.2, tg, 0.3)));
        const dir = V(-0.55, 0.45, -0.12).normalize(), base_ = punta.clone().addScaledVector(dir, -0.42);
        cu.g.visible = true; cu.g.position.copy(base_); cu.g.scale.setScalar(1.25); cu.g.quaternion.setFromUnitVectors(V(0, 0, 1), dir); cu.miel(0.9 * (1 - sube(lame + 0.25, tg, 0.3)));
        const dm = V(-0.45, 0.8, 0.2).normalize();
        brazo(otraP, 1, base_.clone().addScaledVector(dm, -0.2).add(V(0.03, 0, -0.04)), { curva: 1.55, codo: [0.34, -0.2, 0.05], dir: dm.toArray() });
        const jp = V(-2.7, y + 1.08 + 0.4 * da, z + 0.66);
        frasco.g.visible = true; frasco.g.scale.setScalar(0.92); frasco.nivel(0); frasco.g.rotation.set(0.25 * da, 0, -2.6 * da); frasco.g.position.copy(jp).add(V(0, 0.31, 0)).sub(V(0, 0.31, 0).applyEuler(frasco.g.rotation));
        brazo(otraP, 0, jp.clone().add(V(-0.24, 0.16, -0.02)), { curva: 0.9, codo: [-0.36, -0.2, 0.05], dir: [1, 0.05, 0.35] });
        C([-1.75, 2.15, 2.1], [-2.2, 1.95, 1.3], [-2.35, 1.5, -2.8], [-2.33, 1.55, -2.8], k, 40);
        return { lugar: 'afuera', farol: 0.5, apert: 1.4, expo: 1.15, foco: cam.position.distanceTo(boca), luzCara: luz([-1.2, 2.8, -0.6], [-2.3, 1.6, -2.8], 7, 0xffc078), borde: [rim([-3.5, 2.4, -2.6], 10, 0xffa040), rim([-1.0, 2.4, -3.0], 9, 0xffc080)] }; } },
    { id: 'a3a', en: [3, 0], foto: 0.62, pose: ({ t, tg, k }) => {
        const t0 = B.t0, salta = W(3, 2), pasa = W(3, 6), V_ = 2.5, z0 = -8;
        const zPu = z0 + V_ * (tg - t0), zR = z0 + V_ * (salta + 0.1 - t0);
        poner(pu, 0, 0, z0); caminar(pu, tg, { desde: [0.3, 0, z0 - V_ * 0.5], hasta: [0.3, 0, z0 + V_ * 3.6], t0: t0 - 0.5, t1: t0 + 3.6, zancada: 1.0, brio: 0.75 });
        pu.g.position.y += 0.75 * campana(salta - 0.3, salta + 0.5, tg);
        caraEn(pu, t, [[0, 'miedo'], [salta - t0, 'esfuerzo'], [pasa - t0 + 0.2, 'preocupada']], { mira: [-0.35 * sube(pasa - 0.2, tg), -0.1] });
        const av = sube(pasa - 0.55, tg, 1.3), zCo = zPu - 1.0 + 2.2 * av;
        coB.g.visible = true; trotar(coB, tg, { desde: [-0.75, 0, z0 - 1.0 - V_], hasta: [-0.75, 0, z0 - 1.0 + V_ * 4], t0: t0 - 1, t1: t0 + 4 }); coB.g.position.set(-0.75, coB.g.position.y + 0.55 * campana(salta - 0.05, salta + 0.75, tg), zCo); coB.g.rotation.y = 0; coB.boca(0.45); coB.respirar(tg); coB.g.scale.setScalar(0.8);
        rama.visible = true; rama.position.set(0, 0, zR + 0.3);
        C([1.0, 1.7, zPu + 6.3], [-0.35, 2.05, zPu + 5.7], [-0.05, 1.45, zPu], [-0.15, 1.45, zPu], k, 42);
        return { lugar: 'monte', ov: [{ tipo: 'carta', l1: '7 a 1', l2: 'GANÓ LA B' }], expo: 1.25, apert: 0.9, foco: cam.position.distanceTo(V(0, 1.6, zPu)), luciernagas: 0.6, luzCara: luz([1.5, 4, zPu + 4], [0, 1.4, zPu], 10, 0xcfe4ff), borde: [rim([-2.2, 3.0, zPu - 1.5], 15), rim([2.4, 2.8, zPu - 1], 12, 0xffc890)] }; } },
    { id: 'a3b', en: [3, 8], foto: 0.88, pose: ({ t, tg, k }) => {
        const apr = W(3, 10), para = W(3, 11), su = W(3, 13), lugar = W(3, 14);
        const llega = suave(B.t0 - 0.25, apr + 0.08, tg), comp = suave(apr + 0.1, apr + 0.46, tg), nace = suave(apr + 0.38, para + 0.14, tg);
        const P = V(-2.25, 0, -2.3), de = V(-0.3, 0, -1.6), q = de.clone().lerp(P, llega);
        pom.g.visible = comp < 0.96; pom.g.position.copy(q); pom.g.rotation.y = -1.92; pom.caminar(de.distanceTo(P) / 0.62 * llega); pom.respirar(tg); pom.comprimir(comp); pom.ojos(1.3); pom.g.scale.setScalar(0.95); pom.borde(1.4);
        // se levanta de costado, mirando la puerta; gira SOLO la cabeza a cámara, sostiene y recién entra
        const gira = suave(para + 0.1, su - 0.08, tg), vuelve = suave(lugar + 0.05, lugar + 0.3, tg), entra = suave(lugar + 0.1, B.t0 + 2.12, tg);
        if (nace > 0.04) { poner(otraP, P.x, 0, P.z - 1.25 * entra, lerp(1.9, PI, vuelve)); otraP.g.scale.set(1 + 0.6 * (1 - nace), 0.1 + 0.9 * nace, 1 + 0.6 * (1 - nace)); otraP.cab.rotation.set(0.05 * gira * (1 - vuelve), -1.62 * gira * (1 - vuelve), 0.1 * gira * (1 - vuelve)); sonreir(0.35 + 0.65 * gira); ojosOtra(0.9 + 0.9 * gira); }
        C([0.1, 2.3, 2.9], [-1.45, 2.05, 0.95], [-2.0, 1.4, -3], [-2.22, 1.65, -2.6], k, 42);
        return { lugar: 'afuera', farol: 0.9, puerta: 0.75 * ant(lugar - 0.15, lugar + 0.35, tg), apert: 1.0, expo: 1.1, foco: cam.position.distanceTo(P) - 0.2, luzCara: luz([-0.5, 3, 0.5], [P.x, 1.6, P.z], 4 * nace, 0xffc080), borde: [rim([-3.6, 2.6, -2.6], 9, 0x6ab0ff), rim([-1.0, 2.6, -3.0], 6 + 6 * sube(su, tg), 0xffa040)] }; } },
    { id: 'a4a', en: [4, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const puer = W(4, 4), lle = puer - 0.32, P = [-1.04, 0, -3.02];
        poner(pu, ...P, -PI / 2); manija.visible = true;
        if (tg < lle) caminar(pu, tg, { desde: [0.75, 0, -2.55], hasta: P, t0: B.t0 - 0.4, t1: lle, zancada: 0.85, brio: 0.7 });
        else {
          const g = sube(lle, tg, 0.16), tira = ant(puer + 0.0, puer + 0.26, tg) - 0.45 * campana(puer + 0.24, puer + 0.5, tg);
          pu.torso.rotation.x = 0.1 * g - 0.3 * tira;
          [[0, 1.3, -0.05], [1, 1.66, 0.04]].forEach(([i, y, dz]) => { pu.brazos[i].mano.g.scale.setScalar(1.15); brazo(pu, i, V(-0.95, 0.95 + 0.1 * i, -3.0 + 0.2 * dz).lerp(V(-1.7, y, -3.2 + dz), g), { curva: lerp(0.4, 1.6, g), codo: [(i ? 1 : -1) * 0.22, -0.26, 0], dir: [-1, 0, -0.02] }); });
        }
        const g = sube(lle, tg, 0.2);
        caraEn(pu, t, [[0, 'preocupada'], [puer - B.t0 - 0.1, 'miedo']], { mira: [0.3 * g, -0.05] }); pu.cab.rotation.y += 1.05 * sube(puer - 0.1, tg, 0.32);
        coB.g.visible = true; trotar(coB, tg, { desde: [1.6, 0, 0.3], hasta: [-0.45, 0, -2.0], t0: B.t0 - 0.1, t1: puer + 0.5 }); coB.respirar(tg); coB.boca(0.35); coB.g.scale.setScalar(0.75);
        C([-0.3, 2.35, 1.7], [-1.3, 2.1, 0.95], [-1.15, 1.4, -2.9], [-1.33, 1.45, -3.1], k, 46);
        return { lugar: 'afuera', farol: 0.9, apert: 0.9, expo: 1.2, foco: cam.position.distanceTo(V(-1.55, 1.65, -3.0)), luzCara: luz([1.5, 3.4, -0.5], [-1.6, 1.6, -2.7], 8, 0x9cc8ff), borde: [rim([-3.2, 2.8, -2.6], 14, 0x6ab0ff), rim([0.6, 2.4, -3.0], 9, 0x8ab4ff)] }; } },
    { id: 'a4b', en: [4, 5], foto: 0.6, pose: ({ t, tg, k }) => {
        const gira = W(4, 8), sola = W(4, 9), aden = W(4, 13);
        const v = ant(gira - 0.2, gira + 0.33, tg) + ant(sola + 0.22, sola + 0.75, tg);
        picaG.visible = true; pica.rotation.z = -0.6 * (campana(aden - 0.22, aden + 0.22, tg) + campana(aden + 0.26, aden + 0.72, tg));
        C([1.4, 2.7, 0.9], [2.45, 2.35, -0.3], [3.15, 2.1, -3.3], [3.1, 2.1, -3.3], k, 38);
        return { lugar: 'cocina', llave: v, apert: 1.4, expo: 1.2, foco: cam.position.distanceTo(V(3.05, 1.95, -2.9)), luzCara: luz([1.6, 3.0, -1.0], [3.05, 2.0, -3.3], 6, 0xffc080), borde: [rim([4.2, 2.6, -2.4], 6, 0xffa850), rim([2.0, 1.2, -2.6], 4, 0x6ab0ff)] }; } },
    { id: 'a5a', en: [5, 0], foto: 0.55, pose: ({ t, tg, k }) => {
        const g1 = W(5, 1), g2 = W(5, 3), ma_ = W(5, 4);
        ventana(1.15); palma(0, 0.68, 1.75);
        // anticipa (puño atrás, arriba y afuera), pega seco en la palabra y rebota
        const atras = g => suave(g - 0.42, g - 0.14, tg) * (1 - suave(g - 0.11, g, tg)), a = Math.max(atras(g1), atras(g2)), hit = golpe(g1, tg) + golpe(g2, tg);
        const im = g => suave(g - 0.06, g, tg) * (1 - suave(g + 0.08, g + 0.3, tg)), I = Math.max(im(g1), im(g2));
        pu.brazos[1].mano.g.scale.setScalar(1.3 + 0.22 * I); brazo(pu, 1, [1.48 + 0.14 * a - 0.08 * I, 1.95 + 0.72 * a, VZ + 0.04 * a], { curva: 1.65, codo: [0.34, -0.2, -0.05], dir: [-0.15, 0.9, 0.2 + 0.3 * I] });
        pu.torso.rotation.x = 0.14 * I - 0.1 * a; pu.torso.rotation.y = 0.14 * a;
        caraEn(pu, t, [[0, 'esfuerzo'], [ma_ - B.t0 + 0.15, 'miedo']], { mira: [-0.5, 0.05] }); pu.cab.rotation.x = 0.1 * hit;
        [g1, g2].forEach((g, j) => { const u = clamp((tg - g) / 0.36), q = anillos[j]; q.visible = false; q.position.set(1.4, 1.98 - 0.08 * j, -3.43); q.scale.setScalar(0.22 + 0.4 * suave(0, 1, u)); q.material.opacity = 0.9 * (1 - u); });
        for (const [j, g] of [[0, g1], [1, g2]]) B.vaho(j, [1.5, 1.98 - 0.08 * j, 0], suave(g - 0.02, g + 0.06, tg) * (1 - suave(g + 0.1, g + 0.55, tg)) * 0.95, 0.35 + 0.65 * suave(g, g + 0.4, tg));
        const alza = ant(ma_ - 0.12, ma_ + 0.35, tg);
        poner(mama, -0.2, -0.3, -1.25, PI + 0.15); mama.torso.rotation.x = lerp(0.22, 0.02, alza); mama.cab.rotation.set(lerp(0.5, -0.08, alza), -0.25 * alza, 0);
        brazo(mama, 0, [0.2, 1.35, -1.9], { curva: 0.9 }); brazo(mama, 1, [-0.5, 1.35, -1.9], { curva: 0.9 });
        C([0.55, 3.25, 1.9], [0.6, 2.95, 1.0], [0.6, 2.2, -3.6], [0.75, 2.3, -3.6], k, 40);
        return { lugar: 'cocina', apert: 1.0, expo: 1.1, foco: cam.position.distanceTo(V(1.15, 2.1, -3.6)), luzCara: luz([0.4, 3, -2.0], [1.15, 2.1, -4], 4, 0x80b8ff), borde: [AZUL(), NARANJA(-1.8, -0.4)] }; } },
    { id: 'a5b', en: [5, 6], foto: 0.4, pose: ({ t, tg, k }) => {
        const solo = W(5, 9), osc = W(5, 12);
        poner(mama, 0.3, -0.3, 0.05, PI); const b = 0.45 * suave(osc + 0.3, osc + 0.7, tg), e = sube(solo - 0.1, tg, 0.3);
        caraEn(mama, t, [[0, 'terror'], [solo - B.t0 - 0.1, 'terror'], [osc - B.t0 + 0.1, 'confundida']], { mira: [0, -0.7 * b] }); mama.ojos.forEach(o => o.abrir(1.02 - 0.12 * e));
        mama.cab.rotation.set(-0.05 + 0.3 * b, 0.12 * Math.sin((tg - B.t0) * 1.6) * (1 - b), 0); mama.torso.rotation.x = 0.12 * e;
        brazo(mama, 0, [0.7, 1.2, -0.55], { curva: 0.8 }); brazo(mama, 1, [-0.1, 1.2, -0.55], { curva: 0.8 });
        C([0.8, 3.05, -3.34], [0.45, 2.9, -2.8], [0.3, 2.62, 0.05], [0.3, 2.58, 0.05], k, 42);
        return { lugar: 'cocina', apert: 1.8, expo: 1.05, foco: cam.position.distanceTo(V(0.3, 2.8, -0.4)), luzCara: luz([-0.8, 3.6, -2.8], [0.3, 2.8, 0], 5, 0x9cc8ff), borde: [rim([1.7, 3.4, 0.2], 10, 0xff9a40), rim([-1.1, 3.0, 0.2], 8, 0xff9a40)] }; } },
    { id: 'a6a', en: [6, 0], foto: 0.85, pose: ({ t, tg, k }) => {
        const va = W(6, 3), otr = W(6, 8);
        const H = sentada(-1.3, -2.35, 0.15, -0.15); const p0 = V(-0.35, 2.2, -1.5), p1 = V(-1.0, 1.355, -1.55);
        const e = suave(B.t0 + 0.1, va, tg), v = p0.clone().lerp(p1, e); v.y += 0.12 * campana(B.t0, va, tg);
        vaso.g.visible = true; vaso.g.position.copy(v);
        poner(mama, -0.05, -0.25, -2.35, -0.85); mama.torso.rotation.x = 0.18; mama.cab.rotation.set(0.25, 0, 0);
        const suelta = sube(va + 0.25, tg, 0.4);
        brazo(mama, 0, v.clone().add(V(0.17 + 0.25 * suelta, 0.18 + 0.2 * suelta, 0.04)), { curva: 1.0 - 0.6 * suelta, codo: [-0.25, -0.2, 0], dir: [-1, -0.1, 0.1] });
        const a = ant(otr - 0.3, otr + 0.15, tg);
        brazo(otraP, 1, V(-1.05, 1.6, -1.9).lerp(p1.clone().add(V(-0.02, 0.22, -0.16)), a), { curva: lerp(0.5, 1.1, a), codo: [0.2, -0.1, 0.05], dir: [0.2, 0, 1] });
        brazo(otraP, 0, V(-1.55, 1.45, -1.9).lerp(p1.clone().add(V(-0.17, 0.2, 0)), a * 0.9), { curva: 0.9, codo: [-0.2, -0.1, 0.05], dir: [0.8, 0, 0.6] });
        caraEn(otraP, t, [[0, 'neutra']], { mira: [0.4 * (1 - a), -0.5 * sube(va - 0.2, tg)] }); if (a > 0.5) sonreir(sube(otr, tg, 0.4));
        B.verSombra(-2.0, 1.25, 0.82);
        C([0.55, 3.2, 3.0], [0.05, 2.95, 2.1], [-0.95, 1.85, -2.2], [-1.05, 1.8, -2.2], k, 42);
        return { lugar: 'cocina', apert: 1.0, expo: 0.9, farol: 0.75, foco: cam.position.distanceTo(V(-1.2, 1.7, -1.9)), luzCara: luz([0.5, 3.4, 0.6], [-1.2, 1.7, -2.2], 1.5, 0xffb870), borde: [NARANJA(-2.8, -2.4), rim([0.5, 2.6, -2.9], 5, 0x8ab4ff)] }; } },
    { id: 'a6b', en: [6, 9], foto: 0.8, pose: ({ t, tg, k }) => {
        const odia = W(6, 11), lec = W(6, 13);
        ventana(1.15); palma(0, 0.66, 1.62);
        const niega = sube(B.t0 + 0.05, tg, 0.2) * (1 - sube(odia + 0.2, tg)), asco = sube(odia - 0.1, tg, 0.25), s = ant(lec - 0.3, lec + 0.05, tg);
        caraEn(pu, t, [[0, 'preocupada'], [odia - B.t0 - 0.1, 'esfuerzo']], { mira: [-0.6 * s, -0.4 * s] });
        pu.cab.rotation.y = 0.32 * Math.sin((tg - B.t0) * 11) * niega - 0.14 * s; pu.cab.rotation.z = 0.12 * asco * (1 - s);
        sacar(lenPu, asco * (1 - 0.4 * sube(lec + 0.3, tg)), -0.58);
        pu.brazos[1].mano.g.scale.setScalar(1.35); brazo(pu, 1, V(1.75, 1.5, -3.75).lerp(V(1.6, 1.68 + 0.03 * Math.sin(tg * 14) * sube(lec, tg), VZ - 0.02), clamp(s)), { curva: 1.35, indice: 0.03, codo: [0.3, -0.2, -0.05], dir: [-0.55, -0.15, 0.8] });
        C([0.5, 2.3, -0.9], [1.05, 2.1, -1.5], [1.1, 2.0, -3.9], [1.18, 1.98, -3.9], k, 40);
        return { lugar: 'cocina', apert: 2.0, foco: cam.position.distanceTo(V(1.15, 2.1, -3.6)), luzCara: luz([0.3, 3, -2.2], [1.15, 2.1, -4], 5, 0x80b8ff), borde: [AZUL(), rim([0.1, 2.4, -3.75], 6, 0x6ab0ff)] }; } },
    { id: 'a7a', en: [7, 0], foto: 0.6, pose: ({ t, tg, k }) => {
        const toma_ = W(7, 5), trago = W(7, 8);
        sentada(-1.25, -2.3, 0.1, -0.12); for (const b of otraP.brazos) b.mano.g.scale.setScalar(0.85);
        const kb = pista(tg, [[B.t0, 0.04], [toma_ - 0.2, 0.08], [toma_ + 0.15, 0.32], [trago, 0.62], [trago + 0.3, 0.8], [trago + 0.65, 1]]);
        caraEn(otraP, t, [[0, 'neutra']], { mira: [0, -0.2 - 0.3 * campana(W(7, 1) - 0.1, toma_ - 0.1, tg)] }); sacar(lenO, campana(W(7, 1), toma_ - 0.2, tg), -0.55); otra.beber(kb); vaso.g.visible = false;
        bigote.visible = tg > trago + 0.4; if (kb > 0.9) sonreir(0.6 * sube(trago + 0.7, tg));
        brazo(otraP, 0, [-1.55, 1.45, -1.9], { curva: 0.6 });
        B.verSombra(-1.9, 1.3, 0.82);
        C([0.9, 2.0, 1.2], [0.25, 1.9, 0.5], [-1.25, 1.95, -2.1], [-1.2, 2.0, -2.1], k, 40);
        return { lugar: 'cocina', apert: 1.6, expo: 0.9, farol: 0.8, foco: cam.position.distanceTo(V(-1.2, 1.75, -1.75)), luzCara: luz([0.4, 2.6, 0.2], [-1.2, 1.8, -2.2], 2.2, 0xffb870), borde: [NARANJA(-2.7, -2.4), NARANJA(0.2, -2.6)] }; } },
    { id: 'a7b', en: [7, 10], foto: 0.8, pose: ({ t, tg, k }) => {
        const pide = W(7, 10), quiero = W(7, 11), miel = W(7, 13);
        sentada(-1.3, -2.3, 0.1, -0.15); const g = suave(pide - 0.1, quiero + 0.5, tg), m = sube(miel - 0.1, tg, 0.3);
        otraP.cab.rotation.set(0.04, 0.6 * g, -0.07 * g); ojosOtra(1 + 0.8 * m);
        if (tg < quiero - 0.1) sonreir(0.3 + 0.6 * g); else if (tg < W(7, 14, true) + 0.1) { caraEn(otraP, t, [[0, 'sonrisa']], { mira: [0.3, 0] }); hablar(otraP, tg, T, 7, 11, 14, { fuerza: 1.2 }); } else sonreir(1);
        bigote.visible = true;
        poner(mama, 0.15, -0.3, -1.9, -1.15); mama.cab.rotation.set(0.22, 0, 0); caraEn(mama, t, [[0, 'neutra'], [quiero - B.t0, 'confundida']]); brazo(mama, 0, [-0.55, 1.45, -1.45], { curva: 0.6 });
        C([0.7, 2.5, 1.7], [0.1, 2.3, 0.9], [-0.95, 1.9, -2.2], [-1.0, 1.95, -2.2], k, 40);
        return { lugar: 'cocina', apert: 2.0, expo: 0.9 - 0.08 * m, farol: 0.8, foco: cam.position.distanceTo(V(-1.2, 1.75, -1.75)), luzCara: luz([0.2, 2.8, 0.0], [-1.3, 1.8, -2.3], 2.2, 0xffb870), borde: [NARANJA(-2.7, -2.4), rim([-0.2, 2.6, -3.0], 7, 0xff9a40)] }; } },
    { id: 'a8a', en: [8, 0], foto: 0.62, pose: ({ t, tg, k }) => {
        const J = V(-1.35, 1.355, -1.15), G = V(-0.72, 1.355, -1.05), golpes = [W(8, 4), W(8, 5), W(8, 6)];
        const dentro = J.clone().add(V(0.02, 0.3, 0.02)), sobre = G.clone().add(V(0.05, 0.82, 0)), sale = J.clone().add(V(0.02, 0.92, 0));
        const K = [[B.t0 - 0.1, 0], [W(8, 2) - 0.2, 0], [W(8, 2) + 0.15, 1]]; let desde = W(8, 2) + 0.15;
        for (const g of golpes) { K.push([g - 0.08, 2], [g + 0.14, 2], [g + 0.37, 0.7]); }
        const f = pista(tg, K.sort((a, b) => a[0] - b[0])), q = f <= 1 ? dentro.clone().lerp(sale, clamp(f)) : sale.clone().lerp(sobre, clamp(f - 1));
        const vuelca = Math.max(...golpes.map(g => campana(g - 0.14, g + 0.34, tg)));
        const dir = V(-0.55, -0.75, 0.05).lerp(V(-1, -0.12, 0.05), clamp(f)).lerp(V(-0.8, -0.6, 0.1), vuelca).normalize(), mango = q.clone().addScaledVector(dir, -0.4);
        cu.g.visible = true; cu.g.position.copy(mango); cu.g.quaternion.setFromUnitVectors(V(0, 0, 1), dir); cu.g.rotateZ(1.1 * vuelca);
        cu.miel(f > 0.45 ? 1 - 0.8 * Math.max(...golpes.map(g => suave(g, g + 0.3, tg) * (1 - suave(g + 0.5, g + 0.6, tg)))) : 0.15, vuelca > 0.25 ? 0.46 * vuelca : 0);
        frasco.g.visible = true; frasco.g.position.copy(J); frasco.nivel(lerp(0.75, 0.04, suave(golpes[0] - 0.4, golpes[2] + 0.2, tg)));
        vaso.g.visible = true; vaso.g.position.copy(G); vaso.g.scale.setScalar(1.15);
        poner(mama, -0.15, -0.3, -2.0, -0.45); mama.torso.rotation.x = 0.2; mama.cab.rotation.set(0.3, 0, 0);
        brazo(mama, 0, mango, { curva: 1.15, codo: [-0.2, -0.25, 0.05], dir: dir.toArray() });
        brazo(mama, 1, [-0.3, 1.45, -1.45], { curva: 0.8 });
        C([-0.55, 2.55, 1.35], [-0.95, 2.3, 0.85], [-1.0, 1.8, -1.1], [-0.98, 1.75, -1.1], k, 40);
        return { lugar: 'cocina', apert: 1.8, expo: 0.68, farol: 0.55, foco: cam.position.distanceTo(V(-1.0, 1.8, -1.1)), luzCara: luz([0.2, 2.8, 0.4], [-1.0, 1.7, -1.1], 1.8, 0xffc890), borde: [NARANJA(-2.4, -1.6), rim([0.2, 2.2, -1.6], 6, 0x8ab4ff)] }; } },
    { id: 'a8b', en: [8, 7], foto: 0.75, pose: ({ t, tg, k }) => {
        const fr_ = W(8, 9), vac = W(8, 11), giro = ant(vac - 0.3, vac + 0.15, tg);
        const J = V(-1.05, 1.36 + 0.5 * clamp(giro), -0.95);
        frasco.g.visible = true; frasco.nivel(0); frasco.g.rotation.z = PI * 0.93 * giro; frasco.g.position.copy(J).add(V(0, 0.34, 0)).sub(V(0, 0.34, 0).applyEuler(frasco.g.rotation));
        const raspa = sube(fr_ - 0.2, tg) * (1 - sube(vac - 0.35, tg, 0.2)), a = (tg - fr_) * 8;
        const punta = J.clone().add(V(0.08 * Math.sin(a) * raspa, 0.12 + 0.03 * Math.cos(a) * raspa, 0.08 * Math.cos(a) * raspa)), dir = V(-0.4, -0.9, 0.05).normalize();
        const fuera = sube(vac - 0.45, tg, 0.3), mango = punta.clone().addScaledVector(dir, -0.6).lerp(V(-0.45, 1.45, -0.9), fuera);
        cu.g.visible = true; cu.g.position.copy(mango); cu.g.quaternion.setFromUnitVectors(V(0, 0, 1), dir.clone().lerp(V(-1, -0.02, 0), fuera).normalize());
        sentada(-1.95, -2.35, 0.3, -0.15); const inc = sube(fr_ - 0.2, tg, 1.3); otraP.torso.rotation.x = 0.32 * inc; otraP.cab.rotation.x = -0.1 * inc; sonreir(0.7); ojosOtra(1.2);
        poner(mama, -0.05, -0.3, -1.9, -0.7); mama.torso.rotation.x = 0.15; mama.cab.rotation.set(0.3, 0, 0);
        brazo(mama, 0, J.clone().add(V(0.3, 0.34, 0)).lerp(mango, 1 - fuera), { curva: 1.1, codo: [-0.25, -0.25, 0.05], dir: [-0.8, -0.3, 0.2] });
        brazo(mama, 1, [-0.3, 1.5, -1.35], { curva: 0.8 });
        B.verSombra(-2.0, 1.3, 0.82);
        C([-0.6, 2.55, 1.8], [-1.1, 2.3, 1.3], [-1.15, 1.85, -1.4], [-1.2, 1.8, -1.4], k, 42);
        return { lugar: 'cocina', apert: 2.4, expo: 0.85, farol: 0.75, foco: cam.position.distanceTo(V(-0.95, 1.8, -1.2)), luzCara: luz([0.0, 2.8, 0.6], J.toArray(), 4, 0xffc890), borde: [NARANJA(-2.7, -2.4), rim([0.1, 2.4, -1.4], 6, 0x8ab4ff)] }; } },
    { id: 'a9a', en: [9, 0], foto: 0.8, pose: ({ t, tg, k }) => {
        const huele = W(9, 4), man = W(9, 6);
        const ry = 0.3, rc = 0.4; poner(otraP, -1.35, 0.02, -2.3, ry);
        const H = V(-1.35, 2.22, -2.3), der = hacia(rc, 1, 0, 0), fr = hacia(rc, 0, 0, 1);
        const lleva = suave(B.t0 + 0.05, huele - 0.05, tg), c = H.clone().add(hacia(ry, 0.25, -0.7, 1.02)).lerp(H.clone().add(hacia(ry, 0, -0.55, 1.02)), lleva);
        const en = (x, y, z = 0) => c.clone().addScaledVector(der, x).addScaledVector(fr, z).add(V(0, y, 0));
        const asp = sube(huele - 0.1, tg, 0.35), ap = sube(man - 0.1, tg, 0.25);
        poner(mama, -0.05, -0.3, -2.05, -1.0); mama.cab.rotation.set(0.2, 0, 0); caraEn(mama, t, [[0, 'neutra'], [huele - B.t0, 'confundida'], [man - B.t0, 'terror']]);
        // la mano de mamá, abierta y sola en el medio; las dos de la Otra, una en cada punta
        mama.brazos[0].mano.g.scale.setScalar(1.1); brazo(mama, 0, en(0.22, 0), { curva: 0.12 + 0.3 * ap, codo: [0.46, -0.2, -0.33], dir: der.clone().multiplyScalar(-1).add(V(0, 0.08, 0)).toArray(), giro: PI / 2 });
        for (const q of otraP.brazos) q.mano.g.scale.setScalar(0.85);
        const juntar = 0.05 * ap;
        brazo(otraP, 0, en(-0.48 + juntar, -0.1, 0.08), { curva: 0.6 + 0.75 * ap, codo: [-0.28, -0.22, 0.05], dir: der.clone().add(V(0, 0.55, 0)).toArray() });
        brazo(otraP, 1, en(0.36 - juntar, -0.17, 0.12), { curva: 0.6 + 0.75 * ap, codo: [0.3, -0.2, 0.05], dir: V(0, 0.8, 0).addScaledVector(der, -0.55).toArray() });
        otraP.cab.rotation.x = 0.3 * asp - 0.14 * golpe(huele + 0.1, tg); otraP.torso.rotation.x = 0.06 * asp;
        caraEn(otraP, t, [[0, 'neutra'], [huele - B.t0, 'sonrisa']], { mira: [0.3 * (1 - asp), -0.5 * asp] }); if (asp > 0.3) otraP.ojos.forEach(o => o.abrir(1 - 0.75 * campana(huele, man + 0.25, tg)));
        const mira = en(0, 0.27);
        C(en(0, 0.95, 3.4).toArray(), en(0, 0.8, 2.8).toArray(), mira.toArray(), mira.toArray(), k, 34);
        return { lugar: 'cocina', apert: 1.8, expo: 0.88, farol: 0.8, foco: cam.position.distanceTo(c), luzCara: luz([0.4, 2.8, 0.2], c.toArray(), 1.6, 0xffb870), borde: [NARANJA(-2.7, -2.4), rim([0.3, 2.6, -2.9], 7, 0x8ab4ff)] }; } },
    { id: 'a9b', en: [9, 9], foto: 0.85, pose: ({ t, tg, k }) => {
        const ham = W(9, 11), ry = 0.55; poner(otraP, -1.3, -0.13, -2.3, ry);
        const H = V(-1.3, 2.07, -2.3), h = H.clone().add(hacia(ry, 0.05, -0.68, 0.98));
        poner(mama, -0.05, -0.3, -2.05, -1.0); mama.brazos[0].mano.g.scale.setScalar(1.25); brazo(mama, 0, h.clone().add(V(0.12, 0, 0)), { curva: 0.55, codo: [-0.2, -0.25, 0], dir: [-1, 0.05, 0.05] }); mama.cab.rotation.set(0.2, 0, 0);
        brazo(otraP, 0, h.clone().add(V(-0.3, -0.16, 0.0)), { curva: 1.1, codo: [-0.25, -0.2, 0.05], dir: [0.9, 0.4, 0] }); brazo(otraP, 1, h.clone().add(V(0.12, -0.18, -0.05)), { curva: 1.1, codo: [0.25, -0.2, 0.05], dir: [-0.5, 0.6, 0.3] });
        const e = sube(ham - 0.1, tg, 0.3); ojosOtra(1 + 0.8 * e);
        caraEn(otraP, t, [[0, 'sonrisa']], { mira: [lerp(-0.1, 0, e), lerp(-0.6, 0, e)] }); otraP.cab.rotation.x = 0.16 - 0.04 * e;
        sacar(lenO, sube(ham + 0.2, tg, 0.3), -0.52);
        const F = H.clone().add(hacia(ry, 0, -0.3, 0.55)), cerca = d => F.clone().add(hacia(ry, 0.12, 0.06, d)).toArray();
        C(cerca(3.5), cerca(2.8), F.toArray(), F.toArray(), k, 31);
        return { lugar: 'cocina', apert: 1.8, expo: 0.85, farol: 0.8, sub: 0.84, foco: cam.position.distanceTo(F), luzCara: luz([0.0, 2.6, -0.2], F.toArray(), 1.3, 0xff9a50), borde: [NARANJA(-2.6, -2.2), NARANJA(0.0, -2.6)] }; } },
  ];
  const tomas = [...tomasA, ...b.tomas];
  cortes(T, tomas);
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [mama, 3.6, 1.4], [coB, 2.9, 0.4, 0.082]]);
  let escena = sc;
  return { get scene() { return escena; }, camera: cam, tomas, mitades: b.mitades || {}, cuadro(i, tg, q = tomas[i]) {
    const de = tomas[i], d = de.t1 - de.t0, t = tg - de.t0, k = clamp(t / d);
    ambar(false); B.base(); B.vg = tg; B.t0 = de.t0; B.mira = null;
    const o = q.pose({ t, tg, k, d, at: B.W });
    escena = o.lugar === 'monte' ? sm : sc; if (B.actores.parent !== escena) escena.add(B.actores);
    B.verMarcas(tg);
    if (o.lugar !== 'monte') B.matas.forEach(m => m.visible = false);
    // vida: respiración y cabeceo apenas (la Otra queda quieta)
    if (tomasA.includes(de)) { if (pu.g.visible) vivo(pu, tg, { semilla: 3, cuanto: 0.6 }); if (mama.g.visible) vivo(mama, tg, { semilla: 5, cuanto: 0.9 }); }
    if (pu.g.visible) { pu.cab.rotation.x += 0.012 * Math.sin(tg * 1.7 + 0.5) + 0.02 * Math.sin(tg * 2.3); pu.torso.rotation.z += 0.012 * Math.sin(tg * 1.6 + 1); pu.torso.scale.y *= 1 + 0.012 * Math.sin(tg * 3.1); }
    if (mama.g.visible) mama.respirar(tg);
    if (coB.g.visible) { coB.torso.position.y += 0.03 * Math.sin(tg * 2.6); coB.cab.rotation.y += 0.05 * Math.sin(tg * 1.4); }
    parpadear(tg);
    (o.lugar === 'monte' ? monte : coc).estado(tg, { cam, ...o });
    o.despues?.();
    return { ov: [], sub: 0.8, ...o, id: de.id, foco: o.foco ?? (B.mira ? cam.position.distanceTo(B.mira) : 5), apert: o.apert ?? 1.2, expo: o.expo ?? 1.1, bloom: 0.1 };
  } };
}
