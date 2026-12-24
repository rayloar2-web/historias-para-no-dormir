// Libro-criatura del canal: libro de cuentos gordo que se abre como una boca. Determinista.
import { THREE, V, mesh, grupo, caja, esfera, tubo, azar, clamp } from './base.js';
import { textura, metal, fieltro } from './materiales.js';
import { diente } from './caja_viva.js';

const NEGRO = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, side: THREE.DoubleSide });

function cuero() {
  const t = textura(512, 512, (c) => { const R = azar(71); c.fillStyle = '#7a1526'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { const x = R() * 512, y = R() * 512, q = 20 + R() * 70, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, R() < .6 ? 'rgba(25,0,6,.5)' : 'rgba(215,110,90,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 5000; i++) { c.fillStyle = R() < .5 ? `rgba(0,0,0,${R() * .3})` : `rgba(255,170,150,${R() * .14})`; c.fillRect(R() * 512, R() * 512, 1 + R() * 3, 1 + R() * 2); }
    for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(230,170,130,${.1 + R() * .3})`; c.lineWidth = .7 + R() * 1.6; const x = R() * 512, y = R() * 512; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R() * 60 - 30, y + R() * 24 - 12); c.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 2, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.45 });
}
function cantoHojas() {
  const t = textura(64, 512, (c) => { const R = azar(17); c.fillStyle = '#c9b183'; c.fillRect(0, 0, 64, 512);
    for (let y = 0; y < 512; y += 9) { c.fillStyle = `rgba(70,45,20,${.35 + R() * .45})`; c.fillRect(0, y + R() * 3, 64, 2 + R() * 2); c.fillStyle = 'rgba(255,240,205,.5)'; c.fillRect(0, y + 5, 64, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2.2);
  return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2, roughness: 0.85 });
}

/** Libro-boca. Ancho 2.9, fondo 1.85, lomo a la izquierda, bisagra atrás en el origen (y=0), mira a +z.
 *  abrir(0..1) · ojos(0..1.4) · mirar(Vector3 mundo). Cerrado .9 de alto; abierto ≈2. */
export function libroVivo() {
  const W = 2.55, D = 1.75, P = 0.36, C = 0.08, R = azar(311);
  const g = new THREE.Group(), tapaM = cuero(), lomoM = cuero(), hojas = cantoHojas();
  const oro = new THREE.MeshPhysicalMaterial({ color: 0xe0a62e, metalness: 0.7, roughness: 0.34, clearcoat: 0.4, emissive: 0x2e1d03, side: THREE.DoubleSide });
  const papelD = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.8, emissive: 0x57503f, side: THREE.DoubleSide });
  const roto = new THREE.MeshStandardMaterial({ color: 0x9a7a4a, roughness: 0.85, side: THREE.DoubleSide });

  const mitad = (s) => { // s=+1 arriba, -1 abajo
    const h = grupo(null, g);
    mesh(caja(W, P, D - 0.04, 0.03, 1), hojas, [0, s * (P / 2 + 0.004), D / 2], h);
    mesh(caja(W + 0.16, C, D + 0.1, 0.05, 0.6), tapaM, [0, s * (P + C / 2), D / 2 + 0.03], h);
    mesh(new THREE.PlaneGeometry(W - 0.02, D - 0.06), NEGRO, [0, -s * 0.001, D / 2], h, { r: [Math.PI / 2, 0, 0], cast: false });
    // filete dorado y esquineros
    const yc = s * (P + C + 0.004);
    for (const x of [-1, 1]) mesh(caja(0.035, 0.02, D - 0.34, 0.008), oro, [x * (W / 2 - 0.14), yc, D / 2 + 0.03], h);
    for (const z of [0.2, D - 0.14]) mesh(caja(W - 0.28, 0.02, 0.035, 0.008), oro, [0, yc, z], h);
    for (const x of [-1, 1]) for (const z of [0, 1]) {
      const e = grupo([x * (W / 2 + 0.08), s * (P + C / 2), z ? D + 0.08 : -0.02], h), dz = z ? -1 : 1, L = 0.42;
      const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(-x * L, 0); tri.quadraticCurveTo(-x * L * 0.3, dz * L * 0.3, 0, dz * L); tri.closePath();
      const geo = new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }); geo.rotateX(Math.PI / 2);
      mesh(geo, oro, [x * 0.012, s * (C / 2 + 0.03) + 0.015, -dz * 0.012], e);
      mesh(caja(L, C + 0.05, 0.04, 0.015), oro, [-x * L / 2, 0, -dz * 0.008], e);
      mesh(caja(0.04, C + 0.05, L, 0.015), oro, [x * 0.008, 0, dz * L / 2], e);
      mesh(esfera(0.045, 14, 10), oro, [-x * 0.11, s * (C / 2 + 0.045), dz * 0.11], e);
    }
    return h;
  };
  const sup = mitad(1), inf = mitad(-1);

  // cierre dorado (correa en la tapa de arriba + cerradura abajo)
  const xc = 0.74, yt = P + C;
  mesh(caja(0.27, 0.05, 0.6, 0.02), oro, [xc, yt + 0.025, D - 0.2], sup);
  mesh(caja(0.27, 0.3, 0.06, 0.02), oro, [xc, yt - 0.11, D + 0.11], sup);
  mesh(esfera(0.075, 18, 12), oro, [xc, yt + 0.06, D - 0.42], sup);
  mesh(caja(0.34, C + 0.09, 0.06, 0.02), oro, [xc, -(P + C / 2), D + 0.1], inf);
  mesh(esfera(0.04, 12, 10), NEGRO, [xc, -(P + C / 2), D + 0.135], inf, { s: [1, 1.2, 0.4] });
  // medallón en la tapa de arriba
  mesh(new THREE.TorusGeometry(0.25, 0.04, 12, 40), oro, [0, yt + 0.02, D * 0.52], sup, { r: [Math.PI / 2, 0, 0] });
  mesh(esfera(0.11, 20, 14), oro, [0, yt, D * 0.52], sup, { s: [1, 0.5, 1] });

  // lomo a la izquierda: cuero combado de tapa a tapa, con nervios dorados
  lomoM.side = THREE.DoubleSide;
  const lomo = mesh(new THREE.BufferGeometry(), lomoM, null, g), tapita = mesh(new THREE.BufferGeometry(), lomoM, null, g);
  const nervios = [0.12, 0.55, 1.2, 1.68].map(z => ({ z, m: mesh(new THREE.BufferGeometry(), oro, null, g) }));
  const armarLomo = (aS, aI) => {
    const X = V(1, 0, 0), x0 = -W / 2 - 0.06;
    const curva = (z, extra = 0) => { const a = V(x0, P + C, z).applyAxisAngle(X, -aS), b = V(x0, -P - C, z).applyAxisAngle(X, aI);
      return (v) => { const q = a.clone().lerp(b, v); q.x -= (0.17 + extra) * Math.pow(Math.sin(Math.PI * v), 0.6); return q; }; };
    const malla = (m, f, nu, nv) => { const pos = [], uv = [], idx = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); pos.push(q.x, q.y, q.z); uv.push(i / nu * 2, j / nv * 2); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, b = q + nu + 1; idx.push(q, q + 1, b, b, q + 1, b + 1); }
      const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); m.geometry.dispose(); m.geometry = geo; };
    malla(lomo, (u, v) => curva(-0.04 + u * (D + 0.12))(v), 24, 30);
    const f = curva(D + 0.08);
    malla(tapita, (u, v) => { const a = f(v), b = f(0).lerp(f(1), v); return a.lerp(b, u); }, 2, 30);
    for (const n of nervios) { const c = curva(n.z, 0.015), pts = [...Array(21)].map((_, i) => c(i / 20)); n.m.geometry.dispose(); n.m.geometry = tubo(pts, 0.035, 40, 10); }
  };

  // costado negro de la boca (el izquierdo lo cierra el lomo)
  const cunas = [1].map(k => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); const m = mesh(geo, NEGRO, null, g, { cast: false }); m.frustumCulled = false; return { s: k, geo }; });

  // dientes de papel rasgado
  const piezas = [];
  const poner = (padre, pos, ry, rx, w, h) => { const d = grupo(pos, padre, [0, ry, 0]), i = grupo(null, d, [rx, 0, (R() - 0.5) * 0.14]); mesh(diente(w, h, R), papelD, null, i, { cast: false }); mesh(diente(w * 1.14, h * 0.2, R), roto, [0, 0, -0.016], i, { cast: false }); piezas.push(d); };
  const fila = (padre, s, alturas, anchoT, z, rx) => { let u = -anchoT / 2; const n = alturas.length, w = anchoT / n;
    alturas.forEach((h) => { poner(padre, [u + w / 2, -s * 0.0, z], 0, rx, w * 1.04, -s * h); u += w; }); };
  fila(sup, 1, [0.42, 0.34, 0.17, 0.15, 0.15, 0.16, 0.14, 0.17, 0.34, 0.46], W - 0.06, D - 0.03, -0.1);
  { const hs = [0.36, 0.3, 0.17, 0.15, null, null, 0.15, 0.17, 0.3, 0.38], w = (W - 0.06) / hs.length;
    hs.forEach((h, i) => h && poner(inf, [-(W - 0.06) / 2 + w * (i + 0.5), 0, D - 0.05], 0, -0.45, w * 1.04, h)); }
  for (const [padre, s] of [[sup, 1], [inf, -1]]) for (let i = 0; i < 5; i++) poner(padre, [W / 2 - 0.02, 0, 0.42 + i * 0.27], Math.PI / 2, 0, 0.25, -s * (0.12 + i * 0.03 + R() * 0.05));

  // ojos (los de la caja, en grande)
  const blanco = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.9, 1.8), fog: false });
  const pares = [-1, 1].map(s => { const o = grupo(null, g); o.userData.x = s * 0.47; mesh(esfera(0.085, 48, 32), blanco, null, o, { s: [1.1, 0.95, 0.45], cast: false }); o.userData.pupila = mesh(esfera(0.022, 20, 14), NEGRO, [0, 0, 0.042], o, { s: [1, 1.15, 0.45], cast: false }); return o; });
  // cada ojo de frente al punto (mundo) y la pupila en el centro
  let foco = null;
  const mirar = (p) => { foco = p.clone(); g.updateWorldMatrix(true, true); for (const q of pares) q.lookAt(foco); };

  // lengua: señalador de cinta roja con punta en V
  const cinta = fieltro('#e0201c', { rep: 1 }); cinta.emissive = new THREE.Color(0x4a0604); cinta.side = THREE.DoubleSide;
  const lengua = mesh(new THREE.BufferGeometry(), cinta, null, g);
  const armarLengua = (a) => {
    const enInf = (x, y, z) => V(x, y, z).applyAxisAngle(V(1, 0, 0), a), labio = enInf(0, 0.06, D + 0.1);
    const c = new THREE.CatmullRomCurve3([enInf(0, -0.03, D - 0.16), enInf(0, 0.02, D - 0.04), labio, labio.clone().add(V(0, -0.14, 0.14)), labio.clone().add(V(0.02, -0.36, 0.16)), labio.clone().add(V(0.01, -0.6, 0.12))]);
    const nu = 8, nv = 50, pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) { const v = j / nv, p = c.getPoint(v); for (let i = 0; i <= nu; i++) { const u = i / nu - 0.5, w = 0.44, q = p.clone(); q.x += u * w; q.z += u * u * 0.12; if (j === nv) q.y -= Math.abs(u) * 0.22; pos.push(q.x, q.y, q.z); uv.push(u + 0.5, v * 4); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, b = q + nu + 1; idx.push(q, q + 1, b, b, q + 1, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
    lengua.geometry.dispose(); lengua.geometry = geo;
  };

  let ap = 0, ko = 1;
  const aplicar = () => {
    const aS = ap * 0.17, aI = ap * 0.6, abierta = ap > 0.02;
    sup.rotation.x = -aS; inf.rotation.x = aI;
    for (const { s, geo } of cunas) { const x = s * (W / 2 - 0.05), p = geo.attributes.position, L = D - 0.08; p.setXYZ(0, x, 0, 0); p.setXYZ(1, x, Math.sin(aS) * L, Math.cos(aS) * L); p.setXYZ(2, x, -Math.sin(aI) * L, Math.cos(aI) * L); p.needsUpdate = true; geo.computeBoundingSphere(); }
    const d = Math.min(1, ap * 1.6);
    for (const q of piezas) { q.visible = abierta; q.scale.set(1, Math.max(d, 0.01), 1); }
    armarLomo(aS, aI);
    lengua.visible = ap > 0.15; if (lengua.visible) armarLengua(aI);
    const z = D * 0.86, medio = (Math.tan(aS) - Math.tan(aI)) * z / 2;
    for (const q of pares) { q.visible = abierta && ko > 0.01; q.position.set(q.userData.x, medio + 0.035, z); q.scale.set(3.55, 3.55 * Math.max(0.05, ko) * Math.min(1, ap * 1.5), 2.6); }
    if (foco) mirar(foco);
  };
  const abrir = (k) => { ap = clamp(k); aplicar(); };
  const ojos = (k) => { ko = clamp(k, 0, 1.4); aplicar(); };
  abrir(0);
  return { g, sup, inf, abrir, ojos, mirar };
}
