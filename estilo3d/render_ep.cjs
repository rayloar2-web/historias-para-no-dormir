// node render.cjs ep <N> [--uno] [--tomas a4,a7] [--procesos 3]   (cargado desde render.cjs)
module.exports = async ({ N, args, abrir, guardar, puerto, raiz, fs, FPS }) => {
  const B = `${raiz}/build/${N}`, uno = args.includes('--uno'), val = f => args.includes(f) ? args[args.indexOf(f) + 1] : null;
  const sel = val('--tomas') && val('--tomas').split(','), n = +(val('--procesos') || 3);
  const dir = `${B}/${uno ? 'uno' : 'cuadros'}`; fs.mkdirSync(dir, { recursive: true }); if (!sel && !val('--cuadros')) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
  const total = JSON.parse(fs.readFileSync(`${B}/tiempos.json`)).total, t0 = Date.now(); let hechos = 0, lista;
  await Promise.all([...Array(n)].map(async (_, k) => {
    const { b, p } = await abrir(puerto); const tomas = await p.evaluate(n => window.prepararEp(n), N);
    if (!lista) { lista = []; if (uno) tomas.forEach((q, i) => lista.push({ i, t: q.t0 + (q.t1 - q.t0) * q.foto, g: i, id: q.id }));
      else for (let g = 0; g < Math.ceil(total * FPS - 1e-6); g++) { const t = g / FPS; let i = tomas.findIndex(q => t < q.t1); if (i < 0) i = tomas.length - 1; lista.push({ i, t, g, id: tomas[i].id }); }
      if (sel) lista = lista.filter(f => sel.includes(f.id));
      if (val('--cuadros')) { const c = val('--cuadros').split(',').map(Number); lista = lista.filter(f => c.includes(f.g)); } }
    for (const f of lista.filter((_, j) => j % n === k)) {
      const [url, meta] = await p.evaluate(([i, t, g]) => window.cuadroEp(i, t, g), [f.i, f.t, f.g]);
      const nom = `${dir}/${String(f.g).padStart(5, '0')}`; guardar(nom + '.jpg', url); fs.writeFileSync(nom + '.json', JSON.stringify({ ...meta, t: f.t }));
      if (++hechos % 96 === 0) console.log(hechos, '/', lista.length, ((Date.now() - t0) / 1000 / hechos).toFixed(2), 's/cuadro');
    }
    await b.close();
  }));
  console.log(`listo ${hechos} cuadros en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
};
