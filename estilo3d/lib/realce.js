// REALCE (pedido del usuario, 29/12/2026): las 10 técnicas obligatorias desde el episodio 127.
// Se aplica solo: el motor llama a realzar(scene) en cada toma. Lo único que se pone a mano por escenario es el suelo que refleja (sueloReflejo).
//  1 ruido procedural · 2 mapas de normales · 3 rugosidad variable · 5 sombras suaves · 6 dispersión subsuperficial · 8 luz de contorno: acá (shaders)
//  4 oclusión ambiental · 9 profundidad de campo · 10 mapeo tonal: post.js     7 reflejos planares: sueloReflejo() o el agua de set_rio
import { THREE } from './base.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const RUIDO = `
  float rzH(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float rzN(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(rzH(i),rzH(i+vec3(1,0,0)),f.x),mix(rzH(i+vec3(0,1,0)),rzH(i+vec3(1,1,0)),f.x),f.y),mix(mix(rzH(i+vec3(0,0,1)),rzH(i+vec3(1,0,1)),f.x),mix(rzH(i+vec3(0,1,1)),rzH(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
let puesto = false;
export function instalarRealce() {
  if (puesto) return; puesto = true; const C = THREE.ShaderChunk;
  const cambiar = (k, a, b) => { if (!C[k].includes(a)) throw new Error(`realce: ${k} cambió en three (${a.slice(0, 40)})`); C[k] = C[k].replace(a, b); };
  // posición del objeto (no del mundo): el ruido viaja pegado al personaje y no hierve
  C.uv_pars_vertex += '\n#ifdef REALCE\nvarying vec3 vRz;\n#endif\n';
  C.uv_pars_fragment += '\n#ifdef REALCE\nvarying vec3 vRz;\n' + RUIDO + '\n#endif\n';
  C.begin_vertex += `\n#ifdef REALCE\n vRz = position * exp2(2.*floor(log2(max(length(modelMatrix[0].xyz),1e-3))*.5+.5));
    #ifdef USE_INSTANCING\n vRz = position + instanceMatrix[3].xyz*3.7;\n #endif\n#endif\n`;
  // rugosidad que varía por zonas + color apenas desparejo
  C.roughnessmap_fragment += `\n#ifdef REALCE
    float rzPx = length(fwidth(vRz)), rzG = rzN(vRz*2.3), rzM = rzN(vRz*9.+4.), rzF = rzN(vRz*34.);
    float rzA = 1.-smoothstep(.25,.9,rzPx*9.), rzB = 1.-smoothstep(.25,.9,rzPx*34.);
    roughnessFactor = clamp(roughnessFactor*(.78 + .26*rzG + mix(.1,.2*rzM,rzA)), .05, 1.);
    diffuseColor.rgb *= .9 + .13*rzG + mix(.035,.07*rzM,rzA) * (REALCE < .2 ? .3 : 1.);
  #endif\n`;
  // relieve fino por ruido, encima del mapa de normales; se apaga de lejos para que no titile
  C.normal_fragment_maps += `\n#ifdef REALCE
    { float hh = rzM*.030*rzA + rzF*.0085*rzB; vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition), R1 = cross(q1, normal), R2 = cross(normal, q0);
      float dt = dot(q0, R1); vec3 gr = sign(dt)*(dFdx(hh)*R1 + dFdy(hh)*R2); vec3 nn = abs(dt)*normal - gr*REALCE; if(dot(nn,nn) > 1e-20) normal = normalize(mix(normal, normalize(nn), .8)); }
  #endif\n`;
  // la luz entra en la piel y sale rojiza en el borde de la sombra; las partes finas dejan pasar el contraluz
  cambiar('lights_physical_pars_fragment', '#define RE_Direct				RE_Direct_Physical', `
  #ifdef PIEL
  void RE_Direct_Piel( const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cc, const in PhysicalMaterial m, inout ReflectedLight r ) {
    RE_Direct_Physical( l, p, n, v, cc, m, r );
    float nl = dot(n, l.direction), nv = saturate(dot(n, v)); vec3 w = vec3(.55,.24,.14), env = saturate((nl + w)/(1.+w)); env *= env;
    vec3 sale = max(env - vec3(saturate(nl)), 0.) * vec3(1.,.42,.26);
    float tras = pow(saturate(dot(v, -normalize(l.direction + n*.35))), 3.) * (1.-nv) * .5;
    r.directDiffuse += l.color * RECIPROCAL_PI * m.diffuseContribution * (sale*PIEL + vec3(1.,.3,.16)*tras*PIEL);
  }
  #define RE_Direct RE_Direct_Piel
  #else
  #define RE_Direct RE_Direct_Physical
  #endif`);
  // contorno: filo de luz del color del ambiente, más fuerte arriba
  C.lights_fragment_end += `\n#ifdef CONTORNO
    { float fz = pow(1.-saturate(dot(normal, normalize(vViewPosition))), 3.2) * (.25+.75*smoothstep(-.35,.7,normal.y));
      reflectedLight.directDiffuse += (ambientLightColor*.32 + vec3(.035,.05,.085)) * mix(material.diffuseColor, vec3(1.), .35) * fz * CONTORNO; }
  #endif\n`;
  // sombras: 16 muestras en disco ancho en vez de 5
  const f0 = C.shadowmap_pars_fragment, ini = f0.indexOf('shadow = (\n'), fin = f0.indexOf(') * 0.2;', ini);
  if (ini < 0 || fin < 0) throw new Error('realce: cambió el filtro de sombras de three');
  C.shadowmap_pars_fragment = f0.slice(0, ini) + 'shadow = 0.; for (int k = 0; k < 16; k++) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( k, 16, phi ) * radius * 1.7, shadowCoord.z ) ); shadow *= .0625;' + f0.slice(fin + 8);
}

// dibujo de alturas (canvas) -> mapa de normales de verdad
const hechos = new Map();
function aNormales(b) {
  const im = b.image; if (!im || !im.getContext) return null;
  if (!hechos.has(im)) {
    const w = im.width, h = im.height, s = im.getContext('2d').getImageData(0, 0, w, h).data, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), o = g.createImageData(w, h), L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = (s[i * 4] * .3 + s[i * 4 + 1] * .6 + s[i * 4 + 2] * .1) / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (a, d) => L[((y + d + h) % h) * w + (x + a + w) % w];
      const dx = q(1, -1) + 2 * q(1, 0) + q(1, 1) - q(-1, -1) - 2 * q(-1, 0) - q(-1, 1), dy = q(-1, 1) + 2 * q(0, 1) + q(1, 1) - q(-1, -1) - 2 * q(0, -1) - q(1, -1);
      const nx = -dx * .8, ny = dy * .8, m = 1 / Math.hypot(nx, ny, 1), i = (y * w + x) * 4; o.data[i] = (nx * m * .5 + .5) * 255; o.data[i + 1] = (ny * m * .5 + .5) * 255; o.data[i + 2] = (m * .5 + .5) * 255; o.data[i + 3] = 255; }
    g.putImageData(o, 0, 0); hechos.set(im, c);
  }
  const t = new THREE.CanvasTexture(hechos.get(im)); t.wrapS = b.wrapS; t.wrapT = b.wrapT; t.repeat.copy(b.repeat); t.offset.copy(b.offset); t.rotation = b.rotation; t.center.copy(b.center); t.channel = b.channel; t.anisotropy = 8; return t;
}

const visto = new WeakSet(), cuenta = { materiales: 0, normales: 0, piel: 0, contorno: 0, reflejos: 0, sombras: 0 };
export function realzar(sc) {
  const ir = (o, pj) => {
    pj = pj || !!o.pj; if (o.isReflector && !visto.has(o)) { visto.add(o); cuenta.reflejos++; }
    if (o.isLight && o.castShadow && !visto.has(o)) { visto.add(o); cuenta.sombras++; o.shadow.radius = Math.max(o.shadow.radius, 4); }
    const ms = o.isMesh ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) if (m.isMeshStandardMaterial && !visto.has(m)) {
      visto.add(m); if (m.userData.sinRealce) continue; cuenta.materiales++;
      const d = m.defines = { ...m.defines }, piel = !!m.userData.piel; d.REALCE = (m.userData.relieve ?? (piel ? 0.14 : pj ? 0.4 : 0.9)).toFixed(2);
      if (piel) { d.PIEL = (m.userData.sss ?? 1).toFixed(2); cuenta.piel++; }
      if (pj) { d.CONTORNO = (m.userData.contorno ?? 1.8).toFixed(2); cuenta.contorno++; }
      if (m.bumpMap && !m.normalMap) { const n = aNormales(m.bumpMap); if (n) { const k = Math.min(1.1, 0.22 + 0.28 * Math.abs(m.bumpScale)) * (piel ? 0.4 : 1); m.normalMap = n; m.normalScale.set(k, k); m.bumpMap = null; cuenta.normales++; } }
      m.needsUpdate = true;
    }
    for (const h of o.children) ir(h, pj);
  };
  ir(sc, false);
}
export const informe = () => ({ ...cuenta });

// REFLEJO PLANAR para cualquier piso: lámina apenas arriba del suelo que refleja la escena de verdad, borrosa y despareja (charcos, madera encerada, barro, baldosa).
// y: altura del piso. pos/tam: centro y medidas en x,z. fuerza 0..1. charcos 0 = parejo, 1 = solo manchas de agua. borroso 0..1. color: tinte del agua o la cera.
export function sueloReflejo(sc, { y = 0, pos = [0, 0], tam = [30, 30], fuerza = 0.6, charcos = 0.7, borroso = 0.35, color = 0x9fb0c8, res = [432, 768] } = {}) {
  const R = new Reflector(new THREE.PlaneGeometry(1, 1), { textureWidth: res[0], textureHeight: res[1], multisample: 0, shader: {
    name: 'sueloReflejo', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uF: { value: fuerza }, uCh: { value: charcos }, uB: { value: borroso }, uC: { value: new THREE.Color(color) }, uT: { value: 0 }, uTam: { value: new THREE.Vector2(...tam) } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vU; varying vec3 w; varying vec2 q; void main(){ q=uv; vU=textureMatrix*vec4(position,1.); w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uF,uCh,uB,uT; uniform vec3 uC; uniform vec2 uTam; varying vec4 vU; varying vec3 w; varying vec2 q; ${RUIDO}
      void main(){ vec3 p=vec3(w.x,0.,w.z); float a=rzN(p*.55)*.65+rzN(p*1.7+7.)*.35, mo=mix(1., smoothstep(.45,.53,a), uCh), ru=rzN(p*5.);
        vec3 V=normalize(cameraPosition-w); float fr=mix(.14,.5,uCh)+mix(.86,.5,uCh)*pow(1.-clamp(V.y,0.,1.),2.6);
        vec2 u=vU.xy/vU.w + (vec2(rzN(p*3.+uT*.25),rzN(p*3.+9.-uT*.2))-.5)*.012*(1.+uB); vec3 c=vec3(0.); float bl=uB*.018*(.5+ru);
        float an=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))*6.283;
        for(int i=0;i<12;i++){ float f=float(i), r=sqrt((f+.5)/12.)*bl; c+=min(texture2D(tDiffuse,u+vec2(cos(f*2.4+an),sin(f*2.4+an)*1.9)*r).rgb,vec3(6.)); } c/=12.;
        vec2 bo=smoothstep(vec2(0.),vec2(.08),q)*smoothstep(vec2(0.),vec2(.08),1.-q);
        gl_FragColor=vec4(c*uC*1.5, uF*fr*mo*(.75+.25*ru)*bo.x*bo.y); }` } });
  R.material.transparent = true; R.material.depthWrite = false; R.material.polygonOffset = true; R.material.polygonOffsetFactor = -2; R.material.polygonOffsetUnits = -2;
  R.rotation.x = -Math.PI / 2; R.position.set(pos[0], y + 0.012, pos[1]); R.scale.set(tam[0], tam[1], 1); R.renderOrder = 1; sc.add(R); return R;
}
