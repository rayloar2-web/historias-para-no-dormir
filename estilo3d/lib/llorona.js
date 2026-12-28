// LA LLORONA (126): mujer altísima de blanco mojado, pelo negro larguísimo, piel gris azulada, ojos negros y lágrimas negras. Flota sin pies.
// Mira a +z, origen en el piso. Alto ≈6.2 (cara y≈5.35). Todo es función pura de lo pedido y de t (sin azar por cuadro).
import { THREE, V, mesh, grupo, tubo, esfera, paramet, azar, clamp, lerp, suave, mergeGeometries } from './base.js';
import { textura } from './materiales.js';
import { mano } from './personajes.js';

const PI = Math.PI, TAU = PI * 2, CINTURA = 3.25, B1 = 1.32, B2 = 1.38;

// ---------- materiales: tela mojada pálida + borde frío propio para que la silueta se lea de noche ----------
function materiales() {
  const uBorde = { value: 1 }, R = azar(126);
  const borde = (m, col, clave) => {
    m.onBeforeCompile = s => {
      s.uniforms.uBorde = uBorde;
      s.fragmentShader = 'uniform float uBorde;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float f = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.6); totalEmissiveRadiance += vec3(${col.join(',')}) * f * uBorde; }`);
    };
    m.customProgramCacheKey = () => 'llorona' + clave; return m;
  };
  const paño = (seed, rotura) => textura(1024, 512, c => {
    const r = azar(seed); c.fillStyle = '#e9ecee'; c.fillRect(0, 0, 1024, 512);
    // ruedo mojado y sucio (arriba del lienzo = abajo de la falda)
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(50,66,78,.85)'); g.addColorStop(.3, 'rgba(90,112,128,.45)'); g.addColorStop(.7, 'rgba(140,160,175,.08)'); g.addColorStop(1, 'rgba(140,160,175,0)'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 512, w = 3 + r() * 14, h = 40 + r() * 170; c.fillStyle = `rgba(70,92,115,${.07 + r() * .14})`; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${r() < .5 ? '80,95,110' : '255,255,255'},${r() * .22})`; c.fillRect(r() * 1024, r() * 512, 1 + r() * 2, 4 + r() * 16); }
    if (rotura) {
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
      for (let x = 0; x < 1024;) { const w = 14 + r() * 46, h = 14 + r() * r() * rotura; c.beginPath(); c.moveTo(x, -2); c.lineTo(x + w * (.3 + r() * .4), h); c.lineTo(x + w, -2); c.fill(); x += w * .8; }
      for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(r() * 1024, 20 + r() * 130, 1.5 + r() * 4, 14 + r() * 42, (r() - .5) * .3, 0, 7); c.fill(); }
    }
  });
  const tela = (map, extra = {}) => borde(new THREE.MeshStandardMaterial({ color: 0xd3dbe4, map, emissive: 0x6f86a8, emissiveMap: map, emissiveIntensity: 0.32, roughness: 0.55, side: THREE.DoubleSide, alphaTest: 0.5, ...extra }), ['0.14', '0.22', '0.36'], 'tela');
  const gota = textura(128, 128, c => { c.fillStyle = '#888'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { c.fillStyle = R() < .5 ? '#555' : '#bbb'; c.fillRect(R() * 128, R() * 128, 1.5, 2 + R() * 7); } }, false);
  return {
    uBorde,
    falda: tela(paño(31, 190)), forro: tela(paño(32, 260), { color: 0xaab6c6 }), cuerpo: tela(paño(33, 0), { bumpMap: gota, bumpScale: 1.5 }), manga: tela(paño(34, 230)),
    velo: tela(paño(35, 170), { transparent: true, opacity: 0.78, depthWrite: false, emissiveIntensity: 0.3 }),
    piel: borde(new THREE.MeshPhysicalMaterial({ color: 0x93a5b6, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.3, emissive: 0x141e2c, bumpMap: gota, bumpScale: 0.5 }), ['0.07', '0.13', '0.24'], 'piel'),
    cara: borde(new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.3, emissive: 0x111a28 }), ['0.07', '0.13', '0.24'], 'cara'),
    pelo: borde(new THREE.MeshPhysicalMaterial({ color: 0x07080d, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.35, side: THREE.DoubleSide }), ['0.05', '0.09', '0.19'], 'pelo'),
    negro: new THREE.MeshPhysicalMaterial({ color: 0x010103, roughness: 0.12, clearcoat: 1 }),
    fondo: new THREE.MeshBasicMaterial({ color: 0x04030a, side: THREE.DoubleSide }),
    labio: new THREE.MeshPhysicalMaterial({ color: 0x3c3f57, roughness: 0.4, clearcoat: 0.6 }),
    diente: new THREE.MeshStandardMaterial({ color: 0xb9bda8, roughness: 0.35, emissive: 0x1c2018 }),
  };
}

