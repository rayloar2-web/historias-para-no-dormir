// node render.cjs foto <escena> <u1,u2,...> [dirSalida]   |   node render.cjs video [procesos]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const raiz = __dirname, FPS = 24;
const HTML = `<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/lib/motor.js"></script>`;
const srv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end(HTML); } r.setHeader('content-type', q.url.endsWith('.jpg') ? 'image/jpeg' : q.url.endsWith('.json') ? 'application/json' : 'text/javascript'); fs.createReadStream(path.join(raiz, q.url)).on('error', () => { r.statusCode = 404; r.end(); }).pipe(r); });
const tiempos = () => { try { return JSON.parse(fs.readFileSync(path.join(raiz, 'build/tiempos.json'))); } catch { return { dur: [5, 5, 5], marcas: [{}, {}, {}] }; } };
async function abrir(puerto) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.setDefaultTimeout(0); if (process.env.SIN_REALCE) await p.addInitScript(() => { window.SIN_REALCE = true; }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() !== 'log') console.log(m.text().slice(0, 300)); });
  await p.goto(`http://localhost:${puerto}/`); await p.waitForFunction('window.listo', null, { timeout: 20000 }); return { b, p };
}
const guardar = (fn, url) => fs.writeFileSync(fn, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
srv.listen(0, async () => {
  const puerto = srv.address().port, [modo, a, b, c] = process.argv.slice(2), { dur: D, marcas: M } = tiempos();
  if (modo === 'ep') await require('./render_ep.cjs')({ N: a, args: process.argv.slice(4), abrir, guardar, puerto, raiz, fs, FPS });
  else if (modo === 'foto') {
    const out = c || path.join(raiz, 'build/fotos'); fs.mkdirSync(out, { recursive: true });
    const { b: br, p } = await abrir(puerto); let t0 = Date.now();
    await p.evaluate(([n, d, m]) => window.preparar(n, d, m), [+a, D[a - 1], M[a - 1]]); console.log('armado s', (Date.now() - t0) / 1000);
    for (const u of b.split(',')) { t0 = Date.now(); guardar(`${out}/e${a}_${u}.jpg`, await p.evaluate(([t, i]) => window.cuadro(t, i), [u * D[a - 1], Math.round(u * 100)])); console.log(`e${a}_${u}.jpg`, (Date.now() - t0) / 1000, 's'); }
    await br.close();
  } else {
    const n = +a || 3, dir = path.join(raiz, 'build/cuadros'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const lista = []; let g = 0; D.forEach((d, e) => { for (let i = 0; i < Math.round(d * FPS); i++) lista.push({ e: e + 1, t: i / FPS, d, g: g++ }); });
    const t0 = Date.now(); let hechos = 0;
    // tramos entrelazados por bloque: reparte parejo el costo de cada escena
    await Promise.all([...Array(n)].map(async (_, k) => {
      const { b: br, p } = await abrir(puerto);
      for (let e = 1; e <= D.length; e++) {
        const mios = lista.filter(f => f.e === e && f.g % n === k); await p.evaluate(([n, d, m]) => window.preparar(n, d, m), [e, D[e - 1], M[e - 1]]);
        for (const f of mios) { guardar(`${dir}/${String(f.g).padStart(5, '0')}.jpg`, await p.evaluate(([t, i]) => window.cuadro(t, i), [f.t, f.g])); if (++hechos % 48 === 0) console.log(hechos, '/', lista.length, ((Date.now() - t0) / 1000 / hechos).toFixed(2), 's/cuadro'); }
      }
      await br.close();
    }));
    const s = (Date.now() - t0) / 1000; console.log(`listo ${lista.length} cuadros en ${s.toFixed(0)} s = ${(s / lista.length).toFixed(2)} s/cuadro`);
  }
  srv.close();
});
