// EL SILBÓN (124): silueta negra altísima y flaca, sombrero enorme roto, saco de huesos. Mira a +z, origen en el piso.
// Todo es función pura de lo que se le pida (sin azar por cuadro). reposo() vuelve a la pose parada.
import { THREE, V, mesh, grupo, tubo, esfera, torno, esculpir, paramet, azar, clamp, lerp, suave, mergeGeometries } from './base.js';
import { textura } from './materiales.js';
import { mano } from './personajes.js';
import { hueso } from './props_silbon.js';

const PI = Math.PI, L1 = 1.8, L2 = 1.8, B1 = 1.72, B2 = 1.68, CADERA = 3.45;
export const PASO = 1.5, SEG_PASO = 1.6;   // unidades que avanza por paso y segundos que dura

// ---------- materiales: casi negro + borde frío propio (no depende de las luces, nunca ilumina la cara) ----------
function materiales() {
  const uBorde = { value: 1 }, R = azar(124);
  const trama = textura(256, 256, c => {
    c.fillStyle = '#777'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${R() * .3})`; c.fillRect(R() * 256, R() * 256, 1 + R() * 2.5, 6 + R() * 26); }
    for (let i = 0; i < 26; i++) { const x = R() * 256, y = R() * 256, w = 16 + R() * 34, h = 14 + R() * 30; c.fillStyle = R() < .5 ? '#999' : '#555'; c.fillRect(x, y, w, h); c.strokeStyle = '#ddd'; c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeRect(x, y, w, h); c.setLineDash([]); }
  }, false);
  const hacer = (color, fuerza) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 1, bumpMap: trama, bumpScale: 2.2, side: THREE.DoubleSide });
    m.onBeforeCompile = s => {
      s.uniforms.uBorde = uBorde; s.uniforms.uFuerza = { value: fuerza };
      s.fragmentShader = 'uniform float uBorde, uFuerza;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float f = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
          f *= 0.25 + 0.75 * smoothstep(-0.55, 0.75, dot(normal, normalize(vec3(-0.7, 0.65, 0.1))));
          totalEmissiveRadiance += vec3(0.10, 0.19, 0.38) * f * uBorde * uFuerza; }`);
    };
    m.customProgramCacheKey = () => 'silbon';
    return m;
  };
  return {
    uBorde, ropa: hacer(0x07050c, 1), parche: hacer(0x100b13, 1.1), piel: hacer(0x0b0a10, 0.8), sombrero: hacer(0x0b0809, 1.25), saco: hacer(0x17110c, 1.15),
    hueso: new THREE.MeshStandardMaterial({ color: 0x9a917a, roughness: 0.8, emissive: 0x211f18 }),
    negro: new THREE.MeshBasicMaterial({ color: 0x000000 }),
  };
}

const eje = V(0, -1, 0);
// apoya una pieza construida hacia -y entre A y B
const tender = (o, A, B) => { o.position.copy(A); o.quaternion.setFromUnitVectors(eje, B.clone().sub(A).normalize()); };
// cinemática de dos huesos: devuelve [codo, punta alcanzada]
function ik(A, T, l1, l2, polo) {
  const d = T.clone().sub(A), D = clamp(d.length(), Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.02); d.normalize();
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize();
  return [A.clone().addScaledVector(d, a).addScaledVector(p, h), A.clone().addScaledVector(d, D)];
}
// jirón: cinta que cuelga de un pivote (para mecerlo)
function jiron(parent, mat, pos, largo, ancho, R, lista) {
  const p = grupo(pos, parent);
  mesh(tubo([V(0, 0.03, 0), V((R() - 0.5) * 0.14, -largo * 0.5, (R() - 0.5) * 0.1), V((R() - 0.5) * 0.24, -largo, (R() - 0.5) * 0.16)], t => ancho * (1 - t) + 0.006, 10, 8, 0.18), mat, null, p).rotation.y = R() * PI;
  lista.push({ p, f: R() * 6.28 }); return p;
}
// trozo de miembro de radio r0→r1 hacia -y, con arrugas y rodilla/codo redondo
const miembro = (mat, parent, L, r0, r1, arr = 0.012) => {
  const g = grupo(null, parent);
  mesh(tubo([V(0, 0, 0), V(0, -L / 2, 0), V(0, -L, 0)], t => lerp(r0, r1, t) + arr * Math.sin(t * 34) * Math.sin(t * 9), 40, 14), mat, null, g);
  mesh(esfera(r0 * 1.04, 16, 12), mat, null, g); mesh(esfera(r1 * 1.12, 16, 12), mat, [0, -L, 0], g);
  return g;
};

