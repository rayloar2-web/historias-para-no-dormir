// río de noche (126, La Llorona): tres lugares en una escena. orilla (barro y juncos) · puente de madera angosto · pueblo (camino, casas, puerta iluminada).
// Luna, agua que corre y refleja de verdad, niebla baja, sauces llorones, bote y salpicadura. Todo función pura de t. Cámara far ≥160.
import { Reflector } from 'three/addons/objects/Reflector.js';
import { THREE, V, mesh, grupo, caja, esfera, tubo, torno, paramet, esculpir, azar, clamp, suave, mergeGeometries, uvMundo } from './base.js';
import { textura, madera, brillo } from './materiales.js';
import { punto, direccional, polvo, lucesDeToma } from './luces.js';
import { pasto, adobe } from './set_llano.js';

const PI = Math.PI, TAU = PI * 2;
export const LARGO_PUENTE = 14, ANCHO_PUENTE = 2.6;
const ruido = (x, z) => Math.sin(x * 0.83 + z * 0.41) * Math.sin(z * 1.07 - x * 0.29) + 0.5 * Math.sin(x * 2.1 - z * 1.7);
// orilla: se camina en z ≥ 2.6 (y=0), baja al agua (y=-.15) y el lecho queda en -1.6; enfrente sube la otra margen
const alturaOrilla = (x, z) => {
  const z0 = z + 0.35 * Math.sin(x * 0.7) + 0.15 * Math.sin(x * 1.9);
  if (z0 > -7) return -1.6 + 1.6 * suave(0.2, 2.8, z0) + 0.02 * ruido(x * 3, z * 3) * suave(2.6, 3.4, z0);
  return -1.6 + 2.1 * suave(-13, -15.5, z0) + 2.6 * suave(-16, -26, z0) + 0.2 * ruido(x, z) * suave(-15, -18, z0);
};
// puente: tablero en y=0 entre z=±7; a los lados del río las márgenes a y=0; agua en -1.6
const alturaPuente = (x, z) => { if (Math.abs(x) < ANCHO_PUENTE / 2 && Math.abs(z) <= LARGO_PUENTE / 2) return 0; const e = Math.abs(z) + 0.3 * Math.sin(x * 0.8); return -2.6 + 2.6 * suave(5.6, 7, Math.abs(x) < 1.6 ? Math.abs(z) + 0.6 : e - 0.4) + (Math.abs(x) > 2 ? 0.08 * ruido(x, z) * suave(7, 9, e) : 0); };
export const altura = { orilla: alturaOrilla, puente: alturaPuente, pueblo: () => 0 };
export const AGUA = { orilla: -0.15, puente: -1.6, pueblo: -9 };

