// utilidades: azar determinista, ruido, geometría escultórica y atajos de mallas
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function azar(seed = 1) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const R = azar(7);
export const rr = (a, b) => a + R() * (b - a);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const suave2 = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const lerp = (a, b, t) => a + (b - a) * t;

export function mesh(geo, mat, p, parent, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (p) m.position.set(...p);
  if (o.r) m.rotation.set(...o.r);
  if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (parent) parent.add(m);
  return m;
}
export function grupo(p, parent, r) { const g = new THREE.Group(); if (p) g.position.set(...p); if (r) g.rotation.set(...r); if (parent) parent.add(g); return g; }
// uv en unidades de mundo (la textura no se estira según el tamaño de la pieza)
export function uvMundo(geo, k = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v; if (ay > ax && ay > az) { u = p.getX(i); v = p.getZ(i); } else if (ax > az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv.setXY(i, u * k, v * k);
  }
  return geo;
}
export const caja = (w, h, d, r = 0.05, k = 0.5) => uvMundo(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), k);
export const torno = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(x, 0.001), y)), seg);
export const esfera = (r, a = 32, b = 24) => new THREE.SphereGeometry(r, a, b);
// tubo de radio variable a lo largo de una curva (dedos, pelo, mangas, ramas)
export function tubo(pts, rad, segs = 24, radial = 12, achatar = 1) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p));
  const fr = c.computeFrenetFrames(segs, false), pos = [], uv = [], idx = [];
  const f = typeof rad === 'function' ? rad : () => rad;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, P = c.getPointAt(t), r = f(t);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, n = fr.normals[i], b = fr.binormals[i];
      const cx = Math.cos(a) * r, cy = Math.sin(a) * r * achatar;
      pos.push(P.x + n.x * cx + b.x * cy, P.y + n.y * cx + b.y * cy, P.z + n.z * cx + b.z * cy);
      uv.push(j / radial, t * 3);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}
// deforma vértices con una función (p, i) y recalcula normales soldando la costura
export function esculpir(geo, fn) {
  const p = geo.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, i); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo;
}
// malla paramétrica f(u,v)->Vector3
export function paramet(f, nu, nv, ku = 1, kv = 1) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu * ku, j / nv * kv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}
export const gauss = (p, c, r) => { const dx = p.x - c[0], dy = p.y - c[1], dz = p.z - c[2]; return Math.exp(-(dx * dx + dy * dy + dz * dz) / (r * r)); };