// ---------- sombrero de ala enorme y rota (origen: centro del ala) ----------
function sombrero(M) {
  const g = new THREE.Group(), R = azar(33);
  const muescas = [[0.95, 0.15, 0.46], [-2.0, 0.2, 0.36], [2.55, 0.09, 0.3], [-0.55, 0.07, 0.2]];   // [azimut, ancho, hondo]
  const deformar = p => {
    const r = Math.hypot(p.x, p.z), a = Math.atan2(p.x, p.z);
    if (r > 0.58) {
      const w = (r - 0.58) / 0.67; let k = 1 + 0.045 * Math.sin(a * 11 + 2) * w + 0.03 * Math.sin(a * 23) * w;
      for (const [a0, an, h] of muescas) { const d = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); k -= h * Math.max(0, 1 - Math.abs(d) / an) * w; }
      p.x *= k; p.z *= k;
      p.y += w * (0.13 * Math.sin(3 * a + 1.2) + 0.06 * Math.sin(7 * a)) - w * w * (0.1 + 0.12 * Math.max(0, Math.cos(a)));
    } else if (p.y > 0.45) p.y -= 0.13 * Math.exp(-((p.x * p.x) / 0.03)) + 0.09 * (p.x / 0.5);   // copa hundida y ladeada
    return p;
  };
  const geo = torno([[0.001, 0.74], [0.24, 0.77], [0.42, 0.72], [0.5, 0.55], [0.55, 0.3], [0.58, 0.09], [0.75, 0.055], [1.0, 0.04], [1.25, 0.015], [1.25, -0.035], [1.0, -0.035], [0.75, -0.02], [0.5, -0.01], [0.3, 0.02]], 144);
  mesh(esculpir(geo, deformar), M.sombrero, null, g);
  mesh(new THREE.TorusGeometry(0.575, 0.04, 8, 48), M.parche, [0, 0.15, 0], g, { r: [PI / 2, 0, 0] });
  const pajas = [];
  for (let i = 0; i < 110; i++) {
    const a = R() * 6.283, r = 1.1 + R() * 0.1, p = deformar(V(Math.sin(a) * r, -0.01, Math.cos(a) * r)), q = deformar(V(Math.sin(a + (R() - .5) * .12) * (r + 0.12 + R() * 0.14), -0.02, Math.cos(a + (R() - .5) * .12) * (r + 0.12 + R() * 0.14)));
    q.y -= R() * 0.08; pajas.push(tubo([p, p.clone().lerp(q, 0.5), q], t => 0.016 * (1 - t) + 0.002, 4, 5));
  }
  mesh(mergeGeometries(pajas), M.sombrero, null, g);
  // jirón de ala que cuelga junto a una rotura
  const q = deformar(V(Math.sin(0.72) * 1.12, 0, Math.cos(0.72) * 1.12));
  mesh(tubo([q, q.clone().add(V(0.1, -0.22, 0.05)), q.clone().add(V(0.06, -0.5, 0.03))], t => 0.11 * (1 - t) + 0.006, 10, 8, 0.16), M.sombrero, null, g);
  return g;
}

// ---------- cabeza en sombra total + boca fruncida que apenas se adivina ----------
function cabeza(M, parent) {
  const cab = grupo(null, parent), R = azar(9);
  mesh(esculpir(esfera(1, 48, 36), p => { const k = p.y < 0 ? 1 + p.y * 0.34 : 1; p.x *= 0.29 * k; p.y *= 0.43; p.z *= 0.28; }), M.negro, null, cab, { cast: true });
  const pelo = [];
  for (let i = 0; i < 44; i++) { const a = PI * 0.45 + R() * PI * 1.1, x = Math.sin(a) * 0.28, z = Math.cos(a) * 0.27, L = 0.35 + R() * 0.4;
    pelo.push(tubo([V(x * 0.9, 0.25, z * 0.9), V(x * 1.25, -L * 0.3, z * 1.2), V(x * 1.2 + (R() - .5) * .1, -L, z * 1.15)], t => 0.028 * (1 - t) + 0.003, 8, 5, 0.4)); }
  mesh(mergeGeometries(pelo), M.ropa, null, cab);
  // boca: anillo de labios fruncidos, casi del color de la sombra
  const lab = new THREE.MeshBasicMaterial({ color: 0x000000 }), boca = grupo([0, -0.21, 0.262], cab);
  mesh(new THREE.TorusGeometry(0.05, 0.02, 12, 24), lab, null, boca, { cast: false });
  const silbar = k => { boca.visible = k > 0.02; boca.scale.set(1.25 - 0.3 * k, 1.1, 0.6 + 0.8 * k); boca.position.z = 0.262 + 0.035 * k; lab.color.setRGB(0.0085 * k, 0.0055 * k, 0.0075 * k); };
  const s = sombrero(M); s.position.set(0, 0.2, 0.02); s.rotation.set(0.1, 0, -0.07); cab.add(s);
  silbar(0);
  return { cab, sombrero: s, silbar };
}

