// 123 ELLA DUERME. ¿QUIÉN CORRE? Dos ellas iguales, ninguna con reloj: el reloj lo tiene la mano de abajo de la cama
import { THREE, V, clamp, lerp, suave } from '../lib/base.js';
import { dormitorio, golpes } from '../lib/set_dormitorio.js';
import { relojMano, celular123 } from '../lib/reloj_celu.js';
import { esposa, marido, manoLarga } from '../lib/pareja.js';
import { brazo } from '../lib/reparto.js';
import { arcilla } from '../lib/materiales.js';
import { punto } from '../lib/luces.js';
import { cortes, camara, avance, parpadeo, ant } from '../lib/episodio.js';
import { rostro, caraEn, hablar } from '../lib/caras.js';
import { pista, resorte, vivo } from '../lib/movimiento.js';

export default async function (T) {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 9 / 16, 0.1, 80);
  const set = dormitorio(sc);
  // PAPELES INVERTIDOS: él (despierto) y dos ellas idénticas: e1 la de la cama (pálida), e2 la de la puerta (agitada)
  const el = marido(), e1 = esposa({ palido: 1 }), e2 = esposa({ agitado: 1 });
  const PE = new THREE.Group(), P1 = new THREE.Group(), P2 = new THREE.Group(); PE.add(el); P1.add(e1); P2.add(e2); sc.add(PE, P1, P2);
  const h = el.pj, c = e1.pj, p = e2.pj;
  const cel = celular123(); sc.add(cel.g);
  // manos sueltas de él para los primeros planos del celular
  const piel = h.brazos[0].mano.g.children[0].material;   // exactamente la piel de él
  const manos = [0, 1].map(() => brazo(sc, [0, 0, 0], { r: 0.13, mat: piel, piel, tam: 1.06, liso: true }));
  // reloj que él le pone a ellas (a1a, a5) y reloj de la mano de abajo
  const rj = relojMano({ r: c.brazos[0].radioMuneca * 1.14, chico: 0.42 }); rj.g.position.z = -0.09;
  const larga = manoLarga(); sc.add(larga); larga.pj = null;   // sin cabeza: que `ep.py fluidez` no la mida
  rj.luz.color.set(0xdfe8ff);   // el verde es solo del reloj de abajo de la cama
  const rl = relojMano({ r: larga.radioMuneca + 0.016 }); larga.muneca.add(rl.g);
  const relleno = punto(sc, 0xbfdcff, 0, [0, -9, 0], 7);
  const rampa = (w, h2, paradas) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h2); paradas.forEach(([u, v]) => g.addColorStop(u, `rgb(${v},${v},${v})`)); x.fillStyle = g; x.fillRect(0, 0, w, h2); return new THREE.CanvasTexture(c); };
  const sombraPiso = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.6), new THREE.MeshLambertMaterial({ color: 0x030405, transparent: true, depthWrite: false, alphaMap: rampa(4, 256, [[0, 255], [0.82, 255], [1, 0]]) }));
  sombraPiso.rotation.x = -Math.PI / 2; sombraPiso.position.set(0, 0.022, 0.9); sombraPiso.visible = false; sc.add(sombraPiso);
  const lv = document.createElement('canvas'); lv.width = 512; lv.height = 192; const tv = new THREE.CanvasTexture(lv); let kv = -1;
  const velo = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, transparent: true, depthWrite: false, alphaMap: tv }));
  velo.position.set(0, 0.7, -1.36); velo.visible = false; sc.add(velo);
  // k 0 = negro total; 1 = se adivina el hueco de los pies (mancha ovalada, sin ningún borde recto)
  const abrirVelo = k => { const q = Math.round(k * 60); if (q === kv) return; kv = q; const x = lv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 192);
    x.translate((0.4 + 3) / 6 * 512, (1.45 - 0.46) / 1.5 * 192); x.scale(1.8 / 6 * 512, 0.45 / 1.5 * 192); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), a = q / 60;
    [[0, 0.62], [0.35, 0.52], [0.65, 0.26], [0.85, 0.07], [1, 0]].forEach(([u, v]) => g.addColorStop(u, `rgba(0,0,0,${v * a})`)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); tv.needsUpdate = true; };
  const sombraMano = [];
  larga.traverse(o => { if (o.isMesh && !sombraMano.some(q => q.m === o.material)) { let p = o, delReloj = false; while (p) { if (p === larga.muneca) delReloj = true; p = p.parent; } if (!delReloj) sombraMano.push({ m: o.material, c: o.material.color.clone(), sh: o.material.sheen || 0, bm: o.material.bumpScale }); } });
  const carne = larga.children[0].children.filter(o => o !== larga.muneca);
  // 0 = la mano no existe en la oscuridad; 1 = a plena luz del reloj
  const revelar = k => { carne.forEach(o => o.visible = k > 0.001); const luz = 0.45 + 0.55 * k; sombraMano.forEach(q => { q.m.color.copy(q.c).multiplyScalar(luz); q.m.specularIntensity = luz; if (q.sh) q.m.sheen = q.sh * luz; q.m.emissive?.setRGB(0.004, 0.062, 0.027).multiplyScalar(k > 0.001 ? 1 - k : 0); }); };   // apenas asoma, ya se ve verde: nunca un recorte negro
  [el, e1, e2].forEach(q => rostro(q.pj));
  // índice de una palabra de la línea (por si la voz nueva corre los índices)
  const ix = (l, w, def) => { const i = T.lineas[l].findIndex(x => x[0].toLowerCase().replace(/[^a-záéíóúñ]/g, '') === w); return i < 0 ? def : i; };

  // ---------- ayudas ----------
  const mundoDe = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(V()); };
  // pone un brazo con objetivo, dirección de dedos y dorso en coordenadas de mundo
  const brazoA = (pj, i, fin, { dir, dorso, codo, curva = 0.3 } = {}) => {
    pj.g.updateMatrixWorld(true); pj.g.parent.updateMatrixWorld(true);
    const t = pj.torso; t.updateWorldMatrix(true, false);
    const inv = t.getWorldQuaternion(new THREE.Quaternion()).invert(), loc = v => V(...v).applyQuaternion(inv).normalize().toArray();
    const s = i ? 1 : -1;
    pj.brazos[i].poner(t.worldToLocal(Array.isArray(fin) ? V(...fin) : fin.clone()), { codo: codo || [s * 0.3, -0.15, -0.05], curva, dir: dir ? loc(dir) : null, dorso: dorso ? loc(dorso) : null });
  };
  // punto del mundo a distancia d de la cámara en la fracción (fx, fy) del cuadro
  const enCam = (d, fx, fy) => { cam.updateMatrixWorld(true); const h = 2 * d * Math.tan(cam.fov * Math.PI / 360); return V((fx - 0.5) * h * 9 / 16, (0.5 - fy) * h, -d).applyMatrix4(cam.matrixWorld); };
  // celular en primer plano: ancho = fracción wf del cuadro; con las dos manos de él
  const primerPlano = (d, fx, fy, wf, nombre, o = {}, giro = 0) => {
    const h = 2 * d * Math.tan(cam.fov * Math.PI / 360), s = wf * h * 9 / 16 / 0.78;
    cel.g.visible = true; cel.g.position.copy(enCam(d, fx, fy)); cel.g.quaternion.copy(cam.quaternion); cel.g.rotateZ(giro); cel.g.rotateX(-0.04); cel.g.scale.setScalar(s);
    cel.pantalla(nombre, o); cel.luz.color.set(0xd8e6ff); cel.luz.intensity *= 0.4;
    cel.g.updateMatrixWorld(true);
    const P = (x, y, z) => cel.g.localToWorld(V(x, y, z)), D = (x, y, z) => V(x, y, z).applyQuaternion(cel.g.quaternion).toArray();
    manos.forEach((m, i) => { const k = i ? 1 : -1; m.ver(true); m.mano.g.scale.setScalar(s); m.H.copy(P(k * 1.0, -2.6, -0.5));
      m.poner(P(k * 0.53, -0.72, -0.15), { dir: D(-k * 0.2, 1, 0.1), curva: 0.55, giro: k * 1.35, codo: [k * 0.25 * s, -0.1, 0] }); });
  };
  // celular en la mano de él (plano medio): pantalla hacia su cara
  const enMano = (pos, incl = -0.55, nombre = 'CHAT', o = { n: 0 }) => {
    cel.g.visible = true; cel.g.scale.setScalar(0.55); cel.g.position.copy(pos); cel.g.rotation.set(incl, Math.PI, 0); cel.pantalla(nombre, o); cel.luz.color.set(0x9fd0ff); cel.luz.intensity *= 0.45;
  };
  const sostener = (pos) => { // las dos manos de él en el borde de abajo del celular
    [0, 1].forEach(i => { const s = i ? 1 : -1; brazoA(h, i, [pos.x + s * 0.29, pos.y - 0.38, pos.z - 0.05], { dir: [-s * 0.5, 0.45, 0.6], dorso: [s, -0.3, 0], curva: 0.75, codo: [s * 0.22, -0.2, 0] }); });
  };
  const ponerReloj = (pj, i, modo, o) => { pj.brazos[i].muneca.add(rj.g); rj.g.visible = true; pj.brazos[i].marca(false); rj.pantalla(modo, o); };
  // mano que rodea una muñeca (punto m): la palma la toma desde abajo y adelante, los dedos pasan por delante y se cierran arriba
  const agarrar = (br, pj, m) => {
    br.mano.g.scale.setScalar(0.78);
    brazoA(pj, 0, V(m.x - 0.05, m.y - 0.13, m.z - 0.11), { dir: [0.08, 0.99, -0.02], dorso: [0, 0, -1], curva: 0.2, codo: [-0.15, -0.35, 0.3] });
    [0, 1, 2, 3].forEach(i => br.mano.curvar(i, [1.25, 1.15, 0.95])); br.mano.curvar(4, [0.6, 0.8, 0.8]);
  };

  // acostada en la cama, de costado, cara a cámara, cabeza a +x
  const dormida = (t, { z = 0.5 } = {}) => {
    e1.visible = true; P1.position.set(0.07, 2.15, z); P1.rotation.set(0, -Math.PI / 2, 0); c.acostado(1, { lado: 1 }); c.respirar(t, 0.5); caraEn(c, t, [[0, 'dormido']]);
  };
  // él sentado detrás de ella
  const sentado = (t, { x = 0.12, z = -0.75, ry = 0 } = {}) => {
    el.visible = true; PE.position.set(x, 0, z); PE.rotation.set(0, ry, 0); h.sentadoCama({ alto: 2.15 }); vivo(h, t, { semilla: 3, cuanto: 0.6 });
  };
  // brazo de ella destapado sobre la sábana, muñeca vacía hacia la cámara
  const WRIST = V(0.18, 2.38, 1.68);
  const brazoAfuera = (w = WRIST) => { brazoA(c, 0, w, { dir: [-0.9, -0.12, 0.35], dorso: [0, 0.55, 0.83], codo: [-0.35, -0.2, 0.25], curva: 0.28 }); c.brazos[0].marca(true); };

  // polvo que se desprende del marco con cada golpe y cae
  const motas = (() => { const Q = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    return [0, 1, 2].map(j => { const base = [...Array(70)].map((_, i) => { const n = j * 100 + i; return [-4.6 + [-0.85, 0.15, 0.8][(i + j) % 3] + (Q(n) - 0.5) * (Q(n + 2) - 0.2) * 0.9, 5.5 + Q(n + 0.3) * 0.1, -3.88 + Q(n + 0.6) * 0.18, Q(n + 0.9), (Q(n + 1.3) - 0.5) * 0.25]; });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(210), 3));
      const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: 0xbdb6a8, size: 0.055, transparent: true, depthWrite: false })); p.userData.noZ = true; p.frustumCulled = false; p.visible = false; sc.add(p); return { p, base }; }); })();
  const caerPolvo = (t, lista) => motas.forEach(({ p, base }, j) => { const u = t - lista[j]; p.visible = u > 0 && u < 1.3; if (!p.visible) return; const a = p.geometry.attributes.position;
    base.forEach((b, i) => { const v = Math.max(0, u - b[3] * 0.28); a.setXYZ(i, b[0] + b[4] * v, b[1] - (0.25 + 1.6 * b[3]) * v - 0.9 * v * v, b[2] + 0.12 * v); }); a.needsUpdate = true; p.material.opacity = 0.7 * suave(0, 0.08, u) * (1 - suave(0.6, 1.3, u)); });

  // abajo de la cama: k = cuánto salió la mano, luz = reloj 0..1, ver = cuánto la descubre la luz verde
  const abajo = (t, k, luz, ver) => {
    larga.visible = true; larga.position.set(0.3, 0, 1.0); larga.rotation.y = 0.3; larga.scale.setScalar(0.95); larga.salir(k); revelar(ver);
    rl.g.visible = luz > 0.005; rl.g.rotation.set(0.6, 0, 0.35); rl.g.scale.setScalar(1.3);
    rl.pantalla(luz > 0.005 ? 'verde' : 'apagado', { t, luz: clamp(luz) }); rl.luz.intensity = luz * lerp(0.3, 2.3, ver); rl.luz.distance = lerp(1.2, 2.2, ver);
    sombraPiso.visible = velo.visible = true; abrirVelo(0);
    relleno.color.set(0x40ff90); relleno.position.set(0.9, 0.55, 3.0); relleno.intensity = 1.6 * ver * clamp(luz);
    return { expo: 1.15, sub: 0.82, fondo: false, brillo: 0, apert: 0.7, pies: 0 };
  };

  // cuadro de apertura y de cierre (u<0 al final para empalmar)
  const A0 = [{ p: [0.7, 5.1, 9.0], l: [0.82, 3.05, 0.1], f: 33 }, { p: [0.72, 5.0, 8.5], l: [0.84, 3.03, 0.1], f: 33 }];
  const apertura = (u) => {
    dormida(u); brazoAfuera(); sentado(u);
    const giro = tt => pista(tt, [[0, 0], [0.22, -0.07], [1.05, 0.66], [1.5, 0.62]]);
    const pos = V(-0.3, 3.2, 0.22); sostener(pos); enMano(pos, -0.75, 'CORRIENDO', { t: u }); cel.g.scale.setScalar(0.48);
    h.cab.rotation.y += giro(u); h.cab.rotation.x += pista(u, [[0, 0.16], [1.15, 0.22]]); h.cab.rotation.z -= 0.07 * pista(u, [[0.3, 0], [1.4, 1]]); h.torso.rotation.y += 0.09 * pista(u, [[0.35, 0], [1.6, 1]]);
    caraEn(h, u, [[0, 'preocupada']], { mira: [pista(u, [[0, 0], [0.3, 0.38], [0.8, 0.3], [1.2, 0.12]]), -0.15] });
    return { expo: 1.05, luzCara: { p: [-1.6, 5.2, 5], a: [0.5, 2.9, 0], i: 22, color: 0xbfdcff }, borde: [{ p: [3.2, 4.6, 1.5], i: 4 }], relleno: [[1.9, 3.9, 2.2], 5] };
  };

  // sentado leyendo el celular, detrás de la pantalla grande (cara iluminada)
  const fondoCara = (t) => { dormida(t); brazoAfuera(); sentado(t, { x: -0.6 }); h.g.updateMatrixWorld(true); };
  const camCara = (x, z = 0) => [{ p: [x, 4.6, 6.6 + z], l: [x, 3.1, -0.75], f: 30 }, { p: [x, 4.55, 6.1 + z], l: [x, 3.13, -0.75], f: 30 }];

  const tomas = [
    { id: 'a0', en: [0, 0], foto: 0.85, cam: A0,
      pose: ({ t }) => ({ ...apertura(t), ov: [{ tipo: 'gancho' }], sub: 0.8 }) },

    { id: 'a0b', en: [0, ix(0, 'su', 6)], foto: 0.7, cam: [{ p: [1.0, 4.4, 8.6], l: [1.0, 2.9, 0], f: 32 }, { p: [1.05, 4.35, 8.3], l: [1.05, 2.9, 0], f: 32 }],
      pose: ({ t }) => {
        dormida(t + 3); brazoAfuera();
        primerPlano(4.2, 0.45, 0.47 - 0.008 * t, 0.6, 'CORRIENDO', { t }, 0.03);
        relleno.color.set(0xe4dcf0); relleno.position.copy(enCam(3.2, 0.3, 0.78)); relleno.intensity = 1.1;
        return { ov: [], sub: 0.82, expo: 1.0, foco: 4.2, apert: 2.6, luzCara: { p: [2, 5.5, 4], a: [1.6, 2.6, 0.3], i: 24, color: 0xbfdcff } };
      } },

    // recuerdo: él le pone el reloj a ella (la ella de antes, ni pálida ni transpirada)
    { id: 'a1a', en: [1, 0], foto: 0.7, cam: [{ p: [-1.75, 3.9, 10.6], l: [-2.05, 2.95, 2.0], f: 33 }, { p: [-1.9, 3.8, 9.8], l: [-2.0, 3.0, 2.0], f: 33 }],
      pose: ({ t }) => {
        el.visible = e2.visible = true; h.dePie(); p.dePie(); p.agitar(0);
        P2.position.set(-2.65, 0, 2.7); P2.rotation.set(0, 0.5, 0); PE.position.set(-0.8, 0, 2.75); PE.rotation.set(0, -0.55, 0);
        vivo(h, t, { semilla: 3, cuanto: 0.7 }); vivo(p, t, { semilla: 8, cuanto: 0.6 });
        const llega = suave(0, 1.05, t), falta = 1 - llega, abrocha = suave(0.8, 1.15, t) * (1 - suave(1.45, 1.95, t));
        const w = V(-1.82, 2.6 - 0.16 * falta, 3.35 - 0.08 * falta);
        brazoA(p, 1, w, { dir: [0.9, 0.1, 0.35], dorso: [0, 0.55, 0.83], codo: [0.2, -0.45, 0], curva: 0.45 });
        ponerReloj(p, 1, t > 0.8 ? 'pulso' : 'apagado', { n: 72, t, luz: 0.7 }); rj.g.scale.setScalar(1.35);
        p.g.updateMatrixWorld(true); const m = mundoDe(p.brazos[1].muneca);
        brazoA(h, 1, [m.x + 0.07 + 0.22 * falta, m.y + 0.3 + 0.2 * falta, m.z + 0.02], { dir: [-0.4, -0.9, 0.1], dorso: [0, 0.3, 1], curva: 0.8, codo: [0.35, 0.05, 0.1] });
        brazoA(h, 0, [m.x + 0.14 + 0.26 * falta, m.y - 0.32 - 0.16 * falta - 0.045 * abrocha * Math.sin((t - 0.8) * 5), m.z - 0.08], { dir: [-0.6, 0.8, 0], dorso: [0, -0.3, 1], curva: 0.8, codo: [-0.1, -0.35, 0.1] });
        caraEn(h, t, [[0, 'sonrisa']], { mira: [-0.3, -0.25 + 0.3 * suave(1.0, 1.3, t)] }); caraEn(p, t, [[0, 'sonrisa']], { mira: [0.3, -0.2 + 0.2 * suave(1.1, 1.4, t)] });
        h.cab.rotation.x += 0.12 - 0.16 * suave(1.0, 1.4, t); p.cab.rotation.x += 0.1;
        return { calido: 1, sub: 0.79, expo: 0.95, luzCara: { p: [-0.5, 5, 8], a: [-1.8, 3.1, 2.7], i: 16, color: 0xffd6ac }, apert: 2.2 };
      } },

    { id: 'a1b', en: [1, ix(1, 'en', 6)], foto: 0.8, cam: [{ p: [0.25, 4.45, 5.6], l: [-0.2, 3.65, -0.7], f: 30 }, { p: [0.1, 4.4, 4.9], l: [-0.2, 3.75, -0.7], f: 30 }],
      pose: ({ t }) => {
        dormida(t); brazoAfuera(); sentado(t);
        const pos = V(-0.23, 3.15, 0.2); sostener(pos); enMano(pos, -0.55, 'MAPA', { punto: 0, t });
        h.cab.rotation.x += 0.06; caraEn(h, t, [[0, 'neutra'], [0.45, 'preocupada']], { mira: [0, -0.13] });
        return { expo: 1.05, luzCara: { p: [-1.4, 3.7, 3], a: [-0.2, 4.05, -0.7], i: 14, color: 0xbfdcff }, borde: [{ p: [2.4, 5, 0.6], i: 4 }] };
      } },

    { id: 'a2a', en: [2, 0], foto: 0.5, cam: [{ p: [1.15, 3.6, 2.2], l: [1.65, 3.05, -2.4], f: 30 }, { p: [1.3, 3.45, 1.4], l: [1.75, 3.0, -2.4], f: 30 }],
      pose: () => ({ expo: 1.3, luzCara: { p: [1, 4.5, 0], a: [1.8, 2.8, -2.4], i: 8, color: 0xbfdcff }, apert: 2.0 }) },

    { id: 'a2b', en: [2, ix(2, 'el', 4)], foto: 0.7, cam: [{ p: [0.7, 4.7, 9.0], l: [0.55, 1.9, 0.4], f: 33 }, { p: [0.7, 4.6, 8.5], l: [0.55, 1.9, 0.4], f: 33 }],
      pose: ({ t }) => {
        dormida(t);
        primerPlano(4.6, 0.42, 0.365, 0.55, 'MAPA', { punto: 0, t }, -0.02);
        return { expo: 1.0, sub: 0.73, foco: 4.6, apert: 1.4, brillo: 0.32 };
      } },

    { id: 'a3a', en: [3, 0], foto: 0.85, cam: [{ p: [0.4, 4.7, 8.4], l: [0.55, 3.2, 0], f: 32 }, { p: [0.7, 4.5, 7.4], l: [0.8, 3.25, 0], f: 32 }],
      pose: ({ t }) => {
        dormida(t); brazoAfuera();
        // toma envión, baja el torso con peso (la cabeza adelante) y el cuerpo se asienta
        const peso = tt => pista(tt, [[0, 0], [0.3, -0.09], [1.55, 1.06], [2.1, 1]]), k = peso(t), kc = peso(t + 0.18);
        sentado(t, { x: 0.15, z: -0.7 }); PE.position.y -= 0.05 * Math.max(0, peso(t - 0.1));
        h.torso.rotation.x += 0.36 * k; h.torso.rotation.z -= 0.2 * k; h.cab.rotation.y += 0.4; h.cab.rotation.x += 0.08 + 0.14 * kc; h.cab.rotation.z -= 0.12 * kc;
        caraEn(h, t, [[0, 'tierno'], [1.0, 'preocupada']], { mira: [0.25, -0.3] });
        c.cab.rotation.x += 0.02 * Math.sin(t * 2.1);
        return { expo: 1.05, ronca: 1, luzCara: { p: [0.5, 5.5, 4.5], a: [1.3, 3.0, 0], i: 20, color: 0xc4dcff }, borde: [{ p: [3.2, 4.6, 1.5], i: 4 }], relleno: [[1.6, 4.1, 2.0], 4] };
      } },

    { id: 'a3b', en: [3, ix(3, 'no', 8)], foto: 0.7, cam: [{ p: [0.3, 3.9, 4.6], l: [0.22, 2.4, 1.68], f: 25 }, { p: [0.25, 3.7, 4.15], l: [0.2, 2.4, 1.68], f: 25 }],
      pose: ({ t }) => {
        dormida(t); brazoAfuera();
        return { expo: 1.0, sub: 0.79, apert: 1.2, luzCara: { p: [-0.8, 4.4, 3.2], a: [0.15, 2.35, 1.5], i: 9, color: 0xd0e4ff }, borde: [{ p: [1.6, 3.2, 0.6], i: 3 }] };
      } },

    { id: 'a4a', en: [4, 0], foto: 0.85, cam: camCara(-0.2),
      pose: ({ t, T: W }) => {
        dormida(t); brazoAfuera(); sentado(t);
        const k = suave(W(4, 4) - 0.1, W(4, 4) + 0.15, t);
        primerPlano(3.6, 0.5, 0.65, 0.54, 'CHAT', { n: k > 0 ? 1 : 0, k, t }, 0.02);
        const toque = Math.abs(Math.sin(t * 11)) * (1 - k) * 0.03;
        manos.forEach((m, i) => { const F = m.F.clone(); F.y += i ? toque : -toque * 0.5; m.poner(F, m.args[1]); });
        caraEn(h, t, [[0, 'neutra']], { mira: [0.12 * Math.sin(t * 3), -0.3] });
        return { expo: 1.05, sub: 0.8, foco: 3.6, apert: 2.4, luzCara: { p: [-1.4, 4.5, 3], a: [-0.2, 4.15, -0.75], i: 14, color: 0xbfdcff } };
      } },

    { id: 'a4b', en: [4, ix(4, 'contestó', 6)], foto: 0.85, cam: camCara(-0.62),
      pose: ({ t, T: W }) => {
        fondoCara(t);
        const k = ant(W(4, 7) - 0.15, W(4, 7) + 0.15, t);
        primerPlano(3.9, 0.5, 0.775, 0.47, 'CHAT', k > 0.05 ? { n: 2, k: clamp(k, 0, 1.1), t, lado: -1 } : { n: 1, k: 1, escribiendo: true, t, lado: -1 }, -0.03);
        const susto = resorte(t, W(4, 7) + 0.1, { rebote: 0.15, dur: 0.5 });
        h.cab.rotation.x += 0.02 - 0.08 * susto; h.torso.rotation.x -= 0.04 * susto;
        caraEn(h, t, [[0, 'preocupada'], [W(4, 7) + 0.05, 'miedo', { dur: 0.15 }]], { mira: [0, -0.3] });
        return { expo: 1.05, sub: 0.11, foco: 5.6, apert: 0.9, luzCara: { p: [-1.6, 4.3, 2.5], a: [-0.6, 4.15, -0.75], i: 13, color: 0xbfdcff }, borde: [{ p: [1.8, 5, -1.6], i: 4 }] };
      } },

    { id: 'a5a', en: [5, 0], foto: 0.85, cam: [{ p: [0.2, 4.6, 8.8], l: [0.25, 3.0, 0], f: 31 }, { p: [0.2, 4.4, 8.0], l: [0.25, 2.95, 0.2], f: 31 }],
      pose: ({ t }) => {
        dormida(t); const w = V(0.3, 2.6, 1.65); brazoAfuera(w);
        sentado(t, { x: -0.45, z: -0.3 }); h.torso.rotation.x += 0.3;
        const k = pista(t, [[0, 0], [0.9, 1]]);
        ponerReloj(c, 0, t > 1.0 ? 'pulso' : 'apagado', { n: '--', t, luz: 0.3 }); rj.g.scale.setScalar(1.25); rj.luz.intensity *= 0.15;
        c.g.updateMatrixWorld(true); const m = mundoDe(c.brazos[0].muneca);
        [0, 1].forEach(i => { const s = i ? 1 : -1; brazoA(h, i, [m.x + s * lerp(0.6, 0.27, k), m.y + 0.03 + 0.02 * Math.sin(t * 7 + i), m.z - 0.2], { dir: [-s * 0.9, -0.3, 0.4], dorso: [0, 1, 0.2], curva: 0.7, codo: [s * 0.3, 0.05, 0] }); });
        h.cab.rotation.x += 0.02; h.cab.rotation.y += 0.15; caraEn(h, t, [[0, 'preocupada']], { mira: [0.1, -0.17] });
        return { expo: 1.05, luzCara: { p: [-1, 5, 4.6], a: [0.3, 3.0, 0.6], i: 20, color: 0xc4dcff }, borde: [{ p: [3.2, 4.6, 1.5], i: 4 }], brillo: 0.3 };
      } },

    { id: 'a5b', en: [5, ix(5, 'pulso', 9)], foto: 0.75, cam: [{ p: [0.55, 2.75, 5.5], l: [0.45, 1.55, 1.6], f: 30 }, { p: [0.55, 2.65, 5.1], l: [0.42, 1.55, 1.6], f: 30 }],
      pose: ({ t, T: W }) => {
        dormida(t, { z: 0.9 });
        const w = V(0.32, 2.02, 2.12);
        brazoA(c, 0, w, { dir: [-0.35, -0.94, 0.05], dorso: [0, 0.15, 1], codo: [-0.2, 0.3, 0.3], curva: 0.4 });
        ponerReloj(c, 0, 'pulso', { n: t < W(5, ix(5, 'cero', 10)) ? '--' : 0, t, luz: 0.85 }); rj.g.scale.setScalar(1.25);
        larga.visible = true; larga.position.set(0.92, 0, 0.7); larga.scale.setScalar(0.45); larga.puntas(1); rl.g.visible = false;
        return { expo: 1.05, sub: 0.13, apert: 1.0, foco: 3.9, brillo: 0.11, brilloEn: [0.95, 0.03, 0.75], luzCara: { p: [-1.5, 3.5, 4], a: [0.3, 1.8, 2], i: 7, color: 0xd0e4ff } };
      } },

    { id: 'a6', en: [6, 0], foto: 0.95, cam: camCara(-0.2),
      pose: ({ t, T: W }) => {
        dormida(t); brazoAfuera(); sentado(t, { x: -0.2 });
        const q = pista(t, [[0, 0], [W(6, 4) - 0.08, 0], [W(6, 4) + 0.04, 1], [W(6, 5) - 0.08, 1], [W(6, 5) + 0.04, 2], [W(6, 6) - 0.08, 2], [W(6, 6) + 0.04, 3]]);
        const salto = 1 + 0.4 * Math.max(...[4, 5, 6].map(w => { const u = t - W(6, w); return u > 0 && u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0; }));
        const baja = suave(W(6, 6) + 0.12, W(6, 6) + 0.55, t);
        primerPlano(3.6, 0.5, lerp(0.53, 0.7, baja), lerp(0.62, 0.5, baja), 'MAPA', { punto: q, t, salto, lado: -1 });
        h.cab.rotation.x += 0.2 - 0.24 * baja; caraEn(h, t, [[0, 'preocupada'], [W(6, 6) + 0.1, 'miedo']], { mira: [lerp(0, -0.35, baja), lerp(-0.3, 0.05, baja)] });
        return { expo: 1.05, sub: 0.11, foco: 3.6, apert: lerp(3.0, 1.0, baja), luzCara: { p: [-1.4, 4.5, 3], a: [-0.2, 4.15, -0.75], i: 14, color: 0xbfdcff } };
      } },

    // tres golpes secos: la puerta salta hacia adelante y se frena; la cámara acusa cada uno
    { id: 'a7a', en: [7, 0], foto: 0.8, cam: [{ p: [-3.5, 3.6, 5.8], l: [-4.55, 3.3, -4.0], f: 45 }, { p: [-3.6, 3.45, 5.2], l: [-4.55, 3.22, -4.0], f: 45 }],
      pose: ({ t }) => {
        const lista = [0.03, 0.27, 0.52], g = golpes(t, lista);
        // empujón mínimo: va, rebota una vez y queda quieta
        const emp = g < 0 ? 0 : g < 0.13 ? Math.sin(Math.PI * g / 0.13) : g < 0.23 ? -0.25 * Math.sin(Math.PI * (g - 0.13) / 0.1) : 0;
        cam.position.z -= 0.13 * emp;
        caerPolvo(t, lista);
        return { expo: 1.5, sub: 0.115, pies: 1, luzPasillo: 1, golpe: g, apert: 0.9, luzCara: { p: [-1.6, 5.4, 1.5], a: [-4.6, 2.8, -4.2], i: 34, color: 0xc4d8ff }, borde: [{ p: [-6.4, 4.2, -2.6], i: 5 }] };
      } },

    { id: 'a7b', en: [7, 1], foto: 0.8, cam: [{ p: [-0.85, 4.9, 8.8], l: [0.62, 3.15, 0.2], f: 41 }, { p: [-0.7, 4.8, 8.3], l: [0.62, 3.15, 0.25], f: 40 }],
      pose: ({ t }) => {
        dormida(t, { z: 0.65 }); sentado(t * 0.3, { x: -0.38, z: -0.35, ry: -0.5 });
        h.torso.rotation.x -= 0.04; h.cab.rotation.y += pista(t, [[0, 0], [0.4, -0.55]]);
        caraEn(h, t, [[0, 'sorpresa'], [0.6, 'miedo']], { mira: [-0.4, 0] });
        return { expo: 1.05, pies: 1, luzPasillo: 0.8, golpe: t + 1.0, luzCara: { p: [-3.5, 5.5, 4], a: [-0.8, 3.9, 0.8], i: 18, color: 0xc4dcff }, borde: [{ p: [-3, 3, -2], i: 5, color: 0xffa860 }], relleno: [[1.6, 4.0, 1.4], 4] };
      } },

    { id: 'a8a', en: [8, 0], foto: 0.85, cam: [{ p: [1.4, 4.5, 5.4], l: [1.84, 2.78, 0.55], f: 34 }, { p: [1.48, 4.38, 4.9], l: [1.84, 2.78, 0.55], f: 34 }],
      pose: ({ t, T: W }) => {
        dormida(t); brazoAfuera();
        const ab = W(8, 4) - 0.02; caraEn(c, t, [[0, 'dormido'], [ab, 'abiertos', { dur: 0.08 }]], { mira: [0, 0] });
        // de golpe: párpados y un sacudón mínimo de la cabeza; antes y después, nada
        c.cab.rotation.x -= 0.06 * resorte(t, ab, { rebote: 0.25, dur: 0.35 });
        cam.rotateZ(-0.75);
        return { expo: 1.05, sinCabecera: true, apert: 1.4, pies: 1, luzPasillo: 0.8, luzCara: { p: [0.4, 4.6, 3.6], a: [1.7, 2.9, 0.5], i: 14, color: 0xc4dcff }, borde: [{ p: [3.2, 3.6, -0.6], i: 5 }] };
      } },

    // la mano de ELLA se cierra sobre la muñeca de ÉL y tira; él se echa atrás y no se suelta
    { id: 'a8b', en: [8, ix(8, 'me', 8)], foto: 0.85, cam: [{ p: [1.15, 4.3, 8.5], l: [1.02, 2.75, 0.6], f: 36 }, { p: [1.12, 4.2, 8.0], l: [1.02, 2.75, 0.65], f: 35.5 }],
      pose: ({ t, T: W }) => {
        dormida(t); sentado(t, { x: -0.3, z: -0.25 });
        const g = W(8, ix(8, 'agarró', 9)), cierra = suave(g - 0.12, g + 0.04, t);
        // tirón seco hacia ella en "agarró"; él recupera y ella lo vuelve a atraer
        const tira = pista(t, [[0, 0], [g - 0.02, 0], [g + 0.2, 1], [g + 0.75, 0.35], [g + 1.15, 0.75], [g + 1.7, 0.45]]);
        const atras = pista(t, [[0, 0], [g + 0.04, -0.25], [g + 0.6, 1], [g + 1.15, 0.65], [g + 1.7, 0.95]]);
        const w = V(0.34 + 0.3 * tira - 0.14 * atras, 3.18 - 0.14 * tira + 0.08 * atras, 1.45 + 0.18 * tira - 0.08 * atras);
        h.torso.rotation.z += 0.2 * atras - 0.09 * tira; h.torso.rotation.x += 0.08 * tira - 0.2 * atras;
        brazoA(h, 1, w, { dir: [0.95, -0.2, 0.2], dorso: [0, 0.3, 1], curva: 0.1, codo: [0.1, -0.35, 0] });
        [0, 1, 2, 3, 4].forEach(i => h.brazos[1].mano.curvar(i, 0.35 + 0.25 * atras));
        el.updateMatrixWorld(true);
        const m = mundoDe(h.brazos[1].muneca);
        // la de ella rodea la muñeca: palma por detrás y arriba, dedos por delante y para abajo, pulgar por abajo
        const br = c.brazos[0]; br.mano.g.scale.setScalar(0.76);
        brazoA(c, 0, V(m.x - 0.13, m.y + 0.115, m.z - 0.15), { dir: [0, -0.08, 1], dorso: [0, 1, 0.08], curva: 0.2, codo: [-0.2, 0, 0.25] });
        [0, 1, 2, 3].forEach(i => br.mano.curvar(i, [lerp(0.15, 0.95, cierra), lerp(0.15, 1.55, cierra), lerp(0.1, 1.45, cierra)])); br.mano.curvar(4, lerp(0.1, 1.0, cierra));
        c.cab.rotation.x -= 0.05 * tira; c.cab.rotation.z += 0.05 * tira;
        caraEn(h, t, [[0, 'neutra'], [g + 0.02, 'sorpresa', { dur: 0.14 }], [g + 0.62, 'miedo']], { mira: [0.4, -0.22] }); h.cab.rotation.y += 0.45 - 0.08 * atras; h.cab.rotation.x += 0.1 - 0.1 * atras;
        caraEn(c, t, [[0, 'fijo']], { mira: [-0.2, 0.15] }); hablar(c, t + tomas[idx('a8b')].t0, T, 8, ix(8, 'no', 11), ix(8, 'abras', 13), { fuerza: 1.5 });
        larga.visible = true; larga.position.set(1.55, 0, 0.35); larga.scale.setScalar(0.5); larga.puntas(1); rl.g.visible = false;
        return { expo: 1.05, pies: 1, luzPasillo: 0.8, brillo: 0.1, brilloEn: [1.58, 0.03, 0.4], sub: 0.73, luzCara: { p: [-0.4, 5.6, 4.6], a: [1.1, 3.0, 0.5], i: 20, color: 0xc4dcff }, borde: [{ p: [3.2, 4.6, 1.5], i: 4 }] };
      } },

    { id: 'a9a', en: [9, 0], foto: 0.6, cam: camCara(-0.62),
      pose: ({ t, T: W }) => {
        fondoCara(t); caraEn(c, t, [[0, 'abiertos']]);
        primerPlano(3.9, 0.5, 0.625, 0.48, 'PULSO', { n: 180, t, lado: -1 }, 0.02);
        const w = W(9, ix(9, 'ciento', 4)), puerta = suave(w - 0.1, w + 0.25, t);
        h.cab.rotation.y += lerp(0.5, -0.5, puerta); h.cab.rotation.x += 0.08;
        caraEn(h, t, [[0, 'preocupada'], [w, 'desconfiada']], { mira: [lerp(0.35, -0.35, puerta), lerp(-0.2, 0, puerta)] });
        return { expo: 1.05, sub: 0.835, foco: 3.9, apert: 0.9, pies: 1, luzPasillo: 0.8, luzCara: { p: [-1.6, 4.3, 2.5], a: [-0.6, 4.15, -0.75], i: 14, color: 0xbfdcff }, borde: [{ p: [-3.4, 4, -1.5], i: 5, color: 0xffa860 }] };
      } },

    // la mano en el picaporte durante toda la frase; abre recién en "Abrí"
    { id: 'a9b', en: [9, ix(9, 'una', 6)], foto: 0.45, cam: [{ p: [-2.75, 3.9, 2.9], l: [-3.65, 2.75, -4.0], f: 40 }, { p: [-2.8, 3.85, 2.3], l: [-3.72, 2.75, -4.0], f: 40 }],
      pose: ({ t, d, T: W }) => {
        el.visible = true; h.dePie(); PE.position.set(-2.52, 0, -3.14); PE.rotation.set(0, Math.PI + 0.06, 0); vivo(h, t, { semilla: 3, cuanto: 0.4 });
        // la hoja arranca apenas antes de "Abrí", acelera y frena sola, y termina abierta del todo dentro de la toma
        const abre = W(9, ix(9, 'abrí', 11)), ini = abre - 0.55, fin = Math.min(d - 0.04, abre + 0.55), ab = suave(ini, fin, t);
        e2.visible = true; p.dePie(); P2.position.set(-4.75, 0, -5.45); P2.rotation.set(0, 0.22, 0); caraEn(p, t, [[0, 'miedo']]); p.respirar(t);
        h.cab.rotation.x += 0.08 * suave(0, 0.5, t) - 0.1 * suave(ini, abre + 0.2, t);
        h.torso.rotation.x += 0.05 * suave(0.1, 0.6, t) - 0.1 * suave(ini, fin, t);
        return { expo: 1.05, luzCara: { p: [-3.4, 4.6, -1.0], a: [-4.75, 2.8, -5.4], i: 16, color: 0xd4e4ff }, sub: 0.8, puerta: ab, pies: 1, luzPasillo: 1, apert: 0.8, despues: () => {
          set.puerta.updateMatrixWorld(true); const pomo = set.puerta.children[0].localToWorld(V(2.0, 2.6, 0.22));
          // va al picaporte, lo agarra cerrando la mano y lo suelta cuando la hoja ya se fue
          const agarre = suave(0.3, 0.6, t), ir = pista(t, [[0, 0], [0.55, 1]]), suelta = suave(0.08, 1, ab);
          const R = V(-3.3, 2.2, -3.3), M = V(pomo.x + 0.14, pomo.y - 0.03, pomo.z + 0.2), Q = R.clone().lerp(M, ir); Q.y += 0.12 * Math.sin(Math.PI * clamp(ir)); Q.lerp(V(-3.15, 1.9, -3.2), suelta);
          brazoA(h, 1, Q, { dir: [-0.85, 0, -0.5], dorso: [-0.3, 0.8, 0.5], curva: 1.1, codo: [0.08, -0.55, 0.05] });
          const curva = lerp(0.3, 1.25, agarre) - 0.8 * suelta; [0, 1, 2, 3, 4].forEach(i => h.brazos[1].mano.curvar(i, curva));
        }, borde: [{ p: [-2.2, 4.5, -1], i: 3 }] };
      } },

    { id: 'a10a', en: [10, 0], foto: 0.7, cam: [{ p: [-3.3, 3.65, 2.3], l: [-4.45, 2.9, -3.9], f: 30 }, { p: [-3.55, 3.6, 1.2], l: [-4.45, 2.95, -3.9], f: 30 }],
      pose: ({ t }) => {
        e2.visible = true; p.dePie(); P2.position.set(-4.45, 0, -4.0); P2.rotation.set(0, 0.2, 0); vivo(p, t, { semilla: 6, cuanto: 0.3 }); p.respirar(t, 0.4);
        // boqueadas parejas y hondas (~0.8 por segundo): suben rápido, bajan más lento
        const f = t * 3.6, b = 0.5 - 0.5 * Math.cos(f + 0.4 * Math.sin(f));
        // los hombros suben (la cabeza casi no): se ve que le cuesta respirar
        p.torso.position.y += 0.13 * b; p.cab.position.y -= 0.085 * b; p.torso.scale.x *= 1 + 0.07 * b; p.torso.scale.z *= 1 + 0.07 * b; p.cab.rotation.x -= 0.025 * b;
        // brazos cruzados, abrazándose: cada mano agarra el brazo del otro lado
        p.brazos[0].poner([0.3, 0.6 + 0.02 * b, 0.31], { codo: [-0.3, -0.36, 0.2], dir: [0.9, 0.3, -0.3], dorso: [0, 0, 1], curva: 0.55 });
        p.brazos[1].poner([-0.3, 0.46 + 0.02 * b, 0.4], { codo: [0.3, -0.38, 0.22], dir: [-0.9, 0.3, -0.3], dorso: [0, 0, 1], curva: 0.55 });
        p.cab.rotation.x += 0.06; caraEn(p, t, [[0, 'miedo']], { mira: [0.1, -0.05] });
        return { expo: 0.86, puerta: 1, luzPasillo: 0.75, apert: 1.6, sub: 0.8, luzCara: { p: [-2.6, 4.4, 0], a: [-4.45, 3.2, -4], i: 12, color: 0xd4e4ff }, borde: [{ p: [-5.6, 4.4, -4.6], i: 6, color: 0xffa860 }] };
      } },

    // primerísimo plano: las dos muñecas con la marca de la malla, su cara detrás; al fondo, la de la cama se incorpora
    { id: 'a10b', en: [10, ix(10, 'pero', 4)], foto: 0.85, cam: [{ p: [-1.82, 3.35, 7.9], l: [-1.82, 3.05, 4.2], f: 35 }, { p: [-1.82, 3.3, 7.6], l: [-1.82, 3.05, 4.2], f: 35 }],
      pose: ({ t, T: W }) => {
        e2.visible = true; p.dePie(); P2.position.set(-2.1, 0, 3.6); P2.rotation.set(0, 0.08, 0); p.respirar(t, 1);
        const sube = tt => pista(tt, [[0, 0], [0.14, -0.05], [0.66, 1.06], [0.95, 1]]);
        [0, 1].forEach(i => { const s = i ? 1 : -1, k = sube(t - i * 0.07); brazoA(p, i, [-2.0 + s * lerp(0.5, 0.21, k), lerp(1.8, 2.66, k), lerp(3.9, 4.6, k)], { dir: [s * 0.14, 1, 0.05], dorso: [0, 0, -1], codo: [s * 0.3, -0.5, 0.2], curva: 0.18 }); });
        const peso = sube(t - 0.12); p.torso.rotation.x -= 0.05 * peso;
        p.cab.rotation.x += 0.1 - 0.07 * peso; p.cab.rotation.z += 0.06 * peso;
        caraEn(p, t, [[0, 'preocupada']], { mira: [0.1, -0.05] });
        // atrás, la de la cama se incorpora: mismo rostro, pálida
        const s = pista(t, [[0, 0], [W(10, 7) - 0.5, 0], [W(10, 7) + 0.4, 1]]);
        e1.visible = true;
        P1.position.set(lerp(-0.9, -1.19, s), lerp(-0.45, 0.22, s), 0.6); P1.rotation.set(0, -0.2, 0); c.sentadoCama({ alto: 2.15 }); c.torso.rotation.x = lerp(-0.75, 0.05, s); c.torso.rotation.z = lerp(-0.25, 0, s);
        caraEn(c, t, [[0, 'abiertos'], [W(10, 7), 'fijo']], { mira: [-0.25, 0] });
        return { expo: 1.05, puerta: 1, luzPasillo: 0.8, tapa: 0.3, apert: 0.55, foco: 3.2, sub: 0.83, luzCara: { p: [-3.2, 4.8, 8], a: [-1.9, 2.9, 4.0], i: 14, color: 0xd4e4ff }, borde: [{ p: [-4, 4.5, 2.5], i: 5, color: 0xffa860 }], relleno: [[0.4, 4.6, 2.4], 10] };
      } },

    // abajo de la cama no se ve NADA; en "vibró" se prende solo el reloj, flotando
    { id: 'a11a', en: [11, 0], foto: 0.85, cam: [{ p: [0.4, 2.15, 7.0], l: [0.4, 0.55, 0.9], f: 34 }, { p: [0.4, 2.1, 6.4], l: [0.4, 0.5, 1.1], f: 33 }],
      pose: ({ t, T: W }) => {
        const u = t - W(11, 3);
        // dos pulsos suaves y queda encendido (así lo toma la toma siguiente)
        const luz = u <= 0 ? 0 : u < 0.99 ? (u < 0.33 ? 0.5 - 0.5 * Math.cos(u * Math.PI / 0.33) : 0.6 + 0.4 * Math.cos((u - 0.33) * Math.PI * 2 / 0.66)) : lerp(1, 0.75, suave(0.99, 1.3, u));
        return abajo(t, 0.3, luz, 0);
      } },

    // el reloj avanza hacia nosotros y recién ahí la luz verde descubre los dedos
    { id: 'a11b', en: [11, ix(11, 'puesto', 8)], foto: 0.95, cam: [{ p: [0.4, 2.1, 6.4], l: [0.4, 0.5, 1.1], f: 33 }, { p: [0.45, 2.05, 5.5], l: [0.45, 0.35, 1.75], f: 33 }],
      pose: ({ t, d }) => {
        const k = pista(t, [[0, 0.3], [0.64, 0.48], [1.05, 0.55], [1.34, 0.66], [1.64, 0.77], [1.93, 0.88], [2.34, 1]]);
        const ver = suave(0.02, 1.23, t);
        const o = abajo(t + 2, k, 0.75 + 0.25 * suave(0, 1.45, t) + 0.08 * Math.sin(t * 4), ver);
        // apoya el último dedo, se queda quieta y recién después viene despacio hacia nosotros
        const viene = suave(2.9, d + 0.25, t);
        larga.position.z += 0.3 * viene; rl.luz.intensity *= 1 + 0.1 * viene; relleno.position.z += 0.3 * viene;
        cam.position.z -= 0.32 * suave(2.5, d + 0.3, t);
        // detrás de la cama, de pie: las dos ellas descalzas y él (apenas los pies, que van apareciendo)
        el.visible = e1.visible = e2.visible = true; h.dePie(); c.dePie(); p.dePie();
        for (const q of [h, c, p]) q.torso.visible = false;
        PE.position.set(0.4, 0, -1.9); el.scale.setScalar(1.3); P1.position.set(1.55, 0, -2.0); P2.position.set(-0.75, 0, -2.0); PE.rotation.set(0, 0, 0); P1.rotation.set(0, -0.15, 0); P2.rotation.set(0, 0.15, 0);
        abrirVelo(suave(0.4, 2.0, t));
        const pies = suave(0.3, 2.0, t);
        return { ...o, sub: 0.12, puerta: 1, luzPasillo: pies, borde: [{ p: [0.4, 1.0, -3.2], i: 5 * pies, color: 0x8ab4ff }] };
      } },

    // las dos ellas le tienden la mano con la misma pose, una de cada lado
    { id: 'a12a', en: [12, 0], foto: 0.8, cam: [{ p: [-2.4, 4.5, 12.0], l: [-2.4, 3.0, 0.8], f: 38.5 }, { p: [-2.4, 4.4, 11.4], l: [-2.4, 3.0, 0.8], f: 38.5 }],
      pose: ({ t }) => {
        const k = pista(t, [[0.1, 0], [0.3, -0.08], [1.0, 1.06], [1.35, 1]]);
        el.visible = e1.visible = e2.visible = true;
        h.dePie(); PE.position.set(-2.4, 0, 0.4); PE.rotation.set(0, 0, 0); vivo(h, t, { semilla: 3, cuanto: 0.6 });
        P1.position.set(-1.0, 0, 1.0); P1.rotation.set(0, -0.35, 0); c.sentadoCama({ alto: 2.15 }); vivo(c, t, { semilla: 8, cuanto: 0.4 });
        P2.position.set(-3.8, 0, 1.6); P2.rotation.set(0, 0.35, 0); p.dePie(); vivo(p, t, { semilla: 8, cuanto: 0.4 });
        [[c, 0, -1], [p, 1, 1]].forEach(([q, i, s]) => {
          q.brazos[i].poner([s * lerp(0.55, 0.72, k), lerp(0.1, 0.42, k), lerp(0.3, 0.66, k)], { codo: [s * 0.2, -0.35, 0], dir: [s * 0.55, 0.05, 0.8], dorso: [0, -1, 0.2], curva: 0.18 });
          q.brazos[1 - i].poner([-s * 0.45, -0.05, 0.25], { codo: [-s * 0.2, 0, -0.1], curva: 0.4 });
          q.brazos[i].marca(true); q.cab.rotation.z += s * 0.08;
        });
        const mira = tt => pista(tt, [[0.3, 0], [0.8, 0.5], [1.55, 0.5], [2.15, -0.5], [2.95, -0.5], [3.5, 0.25], [4.3, 0]]), g = mira(t - 0.08);
        h.cab.rotation.y += g; h.cab.rotation.z -= 0.08 * g; h.torso.rotation.y += 0.16 * mira(t - 0.22);
        caraEn(h, t, [[0, 'miedo']], { mira: [0.6 * mira(t + 0.14), 0] }); caraEn(c, t, [[0, 'tierna']], { mira: [-0.35, 0] }); caraEn(p, t, [[0, 'tierna']], { mira: [0.35, 0] });
        return { ov: [{ tipo: 'carta', l1: '¿CAMA O', l2: 'PUERTA?' }], sub: 0.78, expo: 1.05, puerta: 1, luzPasillo: 1, tapa: 0.4, brillo: 0.3, luzCara: { p: [-2.4, 5.6, 7], a: [-2.4, 3.3, 1], i: 22, color: 0xd4e4ff }, borde: [{ p: [-5.6, 4.6, -1], i: 5, color: 0xffa860 }, { p: [0.4, 4.6, 0], i: 4 }] };
      } },

    { id: 'a12b', en: [12, ix(12, 'porque', 12)], foto: 0.95, cam: [A0[1], A0[0]],   // termina en el primer cuadro de a0
      pose: ({ t, d }) => ({ ...apertura(t - d), sub: 0.8, tEst: t - d }) },
  ];
  const idx = id => tomas.findIndex(q => q.id === id);
  const W = cortes(T, tomas);
  const parpadear = parpadeo(T, tomas, [[h, 3.1, 0.7, 0], [c, 3.7, 2.1, 0], [p, 2.6, 1.3, 0]]);

  const base = (t) => {
    el.visible = e1.visible = e2.visible = false; [el, e1, e2].forEach(g => { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); }); larga.visible = false; larga.scale.setScalar(1); larga.rotation.y = 0; cel.g.visible = false; cel.pantalla('APAGADA');
    manos.forEach(m => m.ver(false)); relleno.intensity = 0; relleno.color.set(0xbfdcff); sombraPiso.visible = velo.visible = false; revelar(1); motas.forEach(q => q.p.visible = false); p.agitar(1); c.brazos[0].mano.g.scale.setScalar(0.6);
    for (const q of [h, c, p]) { q.torso.visible = true; q.torso.rotation.set(0, 0, 0); q.torso.position.x = 0; q.cab.position.y = q === h ? 1.72 : 1.55; q.torso.position.y = q === h ? 1.85 : 1.75; q.torso.scale.set(1, 1, 1); q.cab.rotation.set(0, 0, 0); q.brazos.forEach(br => br.marca(false)); }
    rj.g.visible = false; rl.g.rotation.set(0, 0, 0); rj.g.scale.setScalar(1); rj.pantalla('apagado'); rl.g.scale.setScalar(1); rl.pantalla('apagado');
  };
  return { scene: sc, camera: cam, tomas, cuadro(i, tg) {
    const q = tomas[i], d = q.t1 - q.t0, t = tg - q.t0, k = clamp(t / d);
    const l = camara(cam, q.cam, avance(k));
    base(tg); sc.updateMatrixWorld(true);
    const o = q.pose({ t, k, d, T: (li, w, fin) => W(li, w, fin) - q.t0 });
    // el de atrás de la toma de cierre sigue el reloj de la apertura para empalmar
    const te = o.tEst ?? tg;
    // el brillo escondido aparece desde a2b (no en la apertura ni en el cierre, que es la misma)
    const br = o.brillo ?? (i >= idx('a2b') && q.id !== 'a12b' ? 0.3 : 0);
    set.fondoBajo.visible = o.fondo !== false; set.cabecera.visible = !o.sinCabecera;
    set.estado(te, { ...o, brilloAbajo: br, chispa: false, tapa: o.tapa ?? 0.9 });
    set.brillo.position.set(...(o.brilloEn || [0.75, 0.05, 0.55])); set.luzBajo.position.set(set.brillo.position.x, 0.35, set.brillo.position.z + 0.05);
    if (o.relleno) { relleno.position.set(...o.relleno[0]); relleno.intensity = o.relleno[1]; }
    o.despues?.();
    // nadie queda de estatua: respiración y cabeza que se mueve apenas (el de la cama, casi nada)
    [[h, 1, 0.4], [c, 0.9, 2.3], [p, 1.3, 4.1]].forEach(([q, a, f]) => {
      const w = q === p ? 4.2 : 1.9;
      q.torso.position.y += 0.022 * a * Math.sin(te * w + f); if (q === h) { q.torso.rotation.x += 0.014 * Math.sin(te * 2.3 + 1); q.torso.rotation.z += 0.011 * Math.sin(te * 1.45); }
      q.cab.rotation.x += 0.03 * a * Math.sin(te * 1.6 + f * 2); q.cab.rotation.z += 0.022 * a * Math.sin(te * 1.1 + f);
    });
    sc.updateMatrixWorld(true);
    parpadear(te, q.id === 'a8b' ? 1 : q.id === 'a9b' ? 2 : -1);   // no parpadean justo en el agarre ni al aparecer
    return { ...o, id: q.id, foco: o.foco ?? cam.position.distanceTo(l), apert: o.apert ?? 2.2, expo: o.expo ?? 1.0, bloom: 0.12 };
  } };
}
