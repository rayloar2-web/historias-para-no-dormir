// EL CADEJO (125): perro gigante de cuento oscuro, lana en mechones, patas flacas con cascos de cabra, cadena. Mira a +z, piso y=0.
// Todo es función pura de lo que se le pida (sin estado entre cuadros ni azar): reposo() vuelve a la pose parada.
import { THREE, V, mesh, grupo, tubo, esfera, esculpir, paramet, azar, clamp, lerp, suave, mergeGeometries } from './base.js';
import { fieltro, metal, textura } from './materiales.js';
import { mechones, pelos } from './personajes.js';

const PI = Math.PI, frac = x => x - Math.floor(x);
export const PASO_CAMINA = 2.2, PASO_GALOPE = 5.0, SALTO = 5.5;   // avance por ciclo / por salto

// ---------- material único: color por vértice + barro progresivo (tapa todo) + borde de luna ----------
function materialPelo(color) {
  const blanco = color === 'blanco';
  const U = {
    uBarro: { value: 0 }, uBorde: { value: 1 },
    uRim: { value: new THREE.Vector3(...(blanco ? [0.14, 0.13, 0.11] : [0.12, 0.12, 0.13])) },
    uSombra: { value: new THREE.Vector3(...(blanco ? [0.05, 0.04, 0.026] : [0.0008, 0.0007, 0.0007])) },
  };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.93, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute float aPunta; uniform float uBarro; varying float vPunta; varying vec3 vObj;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vPunta = aPunta; vObj = position; transformed.y -= uBarro * 0.09 * aPunta * aPunta;`);
    s.fragmentShader = `uniform float uBarro, uBorde; uniform vec3 uRim, uSombra; varying float vPunta; varying vec3 vObj; float mbarro = 0.0;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float rb(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x), f.y), mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x), f.y), f.z); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float n = rb(vObj * 2.6) * 0.7 + rb(vObj * 7.0) * 0.3; mbarro = uBarro <= 0.0 ? 0.0 : clamp((uBarro * 1.35 - n) * 5.0, 0.0, 1.0);
          float chorro = rb(vec3(vObj.x * 11.0, vObj.y * 1.6, vObj.z * 11.0)), grumo = rb(vObj * 5.0);
          vec3 lodo = mix(vec3(0.13, 0.055, 0.017), vec3(0.42, 0.22, 0.085), smoothstep(0.25, 0.8, chorro * 0.65 + grumo * 0.35)) * (0.7 + 0.5 * vPunta);
          diffuseColor.rgb = mix(diffuseColor.rgb, lodo, mbarro); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.4, mbarro);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float f = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.2);
          f = f * mix(1.0, f, 0.6) * 1.5; f *= 0.12 + 0.88 * smoothstep(-0.4, 0.8, dot(normal, normalize(vec3(-0.45, 0.8, 0.1))));
          totalEmissiveRadiance += mix(uSombra + uRim * f * uBorde, diffuseColor.rgb * 0.14 + vec3(0.075, 0.045, 0.022) * f * uBorde, mbarro); }`);
  };
  m.customProgramCacheKey = () => 'cadejo';
  const T = blanco
    ? { pelo: 0xe2dcc8, oscuro: 0xbab19a, piel: 0xa89d86, cuero: 0x241c1c, casco: 0x2a2320 }
    : { pelo: 0x0c0b0a, oscuro: 0x060505, piel: 0x090808, cuero: 0x040303, casco: 0x0a0908 };
  return { m, U, T };
}

// pinta una geometría para el material de pelo (color por vértice; aPunta 0 si no es mechón)
function vestir(geo, hex, claro = 1, punta = null) {
  const n = geo.attributes.position.count, c = new THREE.Color(hex).multiplyScalar(claro), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const k = punta ? 0.55 + 0.6 * punta[i] : 1; col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aPunta', new THREE.BufferAttribute(punta || new Float32Array(n), 1));
  return geo;
}
const piel = (parent, P, geo, hex, pos, o) => mesh(vestir(geo, hex), P.m, pos, parent, o);
const elip = (parent, P, hex, c, r, a = 28, b = 20) => piel(parent, P, esfera(1, a, b), hex, c, { s: r });

// mechón de lana: tira ondulada que nace gruesa y termina en punta, rulo al final
function mechon(p, n, t, largo, grosor, R, S = 6, RA = 4) {
  const lado = n.clone().cross(t).normalize(), f = R() * 6.28, on = largo * (0.07 + R() * 0.07);
  const pts = [p.clone().addScaledVector(n, -grosor * 0.6)];
  for (const [u, alza] of [[0.33, 0.2], [0.66, 0.22], [1, 0.14]]) pts.push(p.clone().addScaledVector(t, largo * u).addScaledVector(n, largo * alza * (0.7 + R() * 0.6)).addScaledVector(lado, on * Math.sin(f + u * 7)));
  pts[3].y -= largo * 0.14;
  const geo = tubo(pts, u => grosor * (1 - u * u * 0.9) * (0.75 + 0.45 * Math.sin(PI * Math.min(1, u * 1.5))), S, RA, 0.62);
  const punta = new Float32Array(geo.attributes.position.count); for (let i = 0; i < punta.length; i++) punta[i] = Math.floor(i / (RA + 1)) / S;
  return { geo, punta };
}
function juntar(parent, P, L, R, hex) {
  if (!L.length) return null;
  const G = L.map(({ geo, punta }) => vestir(geo, R() < 0.3 ? P.T.oscuro : (hex || P.T.pelo), 0.82 + R() * 0.3, punta));
  const m = mesh(mergeGeometries(G), P.m, null, parent); G.forEach(g => g.dispose()); return m;
}
// mechones sobre un elipsoide (centro c, radios r), peinados hacia `cae`
function lana(parent, P, c, r, n, cae, largo, grosor, R, filtro, S, RA) {
  const L = [], C = V(...c), D = V(...cae).normalize();
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996, u = V(Math.cos(a) * q, y, Math.sin(a) * q);
    if (filtro && !filtro(u)) continue;
    const p = u.clone().multiply(V(...r)).add(C), nn = u.clone().divide(V(...r)).normalize();
    const t = D.clone().addScaledVector(nn, -D.dot(nn)); if (t.lengthSq() < 0.01) t.set(0, 0, -1).addScaledVector(nn, nn.z);
    t.normalize();
    L.push(mechon(p, nn, t, largo * (0.65 + R() * 0.75), grosor * (0.8 + R() * 0.45), R, S, RA));
  }
  return juntar(parent, P, L, R);
}

// ---------- casco de cabra partido (origen: centro de la planta; punta hacia +z) ----------
function cascoGeo(t = 1) {
  const L = [];
  for (const s of [-1, 1]) {
    const g = paramet((u, v) => {
      const a = u * PI * 2, k = v;   // 0 planta, 1 corona
      const punta = Math.max(0, Math.cos(a)), rx = lerp(0.092, 0.075, k), rz = lerp(0.14, 0.085, k) * (1 + 0.55 * punta * punta * (1 - k));
      const borde = 1 + 0.035 * Math.sin(k * 26);
      return V((Math.sin(a) * rx * borde + s * lerp(0.1, 0.062, k)) * t, (k * 0.23) * t, (Math.cos(a) * rz * borde + lerp(0.045, -0.01, k)) * t);
    }, 20, 8);
    L.push(g);
    const tapa = new THREE.CircleGeometry(1, 20); tapa.rotateX(PI / 2); tapa.scale(0.09 * t, 1, 0.15 * t); tapa.translate(s * 0.1 * t, 0.004 * t, 0.05 * t); L.push(tapa);
  }
  return mergeGeometries(L);
}

// ---------- barro que cuelga y gotea ----------
function gota(r, largo) { return esculpir(esfera(1, 10, 8), p => { const k = (1 - p.y) / 2; p.x *= r * (0.35 + 0.65 * k); p.z *= r * (0.35 + 0.65 * k); p.y = (p.y - 1) * largo / 2; }); }

// cinemática de dos huesos: devuelve la articulación del medio
function ik(A, T, l1, l2, polo) {
  const d = T.clone().sub(A), D = clamp(d.length(), Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.01); d.normalize();
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize();
  return A.clone().addScaledVector(d, a).addScaledVector(p, h);
}
const abajo = V(0, -1, 0);
const tender = (o, A, B) => { const d = B.clone().sub(A), L = d.length(); o.position.copy(A); o.quaternion.setFromUnitVectors(abajo, d.divideScalar(L)); o.scale.set(1, L / o.userData.L, 1); };
// tramo de pata hacia -y, con su lana
function tramo(parent, P, L, r0, r1, R, { n = 0, largo = 0.3, grosor = 0.05, hasta = 1 } = {}) {
  const g = grupo(null, parent); g.userData.L = L;
  piel(g, P, tubo([V(0, 0, 0), V(0, -L / 2, 0), V(0, -L, 0)], t => lerp(r0, r1, t) + 0.015 * Math.sin(t * PI), 12, 14), P.T.piel);
  elip(g, P, P.T.piel, [0, 0, 0], r0, 16, 12); elip(g, P, P.T.piel, [0, -L, 0], r1 * 1.18, 16, 12);
  const M = [];
  for (let i = 0; i < n; i++) {
    const u = (i + R()) / n * hasta, a = i * 2.39996, rr = lerp(r0, r1, u), nn = V(Math.cos(a), 0, Math.sin(a));
    M.push(mechon(V(nn.x * rr, -u * L, nn.z * rr), nn, V(0, -1, -0.25 * (1 - nn.z)).normalize(), largo * (0.7 + R() * 0.6), grosor * 1.05, R, 5, 4));
  }
  juntar(g, P, M, R);
  return g;
}

// -> { g, cab, torso, pies, reposo(), caminar(k)→avance, galopar(k)→avance, saltar(k)→avance, mirar(yaw,pitch), orejas(k), mandibula(k),
//      gruñir(k), ojos(b), cola(t), cadena(t), sacudir(k), barro(k,t), mechon(v), respirar(t), borde(k) }
export function cadejo({ color = 'blanco' } = {}) {
  const P = materialPelo(color), R = azar(color === 'blanco' ? 125 : 126), g = new THREE.Group();
  const gotas = [], matBarro = new THREE.MeshPhysicalMaterial({ color: 0x8a5a30, emissive: 0x1a0e05, roughness: 0.22, clearcoat: 0.8 });
  const colgar = (parent, x, y, z, r, largo) => { const m = mesh(gota(r, largo), matBarro, [x, y, z], parent); gotas.push(m); return m; };

  // ----- tronco: pecho hondo, cintura fina, anca -----
  const cuerpo = grupo([0, 2.72, -0.1], g);
  const pecho = grupo([0, 0, 0.75], cuerpo), anca = grupo([0, 0, -0.95], cuerpo);
  elip(pecho, P, P.T.piel, [0, 0, 0.02], [0.66, 0.76, 0.8]);
  elip(cuerpo, P, P.T.piel, [0, 0.14, -0.1], [0.43, 0.46, 0.95]);
  elip(anca, P, P.T.piel, [0, 0.04, -0.05], [0.53, 0.56, 0.62]);
  lana(pecho, P, [0, 0, 0.02], [0.66, 0.76, 0.8], 460, [0, -0.55, -1], 0.5, 0.078, R);
  lana(pecho, P, [0, -0.14, 0.36], [0.52, 0.66, 0.52], 130, [0, -1, -0.1], 0.62, 0.07, R, u => u.z > 0.1 && u.y < 0.55);
  lana(pecho, P, [0, 0.4, -0.1], [0.4, 0.42, 0.6], 90, [0, 0.25, -1], 0.62, 0.07, R, u => u.y > 0.45);
  lana(cuerpo, P, [0, 0.14, -0.1], [0.43, 0.46, 0.95], 260, [0, -0.5, -1], 0.46, 0.066, R);
  lana(anca, P, [0, 0.04, -0.05], [0.53, 0.56, 0.62], 270, [0, -0.65, -1], 0.48, 0.07, R);
  for (let i = 0; i < 26; i++) { const z = -0.7 + R() * 1.3, x = (R() - 0.5) * 0.9, alto = R(); colgar(pecho, x * 1.2, -0.66 - alto * 0.2 + Math.abs(x) * 0.3, z * 0.7, 0.035 + R() * 0.04, 0.2 + R() * 0.35); }
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, q = i < 11 ? anca : cuerpo; colgar(q, s * (0.42 + R() * 0.2), -0.1 - R() * 0.4, (R() - 0.5) * 1.0, 0.035 + R() * 0.035, 0.18 + R() * 0.3); }

  // ----- cuello con melena -----
  const cuello = grupo([0, 0.22, 0.52], pecho), ejeC = V(0, 0.82, 0.68);
  piel(cuello, P, tubo([V(0, -0.18, -0.2), V(0, 0.36, 0.3), ejeC], t => 0.46 - 0.2 * t, 16, 20), P.T.piel);
  lana(cuello, P, [0, 0.22, 0.17], [0.44, 0.54, 0.42], 260, [0, -0.8, -0.65], 0.54, 0.072, R);
  lana(cuello, P, [0, 0.62, 0.5], [0.3, 0.36, 0.3], 140, [0, -0.7, -0.8], 0.46, 0.06, R);
  const crin = [];
  for (let i = 0; i < 46; i++) { const u = i / 45, p = V((R() - 0.5) * 0.2, lerp(0.3, 1.1, u), lerp(-0.3, 0.55, u)); crin.push(mechon(p, V(0, 0.8, -0.6), V((R() - 0.5) * 0.4, -0.15, -1).normalize(), 0.4 + R() * 0.35, 0.055, R)); }
  const melena = juntar(cuello, P, crin, R);
  for (let i = 0; i < 14; i++) colgar(cuello, (R() - 0.5) * 0.65, -0.1 + R() * 0.5, 0.25 + R() * 0.3, 0.035 + R() * 0.03, 0.2 + R() * 0.3);

  // ----- cabeza: cráneo angosto, hocico largo -----
  const cab = grupo(ejeC.toArray(), cuello), c = grupo([0, 0.08, 0.1], cab);
  elip(c, P, P.T.pelo, [0, 0, 0], [0.34, 0.33, 0.39]);
  lana(c, P, [0, 0, 0], [0.34, 0.33, 0.39], 300, [0, -0.35, -1], 0.27, 0.038, R, u => u.z < 0.32 || u.y > 0.72 || (Math.abs(u.x) > 0.75 && u.y < 0.1));
  for (const s of [-1, 1]) lana(c, P, [s * 0.22, -0.16, -0.02], [0.14, 0.17, 0.2], 40, [s * 0.5, -1, -0.7], 0.34, 0.045, R, u => u.x * s > 0);
  // caña del hocico (arriba de la línea de la boca, y = -0.1)
  const hocico = (x0, x1, y0, y1, z0, z1, arriba, a0 = 40) => paramet((u, v) => {
    const a = u * PI * 2, ca = Math.cos(a), sa = Math.sin(a), w = lerp(x0, x1, v), h = lerp(y0, y1, v), fin = v > 0.9 ? Math.sqrt(Math.max(0, 1 - ((v - 0.9) / 0.1) ** 2)) * 0.45 + 0.55 : 1;
    const q = sa * arriba > 0 ? 1 : 0.16;
    return V(Math.sign(ca) * Math.abs(ca) ** 0.75 * w * fin, sa * h * q * fin, lerp(z0, z1, v));
  }, a0, 24);
  piel(c, P, hocico(0.21, 0.11, 0.2, 0.12, 0.18, 1.08, 1), P.T.pelo, [0, -0.1, 0]);
  elip(c, P, P.T.pelo, [0, -0.06, 1.05], [0.108, 0.075, 0.07]);
  // pelito corto del lomo del hocico y bigotes
  const barbas = [];
  for (let i = 0; i < 46; i++) { const v = R() * 0.6, a = PI * (0.08 + R() * 0.84), w = lerp(0.21, 0.11, v), h = lerp(0.2, 0.12, v), nn = V(Math.cos(a), Math.sin(a), 0);
    barbas.push(mechon(V(nn.x * w * 0.97, -0.1 + nn.y * h * 0.97, lerp(0.18, 1.08, v)), nn, V(nn.x * 0.3, -0.25, -1).normalize(), 0.12 + R() * 0.08, 0.016, R, 4, 3)); }
  juntar(c, P, barbas, R);
  const nariz = grupo([0, -0.02, 1.12], c);
  piel(nariz, P, esculpir(esfera(0.095, 20, 14), p => { p.x *= 1.15; p.y *= 0.85; p.z *= 0.8; }), P.T.cuero);
  for (const s of [-1, 1]) elip(nariz, P, 0x020102, [s * 0.05, -0.012, 0.066], [0.026, 0.022, 0.015], 10, 8);
  // encías, labios, dientes
  const marfil = new THREE.MeshStandardMaterial({ color: 0xbfb294, roughness: 0.45, emissive: 0x17130c });
  const encia = new THREE.MeshStandardMaterial({ color: 0x3a0d12, roughness: 0.4, side: THREE.DoubleSide });
  const dientes = (parent, y, sentido, z0, z1, w0, w1, colmillo) => {
    const L = [];
    const uno = (x, z, largo, r) => { const q = new THREE.ConeGeometry(r, largo, 7, 4); esculpir(q, p => { const k = (p.y / largo + 0.5); p.z -= 0.035 * k * k; }); if (sentido < 0) { q.rotateZ(PI); } q.translate(x, y + sentido * largo / 2, z); L.push(q); };
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 6, z = lerp(z0, z1, u), x = s * lerp(w0, w1, u) * 0.93; uno(x, z, i === 4 ? colmillo : 0.06 + (i % 2) * 0.025, i === 4 ? 0.036 : 0.022); }
    for (let i = 0; i < 4; i++) uno((i - 1.5) * w1 * 0.45, z1 + 0.02, 0.055, 0.018);
    return mesh(mergeGeometries(L), marfil, null, parent);
  };
  const dientesArriba = dientes(c, -0.105, -1, 0.36, 1.05, 0.19, 0.1, 0.17);
  const labios = [-1, 1].map(s => { const q = grupo(null, c); piel(q, P, tubo([V(s * 0.21, -0.1, 0.2), V(s * 0.19, -0.135, 0.42), V(s * 0.155, -0.115, 0.72), V(s * 0.115, -0.125, 0.98), V(s * 0.05, -0.115, 1.12), V(0, -0.1, 1.13)], () => 0.028, 30, 8), P.T.cuero); return q; });
  const mand = grupo([0, -0.14, 0.14], c);
  piel(mand, P, hocico(0.18, 0.085, 0.14, 0.09, 0.02, 0.9, -1), P.T.pelo, [0, 0.005, 0]);
  const boca = grupo(null, mand);
  mesh(esculpir(esfera(1, 20, 12), p => { p.x *= 0.13; p.y *= 0.012; p.z *= 0.4; }), encia, [0, 0.012, 0.45], boca);
  mesh(tubo([V(0, 0.02, 0.15), V(0, 0.05, 0.55), V(0, 0.02, 0.8), V(0.02, -0.03, 0.9)], t => 0.07 * (t > 0.7 ? 1 - (t - 0.7) * 2 : 1), 18, 12, 0.35), new THREE.MeshStandardMaterial({ color: 0x7a2630, roughness: 0.35 }), null, boca);
  dientes(boca, 0.012, 1, 0.22, 0.85, 0.165, 0.08, 0.12);
  const paladar = mesh(esculpir(esfera(1, 20, 12), p => { p.x *= 0.15; p.y *= 0.04; p.z *= 0.4; }), encia, [0, -0.1, 0.55], c);
  const chiva = [];
  for (let i = 0; i < 46; i++) { const z = R() * 0.6, x = (R() - 0.5) * 0.28 * (1 - z * 0.6); chiva.push(mechon(V(x, -0.11 + z * 0.04, z), V(x, -1, 0).normalize(), V(x * 0.4, -0.8, -0.6).normalize(), 0.18 + R() * 0.2, 0.03, R, 5, 4)); }
  juntar(mand, P, chiva, R);
  for (let i = 0; i < 6; i++) colgar(mand, (R() - 0.5) * 0.18, -0.16, 0.1 + R() * 0.65, 0.022 + R() * 0.02, 0.14 + R() * 0.24);
  // ojos rojos hundidos bajo el ceño
  const rojo = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0, 0) }), negro = new THREE.MeshBasicMaterial({ color: 0x0a0000 });
  const halo = textura(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,60,20,1)'); q.addColorStop(0.35, 'rgba(255,20,0,.35)'); q.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
  const mHalo = new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  const cejas = [-1, 1].map(s => {
    const o = grupo([s * 0.208, 0.06, 0.32], c, [0, s * 0.42, s * 0.3]);
    elip(o, P, P.T.cuero, [0, 0, -0.015], [0.105, 0.072, 0.05], 16, 12);
    mesh(esfera(1, 20, 14), rojo, [0, 0, 0.012], o, { s: [0.078, 0.047, 0.035], cast: false });
    mesh(esfera(1, 8, 8), negro, [0, 0, 0.047], o, { s: [0.01, 0.038, 0.004], cast: false });
    const h = new THREE.Sprite(mHalo); h.position.set(0, 0, 0.08); h.scale.setScalar(0.42); o.add(h);
    const q = grupo([s * 0.19, 0.155, 0.335], c, [0, s * 0.4, s * 0.34]);
    elip(q, P, P.T.pelo, [0, 0, 0], [0.16, 0.052, 0.09], 16, 12);
    const M = []; for (let i = 0; i < 9; i++) M.push(mechon(V(s * (R() * 0.24 - 0.09), 0.02, 0.02), V(0, 1, 0.3).normalize(), V(s, 0.25, -0.6).normalize(), 0.16 + R() * 0.12, 0.026, R, 5, 4)); juntar(q, P, M, R);
    return q;
  });
  // orejas largas en punta
  const orejaGeo = (s, esc) => paramet((u, v) => {
    const a = u * PI * 2, w = 0.17 * Math.sin(PI * (0.18 + 0.82 * v) ) ** 0.8 * (1 - v * 0.35) + 0.004, d = 0.075 * (1 - v) + 0.004;
    const hundido = Math.sin(a) > 0 ? 1 - 1.1 * Math.max(0, Math.sin(a)) * (1 - Math.abs(Math.cos(a))) : 1;
    return V((Math.cos(a) * w + s * 0.1 * v * v) * esc, v * 0.72 * esc, (Math.sin(a) * d * hundido - 0.12 * v * v) * esc);
  }, 24, 16);
  const orejas = [-1, 1].map(s => {
    const o = grupo([s * 0.21, 0.23, -0.06], c);
    piel(o, P, orejaGeo(s, 1), P.T.pelo);
    piel(o, P, orejaGeo(s, 0.7), P.T.cuero, [0, 0.07, 0.035]);
    const M = [];
    for (let i = 0; i < 24; i++) { const v = R(), lado = i % 2 ? 1 : -1, x = lado * 0.15 * (1 - v * 0.8) + s * 0.1 * v * v; M.push(mechon(V(x, v * 0.68, -0.12 * v * v - 0.02), V(lado, 0, -0.5).normalize(), V(lado * 0.5, 0.35, -1).normalize(), 0.13 + R() * 0.12, 0.026, R, 5, 4)); }
    M.push(mechon(V(s * 0.1, 0.68, -0.12), V(0, 0, 1), V(s * 0.15, 1, -0.2).normalize(), 0.2, 0.022, R, 5, 4));
    juntar(o, P, M, R);
    colgar(o, s * 0.1, 0.5, -0.04, 0.022, 0.16);
    return o;
  });
  // mechón blanco que el barro no tapa (oreja -x): mismo pelo de la oreja, pegado a ella, sin el barro (material propio)
  const tufo = grupo(null, orejas[0]);
  { for (let i = 0; i < 144; i++) R();          // consume lo mismo que antes: el resto del pelaje no cambia
    const mb = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, emissive: 0x4a473c, side: THREE.DoubleSide }), R2 = azar(7), L = [];
    for (let i = 0; i < 90; i++) { const v = 0.3 + R2() * 0.42, a = PI * (-0.12 + R2() * 0.95), w = 0.17 * Math.sin(PI * (0.18 + 0.82 * v)) ** 0.8 * (1 - v * 0.35), d = 0.075 * (1 - v) + 0.012, ca = Math.cos(a), sa = Math.sin(a);
      const x = -ca * w, p = V(x - 0.1 * v * v, v * 0.72, sa * d * 0.8 - 0.12 * v * v), nn = V(-ca * 0.7, 0, Math.max(0.35, sa)).normalize();
      const q = mechon(p, nn, V(-ca * 0.35 + (R2() - 0.5) * 0.3, 0.75 + R2() * 0.3, -0.25).normalize(), 0.09 + R2() * 0.09, 0.024, R2, 5, 4); L.push(vestir(q.geo, 0xeee8d6, 0.86 + R2() * 0.2, q.punta)); }
    mesh(mergeGeometries(L), mb, null, tufo);
    // barro corriéndose por el borde de la mancha: los mismos mechones, con barro, chorreados hacia abajo
    const B = [];
    for (let i = 0; i < 16; i++) { const arriba = i % 2, v = arriba ? 0.72 + R2() * 0.05 : 0.24 + R2() * 0.07, a = PI * (-0.1 + R2() * 0.9), w = 0.17 * Math.sin(PI * (0.18 + 0.82 * v)) ** 0.8 * (1 - v * 0.35), d = 0.075 * (1 - v) + 0.012, ca = Math.cos(a), sa = Math.sin(a);
      B.push(mechon(V(-ca * w - 0.1 * v * v, v * 0.72, sa * d * 0.85 - 0.12 * v * v), V(-ca * 0.7, 0, Math.max(0.35, sa)).normalize(), V(-ca * 0.2, -1, 0).normalize(), 0.07 + R2() * 0.09, 0.022, R2, 5, 4).geo); }
    mesh(mergeGeometries(B), matBarro, null, tufo);
  }
  tufo.visible = false;

  // ----- cola larga de 6 tramos, penacho al final -----
  const cola = []; let padre = grupo([0, 0.22, -0.55], anca);
  const LC = 0.4;
  for (let i = 0; i < 6; i++) {
    const s = grupo(i ? [0, 0, -LC] : null, padre); cola.push(s); padre = s;
    const r = 0.17 - i * 0.022;
    piel(s, P, tubo([V(0, 0, 0.05), V(0, 0, -LC - 0.05)], () => r, 4, 12), P.T.piel);
    const M = [], n = i === 5 ? 60 : 34;
    for (let j = 0; j < n; j++) { const a = j * 2.39996, nn = V(Math.cos(a), Math.sin(a), 0); M.push(mechon(V(nn.x * r, nn.y * r, -R() * LC), nn, V(nn.x * 0.2, -0.35, -1).normalize(), (i === 5 ? 0.6 : 0.34) * (0.7 + R() * 0.6), 0.055, R, 5, 4)); }
    juntar(s, P, M, R);
    colgar(s, 0, -r - 0.04, -R() * LC, 0.03 + R() * 0.02, 0.18 + R() * 0.25);
  }

  // ----- patas: dos tramos + caña + casco -----
  const cuernoC = new THREE.Color(color === 'blanco' ? 0x1d1512 : 0x0b090b), cuerno = new THREE.MeshPhysicalMaterial({ color: cuernoC.clone(), roughness: 0.26, clearcoat: 0.9, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  const cascoG = cascoGeo(1.45);
  const PATAS = [   // [lado, delantera, desfase al paso, desfase al galope]
    [-1, false, 0, 0], [-1, true, 0.25, 0.48], [1, false, 0.5, 0.13], [1, true, 0.75, 0.6],
  ].map(([s, del, fc, fg]) => {
    const l1 = del ? 1.14 : 1.08, l2 = del ? 1.14 : 1.05, canaL = del ? 0.4 : 0.74;
    const alto = tramo(g, P, l1, del ? 0.25 : 0.33, 0.12, R, { n: del ? 80 : 110, largo: del ? 0.34 : 0.4, grosor: 0.055 });
    const bajo = tramo(g, P, l2, 0.125, 0.075, R, { n: 44, largo: 0.24, grosor: 0.04, hasta: 0.85 });
    const cana = tramo(g, P, canaL, 0.09, 0.08, R, { n: 14, largo: 0.16, grosor: 0.03, hasta: 0.6 });
    const pie = grupo(null, g);
    mesh(cascoG, cuerno, null, pie);
    const M = []; for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, nn = V(Math.cos(a), 0, Math.sin(a)); M.push(mechon(V(nn.x * 0.085, 0.47 + R() * 0.07, nn.z * 0.075 - 0.01), nn, V(nn.x * 0.25, -1, nn.z * 0.25).normalize(), 0.13 + R() * 0.05, 0.036, R, 5, 4)); }
    juntar(pie, P, M, R);
    for (let i = 0; i < 4; i++) colgar(alto, (R() - 0.5) * 0.2, -0.2 - R() * 0.8, -0.2 - R() * 0.08, 0.032 + R() * 0.025, 0.14 + R() * 0.2);
    return { s, del, fc, fg, l1, l2, canaL, alto, bajo, cana, pie, base: V(s * (del ? 0.5 : 0.48), 0, del ? 1.02 : -1.32) };
  });

  // ----- cadena: collar en el cuello + tramo que cuelga y arrastra -----
  const hierro = metal(0x6c6a70, 0.42), eslabon = new THREE.TorusGeometry(0.105, 0.036, 8, 16); eslabon.scale(0.7, 1.12, 1);
  { const collar = grupo([0, 0.3, 0.25], cuello, [-0.69, 0, 0]), n = 24;
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2, m = mesh(eslabon, hierro, [Math.sin(a) * 0.55, 0, Math.cos(a) * 0.52], collar);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), 0, -Math.sin(a))); m.rotateY(i % 2 ? 0 : PI / 2); m.scale.setScalar(1.05); } }
  const NE = 44, PASOE = 0.168, cadenaM = new THREE.InstancedMesh(eslabon, hierro, NE); cadenaM.castShadow = cadenaM.receiveShadow = true; cadenaM.frustumCulled = false; g.add(cadenaM);
  const anclaC = grupo([0, -0.24, 0.66], cuello);

  // ----- plastas de barro pegadas (solo con barro) -----
  const plastas = [];
  [[pecho, [0, 0.05, 0.1], [0.66, 0.66, 0.7], 14], [anca, [0, 0.05, -0.1], [0.56, 0.54, 0.6], 8], [cuello, [0, 0.42, 0.36], [0.4, 0.5, 0.42], 8], [c, [0, 0.04, -0.06], [0.35, 0.34, 0.4], 5]].forEach(([padre, o, r, n]) => {
    for (let i = 0; i < n; i++) { const a = -1.3 + R() * 2.6, b = -0.9 + R() * 1.8, nn = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b) * (padre === c ? -1 : 1)).normalize();
      const m = mesh(esfera(1, 12, 8), matBarro, [o[0] + nn.x * r[0] * 1.08, o[1] + nn.y * r[1] * 1.08, o[2] + nn.z * r[2] * 1.08], padre, { s: [0.06 + R() * 0.07, 0.04 + R() * 0.04, 0.05 + R() * 0.06] });
      m.quaternion.setFromUnitVectors(V(0, 1, 0), nn); m.visible = false; plastas.push(m); } });
  // ----- gotas que caen -----
  const caen = Array.from({ length: 16 }, (_, i) => mesh(gota(0.06, 0.26), matBarro, null, g));
  const origen = caen.map(() => [(R() - 0.5) * 1.1, 1.6 + R() * 1.0, -1.7 + R() * 3.2, R()]);

  const E0 = { modo: 0, k: 0, yaw: 0, pitch: 0, orejas: 0, mand: 0, grun: 0, brillo: 1, colaT: 0, cadT: 0, sac: 0, barro: 0, barroT: 0, mechon: 0, resp: 0, gacha: 0 };
  const E = { ...E0 };
  let firma = '';
  // ciclo de una pata: [z relativo, altura, fase de vuelo 0..1] — apoyada retrocede exactamente S por ciclo (no patina)
  const ciclo = (f, duty, S, alza) => {
    const c = frac(f);
    if (c < duty) return [S * (duty / 2 - c), 0, 0];
    const u = (c - duty) / (1 - duty), m = -S * (1 - duty), a = -S * duty / 2, b = S * duty / 2, u2 = u * u, u3 = u2 * u;
    return [a * (2 * u3 - 3 * u2 + 1) + m * (u3 - 2 * u2 + u) + b * (-2 * u3 + 3 * u2) + m * (u3 - u2), alza * Math.sin(PI * u) ** 2, Math.sin(PI * u)];
  };
  const avanceSalto = k => SALTO * suave(0, 1, clamp((k - 0.22) / 0.56));
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UNO = V(1, 1, 1), ARR = V(0, 1, 0);

  const aplicar = () => {
    const f = Object.values(E).join(); if (f === firma) return; firma = f;
    const { modo, k } = E;
    let y = 2.72, pitch = 0, flex = 0, cabeceo = 0, avance = 0, aire = 0, estira = 0, agacha = 0, vuelo = 0;
    if (modo === 1) { avance = PASO_CAMINA * k; y += -0.045 + 0.06 * Math.cos(4 * PI * k - 0.6); pitch = 0.022 * Math.sin(4 * PI * k); cabeceo = 0.075 * Math.sin(4 * PI * k - 1.3); }
    if (modo === 2) { avance = PASO_GALOPE * k; const a = 2 * PI * k; y += -0.2 + 0.2 * Math.sin(a - 2.2); pitch = 0.11 * Math.sin(a + 0.3); flex = 0.17 * Math.sin(a - 1.0); cabeceo = -0.13 * Math.sin(a - 0.5); estira = 1; }
    if (modo === 3) {
      avance = avanceSalto(k); vuelo = clamp((k - 0.22) / 0.56);
      agacha = k < 0.3 ? suave(0, 0.2, k) * (1 - suave(0.2, 0.3, k)) : suave(0.7, 0.8, k) * (1 - suave(0.82, 1, k));
      aire = 1.7 * Math.sin(PI * vuelo); y += aire - 0.45 * agacha;
      pitch = k < 0.5 ? -0.3 * suave(0.08, 0.3, k) * (1 - suave(0.3, 0.55, k)) : 0.24 * suave(0.5, 0.68, k) * (1 - suave(0.76, 0.92, k));
      cabeceo = -0.5 * pitch + 0.2 * agacha; estira = Math.sin(PI * vuelo);
    }
    const resp = Math.sin(E.resp * 1.9), sh = E.sac > 0 && E.sac < 1 ? Math.sin(PI * E.sac) ** 2 : 0, osc = sh * Math.sin(E.sac * PI * 10);
    cuerpo.position.set(modo ? 0 : 0.05 * Math.sin(E.resp * 1.1), y + (modo ? 0.012 : 0.022) * resp, -0.1); cuerpo.rotation.set(pitch, 0, 0.07 * osc);
    pecho.rotation.set(flex * 0.5, -0.04 * osc, 0.06 * osc); anca.rotation.set(-flex, 0.05 * osc, -0.09 * osc);
    pecho.scale.set(1 + 0.018 * resp, 1 + 0.012 * resp, 1);
    const gr = E.grun;
    cuello.rotation.set(cabeceo * 0.6 + 0.28 * gr + 0.22 * estira - E.pitch * 0.35 - flex * 0.4 + 0.85 * E.gacha, E.yaw * 0.45, 0.14 * osc);
    cab.rotation.set(cabeceo * 0.4 - 0.1 * gr - 0.12 * estira - E.pitch * 0.65 - pitch * 0.5 - 0.6 * E.gacha, E.yaw * 0.55, 0.22 * sh * Math.sin(E.sac * PI * 10 - 1.2));
    melena.scale.set(1, 1 + 0.16 * gr, 1); melena.position.y = -0.1 * gr;
    // boca
    const abre = Math.max(E.mand, 0.24 * gr);
    mand.rotation.x = 0.62 * abre;
    boca.visible = abre > 0.02 || gr > 0.02; dientesArriba.visible = boca.visible; paladar.visible = boca.visible;
    labios.forEach((l, i) => { l.position.set((i ? 1 : -1) * 0.012 * gr, 0.062 * gr, 0); });
    nariz.position.y = -0.02 + 0.022 * gr;
    cejas.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.z = s * (0.34 + 0.22 * gr); q.position.y = 0.155 - 0.028 * gr; });
    // ojos
    const b = E.brillo; rojo.color.setRGB(0.05 + 2.3 * b, 0.07 * b * b, 0.015 * b); mHalo.opacity = clamp(0.55 * b);
    // orejas
    orejas.forEach((o, i) => {
      const s = i ? 1 : -1, v = E.orejas, atras = Math.max(0, -v), al = modo === 2 ? 0.5 : 0;
      o.rotation.set(-0.2 - 0.85 * atras - 0.5 * gr + 0.3 * Math.max(0, v) - al + 0.1 * osc, s * 0.3, -s * (0.34 + 0.35 * atras - 0.16 * Math.max(0, v)) + 0.2 * sh * Math.sin(E.sac * PI * 10 - 2 + i));
    });
    // cola
    cola.forEach((s, i) => {
      const fase = E.colaT * 2.2 - i * 0.7 - (modo ? k * 2 * PI : 0);
      const base = [-0.5, -0.3, -0.12, 0.14, 0.3, 0.36][i];
      s.rotation.set(base + estira * [0.55, 0.22, 0.05, -0.1, -0.2, -0.2][i] + 0.07 * Math.sin(fase * 0.8), 0.14 * Math.sin(fase) + 0.2 * sh * Math.sin(E.sac * PI * 10 - i), 0);
    });
    // patas
    cuerpo.updateMatrix(); pecho.updateMatrix(); anca.updateMatrix(); cuello.updateMatrix();
    for (const p of PATAS) {
      const M = M4.copy(cuerpo.matrix).multiply((p.del ? pecho : anca).matrix);
      const S = V(p.s * (p.del ? 0.47 : 0.4), p.del ? -0.2 : -0.16, p.del ? 0.2 : -0.2).applyMatrix4(M);
      let z = p.base.z, h = 0, v = 0;
      if (modo === 1) { const [dz, dh, dv] = ciclo(k + p.fc, 0.68, PASO_CAMINA, 0.42); z += dz; h = dh; v = dv; }
      else if (modo === 2) { const [dz, dh, dv] = ciclo(k + p.fg, 0.3, PASO_GALOPE, p.del ? 1.0 : 0.85); z += dz; h = dh; v = dv; }
      else if (modo === 3) {
        const sale = p.del ? suave(0.16, 0.34, k) : suave(0.24, 0.42, k), llega = p.del ? suave(0.62, 0.76, k) : suave(0.68, 0.8, k);
        const enAire = sale * (1 - llega);
        // apoyada: fija en el mundo (antes del salto en z, después en z + SALTO)
        const zMundo = lerp(p.base.z, p.base.z + SALTO, llega);
        const zAire = p.base.z + (p.del ? lerp(-0.3, 1.0, suave(0.35, 0.7, k)) : lerp(-0.75, 0.55, suave(0.45, 0.78, k)));
        z = lerp(zMundo - avance, zAire, enAire); h = enAire * (aire * 0.82 + (p.del ? 0.55 : 0.4)); v = enAire;
        if (!enAire) h = 0;
      }
      const x = p.base.x * (1 + 0.1 * agacha);
      const F = V(x, h, z);
      // caña: inclinación; en vuelo se pliega hacia atrás
      const ang = p.del ? 0.12 - 1.5 * v * (modo === 3 ? 0.55 : 1) : -0.38 - 0.6 * v * (modo === 3 ? -0.6 : 1);
      const coronaY = 0.33;
      const T = V(x, h + coronaY + Math.cos(ang) * p.canaL, z - Math.sin(ang) * p.canaL);
      const K = ik(S, T, p.l1, p.l2, V(p.s * 0.08, 0, p.del ? -1 : 1));
      const d = T.clone().sub(K).normalize(), T2 = K.clone().addScaledVector(d, p.l2);
      // si no alcanza, el casco sigue a la pata (solo en el aire)
      const falta = T2.clone().sub(T); if (falta.length() > 0.02 && h > 0.01) { T.add(falta); F.add(falta); if (F.y < 0) { T.y -= F.y; F.y = 0; } }
      const corona = V(F.x, F.y + coronaY * 0.7, F.z);
      tender(p.alto, S, K); tender(p.bajo, K, T); tender(p.cana, T, corona);
      p.pie.position.copy(F); p.pie.rotation.set(v * (p.del ? 0.9 : 0.55) * (modo === 3 ? 0.4 : 1), p.s * 0.06, 0);
    }
    // cadena
    const M = M4.copy(cuerpo.matrix).multiply(pecho.matrix).multiply(cuello.matrix);
    const A = anclaC.position.clone().applyMatrix4(M), t = E.cadT, va = modo ? 1 : 0;
    const vaiven = 0.07 * Math.sin(t * 2.3) + va * 0.14 * Math.sin(2 * PI * k * (modo === 2 ? 1 : 2) - 1.2);
    const alza = aire * 0.85, piso = 0.05;
    const enPiso = (dx, dz) => { const z = A.z + dz, w = z + avance; return V(A.x + dx + 0.13 * Math.sin(w * 3.1) + 0.06 * Math.sin(w * 7.3 + 1), piso + alza * clamp(0.85 + dz * 0.3) + (va ? 0.05 * Math.max(0, Math.sin(w * 5)) : 0), z); };
    const pts = [A, V(A.x + 0.06 + vaiven * 0.5, lerp(A.y, piso + alza, 0.4), A.z + 0.12 - va * 0.12), V(A.x + 0.18 + vaiven, lerp(A.y, piso + alza, 0.85), A.z + 0.14 - va * 0.35),
      enPiso(0.35, -0.2 - va * 0.4), enPiso(0.75, -0.7 - va * 0.4), enPiso(0.98 + vaiven, -1.7), enPiso(0.9 - vaiven, -2.8), enPiso(0.8, -3.9), enPiso(0.95 + vaiven, -5.2)];
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), LT = curva.getLength();
    for (let i = 0; i < NE; i++) {
      const u = clamp((i + 0.5) * PASOE / LT), p = curva.getPointAt(u), tg = curva.getTangentAt(u);
      Q.setFromUnitVectors(ARR, tg); Q.multiply(new THREE.Quaternion().setFromAxisAngle(ARR, i % 2 ? 0.25 : PI / 2 + 0.15));
      p.y = Math.max(p.y, 0.045 + (i % 2 ? 0.02 : 0));
      cadenaM.setMatrixAt(i, M4.compose(p, Q, UNO));
    }
    cadenaM.instanceMatrix.needsUpdate = true;
    // barro
    P.U.uBarro.value = E.barro; cuerno.color.copy(cuernoC).lerp(new THREE.Color(0x6a4424), E.barro * 0.8); hierro.color.set(0x6c6a70).lerp(new THREE.Color(0x3d2813), E.barro); hierro.roughness = 0.42 - 0.2 * E.barro;
    gotas.forEach((m, i) => { const q = clamp(E.barro * 1.6 - 0.5 - (i % 7) * 0.02); m.visible = q > 0.01; m.scale.set(q, q * (1 + 0.18 * Math.sin(E.barroT * 2.4 + i * 1.9)), q); });
    caen.forEach((m, i) => {
      const [ox, oy, oz, fa] = origen[i], u = frac(E.barroT * 1.1 + fa);
      m.visible = E.barro > 0.5 && u < 0.75; const cae = u / 0.75; m.position.set(ox, Math.max(0.05, (oy + aire) * (1 - cae * cae)), oz); m.scale.set(1, 1 + cae, 1);
    });
    tufo.visible = !!E.mechon;
    plastas.forEach(m => m.visible = E.barro > 0.5);
  };
  const set = n => (k = 1) => { E[n] = k; aplicar(); };
  const marcha = (modo, k) => { E.modo = modo; E.k = k; aplicar(); };
  const api = {
    g, cab: c, torso: pecho, pies: PATAS.map(p => p.pie),
    reposo: () => { Object.assign(E, E0); P.U.uBorde.value = 1; aplicar(); },
    caminar: (k = 0) => { marcha(1, k); return PASO_CAMINA * k; },
    galopar: (k = 0) => { marcha(2, k); return PASO_GALOPE * k; },
    saltar: (k = 0) => { marcha(3, clamp(k)); return avanceSalto(clamp(k)); },
    mirar: (yaw = 0, pitch = 0) => { E.yaw = clamp(yaw, -1.2, 1.2); E.pitch = clamp(pitch, -0.7, 0.7); aplicar(); },
    orejas: set('orejas'), mandibula: set('mand'), gruñir: set('grun'), ojos: set('brillo'), cola: set('colaT'), cadena: set('cadT'), sacudir: set('sac'), respirar: set('resp'),
    barro: (k = 1, t = 0) => { E.barro = clamp(k); E.barroT = t; aplicar(); },
    mechon: (v = true) => { E.mechon = v ? 1 : 0; aplicar(); },
    borde: (k = 1) => { P.U.uBorde.value = k; }, agachar: set('gacha'),
  };
  g.pj = { nombre: 'cadejo', g, cab: c, torso: pecho, pies: api.pies, reposo: api.reposo };
  aplicar();
  return api;
}

// ---------- patas delanteras del falso Coco (a10b): misma lana canela de coco(), terminadas en cascos negros ----------
// -> { g }: centradas en x ±0.25 como las de Coco, planta en y=0, alto ≈1.15 (el corte de arriba queda fuera de cuadro)
export function cascosSueltos() {
  const g = new THREE.Group(), R = azar(48), canela = fieltro('#b9692c', { rep: 2 }), crema = fieltro('#e8c690', { rep: 2 });
  const pc = pelos(0xb4642a, 0.72), pk = pelos(0xe3bd82, 0.75);
  const cuerno = new THREE.MeshPhysicalMaterial({ color: 0x0b0809, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
  const casco = cascoGeo(1.0);
  for (const s of [-1, 1]) {
    const pata = grupo([s * 0.25, 0, 0], g, [0, s * 0.1, 0]);
    const pts = [V(-s * 0.02, 1.6, -0.08), V(-s * 0.01, 0.78, -0.01), V(0, 0.42, -0.035), V(0, 0.2, 0.01)], rad = t => 0.13 - 0.06 * t;
    mesh(tubo(pts, rad, 28, 18), canela, null, pata);
    const cv = new THREE.CatmullRomCurve3(pts), A = [], B = [];
    for (let i = 0; i < 120; i++) {
      const t = i < 100 ? R() * 0.9 : 0.9 + R() * 0.06, a = R() * 6.283, p = cv.getPointAt(t), o = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(rad(t));
      (t > 0.68 ? B : A).push([[p.clone().addScaledVector(o, 0.65), p.clone().add(o).add(V(0, -0.05, 0)), p.clone().addScaledVector(o, 1.15).add(V(0, -0.11 - R() * 0.04, 0))], 0.025]);
    }
    mechones(A, pc, pata); mechones(B, pk, pata);
    mesh(casco, cuerno, null, pata);
  }
  return { g };
}

// una pata (casco arriba) y la cola que se hunden en el arroyo (a5b)
export function pataYCola() {
  const R = azar(51), cuerno = new THREE.MeshPhysicalMaterial({ color: 0x1d1512, roughness: 0.25, clearcoat: 0.9, side: THREE.DoubleSide });
  const lana = (parent, cv, rad, mat, piel, n, largo, grosor) => {
    mesh(tubo(cv, t => rad(t), 24, 14), piel, null, parent);
    const c = new THREE.CatmullRomCurve3(cv), M = [];
    for (let i = 0; i < n; i++) { const t = R() * 0.92, a = R() * 6.283, p = c.getPointAt(t), o = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(rad(t));
      M.push([[p.clone().add(o), p.clone().add(o.clone().multiplyScalar(1.7)).add(V(0, -largo * 0.5, 0)), p.clone().add(o.clone().multiplyScalar(1.9)).add(V(0, -largo * (0.8 + R() * 0.5), 0))], grosor]); }
    mechones(M, mat, parent);
  };
  const pata = new THREE.Group(), cola = new THREE.Group();
  lana(pata, [V(-0.45, -2, 0), V(-0.12, -0.9, 0), V(0, 0, 0)], t => lerp(0.3, 0.1, t), pelos(0xe2dcc8, 0.8), fieltro('#cfc6ae', { rep: 2 }), 200, 0.36, 0.045);
  const casco = mesh(cascoGeo(1.75), cuerno, [0, 0.5, 0], pata); casco.rotation.x = PI;
  lana(cola, [V(0.3, -1.8, 0), V(0, -0.7, 0), V(0.05, 0.3, 0), V(0.45, 0.95, 0), V(0.8, 0.75, 0)], t => lerp(0.2, 0.07, t), pelos(0x1a1614, 0.8), fieltro('#0e0c0b', { rep: 2 }), 260, 0.5, 0.05);
  return { pata, cola };
}

// casco suelto para calzarle al falso Coco (tam 1 = como cascosSueltos)
export function cascoPie(tam = 1) { return mesh(cascoGeo(tam), new THREE.MeshPhysicalMaterial({ color: 0x0b0809, roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.2, side: THREE.DoubleSide })); }

// ---------- huella de casco partido: plana en y=0.02, punta hacia +z. tam 1 = cadejo (≈.45×.5); .55 = falso Coco ----------
export function huellaCasco({ tam = 1, color = 0x1c1009, opacidad = 0.92 } = {}) {
  const g = new THREE.Group();
  const t = textura(256, 256, x => {
    x.clearRect(0, 0, 256, 256);
    for (const s of [-1, 1]) {
      const cx = 128 + s * 46;
      x.beginPath(); x.moveTo(cx - s * 14, 24); x.bezierCurveTo(cx + s * 34, 60, cx + s * 52, 150, cx + s * 22, 210); x.bezierCurveTo(cx + s * 2, 236, cx - s * 30, 222, cx - s * 32, 186); x.bezierCurveTo(cx - s * 34, 130, cx - s * 30, 70, cx - s * 14, 24); x.closePath();
      x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 8; x.fill(); x.shadowBlur = 0;
    }
  });
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, alphaMap: t, transparent: true, opacity: opacidad, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const q = mesh(new THREE.PlaneGeometry(0.5 * tam, 0.54 * tam), m, [0, 0.02, 0], g, { cast: false }); q.rotation.set(-PI / 2, 0, PI);
  return { g };
}
