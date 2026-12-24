// render a HDR + composición propia: oclusión ambiental, profundidad de campo, bloom, ACES, viñeta, grano, aberración
import { THREE } from './base.js';
const VS = `varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export function crearPost(r, W, H) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); sc.add(quad);
  const rt = (w, h, depth, ms) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: ms || 0 }); if (depth) t.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType); return t; };
  const escena = rt(W, H, true, 4), bl = [2, 4, 8, 16, 32].map(k => [rt(W / k | 0, H / k | 0), rt(W / k | 0, H / k | 0)]), ao = rt(W / 2, H / 2), comp = rt(W, H);
  const sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'precision highp float; varying vec2 uv_;\n' + fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
  const mLimpio = sm(`uniform sampler2D t; uniform vec2 px; bool mal(vec3 c){ return !(c.r>=0.&&c.r<60.&&c.g>=0.&&c.g<60.&&c.b>=0.&&c.b<60.); }
    void main(){ vec3 c=texture2D(t,uv_).rgb; if(mal(c)){ c=vec3(0); float n=0.; for(int k=0;k<8;k++){ float a=float(k)*.785; vec3 v=texture2D(t,uv_+vec2(cos(a),sin(a))*px*3.).rgb; if(!mal(v)){ c+=v; n+=1.; } } c/=max(n,1.); } gl_FragColor=vec4(c,1.); }`, { t: null, px: new THREE.Vector2(1 / W, 1 / H) });
  const limpio = rt(W, H);
  const paso = (m, out) => { quad.material = m; r.setRenderTarget(out); r.render(sc, cam); };
  const LIN = `uniform float near,far; float lz(float d){ return near*far/(far-d*(far-near)); }`;
  const mAO = sm(`uniform sampler2D tD; uniform vec2 res, fp; uniform float radio; ${LIN}
    vec3 P(vec2 u){ float z=lz(texture2D(tD,u).x); return vec3((u*2.-1.)/fp*z, -z); }
    void main(){ vec3 p=P(uv_); vec2 px=1./res;
      vec3 a=P(uv_+vec2(px.x,0))-p, b=p-P(uv_-vec2(px.x,0)), c=P(uv_+vec2(0,px.y))-p, d=p-P(uv_-vec2(0,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b, abs(c.z)<abs(d.z)?c:d));
      float ang=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))*6.283, o=0.;
      for(int i=0;i<12;i++){ float f=(float(i)+.5)/12.; float t=ang+float(i)*2.4; vec2 du=vec2(cos(t),sin(t))*sqrt(f)*radio*fp*.5/(-p.z);
        vec3 v=P(uv_+du)-p; float l=length(v); o+=max(0.,dot(n,v/(l+1e-4))-.08)*smoothstep(radio*1.8,radio*.3,l); }
      gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.); }`, { tD: null, res: new THREE.Vector2(W / 2, H / 2), fp: new THREE.Vector2(), radio: 0.45, near: 0.1, far: 100 });
  // oclusión aplicada + profundidad de campo
  const mComp = sm(`uniform sampler2D tC,tD,tAO; uniform vec2 res; uniform float foco,apert,fAO; ${LIN}
    float ao(vec2 u){ vec2 p=2./res; return (texture2D(tAO,u+p*vec2(.5,.5)).x+texture2D(tAO,u+p*vec2(-.5,.5)).x+texture2D(tAO,u+p*vec2(.5,-.5)).x+texture2D(tAO,u-p*.5).x+texture2D(tAO,u).x*2.)/6.; }
    float coc(float z){ return min(abs(1./foco-1./z)*apert,1.)*13.; }
    void main(){ float z=lz(texture2D(tD,uv_).x); float c=coc(z); vec3 col=texture2D(tC,uv_).rgb; float w=1.;
      if(c>.8){ for(int i=1;i<22;i++){ float t=float(i)*2.39996, rd=sqrt(float(i)/22.)*c; vec2 u=uv_+vec2(cos(t),sin(t))*rd/res; float zs=lz(texture2D(tD,u).x);
          float cs=coc(zs); if(zs>z) cs=min(cs,c); float k=smoothstep(rd-1.,rd+.5,cs); col+=mix(col/w,texture2D(tC,u).rgb,k); w+=1.; } col/=w; }
      gl_FragColor=vec4(col*mix(1.,ao(uv_),fAO),1.); }`, { tC: null, tD: null, tAO: ao.texture, res: new THREE.Vector2(W, H), foco: 8, apert: 3, fAO: 0.9, near: 0.1, far: 100 });
  const mDown = sm(`uniform sampler2D t; uniform vec2 px; uniform float umbral; void main(){ vec3 c=vec3(0); for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2){ c+=texture2D(t,uv_+px*vec2(x,y)).rgb; } c*=.25;
    float l=max(c.r,max(c.g,c.b)); c*=max(l-umbral,0.)/(l+1e-4); gl_FragColor=vec4(min(c,vec3(12.)),1.);}`, { t: null, px: new THREE.Vector2(), umbral: 0 });
  const mBlur = sm(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,uv_).rgb*.227; c+=(texture2D(t,uv_+d*1.385).rgb+texture2D(t,uv_-d*1.385).rgb)*.316; c+=(texture2D(t,uv_+d*3.23).rgb+texture2D(t,uv_-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.);}`, { t: null, d: new THREE.Vector2() });
  const mFin = sm(`uniform sampler2D tC,b0,b1,b2,b3,b4; uniform float expo,bloom,semilla,negro,sat; uniform vec3 sombra;
    vec3 aces(vec3 x){ x*=.6; mat3 i=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
      vec3 v=i*(x/.6); vec3 a=v*(v+.0245786)-.000090537, b=v*(.983729*v+.4329510)+.238081; return clamp(o*(a/b),0.,1.); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 q=uv_-.5; float r2=dot(q,q); vec2 d=q*r2*.008;
      vec3 c=vec3(texture2D(tC,uv_-d).r, texture2D(tC,uv_).g, texture2D(tC,uv_+d).b);
      c+=(texture2D(b0,uv_).rgb*.5+texture2D(b1,uv_).rgb*.6+texture2D(b2,uv_).rgb*.7+texture2D(b3,uv_).rgb*.8+texture2D(b4,uv_).rgb*.9)*bloom;
      c=aces(c*expo); c=pow(c,vec3(.82/2.2));
      float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,sat); c+=sombra*pow(1.-l,3.);
      c*=1.-smoothstep(.12,.68,q.x*q.x*1.5+q.y*q.y*.95)*.7;
      c+=(h(floor(gl_FragCoord.xy/1.5)+semilla)-.5)*.045*(1.-l*.6); gl_FragColor=vec4(c,1.); }`, { tC: comp.texture, b0: null, b1: null, b2: null, b3: null, b4: null, expo: 1, bloom: 0.12, semilla: 0, negro: 0, sat: 1.05, sombra: new THREE.Vector3(0.006, 0.009, 0.02) });
  return function (scene, camera, o) {
    r.setRenderTarget(escena); r.render(scene, camera);
    const u = mAO.uniforms; u.tD.value = escena.depthTexture; u.near.value = camera.near; u.far.value = camera.far; u.radio.value = o.radioAO || 0.45;
    u.fp.value.set(camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]); paso(mAO, ao);
    mLimpio.uniforms.t.value = escena.texture; paso(mLimpio, limpio);
    const k = mComp.uniforms; k.tC.value = limpio.texture; k.tD.value = escena.depthTexture; k.near.value = camera.near; k.far.value = camera.far; k.foco.value = o.foco; k.apert.value = o.apert ?? 3; paso(mComp, comp);
    let src = comp, sw = W, sh = H;
    bl.forEach(([a, b], i) => { mDown.uniforms.t.value = src.texture; mDown.uniforms.px.value.set(1 / sw, 1 / sh); mDown.uniforms.umbral.value = i ? 0 : 0.75; paso(mDown, a);
      mBlur.uniforms.t.value = a.texture; mBlur.uniforms.d.value.set(1 / a.width, 0); paso(mBlur, b); mBlur.uniforms.t.value = b.texture; mBlur.uniforms.d.value.set(0, 1 / a.height); paso(mBlur, a);
      mFin.uniforms['b' + i].value = a.texture; src = a; sw = a.width; sh = a.height; });
    const f = mFin.uniforms; f.expo.value = (o.expo ?? 1) * 1.15; f.bloom.value = o.bloom ?? 0.12; f.semilla.value = o.cuadro % 97; paso(mFin, null);
  };
}
