const src = require('fs').readFileSync(__dirname + '/render.cjs', 'utf8').split('srv.listen(0')[0];
eval(src.replace('const raiz = __dirname', 'const raiz = ' + JSON.stringify(__dirname)) + `
srv.listen(0, async () => { const { b, p } = await abrir(srv.address().port);
  const L = [[0,0,0],[0,0.7,0],[0,Math.PI,0],[1,0,0],[1,0.7,0],[2,0,0],[2,0.7,0],[0,0,1,'neutra'],[0,0.4,1,'curiosa'],[0,0,1,'asustada'],[0,0,1,'aliviada'],[1,0,1],[1,0,1,null,'sin'],[1,0,1,null,'falsa'],[2,0,1],[2,0.6,1],[1,0.12,1,null,'foto']];
  const out = await p.evaluate(l => window.reparto(l), L); fs.mkdirSync(__dirname + '/build/reparto', { recursive: true });
  out.forEach((u, i) => guardar(__dirname + '/build/reparto/' + String(i).padStart(2, '0') + '.jpg', u)); await b.close(); srv.close(); });`);