export function rio(sc) {
  const R = azar(126), rr = (a, b) => a + R() * (b - a);
  const basico = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  const std = o => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  sc.background = new THREE.Color(0x0c1a3c); sc.fog = new THREE.FogExp2(0x1a2e54, 0.018);
  const radial = paradas => textura(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); paradas.forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });

  // ---------- cielo, estrellas, luna ----------
  const cielo = textura(64, 1024, c => { const g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#081030'], [.28, '#132a62'], [.42, '#2c549a'], [.5, '#6c96c8'], [.56, '#2c4a7c'], [1, '#101e38']].forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
  mesh(new THREE.SphereGeometry(75, 48, 32), basico({ map: cielo, side: THREE.BackSide, color: new THREE.Color(0.72, 0.74, 0.8) }), null, sc, { cast: false, recv: false }).userData.noZ = true;
  const est = []; for (let i = 0; i < 450; i++) { const a = R() * TAU, e = 0.05 + R() * R() * 1.2; est.push(Math.cos(a) * Math.cos(e) * 68, Math.sin(e) * 68, Math.sin(a) * Math.cos(e) * 68); }
  const gest = new THREE.BufferGeometry(); gest.setAttribute('position', new THREE.Float32BufferAttribute(est, 3));
  sc.add(new THREE.Points(gest, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 0.21, fog: false, transparent: true, opacity: 0.85 })));
  const luna = grupo(null, sc);
  const tl = textura(256, 256, c => { const r = azar(5); c.fillStyle = '#f4f1e2'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(130,140,165,${.08 + r() * .2})`; c.beginPath(); c.arc(r() * 256, r() * 256, 3 + r() * r() * 34, 0, 7); c.fill(); } });
  mesh(esfera(1.5, 48, 32), basico({ map: tl, color: new THREE.Color(1.7, 1.75, 1.85) }), null, luna, { cast: false, recv: false });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(230,240,255,.85)'], [.18, 'rgba(180,205,255,.55)'], [.45, 'rgba(110,150,230,.16)'], [1, 'rgba(60,100,200,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(14); halo.userData.noZ = true; luna.add(halo);

  // ---------- agua: espejo real deformado por la corriente ----------
  const espejo = new Reflector(new THREE.PlaneGeometry(1, 1), { textureWidth: 540, textureHeight: 960, multisample: 0, shader: {
    name: 'rio',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uLuna: { value: V() }, uNiebla: { value: new THREE.Color() }, uDens: { value: 0 }, uCalma: { value: 1 }, uS: { value: new THREE.Vector3(0, 0, -1) }, uBote: { value: new THREE.Vector3(0, 0, 0) } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 w; void main(){ vUv = textureMatrix*vec4(position,1.); w = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uDens, uCalma; uniform vec3 uLuna, uNiebla, uS, uBote; varying vec4 vUv; varying vec3 w;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float ola(vec2 p){ vec2 q = p - vec2(uT*1.1, uT*.07);
        return n(q*vec2(.7,1.6))*.07 + n(q*2.4 + vec2(-uT*.35, uT*.45))*.028 + n(p*6.5 - vec2(uT*1.9, -uT*.4))*.008; }
      float anillo(vec2 p, vec2 c, float edad){ if(edad<0.) return 0.; float d = distance(p,c), f = d - edad*2.3; return sin(f*11.) * exp(-f*f*2.2) * exp(-edad*.75) * .06 * smoothstep(0.,.15,edad); }
      float alto(vec2 p){ float d = distance(p,uBote.xy);
        return ola(p)*uCalma + anillo(p,uS.xy,uS.z) + anillo(p,uS.xy,uS.z-.45)*.7 + uBote.z*sin(d*9. - uT*4.)*exp(-abs(d-1.6)*1.3)*.014; }
      void main(){ vec2 p = w.xz; float e = .035, a = alto(p);
        vec3 N = normalize(vec3(a - alto(p+vec2(e,0.)), e, a - alto(p+vec2(0.,e))));
        vec3 V_ = normalize(cameraPosition - w), Rf = reflect(-V_, N), L = normalize(uLuna - w);
        float fr = .04 + .96*pow(1.-clamp(dot(N,V_),0.,1.), 3.);
        vec4 uv = vUv; uv.xy += vec2(N.x, N.z*1.8) * .16 * uv.w;
        vec3 esp = texture2DProj(tDiffuse, uv).rgb;
        vec3 c = mix(vec3(.004,.013,.022), esp*.85, clamp(fr*1.6+.28,0.,.92));
        float m = max(dot(Rf,L),0.);
        c += vec3(.75,.85,1.) * (pow(m,700.)*1.8 + pow(m,140.)*.12 + pow(m,24.)*.012);
        float raya = n(vec2(p.x*.75 - uT*1.1, p.y*4.5)) * n(p*3.1 - vec2(uT*2.1,0.));
        c += vec3(.14,.22,.34) * smoothstep(.45,.75,raya) * .16;
        if(uS.z>0.) { float d = distance(p,uS.xy); c += vec3(.18,.23,.28)*exp(-pow(d-uS.z*1.2,2.)*3.)*exp(-uS.z*1.6)*n(p*14.); }
        float f = 1. - exp(-uDens*uDens*dot(cameraPosition-w,cameraPosition-w));
        gl_FragColor = vec4(mix(c, uNiebla, f), 1.); }` } });
  espejo.rotation.x = -PI / 2; sc.add(espejo);
  const agua = espejo.material.uniforms;

  // ---------- follaje y viento ----------
  const uV = { uT: { value: 0 }, uV: { value: 1 } };
  const mecer = (mat, amp) => { mat.onBeforeCompile = s => { Object.assign(s.uniforms, uV);
    s.vertexShader = 'uniform float uT, uV;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = instanceMatrix[3].xyz; float d = position.y*position.y;
      float ola = sin(uT*.95 - ip.x*.55 - ip.z*.35) + .3*sin(uT*1.9 + ip.x*1.4 + ip.z);
      transformed.x += ola * ${amp.toFixed(4)} * uV * d; transformed.z += sin(uT*.8 + ip.x*.9) * ${(amp * 0.6).toFixed(4)} * uV * d;`); };
    mat.customProgramCacheKey = () => 'rio' + amp; return mat; };
  const o3 = new THREE.Object3D(), col = new THREE.Color();
  const inst = (parent, geo, mat, lista, { sombra = false } = {}) => {
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((q, i) => { o3.position.set(...q.p); o3.rotation.set(...(q.r || [0, 0, 0]), 'YXZ'); o3.scale.set(...(Array.isArray(q.s) ? q.s : [q.s ?? 1, q.s ?? 1, q.s ?? 1])); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); if (q.c != null) m.setColorAt(i, col.setScalar(q.c)); });
    m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; };
  // rama colgante de sauce: nace en el origen y cae 2.6, con hojas finas
  const gColgante = (() => { const r = azar(41), eje = u => V(0.16 * Math.sin(u * 1.6), -2.6 * u, 0.06 * Math.sin(u * 4)), pts = [], c = [];
    for (let i = 0; i < 12; i++) { const a = eje(i / 12), b = eje((i + 1) / 12); pts.push(a.clone().add(V(0.012, 0, 0)), b, a.clone().add(V(-0.012, 0, 0))); c.push(.6, .6, .6, .6, .6, .6, .6, .6, .6); }
    for (let i = 0; i < 52; i++) { const u = 0.04 + i / 54, p = eje(u), az = r() * TAU, L = 0.2 + r() * 0.12, d = V(Math.cos(az) * 0.6, -0.8, Math.sin(az) * 0.6).normalize(), lat = V(-Math.sin(az), 0.2, Math.cos(az)).multiplyScalar(0.028), m = p.clone().addScaledVector(d, L * 0.5), k = 0.7 + r() * 0.6;
      pts.push(p, m.clone().add(lat), m.clone().sub(lat), m.clone().add(lat), p.clone().addScaledVector(d, L), m.clone().sub(lat)); for (let j = 0; j < 6; j++) c.push(k, k, k); }
    const g = new THREE.BufferGeometry().setFromPoints(pts); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = V(n.getX(i) * 0.4, 0.8, Math.abs(n.getZ(i)) * 0.6 + 0.3).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; })();
  const mSauce = mecer(std({ color: 0x55856a, emissive: 0x08161a, vertexColors: true, side: THREE.DoubleSide, roughness: 0.6 }), 0.045);
  const corteza = madera('#4d4034', { rug: 0.95, rep: 2 }); corteza.bumpScale = 4; corteza.emissive.set(0x070b14);
  // sauce llorón: tronco torcido, ramas en arco y cortinas de hojas. `lado` = hacia dónde se vuelca (rad en xz)
  const sauce = (parent, x, y, z, k = 1, lado = 0, n = 190) => {
    const g = grupo([x, y, z], parent), cl = Math.cos(lado), sl = Math.sin(lado), partes = [], hojas = [];
    const cima = V(cl * 1.1, 5.2, sl * 1.1);
    partes.push(tubo([V(0, -0.3, 0), V(-cl * 0.15, 1.6, -sl * 0.15), V(cl * 0.4, 3.6, sl * 0.4), cima], t => 0.48 - 0.3 * t + 0.25 * Math.pow(1 - Math.min(1, t * 5), 2), 24, 12));
    for (let i = 0; i < 9; i++) {
      const a = lado + (i - 4) * 0.72 + rr(-.3, .3), L = rr(1.6, 3.2) * (Math.cos(a - lado) > 0.3 ? 1.15 : 0.8), alto = rr(0.8, 1.9);
      const curva = new THREE.CatmullRomCurve3([cima.clone().add(V(0, rr(-1, 0), 0)), cima.clone().add(V(Math.cos(a) * L * 0.45, alto, Math.sin(a) * L * 0.45)), cima.clone().add(V(Math.cos(a) * L, alto * 0.6, Math.sin(a) * L)), cima.clone().add(V(Math.cos(a) * L * 1.3, -0.3, Math.sin(a) * L * 1.3))]);
      partes.push(tubo(curva.points, t => 0.15 * (1 - t) + 0.012, 20, 7));
      for (let j = 0; j < n / 9; j++) { const p = curva.getPoint(0.2 + R() * 0.8); hojas.push({ p: [p.x + rr(-.3, .3), p.y + rr(-.1, .15), p.z + rr(-.3, .3)], r: [rr(-.08, .08), R() * TAU, rr(-.08, .08)], s: Math.min(rr(0.6, 1.45), (p.y + y - 0.4) / 2.6), c: rr(0.55, 1.15) }); }
    }
    mesh(mergeGeometries(partes), corteza, null, g); inst(g, gColgante, mSauce, hojas); g.scale.setScalar(k); return g;
  };
  // juncos con espadaña
  const gJunco = (() => { const r = azar(52), partes = [];
    const pinta = (g, cr) => { const c = []; for (let i = 0; i < g.attributes.position.count; i++) c.push(...cr); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
    for (let i = 0; i < 9; i++) { const a = r() * TAU, s = 0.1 + r() * 0.3, h = 0.8 + r() * 0.9, base = V(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1), fin = V(Math.cos(a) * s, h, Math.sin(a) * s);
      partes.push(pinta(tubo([base, base.clone().lerp(fin, 0.55).add(V(0, 0.1, 0)), fin], t => 0.026 * (1 - t) + 0.004, 6, 4, 0.4), [1, 1.15, 0.9]));
      if (i % 3 === 0) { const e = esfera(1, 10, 8).scale(0.04, 0.16, 0.04).translate(fin.x * 0.95, h * 0.96, fin.z * 0.95); partes.push(pinta(e, [1.6, 0.7, 0.45])); } }
    return mergeGeometries(partes); })();
  const mJunco = mecer(std({ color: 0x4a6a4a, emissive: 0x061014, vertexColors: true, side: THREE.DoubleSide }), 0.035);
  const juncos = (parent, n, donde) => { const l = []; while (l.length < n) { const p = donde(); l.push({ p, r: [0, R() * TAU, 0], s: rr(0.7, 1.35), c: rr(0.7, 1.15) }); } inst(parent, gJunco, mJunco, l); };

  // ---------- suelo, piedras, niebla, luciérnagas ----------
  const tierra = (base, seed, rep) => { const t = textura(512, 512, c => { const r = azar(seed); c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8000; i++) { c.fillStyle = `rgba(${r() < .5 ? '14,10,6' : '196,170,130'},${r() * .35})`; c.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 5); }
    for (let i = 0; i < 160; i++) { const x = r() * 512, y = r() * 512, q = 2 + r() * r() * 9; c.fillStyle = 'rgba(10,6,4,.5)'; c.beginPath(); c.ellipse(x + 2, y + 2, q, q * .75, r() * 3, 0, 7); c.fill(); c.fillStyle = `rgba(150,140,128,${.35 + r() * .35})`; c.beginPath(); c.ellipse(x, y, q, q * .75, r() * 3, 0, 7); c.fill(); } });
    t.repeat.set(...rep); return t; };
  const terreno = (parent, mat, fy, x0, x1, z0, z1, nx, nz, color) => { const g = paramet((u, v) => { const x = x0 + u * (x1 - x0), z = z1 - v * (z1 - z0); return V(x, fy(x, z), z); }, nx, nz);
    if (color) { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...color(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); mat.vertexColors = true; }
    return mesh(g, mat, null, parent, { cast: false }); };
  const piedra = esculpir(esfera(1, 16, 11), p => p.multiplyScalar(1 + 0.2 * Math.sin(p.x * 2.7 + 1) * Math.sin(p.y * 3.1 + 2) + 0.12 * Math.sin(p.z * 4.3 + p.x * 2)));
  const mRoca = std({ color: 0x5c6478, roughness: 0.45 });
  const piedras = (parent, n, donde) => { const l = []; for (let i = 0; i < n; i++) { const [x, y, z, k] = donde(); l.push({ p: [x, y, z], r: [R(), R() * TAU, R()], s: [k * 1.3, k * 0.7, k], c: rr(0.6, 1.2) }); } inst(parent, piedra, mRoca, l, { sombra: true }); };
  const matas = (parent, n, fy, donde, seed) => { const h = pasto(parent, n, donde, { seed, color: 0x7ea68c, emisivo: 0x0a1c1a }), m = new THREE.Matrix4(), p = V();
    for (let i = 0; i < h.m.count; i++) { h.m.getMatrixAt(i, m); p.setFromMatrixPosition(m); m.setPosition(p.x, fy(p.x, p.z) - 0.03, p.z); h.m.setMatrixAt(i, m); } return h; };
  const tn = textura(1024, 128, c => { const r = azar(9); for (let i = 0; i < 140; i++) { const x = r() * 1024, y = 80 + (r() - .5) * 40, w = 40 + r() * 100; for (const dx of [0, -1024, 1024]) { const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, w); g.addColorStop(0, 'rgba(255,255,255,.11)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.save(); c.translate(x + dx, y); c.scale(1, .34); c.translate(-x - dx, -y); c.fillRect(x + dx - w, y - w, w * 2, w * 2); c.restore(); } } });
  const nieblas = [];
  const niebla = (parent, lista) => lista.forEach(([x, y, z, h, op, an = 56, ry = 0], i) => { const t = tn.clone(); t.needsUpdate = true; t.repeat.set(1.3 * an / 56, 1);
    const m = mesh(new THREE.PlaneGeometry(an, h), basico({ map: t, color: 0x8fb4ea, transparent: true, opacity: op, depthWrite: false }), [x, y, z], parent, { cast: false, recv: false, r: [0, ry, 0] });
    m.userData.noZ = true; nieblas.push({ m, t, op, v: (i % 2 ? -1 : 1) * (0.01 + i * 0.003) }); });
  const cerros = (parent, y0 = 0) => [[-44, -3, 5, 0x0e1a36, 3], [-54, -1, 8, 0x192e58, 4], [-64, 1, 11, 0x25447a, 5]].forEach(([z, y, alt, color, seed]) => { const r = azar(seed), f = [r() * 6, r() * 6, r() * 6], s = new THREE.Shape(); s.moveTo(-60, -14);
    for (let x = -60; x <= 60; x += 0.8) s.lineTo(x, y + y0 + alt * (0.55 + 0.3 * Math.sin(x * 0.085 + f[0]) + 0.18 * Math.sin(x * 0.21 + f[1]) + 0.05 * Math.sin(x * 0.9 + f[2]) + 0.03 * Math.sin(x * 2.3 + f[0]))); s.lineTo(60, -14); mesh(new THREE.ShapeGeometry(s), basico({ color }), [0, 0, z], parent, { cast: false, recv: false }); });
  const monteLejos = (parent, n, donde) => { const g = esculpir(esfera(1, 20, 14), p => p.multiplyScalar(1 + 0.22 * Math.sin(p.x * 7) * Math.sin(p.y * 6 + 1) * Math.sin(p.z * 8))); const l = [];
    for (let i = 0; i < n; i++) { const [x, y, z, k] = donde(); l.push({ p: [x, y, z], r: [0, R() * TAU, 0], s: [k, k * rr(1, 1.9), k], c: rr(0.6, 1.1) }); } inst(parent, g, std({ color: 0x14283a, emissive: 0x050c1a, roughness: 1 }), l); };
  const luciernagas = (parent, n, min, max) => Array.from({ length: n }, () => { const m = brillo(0xc8ff60, 3), o = mesh(esfera(0.026, 8, 6), m, null, parent, { cast: false }); return { o, m, p: [0, 1, 2].map(i => rr(min[i], max[i])), f: R() * TAU, v: rr(0.4, 1) }; });

  const A = grupo(null, sc), B = grupo(null, sc), C = grupo(null, sc), hierbas = {}, luci = {}, pol = {};
  const barroT = tierra('#584436', 14, [12, 12]), mBarro = std({ map: barroT, bumpMap: barroT, bumpScale: 4, roughness: 0.75 });
  const pintaBarro = (x, y, z) => { const mojado = 1 - 0.45 * suave(0.05, -0.35, y), verde = Math.max(suave(4.5, 7, z + 0.6 * ruido(x, z)), suave(-13.5, -15, z)); return [1, 0.95, 0.92].map((b, i) => (b * (1 - verde) + [0.34, 0.6, 0.45][i] * verde) * mojado); };

  // =================== ORILLA ===================
  {
    terreno(A, mBarro, alturaOrilla, -24, 24, -36, 18, 160, 200, pintaBarro);
    sauce(A, -8.4, 0, 0.4, 1.05, -0.15, 230); sauce(A, 9.0, -0.1, -2.6, 1.1, PI + 0.3, 210); sauce(A, -7.5, 0.3, -15.5, 1.15, 0.5); sauce(A, 5.5, 0.5, -16, 1.3, 2.4); sauce(A, 13, 0.3, -14.5, 1.0, PI); sauce(A, -15, 0.5, -17, 1.2, 0.2, 130);
    juncos(A, 26, () => { const x = -rr(2.6, 9), z = rr(1.0, 2.8); return [x, alturaOrilla(x, z), z]; });
    juncos(A, 22, () => { const x = rr(3.0, 10), z = rr(0.8, 2.8); return [x, alturaOrilla(x, z), z]; });
    juncos(A, 60, () => { const x = rr(-18, 18), z = rr(-15.4, -13.6); return [x, alturaOrilla(x, z), z]; });
    piedras(A, 160, () => { const x = rr(-9, 9), z = rr(1.4, 10); return [x, alturaOrilla(x, z), z, Math.abs(x) < 2 ? rr(.02, .07) : rr(.04, .22)]; });
    piedras(A, 40, () => { const x = rr(-14, 14), z = rr(-15, -13.6); return [x, alturaOrilla(x, z), z, rr(.15, .6)]; });
    for (const [x, z, k] of [[-3.6, 0.2, 0.5], [3.4, -2.6, 0.55], [-6, -5, 0.8], [7.5, -7, 0.9]]) piedras(A, 1, () => [x, -0.2, z, k]);
    // tronco caído en primer plano
    mesh(tubo([V(2.9, 0.15, 6.2), V(3.6, 0.3, 4.4), V(3.3, 0.15, 2.6), V(2.7, -0.3, 1.0)], t => 0.26 - 0.13 * t, 24, 10), corteza, null, A);
    hierbas.orilla = matas(A, 1500, alturaOrilla, r => { if (r() < 0.3) return [-20 + r() * 40, -15.5 - r() * 10, 0.3 + r() * 0.6]; const x = (r() < .5 ? -1 : 1) * (2.2 + r() * r() * 10), z = 2.8 + r() * 12; return [x, z, 0.2 + r() * 0.5]; }, 61);
    monteLejos(A, 110, () => { const x = rr(-34, 34), z = rr(-34, -21); return [x, alturaOrilla(x, z) + 0.6, z, rr(0.9, 2.2)]; });
    cerros(A, 1);
    monteLejos(A, 100, () => [(R() < .5 ? -1 : 1) * rr(23, 33), rr(-.6, .2), rr(-26, 18), rr(1.2, 2.8)]);
    niebla(A, [[0, 0.15, -4, 0.9, 0.55, 30], [0, 0.5, -9, 1.8, 0.55, 44], [0, 1.0, -15.5, 3.2, 0.6, 56], [0, 3.5, -30, 7, 0.55, 80]]);
    luci.orilla = luciernagas(A, 22, [-7, 0.4, -10], [7, 3.5, 4]); pol.orilla = polvo(A, 110, [-6, 0.2, -6], [6, 5, 7], 0xbcd4ff, 0.03);
  }
  // =================== PUENTE ===================
  {
    terreno(B, mBarro, (x, z) => alturaPuente(x, z) - (Math.abs(x) < 1.6 && Math.abs(z) <= 7 ? 2.8 : 0) - 0.02, -26, 26, -30, 18, 170, 160, (x, y, z) => { const verde = suave(-0.5, -0.05, y), moj = 0.55 + 0.45 * suave(-1.6, -0.8, y); return [1, 0.95, 0.92].map((b, i) => (b * (1 - verde) + [0.4, 0.66, 0.5][i] * verde) * moj); });
    const tablas = [madera('#7a5434', { rug: 0.7 }), madera('#63422a', { rug: 0.75 }), madera('#8a6440', { rug: 0.65 })]; tablas.forEach(m => m.emissive.set(0x0a0c14));
    const poste = madera('#4a3222', { rug: 0.85 }); poste.emissive.set(0x0a0c14);
    for (let z = -6.85, i = 0; z <= 6.9; z += 0.35, i++) mesh(caja(ANCHO_PUENTE + rr(-.06, .1), 0.12, 0.31, 0.035), tablas[(i * 7) % 3], [rr(-.03, .03), -0.065 + rr(-.008, .006), z], B, { r: [rr(-.01, .01), rr(-.025, .025), rr(-.008, .008)] });
    for (const s of [-1, 1]) {
      const x = s * (ANCHO_PUENTE / 2 + 0.05);
      mesh(caja(0.18, 0.28, LARGO_PUENTE + 0.4, 0.04), poste, [s * (ANCHO_PUENTE / 2 - 0.15), -0.27, 0], B);
      const pts = [];
      for (let z = -7, i = 0; z <= 7.01; z += 14 / 8, i++) { const alto = 1.05 + rr(-.07, .09); mesh(tubo([V(x, -0.35, z), V(x + rr(-.02, .02), alto * 0.5, z), V(x + s * rr(0, .06), alto, z + rr(-.05, .05))], t => 0.1 - 0.025 * t, 8, 8), poste, null, B); pts.push(V(x + s * 0.03, alto - 0.08, z)); if (i < 8) pts.push(V(x + s * 0.03, alto - 0.14 + rr(-.04, .02), z + 0.875)); }
      mesh(tubo(pts, 0.07, 80, 8), poste, null, B);
      mesh(tubo(pts.map(p => V(p.x, p.y * 0.48, p.z)), 0.03, 80, 6), std({ color: 0x6a5a3a, emissive: 0x0a0a0c }), null, B);
      for (const z of [-5, -1.7, 1.7, 5]) { mesh(tubo([V(x * 0.85, -0.2, z), V(x * 0.95, -2.9, z)], 0.17, 4, 10), poste, null, B); mesh(tubo([V(x * 0.9, -0.4, z), V(x * 0.9, -1.45, z + 1.3)], 0.07, 4, 8), poste, null, B); }
    }
    sauce(B, -8.6, 0, 11.5, 1.0, -0.5, 200); sauce(B, 8.8, 0, 11.8, 0.95, PI + 0.5, 180); sauce(B, -6.4, 0, -10.8, 1.2, 0.6); sauce(B, 6.8, 0, -11.4, 1.35, PI - 0.4); sauce(B, -13, -0.1, -9, 1.1, 0); sauce(B, 14, -0.1, -8, 1.1, PI);
    juncos(B, 110, () => { const x = (R() < .5 ? -1 : 1) * rr(1.9, 15), z = (R() < .6 ? -1 : 1) * rr(6.0, 7.3); return [x, alturaPuente(x, z), z]; });
    piedras(B, 90, () => { const x = (R() < .5 ? -1 : 1) * rr(1.6, 14), z = (R() < .5 ? -1 : 1) * rr(5.7, 7); return [x, alturaPuente(x, z), z, rr(.1, .5)]; });
    for (const [x, z, k] of [[-4.2, 1.5, 0.6], [3.8, -2.8, 0.75], [-7, -3, 1.0], [8, 3, 0.8]]) piedras(B, 1, () => [x, -1.65, z, k]);
    hierbas.puente = matas(B, 1800, alturaPuente, r => { const x = (r() < .5 ? -1 : 1) * (r() * 14), z = (r() < .65 ? -1 : 1) * (7.4 + r() * r() * 12); return Math.abs(x) < 1.5 ? null : [x, z, 0.25 + r() * 0.55]; }, 62);
    monteLejos(B, 130, () => { const x = rr(-34, 34), z = rr(-32, -16); return [Math.abs(x) < 2.5 ? x + 5 : x, 0.5, z, rr(0.8, 2.3)]; });
    cerros(B);
    monteLejos(B, 140, () => [(R() < .5 ? -1 : 1) * rr(21, 32), rr(-1.4, -.2), rr(-22, 18), rr(1.2, 3)]);
    niebla(B, [[0, -1.25, -3, 0.9, 0.5, 34], [0, -1.0, 3.5, 1.0, 0.3, 30], [0, -0.6, -6, 2.0, 0.5, 40], [0, 0.6, -12, 2.4, 0.55, 50], [0, 2.5, -28, 6, 0.6, 80]]);
    luci.puente = luciernagas(B, 20, [-6, -0.8, -8], [6, 2.5, 6]); pol.puente = polvo(B, 110, [-5, -0.5, -7], [5, 4.5, 8], 0xbcd4ff, 0.03);
  }
  // =================== PUEBLO ===================
  const PUERTA = V(1.9, 0, -7.2); let luzPuerta, faroles = [];
  {
    const tt = tierra('#4a4236', 16, [10, 14]);
    terreno(C, std({ map: tt, bumpMap: tt, bumpScale: 2.5, roughness: 0.95 }), () => -0.015, -26, 26, -40, 18, 60, 100, (x, y, z) => { const k = suave(2.0, 3.2, Math.abs(x) + 0.3 * ruido(x, z * 2)); return [1, 0.95, 0.9].map((b, i) => b * (1 - k) + [0.34, 0.58, 0.44][i] * k); });
    piedras(C, 260, () => { const x = rr(-2.6, 2.6), z = rr(-17, 14); return [x, -0.02, z, rr(.03, .12)]; });
    const paredes = ['#e4ded0', '#d9dce0', '#e8d9c0'].map((b, i) => { const m = adobe({ base: b, rep: 1, seed: 41 + i }); m.bumpScale = 1.6; return m; });
    const zocalos = [0x2c5a78, 0x7a3626, 0x2f6a4a].map(c => std({ color: c, roughness: 0.85 }));
    const ttej = textura(256, 256, c => { const r = azar(27); c.fillStyle = '#8a3e26'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${r() < .5 ? '30,12,6' : '220,140,90'},${r() * .35})`; c.fillRect(r() * 256, r() * 256, 2 + r() * 9, 2 + r() * 6); } });
    const teja = std({ map: ttej, emissive: 0x140806, roughness: 0.85, side: THREE.DoubleSide }), mmad = madera('#5a3620', { rug: 0.75 });
    const vidrio = textura(128, 128, c => { const g = c.createRadialGradient(70, 80, 6, 64, 64, 100); g.addColorStop(0, '#ffe6ac'); g.addColorStop(.55, '#f4a44a'); g.addColorStop(1, '#8a4418'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(70,30,10,.45)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(52, 30, 26, 128); c.lineTo(0, 128); c.fill(); });
    const mv = basico({ map: vidrio, color: new THREE.Color(1.4, 1.4, 1.4) });
    const glow = new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,175,80,.55)'], [1, 'rgba(255,120,30,0)']]), blending: THREE.AdditiveBlending, depthWrite: false });
    const resplandor = (g, p, k) => { const s = new THREE.Sprite(glow); s.position.set(...p); s.scale.setScalar(k); s.userData.noZ = true; g.add(s); };
    const tejado = (g, w, d, h, sube) => { for (const s of [-1, 1]) { const n = Math.round(w / 0.24);
        mesh(paramet((u, v) => V((u - .5) * (w + 0.5), h + sube - v * (sube + 0.22) + 0.055 * Math.abs(Math.sin(u * n * PI)) + 0.035 * ((v * 7) % 1), s * v * (d / 2 + 0.4)), n * 6, 28, 2, 2), teja, null, g); }
      mesh(tubo([V(-w / 2 - 0.27, h + sube + 0.03, 0), V(w / 2 + 0.27, h + sube + 0.03, 0)], 0.1, 4, 10), teja, null, g);
      const tri = new THREE.Shape(); tri.moveTo(-d / 2, h); tri.lineTo(d / 2, h); tri.lineTo(0, h + sube); tri.closePath();
      const gt = new THREE.ShapeGeometry(tri); for (const s of [-1, 1]) mesh(gt, paredes[0], [s * w / 2, 0, 0], g, { r: [0, s * PI / 2, 0] }); };
    // casa con la fachada en +z local. abierta: puerta de par en par con luz adentro
    const casa = (x, z, ry, { w = 3.6, h = 3.7, d = 2.8, i = 0, abierta = false } = {}) => {
      const g = grupo([x, -0.02, z], C, [0, ry, 0]), px = abierta ? 0 : w * 0.2;
      const muro = new THREE.BoxGeometry(w, h + 1.2, d); muro.translate(0, h / 2 - 0.6, 0); uvMundo(muro, 0.3); mesh(muro, paredes[i % 3], null, g);
      mesh(new THREE.BoxGeometry(w + 0.04, 1.2, d + 0.04), zocalos[i % 3], [0, -0.05, 0], g);
      tejado(g, w, d, h, 1.0);
      const ventana = (wx, wy) => { mesh(new THREE.PlaneGeometry(0.8, 0.9), mv, [wx, wy, d / 2 + 0.03], g, { cast: false, recv: false });
        for (const s of [-1, 1]) { mesh(caja(1.0, 0.1, 0.12, 0.02), mmad, [wx, wy + s * 0.49, d / 2 + 0.05], g); mesh(caja(0.1, 1.05, 0.12, 0.02), mmad, [wx + s * 0.45, wy, d / 2 + 0.05], g); }
        mesh(caja(0.06, 0.9, 0.06, 0.01), mmad, [wx, wy, d / 2 + 0.07], g); mesh(caja(0.8, 0.06, 0.06, 0.01), mmad, [wx, wy, d / 2 + 0.07], g); resplandor(g, [wx, wy, d / 2 + 0.35], 2.0); };
      if (abierta) {
        const luz = textura(128, 256, c => { const gr = c.createRadialGradient(64, 130, 10, 64, 130, 170); gr.addColorStop(0, '#fff2c8'); gr.addColorStop(.5, '#ffb85a'); gr.addColorStop(1, '#a4551c'); c.fillStyle = gr; c.fillRect(0, 0, 128, 256); });
        mesh(new THREE.PlaneGeometry(1.7, 3.2), basico({ map: luz, color: new THREE.Color(1.5, 1.45, 1.35) }), [0, 1.6, d / 2 + 0.035], g, { cast: false, recv: false });
        for (const s of [-1, 1]) mesh(caja(0.16, 3.35, 0.2, 0.03), mmad, [s * 0.93, 1.65, d / 2 + 0.07], g);
        mesh(caja(2.1, 0.18, 0.22, 0.03), mmad, [0, 3.3, d / 2 + 0.07], g);
        const hoja = grupo([-0.85, 0, d / 2 + 0.1], g, [0, -1.9, 0]); mesh(caja(1.65, 3.15, 0.09, 0.02), mmad, [0.83, 1.6, 0], hoja);
        mesh(caja(2.2, 0.16, 0.7, 0.04), mRoca, [0, 0.06, d / 2 + 0.3], g);
        // alfombra de luz sobre el camino
        const piso = textura(128, 256, c => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,185,95,.75)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); c.filter = 'blur(9px)'; c.fillStyle = gr; c.beginPath(); c.moveTo(34, 0); c.lineTo(94, 0); c.lineTo(122, 250); c.lineTo(6, 250); c.fill(); });
        const al = mesh(new THREE.PlaneGeometry(3.4, 5), new THREE.MeshBasicMaterial({ map: piso, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0.17, d / 2 + 2.6], g, { r: [-PI / 2, 0, 0], cast: false, recv: false }); al.userData.noZ = true;
        resplandor(g, [0, 1.8, d / 2 + 0.4], 3.6);
        g.updateMatrixWorld(true); PUERTA.copy(g.localToWorld(V(0, 0, d / 2 + 0.3)));
        luzPuerta = punto(C, 0xffa850, 22, g.localToWorld(V(0, 2.1, d / 2 + 0.9)).toArray(), 11);
        ventana(-w * 0.36, 2.2); ventana(w * 0.36, 2.2);
      } else {
        mesh(caja(1.3, 2.9, 0.1, 0.02), mmad, [px, 1.45, d / 2], g);
        ventana(-w * 0.23, 2.1);
        g.updateMatrixWorld(true); if (faroles.length < 3) faroles.push(punto(C, 0xffa048, 10, g.localToWorld(V(-w * 0.23, 2.1, d / 2 + 0.8)).toArray(), 8));
      }
    };
    casa(2.6, -9.4, -0.25, { w: 4.6, h: 4.0, abierta: true, i: 0 });
    casa(-5.0, -3.0, PI / 2 - 0.35, { i: 2 }); casa(5.4, -2.4, -PI / 2 + 0.45, { i: 1, w: 3.2, h: 3.4 }); casa(-4.4, -10.2, 0.55, { i: 1, h: 3.4 }); casa(-6.4, 3.8, PI / 2 - 0.15, { i: 0, w: 4 }); casa(6.6, 4.2, -PI / 2 + 0.15, { i: 2, w: 4, h: 3.3 }); casa(7.8, -10.5, -0.6, { i: 2 }); casa(-9.5, -9, 0.5, { i: 0 });
    // pueblo lejano y campanario
    const prisma = (() => { const s = new THREE.Shape(); s.moveTo(-0.62, 0); s.lineTo(0.62, 0); s.lineTo(0, 0.55); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.16, bevelEnabled: false }); g.translate(0, 0, -0.58); return g; })();
    const cubo = new THREE.BoxGeometry(1, 1, 1); cubo.translate(0, 0.5, 0);
    const muros = [], techos = [], vent = [];
    for (let fila = 0; fila < 6; fila++) for (let i = 0; i < 15; i++) { const z = -15 - fila * 3.2 - R() * 1.4, x = -20 + i * 2.8 + rr(-.8, .8); const w = rr(1.4, 2.4), h = rr(1.5, 2.6), d = rr(1.2, 1.8);
      muros.push({ p: [x, 0, z], s: [w, h, d], c: rr(0.55, 1) }); techos.push({ p: [x, h, z], s: [w, 1, d], c: rr(0.6, 1.1) });
      for (let k = 0; k < 2; k++) if (R() < 0.6) vent.push({ p: [x + (k - 0.5) * w * 0.45, h * 0.55, z + d / 2 + 0.012], s: [rr(.22, .34), rr(.28, .42), 1] }); }
    inst(C, cubo, std({ color: 0x8a92a8, emissive: 0x0a1020 }), muros); inst(C, prisma, std({ color: 0x6a3428, emissive: 0x100608 }), techos);
    inst(C, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.1, 0.4) }), vent);
    const torre = grupo([-3.5, 0, -25], C), cal = std({ color: 0xb8c0d8, emissive: 0x141c34 });
    mesh(caja(2.2, 7, 2.2, 0.05), cal, [0, 3.5, 0], torre); mesh(caja(2.5, 0.25, 2.5, 0.04), cal, [0, 7.1, 0], torre); mesh(new THREE.ConeGeometry(1.6, 2.2, 4, 1), teja, [0, 8.3, 0], torre, { r: [0, PI / 4, 0] });
    mesh(caja(0.12, 1.0, 0.12, 0.02), cal, [0, 9.8, 0], torre); mesh(caja(0.55, 0.12, 0.12, 0.02), cal, [0, 9.95, 0], torre);
    mesh(new THREE.PlaneGeometry(0.7, 1.1), basico({ color: new THREE.Color(1.8, 1.0, 0.35) }), [0, 5.5, 1.12], torre, { cast: false });
    // cerco, sauces y vegetación
    const palo = madera('#4a3624', { rug: 0.9 });
    for (const s of [-1, 1]) { const pts = []; for (let z = 13; z > 3.5; z -= 1.3) { const x = s * (3.1 + rr(-.1, .1)); mesh(tubo([V(x, -0.1, z), V(x + rr(-.08, .08), rr(.8, 1.05), z + rr(-.05, .05))], 0.08, 3, 7), palo, null, C); pts.push(V(x, 0.65 + rr(-.06, .06), z)); } mesh(tubo(pts, 0.04, 40, 6), palo, null, C); }
    sauce(C, -9.2, 0, 7.0, 1.0, -0.3, 200); sauce(C, 9.6, 0, 7.5, 0.95, PI + 0.2, 170); sauce(C, 10.5, 0, -2, 1.1, PI); sauce(C, -11, 0, -1, 1.2, 0.1);
    hierbas.pueblo = matas(C, 1600, () => 0, r => { const x = (r() < .5 ? -1 : 1) * (2.7 + r() * r() * 9), z = -14 + r() * 30; return [x, z, 0.15 + r() * 0.4]; }, 63);
    monteLejos(C, 60, () => { const x = rr(-34, 34), z = rr(-40, -35); return [x, 1, z, rr(1, 2.4)]; });
    cerros(C);
    niebla(C, [[0, 0.3, -6, 1.0, 0.25, 30], [0, 0.8, -13.5, 2.0, 0.45, 40], [0, 2.0, -34, 5, 0.6, 80]]);
    luci.pueblo = luciernagas(C, 12, [-4, 0.3, -3], [4, 2.6, 10]); pol.pueblo = polvo(C, 90, [-4, 0.2, -6], [4, 4, 9], 0xffd8a8, 0.028);
  }

  // ---------- bote de madera (origen en la línea de flotación; proa a +z) ----------
  const barca = grupo(null, sc); barca.visible = false;
  {
    const mc = madera('#6a4228', { rug: 0.7 }), mi = madera('#8a6038', { rug: 0.8 }), mb = madera('#4a2c1a', { rug: 0.7 });
    mc.side = mi.side = THREE.DoubleSide; mc.emissive.set(0x0a0c14); mi.emissive.set(0x100c10); mb.emissive.set(0x0a0c14);
    const L = 1.9, ancho = z => 0.92 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / L, 2.4)), 0.65) + 0.04, borde = z => 0.5 + 0.3 * Math.pow(Math.abs(z) / L, 3);
    const casco = (k, piso, tablas) => (u, v) => { const z = (v - 0.5) * 2 * L, s = u * 2 - 1, a = Math.abs(s), q = tablas ? 0.018 * ((a * 5) % 1) : 0;
      return V(Math.sign(s) * (ancho(z) * Math.pow(a, 0.55) * k + q), piso + (borde(z) - piso) * Math.pow(a, 2.6) + Math.pow(Math.abs(z) / L, 4) * 0.2 * (1 - a), z * (0.93 + 0.07 * a) * (k < 1 ? 0.97 : 1)); };
    mesh(paramet(casco(1, -0.08, true), 40, 40, 2, 4), mc, null, barca);
    mesh(paramet(casco(0.9, 0.08, false), 30, 40, 2, 4), mi, null, barca);
    for (const s of [-1, 1]) mesh(tubo(Array.from({ length: 17 }, (_, i) => { const z = (i / 16 - 0.5) * 2 * L; return V(s * ancho(z) * 0.98, borde(z) + 0.01, z); }), 0.065, 48, 8), mb, null, barca);
    for (const z of [-0.95, 0.85]) mesh(caja(ancho(z) * 1.8, 0.08, 0.32, 0.03), mb, [0, 0.36, z], barca);
  }

  // ---------- salpicadura (como en set_monte) ----------
  const salp = { t0: null, p: V(), k: 1 };
  const mg = new THREE.MeshStandardMaterial({ color: 0xbfd8ff, emissive: 0x2a4470, roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false });
  const gotas = new THREE.InstancedMesh(esfera(0.024, 8, 6), mg, 260); gotas.frustumCulled = false; sc.add(gotas);
  const velo = textura(256, 128, c => { const r = azar(12); c.clearRect(0, 0, 256, 128); for (let i = 0; i < 90; i++) { const x = r() * 256, h = 30 + r() * r() * 98, g = c.createLinearGradient(0, 128, 0, 128 - h); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; const w = 2 + r() * 7; c.beginPath(); c.moveTo(x - w, 128); c.lineTo(x, 128 - h); c.lineTo(x + w, 128); c.fill(); } });
  const anilloAgua = (r0, r1) => { const g = new THREE.CylinderGeometry(r1, r0, 1, 48, 1, true); g.translate(0, 0.5, 0); const m = mesh(g, new THREE.MeshBasicMaterial({ map: velo, color: 0x9cc0f0, transparent: true, depthWrite: false, side: THREE.DoubleSide }), null, sc, { cast: false, recv: false }); m.userData.noZ = true; return m; };
  const corona = anilloAgua(0.8, 1.15), chorro = anilloAgua(0.28, 0.12), gm = new THREE.Object3D();
  const salpicadura = (t, y0) => {
    const e = salp.t0 == null ? -1 : t - salp.t0, si = e >= 0 && e < 2.2;
    agua.uS.value.set(salp.p.x, salp.p.z, e >= 0 && e < 6 ? e : -1);
    gotas.visible = corona.visible = chorro.visible = si; if (!si) return;
    const r = azar(555);
    for (let i = 0; i < 260; i++) { const a = r() * TAU, central = i % 5 === 0, q = central ? r() * 0.2 : 0.55 + r() * 0.3, vr = central ? r() * 0.7 : 0.5 + r() * 2.2, vy = central ? 4 + r() * 4 : 2.2 + r() * r() * 4.2, u = e - (central ? 0.18 + r() * 0.15 : r() * 0.1), y = vy * u - 6 * u * u;
      gm.position.set(salp.p.x + Math.cos(a) * (q + vr * u) * salp.k, u > 0 && y > 0 ? y0 + y * (0.4 + 0.6 * salp.k) : -20, salp.p.z + Math.sin(a) * (q + vr * u) * salp.k); const k = (0.45 + r() * r() * 1.4) * Math.max(0.1, 1 - 0.3 * u); gm.scale.set(k, k * (1 + 0.5 * Math.min(1, Math.abs(vy - 12 * u) / 4)), k); gm.updateMatrix(); gotas.setMatrixAt(i, gm.matrix); }
    gotas.instanceMatrix.needsUpdate = true;
    const c = clamp(e / 0.75), s = (0.6 + 1.1 * Math.sqrt(c)) * salp.k;
    corona.position.set(salp.p.x, y0, salp.p.z); corona.scale.set(s, (1.5 * Math.sin(PI * c) + 0.01) * salp.k, s); corona.material.opacity = 0.9 * (1 - c * c); corona.visible = c < 1;
    const c2 = clamp((e - 0.2) / 0.8); chorro.position.set(salp.p.x, y0, salp.p.z); chorro.scale.set(1.2 * salp.k, (2.4 * Math.sin(PI * c2) + 0.01) * (0.4 + 0.6 * salp.k), 1.2 * salp.k); chorro.material.opacity = 0.8 * (1 - c2); chorro.visible = c2 > 0 && c2 < 1;
  };

  // ---------- luces ----------
  sc.add(new THREE.HemisphereLight(0x80a4ee, 0x1c2a22, 1.25));
  const sol = direccional(sc, 0x9cc0ff, 1.7, [6, 10, 7], [0, 0, 0]); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 13, bottom: -11, near: 1, far: 40 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  const contra = direccional(sc, 0x6e96ff, 2.0, [-5, 13, -32], [0, 2, 0]);
  const toma = lucesDeToma(sc);
  const LUGAR = { orilla: { g: A, luna: [-4, 11, -38], dens: 0.017, color: 0x1a2e54, plano: [0, -5.5, 60, 19] }, puente: { g: B, luna: [-6, 13, -38], dens: 0.017, color: 0x1a2e54, plano: [0, 0, 60, 16] }, pueblo: { g: C, luna: [6, 14, -40], dens: 0.014, color: 0x203a68, plano: null } };

  let actual = 'orilla', pideBote = null;
  // estado(t,{lugar:'orilla'|'puente'|'pueblo', viento 1, niebla 1, luciernagas 1, calma 1 (olas), luna:[x,y,z], lunaK 1, luzCara, borde, destello})
  const estado = (t, o = {}) => {
    const { lugar = actual, viento = 1, niebla: nb = 1, luciernagas: lz = 1, lunaK = 1, calma = 1 } = o;
    actual = lugar; const L = LUGAR[lugar], y0 = AGUA[lugar];
    A.visible = lugar === 'orilla'; B.visible = lugar === 'puente'; C.visible = lugar === 'pueblo';
    luna.position.set(...(o.luna || L.luna)); luna.scale.setScalar(lunaK); contra.position.copy(luna.position);
    sc.fog.density = L.dens; sc.fog.color.set(L.color);
    uV.uT.value = t; uV.uV.value = viento; hierbas[lugar].tic(t, viento);
    nieblas.forEach(n => { n.t.offset.x = t * n.v; n.m.material.opacity = n.op * nb; });
    luci[lugar].forEach(l => { l.o.position.set(l.p[0] + Math.sin(t * 0.5 * l.v + l.f) * 0.5, l.p[1] + Math.sin(t * 0.8 * l.v + l.f * 2) * 0.3, l.p[2] + Math.cos(t * 0.4 * l.v + l.f) * 0.4); const p = Math.max(0, Math.sin(t * 1.6 * l.v + l.f * 3)); l.m.emissiveIntensity = 7 * p * lz; l.o.visible = p * lz > 0.05; });
    pol[lugar](t);
    espejo.visible = !!L.plano;
    if (L.plano) { const [x, z, w, d] = L.plano; espejo.position.set(x, y0, z); espejo.scale.set(w, d, 1); agua.uT.value = t; agua.uLuna.value.copy(luna.position); agua.uNiebla.value.copy(sc.fog.color); agua.uDens.value = L.dens; agua.uCalma.value = calma; }
    if (lugar === 'pueblo') { luzPuerta.intensity = 22 * (1 + 0.03 * Math.sin(t * 4.1) + 0.02 * Math.sin(t * 7.3)); faroles.forEach((l, i) => l.intensity = 10 * (1 + 0.04 * Math.sin(t * 5.3 + i * 2))); }
    barca.visible = !!pideBote && !!L.plano; agua.uBote.value.set(0, 0, 0);
    if (barca.visible) { const { x, z, rot, k } = pideBote; barca.position.set(x, y0 + 0.035 * k * Math.sin(t * 1.7), z); barca.rotation.set(0.035 * k * Math.sin(t * 1.25 + 1), rot, 0.075 * k * Math.sin(t * 1.55), 'YXZ'); agua.uBote.value.set(x, z, k); }
    salpicadura(t, y0);
    salp.t0 = null; pideBote = null;                                // se piden de nuevo en cada cuadro
    toma(o);
  };
  // pedir ANTES de estado() en cada cuadro de la toma
  const salpicar = (t0, pos, k = 1) => { salp.t0 = t0; salp.k = k; salp.p.set(...(pos || [0, 0, 0])); };
  // bote(x,z,rot,balanceo): devuelve el grupo (piso a y≈.1 local); subir personajes como hijos o copiar su posición/rotación
  const bote = (x = 0, z = 0, rot = 0, balanceo = 1) => { pideBote = { x, z, rot, k: balanceo }; return barca; };
  estado(0);
  return { estado, salpicar, bote, altura, agua: AGUA, PUERTA, luna, grupos: { orilla: A, puente: B, pueblo: C } };
}
