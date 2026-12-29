// 127 LOS DOS COCOS (ELEGÍ, parte 1). Pulga, Coco limpio (en el charco es el Pombero; no se dice), Coco embarrado y el Pombero.
import { THREE, V, mesh, grupo, esfera, caja, tubo, clamp, lerp, suave, azar } from '../lib/base.js';
import { patio } from '../lib/set_patio.js';
import { pombero, manoPeluda, huellas, barroCoco } from '../lib/pombero.js';
import { pulga } from '../lib/reparto.js';
import { coco } from '../lib/familia.js';
import { farolMano } from '../lib/props_silbon.js';
import { textura, madera } from '../lib/materiales.js';
import { cortes, camara, avance, parpadeo, mundo, ant } from '../lib/episodio.js';
import { rostro, caraEn, hablar } from '../lib/caras.js';
import { pista, vivo, articular, caminar, trotar } from '../lib/movimiento.js';

export default async function (T) {
  const PI = Math.PI, ESC = 0.7;
  const cam = new THREE.PerspectiveCamera(36, 9 / 16, 0.1, 180);
  const sc = new THREE.Scene(), set = patio(sc);
  const pu = articular(pulga()), coL = coco(), coB = coco(), coS = coco(), pom = pombero();
  const barro = barroCoco(coB, { nivel: 1 }); barro.poner(1);
  sc.add(pu.g, coL.g, coB.g, coS.g, pom.g); rostro(pu);
  const farol = farolMano(); sc.add(farol.g);
  const mano = manoPeluda({ tam: 1.3 }); sc.add(mano.g); mano.g.pj.cab = mano.g.pj.torso = mano.g; // ep.py fluidez pide cab y torso

  // ---------- masa oscura: un perro todo negro, solo ojos ----------
  { const negro = new THREE.MeshStandardMaterial({ color: 0x020507, roughness: 1 }); coS.g.traverse(m => { if (m.isMesh) m.material = negro; }); }
  const ojosDe = (co, color, r) => [-1, 1].map(s => { const m = mesh(esfera(r, 16, 12), new THREE.MeshBasicMaterial({ color, fog: false }), [s * 0.135, 0.05, 0.36], co.c, { cast: false }); m.userData.noZ = true; return m; });
  const ojS = ojosDe(coS, new THREE.Color(5, 3.6, 0.7), 0.062), ojL = ojosDe(coL, new THREE.Color(3.2, 2.6, 0.5), 0.038);
  // la oreja parada de cada perro (para moverle UNA sola)
  const orejaDe = co => co.c.children.find(o => o.isGroup && Math.abs(o.position.x - 0.2) < 0.01 && Math.abs(o.position.y - 0.22) < 0.01);
  const orL = orejaDe(coL);

  // ---------- ojos sueltos en lo oscuro ----------
  const tsuave = textura(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
  const sprite = (color, op = 1, padre = sc) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tsuave, color, opacity: op, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); q.userData.noZ = true; padre.add(q); return q; };
  const par = () => { const g = grupo(null, sc); for (const s of [-1, 1]) { const a = sprite(new THREE.Color(5, 3.4, 0.6), 1, g); a.position.x = s * 0.17; a.scale.set(0.2, 0.13, 1); const b = sprite(new THREE.Color(1.2, 0.7, 0.1), 0.55, g); b.position.x = s * 0.17; b.scale.setScalar(0.42); a.renderOrder = b.renderOrder = 2; } return g; };
  const sueltos = [par(), par()];
  const verOjos = (i, p, k = 1) => { const q = sueltos[i]; q.visible = k > 0.01; q.position.set(...p); q.scale.set(k, k * clamp(k * 1.6 - 0.6), k); };

  // ojos en la pantalla partida: se ponen por su lugar en pantalla (-1..1), con un parche de oscuridad detrás
  const tsom = textura(128, 128, x => { const q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(2,6,8,1)'); q.addColorStop(0.55, 'rgba(2,6,8,.93)'); q.addColorStop(1, 'rgba(2,6,8,0)'); x.clearRect(0, 0, 128, 128); x.fillStyle = q; x.fillRect(0, 0, 128, 128); });
  const sombras = [0, 1].map(() => { const q = mesh(new THREE.PlaneGeometry(1, 1), Object.assign(new THREE.MeshBasicMaterial({ map: tsom, transparent: true, depthWrite: false, fog: false }), { userData: { sinRealce: true } }), null, sc, { cast: false, recv: false }); q.userData.noZ = true; q.renderOrder = 1; return q; });
  const ojosEnPantalla = (i, x, y, dist, k) => { if (k <= 0.01) return; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const p = V(x, y, 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(dist).add(cam.position); verOjos(i, p.toArray(), k);
    const q = sombras[i]; q.visible = true; q.position.copy(p).sub(cam.position).multiplyScalar(1.005).add(cam.position); q.quaternion.copy(cam.quaternion); q.scale.set(1.9, 1.5, 1); q.material.opacity = clamp(k); };

  // ---------- hojas: matas que se agitan y revientan ----------
  const forma = new THREE.Shape(); forma.moveTo(0, -0.22); forma.quadraticCurveTo(0.14, 0, 0, 0.24); forma.quadraticCurveTo(-0.14, 0, 0, -0.22);
  const gHoja = new THREE.ShapeGeometry(forma, 5), R = azar(1270);
  const mHojas = [0x1f5a46, 0x2c7458, 0x164034].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide, emissive: 0x04120e }));
  const mata = (pos, r) => { const g = grupo(pos, sc); for (let i = 0; i < 110; i++) { const a = R() * 6.28, e = R() * 1.45, k = 0.35 + 0.65 * R(); mesh(gHoja, mHojas[i % 3], [Math.cos(a) * Math.cos(e) * r * k, Math.sin(e) * r * k * 1.25 + 0.1, Math.sin(a) * Math.cos(e) * r * k * 0.7], g, { r: [R() * 2 - 1, R() * 6.28, R() * 2 - 1], s: 0.8 + R() * 0.8 }); } return g; };
  const matas = [mata([-3.0, 0, 0.6], 0.85), mata([-3.7, 0, -1.4], 1.05), mata([-4.4, 0, 1.7], 0.95)];
  // agita suave: impulso que se amortigua (nada de vibración)
  const agitar = (t, t0, k = 1) => matas.forEach((m, i) => { const u = t - t0 - i * 0.09, e = u > 0 ? Math.sin(Math.min(u, 1.6) * 8) * Math.exp(-u * 2.6) * suave(0, 0.12, u) : 0; m.rotation.z = 0.42 * e * k; m.rotation.x = 0.2 * e * k; m.scale.setScalar(1 + 0.22 * Math.abs(e) * k); });
  const vuelo = Array.from({ length: 70 }, (_, i) => ({ m: mesh(gHoja, mHojas[i % 3], null, sc), a: [R() - 0.5, R(), R() - 0.5, R()] }));
  const reventar = (t, t0, p, k = 1) => vuelo.forEach(({ m, a }, i) => { const u = t - t0 - 0.12 * a[3]; m.visible = u > 0 && u < 1.6; if (!m.visible) return;
    m.position.set(p[0] + a[0] * 1.2 + (a[0] * 2.4 + 1.6 * a[1]) * u * k, p[1] + 0.5 * a[2] + (1.2 + 3.2 * a[1]) * u - 3.2 * u * u, p[2] + a[2] * 1.0 + (a[2] * 2.2 + 0.8) * u * k); m.rotation.set(u * 6 * a[0] + i, u * 5 * a[2], i + u * 4); m.scale.setScalar(1.15); });

  // ---------- salpicaduras de barro y agua ----------
  const mGota = new THREE.MeshStandardMaterial({ color: 0x3a1d10, roughness: 0.3 }), mAgua = new THREE.MeshStandardMaterial({ color: 0x9fd0e0, emissive: 0x1c4a58, roughness: 0.15, transparent: true, opacity: 0.8 });
  const gotas = Array.from({ length: 90 }, (_, i) => ({ m: mesh(esfera(0.03, 8, 6), i % 3 ? mGota : mAgua, null, sc, { cast: false }), a: [R() * 6.28, R(), R(), R()] }));
  const salpicar = (t, t0, p, k = 1, desde = 0, n = 45) => gotas.slice(desde, desde + n).forEach(({ m, a }) => { const u = t - t0 - 0.06 * a[3]; const y = (1.4 + 2.4 * a[1]) * k * u - 6 * u * u; m.visible = u > 0 && y > -0.02; if (!m.visible) return;
    const r = (0.35 + 1.5 * a[2]) * k; m.position.set(p[0] + Math.cos(a[0]) * r * u * 1.5, p[1] + y, p[2] + Math.sin(a[0]) * r * u * 1.5); m.scale.set(1, 1 + 1.4 * Math.max(0, 1 - u * 3), 1).multiplyScalar(0.7 + a[2]); });

  // ---------- huellas descalzas: del monte a las patas del embarrado, un paso cada ~0.55 ----------
  const RUTA = [[-4.9, 2.3], [-4.4, 2.48], [-3.9, 2.68], [-3.4, 2.92], [-2.93, 3.22], [-2.5, 3.57], [-2.1, 3.96]];
  const hu = huellas(sc, RUTA, { y: 0.03, tam: 0.8, sep: 0.15, barro: true });
  // dónde se sienta cada uno desde que Pulga baja al limpio
  const EMB = [-1.45, 4.55, -0.65], SIT = [0.94, 3.45, -0.6];
  const filoL = []; coL.g.traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) { const q = m.material.clone(); q.userData.contorno = 7; filoL.push([m, m.material, q]); } });
  const filo = v => filoL.forEach(([m, a, b]) => { m.material = v ? b : a; });
  const orejasDe = co => [0.2, -0.27].map(x => co.c.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.01));
  const cruz = set.grupos.adentro.children.filter(m => m.isMesh && Math.abs(m.position.x - 0.15) < 0.01 && m.position.y > 3);
  // últimas dos huellas: llegan hasta las patas del embarrado (cenital)
  const huF = huellas(sc, [[-2.1, 3.96], [-1.87, 4.2], [-1.62, 4.43]], { y: 0.03, tam: 0.8, sep: 0.13, barro: true }); huF.g.visible = false; huF.pasos[0].visible = false;

  // ---------- tela del pijama estirada ----------
  const mPant = pu.torso.children.find(m => m.isMesh && m.material.map).material;
  const tela = mesh(new THREE.BufferGeometry(), mPant, null, sc); tela.frustumCulled = false;

  // ---------- tronco con la sombra de perro (monte) ----------
  const tronco = grupo([1.05, 0, -2.6], sc);
  { const c = madera('#8a7a68', { rug: 0.9, rep: 2 }); c.emissive.set(0x10222a); mesh(new THREE.CylinderGeometry(1.15, 1.45, 8, 40), c, [0, 3.6, 0], tronco); }
  const claro = sprite(new THREE.Color(0.35, 0.75, 0.85), 0.9, tronco); claro.position.set(0, 1.45, 1.46); claro.scale.set(3.2, 3.6, 1); claro.renderOrder = 1;
  const tPerro = textura(512, 512, c => { c.clearRect(0, 0, 512, 512); c.filter = 'blur(3px)'; c.fillStyle = c.strokeStyle = '#000'; c.lineCap = 'round';
    const el = (x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
    el(220, 350, 92, 120, -0.55); el(160, 420, 85, 70); el(235, 466, 62, 24); el(318, 465, 48, 22);
    c.lineWidth = 46; c.beginPath(); c.moveTo(285, 320); c.lineTo(308, 458); c.stroke();
    el(300, 180, 82, 76); el(380, 208, 58, 36, 0.12); el(432, 205, 17, 17);
    c.beginPath(); c.moveTo(252, 135); c.quadraticCurveTo(262, 30, 322, 42); c.lineTo(322, 120); c.fill(); el(236, 205, 34, 72, 0.45);
    c.lineWidth = 34; c.beginPath(); c.moveTo(105, 420); c.quadraticCurveTo(28, 390, 48, 270); c.stroke(); });
  const sombraG = grupo([-0.45, 0.35, 1.85], tronco), sombraM = new THREE.MeshBasicMaterial({ map: tPerro, transparent: true, depthWrite: false, fog: false });
  { const m = mesh(new THREE.PlaneGeometry(2.1, 2.1), sombraM, [0, 1.0, 0], sombraG, { cast: false, recv: false }); m.userData.noZ = true; m.renderOrder = 4; }

  // ---------- puerta que se cierra y cerrojo (adentro) ----------
  const casaA = grupo(null, sc);
  const noche = textura(128, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#2a6478'); g.addColorStop(0.7, '#123440'); g.addColorStop(1, '#06141a'); c.fillStyle = g; c.fillRect(0, 0, 128, 256); c.fillStyle = '#041014'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 47) % 128, 180 + (i * 29) % 70, 14, 0, 7); c.fill(); } });
  const hueco = mesh(new THREE.PlaneGeometry(1.76, 4.15), new THREE.MeshBasicMaterial({ map: noche }), [1.75, 2.08, -2.94], casaA, { cast: false, recv: false });
  const mm = madera('#8a5a34', { rug: 0.7 }), mm2 = madera('#5a3a24', { rug: 0.8 }), fierro = new THREE.MeshStandardMaterial({ color: 0x8a8e96, metalness: 0.8, roughness: 0.35, emissive: 0x14161c });
  const hoja = grupo([2.64, 0, -2.86], casaA);
  for (let i = 0; i < 5; i++) mesh(caja(0.345, 4.08, 0.1, 0.02), i % 2 ? mm : mm2, [-1.6 + i * 0.355, 2.06, 0], hoja);
  for (const y of [0.75, 3.35]) mesh(caja(1.65, 0.16, 0.06, 0.02), mm2, [-0.89, y, 0.08], hoja);
  const chapa = grupo([-1.35, 2.0, 0.1], hoja); mesh(caja(0.5, 0.62, 0.07, 0.06), fierro, null, chapa);
  const llave = grupo([0, 0.02, 0.08], chapa); mesh(new THREE.TorusGeometry(0.13, 0.038, 10, 24), fierro, [0, 0.15, 0.06], llave); mesh(caja(0.07, 0.22, 0.07, 0.02), fierro, [0, -0.02, 0.05], llave);
  const cerrojo = grupo([-1.2, 2.55, 0.12], hoja); mesh(caja(0.85, 0.14, 0.1, 0.03), fierro, null, cerrojo);

  // ---------- ramas que se cierran (monte) ----------
  const ramas = [-1, 1].map(s => { const g = grupo(null, sc), cor = madera('#4a3c30', { rug: 0.95 }); cor.emissive.set(0x0a1620);
    for (let j = 0; j < 4; j++) { const y = 0.7 + j * 0.85; mesh(tubo([V(0, y - 0.3, 0), V(-s * 1.0, y + 0.25, 0.1 * j), V(-s * 2.25, y - 0.1 + 0.2 * (j % 2), 0.05)], t => 0.13 * (1 - t) + 0.025, 20, 7), cor, null, g);
      for (let i = 0; i < 26; i++) mesh(gHoja, mHojas[i % 3], [-s * (0.2 + 2.1 * R()), y + (R() - 0.4) * 0.8, (R() - 0.5) * 0.5], g, { r: [R() - 0.5, R() - 0.5, R() * 6], s: 1.2 + R() }); }
    return g; });

  // ---------- truco del charco: donde está el limpio, el reflejo muestra al Pombero ----------
  let truco = null, guarda = null;
  // solo en el reflejo: se lo aclara (piel, ala del sombrero) y se le prenden los ojos
  const ojR = [-1, 1].map(s => { const q = sprite(new THREE.Color(5, 3.6, 0.5), 1, pom.cab); q.position.set(s * 0.2, 0.05, 0.56); q.scale.set(0.27, 0.18, 1); q.visible = false; return q; });
  const matsPom = []; pom.g.traverse(m => { const x = m.material; if (x?.emissive && !matsPom.some(q => q.x === x)) matsPom.push({ x, e: x.emissive.clone(), paja: x.color.getHex() === 0xb8aa90, piel: !!x.userData.piel }); });
  set.reflejo.patio.alReflejar(() => { if (!truco) return; guarda = [coL.g.visible, pom.g.visible]; coL.g.visible = false; pom.g.visible = true; ojR.forEach(q => q.visible = true); pom.borde(3.4);
      matsPom.forEach(q => q.x.emissive.set(q.paja ? 0x80622c : q.piel ? 0x2a3620 : 0x0e1420)); pom.g.updateMatrixWorld(true); },
    () => { if (!truco || !guarda) return; [coL.g.visible, pom.g.visible] = guarda; guarda = null; ojR.forEach(q => q.visible = false); matsPom.forEach(q => q.x.emissive.copy(q.e)); });
  const trucoPom = (tg, { alto = 0, cabeza = 0, agache = 0.3, sienta = 0, esc = 0.6 } = {}) => { truco = true; pom.reposo(); pom.respirar(tg); pom.agachar(agache); pom.sentar(sienta); pom.sonreir(0.7); pom.ojos(1.3); pom.mirar(0, cabeza);
    pom.g.scale.setScalar(esc); pom.g.position.set(coL.g.position.x, coL.g.position.y - 0.3 * (1 - sienta) + alto, coL.g.position.z); pom.g.rotation.set(0, coL.g.rotation.y > 1 ? 0.15 : coL.g.rotation.y * 0.35, 0); };

  // ---------- ampliación: gruñido, ondas, vapor, huellas a la casa, huella mojada, relamida, ojo del limpio ----------
  const std = o => Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.6, ...o }), { userData: { sinRealce: true } });
  const extras = [];   // todo lo de acá se apaga en base()
  const extra = o => { o.visible = false; extras.push(o); return o; };
  // dientes y pelo del lomo erizado (embarrado)
  const mDiente = std({ color: 0xf4ecd8, emissive: 0x5a5448, roughness: 0.35 }), mEncia = std({ color: 0x35100c, roughness: 0.5 });
  const diente = (padre, p, r, h, abajo) => mesh(new THREE.ConeGeometry(r, h, 10), mDiente, p, padre, { r: [abajo ? 0 : PI, 0, 0], cast: false });
  const dArr = extra(grupo(null, coB.c)), dAba = extra(grupo(null, coB.mandibula));
  mesh(esfera(1, 20, 12), mEncia, [0, -0.092, 0.335], dArr, { s: [0.098, 0.03, 0.07], cast: false });
  for (const [x, h] of [[-0.078, 0.085], [-0.042, 0.042], [-0.014, 0.038], [0.014, 0.038], [0.042, 0.042], [0.078, 0.085]]) diente(dArr, [x, -0.108 - h * 0.35, 0.402 - Math.abs(x) * 0.45], 0.017, h, false);
  for (const [x, h] of [[-0.062, 0.062], [-0.028, 0.032], [0, 0.03], [0.028, 0.032], [0.062, 0.062]]) diente(dAba, [x, 0.012 + h * 0.3, 0.265 - Math.abs(x) * 0.4], 0.014, h, true);
  const lomo = extra(grupo(null, coB.torso)), mPua = std({ color: 0x24130a, roughness: 0.8, emissive: 0x0a0503 });
  { const Rp = azar(1271); for (let i = 0; i < 46; i++) { const u = i / 45, x = (Rp() - 0.5) * 0.3, h = 0.22 + 0.16 * Rp(); mesh(new THREE.ConeGeometry(0.035, h, 6), mPua, [x, 0.3 - Math.abs(x) * 0.5 - 0.06 * (2 * u - 1) ** 2, -0.45 + 0.8 * u], lomo, { r: [-0.5 - 0.3 * Rp(), 0, -x * 2.2] }); } }
  // ondas en un charco
  const ondas = [0, 1, 2].map(() => { const q = extra(mesh(new THREE.TorusGeometry(1, 0.012, 6, 64), new THREE.MeshBasicMaterial({ color: 0xb8e4ee, transparent: true, depthWrite: false }), null, sc, { cast: false, recv: false })); q.rotation.x = PI / 2; q.userData.noZ = true; return q; });
  const ondear = (tg, t0, p, r = 1.1) => ondas.forEach((q, i) => { const u = (tg - t0 - i * 0.28) / 1.1; q.visible = u > 0 && u < 1; q.position.set(...p); q.scale.setScalar(0.12 + r * u); q.material.opacity = 0.45 * (1 - u) * clamp(u * 6); });
  // vapor de la boca
  const vapor = [0, 1, 2, 3, 4].map(() => { const q = extra(new THREE.Sprite(new THREE.SpriteMaterial({ map: tsuave, color: 0xcfe8f4, transparent: true, depthWrite: false, fog: false }))); q.userData.noZ = true; q.renderOrder = 3; sc.add(q); return q; });
  const soplar = (tg, t0) => { const b = mundo(pu.cab, [0, -0.36, 0.56]); vapor.forEach((q, i) => { const u = (tg - t0 - i * 0.09) / 0.9; q.visible = u > 0 && u < 1; q.position.set(b.x + 0.04 * i - 0.08 + 0.18 * u, b.y - 0.02 + 0.22 * u * u, b.z + 0.1 + 0.45 * u); q.scale.setScalar(0.12 + 0.42 * u); q.material.opacity = 0.6 * (1 - u) * clamp(u * 5); }); };
  // barro en la yema del dedo y mano de Pulga (se guarda para volver los dedos a como estaban)
  const yema = pu.brazos[1].mano.dedos[1].at(-1);
  const barrito = extra(mesh(esfera(0.062, 14, 12), std({ color: 0x3a1a0a, roughness: 0.35 }), [0, 0, yema.userData.L - 0.015], yema, { s: [1.05, 0.9, 1.15], cast: false }));
  // huellas de los perros a la puerta de la casa
  const RUTA2 = [[-1.35, 3.75], [-1.2, 2.8], [-0.85, 1.85], [-0.45, 0.85], [-0.05, -0.2], [0.3, -1.3], [0.55, -2.4], [0.72, -3.5], [0.82, -4.55], [0.9, -5.55]];
  const hu2 = huellas(sc, RUTA2, { y: 0.03, tam: 0.85, sep: 0.15, barro: true }); extra(hu2.g);
  const verHuellas = (n, k = 0.75) => { hu2.g.visible = true; hu2.pasos.forEach((p, i) => { const u = clamp(n - i); p.visible = u > 0.01; p.scale.setScalar(0.85 * (1 + 0.3 * (1 - u))); p.luz(k * u * (n - i < 2 ? 1.3 : 0.75)); }); };
  // puerta del rancho (la maneja el set; en b10b se abre hacia adentro a mano)
  const hojaCasa = set.grupos.patio.children.find(o => o.isGroup && Math.abs(o.position.z + 6.2) < 0.01);
  const fondoCasa = set.grupos.patio.children.find(o => o.isMesh && Math.abs(o.position.z + 7.6) < 0.01);
  // huella mojada junto a la cama, gota y reflejo que pasa
  const moj = extra(grupo(null, sc)), PIE = [0.02, 0.075, -0.55];
  // charquito de borde irregular, apenas más oscuro que la estera
  const tCharco = textura(256, 256, c => { const r = azar(1273); c.clearRect(0, 0, 256, 256); c.filter = 'blur(2px)'; c.fillStyle = '#fff'; c.beginPath();
    for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283, q = i % 22 ? 66 + r() * 52 : 92, x = 128 + Math.cos(a) * q, y = 128 + Math.sin(a) * q; i ? c.quadraticCurveTo(128 + Math.cos(a - 0.14) * q * 1.08, 128 + Math.sin(a - 0.14) * q * 1.08, x, y) : c.moveTo(x, y); } c.fill();
    for (const [x, y, q] of [[30, 66, 9], [222, 190, 12], [206, 48, 6]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } });
  const charquito = mesh(new THREE.PlaneGeometry(1, 1), std({ color: 0x120e08, alphaMap: tCharco, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.55, depthWrite: false }), [PIE[0], PIE[1] - 0.008, PIE[2]], moj, { r: [-PI / 2, 0, 0.6], s: [0.72, 1.05, 1], cast: false });
  charquito.userData.noZ = true;
  const huM = huellas(moj, [[PIE[0], PIE[2]]], { y: PIE[1], tam: 1, sep: 0, barro: true }); huM.pasos[0].rotation.y = -1.9;
  const tSombrero = textura(256, 256, c => { c.clearRect(0, 0, 256, 256); c.filter = 'blur(5px)'; c.fillStyle = '#010304'; const el = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }; el(128, 112, 108, 30); el(128, 88, 52, 42); el(128, 158, 48, 48); el(128, 240, 84, 46); c.filter = 'blur(1px)'; c.fillStyle = '#ffd860'; el(108, 148, 9, 6); el(150, 148, 9, 6); });
  const reflejado = mesh(new THREE.PlaneGeometry(0.62, 0.62), Object.assign(new THREE.MeshBasicMaterial({ map: tSombrero, transparent: true, depthWrite: false }), { userData: { sinRealce: true } }), null, moj, { r: [-PI / 2, 0, 0], cast: false, recv: false }); reflejado.userData.noZ = true; reflejado.renderOrder = 6;
  const gota = extra(mesh(esfera(0.052, 20, 16), std({ color: 0xbfeaf4, emissive: 0x16363e, roughness: 0.05, transparent: true, opacity: 0.55 }), null, sc, { cast: false }));
  { const q = sprite(new THREE.Color(3, 3.4, 3.6), 1, gota); q.position.set(-0.018, 0.018, 0.05); q.scale.setScalar(0.05); }
  // sombra de la vela que se estira por la pared
  const tVela = textura(128, 512, c => { c.clearRect(0, 0, 128, 512); c.filter = 'blur(5px)'; c.fillStyle = '#000';
    c.beginPath(); c.moveTo(20, 512); c.quadraticCurveTo(44, 330, 46, 180); c.lineTo(82, 180); c.quadraticCurveTo(84, 330, 108, 512); c.fill();
    c.beginPath(); c.ellipse(64, 180, 20, 9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(64, 12); c.quadraticCurveTo(112, 130, 64, 170); c.quadraticCurveTo(22, 130, 64, 12); c.fill(); });
  const gVela = new THREE.PlaneGeometry(0.85, 2.6); gVela.translate(0, 1.3, 0);
  const sombraV = extra(mesh(gVela, Object.assign(new THREE.MeshBasicMaterial({ map: tVela, transparent: true, depthWrite: false }), { userData: { sinRealce: true } }), [-0.5, 1.15, -3.165], sc, { cast: false, recv: false })); sombraV.userData.noZ = true;
  // la manta se hunde (como si alguien se sentara)
  const manta = set.grupos.adentro.children.find(o => o.isMesh && o.geometry.attributes.position.count === 1681); // la de rayas (41×41)
  const sabana = set.grupos.adentro.children.find(o => o.isMesh && o.geometry.attributes.position.count === 1764 && Math.abs(o.position.y - 1.08) < 0.01);
  const sab2 = mesh(new THREE.BoxGeometry(2.7, 0.4, 2.16, 48, 1, 40), sabana.material, sabana.position.toArray(), set.grupos.adentro);   // con malla fina arriba, para poder hundirla
  const hondo = (x, z, k) => { const dx = x + 1.05, dz = z + 1.15, g = Math.exp(-(dx * dx / 0.16 + dz * dz / 0.22)); return k * 0.38 * g; };
  for (const m of [manta, sab2]) { m.material = m.material.clone(); m.material.vertexColors = true; m.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count * 3).fill(1), 3)); }
  const blandas = [manta, sab2].map(m => ({ m, p: m.geometry.attributes.position, o: m.geometry.attributes.position.array.slice() }));
  const hundir = k => { sabana.visible = k <= 0; sab2.visible = k > 0; blandas.forEach(({ m, p, o }) => { p.array.set(o); if (k > 0) for (let i = 0; i < p.count; i++) if (m === manta || p.getY(i) > 0) p.setY(i, p.getY(i) - hondo(p.getX(i) + m.position.x, p.getZ(i) + m.position.z, k)); p.needsUpdate = true;
    const c = m.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const h = 1 - 0.55 * clamp(hondo(p.getX(i) + m.position.x, p.getZ(i) + m.position.z, k) / 0.38); c.setXYZ(i, h, h, h); } c.needsUpdate = true; if (k > 0 || m === manta) m.geometry.computeVertexNormals(); }); };
  // lengua del limpio (relamida)
  const lengua = extra(mesh(esfera(1, 20, 14), std({ color: 0xe0727c, roughness: 0.35, emissive: 0x2a0a0c }), null, coL.c, { cast: false }));
  // UN ojo del limpio: amarillo, pupila en raya y un halo chico
  const ojoA = extra(grupo(null, coL.c));
  const iris = mesh(esfera(0.058, 20, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.5, 0.15), fog: false }), null, ojoA, { cast: false }); iris.userData.noZ = true;
  const pupila = mesh(esfera(1, 12, 10), new THREE.MeshBasicMaterial({ color: 0x0a0500, fog: false }), [0, 0, 0.056], ojoA, { s: [0.01, 0.038, 0.008], cast: false }); pupila.userData.noZ = true;
  const halo = sprite(new THREE.Color(1.6, 1.0, 0.1), 0.7, ojoA); halo.position.z = 0.06; halo.scale.setScalar(0.24);
  // faroles lejanos de b16b: el sendero y la ventana
  const brilloS = extra(sprite(new THREE.Color(0.25, 0.9, 1.0), 0.5)), brilloV = extra(sprite(new THREE.Color(1.5, 0.75, 0.2), 0.5));
  const VENT = V(3.35, 2.35, -5.8);
  // monte recortado enfrente de la casa (solo lo ve la cámara que mira desde adentro)
  const tMonte = textura(1024, 256, c => { const r = azar(1272); c.clearRect(0, 0, 1024, 256); c.fillStyle = '#fff'; c.fillRect(0, 180, 1024, 76); for (let i = 0; i < 260; i++) { c.beginPath(); c.arc(r() * 1024, 120 + r() * 90, 8 + r() * 34, 0, 7); c.fill(); } });
  const frente = extra(mesh(new THREE.PlaneGeometry(40, 7), Object.assign(new THREE.MeshBasicMaterial({ map: tMonte, color: 0x0a2428, alphaTest: 0.5, side: THREE.DoubleSide }), { userData: { sinRealce: true } }), [0, 2.9, 13], sc, { cast: false, recv: false }));
  const truco_ = (tg, o) => trucoPom(tg, { agache: 0.3, sienta: 1, cabeza: 0.15, esc: 0.68, ...o });

  // ---------- ayudas ----------
  let vg = 0, foco = null, W;
  const C = (p0, p1, l0, l1, k, f = 36, f1 = f) => { const e = avance(clamp(k)); foco = camara(cam, [{ p: p0, l: l0, f }, { p: p1, l: l1, f: f1 }], e); return foco; };
  const luz = (p, a, i = 9, color = 0xffd2b0) => ({ p, a, i, color });
  const rim = (p, i = 12, color = 0x9cc8ff) => ({ p, i, color });
  const sube = (a, t, d = 0.3) => suave(a - 0.04, a + d, t);
  // sacudida amortiguada desde a (un solo vaivén y asienta)
  const golpe = (a, t) => { const u = t - a; return u > 0 ? Math.sin(Math.min(u, 1.2) * 9) * Math.exp(-u * 4.5) * suave(0, 0.14, u) : 0; };
  const campana = (a, b, t) => Math.sin(PI * clamp((t - a) / (b - a))) ** 2;
  const ponerPu = (x, y, z, ry = 0) => { pu.g.visible = true; pu.g.position.set(x, y, z); pu.g.rotation.set(0, ry, 0); };
  const brazoPu = (i, p, curva = 0.45, codo = null, dir = null) => { const s = i ? 1 : -1; pu.brazos[i].poner(p, { curva, codo: codo || [s * 0.14, -0.08, -0.02], ...(dir ? { dir } : {}) }); };
  const poner = (co, x, y, z, ry = 0, t = vg) => { co.g.visible = true; co.g.position.set(x, y, z); co.g.rotation.set(0, ry, 0); co.respirar(t); };
  const dormir = (co, k = 1) => { co.ojos.forEach(o => o.abrir(1 - k)); co.cuello.rotation.x = 0.78 * k; co.cab.rotation.x -= 0.3 * k; co.cab.rotation.z += 0.32 * k; };
  // limpio en brazos: atravesado contra el pecho (cabeza hacia su +x), manos por debajo, sobre el pelo. Llamar con Pulga ya puesta
  function upa({ duerme = 1, manos = [true, true], baja = 0, tg = vg } = {}) {
    pu.g.updateMatrixWorld(true); const a = pu.g.rotation.y, p = mundo(pu.torso, [0.02, -0.21 - baja, 0.47]);
    poner(coL, p.x, p.y, p.z, a + PI / 2, tg); coL.orejas(-0.55 * duerme); dormir(coL, duerme);
    coL.cola.rotation.set(-1.9, 0, 0);
    if (manos[0]) brazoPu(0, [-0.34, 0.16 - baja, 0.7], 0.75, [-0.42, -0.2, 0.02], [0.8, 0.15, 0.35]);
    if (manos[1]) brazoPu(1, [0.36, 0.14 - baja, 0.7], 0.75, [0.42, -0.2, 0.02], [-0.8, 0.15, 0.35]);
  }
  const conFarol = (i, tg, k = 1) => { pu.g.updateMatrixWorld(true); const h = mundo(pu.brazos[i].mano.g, [0, -0.04, 0.08]); farol.g.visible = true; farol.g.position.copy(h); farol.encender(tg, k); return h; };
  // puntos sobre el brazo de Pulga (misma curva que la manga), en mundo
  const enBrazo = (i, u) => { const b = pu.brazos[i], [F, o] = b.args, H = b.H, c = H.clone().lerp(F, 0.5).add(V(...o.codo));
    const q = H.clone().multiplyScalar((1 - u) ** 2).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(F, u * u); pu.torso.updateWorldMatrix(true, false); return pu.torso.localToWorld(q); };

  // =================== mitades de la pantalla partida ===================
  const PA = () => T.lineas[17][0][1] - 0.06, PB = () => T.lineas[18][0][1] - 0.06, PF = () => T.lineas[19][0][1] - 0.06;
  // A: adentro de la casa. El limpio levanta la cabeza y la mira (ambiguo: sin brillo), más grande y con filo de luz
  const mirala = k => { coL.g.scale.setScalar(0.84); filo(true); coL.cuello.rotation.x = lerp(coL.cuello.rotation.x, -0.15, k); coL.cuello.rotation.y -= 0.75 * k; coL.cab.rotation.y -= 1.55 * k; coL.cab.rotation.x -= 0.06 * k; coL.cab.rotation.z += 0.22 * k; coL.ojos.forEach(o => o.mirar(-0.35 * k, 0.45 * k)); };
  function casa(tg) {
    truco = null; casaA.visible = true;
    const entra = W(17, 2), cierra = W(17, 5), llav = W(17, 13), el = W(17, 15), fin = PF();
    if (tg < fin) {
      const cerr = suave(cierra - 0.15, cierra + 0.45, tg), t0 = PA();
      hoja.rotation.y = 1.9 * (1 - cerr); hoja.position.x = 2.64; llave.rotation.z = -1.9 * ant(llav - 0.1, llav + 0.4, tg); cerrojo.position.x = -1.2 + 0.36 * ant(llav + 0.1, llav + 0.45, tg);
      chapa.scale.setScalar(1 + 0.5 * campana(llav - 0.1, llav + 0.7, tg));
      ponerPu(0, 0, 0, 0); caminar(pu, tg, { desde: [1.5, 0, -2.5], hasta: [0.25, 0, -0.5], t0: t0 - 0.1, t1: entra + 0.8 });
      pu.g.rotation.y = lerp(pu.g.rotation.y, 0.12, suave(entra + 0.8, entra + 1.7, tg)); vivo(pu, tg, { semilla: 6, cuanto: 0.4 });
      const susto = sube(llav, tg, 0.2); caraEn(pu, tg - t0, [[0, 'preocupada'], [llav - t0, 'sorpresa', { dur: 0.15 }], [llav + 0.8 - t0, 'miedo']], { mira: [0.55 * susto * (1 - sube(el, tg)), 0.05] });
      pu.cab.rotation.y += 0.55 * susto * (1 - sube(el - 0.1, tg)); pu.cab.rotation.x += 0.08 * golpe(llav, tg);
      const ab = sube(el, tg, 0.35); upa({ duerme: 1 - ab, tg, baja: 0.32 }); mirala(ab);
      C([0.55, 2.55, 8.9], [0.45, 2.4, 7.7], [0.55, 1.95, -0.8], [0.45, 1.85, -0.6], (tg - t0) / (fin - t0 + 0.2), 36);
    } else {
      const u = tg - fin; hoja.rotation.y = 0; llave.rotation.z = 0; cerrojo.position.x = -1.2;
      ponerPu(0.35, 0, -1.75, 0.35); vivo(pu, tg, { semilla: 6, cuanto: 0.5 });
      const duda = pista(u, [[0, 0], [0.5, 1], [1.6, 1], [2.2, 0.55], [2.9, 1], [4, 0.9]]);
      upa({ duerme: 0, manos: [true, false], tg, baja: 0.32 }); coL.cara('neutra'); mirala(1);
      // mano derecha en el cerrojo
      pu.g.updateMatrixWorld(true); const c = pu.torso.worldToLocal(V(1.22, 2.02 + 0.03 * Math.sin(u * 2), -2.6));
      brazoPu(1, [lerp(0.55, c.x, duda), lerp(0.2, c.y, duda), lerp(0.4, c.z, duda)], 0.5, [0.3, -0.15, 0.1]);
      caraEn(pu, u, [[0, 'preocupada'], [1.5, 'trago'], [2.4, 'preocupada'], [fin < tg ? T.total - fin - 0.8 : 9, 'miedo']], { mira: [pista(u, [[0, 0.5], [1.3, 0.5], [1.8, -0.35], [3.2, -0.35], [3.6, 0.3]]), -0.1] });
      pu.cab.rotation.y += pista(u, [[0, 0.3], [1.4, 0.3], [1.9, -0.25], [3.2, -0.25], [3.7, 0.15]]);
      const ult = sube(T.total - 1.45, tg, 0.45);
      C([0.39, 2.5, 7.0], [0.61, 2.3, 6.2], [0.39, 1.95, -1.9], [0.46, 1.95, -1.9], u / (T.total - fin + 0.1), 36);
      ojosEnPantalla(0, -0.74, 0.1, cam.position.distanceTo(V(-0.6, 2.6, -2.45)), ult * 1.15);
    }
    return { lugar: 'adentro', expo: 0.95, apert: 1.0, corte: 0.22, luzCara: luz([-1.5, 3.8, 4], [0.3, 2, -0.8], 10, 0xffd8b0), borde: [rim([-2.6, 3.4, -2.2], 9, 0xffa850), rim([2.8, 3.6, -1.6], 9)] };
  }
  // B: el monte
  function selva(tg) {
    truco = null; casaA.visible = false;
    const t0 = PB(), fin = PF(), mon = W(18, 4), emb = W(18, 7), vuel = W(18, 12);
    if (tg >= t0 && tg < fin) {
      const u = tg - t0, z = -7.5 + 1.35 * u;
      ponerPu(0, 0, 0, 0); caminar(pu, tg, { desde: [0.45, 0, -8.6], hasta: [0.45, 0, -8.6 + 1.45 * (fin - t0 + 0.4)], t0: t0 - 0.3, t1: fin + 0.4, zancada: 1.0, brio: 0.75 });
      caraEn(pu, u, [[0, 'preocupada'], [emb - t0, 'miedo'], [vuel - t0, 'sorpresa', { dur: 0.15 }]], { mira: [-0.2, -0.1] });
      const zz = pu.g.position.z;
      coB.g.visible = true; trotar(coB, tg, { desde: [-0.5, 0, -7.1], hasta: [-0.5, 0, -7.1 + 1.45 * (fin - t0 + 0.4)], t0: t0 - 0.3, t1: fin + 0.4 }); coB.respirar(tg); coB.boca(0.35); coB.g.scale.setScalar(0.86);
      const mira = ant(emb - 0.12, emb + 0.35, tg) * (1 - sube(vuel + 0.1, tg)); coB.cab.rotation.y += 2.0 * mira; coB.cuello.rotation.y = 0.5 * mira; coB.cab.rotation.z += 0.2 * mira; coB.cuello.rotation.x -= 0.2 * mira;
      const cierra = suave(vuel - 0.2, vuel + 0.5, tg);
      ramas.forEach((g, i) => { const s = i ? 1 : -1; g.visible = true; g.position.set(s * (2.0 + 1.8 * (1 - cierra)) + 0.1 * s, 0, zz - 2.2 - 0.6 * cierra); g.rotation.y = s * 0.55 * (1 - cierra); g.rotation.z = s * 0.06 * golpe(vuel + 0.5, tg); });
      C([0.3, 1.9, -8.6 + 8.7], [-0.15, 2.0, -8.6 + 8.6 + 1.45 * (fin - t0)], [0, 1.5, -8.6 + 0.6], [0, 1.5, -8.6 + 0.6 + 1.45 * (fin - t0)], u / (fin - t0), 46);
      foco = V(0, 1.5, zz);
    } else {
      const u = tg - (tg < t0 ? PA() : fin), ult = sube(T.total - 1.6, tg, 0.5);
      ponerPu(0.5, 0, -1.0, -0.15); vivo(pu, tg, { semilla: 7, cuanto: 0.6 });
      caraEn(pu, u, [[0, 'preocupada'], [1.4, 'trago'], [2.4, 'preocupada'], [tg < t0 ? 9 : T.total - fin - 0.8, 'miedo']], { mira: [pista(u, [[0, -0.45], [1.6, -0.45], [2.1, 0.3], [3, -0.4]]), -0.1] });
      pu.cab.rotation.y += pista(u, [[0, -0.3], [1.6, -0.3], [2.2, 0.15], [3.1, -0.3]]);
      const ladra = campana(1.0, 1.45, u) + campana(2.6, 3.05, u) + (tg < t0 ? 0 : campana(4.0, 4.4, u));
      const va = tg < t0 ? 0 : pista(u, [[0, 0], [1, 0], [2, -0.35], [3, 0], [4, -0.2]]);
      poner(coB, -0.66, 0, 0.1 + va, 0.35 - 0.3 * ladra, tg); coB.g.scale.setScalar(0.86); coB.cara('neutra'); coB.boca(0.8 * ladra); coB.cab.rotation.x -= 0.35 * ladra; coB.g.position.y = 0.16 * ladra; coB.menear(tg, 0.5);
      C([0.4, 2.25, 8.2], [-0.2, 2.0, 7.2], [0, 1.55, -0.6], [-0.05, 1.5, -0.5], u / 5.5, 46);
      if (tg >= fin) ojosEnPantalla(1, 0.74, 0.22, 8.6, ult * 1.6);
    }
    return { lugar: 'monte', expo: 1.25, apert: 1.1, corte: 0.205, luciernagas: 0.6, luzCara: luz([2, 4.5, cam.position.z - 2], [0, 1.5, cam.position.z - 8], 14, 0xcfe4ff), borde: [rim([-2.2, 3.2, cam.position.z - 11], 15), rim([2.4, 3, cam.position.z - 9], 12, 0xffc890)] };
  }
  const OPC = { tipo: 'opciones', a: 'ENTRA A LA CASA', ra: 'con el limpio', b: 'CORRE AL MONTE', rb: 'con el embarrado' };
  const partida = (tg, activa, cuenta = null) => ({ ...casa(tg), mitadB: 'B', subHasta: 0, ov: [{ ...OPC, activa, cuenta, de: 5 }] });

  // =================== TOMAS ===================
  const P = [0.3, 0, 3.1];
  const tomas = [
    // cuadro 0: Pulga con su perro dormido, la masa oscura que ya viene y el reflejo en el charco
    { id: 'a0', en: [0, 0], foto: 0.03, pose: ({ t, k, tg, d, at }) => { const mat = at(0, 5), gira = at(0, 7);
        ponerPu(...P); vivo(pu, tg, { semilla: 1, cuanto: 0.4 });
        const g = ant(gira - 0.05, gira + 0.5, tg);
        caraEn(pu, t, [[-9, 'neutra'], [mat - 0.05, 'preocupada'], [gira + 0.15, 'miedo']], { mira: [-0.55 * sube(gira, tg), -0.25 * (1 - sube(gira, tg))] });
        pu.cab.rotation.x += 0.14 * (1 - g); pu.cab.rotation.y += 0.05 - 0.85 * g; pu.cab.rotation.z += 0.1 * (1 - g); pu.torso.rotation.y -= 0.14 * g;
        upa({ tg }); trucoPom(tg);
        coS.g.visible = true; trotar(coS, tg, { desde: [-3.3, 0, -4.6], hasta: [-1.45, 0, 1.5], t0: -0.6, t1: d + 0.35, zancada: 0.9 }); coS.g.scale.setScalar(1.55); coS.g.rotation.y = 0.33; coS.g.position.y += 0.34 * Math.sin(tg * 6.8) ** 2; coS.g.rotation.z = 0.07 * Math.sin(tg * 6.8); coS.boca(0.55); coS.cuello.rotation.x += 0.25; coS.cab.rotation.x -= 0.25;
        agitar(tg, mat, 1.0); reventar(tg, -0.25, [-2.5, 1.3, -1.4], 0.8);
        C([0.55, 3.55, 11.9], [0.3, 3.35, 10.7], [-0.15, 0.9, 3.4], [-0.1, 0.95, 3.4], k, 39);
        return { lugar: 'patio', expo: 1.12, apert: 0.7, foco: cam.position.distanceTo(V(0.3, 1.6, 3.4)), sub: 0.575, ov: [{ tipo: 'gancho' }], luzCara: luz([2.2, 4, 7.5], [0.3, 1.8, 3.2], 9, 0xe8e4ff), borde: [rim([-3.4, 3.2, -1.4], 26), rim([2.4, 3.4, 1.4], 11, 0xffb060)] }; } },
    // por encima del hombro hacia el sendero negro
    { id: 'a0b', en: [0, 6], foto: 0.75, pose: ({ t, k, tg, d, at }) => { const lad = at(0, 9), mon = at(0, 12);
        ponerPu(...P, -2.05); vivo(pu, tg, { semilla: 2, cuanto: 0.5 }); caraEn(pu, t, [[0, 'miedo']]); pu.torso.rotation.x -= 0.14 * sube(lad, tg, 0.2); pu.cab.rotation.y += 0.12 * golpe(lad, tg); upa({ tg });
        const enc = ant(lad - 0.1, lad + 0.25, tg), salta = suave(lad - 0.02, lad + 0.72, tg), dos = suave(mon - 0.15, mon + 0.7, tg);
        const x = lerp(-4.7, -3.6, salta) + 0.7 * dos;
        poner(coS, x, 0.85 * Math.sin(PI * salta) ** 2 + 0.45 * Math.sin(PI * dos) ** 2, 0.1 + 0.5 * salta + 0.4 * dos, 1.1, tg); coS.g.scale.setScalar(1.7); coS.cuello.rotation.x = 0.35 - 0.3 * salta; coS.boca(0.8 * salta); coS.traseras.forEach(q => q.rotation.x = 0.7 * Math.sin(PI * salta));
        ojS.forEach(o => o.scale.setScalar(clamp(enc, 0.05, 1.3) * (1 + 0.5 * campana(lad, lad + 0.6, tg))));
        agitar(tg, mon - 0.08, 1.3); reventar(tg, mon - 0.05, [-3.6, 1.6, 0.4], 1);
        C([4.5, 4.0, 3.4], [3.6, 3.55, 3.0], [-2.6, 1.2, 1.2], [-3.0, 1.2, 1.0], k, 42);
        return { lugar: 'patio', expo: 1.2, apert: 1.6, foco: cam.position.distanceTo(V(x, 1.5, 0.5)), luzCara: luz([1, 4, 5], [-4, 1, 0], 7, 0xa8d0ff), borde: [rim([-4.6, 3, -2], 18), rim([1.6, 3.2, 1], 9, 0xffb060)] }; } },
    // a ras del piso: el embarrado sale disparado
    { id: 'a1a', en: [1, 0], foto: 0.6, pose: ({ t, k, tg, d, at }) => { const salta = at(1, 3), frena = at(1, 4);
        ponerPu(...P, -0.4); vivo(pu, tg, { semilla: 3, cuanto: 0.6 }); caraEn(pu, t, [[0, 'sorpresa'], [frena - W.t0, 'preocupada']], { mira: [-0.45, -0.3] }); pu.cab.rotation.y -= 0.25; upa({ tg, duerme: 1 });
        coB.g.visible = true; trotar(coB, tg, { desde: [-3.3, 0, 0.6], hasta: [-0.5, 0, 6.0], t0: W.t0 - 0.35, t1: frena + 0.35, zancada: 0.75 });
        const s = clamp((tg - salta + 0.1) / (frena - salta + 0.05)), alto = 0.75 * Math.sin(PI * suave(0, 1, s)) ** 1.6, pat = sube(frena, tg, 0.4) * (1 - suave(frena + 0.55, frena + 1.0, tg));
        coB.g.position.y += alto; coB.g.rotation.order = 'YXZ'; coB.g.rotation.x = -0.4 * Math.sin(2 * PI * suave(0, 1, s)) * 0.5 - 0.2 * pat; coB.traseras.forEach(q => q.rotation.x += 0.5 * Math.sin(PI * suave(0, 1, s)) ** 2 - 0.55 * pat); coB.cuello.rotation.x += 0.3 * pat; coB.boca(0.75); coB.respirar(tg); coB.cab.rotation.z += 0.18 * golpe(frena + 0.3, tg);
        salpicar(tg, W.t0 + 0.12, [-2.3, 0.05, 2.5], 0.9, 45, 45); salpicar(tg, frena - 0.02, [-0.5, 0.05, 5.7], 1.25);
        C([0.9, 0.55, 10.8], [0.45, 0.75, 9.7], [-0.6, 1.1, 3.5], [-0.15, 0.95, 4.4], k, 40);
        return { lugar: 'patio', expo: 1.2, apert: 1.4, foco: cam.position.distanceTo(coB.g.position), sub: 0.8, luzCara: luz([1.5, 3, 9], [coB.g.position.x, 0.8, coB.g.position.z], 10, 0xdfe8ff), borde: [rim([-3.4, 2.6, 1], 16), rim([2, 2, 4], 9, 0xffb060)] }; } },
    // el mismo collar rojo: el foco pasa de uno al otro
    { id: 'a1b', en: [1, 5], foto: 0.55, pose: ({ t, k, tg, at }) => { const col = at(1, 8), rojo = at(1, 9);
        ponerPu(0.15, 0, 3.1, -0.15); vivo(pu, tg, { semilla: 4, cuanto: 0.4 }); caraEn(pu, t, [[0, 'preocupada']], { mira: [-0.3, -0.35] }); pu.cab.rotation.x += 0.1; upa({ tg }); coL.cab.rotation.y -= 1.0; coL.g.position.y += 0.04;
        const jad = 0.45 + 0.4 * Math.max(0, Math.sin(tg * 9)); poner(coB, -0.55, 0, 4.7, 0.55, tg); coB.cara('neutra', [0.05, 0.1]); coB.boca(jad * 0.75); coB.cab.rotation.x -= 0.1 + 0.03 * Math.sin(tg * 9); coB.cuello.rotation.x = -0.06; coB.cab.rotation.z += 0.3 * ant(rojo - 0.1, rojo + 0.3, tg);
        const e = suave(W.t0, rojo + 0.2, tg);
        C([0.45, 1.15, 8.7], [0.1, 1.35, 8.0], [-0.32, 0.9, 4.8], [-0.28, 1.02, 4.75], k, 29);
        const dM = cam.position.distanceTo(V(-0.35, 0.8, 5.0)), dL = cam.position.distanceTo(V(0.45, 1.15, 3.6)), pasa = suave(col - 0.1, col + 0.25, tg) * (1 - suave(rojo + 0.05, rojo + 0.3, tg));
        return { lugar: 'patio', expo: 1.18, apert: 2.6, foco: lerp(dM, dL, pasa), sub: 0.8, luzCara: luz([1, 2.6, 7.6], [-0.4, 0.9, 4.9], 7, 0xfff0e0), borde: [rim([-2.2, 2.2, 3.6], 9), rim([2.2, 2.6, 2.4], 10, 0xffb060)] }; } },
    // plano simétrico, giro lento
    { id: 'a2a', en: [2, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const perro = at(2, 7);
        const s0 = suave(perro - 0.15, perro + 0.25, tg), s1 = suave(perro + 0.2, perro + 0.6, tg), D = 0.22 * (s0 + s1), atras = D / 0.44;
        ponerPu(0.3, 0, 3.15 - D); vivo(pu, tg, { semilla: 5, cuanto: 0.5 });
        [s0, s1].forEach((q, i) => pu.patas[i].poner(D - 0.44 * q, 0.14 * Math.sin(PI * q), 0, 0)); pu.torso.rotation.x -= 0.14 * campana(perro - 0.15, perro + 0.7, tg);
        caraEn(pu, t, [[0, 'preocupada'], [perro - W.t0, 'miedo', { dur: 0.15 }]], { mira: [pista(t, [[0, 0.5], [0.5, 0.5], [0.8, -0.1]]), -0.4] }); pu.cab.rotation.x += 0.14; pu.cab.rotation.y += pista(t, [[0, 0.22], [0.55, 0.22], [1.0, -0.05]]); upa({ tg });
        poner(coB, -0.3, 0, 4.4, 0.55, tg); coB.sentado(1); coB.cara('neutra', [0.1, 0.1]); coB.menear(tg, 0.4);
        const vuelve = suave(perro - 0.25, perro + 0.45, tg); coB.cab.rotation.y += lerp(0.75, -0.35, vuelve); coB.cab.rotation.x -= lerp(0.3, 0.08, vuelve); coB.cuello.rotation.x = -0.12; coB.cab.rotation.z -= 0.18 * vuelve;
        const a = lerp(-0.42, 0.38, avance(k)), r = lerp(8.3, 7.4, k);
        cam.position.set(0.3 + Math.sin(a) * r, 3.9, 3.4 + Math.cos(a) * r); foco = V(0.3, 1.25, 3.4); cam.fov = 36; cam.lookAt(foco);
        return { lugar: 'patio', expo: 1.15, apert: 1.3, sub: 0.8, luzCara: luz([1.5, 4.5, 8], [0.3, 1.8, 3], 9, 0xe8e4ff), borde: [rim([-2.8, 3.4, 1], 14), rim([3.2, 3, 1.4], 11, 0xffb060)] }; } },
    // mira a cámara: elegís vos
    { id: 'a2b', en: [2, 8], foto: 0.85, pose: ({ t, k, tg, at }) => { const el = at(2, 11), vos = at(2, 12);
        ponerPu(...P); vivo(pu, tg, { semilla: 6, cuanto: 0.3 });
        const aprieta = ant(vos, vos + 0.45, tg);
        caraEn(pu, t, [[0, 'preocupada'], [el - W.t0 - 0.05, 'sorpresa', { dur: 0.15 }], [vos - W.t0 + 0.05, 'trago'], [vos - W.t0 + 0.6, 'miedo']]);
        pu.cab.rotation.x += 0.05 * golpe(el, tg) + 0.12 * campana(vos, vos + 0.55, tg); pu.torso.rotation.x += 0.07 * aprieta;
        upa({ tg, baja: -0.07 * aprieta }); coL.g.position.z -= 0.06 * aprieta;
        const e = suave(W.t0, el + 0.25, tg);
        C([0.75, 2.45, 9.0], [0.34, 2.2, 6.6 - 0.25 * sube(vos, tg, 0.6)], [0.3, 1.7, 3.1], [0.3, 1.92, 3.1], 0.7 * e + 0.3 * k, 34);
        return { lugar: 'patio', expo: 1.15, apert: 2.4, sub: 0.79, ov: tg >= el ? [{ tipo: 'grande', txt: 'ELEGÍS VOS' }] : [], luzCara: luz([1.4, 3.4, 7], [0.3, 2.1, 3.2], 7, 0xfff0e4), borde: [rim([-2.2, 3.2, 1.6], 12), rim([2.6, 2.8, 1.8], 11, 0xffb060)] }; } },
    // muerde la botamanga y tira hacia el monte
    { id: 'a3a', en: [3, 0], foto: 0.75, pose: ({ t, k, tg, at }) => { const tir = at(3, 3), pij = at(3, 5);
        const tiron = ant(tir - 0.12, tir + 0.35, tg), cae = suave(pij - 0.2, pij + 0.12, tg), paso = suave(pij - 0.08, pij + 0.3, tg), alza = campana(pij - 0.08, pij + 0.32, tg);
        // gira apenas hacia el perro: el paso del tropezón es hacia adelante suyo; el otro pie queda clavado
        const RY = -0.7, D = 0.36 * suave(pij - 0.12, pij + 0.4, tg);
        ponerPu(0.55 + Math.sin(RY) * D, 0, 3.1 + Math.cos(RY) * D, RY); vivo(pu, tg, { semilla: 7, cuanto: 0.4 });
        const dy = -0.07 * campana(pij, pij + 0.6, tg); pu.g.position.y += dy;
        pu.patas[0].poner(0.72 * paso - D + 0.05 * tiron * (1 - paso), 0.2 * alza, -0.5 * alza, dy); pu.patas[1].poner(-D, 0, 0, dy);
        pu.torso.rotation.z += 0.13 * tiron * (1 - 0.4 * cae) + 0.1 * campana(pij - 0.15, pij + 0.7, tg); pu.torso.rotation.x += 0.08 * tiron + 0.24 * cae - 0.09 * suave(pij + 0.35, pij + 0.8, tg);
        pu.cab.rotation.z -= 0.14 * golpe(pij, tg);
        caraEn(pu, t, [[0, 'preocupada'], [tir - W.t0, 'sorpresa', { dur: 0.15 }], [pij - W.t0 + 0.45, 'miedo']], { mira: [-0.45, -0.45] }); pu.cab.rotation.x += 0.2 - 0.12 * cae; pu.cab.rotation.y += 0.25; upa({ tg }); coL.g.position.y += 0.05 * golpe(pij, tg);
        pu.g.updateMatrixWorld(true); const pie = mundo(pu.patas[0].pie, [0, 0.14, 0]);
        poner(coB, -1.2, 0, 3.55, PI / 2 - 0.3, tg); coB.olfatear(0.78); coB.cab.rotation.x += 0.1; coB.boca(0.16, false); coB.serio(); coB.orejas(-0.6); coB.menear(tg * 0.6, 0.3);
        coB.traseras.forEach(q => q.rotation.x = 0.25 + 0.3 * tiron); coB.cab.rotation.z += 0.12 * golpe(tir, tg) + 0.1 * golpe(pij, tg);
        coB.g.updateMatrixWorld(true); let boca = mundo(coB.c, [0, -0.13, 0.5]);
        // la boca se va para atrás: la tela se estira y se afina
        const meta = V(0.02 - 0.42 * tiron - 0.2 * suave(pij - 0.15, pij + 0.3, tg), boca.y, pie.z + 0.3);
        coB.g.position.x += meta.x - boca.x; coB.g.position.z += meta.z - boca.z; boca = meta; coB.g.rotation.x = -0.1 * tiron;
        const A = V(pie.x - 0.06, pie.y + 0.1, pie.z);
        tela.visible = true; tela.geometry.dispose(); const medio = A.clone().lerp(boca, 0.5); medio.y -= 0.16 * (1 - tiron);
        tela.geometry = tubo([A, medio, boca], u => lerp(0.17, 0.05, Math.min(1, u * 1.5)) * (1 - 0.2 * tiron * Math.sin(PI * u)), 20, 12);
        C([-1.1, 1.8, 10.9], [-0.4, 1.5, 10.1], [-0.3, 1.3, 3.4], [-0.45, 1.15, 3.5], k, 35);
        return { lugar: 'patio', expo: 1.15, apert: 1.4, sub: 0.82, luzCara: luz([-1.5, 3, 7], [-0.4, 1.2, 3.3], 9, 0xe8e4ff), borde: [rim([-3.4, 2.8, 1.6], 14), rim([2.6, 3, 1.6], 11, 0xffb060)] }; } },
    // el limpio dormido: una oreja; el del charco levanta la cabeza
    { id: 'a3b', en: [3, 6], foto: 0.85, pose: ({ t, k, tg, d, at }) => { const sig = at(3, 8), dor = at(3, 9);
        ponerPu(...P); vivo(pu, tg, { semilla: 8, cuanto: 0.3 }); caraEn(pu, t, [[0, 'preocupada']], { mira: [0.25, -0.4] }); pu.cab.rotation.x += 0.18; upa({ tg });
        orL.rotation.z += 0.75 * golpe(sig - 0.05, tg) - 0.5 * campana(sig - 0.05, sig + 0.6, tg); orL.rotation.x += 0.4 * golpe(sig + 0.1, tg);
        const lev = ant(dor - 0.2, dor + 0.35, tg); trucoPom(tg, { cabeza: lerp(-0.55, 0.4, lev), agache: lerp(0.55, 0.15, lev) });
        C([0.75, 2.75, 9.7], [1.0, 2.95, 10.8], [0.35, 0.5, 3.6], [0.35, 0.45, 3.6], k, 29);
        return { lugar: 'patio', expo: 1.18, apert: 1.3, foco: cam.position.distanceTo(V(0.5, 1.2, 3.6)), sub: 0.58, luzCara: luz([2, 3.5, 7], [0.4, 1.1, 3.6], 7, 0xfff0e4), borde: [rim([-2.4, 2.6, 2], 14), rim([2.8, 1.4, 4.6], 9, 0xffb060)] }; } },
    // el dedo baja al hocico helado
    { id: 'b4a', en: [4, 0], foto: 0.72, pose: ({ t, k, tg, at }) => { const toca = at(4, 3), tiene = at(4, 6);
        ponerPu(...P); vivo(pu, tg, { semilla: 21, cuanto: 0.2 }); pu.cab.rotation.x += 0.2; caraEn(pu, t, [[0, 'concentrada'], [tiene - W.t0 + 0.2, 'sorpresa', { dur: 0.2 }]], { mira: [0.4, -0.45] });
        upa({ tg, manos: [true, false] }); coL.cab.rotation.y -= 0.55; pu.g.updateMatrixWorld(true);
        const nariz = mundo(coL.c, [0, 0.04, 0.43]), baja = suave(W.t0, toca + 0.05, tg), pica = campana(toca - 0.02, toca + 0.42, tg);
        const punta = V(nariz.x + 0.06 + 0.3 * (1 - baja), nariz.y - 0.02 + 0.5 * (1 - baja) - 0.025 * pica, nariz.z + 0.05);
        const dir = V(-0.9, -0.4, -0.1).normalize(), H = pu.torso.worldToLocal(punta.clone().addScaledVector(dir, -0.24));
        pu.brazos[1].poner([H.x, H.y, H.z], { curva: 1.5, indice: 0.08, codo: [0.25, 0.1, -0.05], dir: dir.toArray() });
        const mueve = golpe(tiene, tg) + 0.6 * golpe(tiene + 0.35, tg); coL.c.position.y += 0.022 * mueve; coL.c.rotation.z += 0.09 * mueve; coL.cab.rotation.x -= 0.1 * mueve;
        truco_(tg, { sienta: 0, esc: 0.6 });
        C([nariz.x + 1.0, nariz.y + 0.75, nariz.z + 3.6], [nariz.x + 0.5, nariz.y + 0.45, nariz.z + 2.5], [nariz.x, nariz.y + 0.12, nariz.z], [nariz.x, nariz.y + 0.07, nariz.z], k, 30);
        return { lugar: 'patio', expo: 1.15, apert: 3.0, foco: cam.position.distanceTo(nariz), sub: 0.8, luzCara: luz([nariz.x + 1.5, 3.2, nariz.z + 3], nariz.toArray(), 5, 0xfff0e4), borde: [rim([-2.2, 2.8, 2], 12), rim([2.8, 2.2, 2.6], 10, 0xffb060)] }; } },
    // está helado: vapor y la yema con barro
    { id: 'b4b', en: [4, 9], foto: 0.85, pose: ({ t, k, tg, at }) => { const hel = at(4, 10), bar = at(4, 13);
        const saca = ant(hel - 0.12, hel + 0.2, tg), ve = suave(bar - 0.4, bar + 0.05, tg);
        ponerPu(...P); vivo(pu, tg, { semilla: 22, cuanto: 0.3 }); upa({ tg, manos: [true, false] }); coL.cab.rotation.y -= 0.3;
        pu.torso.rotation.x -= 0.1 * saca * (1 - ve); pu.cab.rotation.x += 0.22 - 0.12 * saca * (1 - ve) + 0.04 * ve; pu.cab.rotation.y += 0.3 * ve; pu.cab.rotation.z += 0.08 * golpe(hel, tg);
        caraEn(pu, t, [[0, 'preocupada'], [hel - W.t0, 'sorpresa', { dur: 0.12 }], [hel - W.t0 + 0.6, 'trago'], [bar - W.t0, 'atonita', { dur: 0.2 }]], { mira: [0.5 * ve, -0.45 + 0.2 * ve] });
        pu.g.updateMatrixWorld(true); const q = clamp(saca);
        const a = V(0.36, 0.12, 0.88), b = V(0.36, 0.62, 0.95), H = a.lerp(b, q); H.x -= 0.05 * ve;
        pu.brazos[1].poner([H.x, H.y, H.z], { curva: 1.5, indice: 0.05, codo: [0.3, -0.1, 0.05], dir: [lerp(-0.4, -0.3, q), lerp(-0.6, 0.9, q), lerp(0.3, 0.3, q)] });
        barrito.visible = tg > hel - 0.1;
        soplar(tg, hel + 0.08); truco_(tg, { sienta: 0, esc: 0.6 });
        C([1.55, 1.35, 8.2], [1.15, 1.55, 7.3], [0.45, 1.9, 3.3], [0.45, 1.95, 3.3], k, 32);
        return { lugar: 'patio', expo: 1.18, apert: 2.2, foco: cam.position.distanceTo(V(0.35, 2.0, 3.6)), sub: 0.82, luzCara: luz([0.2, 1.0, 7], [0.4, 2.1, 3.3], 7, 0xdce8ff), borde: [rim([-2.4, 3.4, 1.6], 16), rim([2.8, 3.0, 2.2], 11, 0xffb060)] }; } },
    // ¡Coco! contrapicado
    { id: 'a4a', en: [5, 0], foto: 0.74, pose: ({ t, k, tg, at }) => { const co_ = at(5, 2);
        ponerPu(...P); vivo(pu, tg, { semilla: 9, cuanto: 0.4 });
        const toma_ = campana(co_ - 0.45, co_ - 0.02, tg), grita = sube(co_, tg, 0.14) * (1 - suave(co_ + 0.45, co_ + 0.75, tg));
        caraEn(pu, t, [[0, 'preocupada'], [co_ - 0.3 - W.t0, 'bocanada', { dur: 0.15 }], [co_ - 0.02 - W.t0, 'grito', { dur: 0.1 }], [co_ + 0.55 - W.t0, 'preocupada']]); 
        pu.cab.rotation.x += 0.12 * toma_ - 0.3 * grita; pu.torso.rotation.x += 0.06 * toma_ - 0.13 * grita; upa({ tg });
        agitar(tg, co_ + 0.15, 0.9); reventar(tg, co_ + 0.12, [-2.2, 2.2, 0.4], 0.7);
        C([1.7, 0.8, 8.2], [0.9, 0.9, 7.1], [0.3, 2.0, 3.1], [0.3, 2.05, 3.1], k, 38);
        return { lugar: 'patio', expo: 1.15, apert: 2.0, sub: 0.8, luzCara: luz([1.6, 1.2, 7], [0.3, 2.2, 3.2], 7, 0xffe8d8), borde: [rim([-2.4, 3.8, 1.2], 14), rim([2.8, 3.4, 1.4], 11, 0xffb060)] }; } },
    // los dos levantan la cabeza a la vez
    { id: 'a4b', en: [5, 3], foto: 0.9, pose: ({ t, k, tg, at }) => { const lev = at(5, 6), vez = at(5, 11);
        const a = ant(lev - 0.1, lev + 0.4, tg), inc = ant(vez - 0.12, vez + 0.3, tg);
        ponerPu(...P); vivo(pu, tg, { semilla: 10, cuanto: 0.4 }); caraEn(pu, t, [[0, 'preocupada'], [lev - W.t0 + 0.2, 'sorpresa', { dur: 0.15 }], [vez - W.t0 + 0.15, 'miedo']], { mira: [pista(tg - lev, [[0.2, -0.5], [0.5, 0.45], [0.9, -0.5]]), -0.4] }); pu.cab.rotation.x += 0.2;
        upa({ tg, duerme: 1 - sube(lev, tg, 0.2) }); poner(coB, -0.66, 0, 4.35, 0.38, tg); coB.sentado(1);
        for (const [co, s] of [[coL, -1], [coB, 1]]) { co.cara('neutra', [0.15 * s, 0.25]); if (co === coL && a < 0.5) co.ojos.forEach(o => o.abrir(sube(lev, tg, 0.2)));
          co.cuello.rotation.x = lerp(0.72, -0.18, a); co.cab.rotation.set(lerp(0.0, -0.3, a), (co === coL ? -1.25 : 0.0) * a + (co === coL ? 0 : 0.2 * a), 0.42 * inc); }
        coB.menear(tg, 0.4);
        C([-0.15, 2.0, 10.3], [0.05, 1.8, 9.2], [0.02, 1.25, 3.6], [0.02, 1.3, 3.6], k, 33);
        return { lugar: 'patio', expo: 1.18, apert: 1.6, sub: 0.82, luzCara: luz([1, 3, 8], [0, 1.2, 3.8], 9, 0xf0ecff), borde: [rim([-2.8, 2.6, 2], 14), rim([2.8, 2.8, 2], 11, 0xffb060)] }; } },
    // el embarrado gruñe, a ras del piso
    { id: 'b6a', en: [6, 0], foto: 0.8, pose: ({ t, k, tg, at }) => { const gru = at(6, 2);
        const g = suave(gru - 0.35, gru + 0.1, tg), sacude = golpe(gru, tg);
        poner(coB, 0.2, 0, 4.7, PI / 2 - 0.12, tg); gruñir(coB, g, tg); coB.cuello.rotation.x += 0.04 * sacude; coB.cab.rotation.z += 0.05 * sacude; coB.g.position.x += 0.14 * suave(gru + 0.1, gru + 0.8, tg);
        ondear(tg, gru - 0.05, [0.55, 0.02, 4.75], 1.3);
        C([4.6, 0.5, 5.7], [3.3, 0.55, 5.4], [0.3, 0.85, 4.7], [0.45, 0.82, 4.72], k, 33);
        return { lugar: 'patio', expo: 1.3, apert: 2.4, foco: cam.position.distanceTo(V(0.9, 0.9, 4.7)), sub: 0.8, luzCara: luz([3, 1.6, 6.8], [0.6, 0.9, 4.7], 9, 0xdfe8ff), borde: [rim([-1.8, 2.2, 3.2], 20), rim([0.6, 1.8, 6.8], 12, 0xffb060)] }; } },
    // por detrás de su cabeza: Pulga retrocede y usa al limpio de escudo
    { id: 'b6b', en: [6, 3], foto: 0.92, pose: ({ t, k, tg, at }) => { const nun = at(6, 4), pul = at(6, 8);
        const s0 = suave(nun - 0.1, nun + 0.3, tg), s1 = suave(nun + 0.28, nun + 0.68, tg), D = 0.22 * (s0 + s1), escudo = ant(pul - 0.3, pul + 0.15, tg);
        ponerPu(0.3, 0, 3.1 - D, -0.3); vivo(pu, tg, { semilla: 23, cuanto: 0.3 });
        [s0, s1].forEach((q, i) => pu.patas[i].poner(D - 0.44 * q, 0.14 * Math.sin(PI * q), 0, 0)); pu.torso.rotation.x -= 0.1 * campana(nun - 0.1, nun + 0.7, tg) + 0.06 * escudo;
        caraEn(pu, t, [[0, 'atonita'], [nun - W.t0 + 0.15, 'miedo']], { mira: [-0.4, -0.3] }); pu.cab.rotation.x += 0.1 - 0.12 * escudo; upa({ tg, baja: -0.36 * escudo });
        poner(coB, -0.55, 0, 4.55, 2.6, tg); gruñir(coB, 1, tg); ondear(tg, nun, [-0.3, 0.02, 4.4], 1.0);
        truco_(tg, { sienta: 0, esc: 0.6 });
        C([-2.1, 2.75, 8.2], [-1.6, 2.6, 7.6], [0.0, 1.25, 3.5], [0.05, 1.3, 3.3], k, 36);
        return { lugar: 'patio', expo: 1.2, apert: 2.0, foco: cam.position.distanceTo(V(0.3, 2.0, 3.0)), sub: 0.82, luzCara: luz([-0.5, 3.6, 6.5], [0.3, 1.8, 2.9], 9, 0xe8e4ff), borde: [rim([-3, 2.8, 3.4], 16), rim([2.6, 3, 1.4], 11, 0xffb060)] }; } },
    // de los ojos del embarrado sube en arco por el pijama
    { id: 'b7a', en: [7, 0], foto: 0.4, pose: ({ t, k, tg, d, at }) => { const paso = at(7, 3), ella = at(7, 5);
        const av = suave(paso - 0.15, paso + 0.3, tg);
        // ella más atrás, a la derecha; él de tres cuartos a cámara, mirando de reojo hacia arriba
        ponerPu(0.92, 0, 3.6, -0.55); vivo(pu, tg, { semilla: 24, cuanto: 0.3 }); caraEn(pu, t, [[0, 'preocupada']], { mira: [-0.45, -0.45] }); pu.cab.rotation.x += 0.14; upa({ tg });
        poner(coB, -0.55 + 0.1 * av, 0, 4.15, 0.95, tg); gruñir(coB, 1, tg); barro.poner(0.5); coB.cab.rotation.y -= 0.45; coB.cab.rotation.x -= 0.2; coB.ojos.forEach(o => o.mirar(0.45, 0.4)); coB.g.position.y += 0.07 * campana(paso - 0.15, paso + 0.3, tg);
        truco_(tg, { sienta: 0, esc: 0.6 });
        coB.g.updateMatrixWorld(true); const h = mundo(coB.c, [0, -0.02, 0.33]);
        const u = suave(0.14, 1, clamp(t / d)) * 0.85 + 0.15 * k, an = lerp(0.12, -0.5, u), r = lerp(1.75, 4.9, u);
        const mira_ = h.clone().lerp(V(0.32, 1.48, 3.95), suave(0, 0.85, u));
        cam.position.set(mira_.x + Math.sin(an) * r, lerp(h.y + 0.12, 3.6, u), mira_.z + Math.cos(an) * r); foco = mira_; cam.fov = lerp(30, 34, u); cam.lookAt(mira_);
        const lejos = V(0.92, 1.7, 3.8);
        return { lugar: 'patio', expo: 1.2, apert: lerp(3.0, 1.4, u), foco: lerp(cam.position.distanceTo(h), cam.position.distanceTo(lejos), suave(0.3, 0.9, u)), sub: 0.82, luzCara: luz([0.2, 2.6, 6.2], [-0.4, 1.0, 4.2], 9, 0xfff0e4), borde: [rim([-2.6, 2.6, 3], 14), rim([2.6, 2.4, 1.6], 11, 0xffb060)] }; } },
    // termina en el limpio dormido: abre UN ojo
    { id: 'b7b', en: [7, 6], foto: 0.86, pose: ({ t, k, tg, d, at }) => { const bra = at(7, 12), ore = at(7, 9);
        // abre 0,4 s: la luz baja un poco para que el amarillo se lea
        const a0 = bra - 0.12, abre = suave(a0, a0 + 0.06, tg) * (1 - suave(a0 + 0.36, a0 + 0.43, tg));
        ponerPu(...P); vivo(pu, tg, { semilla: 25, cuanto: 0.2 }); caraEn(pu, t, [[0, 'neutra']], { mira: [-0.4, -0.3] }); pu.cab.rotation.x -= 0.12;
        upa({ tg, baja: 0.34 }); coL.cab.rotation.y -= 1.25; coL.cab.rotation.z -= 0.12;
        orejaDe(coL).rotation.z += 0.5 * golpe(ore, tg);
        ojoA.visible = abre > 0.05; ojoA.position.set(-0.135, 0.047, 0.345); ojoA.scale.set(1.45, 1.45 * clamp(abre), 1.2);
        truco_(tg, { sienta: 0, esc: 0.6 });
        pu.g.updateMatrixWorld(true); coL.g.updateMatrixWorld(true); const h = mundo(coL.c, [-0.03, 0, 0.25]);
        const e = suave(W.t0, bra - 0.3, tg) * 0.85 + 0.15 * k;
        // el borde de arriba queda en el mentón de ella: nunca media cara
        C([h.x + 0.55, h.y + 0.05, h.z + 3.75], [h.x + 0.1, h.y - 0.05, h.z + 3.3], [h.x + 0.03, h.y - 0.34, h.z], [h.x, h.y - 0.3, h.z], e, 30);
        return { lugar: 'patio', expo: 1.1 - 0.22 * abre, apert: 2.4, foco: cam.position.distanceTo(h), sub: 0.82, luzCara: luz([h.x + 1.5, 3, h.z + 2.5], h.toArray(), 4 - 1.5 * abre, 0xc8dcff), borde: [rim([-2.2, 2.6, 2], 13), rim([2.8, 2.2, 3], 10, 0xffb060)] }; } },
    // el Pombero cruza en cuatro patas
    { id: 'a5a', en: [8, 0], foto: 0.8, pose: ({ t, k, tg, d, at }) => { const du = at(8, 5), para = sube(du - 0.15, tg, 0.3);
        pom.g.visible = true; pom.reposo(); pom.respirar(tg); pom.agachar(1); pom.sonreir(0.55); pom.borde(1.7);
        const x = pista(tg, [[W.t0 - 0.3, -3.0], [du - 0.25, -0.55], [du + 0.15, -0.3], [du + 3, -0.2]]);
        pom.caminar(Math.max(0, (x + 3.0) / 0.62)); pom.g.scale.setScalar(0.95); pom.g.position.set(x, 0, -2.2); pom.g.rotation.y = PI / 2 - 0.15 - 0.5 * para;
        const m = ant(du - 0.1, du + 0.35, tg); pom.mirar(-0.95 * m, 0.1 * m); pom.ojos(lerp(0.35, 1.3, sube(du, tg, 0.25)));
        verOjos(0, [2.0, 2.6, -7.5], sube(at(8, 7), tg, 0.3) * 0.9);
        C([0.9, 1.6, 6.3], [-0.3, 1.45, 4.3], [-0.9, 1.25, -2.2], [-0.15, 1.15, -2.2], k, 38);
        return { lugar: 'monte', expo: 1.25, apert: 1.5, foco: cam.position.distanceTo(pom.g.position), niebla: 1.4, lunaK: 1.1, luzCara: luz([2, 3.5, 2], [x, 1, -2.2], 6, 0x9cc8ff), borde: [rim([x - 1.6, 2.8, -4.0], 24), rim([x + 2.0, 2.2, -3.4], 18)] }; } },
    // se achata y la sombra ya es de perro
    { id: 'a5b', en: [8, 9], foto: 0.55, pose: ({ t, k, tg, at }) => { const ani = at(8, 12), per = at(8, 14);
        tronco.visible = true; const ap = sube(W.t0 + 0.1, tg, 0.5), est = ant(ani - 0.2, ani + 0.3, tg), hunde = suave(per - 0.1, per + 0.4, tg);
        pom.g.visible = hunde < 0.97; pom.reposo(); pom.respirar(tg); pom.sonreir(0.8); pom.agachar(0.6); pom.comprimir(clamp(0.82 * ap - 0.55 * est + 0.75 * hunde)); pom.ojos(1.2); pom.mirar(-0.2, 0.1); pom.borde(1.6);
        pom.g.scale.setScalar(0.82); pom.g.position.set(-0.75, -0.28 * hunde, -0.45); pom.g.rotation.y = 0.5;
        sombraG.visible = true; sombraM.opacity = 0.95 * sube(ani - 0.2, tg, 0.45); sombraG.scale.set(lerp(1.5, 1, est), lerp(0.2, 1, est), 1); sombraG.rotation.z = 0.06 * golpe(ani + 0.25, tg);
        claro.material.opacity = 0.3 + 0.45 * sube(ani - 0.35, tg, 0.3);
        verOjos(0, [-0.7, 0.42, -0.2], hunde * 1.2);
        C([-0.55, 2.0, 6.4], [0.15, 1.6, 5.3], [0.15, 1.15, -1.0], [0.08, 1.05, -1.0], k, 39);
        return { lugar: 'monte', expo: 1.2, apert: 1.4, niebla: 1.0, luzCara: luz([-2.5, 3.5, 3], [-1, 0.6, -0.5], 7, 0x9cc8ff), borde: [rim([-2.8, 2.2, -1.8], 18), rim([3.2, 2.6, 0.6], 10)] }; } },
    // alumbra el barro
    { id: 'a6a', en: [9, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const alu = at(9, 1), bar = at(9, 3);
        const baja = suave(W.t0, W.t0 + 0.62, tg), suelta = suave(W.t0 + 0.55, W.t0 + 0.9, tg), agacha = campana(W.t0, W.t0 + 1.0, tg), toma_ = suave(W.t0 + 0.1, alu + 0.05, tg), lleva = suave(alu, bar + 0.25, tg);
        ponerPu(...P, -0.25); vivo(pu, tg, { semilla: 11, cuanto: 0.4 });
        const dy = -0.3 * agacha - 0.05 * lleva; pu.g.position.y += dy; pu.patas.forEach(p => p.poner(0.02, 0, 0, dy));
        pu.torso.rotation.x += 0.3 * agacha + 0.2 * lleva; pu.torso.rotation.z += -0.1 * agacha + 0.1 * lleva; pu.cab.rotation.x += 0.1 + 0.06 * lleva; pu.cab.rotation.y += 0.4 * agacha * (1 - lleva) - 0.5 * lleva;
        caraEn(pu, t, [[0, 'preocupada'], [bar - W.t0 + 0.05, 'sorpresa', { dur: 0.15 }], [bar - W.t0 + 0.4, 'miedo']], { mira: [pista(tg - alu, [[-0.2, 0.45], [0.15, -0.45]]), -0.45] });
        // baja al limpio en arco y lo deja sentado a su derecha (+x)
        upa({ tg, duerme: 1 - baja, manos: [false, false] }); const de0 = coL.g.position.clone(), ry0 = coL.g.rotation.y;
        coL.g.position.set(lerp(de0.x, SIT[0], baja), lerp(de0.y, 0, baja) + 0.35 * Math.sin(PI * baja), lerp(de0.z, SIT[1], baja)); coL.g.rotation.y = lerp(ry0, SIT[2], baja); coL.sentado(baja); coL.cola.rotation.set(-1.9 * (1 - baja), 0, 0);
        const q = pu.torso.worldToLocal(coL.g.position.clone().add(V(0, 0.55, 0))), H = V(0.46, 0.02, 0.1);
        brazoPu(1, [lerp(q.x + 0.12, H.x, suelta), lerp(q.y, H.y, suelta), lerp(q.z, H.z, suelta)], 0.6, [0.25, -0.1, 0.0]);
        // con la otra mano levanta el farolito y lo pasea por el barro
        const alto = lerp(0.8, 0.26, lleva);
        brazoPu(0, [lerp(-0.45, -0.72, toma_) - 0.08 * lleva, lerp(0.02, alto, toma_), lerp(0.2, 0.55 + 0.2 * lleva, toma_)], 0.9, [-0.16, -0.04, 0.0]);
        const h = conFarol(0, tg, lerp(0.35, 1.5, toma_));
        poner(coB, EMB[0], 0, EMB[1], EMB[2], tg); coB.sentado(1); coB.cara('neutra', [0.2, 0]); coB.cab.rotation.x += 0.1;
        hu.g.visible = true; const ap = ant(bar - 0.15, bar + 0.3, tg), sig = ant(bar + 0.18, bar + 0.55, tg);
        hu.pasos.forEach((p, i) => { const u = i === 5 ? ap : i === 4 ? sig : 0; p.visible = u > 0.01; p.scale.setScalar(0.8 * (1 + 0.25 * (1 - clamp(u)))); p.luz(0.9 * clamp(u)); });
        C([0.45, 5.1, 13.2], [-0.3, 4.6, 12.0], [-0.25, 0.85, 3.5], [-0.45, 0.65, 3.65], k, 39);
        return { lugar: 'patio', expo: 1.05, apert: 1.3, farol: 0.55, sub: 0.84, luzCara: luz([h.x + 0.5, 3.5, h.z + 1.5], [h.x - 0.9, 0, 3.0], 12, 0xffc890), borde: [rim([-3.2, 2.8, 1.8], 12), rim([2.6, 3, 2], 10, 0xffb060)] }; } },
    // cenital por la fila de huellas hasta las patas
    { id: 'a6b', en: [9, 4], foto: 0.85, pose: ({ t, k, tg, at }) => { const h0 = at(9, 9), desc = at(9, 12);
        const baja = ant(desc - 0.05, desc + 0.3, tg);
        // levanta la cara a cámara (orejas paradas) y las deja caer de golpe suave
        poner(coB, EMB[0], 0, EMB[1], EMB[2], tg); coB.sentado(0.45); coB.cara('neutra', [0.1, 0.35]); coB.orejas(lerp(0.9, -1, baja)); coB.cuello.rotation.x = -0.15 + 0.1 * baja; coB.cab.rotation.x += -0.55 + 0.12 * baja; coB.cab.rotation.y += 0.25;
        huF.g.visible = true; const nf = suave(desc - 0.45, desc - 0.05, tg) * 2; huF.pasos.forEach((p, i) => { if (!i) return; const u = clamp(nf - i + 1); p.visible = u > 0.01; p.scale.setScalar(0.8 * (1 + 0.2 * (1 - u))); p.luz(0.8 * u); });
        hu.g.visible = true; const n = lerp(1, RUTA.length, suave(W.t0 - 0.1, desc + 0.05, tg));
        // el farolito las recorre de a una: la que tiene la luz encima brilla más
        const foco_ = lerp(0, RUTA.length - 1, avance(clamp((tg - W.t0) / (desc + 0.4 - W.t0))));
        hu.pasos.forEach((p, i) => { const u = clamp(n - i); p.visible = u > 0; p.scale.setScalar(0.8 * (1 + 0.2 * (1 - u))); p.luz(u * (0.38 + 0.62 * Math.exp(-(((i - foco_) / 1.1) ** 2)))); });
        const j = Math.min(RUTA.length - 2, Math.floor(foco_)), f = foco_ - j, lx = lerp(RUTA[j][0], RUTA[j + 1][0], f), lz = lerp(RUTA[j][1], RUTA[j + 1][1], f);
        // solo huellas y perro (ella quedaba cortada en el borde). Orejas grandes: bien paradas y caen a los costados
        const [o1, o2] = orejasDe(coB); o1.scale.setScalar(1.6); o2.scale.setScalar(1.45); o1.rotation.z = lerp(0.1, -2.1, clamp(baja)); o2.rotation.z = lerp(-2.3, 0.1, clamp(baja));
        C([-2.8, 5.0, 3.9], [-0.52, 4.3, 7.0], [-3.3, 0, 3.05], [-1.44, 0.2, 4.15], k, 40);
        return { lugar: 'patio', expo: 1.05, apert: 0.7, farol: 0.55, sub: 0.84, luzCara: luz([lx - 0.2, 1.7, lz + 0.1], [lx - 0.2, 0, lz], 6, 0xffb070), borde: [rim([-3.6, 2.4, 3.6], 10), rim([0.4, 2.4, 5.4], 9, 0xffb060)] }; } },
    // el farolito sigue las huellas hacia la casa
    { id: 'b10a', en: [10, 0], foto: 0.85, pose: ({ t, k, tg, d, at }) => { const ter = at(10, 4), sig = at(10, 6);
        const n = 4 + ant(ter - 0.15, ter + 0.2, tg) + ant(sig - 0.15, sig + 0.1, tg) + ant(sig + 0.08, sig + 0.33, tg) + ant(sig + 0.3, sig + 0.55, tg);
        verHuellas(n);
        ponerPu(0, 0, 0, 0); caminar(pu, tg, { desde: [0.45, 0, 2.6], hasta: [1.05, 0, -0.4], t0: W.t0 - 0.2, t1: W.t0 + d + 0.3, brio: 0.6 }); vivo(pu, tg, { semilla: 26, cuanto: 0.2 });
        caraEn(pu, t, [[0, 'concentrada'], [ter - W.t0 + 0.1, 'sorpresa', { dur: 0.2 }], [sig - W.t0 + 0.4, 'preocupada']], { mira: [-0.45, -0.45] }); pu.cab.rotation.x += 0.16; pu.cab.rotation.y -= 0.2;
        brazoPu(1, [0.64, 0.22, 0.7], 0.9, [0.16, -0.04, 0.0]); const h = conFarol(1, tg, 1.3);
        for (const [co, x, z, s] of [[coL, 1.4, 3.9, -1], [coB, -2.0, 4.0, 1]]) { poner(co, x, 0, z, PI - s * 0.5, tg); co.sentado(1); co.cara('alerta'); }
        coB.g.visible = false; truco_(tg);
        C([-3.1, 2.3, 6.6], [-2.4, 2.0, 4.0], [0.25, 0.85, 1.2], [0.5, 0.85, -1.0], k, 46);
        return { lugar: 'patio', expo: 1.1, apert: 1.6, farol: 0.6, sub: 0.84, foco: cam.position.distanceTo(h), luzCara: luz([h.x - 0.6, 2.6, h.z + 0.6], [h.x - 0.5, 0, h.z - 0.8], 12, 0xffb870), borde: [rim([-3.2, 2.6, -0.5], 14), rim([2.8, 2.8, 1], 10, 0xffb060)] }; } },
    // desde adentro: la puerta se abre sola
    { id: 'b10b', en: [10, 6], foto: 0.85, pose: ({ t, k, tg, at }) => { const pue = at(10, 9), casa_ = at(10, 12);
        const abre = 1.4 + 0.06 * suave(W.t0, pue - 0.2, tg) + 0.42 * ant(pue - 0.12, pue + 0.55, tg);
        verHuellas(RUTA2.length, 0.9); frente.visible = true;
        ponerPu(0.55, 0, -0.5, PI + 0.15); vivo(pu, tg, { semilla: 27, cuanto: 0.5 }); caraEn(pu, t, [[0, 'preocupada'], [pue - W.t0 + 0.2, 'miedo']]); pu.torso.rotation.x -= 0.1 * golpe(pue + 0.2, tg);
        brazoPu(0, [-0.62, 0.2, 0.6], 0.9, [-0.16, -0.04, 0.0]); conFarol(0, tg, 1.0);
        for (const [co, x, z, s] of [[coL, 1.55, -0.2, -1], [coB, -0.4, -0.1, 1]]) { poner(co, x, 0, z, PI + s * 0.25, tg); co.sentado(1); co.cara('neutra', [0, 0.2]); co.cab.rotation.x -= 0.2 * suave(casa_ - 0.1, casa_ + 0.2, tg); co.cab.rotation.z += s * 0.3 * ant(casa_ - 0.1, casa_ + 0.25, tg); }
        truco_(tg);
        C([0.8, 2.9, -8.9], [0.92, 2.65, -8.4], [0.85, 0.9, -2.0], [0.88, 0.9, -2.0], k, 66, 62);
        return { lugar: 'patio', expo: 0.92, apert: 1.0, farol: 0.6, puerta: clamp((abre - 1.38) * 2.2), sub: 0.84, despues: () => { hojaCasa.rotation.y = abre; fondoCasa.visible = false; }, foco: cam.position.distanceTo(V(0.6, 1.5, -0.5)), luzCara: luz([1.6, 4, -4.5], [0.5, 1.2, -0.3], 10, 0xdce8ff), borde: [rim([-2.4, 3.2, -2.4], 18), rim([3, 3, -2], 14, 0xffb060)] }; } },
    // adentro: la cama vacía y otra huella
    { id: 'b11a', en: [11, 0], foto: 0.9, pose: ({ t, k, tg, at }) => { const lado = at(11, 2), cama = at(11, 5), otra = at(11, 7);
        const tiembla = campana(lado - 0.12, lado + 0.4, tg) * 0.45 + campana(cama - 0.1, cama + 0.2, tg) * 0.55 + campana(cama + 0.25, cama + 0.55, tg) * 0.35;
        const sale = ant(otra - 0.2, otra + 0.15, tg), baja = suave(W.t0 + 0.2, otra + 0.1, tg), estira = suave(lado - 0.15, lado + 0.75, tg);
        cruz.forEach(m => m.visible = false); sombraV.visible = estira > 0.01; sombraV.scale.set(1.3 + 0.3 * estira, 0.3 + 1.05 * estira, 1); sombraV.rotation.z = 0.04 + 0.2 * estira; sombraV.material.opacity = 0.85 * suave(lado - 0.15, lado + 0.1, tg);
        moj.visible = sale > 0.01; moj.scale.set(1, 1, 1); reflejado.visible = false; huM.pasos[0].visible = true; huM.pasos[0].scale.setScalar(1.25 * (1 + 0.3 * (1 - clamp(sale)))); huM.pasos[0].luz(0.9 * clamp(sale)); charquito.scale.set(0.72 * sale + 0.001, 1.05 * sale + 0.001, 1);
        C([1.3, 3.7, 4.6], [1.0, 3.0, 2.7], [-1.3, 1.75, -2.0], [-0.45, 0.45, -0.9], 0.85 * baja + 0.15 * k, 46);
        return { lugar: 'adentro', expo: 1.05, apert: 1.2, farol: 1 - tiembla, sub: 0.82, foco: cam.position.distanceTo(V(-0.8, 0.8, -1.2)), luzCara: luz([1.5, 3.4, 1.5], [-0.3, 0, -0.6], 8, 0xffd0a0), borde: [rim([-3.4, 3, 0.4], 10, 0x9cc8ff), rim([2.6, 2.6, -1.6], 10, 0xffa850)] }; } },
    // la huella mojada: una gota, un reflejo que pasa y la manta que se hunde
    { id: 'b11b', en: [11, 8], foto: 0.82, pose: ({ t, k, tg, at }) => { const est = at(11, 9), mo = at(11, 10);
        const gt = 0.06 * golpe(W.t0 + 0.38, tg); moj.visible = true; charquito.scale.set(0.72 * (1 + gt), 1.05 * (1 + gt), 1); huM.pasos[0].visible = true; huM.pasos[0].scale.setScalar(1.25); huM.pasos[0].luz(0.85 + 0.15 * golpe(W.t0 + 0.4, tg));
        const cae = clamp((tg - W.t0) / 0.38); gota.visible = cae < 1; gota.position.set(PIE[0] + 0.06, 1.0 - 0.92 * cae * cae, PIE[2] + 0.1); gota.scale.set(1, 1 + 0.9 * cae, 1);
        const pasa = clamp((tg - est + 0.25) / 0.9); reflejado.visible = pasa > 0 && pasa < 1; reflejado.position.set(PIE[0] + 0.55 - 1.1 * pasa, 0.092, PIE[2] + 0.02); reflejado.material.opacity = 0.93 * Math.sin(PI * pasa) ** 0.5;
        hundir(suave(mo - 0.2, mo + 0.6, tg));
        C([2.2, 3.55, 1.6], [1.85, 3.2, 1.2], [-0.45, 0.55, -0.85], [-0.55, 0.65, -0.95], k, 50);
        manta.geometry.computeBoundingBox(); return { lugar: 'adentro', expo: 1.05, apert: 1.4, farol: 0.9, sub: 0.84, foco: cam.position.distanceTo(V(-0.35, 0.5, -0.85)), luzCara: luz([1, 2.6, 0.8], [-0.4, 0.5, -0.9], 6, 0xffd0a0), borde: [rim([-3, 2.6, 0.6], 12, 0x9cc8ff), rim([2.2, 1.6, -1.8], 12, 0xffa850)] }; } },
    // una voz al oído
    { id: 'a7a', en: [12, 0], foto: 0.8, pose: ({ t, k, tg, at }) => { const voz = at(12, 2), oido = at(12, 8);
        const dura = ant(voz - 0.08, voz + 0.25, tg);
        susurro(tg, dura, 0.12 * suave(voz, oido + 0.4, tg));
        caraEn(pu, t, [[0, 'preocupada'], [voz - W.t0, 'sorpresa', { dur: 0.15 }], [voz - W.t0 + 0.55, 'miedo']], { mira: [pista(tg - oido, [[-0.3, 0], [0.0, -0.55], [0.3, -0.55], [0.55, 0.55], [0.9, 0.55]]), 0] });
        const h = conFarol(0, tg, 0.8);
        C([-0.55, 2.15, 11.6], [0.5, 1.75, 10.4], [0.28, 1.05, 3.35], [0.28, 1.08, 3.35], k, 37);
        return { lugar: 'patio', expo: 1.12, apert: 1.6, farol: 0.6, sub: 0.84, luzCara: luz([1.2, 2.6, 7.5], [0.3, 1.2, 3.3], 7, 0xffe0c8), borde: [rim([-2.6, 2.6, 1.6], 14), rim([2.8, 2.4, 1.8], 11, 0xffb060)] }; } },
    // detalle: dos hocicos y un ojo; se le cae el farolito
    { id: 'a7b', en: [12, 9], foto: 0.85, pose: ({ t, k, tg, at }) => { const ham = at(12, 10);
        const cae = tg - ham;
        susurro(tg, 1, 0.12 + 0.88 * suave(W.t0, ham + 0.6, tg));
        caraEn(pu, t, [[0, 'miedo'], [ham - W.t0 + 0.1, 'sorpresa', { dur: 0.15 }]], { mira: [pista(t, [[0, 0.5], [0.3, -0.5], [0.8, 0]]), 0] });
        const h = conFarol(0, tg, cae > 0.4 ? 0.45 : 0.8);
        if (cae > 0) { const y = Math.max(0.6, h.y - 3.2 * cae * cae); farol.g.position.set(h.x - 0.16 * suave(0, 0.5, cae), y, h.z + 0.2 * suave(0, 0.5, cae)); farol.g.rotation.z = -1.25 * suave(0.12, 0.5, cae); farol.g.position.y += -0.3 * suave(0.2, 0.45, cae); }
        C([0.55, 1.9, 10.6], [0.15, 1.55, 9.7], [0.3, 1.2, 3.35], [0.28, 1.02, 3.4], k, 35);
        return { lugar: 'patio', expo: 1.12, apert: 2.2, farol: 0.6, sub: 0.84, foco: cam.position.distanceTo(V(0.3, 1.4, 3.6)), luzCara: luz([1, 2.4, 7], [0.3, 1.3, 3.4], 5, 0xffe0c8), borde: [rim([-2.4, 2.2, 2], 12), rim([2.6, 2.0, 2], 10, 0xffb060)] }; } },
    // mira a uno, mira al otro
    { id: 'b13a', en: [13, 0], foto: 0.8, pose: ({ t, k, tg, at }) => { const uno = at(13, 3), otro = at(13, 6);
        const g = pista(tg, [[uno - 0.3, 0], [uno + 0.1, -1], [otro - 0.3, -1], [otro + 0.15, 1], [otro + 2, 1]]);
        susurro(tg, 0.6, 0); coB.g.position.x -= 0.16; coL.g.position.x += 0.16; pu.cab.rotation.y += 0.48 * g; pu.cab.rotation.z -= 0.08 * g; pu.torso.rotation.y += 0.2 * g;
        caraEn(pu, t, [[0, 'preocupada'], [otro - W.t0 + 0.1, 'desconfiada']], { mira: [0.55 * clamp(g, -1, 1), -0.05] });
        coB.cab.rotation.z += 0.25 * campana(uno, uno + 0.8, tg); const oye = ant(at(13, 1) - 0.15, at(13, 1) + 0.25, tg); coB.orejas(oye); coL.orejas(oye); coB.cab.rotation.x -= 0.18 * campana(at(13, 1) - 0.15, at(13, 1) + 0.6, tg); coL.cab.rotation.z -= 0.25 * campana(otro, otro + 0.8, tg);
        truco_(tg);
        const a = lerp(0.62, 0.12, avance(k)), r = lerp(8.2, 7.6, k);
        cam.position.set(0.3 + Math.sin(a) * r, 4.3, 3.3 + Math.cos(a) * r); foco = V(0.3, 1.1, 3.35); cam.fov = 34; cam.lookAt(foco);
        return { lugar: 'patio', expo: 1.12, apert: 1.6, farol: 0.6, sub: 0.82, luzCara: luz([1.5, 3.6, 7.5], [0.3, 1.2, 3.3], 7, 0xffe0c8), borde: [rim([-2.8, 2.8, 1.4], 15), rim([2.8, 2.6, 1.6], 11, 0xffb060)] }; } },
    // ninguno abrió la boca
    { id: 'b13b', en: [13, 7], foto: 0.72, pose: ({ t, k, tg, at }) => { const nin = at(13, 7), boc = at(13, 10);
        susurro(tg, 1, 0); coB.g.position.set(-0.5, 0, 3.75); coB.g.rotation.y = 0.3; coL.g.position.set(1.1, 0, 3.75); coL.g.rotation.y = -0.3; pu.g.visible = false;   // solo hocicos: la cara de ella no se cruza
        coB.cab.rotation.y += 0.18 * ant(nin, nin + 0.35, tg);
        // el limpio se relame despacio
        const u = clamp((tg - boc + 0.12) / 0.72); lengua.visible = u > 0 && u < 1; const sal = Math.sin(PI * u) ** 0.6;
        lengua.position.set(lerp(-0.09, 0.09, suave(0, 1, u)), -0.108 + 0.03 * Math.sin(PI * u), 0.5 + 0.035 * sal); lengua.scale.set(0.062 * sal + 0.001, 0.042 * sal + 0.001, 0.06 * sal + 0.001);
        coL.cab.rotation.x -= 0.08 * sal;
        truco_(tg);
        coB.g.updateMatrixWorld(true); coL.g.updateMatrixWorld(true); const a = mundo(coB.c, [0, -0.02, 0.36]), b = mundo(coL.c, [0, -0.02, 0.36]), q = suave(W.t0 + 0.08, boc + 0.08, tg);
        const m = a.clone().lerp(b, q);
        C([a.x + 0.3, a.y + 0.12, a.z + 2.5], [b.x - 0.3, b.y + 0.08, b.z + 2.3], [a.x, a.y, a.z], [b.x, b.y, b.z], 0.82 * q + 0.18 * k, 27);
        return { lugar: 'patio', expo: 1.1, apert: 3.0, farol: 0.6, sub: 0.82, foco: cam.position.distanceTo(m), luzCara: luz([0.3, 2.4, 7], m.toArray(), 5, 0xffe0c8), borde: [rim([-2.4, 2.4, 2], 12), rim([2.8, 2.2, 2], 10, 0xffb060)] }; } },
    // se apaga el farol
    { id: 'a8a', en: [14, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const ap = at(14, 1), fa = at(14, 3);
        const f = 1 - 0.85 * campana(ap - 0.1, ap + 0.18, tg) - suave(ap + 0.28, ap + 0.42, tg);
        const para = suave(W.t0 + 0.05, W.t0 + 0.9, tg), dy = -0.64 * (1 - para);
        const atr = 0.42 * (1 - para); ponerPu(P[0], dy, P[2] - atr); vivo(pu, tg, { semilla: 12, cuanto: 0.5 });
        pu.patas.forEach(p => p.poner(atr, 0, -0.2 * (1 - para), dy)); pu.torso.rotation.x += 0.2 * Math.sin(PI * para);
        const mira = suave(ap + 0.3, ap + 0.75, tg), vuelve = suave(fa - 0.1, fa + 0.35, tg);
        caraEn(pu, t, [[0, 'preocupada'], [ap - W.t0 + 0.35, 'sorpresa', { dur: 0.15 }], [fa - W.t0 + 0.2, 'miedo']], { mira: [0.4 * mira, 0.3 * mira] });
        pu.torso.rotation.x -= 0.1 * golpe(ap + 0.3, tg); pu.cab.rotation.y += 1.0 * mira * (1 - vuelve); pu.cab.rotation.x -= 0.2 * mira * (1 - vuelve); pu.torso.rotation.y += 0.3 * mira * (1 - vuelve);
        for (const [co, x, s] of [[coL, 1.38, -1], [coB, -0.86, 1]]) { poner(co, x, 0, 3.45, s * 0.9, tg); co.sentado(1); co.cara('alerta'); co.cab.rotation.y -= s * 0.4 * mira; co.orejas(-0.6 * mira); }
        C([-0.9, 3.3, 14.2], [0.8, 3.0, 12.2], [0.4, 1.7, 1.5], [0.35, 1.55, 1.8], k, 36);
        return { lugar: 'patio', expo: 1.2, apert: 0.9, foco: cam.position.distanceTo(V(0.3, 1.8, 3.1)), farol: clamp(f), sub: 0.8, luzCara: luz([2.5, 4.5, 8], [0.3, 1.8, 3.2], 6 * (1 - 0.3 * suave(ap, ap + 0.4, tg)), 0xa8c8ff), borde: [rim([-2.2, 3.6, 1.2], 18), rim([2.8, 3.2, 1.4], 14)] }; } },
    // la mano peluda le agarra el brazo
    { id: 'a8b', en: [14, 4], foto: 0.62, pose: ({ t, k, tg, at }) => { const man = at(14, 5), agarra = at(14, 8), brazo_ = T.lineas[14][10][2];
        const entra = suave(man - 0.35, agarra - 0.02, tg), cierra = clamp((tg - agarra + 0.08) / 0.8);
        const ve = suave(agarra + 0.05, agarra + 0.55, tg), abre = suave(brazo_ - 0.05, brazo_ + 0.25, tg), prep = campana(brazo_ + 0.15, brazo_ + 0.55, tg), tira = suave(brazo_ + 0.35, brazo_ + 0.85, tg);
        // tira hacia atrás y al costado con los dos pies clavados (las rodillas y el torso hacen el trabajo)
        const atras = 0.14 * tira; ponerPu(P[0], 0, P[2] - atras); vivo(pu, tg, { semilla: 13, cuanto: 0.2 });
        const dy = -0.05 * tira; pu.g.position.y += dy; pu.patas.forEach(p => p.poner(atras, 0, 0, dy));
        pu.torso.position.x += -0.03 * prep + 0.12 * tira; pu.torso.rotation.z += 0.05 * prep - 0.17 * tira + 0.04 * golpe(agarra, tg); pu.torso.rotation.x += 0.07 * ve - 0.18 * tira; pu.torso.rotation.y -= 0.12 * ve;
        brazoPu(0, [-0.68 + 0.12 * tira - 0.03 * prep - 0.02 * golpe(agarra, tg), 0.16 + 0.05 * tira, 0.5 - 0.06 * tira], 1.05, [-0.14, -0.06, 0.05]);
        brazoPu(1, [0.46 + 0.14 * tira, 0.06 + 0.16 * tira, 0.14 - 0.1 * tira], 0.6);
        caraEn(pu, t, [[0, 'preocupada'], [agarra - W.t0 + 0.3, 'miedo'], [brazo_ - W.t0, 'sorpresa', { dur: 0.2 }], [brazo_ + 0.45 - W.t0, 'esfuerzo', { dur: 0.2 }]], { mira: [-0.55 * ve, -0.45 * ve] });
        pu.cab.rotation.y += -0.42 * ve + 0.1 * tira; pu.cab.rotation.x += 0.2 * ve - 0.14 * tira; pu.cab.rotation.z += -0.06 * abre;
        // los perros quedan sentados a los costados, atrás del brazo
        for (const [co, x, s] of [[coL, 1.5, -1], [coB, -1.65, 1]]) { poner(co, x, 0, 2.5, s * 0.9, tg); co.sentado(1); co.cara('alerta'); }
        // la mano sale de lo oscuro, abajo a la izquierda, por detrás de la manga: los dedos pasan por arriba y se cierran hacia cámara
        const q = enBrazo(0, 0.72), eje = enBrazo(0, 0.95).sub(enBrazo(0, 0.45)).normalize(), desde = V(-2.1, -0.7, 2.9), hasta = desde.clone().lerp(q, lerp(0.3, 1, entra));
        mano.g.visible = tg > man - 0.35; mano.poner(desde, hasta, { eje: eje.toArray(), arriba: [0.15, 0.25, -1], radio: 0.13, escalona: true }); mano.cerrar(cierra); mano.borde(4.5);
        const sigue_ = suave(W.t0, agarra + 0.4, tg), foco_ = q.clone();
        C([-0.95, 2.1, 9.6], [-0.55, 2.0, 8.0], [-0.12, 1.55, 3.3], [-0.02, 1.66, 3.4], 0.75 * sigue_ + 0.25 * k, 36, 34);
        return { lugar: 'patio', expo: 1.3, apert: 1.4, farol: 0, sub: 0.84, foco: cam.position.distanceTo(foco_), luzCara: luz([1, 3.2, 7.5], [-0.1, 1.6, 3.2], 9, 0xc0d4ff), borde: [rim([-2.6, 3, 1.4], 30), rim([2.6, 2.8, 2], 14)] }; } },
    // vuelve la luz: nada, y los dos la miran
    { id: 'a9', en: [15, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const luzT = at(15, 2), miran = at(15, 7), cola = at(15, 13);
        const f = suave(luzT - 0.15, luzT + 0.12, tg);
        ponerPu(...P); vivo(pu, tg, { semilla: 14, cuanto: 0.5 });
        const gira = ant(miran - 0.12, miran + 0.3, tg), m = sube(cola, tg, 0.3);
        caraEn(pu, t, [[0, 'miedo'], [luzT - W.t0 + 0.15, 'sorpresa', { dur: 0.2 }], [miran - W.t0 + 0.2, 'preocupada']], { mira: [pista(tg - miran, [[-0.9, -0.6], [-0.5, 0.6], [0, -0.55], [0.5, 0.55], [1.1, -0.5], [1.6, 0]]), -0.25] });
        pu.cab.rotation.y += pista(tg - miran, [[-0.9, -0.35], [-0.5, 0.35], [0.0, -0.25], [0.55, 0.3], [1.2, -0.2], [1.7, 0]]); pu.cab.rotation.x += 0.08; pu.torso.rotation.x -= 0.08 * m;
        brazoPu(0, [-0.46, 0.02, 0.1], 0.5); brazoPu(1, [0.46, 0.02, 0.1], 0.5);
        for (const [co, x, s] of [[coL, 1.38, -1], [coB, -0.86, 1]]) { poner(co, x, 0, 3.6, s * 0.8, tg); co.sentado(1); co.cara('neutra', [s * 0.3 * clamp(gira), 0.25 * clamp(gira)]);
          co.cuello.rotation.y = s * lerp(-0.3, 0.42, gira); co.cab.rotation.y = s * lerp(-0.25, 0.4, gira); co.cab.rotation.x = -0.26 * clamp(gira); co.menear(tg - cola, 0.02);
          // la cola barre el piso y se ve al costado del cuerpo (las dos a la vez)
          if (m > 0) co.cola.rotation.set(-1.0 * m, 0, 1.0 * Math.sin((tg - cola) * 8) * m); }
        trucoPom(tg, { agache: 0.3, sienta: 1, cabeza: 0.15, alto: 0, esc: 0.68 });
        const a = lerp(-0.18, 0.2, avance(k)), r = lerp(9.2, 10.4, avance(k));
        cam.position.set(0.28 + Math.sin(a) * r, lerp(3.3, 3.9, k), 3.4 + Math.cos(a) * r); foco = V(0.28, 0.88, 3.8); cam.fov = 36; cam.lookAt(foco);
        return { lugar: 'patio', expo: 1.12, apert: 0.8, farol: f, sub: 0.092, luzCara: luz([2.2, 4, 7.5], [0.3, 1.5, 3.4], lerp(3, 8, f), 0xfff0e4), borde: [rim([-3, 3, 1.6], 14), rim([3.2, 2.6, 2], 11, 0xffb060)] }; } },
    // ¿dónde está el hueso?
    { id: 'b16a', en: [16, 0], foto: 0.85, pose: ({ t, k, tg, at }) => { const pre = at(16, 1), hue = at(16, 5);
        const sube_ = ant(hue - 0.2, hue + 0.2, tg), h = clamp(sube_, -0.2, 1.2);
        ponerPu(0.25, 0, 3.0); vivo(pu, tg, { semilla: 28, cuanto: 0.4 }); pu.torso.position.y += 0.07 * h; pu.cab.rotation.z += 0.16 * h; pu.cab.rotation.x += 0.1 * (1 - h); pu.torso.rotation.x += 0.1 * campana(pre - 0.2, pre + 0.5, tg);
        brazoPu(0, [-0.42 - 0.14 * h, -0.02 + 0.36 * h, 0.1 + 0.34 * h], 0.45, [-0.18, -0.2 * h, 0]); brazoPu(1, [0.42 + 0.14 * h, -0.02 + 0.36 * h, 0.1 + 0.34 * h], 0.45, [0.18, -0.2 * h, 0]);
        caraEn(pu, t, [[0, 'neutra'], [at(16, 2) - W.t0, 'preocupada']], { mira: [pista(tg - pre, [[0, -0.45], [0.7, 0.45]]), -0.4] }); hablar(pu, tg, T, 16, 2, 5);
        for (const [co, x, s] of [[coL, 1.02, -1], [coB, -0.52, 1]]) { poner(co, x, 0, 4.9, PI - s * 0.4, tg); co.sentado(1); co.cara('neutra'); co.cab.rotation.x -= 0.25; co.orejas(ant(hue - 0.15, hue + 0.2, tg)); co.cab.rotation.z += s * 0.2 * ant(hue, hue + 0.3, tg); }
        truco_(tg);
        C([0.9, 3.9, 11.0], [0.35, 3.5, 10.0], [0.25, 1.2, 3.8], [0.22, 1.35, 3.7], k, 34);
        return { lugar: 'patio', expo: 1.15, apert: 1.8, foco: cam.position.distanceTo(V(0.25, 1.9, 3.2)), sub: 0.6, luzCara: luz([1.2, 3.8, 6.5], [0.25, 1.9, 3.0], 8, 0xfff0e4), borde: [rim([-2.8, 3.2, 3], 15), rim([3.0, 2.8, 3], 12, 0xffb060)] }; } },
    // uno mira al monte, el otro a la casa
    { id: 'b16b', en: [16, 6], foto: 0.92, pose: ({ t, k, tg, d, at }) => { const mon = at(16, 10), cas = at(16, 14);
        const gm = ant(mon - 0.25, mon + 0.25, tg), gc = ant(cas - 0.3, cas + 0.2, tg);
        ponerPu(0.3, 0, 3.0); vivo(pu, tg, { semilla: 29, cuanto: 0.4 });
        const lado = pista(tg, [[W.t0, 0], [mon - 0.1, 0], [mon + 0.3, -1], [cas - 0.1, -1], [cas + 0.35, 1], [cas + 2, 1]]);
        caraEn(pu, t, [[0, 'preocupada'], [cas - W.t0 + 0.2, 'miedo']], { mira: [0.55 * clamp(lado, -1, 1), -0.2] }); pu.cab.rotation.y += 0.6 * lado; pu.torso.rotation.y += 0.15 * lado;
        brazoPu(0, [-0.46, 0.02, 0.1], 0.5); brazoPu(1, [0.46, 0.02, 0.1], 0.5);
        poner(coB, -0.85, 0, 3.8, 0.45 - 1.2 * clamp(gm), tg); coB.sentado(1); coB.cara('neutra'); coB.cuello.rotation.y = -0.65 * gm; coB.cab.rotation.y = -0.85 * gm; coB.cab.rotation.x -= 0.1 * gm;
        poner(coL, 1.45, 0, 3.8, -0.4 + 1.7 * clamp(gc), tg); coL.sentado(1); coL.cara('neutra'); coL.cuello.rotation.y = 0.8 * gc; coL.cab.rotation.y = 0.95 * gc; coL.cab.rotation.x -= 0.1 * gc;
        brilloS.visible = true; brilloS.position.set(-5.2, 1.5, -0.2); brilloS.scale.setScalar(3.6); brilloS.material.opacity = 0.6 * suave(mon - 0.1, mon + 0.4, tg);
        brilloV.visible = true; brilloV.position.set(VENT.x, VENT.y, VENT.z); brilloV.scale.setScalar(2.4); brilloV.material.opacity = 0.75 * suave(cas - 0.1, cas + 0.4, tg);
        truco_(tg, { cabeza: 0.15 + 0.2 * suave(cas, cas + 0.4, tg) });
        C([0.6, 2.9, 10.2], [1.7, 4.3, 15.6], [0.25, 1.35, 3.2], [-0.55, 1.5, 1.4], 0.6 * suave(W.t0 + 0.1, cas + 0.3, tg) + 0.4 * k, 37);
        return { lugar: 'patio', expo: 1.18, apert: 0.9, foco: cam.position.distanceTo(V(0.3, 1.6, 3.3)), sub: 0.84, luzCara: luz([2.2, 4, 7.5], [0.3, 1.5, 3.4], 8, 0xfff0e4), borde: [rim([-3.4, 3, 1], 16), rim([3.2, 3, 2], 11, 0xffb060)] }; } },
    // La A
    { id: 'a10', en: [17, 0], foto: 0.85, pose: ({ tg }) => partida(tg, 'A') },
    // La B
    { id: 'a11', en: [18, 0], foto: 0.85, pose: ({ tg }) => partida(tg, 'B') },
    // ¿La A o la B? cuenta regresiva hasta el último cuadro
    { id: 'a12', en: [19, 0], foto: 0.93, pose: ({ tg, d }) => partida(tg, null, 5 * clamp(1 - (tg - PF()) / (T.total - PF() - 0.05))) },
  ];

  // gruñido del embarrado: cabeza baja, labios arriba, dientes y lomo erizado
  function gruñir(co, g, tg) {
    co.cara('neutra', [0, 0.3]); co.serio(); co.orejas(-0.8 * g); co.boca(0.6 * g, false);
    co.cuello.rotation.x += 0.42 * g; co.cab.rotation.x -= 0.34 * g; co.ojos.forEach(o => o.abrir(1 - 0.4 * g));
    dArr.visible = dAba.visible = g > 0.15; dArr.scale.set(1, clamp(g), 1); dAba.scale.set(1, clamp(g), 1);
    lomo.visible = g > 0.05; lomo.scale.set(1, g * (1 + 0.04 * Math.sin(tg * 7)), 1); lomo.position.y = -0.12 * (1 - g);
  }

  // Pulga agachada en el piso, un perro sentado a cada lado: los hocicos a la altura de sus orejas, nadie flota
  function susurro(tg, dura, cerca) {
    ponerPu(0.3, -0.64, 3.1); vivo(pu, tg, { semilla: 15, cuanto: 0.3 * (1 - 0.6 * dura) });
    pu.patas.forEach(p => p.poner(0.42, 0, -0.2, -0.64));
    pu.torso.rotation.x += 0.1 - 0.05 * dura; pu.cab.position.y = 1.27 + 0.04 * dura;
    brazoPu(0, [-0.36, 0.3, 0.6], 0.9); brazoPu(1, [0.3, 0.18, 0.56], 0.9);
    for (const [co, x, s] of [[coL, 1.5, -1], [coB, -0.92, 1]]) {
      co.g.scale.setScalar(0.84); poner(co, x + s * 0.09 * cerca, 0, 3.25, s * 1.1, tg); co.sentado(1); co.cara('neutra', [s * 0.25, 0.1]);
      co.cuello.rotation.x = -0.12 - 0.06 * cerca; co.cab.rotation.y = s * 0.12; co.cab.rotation.z = -s * 0.12 * cerca; co.menear(tg, 0.15);
    }
  }

  const ct = cortes(T, tomas);
  W = (l, w, fin) => ct(l, w, fin);
  const at = (l, w) => ct(l, w);
  const parpadear = parpadeo(T, tomas, [[pu, 3.1, 0.9], [coL, 3.7, 2.0, 0.082], [coB, 2.9, 0.4, 0.082]]);
  const cabPos = pu.cab.position.clone(), cPos = coL.c.position.clone();

  const base = () => {
    pu.g.visible = coL.g.visible = coB.g.visible = coS.g.visible = pom.g.visible = farol.g.visible = mano.g.visible = tela.visible = tronco.visible = casaA.visible = hu.g.visible = sombraG.visible = false;
    truco = null;
    pu.g.position.set(0, 0, 0); pu.g.quaternion.identity(); pu.cab.position.copy(cabPos); pu.cab.rotation.set(0, 0, 0); pu.torso.rotation.set(0, 0, 0); pu.torso.position.set(0, 0.78, 0); pu.torso.scale.set(1, 1, 1); pu.cara('neutra'); pu.reposo(); pu.patas.forEach(p => p.poner(0, 0, 0, 0));
    for (const co of [coL, coB, coS]) { co.g.rotation.order = 'XYZ'; co.g.quaternion.identity(); co.g.position.set(0, 0, 0); co.g.scale.setScalar(ESC); co.reposo(); co.cuello.rotation.set(0, 0, 0); co.cab.rotation.set(0, 0, 0); co.torso.rotation.set(0, 0, 0); co.cara(); }
    ojS.forEach(o => o.scale.setScalar(1)); ojL.forEach(o => o.visible = false);
    pom.g.scale.setScalar(1); pom.g.position.set(0, -20, 0);
    farol.g.rotation.set(0, 0, 0);
    [...gotas, ...vuelo].forEach(q => q.m.visible = false);
    ramas.forEach(g => g.visible = false); sueltos.forEach(q => q.visible = false); sombras.forEach(q => q.visible = false);
    matas.forEach(m => { m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.visible = true; });
    chapa.scale.setScalar(1);
    extras.forEach(o => o.visible = false); coL.c.position.copy(cPos); hundir(0); filo(false); orejasDe(coB).forEach(o => o.scale.setScalar(1)); cruz.forEach(m => m.visible = true); barro.poner(1); huF.g.visible = false;
  };

  return { scene: sc, camera: cam, tomas, mitades: { B: { pose: ({ tg }) => ({ ...selva(tg), mitad: true }) } }, cuadro(i, tg, q = tomas[i]) {
    const de = tomas[i], d = de.t1 - de.t0, t = tg - de.t0, k = clamp(t / d);
    base(); vg = tg; W.t0 = de.t0;
    const o = q.pose({ t, tg, k, d, at });
    if (o.lugar !== 'patio') matas.forEach(m => m.visible = false);
    if (de.id[0] === 'b') for (const [co, f] of [[coL, 0], [coB, 1.7]]) if (co.g.visible && !['b4a', 'b4b', 'b7b'].includes(de.id)) { co.cab.rotation.z += 0.09 * Math.sin(tg * 1.9 + f); co.cab.rotation.x += 0.07 * Math.sin(tg * 2.4 + f); co.torso.rotation.z += 0.025 * Math.sin(tg * 1.8 + f); }
    if (pu.g.visible) { pu.cab.rotation.x += 0.015 * Math.sin(tg * 1.7 + 0.5) + 0.03 * Math.sin(tg * 2.3); pu.torso.rotation.z += 0.012 * Math.sin(tg * 1.6 + 1); pu.torso.position.y += 0.03 * Math.sin(tg * 2.5); }
    // los perros respiran, cabecean apenas y mueven las orejas
    for (const [co, f] of [[coL, 0], [coB, 2.1]]) if (co.g.visible) { co.torso.position.y += 0.032 * Math.sin(tg * 2.6 + f); co.cuello.rotation.x += 0.07 * Math.sin(tg * 2.0 + f); co.cab.rotation.y += 0.05 * Math.sin(tg * 1.4 + f);
      if (de.id !== 'a3b' && de.id !== 'b7b') orejaDe(co).rotation.x += 0.1 * Math.sin(tg * 2.2 + f * 1.7); }
    parpadear(tg);
    if (truco) pom.g.visible = false;
    set.estado(tg, { cam, ...o });
    fondoCasa.visible = true; o.despues?.();
    return { ov: [], sub: 0.8, ...o, id: de.id, foco: o.foco ?? cam.position.distanceTo(foco), apert: o.apert ?? 1.0, expo: o.expo ?? 1.15, bloom: 0.1 };
  } };
}