// saco de arpillera con bultos de hueso; origen en el centro, boca (nudo) arriba
function saco(M) {
  const g = new THREE.Group(), R = azar(61);
  const bultos = [[0.75, 0.15, 0.3], [-0.6, -0.35, 0.6], [0.55, -0.55, -0.45], [-0.8, 0.2, -0.3], [0.2, -0.2, 0.95], [0.9, -0.25, 0.1], [0.1, 0.35, -0.9]].map(v => V(...v).normalize());
  const geo = esculpir(esfera(1, 72, 56), p => {
    const n = p.clone(); let k = 1 + 0.045 * Math.sin(n.x * 9 + n.y * 5) * Math.sin(n.z * 8);
    bultos.forEach((b, i) => { const d = n.distanceToSquared(b); k += (i % 2 ? 0.2 : 0.27) * Math.exp(-d / 0.035); });
    const cuello = 1 - 0.55 * suave(0.35, 1, n.y);
    p.x *= 0.56 * k * cuello; p.z *= 0.48 * k * cuello; p.y *= n.y > 0 ? 0.68 : 0.64 * k;
  });
  mesh(geo, M.saco, null, g);
  mesh(new THREE.TorusGeometry(0.13, 0.045, 10, 24), M.parche, [0, 0.66, 0], g, { r: [PI / 2, 0, 0] });
  const boca = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; boca.push(tubo([V(Math.cos(a) * 0.09, 0.66, Math.sin(a) * 0.09), V(Math.cos(a) * 0.2, 0.86 + R() * 0.12, Math.sin(a) * 0.17)], t => 0.07 * (1 - t) + 0.008, 5, 8, 0.25)); }
  mesh(mergeGeometries(boca), M.saco, null, g);
  // dos puntas de hueso que asoman por la boca y una por un desgarrón
  for (const [pos, rz, ry] of [[[0.1, 0.86, 0.03], 1.15, 0.2], [[-0.12, 0.8, -0.02], 2.15, -0.3], [[0.55, -0.1, 0.12], 0.5, 0.5]]) {
    const h = hueso({ largo: 0.6, r: 0.085, mat: M.hueso }); h.position.set(...pos); h.rotation.set(PI / 2, ry, rz, 'ZYX'); g.add(h);
  }
  return g;
}

