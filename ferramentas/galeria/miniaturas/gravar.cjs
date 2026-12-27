// uso: node gravar.cjs <porta> <pasta de saída> simbolo[,simbolo…]   (chamado por gravar.sh)
const { chromium } = require("playwright"), fs = require("fs"), [, , porta, pasta, quais] = process.argv, N = 80, EXTRA = 10;
// de que segundo a que segundo da animação o clipe mostra; toca sempre em 8 s (a volta é emendada em montar.py)
const TRECHO = { materia: [1, 12], vaso: [0, 30], motor: [1, 9], alma: [0, 28], armilar: [1, 12], funil: [0, 25.4], geral: [2, 11], individual: [0, 24], abstrato: [0, 26], concreto: [0, 24], cogente: [0, 16], dispositiva: [1.5, 22], vinculado: [0, 13], discricionario: [0, 22], existencia: [0, 9.6], validade: [0, 19.2], eficacia: [0, 19.2], extunc: [0, 10.4], exnunc: [0, 10.4], modulacao: [0, 14], ampulheta: [1, 13], interpretacao: [0, 46], dama: [1, 9] };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); p.on("pageerror", (e) => console.log(e.message)); await p.goto(`http://localhost:${porta}/ferramentas/galeria/miniaturas/miniaturas.html`); await p.waitForFunction(() => document.title === "ok", { timeout: 60000 });
  for (const s of quais.split(",")) { const [a, z] = TRECHO[s], u = await p.evaluate((x) => window.grava(...x), [s, a, z - a, N, EXTRA]); fs.writeFileSync(`${pasta}/${s}.jpg`, Buffer.from(u.split(",")[1], "base64")); console.log(s); }
  await b.close();
})();
