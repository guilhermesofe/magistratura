const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 2048, height: 2048 } });
  await p.goto("http://localhost:8799/cidade"); await p.waitForFunction(() => window.pronto, null, { timeout: 300000 });
  // centro do prédio 0 (Constitucional), metade da altura; câmera 2 m fora de cada fachada
  const cx = -140.96, cz = -84.43, y = 0.268 + 81.3, hx = 24.5 + 2, hz = 19.5 + 2;
  const F = { px: [cx + hx, y, cz, 1, 0, 0, 0, 1, 0], nx: [cx - hx, y, cz, -1, 0, 0, 0, 1, 0], pz: [cx, y, cz + hz, 0, 0, 1, 0, 1, 0], nz: [cx, y, cz - hz, 0, 0, -1, 0, 1, 0],
    py: [cx, y, cz, 0, 1, 0, 0, 0, -1], ny: [cx + hx, y, cz, 0, -1, 0, 0, 0, 1] };
  for (const [n, v] of Object.entries(F)) { await p.evaluate((v) => window.face(...v), v); await (await p.$("canvas")).screenshot({ path: `vista_${n}.png` }); }
  await b.close();
})();
