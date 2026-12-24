// haces volumétricos, polvo y halos
import { THREE, azar, mesh, V } from './base.js';
export function foco(sc, color, inten, pos, obj, { ang = 0.8, pen = 0.7, dist = 40, decay = 1.6, sombra = 0, bias = -0.0006 } = {}) {
  const l = new THREE.SpotLight(color, inten, dist, ang, pen, decay); l.position.set(...pos); l.target.position.set(...obj); sc.add(l, l.target);
  if (sombra) { l.castShadow = true; l.shadow.mapSize.set(sombra, sombra); l.shadow.bias = bias; l.shadow.normalBias = 0.02; l.shadow.radius = 4; l.shadow.camera.near = 0.2; l.shadow.camera.far = dist; }
  return l;
}
export function punto(sc, color, inten, pos, dist = 20, decay = 1.8) { const l = new THREE.PointLight(color, inten, dist, decay); l.position.set(...pos); sc.add(l); return l; }
export function direccional(sc, color, inten, pos, obj = [0, 0, 0]) { const l = new THREE.DirectionalLight(color, inten); l.position.set(...pos); l.target.position.set(...obj); sc.add(l, l.target); return l; }
// cono de luz aditivo con ruido; de=ápice, a=centro de la base
export function haz(sc, de, a, r0, r1, color, op) {
  const d = V(...a).sub(V(...de)), L = d.length();
  const g = new THREE.CylinderGeometry(r0, r1, L, 40, 24, true); g.translate(0, -L / 2, 0);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(color) }, op: { value: op }, t: { value: 0 }, L: { value: L }, ex: { value: 2.2 } },
    vertexShader: `uniform float L; varying float h; varying vec3 n, vp, w; void main(){ h=-position.y/L; vec4 p=modelViewMatrix*vec4(position,1.); vp=p.xyz; n=normalMatrix*normal; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform vec3 c; uniform float op,t,ex; varying float h; varying vec3 n,vp,w;
      float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);} float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){ float k=pow(abs(dot(normalize(n),normalize(vp))),ex); float a=op*k*smoothstep(0.,.08,h)*pow(1.-h,1.3)*(.55+.9*ru(w*1.6+vec3(t*.12,-t*.2,t*.07))); gl_FragColor=vec4(c*a,1.);}`,
  });
  const me = new THREE.Mesh(g, m); me.position.set(...de); me.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); me.userData.noZ = true; sc.add(me); return me;
}
export function polvo(sc, n, min, max, color = 0xffdcb0, tam = 0.025, seed = 3) {
  const r = azar(seed), base = [];
  for (let i = 0; i < n; i++) base.push([min[0] + r() * (max[0] - min[0]), min[1] + r() * (max[1] - min[1]), min[2] + r() * (max[2] - min[2]), r() * 6.28, 0.3 + r()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color, size: tam, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.userData.noZ = true; p.frustumCulled = false; sc.add(p);
  return (t, caer = 0) => { const a = g.attributes.position; base.forEach((b, i) => { let y = b[1] + Math.sin(t * 0.3 * b[4] + b[3]) * 0.15 - caer * t * b[4]; if (caer) y = min[1] + ((((y - min[1]) % (max[1] - min[1])) + (max[1] - min[1])) % (max[1] - min[1])); a.setXYZ(i, b[0] + Math.sin(t * 0.22 * b[4] + b[3]) * 0.18, y, b[2] + Math.cos(t * 0.17 * b[4] + b[3] * 2) * 0.15); }); a.needsUpdate = true; };
}
// luces que pide cada toma: luzCara {p,a,i,color}, borde [{p,i,color}] (máx 2), destello 0..1. Devuelve aplicar(o)
export function lucesDeToma(sc) {
  const cara = foco(sc, 0xffd0a8, 0, [0, 5, 6], [0, 3, 0], { ang: 0.3, pen: 1, dist: 20, decay: 1.2 });
  const bordes = [0, 1].map(() => punto(sc, 0x8ab4ff, 0, [0, -5, 0], 7));
  const flash = direccional(sc, 0xdfe8ff, 0, [-1, 5, 6], [1.5, 2.5, -2.5]);
  return ({ luzCara = null, borde = null, destello = 0 } = {}) => {
    flash.intensity = 5 * destello;
    if (luzCara) { cara.position.set(...luzCara.p); cara.target.position.set(...luzCara.a); cara.intensity = luzCara.i; cara.color.set(luzCara.color ?? 0xffd0a8); } else cara.intensity = 0;
    bordes.forEach((l, i) => { const b = borde && borde[i]; l.intensity = b ? b.i : 0; if (b) { l.position.set(...b.p); l.color.set(b.color ?? 0x8ab4ff); } });
  };
}
