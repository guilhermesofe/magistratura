// abre a galeria num Chromium sem tela, servindo as bibliotecas do CDN localmente; mede cada etapa e tira uma foto
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const C = __dirname + '/cdn', V = __dirname + '/visor';
const pagina = process.argv[2] || 'galerias.html';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.route('https://cdn.jsdelivr.net/npm/**', (r) => {
    const u = r.request().url().replace('https://cdn.jsdelivr.net/npm/', '');
    const [pk, ...rest] = u.split('/'); const f = path.join(C, pk.replace('@', '-'), 'package', ...rest);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404 });
    r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' });
  });
  await p.route('https://fonts.**', (r) => r.fulfill({ body: '', contentType: 'text/css' }));
  await p.route('http://galeria.local/**', (r) => { const f = path.join(V, new URL(r.request().url()).pathname); r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.html') ? 'text/html' : 'text/plain' }); });
  const t0 = Date.now(); const marca = (s) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', s);
  p.on('console', (m) => { if (m.type() === 'error') console.log('ERRO', m.text().slice(0, 200)); });
  p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
  await p.goto('http://galeria.local/' + pagina);
  let ultima = '';
  for (let i = 0; i < 600; i++) {
    const st = await p.evaluate(() => { const c = document.getElementById('carga'); return c.hidden ? 'PRONTO' : (document.getElementById('etapa')?.textContent || '') + ' ' + (document.getElementById('pct')?.textContent || c.textContent); });
    const etapa = st.replace(/\d+%/, '').trim(); if (etapa !== ultima) { marca(st); ultima = etapa; }
    if (st === 'PRONTO' || /Não foi possível/.test(st)) break;
    await p.waitForTimeout(250);
  }
  if (process.argv[3]) { await p.evaluate(process.argv[3]); } await p.waitForTimeout(3000); await p.screenshot({ path: __dirname + '/thumbs/veloc.png' }); marca('foto');
  await b.close();
})();