// -> {g, caminar(k pasos), pasos(t s), agachar(k), sentar(k), doblar(k), silbar(k), mano(k), volcar(k), saco(v), respirar(t), borde(k), reposo(), cab, torso, brazos}
export function silbon() {
  const g = new THREE.Group(), M = materiales(), R = azar(77), tiras = [];
  const cadera = grupo([0, CADERA, 0], g), lomo = grupo(null, cadera), pecho = grupo([0, 1.08, 0], lomo);
  // tronco: dos tramos de saco viejo, flaco, con hombros huesudos
  const tronco = (parent, perfil, mat) => {
    const c = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
    mesh(paramet((u, v) => { const q = c.getPoint(v), a = u * PI * 2, k = 1 + 0.05 * Math.sin(a * 7 + q.y * 6) + 0.03 * Math.sin(a * 13 - q.y * 11); return V(Math.cos(a) * q.x * k, q.y, -Math.sin(a) * q.x * 0.68 * k); }, 48, 28, 2, 2), mat, null, parent);
  };
  tronco(lomo, [[0.02, -0.2], [0.26, -0.12], [0.24, 0.3], [0.23, 0.7], [0.28, 1.1], [0.2, 1.22]], M.ropa);
  tronco(pecho, [[0.2, -0.12], [0.3, 0.05], [0.37, 0.45], [0.46, 0.8], [0.44, 0.95], [0.25, 1.08], [0.02, 1.13]], M.ropa);
  mesh(esfera(0.27, 32, 24), M.ropa, [0, 0, 0], pecho, { s: [1, 0.9, 0.75] });
  mesh(esculpir(esfera(1, 32, 24), p => { p.x *= 0.66; p.y *= 0.17 + 0.05 * Math.abs(p.x); p.z *= 0.27; p.y -= 0.12 * p.x * p.x; }), M.ropa, [0, 0.9, -0.02], pecho);
  for (const [x, y, z, rz] of [[-0.17, 0.5, 0.245, 0.2], [0.14, 0.12, 0.215, -0.3]]) mesh(new THREE.BoxGeometry(0.22, 0.25, 0.03), M.parche, [x, y, z], pecho, { r: [0, x * 1.5, rz] });
  mesh(new THREE.TorusGeometry(0.245, 0.035, 8, 32), M.parche, [0, 0.12, 0], lomo, { r: [PI / 2, 0, 0], s: [1, 0.7, 1] });
  // faldón del saco: abierto adelante, ruedo comido
  const faldon = grupo([0, 0.12, 0], cadera);
  mesh(paramet((u, v) => {
    const a = 0.55 + u * (PI * 2 - 1.1), comido = v > 0.99 ? 0.3 * Math.abs(Math.sin(u * 31)) + 0.18 * Math.sin(u * 83) : 0, r = lerp(0.25, 0.5, v) * (1 + 0.1 * v * Math.sin(u * 47));
    return V(Math.sin(a) * r, -v * 1.35 + comido * v, Math.cos(a) * r * 0.75);
  }, 80, 12, 3, 2), M.ropa, null, faldon);
  for (let i = 0; i < 16; i++) { const a = 0.6 + i / 15 * (PI * 2 - 1.2); jiron(faldon, M.ropa, [Math.sin(a) * 0.46, -1.0 - R() * 0.15, Math.cos(a) * 0.35], 0.35 + R() * 0.6, 0.075, R, tiras); }
  for (let i = 0; i < 6; i++) jiron(pecho, M.ropa, [(i - 2.5) * 0.2, 0.82, -0.22], 0.45 + R() * 0.5, 0.07, R, tiras);
  // cuello y cabeza
  const cuello = grupo([0, 1.05, 0.02], pecho);
  mesh(tubo([V(0, -0.05, 0), V(0, 0.2, 0.08), V(0, 0.44, 0.14)], 0.095, 10, 14), M.piel, null, cuello);
  const nuca = grupo([0, 0.6, 0.18], cuello), C = cabeza(M, nuca);
  // piernas
  const piernas = [-1, 1].map(s => {
    const muslo = miembro(M.ropa, g, L1, 0.2, 0.13, 0.014), canilla = miembro(M.ropa, g, L2, 0.135, 0.085, 0.01), pie = grupo(null, g);
    mesh(esculpir(esfera(1, 32, 20), p => { const z = p.z; p.x *= 0.16 * (1 + 0.25 * z); p.y *= p.y > 0 ? 0.13 : 0.06; p.z *= 0.42; }), M.sombrero, [s * 0.02, -0.08, 0.2], pie);
    for (let i = 0; i < 3; i++) jiron(canilla, M.ropa, [Math.sin(i * 2.1) * 0.08, -1.35, Math.cos(i * 2.1) * 0.08], 0.3 + R() * 0.2, 0.06, R, tiras);
    jiron(canilla, M.ropa, [0, -0.05, -0.1], 0.3, 0.07, R, tiras);
    return { s, muslo, canilla, pie };
  });
  // brazos: hasta las rodillas, manos larguísimas
  const brazos = [-1, 1].map(s => {
    const alto = miembro(M.ropa, g, B1, 0.14, 0.085), bajo = miembro(M.piel, g, B2, 0.075, 0.048, 0.004);
    mesh(tubo([V(0, 0.05, 0), V(0, -0.45, 0), V(0, -0.9, 0)], t => 0.11 + 0.035 * t, 14, 16), M.ropa, null, bajo);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; jiron(bajo, M.ropa, [Math.cos(a) * 0.12, -0.82, Math.sin(a) * 0.12], 0.14 + R() * 0.22, 0.055, R, tiras); }
    jiron(alto, M.ropa, [s * 0.08, -1.5, -0.05], 0.55, 0.08, R, tiras);
    const m = mano(M.piel, { tam: 1.12, largo: 2.3, liso: true }); g.add(m.g);
    return { s, alto, bajo, m };
  });
  // saco, su cuello de tela hasta el puño, y los huesos que caen al volcarlo
  const bolsa = saco(M); bolsa.scale.setScalar(1.22); g.add(bolsa);
  const correa = mesh(new THREE.BufferGeometry(), M.saco, null, g); correa.frustumCulled = false;
  const caen = [[0.2, 2.1, 0.3], [-0.35, 2.5, -0.5], [0.75, 2.45, 0.9], [-0.15, 1.85, 1.2], [0.55, 2.95, -0.2], [-0.6, 3.0, 0.5]].map(([x, z, ry]) => { const h = hueso(); g.add(h); return { h, fin: V(x, 0.09, z), ry }; });

  const E = { paso: 0, andar: 0, agache: 0, sienta: 0, doblar: 0, mano: 0, silba: 0, volca: 0, vierte: 0, t: 0, saco: 1, vaiven: 0 };
  const pie = (k, desfase) => {   // [z, altura] del tobillo respecto de la cadera; apoyado retrocede parejo (no patina)
    const c = (((k + desfase) % 2) + 2) % 2, u = c % 1, Z = PASO;
    if (c < 1) return [Z / 2 - Z * u, 0];
    const h = -Z / 2 - Z * (u * u * u - 2 * u * u + u) + Z * (3 * u * u - 2 * u * u * u) - Z * (u * u * u - u * u);
    return [h, 0.34 * Math.sin(PI * u) ** 2];
  };
  let firma = '';
  const aplicar = () => {
    const f = Object.values(E).join(); if (f === firma) return; firma = f;
    const volca = E.volca, ag = Math.max(E.agache, 0.95 * suave(0, 0.55, volca)), si = suave(0, 1, E.sienta), an = E.andar * (1 - si), mk = suave(0, 1, E.mano);
    const aire = Math.sin(E.t * 1.5), dur = an * Math.cos(PI * (E.paso % 1)) ** 2;
    const a1 = 0.14 + 0.2 * E.doblar + 0.42 * ag - 0.02 * si, a2 = 0.24 + 0.22 * E.doblar + 0.3 * ag + 0.06 * si + 0.014 * aire;
    cadera.position.set((0.06 + 0.08 * E.vaiven) * an * Math.sin(PI * E.paso), lerp(CADERA - 1.0 * ag - (0.11 + 0.1 * E.vaiven) * dur, 0.55, si), -0.35 * ag * (1 - si) - 0.3 * si);
    lomo.rotation.set(a1 + 0.03 * an * Math.sin(2 * PI * E.paso - 0.8), 0.06 * an * Math.sin(PI * E.paso), 0.03 * an * Math.sin(PI * E.paso - 0.4));
    pecho.rotation.set(a2, -0.07 * an * Math.sin(PI * E.paso), 0); pecho.scale.set(1 + 0.022 * aire, 1 + 0.012 * aire, 1 + 0.035 * aire);
    cuello.rotation.x = -0.05 * E.silba;
    nuca.rotation.set(-(a1 + a2) * 0.86 + 0.1 - 0.1 * E.silba + 0.02 * Math.sin(E.t * 0.7), 0.05 * Math.sin(E.t * 0.45), 0.04 * Math.sin(E.t * 0.6 + 1));
    C.silbar(E.silba);
    faldon.scale.set(1 + 0.5 * si, 1 - 0.62 * si - 0.12 * ag, 1 + 0.3 * si); faldon.rotation.x = -(a1) * 0.6;
    tiras.forEach(({ p, f }) => p.rotation.set(0.07 * Math.sin(E.t * 1.1 + f) + 0.12 * an * Math.sin(PI * E.paso + f), 0, 0.06 * Math.sin(E.t * 0.8 + f * 1.7)));
    // piernas
    piernas.forEach((p, i) => {
      const [z, y] = pie(E.paso, i), rampa = suave(0, 0.5, E.paso);
      const H = V(cadera.position.x + p.s * 0.2, cadera.position.y, cadera.position.z);
      const A = V(p.s * (0.3 + 0.12 * ag), 0.14 + y * an * rampa, lerp(0, z * rampa, an) - 0.05 * ag).lerp(V(p.s * 0.6, 0.14, 1.35), si);
      const [K, F] = ik(H, A, L1, L2, V(p.s * (0.12 + 0.5 * ag + 0.35 * si), 0.1 + si, 1));
      tender(p.muslo, H, K); tender(p.canilla, K, F); p.pie.position.copy(F); p.pie.rotation.set(0.5 * y * an * (1 - si), p.s * (0.16 + 0.3 * si), 0);
    });
    cadera.updateMatrix(); lomo.updateMatrix(); pecho.updateMatrix();
    const Mt = cadera.matrix.clone().multiply(lomo.matrix).multiply(pecho.matrix), en = (x, y, z) => V(x, y, z).applyMatrix4(Mt);
    // saco: a la espalda (+x); sentado, al costado en el piso; al volcarlo, al frente boca abajo
    const H1 = en(0.5, 0.86 + 0.02 * aire, 0), H0 = en(-0.5, 0.86 + 0.02 * aire, 0);
    const v1 = suave(0.05, 0.6, volca), v2 = suave(0.35, 0.75, volca);
    const centro = H1.clone().add(V(0.82, -0.72 + 0.05 * an * Math.cos(2 * PI * E.paso), -0.55)).lerp(V(1.65, 0.82, 0.05), si);
    const frente = V(0.45, 1.85 - 0.25 * si, 1.45);
    centro.lerp(frente, v1); centro.y += 0.7 * Math.sin(PI * v1); centro.x += 0.6 * Math.sin(PI * v1);
    bolsa.position.copy(centro); bolsa.rotation.set(lerp(0.12, 2.55, v2), 0, lerp(-0.28, -0.1, v2) + 0.28 * si * (1 - v2) + (0.03 + 0.13 * E.vaiven) * an * Math.sin(PI * E.paso - 1));
    bolsa.rotation.x += 0.09 * E.vaiven * an * Math.sin(2 * PI * E.paso - 1.4); bolsa.position.x += 0.1 * E.vaiven * an * Math.sin(PI * E.paso - 1);
    // verter: la bolsa sube al costado y se da vuelta, la mano la sostiene del fondo
    const ve = suave(0, 1, E.vierte), giro = suave(0.3, 1, E.vierte);
    bolsa.position.lerp(V(2.15, 2.55, 0.1), ve); bolsa.rotation.set(lerp(bolsa.rotation.x, 0, ve), 0, lerp(bolsa.rotation.z, -2.6, giro));
    bolsa.visible = !!E.saco; bolsa.updateMatrix();
    const nudo = V(0, 0.66, 0).applyMatrix4(bolsa.matrix), culo = V(0, -0.45, -0.3).applyMatrix4(bolsa.matrix);
    // brazos
    brazos.forEach(b => {
      const S = b.s > 0 ? H1 : H0; let W, polo, dir, dorso, curva;
      if (b.s > 0 && E.saco) {
        W = S.clone().add(V(0.3, -0.42, 0.66)).lerp(V(1.5, 1.72, 0.42), si).lerp(culo.clone().add(V(0.15, 0.1, 0)), v1);
        polo = V(1 - 0.5 * si, -0.5, -0.2 - 0.8 * si); dir = V(-0.25, 0.75, -0.6).lerp(V(0.55, -0.35, -0.6), si).normalize(); dorso = V(0.55, 0.35, 0.75); curva = 0.62;
        W.lerp(V(0, -0.66, -0.12).applyMatrix4(bolsa.matrix), ve); polo.lerp(V(0.6, 0.5, -0.6), ve); dir.lerp(V(0.85, -0.3, 0.2), ve).normalize();
      } else {
        const balanceo = an * Math.cos(PI * E.paso) * (b.s < 0 ? -1 : 1) * 0.55;
        W = S.clone().add(V(b.s * 0.34, -3.12, 0.2 + balanceo)); W.y = Math.max(W.y, 1.0);
        W.lerp(V(b.s * 1.1, 0.8, 2.15), si);   // sentado: la mano cuelga sobre la rodilla
        dir = V(b.s * 0.06, -1, 0.16 + balanceo * 0.3).lerp(V(0, -1, 0.35), si).normalize(); dorso = V(b.s, 0, 0.3); curva = 0.2 + 0.12 * si + 0.03 * Math.sin(E.t * 0.9 + b.s);
        polo = V(b.s * (1 - 0.5 * si), 0.1 - 0.3 * si, -0.8 - 0.2 * si);
        if (b.s < 0) { const of = en(-0.45, -0.55, 2.75); of.y = Math.max(of.y, 1.15 + 1.2 * (1 - si)); W.lerp(of, mk); dir.lerp(V(0.05, -0.04, 1), mk).normalize(); dorso.lerp(V(0.15, -1, 0), mk); polo.lerp(V(-1, -0.8, -0.2), mk); curva = lerp(curva, 0.1, mk); }
      }
      const [K, F] = ik(S, W, B1, B2, polo); tender(b.alto, S, K); tender(b.bajo, K, F);
      const z = dir.clone().normalize(), y = dorso.clone().addScaledVector(z, -dorso.dot(z)).normalize(), x = y.clone().cross(z);
      b.m.g.position.copy(F); b.m.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
      for (let i = 0; i < 5; i++) { const c = i === 4 ? curva * 0.5 : curva * (1 + 0.12 * i); b.m.curvar(i, [c * (b.s < 0 ? 1 - 0.7 * mk : 1), c * 1.2, c * (1.1 + 0.5 * mk * (b.s < 0))]); }
      // los dedos se abren al ofrecer la palma
      b.m.dedos.forEach((d, i) => { const base = [-0.1, -0.03, 0.04, 0.13, -0.75][i], ab = [-0.2, -0.07, 0.07, 0.24, -0.2][i]; d[0].parent.rotation.y = base + ab * (b.s < 0 ? mk : 0.35); });
    });
    // tela que va del nudo del saco al puño, por encima del hombro
    correa.geometry.dispose();
    correa.visible = !!E.saco && volca < 0.3 && E.vierte < 0.15;
    if (correa.visible) { const puno = brazos[1].m.g.position, alto = H1.clone().add(V(0.05, 0.28, -0.1)).lerp(puno.clone().lerp(nudo, 0.5), si);
      correa.geometry = tubo([nudo, alto, puno.clone()], t => 0.11 - 0.05 * t, 20, 10, 0.6); }
    // huesos que salen de la boca del saco (0.6..1)
    caen.forEach((c, i) => {
      const u = clamp((volca - 0.55 - i * 0.04) / 0.22); c.h.visible = u > 0;
      c.h.position.copy(nudo).lerp(c.fin, u); c.h.position.y = lerp(nudo.y, c.fin.y, u * u) + 0.18 * Math.sin(PI * clamp((u - 0.75) * 4)); c.h.rotation.set((1 - u) * 4, c.ry + (1 - u) * 2, (1 - u) * 3);
    });
  };
  const set = (n) => (k = 1) => { E[n] = k; aplicar(); };
  const api = {
    g, cab: C.cab, torso: pecho, brazos, bolsa, sombrero: C.sombrero,
    caminar: (k = 0) => { E.paso = k; E.andar = 1; aplicar(); return Math.max(0, k) * PASO; },
    pasos: (t) => api.caminar(t / SEG_PASO),
    agachar: set('agache'), sentar: set('sienta'), doblar: set('doblar'), silbar: set('silba'), mano: set('mano'), volcar: set('volca'), verter: set('vierte'),
    bocaBolsa: () => { g.updateMatrixWorld(true); return g.localToWorld(V(0, 0.75, 0).applyMatrix4(bolsa.matrix)); },
    saco: (v = true) => { E.saco = v ? 1 : 0; aplicar(); },
    respirar: set('t'), vaiven: set('vaiven'),
    borde: (k = 1) => { M.uBorde.value = k; },
    reposo: () => { Object.assign(E, { paso: 0, andar: 0, agache: 0, sienta: 0, doblar: 0, mano: 0, silba: 0, volca: 0, vierte: 0, t: 0, saco: 1, vaiven: 0 }); M.uBorde.value = 1; aplicar(); },
  };
  g.pj = { nombre: 'silbon', g, cab: C.cab, torso: pecho, reposo: api.reposo };
  aplicar();
  return api;
}