// superficie de la cara a partir de una dirección unitaria
const gs = (n, x, y, z, r) => Math.exp(-((n.x - x) ** 2 + (n.y - y) ** 2 + (n.z - z) ** 2) / (r * r));
function carne(n) {
  const p = V(n.x * 0.41, n.y * 0.56, n.z * 0.43);
  if (n.y < 0) { p.x *= 1 + n.y * 0.4 * suave(0, -1, n.y); p.z *= 1 + n.y * 0.1; }
  for (const s of [-1, 1]) {
    p.z -= 0.085 * gs(n, s * 0.37, 0.05, 0.93, 0.2);       // cuencas
    p.z -= 0.035 * gs(n, s * 0.45, -0.38, 0.8, 0.22);      // mejillas hundidas
    p.z += 0.018 * gs(n, s * 0.3, 0.3, 0.9, 0.2);
  }
  p.z += 0.085 * gs(n, 0, -0.2, 0.98, 0.095) + 0.035 * gs(n, 0, -0.04, 1, 0.1);
  p.z += 0.02 * gs(n, 0, -0.75, 0.66, 0.2);
  return p;
}
// punto sobre la cara por coordenadas frontales (u,v ∈ -1..1), separado `e`
const enCara = (u, v, e = 0) => { const n = V(u, v, Math.sqrt(Math.max(0.02, 1 - u * u - v * v))).normalize(); const p = carne(n); return p.addScaledVector(n, e); };
const mechon = (pts, r, seg = 26) => tubo(pts, t => r * Math.min(1, (1 - t) * 1.7 + 0.08) * (0.55 + 0.45 * Math.min(1, t * 5)), seg, 7, 0.45);

