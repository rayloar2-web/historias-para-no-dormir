// EL POMBERO (guaraní): duende petiso y retacón del monte, piel de corteza y musgo, manos y pies muy peludos, descalzo, agachado,
// sombrero de paja roto. Mira a +z, origen en el piso, alto ≈2.9 encorvado. Todo es función pura de lo pedido (sin azar por cuadro).
// También: manoPeluda() (brazo suelto que agarra), huellaPie()/huellas() (barro) y barroCoco() (embarra al Coco sin tocar el collar).
import { THREE, V, mesh, grupo, tubo, esfera, torno, esculpir, paramet, azar, clamp, lerp, suave, mergeGeometries } from './base.js';
import { textura } from './materiales.js';
import { mano } from './personajes.js';

const PI = Math.PI, TAU = PI * 2, B1 = 0.94, B2 = 0.94, L1 = 0.56, L2 = 0.56, CADERA = 0.94;
export const PASO = 0.62, SEG_PASO = 0.75;   // avance por paso y segundos que dura

// ---------- materiales ----------
function materiales() {
  const uBorde = { value: 1 }, R = azar(131);
  const corteza = textura(512, 512, c => {
    c.fillStyle = '#77745a'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 300; i++) { const x = R() * 512, y = R() * 512, r = 6 + R() * 34; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, R() < .5 ? 'rgba(25,16,10,.55)' : 'rgba(158,152,118,.45)'); g.addColorStop(1, 'rgba(60,45,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 620; i++) { let x = R() * 512, y = R() * 512; c.strokeStyle = `rgba(18,14,8,${.4 + R() * .55})`; c.lineWidth = .8 + R() * 2.6; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += R() * 14 - 7; y += 6 + R() * 15; c.lineTo(x, y); } c.stroke(); }
    for (let i = 0; i < 48; i++) { const x = R() * 512, y = R() * 512, r = 14 + R() * 38; for (let k = 0; k < 120; k++) { const a = R() * TAU, d = R() * r; c.fillStyle = `rgba(${70 + R() * 30 | 0},${88 + R() * 40 | 0},${42 + R() * 20 | 0},${.25 + R() * .55})`; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + R() * 3.5, 0, 7); c.fill(); } }
  });
  const paja = textura(256, 256, c => {
    c.fillStyle = '#857044'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) { c.fillStyle = `rgba(${R() < .5 ? '40,28,10' : '205,180,120'},${R() * .55})`; const h = R() < .5; c.fillRect(R() * 256, R() * 256, h ? 8 + R() * 22 : 1.6, h ? 1.6 : 8 + R() * 22); }
    for (let i = 0; i < 24; i++) { const x = R() * 256, y = R() * 256, r = 10 + R() * 30; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(28,20,8,.7)'); g.addColorStop(1, 'rgba(28,20,8,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  });
  const borde = (m, fuerza, clave) => {
    m.onBeforeCompile = s => {
      s.uniforms.uBorde = uBorde;
      s.fragmentShader = 'uniform float uBorde;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float f = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.8) * smoothstep(-0.4, 0.8, dot(normal, normalize(vec3(-0.6, 0.7, 0.2))));
          totalEmissiveRadiance += vec3(0.07, 0.12, 0.17) * f * uBorde * ${fuerza.toFixed(2)}; }`);
    };
    m.customProgramCacheKey = () => 'pombero' + clave; return m;
  };
  const piel = borde(new THREE.MeshPhysicalMaterial({ color: 0xc6c8b4, map: corteza, bumpMap: corteza, bumpScale: 9, roughness: 0.82, emissive: 0x0c0d08 }), 0.7, 'p');
  piel.userData.piel = true; piel.userData.sss = 0.4;
  const cara = borde(new THREE.MeshPhysicalMaterial({ color: 0xdcdec8, map: corteza, bumpMap: corteza, bumpScale: 7, vertexColors: true, roughness: 0.78, emissive: 0x0e100a }), 0.7, 'c');
  cara.userData.piel = true; cara.userData.sss = 0.4;
  return {
    uBorde, piel, cara,
    pelo: borde(new THREE.MeshPhysicalMaterial({ color: 0x120c09, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color(0x3a2c20), side: THREE.DoubleSide }), 0.7, 'h'),
    vello: borde(new THREE.MeshStandardMaterial({ color: 0x1d130c, roughness: 0.75 }), 0.3, 'v'),
    paja: borde(new THREE.MeshStandardMaterial({ color: 0xb8aa90, map: paja, bumpMap: paja, bumpScale: 4, roughness: 0.9, side: THREE.DoubleSide }), 0.8, 's'),
    trapo: borde(new THREE.MeshStandardMaterial({ color: 0x262319, bumpMap: paja, bumpScale: 2, roughness: 1, side: THREE.DoubleSide }), 0.8, 't'),
    musgo: borde(new THREE.MeshStandardMaterial({ color: 0x36421f, bumpMap: corteza, bumpScale: 6, roughness: 1 }), 0.8, 'm'),
    labio: new THREE.MeshPhysicalMaterial({ color: 0x232014, roughness: 0.6 }),
    fondo: new THREE.MeshBasicMaterial({ color: 0x050302, side: THREE.DoubleSide }),
    diente: new THREE.MeshStandardMaterial({ color: 0xb4a067, roughness: 0.4, emissive: 0x1c1808 }),
    una: new THREE.MeshStandardMaterial({ color: 0x17100a, roughness: 0.35 }),
  };
}

const eje = V(0, -1, 0);
const tender = (o, A, B, L) => { const d = B.clone().sub(A); o.position.copy(A); o.scale.set(1, d.length() / L, 1); o.quaternion.setFromUnitVectors(eje, d.normalize()); };
function ik(A, T, l1, l2, polo) {
  const d = T.clone().sub(A), D = clamp(d.length(), Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.005); d.normalize();
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize();
  return [A.clone().addScaledVector(d, a).addScaledVector(p, h), A.clone().addScaledVector(d, D)];
}
// pelos: nPelos mechones finos alrededor de puntos dados por f(u) -> [posición, normal]
function vello(parent, mat, n, f, cae, largo, r, R) {
  const L = [];
  for (let i = 0; i < n; i++) {
    const [p, nm] = f(R), l = largo * (0.6 + R() * 0.8), d = V(...cae).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(0.7));
    const q = p.clone().addScaledVector(nm, l * 0.55).addScaledVector(d, l * 0.35), w = q.clone().addScaledVector(nm, l * 0.15).addScaledVector(d, l * 0.55);
    L.push(tubo([p, q, w], t => r * (1 - t) + 0.0015, 6, 5));
  }
  return mesh(mergeGeometries(L), mat, null, parent);
}
const enElipsoide = (c, s, filtro = () => true) => R => { let u; do { u = V(R() - .5, R() - .5, R() - .5).multiplyScalar(2); } while (u.lengthSq() > 1 || u.lengthSq() < 0.05 || !filtro(u.normalize())); return [V(c[0] + u.x * s[0], c[1] + u.y * s[1], c[2] + u.z * s[2]), V(u.x / s[0], u.y / s[1], u.z / s[2]).normalize()]; };
const enCilindro = (z0, z1, r0, r1, ejeY = true) => R => { const t = R(), a = R() * TAU, r = lerp(r0, r1, t), v = lerp(z0, z1, t), c = Math.cos(a), s = Math.sin(a); return ejeY ? [V(c * r, v, s * r), V(c, 0, s)] : [V(c * r, s * r, v), V(c, s, 0)]; };

// mano de dedos gruesos, peluda, con uñas negras (dedos hacia +z, se curvan a -y)
function manoGorda(M, tam, R) {
  const m = mano(M.piel, { tam, largo: 1.08, liso: true });
  m.dedos.forEach((d, i) => {
    const r = [0.055, 0.058, 0.056, 0.049, 0.066][i] * 1.02;
    d.forEach((j, k) => {
      const l = j.userData.L, rr = r * (1.25 - 0.17 * k);
      mesh(tubo([V(0, 0, 0), V(0, 0, l * 0.5), V(0, 0, l)], t => rr * (1 - 0.12 * t) * (1 + 0.1 * Math.sin(t * PI)), 8, 10), M.piel, null, j);
      if (k < 2) vello(j, M.vello, 9, R2 => { const a = 0.15 + R2() * (PI - 0.3); return [V(Math.cos(a) * rr, Math.sin(a) * rr, R2() * l), V(Math.cos(a), Math.sin(a), 0)]; }, [0, 0, 0.6], 0.06, 0.006, R);
    });
    const u = d.at(-1); mesh(tubo([V(0, r * 0.45, u.userData.L * 0.7), V(0, r * 0.45, u.userData.L + 0.05), V(0, 0.005, u.userData.L + 0.1)], t => r * 0.5 * (1 - t) + 0.002, 6, 7), M.una, null, u);
  });
  mesh(esculpir(esfera(1, 32, 24), p => { p.x *= 0.23 * (1 + 0.25 * p.z); p.y *= 0.11; p.z *= 0.21; }), M.piel, [0, 0, 0.14], m.g);
  vello(m.g, M.vello, 90, enElipsoide([0, 0.01, 0.13], [0.22, 0.1, 0.19], u => u.y > -0.1), [0, 0, 0.8], 0.1, 0.008, R);
  return m;
}

// pie enorme, descalzo y peludo. Origen = tobillo; suela a y=-0.17; dedos hacia +z. s = lado
function pie(M, s, R) {
  const g = new THREE.Group();
  mesh(esculpir(esfera(1, 48, 32), p => { const z = p.z; p.x *= 0.215 * (1 + 0.3 * z); p.y *= p.y > 0 ? 0.17 * (1 - 0.45 * Math.max(0, z)) : 0.075; p.z *= 0.38; }), M.piel, [0, -0.095, 0.17], g);
  mesh(esfera(0.13, 24, 18), M.piel, [0, -0.02, 0], g);
  [[-0.155, 0.098, 0.47], [-0.035, 0.066, 0.52], [0.062, 0.06, 0.505], [0.145, 0.055, 0.47], [0.22, 0.05, 0.42]].forEach(([x, r, z]) => {
    const px = x * s;
    mesh(tubo([V(px * 0.75, -0.11, z - 0.19), V(px, -0.17 + r + 0.012, z - 0.06), V(px * 1.06, -0.17 + r * 0.95, z + 0.04)], t => r * (0.9 + 0.1 * Math.sin(t * PI)), 12, 14), M.piel, null, g);
    mesh(esfera(r * 0.93, 16, 12), M.piel, [px * 1.06, -0.17 + r * 0.95, z + 0.04], g);
    mesh(esfera(r * 0.55, 14, 10), M.una, [px * 1.07, -0.17 + r * 1.5, z + 0.085], g, { s: [1, 0.5, 0.9] });
    vello(g, M.vello, 9, enElipsoide([px, -0.17 + r * 1.3, z - 0.04], [r * 0.9, r * 0.7, r], u => u.y > 0.3), [0, 0, 0.6], 0.09, 0.008, R);
  });
  vello(g, M.vello, 150, enElipsoide([0, -0.08, 0.1], [0.23, 0.16, 0.3], u => u.y > 0.05 && (u.z < 0.4 || Math.abs(u.x) > 0.6)), [0, -0.3, 0.8], 0.13, 0.009, R);
  return g;
}

// ---------- cabeza ----------
const gs = (n, x, y, z, r) => Math.exp(-((n.x - x) ** 2 + (n.y - y) ** 2 + (n.z - z) ** 2) / (r * r));
function carne(n) {
  const p = V(n.x * 0.56, n.y * 0.47, n.z * 0.47);
  if (n.y < 0) { p.x *= 1 + 0.1 * suave(0, -0.5, n.y) - 0.34 * suave(-0.6, -1, n.y); }
  for (const s of [-1, 1]) {
    p.z -= 0.075 * gs(n, s * 0.34, 0.1, 0.93, 0.2);                 // cuencas
    p.z += 0.06 * gs(n, s * 0.3, 0.34, 0.89, 0.17);                 // arco de la ceja
    p.x += s * 0.03 * gs(n, s * 0.75, -0.1, 0.65, 0.25); p.z += 0.03 * gs(n, s * 0.55, -0.1, 0.83, 0.18);
  }
  p.z += 0.1 * gs(n, 0, -0.1, 0.99, 0.12) + 0.035 * gs(n, 0, 0.12, 0.99, 0.09) + 0.05 * gs(n, 0, -0.78, 0.62, 0.25);
  for (const s of [-1, 1]) p.z += 0.045 * gs(n, s * 0.12, -0.15, 0.98, 0.08);
  return p;
}
const enCara = (u, v, e = 0) => { const n = V(u, v, Math.sqrt(Math.max(0.02, 1 - u * u - v * v))).normalize(); return carne(n).addScaledVector(n, e); };

function sombrero(M) {
  const g = new THREE.Group(), R = azar(58);
  const muescas = [[0.75, 0.22, 0.42], [-2.2, 0.25, 0.3], [2.4, 0.12, 0.34], [-0.9, 0.09, 0.2]];
  const deformar = p => {
    const r = Math.hypot(p.x, p.z), a = Math.atan2(p.x, p.z);
    if (r > 0.47) {
      const w = (r - 0.47) / 0.55; let k = 1 + 0.05 * Math.sin(a * 13 + 1) * w + 0.035 * Math.sin(a * 29) * w;
      for (const [a0, an, h] of muescas) { const d = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); k -= h * Math.max(0, 1 - Math.abs(d) / an) * w; }
      p.x *= k; p.z *= k; p.y += w * (0.07 * Math.sin(3 * a + 2) + 0.035 * Math.sin(7 * a)) - w * w * (0.06 + 0.07 * Math.max(0, -Math.cos(a)));
    } else if (p.y > 0.3) { p.y -= 0.09 * Math.exp(-(p.x * p.x) / 0.02) - 0.07 * p.x; }
    return p;
  };
  mesh(esculpir(torno([[0.001, 0.44], [0.2, 0.47], [0.35, 0.42], [0.43, 0.3], [0.46, 0.12], [0.49, 0.045], [0.65, 0.03], [0.85, 0.015], [1.02, 0], [1.02, -0.035], [0.8, -0.03], [0.55, -0.015], [0.4, 0.01]], 128), deformar), M.paja, null, g);
  mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 48), M.trapo, [0, 0.11, 0], g, { r: [PI / 2, 0.05, 0] });
  const pajas = [];
  for (let i = 0; i < 190; i++) {
    const a = R() * TAU, r = 0.9 + R() * 0.1, da = (R() - .5) * 0.2, l = 0.07 + R() * 0.16;
    const p = deformar(V(Math.sin(a) * r, -0.015, Math.cos(a) * r)), q = deformar(V(Math.sin(a + da) * (r + l), -0.02, Math.cos(a + da) * (r + l)));
    q.y += (R() - 0.6) * 0.09; pajas.push(tubo([p, p.clone().lerp(q, 0.5), q], t => 0.011 * (1 - t) + 0.0015, 4, 5));
  }
  for (let i = 0; i < 9; i++) { const a = R() * TAU; pajas.push(tubo([V(Math.sin(a) * 0.12, 0.42, Math.cos(a) * 0.12), V(Math.sin(a) * 0.17, 0.52 + R() * 0.08, Math.cos(a) * 0.17), V(Math.sin(a) * 0.27, 0.52 + R() * 0.1, Math.cos(a) * 0.27)], t => 0.012 * (1 - t) + 0.0015, 6, 5)); }
  mesh(mergeGeometries(pajas), M.paja, null, g);
  return g;
}

function cabeza(M, parent) {
  const cab = grupo(null, parent), R = azar(202), c = grupo([0, 0.26, 0.08], cab);
  const geo = esfera(1, 112, 80), pos = geo.attributes.position, col = [], n = V();
  const claro = new THREE.Color(1.12, 1.05, 0.98), ojera = new THREE.Color(0.25, 0.2, 0.17), verde = new THREE.Color(0.7, 0.95, 0.55), k = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    n.fromBufferAttribute(pos, i).normalize(); const p = carne(n); pos.setXYZ(i, p.x, p.y, p.z);
    k.copy(claro); for (const s of [-1, 1]) k.lerp(ojera, clamp(1.15 * gs(n, s * 0.34, 0.1, 0.93, 0.19))); k.lerp(verde, clamp(gs(n, -0.6, -0.4, 0.7, 0.35) + gs(n, 0.2, 0.6, 0.77, 0.3)));
    col.push(k.r, k.g, k.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  mesh(geo, M.cara, null, c);
  // ojos chicos de animal: ámbar que brilla solo, pupila rasgada
  const iris = new THREE.MeshBasicMaterial({ color: 0xffc238 }), glint = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2.6) }), negro = new THREE.MeshPhysicalMaterial({ color: 0x040302, roughness: 0.15, clearcoat: 1 });
  const ojos = [-1, 1].map(s => {
    const o = grupo(enCara(s * 0.33, 0.1, 0.0).toArray(), c); o.rotation.y = s * 0.25;
    const bola = grupo(null, o);
    mesh(esfera(0.066, 24, 18), negro, null, bola, { s: [1.15, 0.8, 0.5], cast: false });
    mesh(esfera(0.041, 24, 18), iris, [0, 0, 0.022], bola, { s: [1, 0.92, 0.45], cast: false });
    mesh(esfera(0.02, 12, 10), negro, [0, 0, 0.039], bola, { s: [0.45, 1.5, 0.4], cast: false });
    mesh(esfera(0.008, 8, 6), glint, [-0.016, 0.016, 0.043], bola, { cast: false });
    for (const [dy, r] of [[0.062, 0.028], [-0.058, 0.016]]) mesh(tubo([V(-0.095, dy * 0.2 - s * 0.008, 0.01), V(0, dy, 0.04), V(0.095, dy * 0.2 + s * 0.02, 0.01)], t => r * (0.5 + 0.5 * Math.sin(t * PI)), 16, 8), M.piel, null, o);
    vello(c, M.pelo, 46, R2 => { const t = R2(), q = enCara(s * lerp(0.1, 0.58, t), 0.24 + 0.1 * t + (R2() - .5) * 0.05, 0.025); return [q, q.clone().normalize()]; }, [s * 0.9, 0.35, 0], 0.11, 0.009, R);
    return { o, bola };
  });
  for (const s of [-1, 1]) mesh(esfera(0.024, 10, 8), M.fondo, enCara(s * 0.1, -0.19, 0.008).toArray(), c, { s: [1, 0.7, 1], cast: false });
  // orejas en punta, peludas
  for (const s of [-1, 1]) { const o = grupo([s * 0.53, -0.02, -0.02], c, [0, s * 0.35, 0]); mesh(tubo([V(0, 0, 0), V(s * 0.09, 0.03, 0), V(s * 0.19, 0.17, -0.03)], t => 0.1 * (1 - t) + 0.008, 14, 12, 0.45), M.piel, null, o); vello(o, M.vello, 24, enElipsoide([s * 0.08, 0.05, 0], [0.09, 0.08, 0.05]), [s * 0.4, 0.5, 0], 0.11, 0.007, R); }
  // boca de oreja a oreja
  const boca = grupo(null, c), piezas = [0, 1, 2].map(i => mesh(new THREE.BufferGeometry(), i ? M.labio : M.fondo, null, boca, { cast: false }));
  const dientes = []; for (let i = 0; i < 28; i++) dientes.push(mesh(new THREE.ConeGeometry(0.022, 1, 6), M.diente, null, boca, { cast: false }));
  let clave = '';
  const poner = (son, mand) => {
    const q = son.toFixed(4) + '|' + mand.toFixed(4); if (q === clave) return; clave = q;
    const w = lerp(0.68, 0.86, son), sube = lerp(0.07, 0.19, son), ab = 0.035 + 0.11 * son + 0.3 * mand;
    const sup = s => [s * w, -0.4 + sube * s * s * s * s + 0.02 * Math.sin(s * 7)];
    const inf = s => { const [u, v] = sup(s); return [u * (1 - 0.02 * mand), v - ab * Math.pow(Math.max(0, 1 - s * s), 0.7) - 0.006]; };
    const linea = f => Array.from({ length: 17 }, (_, i) => { const [u, v] = f(i / 8 - 1); return enCara(u, v, 0.016); });
    piezas.forEach(m => m.geometry.dispose());
    piezas[0].geometry = paramet((a, b) => { const s = a * 2 - 1, p = sup(s), r = inf(s); return enCara(lerp(p[0], r[0], b), lerp(p[1], r[1], b), 0.008); }, 40, 8);
    piezas[1].geometry = tubo(linea(sup), t => 0.014 * Math.sin(PI * t) + 0.004, 48, 8);
    piezas[2].geometry = tubo(linea(inf), t => 0.018 * Math.sin(PI * t) + 0.004, 48, 8);
    dientes.forEach((d, i) => {
      const arriba = i < 15, j = arriba ? i : i - 15, m = arriba ? 15 : 13, s = (j + 0.5) / m * 1.66 - 0.83, [u, v] = arriba ? sup(s) : inf(s);
      const h = Math.min(0.09, 0.085 * ab / 0.14) * (0.45 + 0.75 * Math.abs(Math.sin(i * 2.3 + 0.5))) * (1 - 0.35 * s * s);
      d.visible = ab > 0.05; d.position.copy(enCara(u, v + (arriba ? -1 : 1) * h * 0.85, 0.024)); d.scale.set(1, h + 1e-4, 0.7); d.rotation.set(arriba ? PI : 0, 0, 0.18 * Math.sin(i * 5));
    });
  };
  poner(0.15, 0);
  // barba rala del mentón
  vello(c, M.vello, 90, R2 => { const u = (R2() - .5) * 0.9, v = -0.82 - R2() * 0.12; const p = enCara(u, v); return [p, p.clone().normalize()]; }, [0, -1.2, 0], 0.17, 0.008, R);
  // melena enmarañada: casquete + mechones; los de +x le tapan media cara
  const piel = (az, pol, k = 1) => V(Math.sin(pol) * Math.sin(az) * 0.575 * k, Math.cos(pol) * 0.49 * k, Math.sin(pol) * Math.cos(az) * 0.485 * k);
  mesh(paramet((u, v) => { const az = u * TAU, frente = Math.max(0, Math.cos(az)), pol = v * lerp(2.2, 0.72, suave(0.2, 0.75, frente)); return piel(az, pol, 1.035 + 0.02 * Math.sin(az * 17 + pol * 9)); }, 72, 24), M.pelo, null, c);
  const L = [], mechon = (pts, r) => L.push(tubo(pts, t => r * Math.min(1, (1 - t) * 1.5 + 0.05), 18, 6, 0.55));
  const onda = (p, a) => p.add(V((R() - .5) * a, (R() - .5) * a, (R() - .5) * a));
  for (let i = 0; i < 170; i++) {
    const az = 0.75 + R() * (TAU - 1.5), p0 = 0.15 + R() * 0.9, p1 = Math.min(p0 + 0.9 + R() * 0.5, 2.1), k = 1.04 + R() * 0.06;
    const a = piel(az, p0, 1.0), b = onda(piel(az + (R() - .5) * .3, (p0 + p1) / 2, k + 0.1), 0.1), d = onda(piel(az + (R() - .5) * .4, p1, k + 0.12 + R() * 0.2), 0.12); d.y -= 0.08 + R() * 0.18;
    mechon([a, b, onda(b.clone().lerp(d, 0.55), 0.14), d], 0.022 + R() * 0.026);
  }
  for (let i = 0; i < 44; i++) {   // flequillo corto y revuelto
    const az = (R() - .5) * 1.7, a = piel(az, 0.3 + R() * 0.4), b = piel(az + (R() - .5) * .3, 0.95, 1.12), d = piel(az + (R() - .5) * .5, 1.05 + R() * 0.18, 1.13); mechon([a, b, d], 0.02 + R() * 0.018);
  }
  for (let i = 0; i < 46; i++) {   // cortina sobre la mitad +x
    const x = 0.14 + i / 45 * 0.38 + (R() - .5) * 0.05, fin = -0.12 - R() * 0.5 - 0.12 * (i % 3 === 0), cara = (y, e) => { const v = clamp(y / 0.47, -0.9, 0.9), u = clamp(x / 0.56, -0.93, 0.93); const q = enCara(u, v, e); q.y = y; if (y < -0.4) q.z = enCara(u, -0.85, e).z + 0.03; return q; };
    if (Math.abs(x - 0.19) < 0.045 && i % 4) continue;   // un claro por donde se ve el ojo
    mechon([piel(x * 1.3, 0.35 + R() * 0.2), onda(cara(0.26, 0.1), 0.04), onda(cara(0.08, 0.1 + R() * 0.04), 0.07), onda(cara(fin * 0.6, 0.09 + R() * 0.05), 0.08), onda(cara(fin, 0.08), 0.09)], 0.012 + R() * 0.017);
  }
  for (let i = 0; i < 70; i++) { const az = 0.7 + R() * (TAU - 1.4), a = piel(az, 0.8 + R() * 1.1, 1.05); mechon([a, onda(a.clone().multiplyScalar(1.2), 0.15), onda(a.clone().multiplyScalar(1.34), 0.25)], 0.008 + R() * 0.008); }   // pelos parados
  mesh(mergeGeometries(L), M.pelo, null, c);
  const s = sombrero(M); s.position.set(0, 0.31, -0.06); s.rotation.set(-0.2, 0, 0.09); c.add(s);
  return { cab, c, ojos, sombrero: s, poner, iris, glint };
}

// -> {g, reposo(), respirar(t), ojos(k), sonreir(k), mandibula(k), agachar(k), sentar(k), mirar(yaw,pitch), brazo(lado,objetivo,k),
//     caminar(k pasos)->avance, borde(k), comprimir(k), cab, torso, brazos, pies, sombrero}
export function pombero() {
  const g = new THREE.Group(), cuerpo = grupo(null, g), M = materiales(), R = azar(58);
  const cadera = grupo([0, CADERA, -0.12], cuerpo), lomo = grupo(null, cadera);
  // tronco de barril con joroba, musgo y pelo
  mesh(esculpir(esfera(1, 72, 56), p => {
    const n = p.clone(), k = 1 + 0.035 * Math.sin(n.x * 11 + n.y * 5) * Math.sin(n.z * 9 - n.y * 7);
    p.x *= 0.52 * k * (1 + 0.16 * suave(-0.2, 0.7, n.y)); p.y *= 0.6 * k; p.z *= 0.41 * k * (n.z < 0 ? 1 + 0.28 * suave(-0.2, 0.8, n.y) : 1 + 0.1 * suave(0.2, -0.7, n.y));
  }), M.piel, [0, 0.5, 0], lomo);
  for (const s of [-1, 1]) mesh(esfera(0.27, 32, 24), M.piel, [s * 0.45, 0.85, -0.02], lomo, { s: [1.15, 1, 1] });
  mesh(esfera(0.34, 32, 24), M.piel, [0, 0.9, -0.14], lomo, { s: [1.5, 1, 0.9] });
  for (const s of [-1, 1]) vello(lomo, M.vello, 230, enElipsoide([s * 0.45, 0.87, -0.04], [0.32, 0.28, 0.3], u => u.y > -0.2 && u.x * s > -0.4), [s * 0.25, -0.8, -0.2], 0.15, 0.009, R);
  vello(lomo, M.vello, 420, enElipsoide([0, 0.62, -0.05], [0.55, 0.55, 0.47], u => u.z < -0.25), [0, -1, -0.15], 0.17, 0.01, R);
  vello(lomo, M.vello, 130, enElipsoide([0, 0.6, 0.03], [0.4, 0.45, 0.39], u => u.z > 0.5 && Math.abs(u.x) < 0.6), [0, -1, 0], 0.11, 0.006, R);
  for (const [x, y, z, r] of [[-0.5, 1.0, -0.12, 0.14], [-0.2, 1.05, -0.36, 0.17], [0.47, 0.78, -0.3, 0.13], [0.62, 0.95, 0.02, 0.09], [-0.3, 0.55, -0.45, 0.11]]) {
    mesh(esculpir(esfera(r, 24, 18), p => { const k = 1 + 0.28 * Math.sin(p.x * 55) * Math.sin(p.y * 49 + p.z * 41); p.multiplyScalar(k); p.y *= 0.6; }), M.musgo, [x, y, z], lomo);
  }
  // calzón de trapo rotoso y soga
  const falda = grupo([0, 0.08, 0], cadera);
  mesh(paramet((u, v) => { const a = u * TAU, comido = v > 0.99 ? 0.14 * Math.abs(Math.sin(u * 37)) + 0.08 * Math.sin(u * 91) : 0, r = lerp(0.44, 0.52, v) * (1 + 0.07 * v * Math.sin(u * 53)); return V(Math.sin(a) * r, 0.14 - v * 0.52 + comido * v, Math.cos(a) * r * 0.78); }, 80, 10, 3, 1), M.trapo, null, falda);
  mesh(new THREE.TorusGeometry(0.455, 0.035, 10, 48), M.paja, [0, 0.17, 0], falda, { r: [PI / 2, 0, 0], s: [1, 0.78, 1] });
  const cuello = grupo([0, 0.9, 0.24], lomo), C = cabeza(M, cuello);

  const piernas = [-1, 1].map(s => {
    const hueso = (L, r0, r1, n) => { const o = grupo(null, cuerpo); mesh(tubo([V(0, 0, 0), V(0, -L / 2, 0), V(0, -L, 0)], t => lerp(r0, r1, t) * (1 + 0.1 * Math.sin(t * PI)), 24, 20), M.piel, null, o); mesh(esfera(r0, 20, 16), M.piel, null, o); mesh(esfera(r1 * 1.08, 20, 16), M.piel, [0, -L, 0], o); vello(o, M.vello, n, enCilindro(0, -L, r0 * 0.95, r1), [0, -1, 0], 0.13, 0.009, R); return o; };
    const muslo = hueso(L1, 0.23, 0.15, 60), canilla = hueso(L2, 0.155, 0.11, 100), p = pie(M, s, R); p.scale.setScalar(1.18); cuerpo.add(p);
    return { s, muslo, canilla, pie: p };
  });
  const brazos = [-1, 1].map(s => {
    const alto = grupo(null, cuerpo), bajo = grupo(null, cuerpo);
    mesh(tubo([V(0, 0, 0), V(0, -B1 / 2, 0), V(0, -B1, 0)], t => lerp(0.17, 0.11, t) * (1 + 0.16 * Math.sin(t * PI)), 30, 20), M.piel, null, alto);
    mesh(esfera(0.17, 20, 16), M.piel, null, alto); mesh(esfera(0.12, 20, 16), M.piel, [0, -B1, 0], alto);
    mesh(tubo([V(0, 0, 0), V(0, -B2 / 2, 0), V(0, -B2, 0)], t => 0.11 + 0.055 * Math.sin(PI * Math.min(1, t * 1.25)) - 0.02 * t, 30, 20), M.piel, null, bajo);
    mesh(esfera(0.095, 16, 12), M.piel, [0, -B2, 0], bajo);
    vello(alto, M.vello, 70, enCilindro(-0.05, -B1, 0.17, 0.12), [0, -1, 0], 0.13, 0.008, R);
    vello(bajo, M.vello, 170, enCilindro(-0.02, -B2 * 0.96, 0.135, 0.095), [0, -0.8, 0], 0.14, 0.009, R);
    const m = manoGorda(M, 1.25, R); cuerpo.add(m.g);
    return { s, alto, bajo, mano: m, m };
  });

  const E = {}, base = () => ({ paso: 0, andar: 0, agache: 0, sienta: 0, comp: 0, yaw: 0, pitch: 0, t: 0, ojos: 1, son: 0.15, mand: 0, b0: 0, b1: 0, o0: [0, 0, 0], o1: [0, 0, 0] });
  const pisada = (k, desfase) => {   // apoyado retrocede parejo (no patina)
    const c = (((k + desfase) % 2) + 2) % 2, u = c % 1;
    if (c < 1) return [PASO / 2 - PASO * u, 0];
    return [-PASO / 2 + PASO * (-(u * u * u - 2 * u * u + u) + (3 * u * u - 2 * u * u * u) - (u * u * u - u * u)), 0.17 * Math.sin(PI * u) ** 2];
  };
  let firma = '', luz = 1;
  const uBordeK = ck => { M.uBorde.value = luz * (1 - 0.85 * ck); };
  const aplicar = () => {
    const f = JSON.stringify(E); if (f === firma) return; firma = f;
    const ag = suave(0, 1, E.agache), si = suave(0, 1, E.sienta), an = E.andar * (1 - si), aire = Math.sin(E.t * 1.9), k = clamp(E.comp);
    // comprimir: se aplasta contra el piso y se desparrama (siempre continuo)
    const ck = suave(0, 1, k); cuerpo.scale.set(1 + 0.6 * ck, 1 - 0.86 * ck, 1 + 0.6 * ck);
    const inc = lerp(lerp(0.42, 1.34, ag), 0.2, si);
    cadera.position.set(0.07 * an * Math.sin(PI * E.paso), lerp(lerp(CADERA, 0.7, ag), 0.4, si) - 0.05 * an * Math.cos(PI * E.paso) ** 2 - 0.12 * ck, lerp(lerp(-0.12, -0.55, ag), -0.25, si));
    lomo.rotation.set(inc + 0.012 * aire, 0.09 * an * Math.sin(PI * E.paso), 0.05 * an * Math.sin(PI * E.paso - 0.4));
    lomo.scale.set(1 + 0.022 * aire, 1 + 0.012 * aire, 1 + 0.035 * aire);
    cuello.rotation.set(-inc * lerp(0.85, 0.98, ag) - E.pitch + 0.015 * Math.sin(E.t * 0.8), E.yaw, 0.04 * Math.sin(E.t * 0.55) - 0.06 * an * Math.sin(PI * E.paso), 'YXZ');
    falda.rotation.x = lerp(0.1, 0.75, ag) * (1 - si); falda.scale.set(1, 1 - 0.45 * si - 0.15 * ag, 1 + 0.2 * si);
    C.sombrero.scale.set(1 / (1 + 0.42 * ck), 1 / (1 - 0.66 * ck), 1 / (1 + 0.42 * ck)); uBordeK(ck);
    C.ojos.forEach(o => { o.bola.scale.set(1, clamp(E.ojos, 0.04, 1.3), 1); o.bola.visible = E.ojos > 0.06; });
    C.iris.color.setRGB(1, 0.54, 0.04).multiplyScalar(clamp(E.ojos, 0, 1) * (0.9 + 0.9 * Math.max(0, E.ojos - 1) * 2)); C.glint.color.setRGB(3, 3, 2.6).multiplyScalar(clamp(E.ojos, 0, 1.3));
    C.poner(clamp(E.son), clamp(E.mand));
    piernas.forEach((p, i) => {
      const [z, y] = pisada(E.paso, i), rampa = suave(0, 0.5, E.paso);
      const H = V(cadera.position.x + p.s * 0.27, cadera.position.y, cadera.position.z);
      const A = V(p.s * lerp(0.44, 0.66, ag), 0.2 + y * an * rampa, lerp(lerp(0, -0.38, ag), z * rampa - 0.08, an)).lerp(V(p.s * 0.55, 0.3, 0.62), si);
      const [K, F] = ik(H, A, L1, L2, V(p.s * (0.6 + 0.3 * ag), 0.1 + 0.9 * si, 1));
      tender(p.muslo, H, K, L1); tender(p.canilla, K, F, L2); p.pie.position.copy(F);
      p.pie.rotation.set(0.45 * y * an * (1 - si) * 2 - 0.75 * si, p.s * lerp(0.2, 0.42, Math.max(ag, si)), 0, 'YXZ');
    });
    cadera.updateMatrix(); lomo.updateMatrix();
    const Mt = cadera.matrix.clone().multiply(lomo.matrix), en = (x, y, z) => V(x, y, z).applyMatrix4(Mt);
    brazos.forEach((b, i) => {
      const s = b.s, S = en(s * 0.56, 0.84 + 0.015 * aire, 0.02), bal = an * Math.cos(PI * E.paso) * -s * 0.26;
      let W = V(s * 1.2, 0.24 + 0.012 * aire + an * Math.max(0, Math.sin(PI * E.paso) * -s) * 0.16, 0.12 + bal).lerp(V(s * 0.8, 0.17, 0.85), ag).lerp(V(s * 1.05, 0.16, 0.42), si);
      const dir = V(s * 0.12, -0.55, 0.85).lerp(V(s * 0.15, -0.08, 1), Math.max(ag, si)), dorso = V(s * 0.45, 0.75, 0.6).lerp(V(0, 1, 0.05), Math.max(ag, si));
      const polo = V(s * (1 - 0.1 * ag), 0.15 + 0.5 * ag, -0.55 + 0.2 * ag);
      let curva = lerp(0.42, 0.12, Math.max(ag, si));
      const q = suave(0, 1, E['b' + i]); let l1 = B1, l2 = B2;
      if (q > 0) {
        const O = V(...E['o' + i]), d = O.clone().sub(S).normalize(), Wo = O.clone().addScaledVector(d, -0.3);
        W.lerp(Wo, q); dir.lerp(d, q); dorso.lerp(V(0, 1, 0.1), q); polo.lerp(V(s, -0.5, -0.3), q);
        curva = lerp(curva, 0.02, Math.sin(PI * clamp(q * 1.15))) + 0.55 * suave(0.75, 1, q);
        const e = Math.max(1, W.distanceTo(S) / (B1 + B2 - 0.03)); l1 *= e; l2 *= e;
      }
      const [K, F] = ik(S, W, l1, l2, polo); tender(b.alto, S, K, B1); tender(b.bajo, K, F, B2);
      const z = dir.clone().normalize(), y = dorso.clone().addScaledVector(z, -dorso.dot(z)).normalize(), x = y.clone().cross(z);
      b.m.g.position.copy(F).addScaledVector(z, -0.05); b.m.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
      for (let j = 0; j < 5; j++) { const c = j === 4 ? curva * 0.6 : curva * (0.9 + 0.08 * j); b.m.curvar(j, [c * 0.7, c * 1.1, c * 1.1]); b.m.dedos[j][0].parent.rotation.y = [-0.3, -0.1, 0.1, 0.32, -0.8][j]; }
    });
  };
  const set = n => (k = 1) => { E[n] = k; aplicar(); };
  const api = {
    g, cab: C.c, torso: lomo, brazos, pies: piernas.map(p => p.pie), sombrero: C.sombrero,
    caminar: (k = 0) => { E.paso = k; E.andar = 1; aplicar(); return Math.max(0, k) * PASO; },
    respirar: set('t'), ojos: set('ojos'), sonreir: set('son'), mandibula: set('mand'), agachar: set('agache'), sentar: set('sienta'), comprimir: set('comp'),
    mirar: (yaw = 0, pitch = 0) => { E.yaw = yaw; E.pitch = pitch; aplicar(); },
    // lado -1 (-x) | 1 (+x); objetivo en mundo (colocar g antes). El brazo se alarga si no llega
    brazo: (lado, objetivo, k = 1) => { const i = lado < 0 ? 0 : 1; g.updateWorldMatrix(true, false); cuerpo.updateMatrix(); E['b' + i] = k; const o = Array.isArray(objetivo) ? V(...objetivo) : objetivo; E['o' + i] = cuerpo.worldToLocal(o.clone()).toArray(); aplicar(); },
    borde: (k = 1) => { luz = k; uBordeK(suave(0, 1, clamp(E.comp))); },
    reposo: () => { Object.assign(E, base()); luz = 1; firma = ''; aplicar(); },
  };
  g.pj = { nombre: 'pombero', g, cab: C.c, torso: lomo, brazos, pies: api.pies, reposo: api.reposo };
  api.reposo();
  return api;
}

// ---------- brazo suelto peludo: entra desde fuera de cuadro y agarra un antebrazo ----------
// poner(desde, hasta, {eje: dirección del antebrazo agarrado, arriba: lado del dorso, radio}) en mundo; hasta = centro del antebrazo
export function manoPeluda({ tam = 1.35 } = {}) {
  const g = new THREE.Group(), M = materiales(), R = azar(88), todo = grupo(null, g);
  const brazo = grupo(null, todo), L = 3;
  mesh(tubo([V(0, 0, 0), V(0, -L / 2, 0), V(0, -L, 0)], t => lerp(0.3, 0.12, t) + 0.025 * Math.sin(t * PI * 3) * (1 - t), 60, 22), M.piel, null, brazo);
  mesh(esfera(0.125, 20, 16), M.piel, [0, -L, 0], brazo);
  vello(brazo, M.vello, 620, enCilindro(0, -L * 0.98, 0.29, 0.12), [0, -0.9, 0], 0.16, 0.01, R);
  const m = manoGorda(M, tam, R); todo.add(m.g);
  const mUna = new THREE.MeshStandardMaterial({ color: 0x9a8a6a, roughness: 0.25, emissive: 0x1c1a14 });
  m.dedos.forEach((d, i) => { const u = d.at(-1); mesh(esfera(1, 16, 12), mUna, [0, 0.038, u.userData.L * 0.95], u, { s: [0.03, 0.017, 0.07] }); });
  let A = V(-3, 1, 0), B = V(), O = {}, k = 0;
  const aplicar = () => {
    g.updateWorldMatrix(true, false);
    const a = g.worldToLocal(A.clone()), b = g.worldToLocal(B.clone()), va = b.clone().sub(a).normalize();
    const eje = O.eje ? V(...O.eje).normalize() : V().crossVectors(va, V(0, 0, 1)).normalize();   // antebrazo cruzado respecto del brazo que llega
    const z = va.clone().addScaledVector(eje, -va.dot(eje)).normalize();
    let y = V().crossVectors(z, eje).normalize(); const arriba = O.arriba ? V(...O.arriba) : V(0, 0.4, -1); if (y.dot(arriba) < 0) y.negate();
    const x = V().crossVectors(y, z), r = O.radio ?? 0.13;
    m.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const c = suave(0, 1, k), cd = i => O.escalona ? suave(0, 1, clamp((k - i * 0.17) / 0.32)) : c;
    // la palma queda apoyada sobre el antebrazo; abierta, un poco más arriba
    m.g.position.copy(b).addScaledVector(y, r + 0.07 * tam + 0.12 * (1 - c)).addScaledVector(z, -0.21 * tam);
    for (let i = 0; i < 4; i++) { const q = cd(i), ab = O.escalona ? 1 : 0; m.curvar(i, [lerp(0.08 - 0.3 * ab, 0.8, q), lerp(0.18 - 0.1 * ab, 1.15, q), lerp(0.15 - 0.1 * ab, 1.05, q)]); m.dedos[i][0].parent.rotation.y = [-0.14, -0.05, 0.05, 0.16][i] * lerp(2, 0.5 + 0.5 * ab, q); }
    const t = m.dedos[4][0].parent, sx = Math.sign(m.dedos[4][0].parent.position.x || -1);
    const p4 = cd(4); t.rotation.set(lerp(0.1, 0.85, p4), sx * lerp(1.1, 0.7, p4), 0); m.curvar(4, [lerp(0.1, 0.6, p4), lerp(0.1, 0.9, p4)]);
    const muneca = m.g.position.clone().addScaledVector(z, 0.02 * tam), d = muneca.clone().sub(a);
    brazo.position.copy(a); brazo.quaternion.setFromUnitVectors(V(0, -1, 0), d.clone().normalize()); brazo.scale.set(1, d.length() / L, 1);
  };
  g.pj = { nombre: 'manoPeluda', g };
  aplicar();
  return { g, mano: m, poner: (desde, hasta, o = {}) => { A = Array.isArray(desde) ? V(...desde) : desde.clone(); B = Array.isArray(hasta) ? V(...hasta) : hasta.clone(); O = o; aplicar(); }, cerrar: (q = 1) => { k = q; aplicar(); }, borde: (q = 1) => { M.uBorde.value = q; } };
}

// ---------- huella de pie descalzo, ancha, hundida en barro (malla baja sobre el piso, con borde levantado) ----------
const geoHuella = new Map();
function geometriaHuella(lado) {
  if (geoHuella.has(lado)) return geoHuella.get(lado);
  // óvalos [x, z, rx, rz, hondo]: talón, arco, planta y 5 dedos (largo total ≈0.75, punta +z)
  const E = [[0, -0.2, 0.11, 0.14, 1], [0.035, -0.04, 0.095, 0.14, 0.7], [-0.005, 0.09, 0.17, 0.11, 0.95],
    [-0.125, 0.27, 0.062, 0.08, 1.1], [-0.015, 0.305, 0.042, 0.055, 0.9], [0.066, 0.29, 0.039, 0.05, 0.9], [0.134, 0.257, 0.035, 0.046, 0.85], [0.19, 0.21, 0.031, 0.04, 0.8]];
  const nx = 88, nz = 132, pos = [], col = [], idx = [], R = azar(5);
  const fondo = new THREE.Color(0x0d0806), borde = new THREE.Color(0x5a4331), k = new THREE.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = lerp(-0.3, 0.3, i / nx), z = lerp(-0.45, 0.47, j / nz);
    let d = 9, h = 0; for (const [cx, cz, rx, rz, p] of E) { const q = Math.hypot((x - cx * lado) / rx, (z - cz) / rz); d = Math.min(d, (q - 1) * Math.min(rx, rz)); h = Math.max(h, p * (1 - suave(0.55, 1.08, q))); }
    const grumo = Math.sin(x * 71 + z * 43) * Math.sin(z * 67 - x * 29), cresta = Math.exp(-(((d - 0.028) / 0.022) ** 2));
    const y = 0.03 + 0.03 * cresta * (1 + 0.25 * grumo) - 0.024 * h + 0.004 * grumo;
    pos.push(x, y, z);
    k.copy(borde).multiplyScalar(0.8 + 0.3 * R()).lerp(fondo, clamp(h * 1.25));
    col.push(k.r, k.g, k.b, 1 - suave(0.045, 0.095, d + 0.012 * grumo));
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.computeVertexNormals();
  geoHuella.set(lado, g); return g;
}
let _barro;
const matHuella = () => _barro || (_barro = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, transparent: true, depthWrite: false }), { userData: { sinRealce: true } }));
// huellaPie(mat?, lado) -> Mesh; punta +z, apoyada en y=0; lado -1|1 (dedo gordo hacia adentro)
export function huellaPie(mat, lado = 1) {
  const m = new THREE.Mesh(geometriaHuella(lado < 0 ? -1 : 1), mat || matHuella()); m.receiveShadow = true; return m;
}
// calco de pie descalzo (textura): talón, arco hundido por dentro, planta y 5 dedos separados. Punta hacia +z; lado = pie (+1 en +x)
const calcos = new Map();
function calco(lado) {
  if (calcos.has(lado)) return calcos.get(lado);
  const forma = (c, dx = 0, dy = 0) => {
    const X = x => 128 - lado * x + dx, Y = y => y + dy;   // x>0 = lado de adentro (dedo gordo)
    c.beginPath(); c.moveTo(X(-4), Y(22));
    c.bezierCurveTo(X(34), Y(20), X(52), Y(58), X(40), Y(100)); c.bezierCurveTo(X(22), Y(148), X(22), Y(170), X(56), Y(216));
    c.bezierCurveTo(X(80), Y(248), X(60), Y(276), X(26), Y(272)); c.bezierCurveTo(X(-6), Y(266), X(-34), Y(270), X(-56), Y(254));
    c.bezierCurveTo(X(-78), Y(232), X(-64), Y(188), X(-52), Y(150)); c.bezierCurveTo(X(-44), Y(104), X(-58), Y(28), X(-4), Y(22)); c.fill();
    for (const [x, y, rx, ry] of [[42, 322, 25, 32], [3, 330, 14, 20], [-28, 320, 13, 18], [-54, 303, 12, 16], [-74, 281, 11, 15]]) { c.beginPath(); c.ellipse(X(x), Y(y), rx, ry, lado * x * 0.004, 0, 7); c.fill(); }
  };
  const lienzo = () => Object.assign(document.createElement('canvas'), { width: 256, height: 384 });
  const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  // el hueco: marrón apenas más oscuro que el piso, más hondo en talón y planta
  const h = lienzo(), c = h.getContext('2d');
  c.filter = 'blur(2px)'; c.fillStyle = 'rgba(58,24,10,0.78)'; forma(c);
  c.filter = 'none'; c.globalCompositeOperation = 'source-atop';
  for (const [x, y, r] of [[128, 75, 62], [128 - lado * 4, 232, 76], [128 - lado * 42, 322, 34]]) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(30,10,4,0.5)'); g.addColorStop(1, 'rgba(30,10,4,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // la luz: filo cálido del lado del fondo y brillos de agua en lo hondo (suma)
  const l = lienzo(), d = l.getContext('2d');
  d.filter = 'blur(1.5px)'; d.fillStyle = 'rgba(255,182,104,1)'; forma(d, 0, 0);
  d.globalCompositeOperation = 'destination-out'; d.fillStyle = '#000'; forma(d, 7, -9);
  d.globalCompositeOperation = 'source-over'; d.filter = 'blur(5px)'; d.fillStyle = 'rgba(255,226,190,0.75)';
  for (const [x, y, rx, ry, a] of [[116, 64, 15, 9, -0.5], [112, 214, 24, 10, -0.4], [134, 244, 8, 5, 0], [128 - lado * 36, 314, 8, 6, 0]]) { d.beginPath(); d.ellipse(x, y, rx, ry, a, 0, 7); d.fill(); }
  const r = { hueco: tex(h), luz: tex(l) }; calcos.set(lado, r); return r;
}
// huellas(sc, [[x,z],...], {ver, y, tam, sep, barro}) -> {g, pasos, ver(k 0..1)}: en fila, alternando pie, orientadas al punto siguiente
// barro: true usa el calco pintado; cada paso trae .luz(k) para encender el filo y el brillo
export function huellas(sc, puntos, { ver = 1, y = 0, tam = 1, sep = 0.2, mat, barro = false } = {}) {
  const g = new THREE.Group(); sc.add(g);
  const pasos = puntos.map((p, i) => {
    const lado = i % 2 ? 1 : -1, a = puntos[Math.max(0, i - 1)], b = puntos[Math.min(puntos.length - 1, i + 1)], ang = Math.atan2(b[0] - a[0], b[1] - a[1]) || 0;
    let h;
    if (barro) {
      h = new THREE.Group(); const t = calco(lado);
      const capa = (map, extra, orden) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.75).rotateX(-PI / 2), Object.assign(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...extra }), { userData: { sinRealce: true } })); m.userData.noZ = true; m.renderOrder = orden; h.add(m); return m; };
      // el calco tiene los dedos abajo del lienzo: al acostar el plano quedan en +z
      capa(t.hueco, {}, 3); const luz = capa(t.luz, { blending: THREE.AdditiveBlending, fog: false, opacity: 0.4 }, 4); luz.position.y = 0.002;
      h.luz = k => { luz.material.opacity = k; };
    } else h = huellaPie(mat, lado);
    h.position.set(p[0] + Math.cos(ang) * lado * sep, y, p[1] - Math.sin(ang) * lado * sep); h.rotation.y = ang + lado * 0.14; h.scale.setScalar(tam); g.add(h); return h;
  });
  const mostrar = (k = 1) => pasos.forEach((h, i) => { const u = clamp(k * pasos.length - i); h.visible = u > 0; h.scale.setScalar(tam * (1 + 0.3 * (1 - u))); });
  mostrar(ver);
  return { g, pasos, ver: mostrar };
}

// ---------- Coco embarrado: máscara de barro pegada al cuerpo (patas, panza, hocico, salpicones). El collar no se toca ----------
// c = coco() de familia.js recién creado (en reposo). -> {poner(k 0 limpio .. 1 embarrado)}
// nivel 0 = como la lámina; 1 = patas, panza y hocico tapados (se lee en un celular)
export function barroCoco(c, { nivel = 0 } = {}) {
  const uK = { value: 0 }, uN = { value: nivel }, mats = new Map(), inv = new THREE.Matrix4(), v = V();
  c.reposo(); c.g.updateMatrixWorld(true); inv.copy(c.g.matrixWorld).invert();
  const esCollar = m => { const col = m.material.color; return col && ((col.getHex() === 0xc3161c) || m.material.metalness > 0.5); };
  const embarrar = m => {
    if (mats.has(m)) return mats.get(m);
    const n = m.clone(); n.userData = { ...m.userData };
    n.onBeforeCompile = s => {
      s.uniforms.uBarro = uK; s.uniforms.uNivel = uN;
      s.vertexShader = 'attribute vec3 aCoco;\nvarying vec3 vCoco;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCoco = aCoco;');
      s.fragmentShader = `uniform float uBarro, uNivel; varying vec3 vCoco;
        float bH(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float bN(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z); }
      ` + s.fragmentShader
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          float bRu = bN(vCoco*9.)*.65 + bN(vCoco*27.)*.35;
          float bBajo = smoothstep(-.06,.02, .66 + .2*uNivel + (bRu-.5)*.55 - vCoco.y);
          float bHoc = smoothstep(-.02,.03, .25 + .09*uNivel + (bRu-.5)*.22 - distance(vCoco, vec3(0.,1.36,1.14)));
          float bSal = smoothstep(.62-.08*uNivel,.66-.08*uNivel, bN(vCoco*7.3+11.)*.75 + bN(vCoco*23.)*.25) * (1.-smoothstep(.9,1.75,vCoco.y)*.75);
          float bM = max(max(bBajo,bHoc),bSal) * step(.001,uBarro) * smoothstep(0.,.12, uBarro*1.12 - bRu);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.028,.016,.009), vec3(.11,.067,.036), bN(vCoco*16.+3.)), bM);
          roughnessFactor = mix(roughnessFactor, .42, bM);`)
        .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
          #ifdef USE_SHEEN
            material.sheenColor *= 1. - bM;
          #endif`);
    };
    n.customProgramCacheKey = () => 'barroCoco'; mats.set(m, n); return n;
  };
  c.g.traverse(o => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial || esCollar(o)) return;
    const rel = inv.clone().multiply(o.matrixWorld), geo = o.geometry.clone(), p = geo.attributes.position, a = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(rel).toArray(a, i * 3);
    geo.setAttribute('aCoco', new THREE.BufferAttribute(a, 3)); o.geometry = geo; o.material = embarrar(o.material);
  });
  c.cara(); c.reposo();
  return { poner: (k = 1) => { uK.value = k; } };
}