// solo sombrero, cabeza y hombros (a0b, a4, a11). Origen en el centro de la cabeza
export function ala() {
  const g = new THREE.Group(), M = materiales(), R = azar(19), tiras = [], cuerpo = grupo(null, g);
  const C = cabeza(M, cuerpo); C.cab.rotation.x = 0.14;
  mesh(tubo([V(0, -0.65, -0.1), V(0, -0.3, 0)], 0.1, 6, 14), M.piel, null, cuerpo);
  const c = new THREE.SplineCurve([[0.1, -0.52], [0.34, -0.62], [0.82, -0.86], [0.9, -1.2], [0.6, -1.9], [0.44, -2.8]].map(([r, y]) => new THREE.Vector2(r, y)));
  mesh(paramet((u, v) => { const q = c.getPoint(v), a = u * PI * 2, k = 1 + 0.07 * v * Math.sin(a * 9 + q.y * 5); return V(Math.cos(a) * q.x * k, q.y, -Math.sin(a) * q.x * 0.55 * k - 0.1); }, 64, 32, 3, 3), M.ropa, null, cuerpo);
  for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; jiron(cuerpo, M.ropa, [s * (0.45 + R() * 0.4), -0.95 - R() * 0.3, (R() - 0.3) * 0.4], 0.5 + R() * 0.8, 0.09, R, tiras); }
  const respirar = t => { const s = Math.sin(t * 1.5); cuerpo.position.y = 0.022 * s; cuerpo.rotation.z = 0.012 * Math.sin(t * 0.6); tiras.forEach(({ p, f }) => p.rotation.z = 0.07 * Math.sin(t * 0.9 + f)); };
  respirar(0);
  return { g, cab: C.cab, sombrero: C.sombrero, silbar: C.silbar, respirar, borde: k => { M.uBorde.value = k; } };
}