function cabeza(M, parent) {
  const cab = grupo(null, parent), R = azar(261);
  // cráneo con ojeras pintadas por vértice
  const geo = esfera(1, 96, 72), pos = geo.attributes.position, col = [], n = V();
  const base = new THREE.Color(0x98abbc), ojera = new THREE.Color(0x2c2f48), pomulo = new THREE.Color(0x687890), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    n.fromBufferAttribute(pos, i).normalize(); const p = carne(n); pos.setXYZ(i, p.x, p.y, p.z);
    c.copy(base); for (const s of [-1, 1]) { c.lerp(ojera, clamp(1.1 * gs(n, s * 0.37, 0.03, 0.93, 0.2))); c.lerp(pomulo, clamp(0.8 * gs(n, s * 0.45, -0.38, 0.8, 0.24))); }
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  mesh(geo, M.cara, null, cab);
  // ojos negros con un brillo mínimo, párpados y cejas tristes
  const brilloOjo = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.8, 3.4) });
  const ojos = [-1, 1].map(s => {
    const o = grupo(enCara(s * 0.37, 0.04, -0.028).toArray(), cab), bola = mesh(esfera(0.082, 32, 24), M.negro, null, o, { s: [1.12, 0.86, 0.6], cast: false });
    mesh(esfera(0.0095, 10, 8), brilloOjo, [-0.022, 0.022, 0.051], o, { cast: false });
    const arco = (dv, r) => mesh(tubo([-1, -0.5, 0, 0.5, 1].map(k => enCara(s * 0.37 + k * 0.17, 0.04 + dv * (1 - k * k * 0.75) - 0.012 * s * k, 0.008)), r, 20, 8), M.piel, null, cab, { cast: false });
    arco(0.13, 0.02); arco(-0.11, 0.013);
    mesh(tubo([enCara(s * 0.13, 0.33, 0.006), enCara(s * 0.33, 0.29, 0.012), enCara(s * 0.56, 0.18, 0.006)], t => 0.012 * (1 - 0.6 * t), 14, 7), M.pelo, null, cab, { cast: false });
    return { o, bola };
  });
  for (const s of [-1, 1]) mesh(esfera(0.014, 10, 8), M.fondo, enCara(s * 0.075, -0.25, 0.004).toArray(), cab, { cast: false });
  // lágrimas negras
  const lagrimas = [];
  for (const [s, du, largo, r] of [[-1, 0, 0.78, 0.017], [-1, -0.1, 0.45, 0.01], [1, 0.02, 0.72, 0.016], [1, -0.09, 0.4, 0.009]]) {
    const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(enCara(s * (0.36 + du + 0.03 * Math.sin(k * 7 + du * 20) + 0.03 * k), -0.05 - k * largo, 0.006)); }
    lagrimas.push(mesh(tubo(pts, t => r * (1 - 0.55 * t) + (t > 0.95 ? r * 0.5 : 0), 40, 7), M.negro, null, cab, { cast: false }));
  }
  // boca: se reconstruye según la sonrisa
  const boca = grupo(null, cab), piezas = [0, 1, 2].map((_, i) => mesh(new THREE.BufferGeometry(), i ? M.labio : M.fondo, null, boca, { cast: false }));
  const dientes = []; for (let i = 0; i < 22; i++) dientes.push(mesh(new THREE.ConeGeometry(0.014, 1, 6), M.diente, null, boca, { cast: false }));
  let kb = -1;
  const sonreir = (k, dientesK = 1) => {
    const clave = k + '|' + dientesK; if (clave === kb) return; kb = clave;
    const q = clamp(-k);   // k<0: boca de llanto (abierta, comisuras caídas, sin dientes)
    const w = lerp(0.2, 0.5, suave(0, 1, k)) + 0.08 * q, cur = lerp(-0.05, 0.2, suave(0.05, 1, k)) - 0.15 * q, abre = 0.15 * suave(0.2, 1, k) * dientesK + 0.11 * q;
    const sup = s => [s * w, -0.47 + cur * s * s + 0.012 * Math.cos(s * PI) * (1 - k)];
    const inf = s => { const [u, v] = sup(s); return [u, v - abre * (1 - s * s) * (1 - 0.15 * q) - 0.004]; };
    const linea = f => Array.from({ length: 13 }, (_, i) => { const [u, v] = f(i / 6 - 1); return enCara(u, v, 0.012); });
    piezas.forEach(m => m.geometry.dispose());
    piezas[0].geometry = paramet((a, b) => { const s = a * 2 - 1, p = sup(s), q = inf(s); return enCara(lerp(p[0], q[0], b), lerp(p[1], q[1], b), 0.007); }, 24, 4);
    piezas[1].geometry = tubo(linea(sup), t => 0.017 * Math.sin(PI * t) + 0.004, 36, 8);
    piezas[2].geometry = tubo(linea(inf), t => 0.02 * Math.sin(PI * t) + 0.003, 36, 8);
    dientes.forEach((d, i) => {
      const arriba = i < 12, j = arriba ? i : i - 12, m = arriba ? 12 : 10, s = (j + 0.5) / m * 1.7 - 0.85, [u, v] = arriba ? sup(s) : inf(s), h = 0.085 * abre / 0.15 * (1 - 0.5 * s * s) * (0.7 + 0.45 * Math.abs(Math.sin(i * 2.7)));
      d.visible = abre > 0.02 && k > 0; d.position.copy(enCara(u, v + (arriba ? -1 : 1) * h * 0.8, 0.014)); d.scale.set(1, h + 1e-4, 0.6); d.rotation.set(arriba ? PI : 0, 0, 0);
    });
  };
  sonreir(0);
  // pelo: casquete, mechones largos a los costados y atrás, y un mechón grande que tapa media cara (+x)
  const piel = (az, pol, k = 1) => V(Math.sin(pol) * Math.sin(az) * 0.43 * k, Math.cos(pol) * 0.585 * k, Math.sin(pol) * Math.cos(az) * 0.455 * k);
  mesh(paramet((u, v) => { const az = u * TAU, frente = Math.max(0, Math.cos(az)), pol = v * lerp(2.3, 0.78, suave(0.1, 0.75, frente)); return piel(az, pol, 1.035); }, 64, 24), M.pelo, null, cab);
  const grupos = Array.from({ length: 10 }, () => []), meter = (i, g) => grupos[i].push(g);
  for (let i = 0; i < 190; i++) {                                              // melena
    const az = 0.95 + R() * (TAU - 1.9), lado = Math.abs(Math.sin(az)), k = 1.04 + R() * 0.12, x = Math.sin(az), z = Math.cos(az);
    const largo = 1.4 + R() * 1.7 - 0.5 * suave(0.2, 0.9, z), abre = 1 + R() * 0.45;
    const a = piel(az * (1 + (R() - .5) * .06), 0.1 + R() * 0.45, 1.05), b = piel(az, 0.95, k + 0.03), d = piel(az, 1.55, k + 0.07);
    meter(z > 0.05 ? (x < 0 ? 0 : 1) : 2 + Math.floor((az - 1) / (TAU - 2) * 6) % 6, mechon([a, b, d,
      V(x * 0.47 * abre, -0.55, z * 0.42 - 0.06 * lado), V(x * 0.5 * abre + (R() - .5) * .14, -largo * 0.66, z * 0.45 - 0.14), V(x * 0.55 * abre + (R() - .5) * .3, -largo, z * 0.45 - 0.14 + (R() - .5) * .2)], 0.03 + R() * 0.028));
  }
  for (let i = 0; i < 42; i++) {                                              // mechón sobre la cara
    const f = i / 41, u = 0.19 + f * 0.62 + (R() - .5) * .09, L = 1.1 + R() * 1.5;
    const P = [piel(-0.25 + R() * 0.25, 0.22 + R() * 0.12, 1.07), piel(u * 0.9, 0.72, 1.12), enCara(u * 0.82, 0.3, 0.075 + R() * 0.035), enCara(u, -0.05, 0.07 + R() * 0.04), enCara(Math.min(0.9, u + 0.05), -0.45, 0.075), V(u * 0.45 + (R() - .5) * .1, -0.75, 0.33), V(u * 0.55 + (R() - .5) * .2, -L, 0.28 + R() * 0.12)];
    meter(i % 2 ? 8 : 9, mechon(P, 0.019 + R() * 0.022, 36));
  }
  for (let i = 0; i < 9; i++) {                                                // hebras finas del lado descubierto
    const u = -0.62 - R() * 0.2; meter(0, mechon([piel(-0.3, 0.3, 1.07), enCara(u * 0.9, 0.42, 0.04), enCara(u, -0.1, 0.05), V(u * 0.55, -0.8, 0.25), V(u * 0.7, -1.2 - R(), 0.2)], 0.01 + R() * 0.01));
  }
  const melena = grupos.map(l => mesh(mergeGeometries(l), M.pelo, null, cab));
  return { cab, ojos, sonreir, melena, lagrimas };
}

