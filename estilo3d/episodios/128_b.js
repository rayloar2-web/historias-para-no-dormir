// 128 MAMÁ PEINA A OTRA · tomas a10a a a18 (armador 2). Export: (T, B) => { tomas, mitades }
import { THREE, V, mesh, grupo, tubo, caja, clamp, lerp, suave, azar } from '../lib/base.js';
import { textura } from '../lib/materiales.js';
import { ant, mundo } from '../lib/episodio.js';
import { caraEn, hablar, rostro, expresion } from '../lib/caras.js';
import { caminar, trotar, articular } from '../lib/movimiento.js';
import { mama } from '../lib/familia.js';

export default function tomasB(T, B) {
  const { sc, sm, coc, cu, actores, pu, otra, otraP, mama: ma, coB, cam, C, luz, rim, sube, golpe, campana, poner, brazo, ojos } = B;
  const PI = Math.PI, W = B.W, gAf = coc.grupos.afuera;

  // mamá no tenía cara de duda ni de miedo (las usa solo este archivo)
  Object.assign(rostro(ma).exp, { duda: expresion({ sup: 1.05, cs: [0.12, 0.05], ci: [0.3, 0.2], w: 0.1, cv: -0.04, y: -0.01 }), susto: expresion({ sup: 1.34, cs: 0.14, ci: 0.36, w: 0.11, cv: -0.028, ap: 0.6, y: -0.02 }) });

  // ---------- la ventana de 'afuera' sin el parante del medio (tapaba las caras, igual que en la cocina) ----------
  gAf.children.filter(m => m.isMesh && Math.abs(m.position.x) < 0.01 && Math.abs(m.position.z + 3.5) < 0.01 && Math.abs(m.position.y - 2.6) < 0.01).forEach(m => { m.visible = false; });
  const lejos = gAf.children.find(o => o.isGroup && Math.abs(o.position.z + 19) < 0.1);
  const mLejos = lejos.children.find(m => m.isMesh && m.material.isMeshBasicMaterial && m.material.color.r > 2).material, cLejos = mLejos.color.clone();
  const halo0 = lejos.children.find(o => o.isSprite);

  // ---------- marcas de palma y vaho del lado de afuera (vidrio en z = -3.2) ----------
  const tPalma = textura(256, 256, c => { c.clearRect(0, 0, 256, 256); c.filter = 'blur(2px)'; c.strokeStyle = c.fillStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round';
    c.beginPath(); c.ellipse(128, 168, 50, 54, 0, 0, 7); c.fill(); c.lineWidth = 27; for (const [a, b, d, e] of [[96, 130, 68, 60], [118, 120, 108, 34], [144, 120, 152, 36], [166, 134, 194, 68], [86, 182, 42, 140]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } });
  const tVaho = textura(128, 128, c => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(0.6, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const lamina = (tex, color, op, w, h, padre = gAf) => { const q = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color, opacity: op, transparent: true, depthWrite: false, fog: false }), null, padre, { cast: false, recv: false }); q.material.userData.sinRealce = true; q.userData.noZ = true; q.renderOrder = 4; return B.extra(q); };
  const palmas = [[-0.42, 1.95, () => W(10, 1)], [0.36, 2.0, () => W(10, 1) + 0.25], [-0.55, 1.8, () => W(12, 2)]].map(([x, y, desde]) => { const q = lamina(tPalma, 0x8fb4c0, 0.17, 0.34, 0.34); q.position.set(x, y, -3.19); q.rotation.z = x > 0 ? -0.25 : 0.25; return { q, desde }; });
  const vahoA = lamina(tVaho, 0xcfeaff, 0.5, 1, 0.75);
  const verPalmas = (tg, op = 0.17) => palmas.forEach(({ q, desde }) => { q.visible = tg >= desde(); q.material.opacity = op; });
  // adentro a oscuras (a15): fondo negro azulado y mamá apenas un contorno
  const negro = B.extra(mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ color: 0x040916, fog: false }), [0, 2.4, -5.25], gAf, { cast: false, recv: false }));
  const mo = articular(mama()); { const m = new THREE.MeshStandardMaterial({ color: 0x0b1830, roughness: 0.85 }); mo.g.traverse(o => { if (o.isMesh) o.material = m; }); }
  actores.add(mo.g); B.extra(mo.g);
  // tela de la botamanga: lámina fina entre el tobillo y los dientes
  const mPant = pu.torso.children.find(m => m.isMesh && m.material.map).material; mPant.side = THREE.DoubleSide;
  const tela = B.extra(mesh(new THREE.PlaneGeometry(1, 1, 16, 6), mPant, null, actores)); tela.frustumCulled = false;
  const jalar = (a, b, tiron) => { const g = tela.geometry, p = g.attributes.position; tela.visible = true;
    for (let i = 0; i < p.count; i++) { const u = (i % 17) / 16, v = 0.5 - Math.floor(i / 17) / 6, ancho = lerp(0.34, 0.09, Math.pow(u, 0.6)), q = a.clone().lerp(b, u);
      q.y += v * ancho - 0.09 * (1 - tiron) * Math.sin(PI * u); q.z += 0.05 * (1 - 4 * v * v) * (1 - u) + 0.016 * Math.sin(v * 19) * (1 - u); p.setXYZ(i, q.x, q.y, q.z); }
    p.needsUpdate = true; g.computeVertexNormals(); };
  const aro = B.extra(mesh(new THREE.TorusGeometry(0.16, 0.014, 8, 40), new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, depthWrite: false, depthTest: false, fog: false }), null, gAf, { cast: false, recv: false })); aro.userData.noZ = true; aro.material.userData.sinRealce = true; aro.renderOrder = 6;
  const vaho = (p, k, e = 0.8) => { vahoA.visible = k > 0.02; vahoA.position.set(...p); vahoA.scale.setScalar(e * (0.6 + 0.4 * k)); vahoA.material.opacity = 0.5 * clamp(k); };
  B.marca(0.72, 2.0, W(10, 1)); B.marca(1.62, 2.05, W(10, 1) + 0.25);   // las mismas, vistas desde adentro

  const casaLuz = B.extra(mesh(new THREE.PlaneGeometry(2.1, 1.55), new THREE.MeshBasicMaterial({ color: 0xff8a20, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), [0, 2.6, -3.17], gAf, { cast: false, recv: false })); casaLuz.userData.noZ = true; casaLuz.material.userData.sinRealce = true;

  // ---------- a12b: corte de costado, el vidrio en el medio (azul afuera | naranja adentro) ----------
  const lado = B.extra(grupo(null, sc));
  { const fondo = (cols, x) => { const t = textura(128, 256, c => { const g = c.createRadialGradient(64, 110, 10, 64, 120, 190); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(0, 0, 128, 256); const r = azar(x > 0 ? 5 : 6); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.12})`; c.beginPath(); c.arc(r() * 128, r() * 256, 2 + r() * 9, 0, 7); c.fill(); } }); mesh(new THREE.PlaneGeometry(6, 12), new THREE.MeshBasicMaterial({ map: t, fog: false }), [x, 2.2, -2.4], lado, { cast: false, recv: false }); };
    fondo(['#1d4e66', '#04101c'], -3); fondo(['#8a4a18', '#220c04'], 3);
    const vid = mesh(new THREE.BoxGeometry(0.05, 3.3, 1.5), new THREE.MeshBasicMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), [0, 2.25, 0], lado, { cast: false, recv: false }); vid.userData.noZ = true;
    mesh(tubo([V(0.0, 0.7, 0.76), V(0.0, 3.85, 0.76)], 0.009, 4, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.75, 0.85), fog: false }), null, lado, { cast: false });
    const palo = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.7 });
    for (const y of [0.62, 3.95]) mesh(caja(0.32, 0.2, 1.7, 0.05), palo, [0, y, 0], lado);
    mesh(caja(0.14, 0.9, 1.6, 0.04), palo, [0, 0.1, 0], lado); }

  // ---------- el rancho con miel: brillo dorado ----------
  const miel = B.sprite(new THREE.Color(2.2, 1.25, 0.2), 0.8, gAf); B.extra(miel);
  const gotaM = B.sprite(new THREE.Color(3, 1.8, 0.3), 1, gAf); B.extra(gotaM);
  const brilloMiel = (k, tg) => { miel.visible = gotaM.visible = k > 0.02; miel.position.set(4.75, 1.1, -17.6); miel.scale.setScalar(lerp(1.5, 4.6, k) * (1 + 0.08 * Math.sin(tg * 5))); miel.material.opacity = 0.7 * clamp(k * 2); gotaM.position.set(4.75, 1.1, -17.5); gotaM.scale.setScalar(0.5 * k); };
  const rancho = k => { mLejos.color.copy(cLejos).multiplyScalar(0.03 + 0.97 * clamp(k)); };
  const verHalo = k => () => { halo0.material.opacity *= clamp(k); };

  // ---------- ayudas ----------
  const luna = (p, a, i = 7) => luz(p, a, i, 0xa8d0ff);
  const puño = (i, p, o = {}) => brazo(pu, i, p, { curva: 1.5, codo: [(i ? 1 : -1) * 0.22, -0.2, 0.02], ...o });
  const palma = (pj, i, p, o = {}) => brazo(pj, i, p, { curva: 0.06, dir: [0, 1, -0.15], codo: [(i ? 1 : -1) * 0.2, -0.22, 0.02], ...o });
  // golpe de puño: 0 atrás .. 1 contra el vidrio
  const pega = (tg, ts) => ts.reduce((a, s) => a + campana(s - 0.14, s + 0.14, tg), 0);
  const abrirOjos = (pj, k) => pj.ojos.forEach(o => o.abrir(k));
  const cocoEn = (x, z, ry, tg, y = 0) => { B.coco(x, y, z, ry, tg); coB.cara('neutra'); };

  // =================== mitades ===================
  const PA = () => W(16, 0) - 0.06, PF = () => W(18, 0) - 0.06;

  // A: adentro, las dos Pulgas frente a frente y mamá en el medio
  function casa(tg) {
    const entra = W(16, 2), mm = W(16, 3), dos = W(16, 7), t0 = PA(), u = tg - t0, fin = T.total;
    const salta = suave(entra - 0.1, entra + 0.6, tg);
    B.azul(1);
    // Pulga: de la ventana al piso
    poner(pu, lerp(1.05, 0.72, salta), lerp(0.95, 0, salta) + 0.75 * Math.sin(PI * salta) - 0.18 * golpe(entra + 0.6, tg), lerp(-3.05, -0.6, salta), lerp(0.1, 0.85, salta));
    pu.patas.forEach(p => p.poner(0.4 * Math.sin(PI * salta) + 0.3 * (1 - salta), 0, -0.3 * (1 - salta), 0));
    caraEn(pu, u, [[0, 'preocupada'], [mm - t0, 'puchero'], [dos - t0 + 0.2, 'preocupada']], { mira: [0.4 * salta, 0.1] });
    const g = 0.5 + 0.5 * Math.sin(tg * 5.2);
    brazo(pu, 0, mundo(pu.torso, [-0.5, lerp(0.75, 0.3 + 0.12 * g, salta), 0.35]));
    brazo(pu, 1, mundo(pu.torso, [lerp(0.5, 0.18, salta), lerp(0.75, 0.42 + 0.14 * g, salta), lerp(0.35, 0.55, salta)]), { curva: 0.1 });
    // la Otra: quieta, sonríe; al final gira a cámara
    const gira = ant(fin - 1.15, fin - 0.55, tg);
    poner(otraP, 2.65, 0, -0.6, -0.85);
    B.sonreir(0.35 + 0.25 * suave(dos, dos + 0.5, tg) + 0.4 * clamp(gira)); B.ojosOtra(1 + 1.2 * clamp(gira));
    otraP.cab.rotation.z = 0.06 * Math.sin(tg * 1.3) + 0.14 * gira; otraP.torso.rotation.y = 0.07 * Math.sin(tg * 1.9) + 0.25 * gira; otraP.cab.rotation.y = 0.55 * gira;
    brazo(otraP, 0, mundo(otraP.torso, [-0.14 - 0.05 * Math.sin(tg * 3), 0.3, 0.34])); brazo(otraP, 1, mundo(otraP.torso, [0.14 + 0.05 * Math.sin(tg * 3), 0.3, 0.34]));
    // mamá: mira a una, mira a la otra
    let lado = lerp(0, -1, ant(mm - 0.1, mm + 0.3, tg)); lado = lerp(lado, 1, ant(dos - 0.15, dos + 0.3, tg));
    if (tg > PF()) lado = Math.cos((tg - PF()) * 2.3);
    poner(ma, 1.7, -0.12, -1.35, 0.08 * lado);
    caraEn(ma, u, [[0, 'duda'], [mm - t0, 'confundida'], [dos - t0, 'duda'], [dos - t0 + 1.2, 'confundida']], { mira: [0.4 * lado, -0.2] });
    ma.cab.rotation.y = 0.5 * lado; ma.cab.rotation.x = 0.08; ma.cab.rotation.z = -0.09 * lado; ma.torso.rotation.y = 0.18 * lado; ma.torso.rotation.x = 0.1 + 0.05 * Math.sin(tg * 2.3); ma.torso.position.x += 0.03 * Math.sin(tg * 1.9);
    const susto = 0.5 + 0.5 * Math.sin(tg * 2.6);
    brazo(ma, 0, [1.55 - 0.1 * Math.max(0, -lado), 1.42 + 0.1 * susto, -0.85], { curva: 0.8 }); brazo(ma, 1, [1.85 + 0.1 * Math.max(0, lado), 1.5 - 0.08 * susto, -0.8], { curva: 0.8 });
    const k = (tg - t0) / (fin - t0);
    C([1.45, 2.65, 9.4], [1.8, 2.55, 8.6], [1.68, 2.35, -0.9], [1.7, 2.35, -0.9], k, 36);
    return { lugar: 'cocina', farol: 1, persiana: 0, expo: 1.15, apert: 0.8, corte: 0.245, luzCara: luz([1.7, 3.8, 2.8], [1.7, 2.4, -1], 4.5, 0xffdcc0), borde: [rim([-0.5, 2.7, 0.5], 13, 0x3f7cff), rim([3.9, 2.7, 0.4], 13, 0xff7a1c)] };
  }

  // B: Pulga y Coco corren por el sendero hacia la ventanita con miel
  function selva(tg) {
    const t0 = W(17, 0) - 0.06, corre = W(17, 2), mi = W(17, 5), sola = W(17, 8), fin = T.total;
    const ini = PA(), vel = 0.55, u = Math.max(0, tg - ini), z = 1.6 - vel * u, xp = 3.0;
    B.azul(1);
    caminar(pu, tg, { desde: [xp, 0, 1.9], hasta: [xp + 0.25, 0, 1.9 - vel * (fin - ini + 0.6)], t0: ini - 0.5, t1: fin + 0.4, zancada: 0.8, brio: 0.8 });
    pu.g.visible = true;
    const mira = ant(sola - 0.1, sola + 0.35, tg) * (1 - 0.7 * suave(sola + 1.2, sola + 1.8, tg)) + ant(fin - 1.6, fin - 1.1, tg) * 0.6;
    pu.cab.rotation.y = -2.0 * clamp(mira, 0, 1); pu.torso.rotation.y = -0.45 * clamp(mira, 0, 1);
    caraEn(pu, u, [[0, 'preocupada'], [sola - ini, 'miedo']], { mira: [-0.4 * mira, 0] });
    trotar(coB, tg, { desde: [4.05, 0, 1.0], hasta: [4.2, 0, 1.0 - vel * (fin - ini + 0.6)], t0: ini - 0.5, t1: fin + 0.4 }); coB.g.visible = true; coB.cara('neutra'); coB.boca(0.35 + 0.15 * Math.sin(tg * 9)); coB.menear(tg, 0.7); coB.cab.rotation.y = 0.5 * campana(mi - 0.2, mi + 0.9, tg) * -1;
    brilloMiel(0.35 + 0.65 * suave(mi - 0.1, mi + 0.5, tg), tg); rancho(1);
    const ap = 1 - suave(sola - 0.1, sola + 0.25, tg), parp = campana(sola - 0.4, sola - 0.15, tg);
    const v = ant(fin - 1.2, fin - 0.8, tg);
    if (v > 0.02) { ojos(0, [1.9, 2.35, z - 2.2], 1.25 * v); ojos(1, [5.0, 1.55, z - 1.8], 1.1 * ant(fin - 0.95, fin - 0.55, tg)); }
    const av = 0.6 * (z - 1.6);
    C([2.55, 3.75, 9.6], [2.75, 3.55, 8.6], [2.45, 1.75, -4], [2.95, 1.6, -5], u / (fin - ini), 44);
    cam.position.z += av; 
    return { lugar: 'afuera', farol: ap * (1 - 0.6 * parp), persiana: 0, lunaK: 1, expo: 1.65, apert: 0.6, corte: 0.255, luzCara: luna([4.3, 3.2, z + 3.2], [3.2, 1.5, z], 16), borde: [rim([1.6, 3.0, z - 1.5], 20), rim([5.0, 2.8, z - 1.2], 18, 0xffc070)] };
  }
  const arriba = a => { const o = casa(a.tg), tg = a.tg;
    for (const [pj, fase] of [[pu, 0], [otraP, 2.1], [ma, 4.2]]) { pj.torso.position.y += 0.025 * Math.sin(tg * 2.7 + fase); pj.torso.rotation.z += 0.02 * Math.sin(tg * 1.7 + fase); }
    return o; };
  const OPC = { tipo: 'opciones', a: 'ENTRAR YA', ra: 'mamá ve dos Pulgas', b: 'BUSCAR MIEL', rb: 'mamá queda con él' };
  const partida = (tg, activa, cuenta = null) => ({ ...arriba({ tg }), mitadB: 'B', subHasta: 0, ov: [{ ...OPC, activa, cuenta, de: 5 }] });

  // =================== tomas ===================
  const tomas = [
    // afuera, de perfil: golpea con los dos puños
    { id: 'a10a', en: [10, 0], foto: 0.6, pose: ({ k, tg }) => {
        const g1 = W(10, 1), g2 = g1 + 0.3, gr = W(10, 5);
        const a = pega(tg, [g1, g2, gr + 0.02]), b = pega(tg, [g1 + 0.06, g2 + 0.02, gr + 0.16]);
        poner(pu, -0.25, 0, -2.53, PI - 1.05);
        caraEn(pu, tg, [[0, 'preocupada'], [g1 - 0.1, 'esfuerzo'], [gr, 'grito', { dur: 0.12 }]], { mira: [0.1, 0.05] });
        pu.torso.rotation.x = 0.17 * (a + b) / 2; pu.cab.rotation.x = -0.08 * campana(gr, gr + 0.7, tg); pu.cab.rotation.y = -0.4;
        puño(0, [0.32, 1.95 + 0.25 * (1 - a), -3.12 + 0.62 * (1 - clamp(a))]); puño(1, [-0.3, 1.55 + 0.25 * (1 - b), -3.12 + 0.62 * (1 - clamp(b))]);
        const gp = [[g1, 0], [g2, 0], [gr + 0.02, 0]].filter(q => tg >= q[0] && tg < q[0] + 0.24).pop();
        aro.visible = false; if (gp) { const q = tg - gp[0]; pu.g.updateMatrixWorld(true); aro.position.copy(mundo(pu.brazos[gp[1]].mano.g, [0, 0, 0.1])); aro.scale.setScalar(1.1 + 6 * q); aro.material.opacity = 0.9 * (1 - q / 0.24); }
        verPalmas(tg); rancho(1); vaho([0.45, 2.2, -3.18], suave(g1, gr + 0.5, tg), 1.1);
        C([3.0, 2.5, 0.4], [2.45, 2.35, -0.05], [0.0, 1.95, -2.85], [0.02, 2.0, -2.9], k, 37);
        return { lugar: 'afuera', farol: 0.85, persiana: 0, expo: 1.2, apert: 1.6, luzCara: luna([1.6, 3.4, -1], [-0.3, 2, -2.7], 7), borde: [rim([-2.6, 3.4, -2.2], 12), rim([0.6, 3.2, -3.9], 9, 0xffa850)] }; } },
    // desde adentro: su cara en el vidrio
    { id: 'a10b', en: [10, 6], foto: 0.55, pose: ({ k, tg, d, t }) => {
        const yo = W(10, 8), odio = W(10, 10), leche = W(10, 12);
        B.azul(0.85);
        const a = pega(tg, [W(10, 6), odio + 0.05]);
        poner(pu, 1.15, -0.02, -4.12 + 0.03 * a, 0);
        caraEn(pu, tg, [[0, 'miedo'], [odio - 0.1, 'puchero']], { mira: [0, 0] });
        hablar(pu, tg, T, 10, 6, 12, { fuerza: 1.4 });
        pu.cab.rotation.z = 0.08 * Math.sin((tg - yo) * 3.2); pu.cab.rotation.x = 0.04;
        palma(pu, 0, [0.5, 1.82 + 0.12 * campana(odio - 0.1, odio + 0.3, tg), -3.53 - 0.3 * campana(odio - 0.25, odio + 0.05, tg)]);
        const sen = ant(leche - 0.25, leche + 0.05, tg);
        brazo(pu, 1, [lerp(1.8, 1.62, sen), lerp(1.8, 1.72, sen), lerp(-3.55, -3.5, sen)], { curva: lerp(0.06, 1.4, clamp(sen)), indice: lerp(0.06, 0.0, sen), dir: [-0.5 * sen, 1 - 1.3 * clamp(sen), 0.25], codo: [0.25, -0.2, 0] });
        const e = 1 - Math.pow(1 - clamp(t / 1.3), 2.2);
        C([0.55, 2.6, 2.3], [1.12, 2.22, -0.35], [1.15, 2.2, -3.5], [1.15, 2.12, -3.6], 0.8 * e + 0.2 * k, 38);
        return { lugar: 'cocina', farol: 0.55, persiana: 0, expo: 1.15, apert: 1.6, luzCara: luna([2.6, 3.3, -3.7], [1.15, 2.1, -3.9], 5), borde: [rim([-0.4, 3.6, -4.6], 9), rim([2.7, 3.2, -4.4], 9)] }; } },
    // la Otra de espaldas a la ventana: no gira
    { id: 'a11a', en: [11, 0], foto: 0.8, pose: ({ k, tg, t }) => {
        const vuelta = W(11, 5), dice = W(11, 6), no = W(11, 7), fin = W(11, 9, true);
        B.azul(0.9);
        poner(otraP, 0.4, -0.3, -1.3, 0.12);
        if (tg < no - 0.1 || tg > fin + 0.15) B.sonreir(0.25 + 0.75 * suave(vuelta - 0.4, vuelta + 0.2, tg));
        else { caraEn(otraP, tg, [[0, 'sonrisa']], { mira: [0, 0] }); hablar(otraP, tg, T, 11, 7, 9, { fuerza: 1.2 }); }
        B.ojosOtra(1.1 + 0.5 * campana(vuelta - 0.2, dice + 0.3, tg));
        otraP.cab.rotation.z = -0.16 * ant(vuelta - 0.2, vuelta + 0.4, tg); otraP.cab.rotation.x = 0.1;
        brazo(otraP, 0, mundo(otraP.torso, [-0.14, 0.14, 0.34])); brazo(otraP, 1, mundo(otraP.torso, [0.14, 0.16, 0.34]));
        const a = pega(tg, [W(11, 0) + 0.1, W(11, 3), dice, no + 0.35]);
        poner(pu, 1.6, 0.02, -4.12, -0.18);
        caraEn(pu, tg, [[0, 'miedo'], [no - 0.05, 'grito', { dur: 0.12 }], [no + 0.55, 'miedo']], { mira: [-0.45, -0.2] });
        puño(0, [1.05, 2.2, -3.55 - 0.35 * (1 - clamp(a))]); puño(1, [2.15, 1.85, -3.55 - 0.35 * (1 - clamp(pega(tg, [W(11, 2), W(11, 4), no + 0.55])))]);
        C([1.05, 2.55, 5.0], [1.0, 2.35, 3.9], [1.05, 2.0, -2], [1.0, 2.0, -2], k, 36);
        return { lugar: 'cocina', farol: 1, persiana: 0, expo: 1.1, apert: 2.0, foco: cam.position.distanceTo(V(0.4, 1.9, -0.75)), luzCara: luz([-0.9, 3.0, 1.2], [0.55, 1.85, -0.8], 6, 0xffb070), borde: [rim([-1.2, 3.0, -1.8], 8, 0xffa850), rim([3.0, 3.2, -4.6], 12)] }; } },
    // el foco va y vuelve; mamá la abraza
    { id: 'a11b', en: [11, 10], foto: 0.85, pose: ({ k, tg }) => {
        const algo = W(11, 12), copia = W(11, 15), voz = W(11, 17);
        B.azul(0.9);
        poner(otraP, 0.75, -0.35, -1.1, 0.1); B.ojosOtra(1.2);
        const ab = suave(voz - 0.45, voz + 0.3, tg);
        B.sonreir(0.45 + 0.55 * clamp(ab)); otraP.cab.rotation.z = -0.16 - 0.12 * ab; otraP.cab.rotation.x = 0.1;
        brazo(otraP, 0, mundo(otraP.torso, [-0.2, -0.04, 0.22])); brazo(otraP, 1, mundo(otraP.torso, [0.2, -0.02, 0.22]));
        poner(ma, -0.12, -0.5, -1.62, 0.55);
        caraEn(ma, tg, [[0, 'duda'], [voz - 0.3, 'susto', { dur: 0.16 }], [voz + 0.45, 'duda']], { mira: [0.4, -0.15] });
        const al = sube(algo, tg, 0.25) * (1 - sube(voz - 0.45, tg, 0.3));
        ma.cab.rotation.y = 0.55 * al - 0.1 * ab; ma.cab.rotation.z = 0.14 * ab; ma.cab.rotation.x = 0.14 * ab; ma.torso.rotation.x = 0.04 + 0.14 * ab; ma.torso.rotation.z = -0.08 * ab;
        otraP.g.updateMatrixWorld(true);
        const h0 = mundo(otraP.torso, [-0.36, 0.68, 0.08]), h1 = mundo(otraP.torso, [0.22, 0.6, 0.32]), e = clamp(ab);
        brazo(ma, 0, [lerp(-0.7, h0.x, e), lerp(1.3, h0.y, e), lerp(-1.3, h0.z, e)], { curva: 0.7 });
        brazo(ma, 1, [lerp(0.15, h1.x, e), lerp(1.2, h1.y, e), lerp(-1.3, h1.z, e)], { curva: 0.9 });
        ma.brazos.forEach(q => q.mano.g.scale.setScalar(0.85));
        poner(pu, 1.75, 0.02, -4.12, -0.18);
        caraEn(pu, tg, [[0, 'miedo'], [copia - 0.05, 'sorpresa', { dur: 0.14 }], [copia + 0.6, 'preocupada']], { mira: [-0.45, -0.2] });
        const baja = suave(voz - 0.1, voz + 0.5, tg);
        palma(pu, 0, [1.2, 2.0 - 0.35 * baja, -3.52]); palma(pu, 1, [2.28, 2.0 - 0.35 * baja, -3.52]);
        C([0.75, 2.6, 5.2], [0.65, 2.45, 4.2], [0.65, 2.15, -2], [0.6, 2.1, -1.8], k, 37);
        const f = suave(algo - 0.2, algo + 0.2, tg) * (1 - suave(voz - 0.45, voz - 0.1, tg));
        return { lugar: 'cocina', farol: 1, persiana: 0, expo: 1.1, apert: 2.4, foco: lerp(cam.position.distanceTo(V(0.6, 2.1, -0.8)), cam.position.distanceTo(V(1.7, 2.1, -3.6)), f), luzCara: luz([0.3, 3.4, 1.6], [0.4, 2, -1], 6, 0xffb070), borde: [rim([-2.4, 3.2, -2], 9, 0xffa850), rim([3.0, 3.2, -4.6], 12)] }; } },
    // desde afuera: mamá se acerca y crece
    { id: 'a12a', en: [12, 0], foto: 0.7, pose: ({ k, tg, d }) => {
        const acerca = W(12, 2), ven = W(12, 5), t0 = W(12, 0) - 0.06;
        verPalmas(tg, 0.05); rancho(1);
        poner(ma, 0.35, -0.55, -6.0, 0);
        caminar(ma, tg, { desde: [0.45, -0.5, -6.0], hasta: [0.28, -0.5, -4.05], t0, t1: ven + 0.1 }); ma.g.visible = true;
        caraEn(ma, tg, [[0, 'duda'], [ven - 0.15, 'susto', { dur: 0.3 }], [ven + 0.45, 'duda']], { mira: [-0.35, -0.3] }); ma.cab.rotation.x = 0.18 * suave(acerca, ven, tg); ma.cab.rotation.z = 0.11 * suave(ven - 0.1, ven + 0.4, tg);
        const dud = suave(acerca + 0.2, ven + 0.1, tg); brazo(ma, 0, mundo(ma.torso, [lerp(-0.5, -0.1, dud), lerp(0.15, 0.5, dud), lerp(0.25, 0.42, dud)]), { curva: 0.7 }); brazo(ma, 1, mundo(ma.torso, [lerp(0.5, 0.06, dud), lerp(0.15, 0.56, dud), lerp(0.25, 0.46, dud)]), { curva: 0.7 });
        poner(pu, -0.7, 0, -2.45, PI - 0.25);
        const p = ant(ven - 0.4, ven + 0.05, tg);
        caraEn(pu, tg, [[0, 'puchero'], [ven, 'preocupada']], { mira: [0.2, 0.3] });
        pu.cab.rotation.y = -0.45; pu.cab.rotation.x = -0.14 * suave(acerca, ven, tg);
        palma(pu, 1, [lerp(0.0, -0.08, p), lerp(1.4, 2.0, p), lerp(-2.75, -3.12, p)]); palma(pu, 0, [-1.15, lerp(1.9, 2.0, k), -3.13]);
        C([0.9, 2.75, 2.5], [0.25, 2.5, 0.8], [-0.15, 2.25, -3.6], [-0.1, 2.25, -3.8], k, 38);
        return { lugar: 'afuera', farol: 1, persiana: 0, expo: 1.15, apert: 1.4, foco: cam.position.distanceTo(V(0.1, 2.3, -3.8)), luzCara: luz([0.6, 3.4, -3.6], [0.3, 2.2, -4.6], 4, 0xffb060), borde: [rim([-2.8, 3.4, -2], 13), rim([1.6, 3.4, -5.4], 9, 0xffa850)] }; } },
    // las dos caras a 20 cm, con el vidrio en el medio
    { id: 'a12b', en: [12, 6], foto: 0.75, pose: ({ k, tg }) => {
        const hija = W(12, 9), oj = W(12, 12);
        lado.visible = true;
        poner(pu, -0.68, 0, 0, PI / 2 - 0.78);
        const p = ant(hija - 0.3, hija + 0.15, tg);
        caraEn(pu, tg, [[0, 'preocupada'], [hija - 0.1, 'puchero'], [oj + 0.2, 'preocupada']], { mira: [-0.3, 0.12] });
        pu.torso.rotation.x = 0.06 * k; pu.cab.rotation.z = -0.07 * suave(hija, oj, tg);
        palma(pu, 0, [lerp(-0.5, -0.07, p), lerp(1.2, 1.62, p), 0.55], { dir: [0.1, 1, 0], codo: [-0.1, -0.3, 0.1] });
        brazo(pu, 1, mundo(pu.torso, [0.4, 0.05, 0.1]));
        poner(ma, 0.72, -1.08, 0, -PI / 2 + 0.72);
        caraEn(ma, tg, [[0, 'duda'], [hija + 0.1, 'susto', { dur: 0.3 }], [oj + 0.3, 'duda']], { mira: [0.3, -0.05] });
        const m = ant(oj - 0.45, oj, tg), duda = ant(oj + 0.15, oj + 0.55, tg);
        ma.torso.rotation.x = 0.08; ma.cab.rotation.z = 0.08 * suave(hija, oj, tg); ma.cab.rotation.x = 0.16 * duda;
        palma(ma, 1, [lerp(0.8, 0.16, m) + 0.26 * duda, lerp(0.7, 1.55, m) - 0.18 * duda, 0.62], { dir: [-0.1, 1, 0], codo: [0.1, -0.3, 0.1] });
        brazo(ma, 0, mundo(ma.torso, [-0.5, 0.0, 0.1]));
        C([0, 2.3, 9.0], [0, 2.22, 7.6], [0, 2.1, 0], [0, 2.1, 0], k, 30);
        return { lugar: 'afuera', farol: 0, lunaK: 0.45, persiana: 0, expo: 1.2, apert: 0.8, despues: () => { gAf.visible = false; coc.reflejo.visible = false; },
          luzCara: luz([2.6, 3.0, 2.6], [0.6, 2.0, 0], 9, 0xff9a40), borde: [rim([-2.6, 3.4, -0.6], 14), rim([2.4, 3.4, -0.8], 16, 0xff9030)] }; } },
    // cae la persiana; en la rendija, los ojos amarillos
    { id: 'a12c', en: [12, 13], foto: 0.8, pose: ({ k, tg }) => {
        const baja = W(12, 14), pers = W(12, 16), fin = W(12, 16, true);
        verPalmas(tg, 0.05); rancho(1);
        const cae = 0.9 * suave(baja - 0.12, baja + 0.45, tg) + 0.015 * golpe(baja + 0.45, tg) + 0.02 * suave(fin, fin + 0.35, tg);
        poner(ma, 0.35, -0.5, -4.4, -0.1); caraEn(ma, tg, [[0, 'duda'], [baja + 0.1, 'susto', { dur: 0.2 }]], { mira: [-0.3, -0.3] }); ma.cab.rotation.x = 0.2 * suave(baja, pers, tg);
        brazo(ma, 0, [-0.5, lerp(3.0, 2.0, suave(baja - 0.1, baja + 0.45, tg)), -3.95]); brazo(ma, 1, mundo(ma.torso, [0.5, 0.15, 0.25]));
        poner(otraP, 0.15, -0.66, -4.5, 0); otraP.g.visible = tg > baja + 0.25; B.sonreir(0.8); B.ojosOtra(2.4 * suave(baja + 0.35, pers, tg));
        poner(pu, -0.95, 0, -2.3, PI * 0.72);
        const s = suave(pers, pers + 0.4, tg);
        caraEn(pu, tg, [[0, 'preocupada'], [baja, 'sorpresa', { dur: 0.14 }], [baja + 0.55, 'puchero']], { mira: [0.35 * (1 - s), 0] });
        pu.cab.rotation.y = -1.05 * s - 0.2; pu.cab.rotation.x = 0.12 * s;
        palma(pu, 1, [-0.55, 1.9 - 0.5 * s, -3.13]); brazo(pu, 0, mundo(pu.torso, [-0.4, 0.05, 0.15]));
        C([-0.1, 2.45, 2.0], [-0.3, 2.1, 0.55], [-0.3, 2.15, -3.4], [-0.3, 1.9, -3.3], k, 38);
        return { lugar: 'afuera', farol: 1 - 0.55 * s, persiana: cae, expo: 1.18, apert: 1.3, foco: cam.position.distanceTo(V(-0.4, 1.9, -3.0)), luzCara: luna([-0.2, 3.0, -0.4], [-0.95, 2, -2.5], 6 * (1 - 0.6 * s)), borde: [rim([-2.8, 3.4, -2.4], 11), rim([1.6, 3.2, -2.2], 8)] }; } },
    // Coco le tira del pijama
    { id: 'a13a', en: [13, 0], foto: 0.6, pose: ({ k, tg }) => {
        const tira = W(13, 2), pij = W(13, 4), monte_ = W(13, 7);
        verPalmas(tg); rancho(1);
        const j = ant(tira - 0.15, tira + 0.15, tg), j2 = ant(pij - 0.1, pij + 0.2, tg);
        // paso para no caerse: primero el pie tironeado, después el otro; el apoyado no se mueve
        const r1 = suave(monte_ - 0.22, monte_ + 0.1, tg), r0 = suave(monte_ + 0.12, monte_ + 0.5, tg), L = 0.34, ry = 0.75, av = L * (r1 + r0) / 2;
        poner(pu, -0.62 + Math.sin(ry) * av, -0.03 * Math.sin(PI * clamp((r1 + r0) / 2)), 0.4 + Math.cos(ry) * av, ry);
        [r0, r1].forEach((r, i) => pu.patas[i].poner((L * r - av) / pu.g.scale.x, 0.14 * Math.sin(PI * r), 0, 0));
        caraEn(pu, tg, [[0, 'puchero'], [tira, 'sorpresa', { dur: 0.14 }], [tira + 0.55, 'preocupada'], [monte_ - 0.15, 'esfuerzo'], [monte_ + 0.45, 'preocupada']], { mira: [0.4 * sube(tira, tg), -0.35 * sube(tira, tg)] });
        const bal = j * 0.55 + j2 * 0.45, cae = bal * (1 - 0.8 * r1);
        pu.torso.rotation.z = -0.17 * cae; pu.torso.rotation.x = 0.1 * r1 * (1 - r0); pu.cab.rotation.x = 0.22 * suave(tira, tira + 0.4, tg) * (1 - 0.6 * r1); pu.cab.rotation.y = 0.3 * sube(tira, tg); pu.cab.rotation.z = 0.12 * cae;
        brazo(pu, 0, mundo(pu.torso, [-0.45 - 0.3 * cae, 0.1 + 0.6 * cae, 0.15]), { curva: 0.3 }); brazo(pu, 1, mundo(pu.torso, [0.45 + 0.25 * cae, 0.1 + 0.42 * cae, 0.2]), { curva: 0.5 });
        const cx = 0.62 + 0.28 * j + 0.22 * j2 + 0.2 * r1;
        cocoEn(cx, 0.95, -1.35, tg); coB.olfatear(0.85, tg); coB.boca(0.2, false); coB.cab.rotation.z = 0.22 * Math.sin(tg * 10) * campana(tira, pij + 0.6, tg); coB.menear(tg, 0.8);
        coB.g.updateMatrixWorld(true); pu.g.updateMatrixWorld(true);
        jalar(mundo(pu.g, [0.2, 0.27, (L * r1 - av) / pu.g.scale.x + 0.06]), mundo(coB.c, [0, -0.17, 0.5]), clamp(0.2 + 0.4 * j + 0.4 * j2));
        C([0.55, 2.35, 7.9], [0.4, 1.8, 6.6], [0.1, 1.35, 0.5], [0.15, 1.15, 0.6], k, 38);
        return { lugar: 'afuera', farol: 0.35, persiana: 1, expo: 1.25, apert: 1.2, luzCara: luna([2.2, 3.6, 3.4], [0, 1.4, 0.4], 8), borde: [rim([-2.6, 3.2, -1.4], 14), rim([3.0, 2.8, -1], 11, 0xffb060)] }; } },
    // el rancho de la abuela, a lo lejos
    { id: 'a13b', en: [13, 8], foto: 0.8, pose: ({ k, tg }) => {
        const rch = W(13, 10), abu = W(13, 13), mi = W(13, 15);
        const on = ant(abu - 0.3, abu + 0.1, tg);
        rancho(on); brilloMiel(suave(mi - 0.15, mi + 0.35, tg), tg);
        const yaw = Math.atan2(3.4, -18);
        poner(pu, 1.55, 0, -0.9, yaw); pu.cab.rotation.y = 0.5 * campana(rch - 0.1, abu - 0.1, tg) - 0.15; pu.cab.rotation.x = -0.1 * on;
        caraEn(pu, tg, [[0, 'preocupada']], { mira: [0.3, 0] });
        brazo(pu, 0, mundo(pu.torso, [-0.45, 0.02, 0.1])); const s = ant(rch - 0.2, rch + 0.2, tg);
        brazo(pu, 1, mundo(pu.torso, [lerp(0.45, 0.62, s), lerp(0.02, 0.92, s), lerp(0.1, 0.7, s)]), { curva: lerp(0.4, 1.4, clamp(s)), indice: 0.0 });
        cocoEn(2.85, -1.3, yaw - 0.05, tg); coB.sentado(0); coB.cab.rotation.x = -0.15 * on; coB.cab.rotation.y = -0.7 * campana(mi - 0.2, mi + 0.8, tg); coB.menear(tg, 0.3 + 0.7 * on); coB.orejas(0.8 * on);
        C([1.6, 3.9, 8.6], [2.15, 3.45, 5.8], [2.9, 2.1, -9], [3.55, 1.7, -12], k, 36);
        return { lugar: 'afuera', farol: 0.3, persiana: 1, expo: 1.2, apert: 0.6, despues: verHalo(on), luzCara: luna([0.6, 4, 2.5], [2.8, 1.5, -1], 5), borde: [rim([1.0, 3.2, -4], 14), rim([5.2, 3, -3], 11)] }; } },
    // el sendero a oscuras: ojos entre las matas
    { id: 'a14a', en: [14, 0], foto: 0.85, pose: ({ k, tg }) => {
        const cru = W(14, 3), osc = W(14, 5);
        const p1 = ant(cru - 0.12, cru + 0.22, tg), p2 = ant(osc - 0.08, osc + 0.26, tg), j = suave(osc, osc + 0.45, tg);
        poner(pu, -0.25, 0, 0.45, 0.05); pu.torso.rotation.x = -0.1 * j;
        const lado = -sube(cru - 0.05, tg, 0.25) + 2 * sube(osc, tg, 0.25);
        caraEn(pu, tg, [[0, 'preocupada'], [cru, 'miedo'], [osc + 0.05, 'sorpresa', { dur: 0.2 }], [osc + 0.6, 'miedo']], { mira: [0.55 * lado, 0.1] });
        pu.cab.rotation.y = 0.7 * lado; pu.torso.rotation.y = 0.12 * lado;
        const abr = suave(cru - 0.1, cru + 0.3, tg);
        brazo(pu, 0, mundo(pu.torso, [lerp(-0.38, -0.14, abr), lerp(0.0, 0.46, abr), lerp(0.05, 0.4, abr)]), { curva: 0.9 }); brazo(pu, 1, mundo(pu.torso, [lerp(0.38, 0.16, abr), lerp(0.0, 0.4, abr), lerp(0.05, 0.42, abr)]), { curva: 0.9 });
        cocoEn(0.75, 0.85, 0.15, tg); coB.sentado(0); coB.cab.rotation.y = 0.85 * lado; coB.orejas(-0.7 * j); coB.boca(0.45 * campana(osc + 0.1, osc + 0.6, tg));
        ojos(0, [-1.3, 2.85, -1.0], 1.9 * p1); ojos(1, [1.35, 2.15, -1.2], 1.8 * p2); ojos(2, [-1.25, 1.05, -0.4], 1.3 * ant(osc + 0.4, osc + 0.7, tg));
        C([0.15, 2.7, 9.0], [-0.05, 2.25, 7.0], [0, 1.9, -1], [0, 1.85, -1], k, 40);
        return { lugar: 'monte', expo: 0.82, apert: 0.9, luciernagas: 0, luzCara: luna([1.6, 3.8, 4], [0, 1.6, 0.5], 9), borde: [rim([-2.4, 3, -3], 13), rim([2.4, 3, -3], 11)] }; } },
    // la casa: se apaga la luz
    { id: 'a14b', en: [14, 6], foto: 0.4, pose: ({ k, tg, t, d }) => {
        const apaga = W(14, 9), luzW = W(14, 11);
        verPalmas(tg); rancho(1);
        const tit = campana(apaga - 0.3, apaga - 0.1, tg), mu = suave(apaga + 0.05, apaga + 0.2, tg), farol = (1 - 0.85 * tit) * (1 - mu);
        const g = ant(W(14, 7) - 0.15, W(14, 7) + 0.4, tg);
        casaLuz.visible = farol > 0.01; casaLuz.material.opacity = 0.3 * farol;
        poner(pu, 1.05, 0, -0.3, 0.1);
        pu.cab.rotation.y = lerp(0.2, -1.25, g); pu.torso.rotation.y = lerp(0.2, -0.45, g);
        caraEn(pu, tg, [[0, 'preocupada'], [apaga + 0.15, 'miedo']], { mira: [-0.3 * clamp(g), 0] });
        brazo(pu, 0, mundo(pu.torso, [-0.42, 0.1, 0.2])); brazo(pu, 1, mundo(pu.torso, [0.42, 0.1, 0.2]));
        cocoEn(1.85, 0.5, lerp(0.6, -0.4, clamp(g)), tg); coB.cab.rotation.y = lerp(0, -0.8, g); coB.orejas(-0.8 * mu);
        const e = suave(luzW - 0.2, W(15, 0) - 0.06, tg);
        C([0.95, 2.85, 7.4], [0.75, 2.6, 6.2], [0.35, 2.05, -3.2], [0.3, 2.05, -3.2], k, 40);
        if (e > 0) { cam.position.lerp(V(0, 1.9, 0.6), e); cam.lookAt(V(0, lerp(2.05, 1.75, e), -3.3)); cam.fov = lerp(cam.fov, 33, e); }
        return { lugar: 'afuera', farol, persiana: 1, lunaK: lerp(1, 0.55, mu), expo: 1.2, apert: 1.0, foco: cam.position.distanceTo(V(0.4 * (1 - e), 1.9, lerp(-1, -3.3, e))), luzCara: luna([-0.6, 3.6, 1.6], [1.1, 1.8, -0.3], 5 * (1 - e)), borde: [rim([-2.8, 3.4, -2.2], 9), rim([3.0, 3, -1.6], 10 * (1 - e) + 3)] }; } },
    // SUSTO 1: la persiana sube un poquito
    { id: 'a15a', en: [15, 0], foto: 0.85, pose: ({ k, tg }) => {
        const pers = W(15, 1), sb = W(15, 2), un = W(15, 3);
        verPalmas(tg, 0.08); rancho(1); negro.visible = true;
        const s = 0.35 * suave(pers, sb, tg) + 0.65 * suave(sb - 0.1, un, tg), persiana = 1 - 0.17 * s - 0.006 * golpe(un, tg);
        poner(otraP, 0, -0.55, -4.34, 0);
        B.sonreir(0.8); B.azulOtra(1);
        const ab = sube(un + 0.04, tg, 0.07);
        abrirOjos(otraP, 0.02 + 1.18 * ab); B.ojosOtra(2.6 * ab);
        otraP.cab.rotation.z = -0.1 * ant(un + 0.3, un + 0.9, tg);
        const d0 = ant(sb - 0.3, sb - 0.02, tg), d1 = ant(sb - 0.08, sb + 0.2, tg);
        otraP.brazos.forEach((q, i) => q.mano.g.scale.setScalar(0.66 * suave(0.02, 0.3, i ? d1 : d0) + 0.001));
        brazo(otraP, 0, [-0.36, lerp(1.4, 1.45, d0), lerp(-3.95, -3.3, Math.max(0, d0))], { curva: 0.55 + 0.5 * campana(un + 0.2, un + 0.7, tg), dir: [0.1, 0.45, 1], codo: [-0.2, -0.3, -0.1] });
        brazo(otraP, 1, [0.36, lerp(1.4, 1.45, d1), lerp(-3.95, -3.3, Math.max(0, d1))], { curva: 0.55 + 0.5 * campana(un + 0.35, un + 0.85, tg), dir: [-0.1, 0.45, 1], codo: [0.2, -0.3, -0.1] });
        C([0, 1.9, 0.6], [0, 1.66, -0.55], [0, 1.72, -3.4], [0, 1.62, -3.4], k, 33);
        cam.fov -= 3.5 * sube(un + 0.04, tg, 0.14);
        return { lugar: 'afuera', farol: 0, lunaK: 0.3, persiana, expo: 1.1, apert: 0.6, foco: cam.position.distanceTo(V(0, 1.55, -3.6)), sub: 0.82, luzCara: luz([1.4, 1.9, -2.2], [0, 1.6, -3.8], 0.5 + 1.8 * ab, 0x4f86ff), borde: [rim([-2, 2.6, -2.4], 3, 0x3060c0), rim([1.6, 1.5, -2.6], 2, 0x3060c0)] }; } },
    // SUSTO 2: la cara entera contra el vidrio
    { id: 'a15b', en: [15, 5], foto: 0.9, pose: ({ k, tg }) => {
        const sonrie = W(15, 8), mue = W(15, 11), cuch = W(15, 13);
        verPalmas(tg, 0.08); rancho(1); negro.visible = true;
        poner(otraP, -0.08, -0.08, -3.86, 0);
        B.sonreir(0.15 + 0.85 * suave(sonrie - 0.3, sonrie + 0.55, tg)); B.azulOtra(1);
        abrirOjos(otraP, 1.14); B.ojosOtra(1.5 + 0.9 * suave(sonrie, mue, tg));
        const m = ant(mue - 0.35, mue + 0.15, tg), golpes = [cuch, cuch + 0.4];
        const atras = golpes.reduce((q, g) => q + campana(g - 0.3, g - 0.04, tg), 0), pum = golpes.reduce((q, g) => q + campana(g - 0.09, g + 0.11, tg), 0);
        const P = [lerp(0.5, 0.64, m) + 0.07 * atras, lerp(1.42, 1.72, m) - 0.03 * pum, lerp(-3.55, -3.45, m) - 0.14 * atras + 0.16 * pum];
        brazo(otraP, 1, P, { curva: 1.1, codo: [0.24, -0.25, -0.02], dir: [-0.2, 1, 0.3] });
        cu.g.visible = m > 0.02; cu.miel(0); cu.g.position.set(P[0] - 0.02, P[1] + 0.09, P[2] + 0.08); cu.g.rotation.set(-1.45 + 0.35 * pum - 0.25 * atras, 0, 0.16 - 0.1 * atras); cu.g.scale.setScalar(1.4);
        const onda = golpes.map(g => tg - g).filter(q => q >= 0 && q < 0.36).pop();
        aro.visible = false; if (aro.visible) { aro.position.set(0.6, 2.17, -3.18); aro.scale.setScalar(0.7 + 3.2 * onda); aro.material.opacity = 0.85 * (1 - onda / 0.36); }
        palma(otraP, 0, [-0.66, 1.66 + 0.04 * Math.sin(tg * 2), -3.28]);
        otraP.cab.rotation.z = -0.14 * suave(sonrie - 0.2, mue, tg) + 0.035 * pum; otraP.cab.rotation.y = 0.06 * Math.sin(tg * 1.2);
        vaho([0.6, 2.15, -3.19], 0.55 * campana(cuch, cuch + 1.2, tg), 0.5);
        mo.g.visible = true; mo.g.position.set(1.0, -0.55, -4.85); mo.g.rotation.set(0, PI - 0.25, 0); mo.g.scale.setScalar(0.95);
        mo.cab.rotation.y = 0.12 * Math.sin(tg * 0.9); mo.torso.rotation.x = 0.1 + 0.04 * Math.sin(tg * 1.7); mo.torso.rotation.z = 0.025 * Math.sin(tg * 1.3); mo.torso.position.x = 0.03 * Math.sin(tg * 1.9);
        brazo(mo, 0, mundo(mo.torso, [-0.42, 0.2, 0.45])); brazo(mo, 1, mundo(mo.torso, [0.42, 0.2 + 0.12 * Math.sin(tg * 2.2), 0.45]));
        C([0.05, 2.3, 2.5], [0.02, 2.12, 1.0], [0.05, 2.12, -3.5], [0.02, 2.03, -3.5], k, 33);
        return { lugar: 'afuera', farol: 0, lunaK: 0.35, persiana: 0, expo: 1.15, apert: 1.4, foco: cam.position.distanceTo(V(0, 2.1, -3.25)), sub: 0.82, luzCara: luz([-1.6, 3.0, -1.8], [0, 2, -3.6], 3.4, 0x5a90ff), borde: [rim([-1.6, 3.0, -3.4], 4, 0x3a6ad0), rim([1.7, 3.3, -5.05], 11, 0x5a90ff)] }; } },
    // pantalla partida
    { id: 'a16', en: [16, 0], foto: 0.85, pose: ({ tg }) => partida(tg, 'A') },
    { id: 'a17', en: [17, 0], foto: 0.85, pose: ({ tg }) => partida(tg, 'B') },
    { id: 'a18', en: [18, 0], foto: 0.93, pose: ({ tg }) => partida(tg, null, 5 * clamp(1 - (tg - PF()) / (T.total - PF() - 0.05))) },
  ];
  // respiración y balanceo del cuerpo: nada queda clavado, tampoco en las mitades
  const respiro = f => a => { const o = f(a), tg = a.tg;
    for (const [pj, fase, k] of [[pu, 0, 1], [otraP, 2.1, 0.5], [ma, 4.2, 1]]) if (pj.g.visible) { pj.torso.position.x += 0.016 * k * Math.sin(tg * 2.05 + fase); pj.torso.position.y += 0.022 * k * Math.sin(tg * 2.7 + fase); pj.torso.rotation.z += 0.014 * k * Math.sin(tg * 1.7 + fase); }
    if (coB.g.visible) coB.torso.position.y += 0.02 * Math.sin(tg * 3.1);
    return o; };
  tomas.forEach(q => { if (!['a16', 'a17', 'a18'].includes(q.id)) q.pose = respiro(q.pose); });
  const selvaViva = respiro(({ tg }) => selva(tg));
  return { tomas, mitades: { B: { pose: ({ tg }) => ({ ...selvaViva({ tg }), mitad: true }) } } };
}