// mano larga con antebrazo que nace bajo la puerta (a6b..a12a). Origen = donde sale, piso y=0, dedos hacia +z
export function manoSilbon({ tam = 0.8, largo = 2.5, dedos = 2, gruesa = false } = {}) {
  const g = new THREE.Group(), M = materiales(), todo = grupo(null, g);
  const brazo = miembro(M.piel, todo, largo, 0.11, 0.055, 0.004);
  const m = mano(M.piel, { tam, largo: dedos, liso: true }); todo.add(m.g);
  const abre0 = m.dedos.map(d => d[0].parent.rotation.y);
  if (gruesa) {
    m.dedos.forEach((d, i) => { const r = [0.055, 0.058, 0.056, 0.049, 0.066][i], l = d[0].userData.L; mesh(tubo([V(0, 0, -0.1), V(0, 0, l * 0.2), V(0, 0, l * 0.75)], t => r * (1.6 - 0.7 * t), 12, 12), M.piel, null, d[0]); });
    mesh(tubo([V(0.02, 0, -0.02), V(-0.1, 0, 0.02), V(-0.2, 0, 0.07)], t => 0.11 - 0.025 * t, 12, 12), M.piel, null, m.g);   // membrana y monte del pulgar
  }
  const E = { salir: 1, golpe: 0, palma: 0, mover: 0, t: 0, abre: null, solo: 0 };
  const aplicar = () => {
    const k = suave(0, 1, E.salir), p = suave(0, 1, E.palma), z = lerp(0.05, largo, k);
    todo.visible = E.salir > 0.001;
    const W = V(0, lerp(0.34, 0.62, p) + 0.02 * Math.sin(E.t * 1.3), z);
    tender(brazo, W.clone().add(V(0, -0.22 - 0.2 * p, -largo)), W);
    m.g.position.copy(W); m.g.rotation.set(0.16 * (1 - p) - 0.06 * p, 0, PI * p, 'YXZ');
    for (let i = 0; i < 5; i++) {
      const onda = E.mover * 0.22 * Math.sin(E.t * 3.1 - i * 1.3), g1 = i === 1 ? -0.75 * E.golpe : 0;   // índice que se levanta y golpea
      const c = lerp(i === 4 ? 0.18 : 0.27, 0.07, p) + onda; const x = E.abre === null ? 0 : 1 - suave(0, 1, clamp(E.abre * 1.5 - (i === 4 ? 0.5 : i * 0.12))); const r = i === 1 ? -0.12 * E.solo : 0.55 * E.solo; m.curvar(i, [c * 0.6 + g1 + 0.7 * x + r * 0.4, c + 0.8 * x + r, c * 1.15 + 0.8 * x + r]);
      m.dedos[i][0].parent.rotation.y = abre0[i] * (E.abre === null ? 1 : lerp(0.25, 1.5, suave(0, 1, E.abre)));
    }
  };
  const set = n => (k = 1) => { E[n] = k; aplicar(); };
  g.pj = { nombre: 'manoSilbon', g };
  aplicar();
  // salir(k) entra/se retira · golpecito(k) 0..1 índice en alto (volver a 0 = golpea) · palma(k) palma arriba · acomodar(t,k) dedos que trabajan
  return { g, mano: m, solo: set('solo'), abrir: set('abre'), salir: set('salir'), golpecito: set('golpe'), palma: set('palma'), acomodar: (t, k = 1) => { E.t = t; E.mover = k; aplicar(); }, borde: k => { M.uBorde.value = k; } };
}
