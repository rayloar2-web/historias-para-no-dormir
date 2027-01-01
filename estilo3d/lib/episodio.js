// ayudas de episodio: cortes, cámara, parpadeo, gestos, brazos sueltos
import { THREE, V, mesh, tubo, suave2, lerp, clamp } from './base.js';

// entra con anticipación, se pasa un poco y asienta. a,b = inicio y fin; devuelve ~ -0.1..1.1
export const ant = (a, b, t) => { const x = clamp((t - a) / (b - a)), s = 1.9; return x < .5 ? (4 * x * x * ((s + 1) * 2 * x - s)) / 2 : ((2 * x - 2) ** 2 * ((s + 1) * (x * 2 - 2) + s) + 2) / 2; };
// punto local de un objeto -> coordenadas de mundo
export const mundo = (o, v = [0, 0, 0]) => { o.updateWorldMatrix(true, false); return V(...v).applyMatrix4(o.matrixWorld); };
// usa un brazo() de la escena como mano que entra en cuadro: hombro en `desde`, mano en `hasta` (mundo)
export const suelto = (b, desde, hasta, o) => { b.H.set(...desde); b.ver(true); b.poner(hasta, o); };

// en: [línea, palabra] -> t0, t1 de cada toma (tomas en orden)
export function cortes(T, tomas) {
  const W = (l, w, fin) => T.lineas[l][w][fin ? 2 : 1];
  tomas.forEach((q, i) => { q.t0 = i ? W(...q.en) - 0.06 : 0; }); tomas.forEach((q, i) => { q.t1 = i + 1 < tomas.length ? tomas[i + 1].t0 : T.total; });
  return W;
}
// cámara de A a B ({p,l,f}) con avance e 0..1; devuelve el punto mirado
export function camara(cam, [A, B], e) {
  const lp = (a, b) => a.map((v, i) => lerp(v, b[i], e));
  cam.position.set(...lp(A.p, B.p)); const l = V(...lp(A.l, B.l)); cam.fov = lerp(A.f, B.f, e); cam.lookAt(l); return l;
}
// la cámara nunca se detiene: ease suave con un resto de velocidad
export const avance = k => 0.65 * k + 0.35 * k * k * (3 - 2 * k);

// parpadeo determinista. quienes: [[personaje, periodo s, fase s, radioOjo para línea de pestañas (0 = ya tiene)]]
// nunca parpadea en un corte ni sobre una palabra clave. Devuelve parpadear(tg, saltar = índice de quién no)
export function parpadeo(T, tomas, quienes) {
  const parpados = quienes.map(([q, per, fase, r = 0]) => ({ per, fase, q, puse: false, ojos: q.ojos.map(o => { const real0 = o.abrir;
    // párpado cerrado con línea de pestañas (los Noel no tienen)
    const linea = r && mesh(tubo([V(-r * 0.8, r * 0.05, r * 0.82), V(0, -r * 0.2, r * 1.16), V(r * 0.8, r * 0.05, r * 0.82)], r * 0.07, 16, 6), new THREE.MeshStandardMaterial({ color: 0x1a0d08 }), null, o.g);
    const real = k => { real0(k); if (linea) linea.visible = k < 0.2; }, e = { k: 1, real }; o.abrir = k => { e.k = k; real(k); }; return e; }) }));
  const DUR = 0.15, limpia = w => w.replace(/[.,:¿?¡!“”]/g, '').toUpperCase();
  let vedado = null; // [desde, hasta] donde no se parpadea
  const zonas = () => vedado || (vedado = [...tomas.map(q => [q.t0 - 0.15, q.t0 + 0.15]), ...T.lineas.flat().filter(w => T.claves.includes(limpia(w[0]))).map(w => [w[1] - 0.05, w[2] + 0.05])]);
  // Pulga no tiene línea en el párpado: se le prestan las de ojos cerrados durante el parpadeo (si no, parecen ojos en blanco)
  return (t, saltar = -1) => parpados.forEach((p, n) => { if (p.puse) { p.q.felices.forEach(m => { m.visible = p.antes; }); p.puse = false; } if (n === saltar) return; const ini = t - ((t + p.fase) % p.per), u = (t - ini) / DUR; if (u >= 1 || zonas().some(([a, b]) => ini < b && ini + DUR > a)) return; const c = Math.sin(u * Math.PI); p.ojos.forEach(e => e.real(e.k * (1 - c))); if (p.q.felices && c > 0.8) { p.antes = p.q.felices[0].visible; p.puse = true; p.q.felices.forEach(m => { m.visible = true; }); } });
}
