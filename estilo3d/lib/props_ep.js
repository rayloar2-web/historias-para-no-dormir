// props de episodio: huellas de bota, mesita, teléfono con pantalla y mano que lo sostiene
// OJO: materiales.js usa un azar global: el ORDEN en que se crean cambia el grano de las texturas.
import { THREE, V, mesh, grupo, caja, esfera, azar } from './base.js';
import { arcilla, tela, madera, textura, fieltro } from './materiales.js';
import { brazo } from './reparto.js';
import { pata } from './props.js';

export function texturaBota() {
  return textura(256, 512, (c) => { const R = azar(3); c.clearRect(0, 0, 256, 512); c.fillStyle = '#050302';
    const planta = () => { c.beginPath(); c.moveTo(120, 12); c.bezierCurveTo(215, 14, 244, 110, 226, 190); c.bezierCurveTo(212, 245, 188, 270, 186, 322); c.lineTo(76, 322); c.bezierCurveTo(78, 265, 34, 230, 30, 160); c.bezierCurveTo(26, 70, 60, 14, 120, 12); c.fill(); };
    const taco = () => { c.beginPath(); c.moveTo(72, 362); c.lineTo(188, 362); c.bezierCurveTo(208, 430, 190, 500, 130, 500); c.bezierCurveTo(68, 500, 54, 430, 72, 362); c.fill(); };
    planta(); taco(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 13; c.strokeStyle = '#000';
    for (let y = 62; y < 320; y += 44) { c.beginPath(); for (let x = 20; x <= 240; x += 30) c[x === 20 ? 'moveTo' : 'lineTo'](x, y + ((x / 30) % 2 ? 20 : 0)); c.stroke(); }
    for (let y = 394; y < 480; y += 34) c.fillRect(20, y, 220, 11);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0a0604'; for (let i = 0; i < 90; i++) { const a = R() * 6.283, d = 0.9 + R() * 0.25; c.beginPath(); c.arc(128 + Math.cos(a) * 105 * d, 250 + Math.sin(a) * 240 * d, 1 + R() * R() * 8, 0, 7); c.fill(); } });
}
export const RUTA_HUELLAS = [[-3.35, -3.5], [-2.7, -2.2], [-1.5, -0.7], [-0.3, 0.7], [0.8, 0.9], [1.45, 0.45]];
// rastro de n pisadas sobre una ruta [[x,z],...]; devuelve array de grupos (encender con .visible)
export function huellas(sc, ruta = RUTA_HUELLAS, n = 12, { sep = 0.25, tam = [0.5, 1.0], y = 0.04 } = {}) {
  const hm = new THREE.MeshStandardMaterial({ map: texturaBota(), transparent: true, roughness: 0.3, depthWrite: false });
  const curva = new THREE.CatmullRomCurve3(ruta.map(([x, z]) => V(x, 0, z)));
  return [...Array(n)].map((_, i) => { const u = i / (n - 1), p = curva.getPointAt(u), t = curva.getTangentAt(u), s = i % 2 ? 1 : -1; const g = grupo([p.x - t.z * sep * s, y, p.z + t.x * sep * s], sc, [0, Math.atan2(t.x, t.z), 0]); mesh(new THREE.PlaneGeometry(...tam), hm, null, g, { r: [-Math.PI / 2, 0, Math.PI], s: [s, 1, 1], cast: false }); return g; });
}
// mesa baja de madera 1.9 x 1.3, tapa a y≈1.12
export function mesita(sc, pos = [0, 0, 0]) {
  const g = grupo(pos, sc), mm = madera('#7a4a24');
  mesh(caja(1.9, 0.14, 1.3, 0.06), mm, [0, 1.05, 0], g); for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) mesh(pata(1.0, mm), mm, [x, 0, z], g);
  return g;
}
// teléfono 0.62 x 1.2 con llamada entrante; pantalla hacia +z, origen en el centro. urlFoto opcional (.jpg)
export async function telefono(sc, urlFoto = null, { nombre = 'PAPÁ', estado = 'llamando…' } = {}) {
  let foto = null;
  if (urlFoto) { foto = await new THREE.TextureLoader().loadAsync(urlFoto); foto.colorSpace = THREE.SRGBColorSpace; }
  const pant = textura(512, 1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#123a58'); g.addColorStop(1, '#06121e'); c.fillStyle = g; c.fillRect(0, 0, 512, 1024); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = 'bold 132px sans-serif'; c.fillText(nombre, 256, 175); c.font = '50px sans-serif'; c.fillStyle = '#9fe0b0'; c.fillText(estado, 256, 250);
    c.save(); c.beginPath(); c.arc(256, 500, 190, 0, 7); c.clip(); const im = foto && foto.image; if (im) c.drawImage(im, im.width * 0.13, im.height * 0.2, im.width * 0.74, im.width * 0.74, 66, 310, 380, 380); c.restore(); c.strokeStyle = '#ffd060'; c.lineWidth = 10; c.beginPath(); c.arc(256, 500, 192, 0, 7); c.stroke();
    for (const [x, col] of [[140, '#e0323c'], [372, '#2fbf5a']]) { c.fillStyle = col; c.beginPath(); c.arc(x, 870, 74, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.arc(x, x < 256 ? 900 : 852, 36, x < 256 ? 3.5 : 0.4, x < 256 ? 5.9 : 2.0); c.stroke(); } });
  const g = new THREE.Group(); mesh(caja(0.62, 1.2, 0.09, 0.04), new THREE.MeshPhysicalMaterial({ color: 0x14141a, roughness: 0.3, metalness: 0.5 }), null, g); mesh(new THREE.PlaneGeometry(0.56, 1.13), new THREE.MeshBasicMaterial({ map: pant, color: new THREE.Color(1.15, 1.15, 1.15), fog: false }), [0, 0, 0.048], g, { cast: false }); sc.add(g); return g;
}
// engrosa los dedos de una mano (para que no se vean como alambres)
export const gordos = (m, k) => m.dedos.forEach(d => d[0].parent.scale.set(k, k, 1));
// brazo con mano de dedos redondos y piel con luz propia, para sostener cosas de noche
export function manoTelefono(torso, { mat, puno = null, hombro = [0.26, 0.66, 0], piel = '#edbb9c', luzPropia = 0x4a271c } = {}) {
  const pielT = arcilla(piel); pielT.emissive.set(luzPropia);
  const bt = brazo(torso, hombro, { r: 0.13, mat, piel: pielT, puno: puno || tela('#e8e0d0', { rep: 1 }), tam: 0.62, liso: true });
  // relleno de puño: sin huecos entre falanges
  mesh(esfera(1, 32, 20), pielT, [0, -0.04, 0.27], bt.mano.g, { s: [0.21, 0.11, 0.2] });
  return bt;
}

// media de silueta inconfundible (caña, talón, pie y punta); origen en el centro del puño, pie hacia +x
export function mediaPie(parent, color, detalle = '#e8e0cc') {
  const g = new THREE.Group(); parent.add(g);
  const pieza = (dibujo, mat, prof, z) => { const s = new THREE.Shape(); dibujo(s); const geo = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 24 }); geo.translate(0, 0, z - prof / 2); const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); };
  const lana = fieltro(color), claro = fieltro(detalle);
  pieza(s => { s.moveTo(-0.16, 0); s.lineTo(0.16, 0); s.lineTo(0.15, -0.5); s.quadraticCurveTo(0.16, -0.62, 0.3, -0.65); s.lineTo(0.46, -0.69); s.bezierCurveTo(0.66, -0.74, 0.64, -0.99, 0.42, -0.99); s.lineTo(0.02, -0.97); s.bezierCurveTo(-0.24, -0.96, -0.25, -0.74, -0.17, -0.62); s.lineTo(-0.16, 0); }, lana, 0.1, 0);
  pieza(s => { s.moveTo(-0.18, -0.66); s.quadraticCurveTo(0.08, -0.74, 0.04, -0.96); s.bezierCurveTo(-0.22, -0.97, -0.26, -0.78, -0.18, -0.66); }, claro, 0.12, 0);
  pieza(s => { s.moveTo(0.42, -0.69); s.bezierCurveTo(0.66, -0.74, 0.64, -0.99, 0.42, -0.99); s.quadraticCurveTo(0.34, -0.83, 0.42, -0.69); }, claro, 0.12, 0);
  pieza(s => { s.moveTo(-0.18, 0.06); s.lineTo(0.18, 0.06); s.lineTo(0.175, -0.13); s.lineTo(-0.175, -0.13); s.lineTo(-0.18, 0.06); }, claro, 0.13, 0);
  return g;
}