// -> {g, reposo(), respirar(t), deslizar(d,v), llorar(k), mirar(yaw,pitch), sonreir(k), estirarBrazo(lado,objMundo,k), abrirBrazos(k), agachar(k), velo(k), arrodillar(k), hundir(k), borde(k), cab, torso, brazos}
export function llorona() {
  const g = new THREE.Group(), M = materiales(), R = azar(262);
  const cuerpo = grupo(null, g), cintura = grupo([0, CINTURA, 0], cuerpo), pecho = grupo([0, 0.55, 0], cintura);
  // torso ceñido
  const vuelta = (parent, perfil, mat, chato = 0.68) => {
    const c = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
    mesh(paramet((u, v) => { const q = c.getPoint(v), a = u * TAU, k = 1 + 0.035 * Math.sin(a * 9 + q.y * 7) + 0.025 * Math.sin(a * 15 - q.y * 12); return V(Math.cos(a) * q.x * k, q.y, -Math.sin(a) * q.x * chato * k); }, 48, 24), mat, null, parent);
  };
  vuelta(cintura, [[0.29, -0.14], [0.25, 0.05], [0.28, 0.4], [0.34, 0.62]], M.cuerpo);
  vuelta(pecho, [[0.3, -0.04], [0.39, 0.22], [0.45, 0.46], [0.49, 0.6], [0.36, 0.74], [0.15, 0.82], [0.12, 0.86]], M.cuerpo, 0.6);
  for (const s of [-1, 1]) mesh(esfera(0.17, 24, 18), M.cuerpo, [s * 0.4, 0.59, 0], pecho, { s: [1.1, 0.95, 0.9] });
  // cuello del vestido y faja rasgada
  const escote = []; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; escote.push(tubo([V(Math.sin(a) * 0.14, 0.84, Math.cos(a) * 0.12), V(Math.sin(a) * 0.23, 0.74 - 0.05 * R(), Math.cos(a) * 0.2), V(Math.sin(a) * 0.3, 0.63 - 0.1 * R(), Math.cos(a) * 0.29)], t => 0.045 * (1 - t) + 0.004, 8, 6, 0.3)); }
  mesh(mergeGeometries(escote), M.cuerpo, null, pecho);
  mesh(new THREE.TorusGeometry(0.265, 0.04, 8, 40), M.forro, [0, 0.05, 0], cintura, { r: [PI / 2, 0, 0], s: [1, 0.7, 1] });
  // cuello y cabeza
  const cuello = grupo([0, 0.8, 0], pecho);
  mesh(tubo([V(0, -0.05, 0), V(0, 0.25, 0.02), V(0, 0.55, 0.03)], t => 0.14 - 0.035 * Math.sin(PI * t), 12, 16), M.piel, null, cuello);
  const nuca = grupo([0, 0.45, 0.02], cuello), C = cabeza(M, nuca); C.cab.position.set(0, 0.4, 0.03);

  // ---------- telas vivas: se recalculan por cuadro ----------
  const tela = (mat, nu, nv, parent) => { const geo = paramet(() => V(), nu, nv); const m = mesh(geo, mat, null, parent); m.frustumCulled = false;
    if (mat.transparent) m.castShadow = m.receiveShadow = false;
    return f => { const p = geo.attributes.position; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.setXYZ(j * (nu + 1) + i, q.x, q.y, q.z); } p.needsUpdate = true; geo.computeVertexNormals(); }; };
  const falda = tela(M.falda, 120, 36, cuerpo), sobre = tela(M.forro, 90, 24, cuerpo), velo = tela(M.velo, 48, 30, C.cab), cara = tela(M.velo, 28, 24, C.cab), capa = tela(M.velo, 40, 24, cuerpo);
  // jirones largos que arrastran
  const tiras = Array.from({ length: 12 }, (_, i) => ({ a: (i + R()) / 12 * TAU, f: R() * 6, l: 0.5 + R() * 0.7, pon: tela(M.manga, 4, 14, cuerpo) }));

  // ---------- brazos ----------
  const tramo = (mat, L, r0, r1) => { const q = grupo(null, cuerpo), largo = grupo(null, q); mesh(tubo([V(0, 0, 0), V(0, -L / 2, 0), V(0, -L, 0)], t => lerp(r0, r1, t), 20, 14), mat, null, largo); mesh(esfera(r0, 16, 12), mat, null, q); const fin = mesh(esfera(r1 * 1.08, 16, 12), mat, [0, -L, 0], q); return { q, largo, fin, L }; };
  const tender = (t, A, B) => { const d = B.clone().sub(A), L = d.length(); t.q.position.copy(A); t.q.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); t.largo.scale.y = L / t.L; t.fin.position.y = -L; };
  const brazos = [-1, 1].map(s => {
    const alto = tramo(M.cuerpo, B1, 0.14, 0.11), bajo = tramo(M.piel, B2, 0.075, 0.048);
    const m = mano(M.piel, { tam: 0.92, largo: 2.15, liso: true }); cuerpo.add(m.g); m.g.scale.set(0.62, 0.55, 0.94);   // mano flaca, dedos largos
    const pano = tela(M.manga, 40, 14, cuerpo);
    return { s, alto, bajo, m, pano };
  });
  function ik(A, T, l1, l2, polo) {
    const d = T.clone().sub(A), D0 = d.length(); d.normalize();
    const est = Math.max(1, D0 / ((l1 + l2) * 0.985)); l1 *= est; l2 *= est;   // si no llega, el brazo se alarga
    const D = clamp(D0, Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.01), a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize();
    return [A.clone().addScaledVector(d, a).addScaledVector(p, h), A.clone().addScaledVector(d, D)];
  }

  const E0 = { t: 0, desliza: 0, vel: 0, llora: 0, yaw: 0, pitch: 0, sonrie: 0, dientes: 1, abre: 0, agacha: 0, velo: 1, rodilla: 0, hunde: 0, b0: 0, b1: 0 };
  const E = { ...E0 }, objetivo = [V(), V()];
  let firma = '';
  const aplicar = () => {
    g.updateWorldMatrix(true, false);
    const f = Object.values(E).join() + (E.b0 ? objetivo[0].toArray() + g.matrixWorld.elements.join() : '') + (E.b1 ? objetivo[1].toArray() + g.matrixWorld.elements.join() : '');
    if (f === firma) return; firma = f;
    const t = E.t, ag = suave(0, 1, E.agacha), ro = suave(0, 1, E.rodilla), ll = suave(0, 1, E.llora), ab = suave(0, 1, E.abre), vel = E.vel;
    const flota = 0.07 * Math.sin(t * 1.15) * (1 - ro), sollozo = ll * Math.max(0, Math.sin(t * 3.4)) ** 2;
    cuerpo.position.set(0, 0.04 + flota - 6.6 * E.hunde, 0);
    cintura.position.set(0, lerp(lerp(CINTURA, 1.5, ag), 1.75, ro), -0.55 * ag);
    cintura.rotation.set(0.07 * vel + 0.62 * ag + 0.08 * ll + 0.06 * ro, 0, 0.018 * Math.sin(t * 0.7));
    pecho.rotation.set(0.12 * ll + 0.2 * ag + 0.04 * sollozo + 0.012 * Math.sin(t * 1.5), 0, 0); pecho.position.y = 0.55 + 0.05 * sollozo;
    cuello.rotation.set(-0.35 * ag + 0.22 * ll + 0.06 * ro, 0, 0);
    nuca.rotation.set(-(cintura.rotation.x + pecho.rotation.x) * 0.75 * (1 - ll * 0.45) + 0.05 * ll - E.pitch, E.yaw, 0.1 + 0.03 * Math.sin(t * 0.55) - 0.1 * ll, 'YXZ');
    C.sonreir(E.sonrie, E.dientes);
    cintura.updateMatrix(); pecho.updateMatrix(); cuello.updateMatrix(); nuca.updateMatrix(); C.cab.updateMatrix();
    const Mc = cintura.matrix, Mp = Mc.clone().multiply(pecho.matrix), Mh = Mp.clone().multiply(cuello.matrix).multiply(nuca.matrix).multiply(C.cab.matrix);
    const en = (x, y, z, m = Mp) => V(x, y, z).applyMatrix4(m);
    // el pelo cuelga: compensa la inclinación de la cabeza
    const caida = -(cintura.rotation.x + pecho.rotation.x + cuello.rotation.x + nuca.rotation.x);
    C.melena.forEach((m, i) => { const fr = i === 8 || i === 9 || i < 2; m.rotation.set((fr ? 0.008 : 0.02) * Math.sin(t * 0.9 + i) + clamp(caida * 0.35, -0.2, 0.2) * (fr ? 0.2 : 1) + 0.1 * vel * (fr ? 0.2 : 1), 0, (fr ? 0.008 : 0.022) * Math.sin(t * 0.75 + i * 1.7)); });
    // falda: de la cintura al ruedo, con pliegues y ondas lentas
    const P = cintura.position, suelo = -cuerpo.position.y + flota + 0.3 - 6.6 * E.hunde, ancho = 1.25 + 0.45 * ag + 0.65 * ro;
    const hacer = (u, v, k, largo, fase) => {
      const a = u * TAU, ca = Math.cos(a), sa = Math.sin(a), w = v * largo;
      const piso = lerp(suelo, suelo - 0.12, Math.max(ag, ro));
      const pliegue = 1 + (0.13 * Math.sin(a * 11 + fase) + 0.08 * Math.sin(a * 5 + w * 3 + fase * 2)) * w;
      const r = (lerp(0.27, ancho, Math.pow(w, 1.5) * (1 - ro) + Math.pow(w, 0.7) * ro) * pliegue + 0.09 * w * w * Math.sin(a * 3 - t * 1.5 + w * 4 + fase)) * k;
      const cola = (0.35 + 1.5 * vel) * w * w;
      let y = lerp(P.y + 0.02, piso, w) + 0.1 * w * w * Math.sin(a * 2 + t * 1.2 + fase) + 0.07 * vel * w * w;
      return V(sa * r + 0.09 * w * w * Math.sin(t * 0.8 + fase), Math.max(y, piso - 0.05), P.z * (1 - w) + ca * r * 0.8 - cola - 0.08 * w * Math.sin(t * 0.9));
    };
    falda((u, v) => hacer(u, v, 1, 1, 0));
    sobre((u, v) => hacer(u, v, 1.07, 0.62 + 0.06 * Math.sin(u * TAU * 3), 2.3));
    tiras.forEach(({ a, f, l, pon }) => pon((u, v) => {
      const q = hacer(a / TAU, 0.8, 1.03, 1, 0), an = 0.12 * (1 - v * 0.9), lado = V(Math.cos(a), 0, -Math.sin(a));
      return q.add(V(Math.sin(a) * 0.45 * v * l + 0.12 * v * Math.sin(t * 1.3 + f + v * 4), -v * l * 0.55, Math.cos(a) * 0.35 * v * l - v * (0.3 + vel) + 0.12 * v * Math.sin(t * 1.1 + f * 2 + v * 3))).addScaledVector(lado, (u - 0.5) * an * 2)
        .max(V(-9, suelo - 0.22, -9));
    }));
    // velo: toca sobre la cabeza y caída larga por detrás
    velo((u, v) => {
      const az = 0.98 + u * (TAU - 1.96), x = Math.sin(az), z = Math.cos(az), baja = suave(0.3, 1, v);
      const pol = Math.min(v * 4, 1) * 1.6, r = 1.27 + 0.04 * Math.sin(az * 9);
      const q = V(x * Math.sin(pol) * 0.43 * r, Math.cos(pol) * 0.585 * r + 0.035, Math.sin(pol) * z * 0.455 * r);
      if (v > 0.25) { const w = (v - 0.25) / 0.75; q.set(x * (0.546 + 0.52 * Math.pow(w, 0.6)) * (1 + 0.1 * w * Math.sin(az * 8)), 0.02 - 2.15 * w, z * (0.578 + 0.34 * w) - 0.3 * w - 0.25 * vel * w * w);
        q.x += 0.07 * w * Math.sin(t * 1.1 + az * 2 + w * 3); q.z += 0.09 * w * w * Math.sin(t * 1.4 + az * 3 + w * 4); q.y += w * clamp(caida * 0.2, -0.1, 0.1); }
      return q;
    });
    // velo delantero: 0 cubre la cara, 1 recogido sobre la frente
    const k = suave(0, 1, E.velo);
    cara((u, v) => {
      const az = -1.05 + u * 2.1, x = Math.sin(az), z = Math.cos(az), arco = Math.sin(PI * k);
      const pol = v * 1.5, tapa = v < 0.45 ? V(x * Math.sin(pol * 2.2) * 0.5, Math.cos(pol * 1.5) * 0.66, z * (0.1 + 0.5 * Math.sin(pol * 2))) :
        V(x * (0.5 + 0.08 * v), lerp(0.66 * Math.cos(0.45 * 1.5 * 1.5), -1.05, (v - 0.45) / 0.55) + 0.04 * Math.sin(az * 7), z * 0.56 + 0.02 * Math.sin(az * 9 + t));
      const p2 = 0.1 + v * 0.55, arriba = V(x * Math.sin(p2) * 0.57, Math.cos(p2) * 0.73 + 0.04 + 0.03 * Math.sin(az * 11) * v, z * Math.sin(p2) * 0.62);
      tapa.z += 0.03 * v * Math.sin(t * 1.3 + az * 3);
      return tapa.lerp(arriba, k).add(V(0, 0.3 * arco * v, 0.55 * arco * v));
    });
    // capa corta de velo sobre hombros y espalda
    capa((u, v) => {
      const az = 1.25 + u * (TAU - 2.5), x = Math.sin(az), z = Math.cos(az);
      const q = en(x * (0.3 + 0.42 * v), 0.95 - 1.5 * v * v - 0.2 * v, z * (0.2 + 0.4 * v) - 0.08);
      q.x += 0.1 * v * Math.sin(t * 1.2 + az * 3 + v * 3); q.z -= 0.55 * v * v * (vel + 0.3) - 0.12 * v * Math.sin(t * 1.5 + az * 2 + v * 4); return q;
    });
    // brazos y manos
    const inv = g.matrixWorld.clone().invert();
    brazos.forEach((b, i) => {
      const s = b.s, S = en(s * 0.5, 0.57 + 0.05 * sollozo, 0);
      // reposo: cuelgan largos, apenas adelante
      let W = S.clone().add(V(s * 0.3, -2.45 + 0.05 * Math.sin(t * 1.1 + s), 0.3 + 0.05 * Math.sin(t * 0.8 + s * 2) - 0.7 * vel));
      let polo = V(s, -0.2, -0.9), dir = V(s * 0.02, -1, 0.14), dorso = V(s, 0, 0.45), curva = 0.2, abre = 0.6;
      const mez = (k2, w2, p2, d2, o2, c2, a2) => { if (k2 <= 0) return; W.lerp(w2, k2); polo.lerp(p2, k2); dir.lerp(d2, k2).normalize(); dorso.lerp(o2, k2); curva = lerp(curva, c2, k2); abre = lerp(abre, a2, k2); };
      mez(Math.max(ag, ro) * (1 - ab), V(s * 0.95, Math.max(1.1 - cuerpo.position.y, 0.3), 0.75), V(s, 0, -0.6), V(s * 0.1, -0.8, 0.6), V(s * 0.4, 0.6, 0.6), 0.28, 0.9);
      mez(ab, en(s * 2.15, 0.15 + 0.08 * Math.sin(t * 1.2 + s), 1.15), V(s * 0.3, -1, -0.3), V(s * 0.75, 0.05, 0.65), V(s * 0.1, 0.5, -1), 0.14, 1.3);
      mez(ll, en(s * 0.27, -0.46 + 0.02 * sollozo, 0.64, Mh), V(s * 0.8, -1, 0.15), V(-s * 0.12, 1, -0.16), V(0, 0.1, 1), 0.26, 0.55);
      const kb = suave(0, 1, E['b' + i]);
      if (kb > 0) {
        const obj = objetivo[i].clone().applyMatrix4(inv).sub(cuerpo.position), d = obj.clone().sub(S).normalize();
        mez(kb, obj.clone().addScaledVector(d, -0.62), V(s * 0.6, -0.8, -0.4), d, V(s * 0.3, 1, 0.1), 0.14, 1.1);
      }
      const [K, F] = ik(S, W, B1, B2, polo); tender(b.alto, S, K); tender(b.bajo, K, F);
      const z = dir.clone().normalize(), y = dorso.clone().addScaledVector(z, -dorso.dot(z)).normalize(), x = y.clone().cross(z);
      b.m.g.position.copy(F).addScaledVector(z, -0.03); b.m.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
      for (let d = 0; d < 5; d++) { const c = curva * (d === 4 ? 0.5 : 1 + 0.14 * d) + 0.04 * Math.sin(t * 0.9 + d + s); b.m.curvar(d, [c * 0.7, c * 1.2, c * 1.1]); }
      b.m.dedos.forEach((d, n) => { d[0].parent.rotation.y = [-0.1, -0.03, 0.04, 0.13, -0.75][n] + [-0.14, -0.05, 0.05, 0.16, -0.15][n] * abre; });
      // manga colgante, rota, desde el brazo hasta medio antebrazo
      b.pano((u, v) => {
        const top = u < 0.5 ? S.clone().lerp(K, 0.45 + u * 1.1) : K.clone().lerp(F, (u - 0.5) * 1.1);
        const a = v * TAU, eje = (u < 0.5 ? K.clone().sub(S) : F.clone().sub(K)).normalize(), l1 = V(0, 0, 1).cross(eje).normalize(), l2 = eje.clone().cross(l1);
        const r = 0.15 + 0.07 * u, cae = Math.max(0, -Math.cos(a)), baja = (0.2 + 1.1 * Math.sin(PI * clamp(u * 0.95))) * cae * cae * (0.75 + 0.3 * Math.abs(Math.sin(u * 23 + s)));
        const lado = l1.y < 0 ? -1 : 1;
        top.addScaledVector(l1, -Math.cos(a) * r * lado).addScaledVector(l2, Math.sin(a) * r);
        top.y -= baja; top.z += 0.08 * baja * Math.sin(t * 1.4 + u * 5 + s); top.x += 0.06 * baja * Math.sin(t * 1.1 + u * 4);
        return top;
      });
    });
  };
  g.updateMatrixWorld = function (force) { aplicar(); THREE.Group.prototype.updateMatrixWorld.call(this, force); };
  const set = n => (k = 1) => { E[n] = k; };
  const reposo = () => { Object.assign(E, E0); M.uBorde.value = 1; };
  const api = {
    g, cab: C.cab, torso: pecho, brazos, ojos: C.ojos, reposo,
    respirar: set('t'),
    deslizar: (d = 0, v = 1) => { E.vel = clamp(v); return d; },
    llorar: set('llora'), sonreir: (k = 1, dientes = 1) => { E.sonrie = k; E.dientes = dientes; }, abrirBrazos: set('abre'), agachar: set('agacha'), velo: set('velo'), arrodillar: set('rodilla'), hundir: set('hunde'),
    mirar: (yaw = 0, pitch = 0) => { E.yaw = yaw; E.pitch = pitch; },
    estirarBrazo: (lado, obj, k = 1) => { const i = lado > 0 ? 1 : 0; objetivo[i].copy(Array.isArray(obj) ? V(...obj) : obj); E['b' + i] = k; },
    borde: (k = 1) => { M.uBorde.value = k; },
  };
  g.pj = { nombre: 'llorona', g, cab: C.cab, torso: pecho, reposo };
  aplicar();
  return api;
}
