// DIREITO TRIBUTÁRIO: Sala 10 · A Ponte da Solidariedade (docs/imagens-tributario/sala-10.jpg): de um lado quem cobra, do outro quem deve; três pilares juntos dividem o mesmo peso.
// Dois platôs e, no meio, uma nave rebaixada com degraus largos. A ponte de corten liga os lados; por cima, uma viga só, sob o céu. No fundo, o nicho escuro.
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, SOMBRA_DE_CAIXA, teto, trecho, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 8, C = 28, TETO = 8, CEU = 9.4, CLAR = { x: 2.3, z0: -1.1 }; // claraboia: meia-largura e onde começa (vai até o fundo)
const NAVE = { x: 2.8, z: -1.9, t: 0.44, h: 0.15, n: 4 }, FUNDO = -NAVE.h * NAVE.n; // beira do platô, começo, piso de cada degrau, espelho e quantos
const PONTE = { x: 2.95, z0: -10, z1: -12.9, y: 0.15, e: 0.27 }, PILARES = [-0.55, 0, 0.55];
const VIGA = { y: 5.8, z0: -13.6, z1: -15.6 };
const ALC = { z0: -14, z1: -15.6, x: 8.9 }, XR = 7.6; // o recuo de luz na parede de travertino; dali para o fundo a parede avança
const NICHO = { x0: 3.7, x1: 7.0, h: 3.9, fundo: 1.5 };
const PORTA = { z: -24.4, y: 0 };
const PEDESTAIS: Expositor[] = [...[-1, 1].map((s) => ({ x: s * 4.0, z: -6.5, w: 1.25, d: 2.1, h: 0.46 })), ...[-1, 1].map((s) => ({ x: s * 4.4, z: -20.8, w: 1.6, d: 1.2, h: 0.42 }))];

const caixa = (x: number, y0: number, y1: number, z0: number, z1: number) => `vec3(0.0, ${f((y0 + y1) / 2)}, ${f((z0 + z1) / 2)}), vec3(${f(x)}, ${f((y1 - y0) / 2)}, ${f(Math.abs(z0 - z1) / 2)})`;
const LUZ = `${LUZ_COMUM}${SOMBRA_DE_CAIXA}
const vec3 S = vec3(0.700, 0.520, 0.490);
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y), base = ax < ${f(NAVE.x)} && p.z < ${f(NAVE.z)} ? ${f(FUNDO)} : 0.0, fundo = step(p.z, ${f(-C + 0.05)}) * step(0.5, g.z);
  float naViga = step(${f(VIGA.y - 0.02)}, p.y) * step(p.z, ${f(VIGA.z0 + 0.03)}) * step(${f(VIGA.z1 - 0.03)}, p.z) * step(ax, ${f(X - 0.05)});
  float ceu = tiraDeCeu(p, n, vec2(clamp(p.x, -1.4, 1.4), ${f(TETO + 0.6)}), 4.4) * (1.0 - 0.55 * piso * borda(1.6 - abs(p.z - ${f((VIGA.z0 + VIGA.z1) / 2)}), 1.2));
  vec3 total = vec3(1.0, 0.97, 0.92) * ceu * mix(0.72, 0.34, piso) + vec3(1.0, 0.98, 1.0) * 0.31;
  total *= mix(vec3(1.0), vec3(0.98, 0.90, 0.78), forro); // o forro fica escuro e quente
  if (g.x > 0.5 && p.x < ${f(-X + 0.2)}) total *= 1.08; // o claro do travertino volta para a ardósia
  if (fundo > 0.5) { total *= vec3(0.60, 0.55, 0.49); float t = borda(${f(CLAR.x + 0.9)} - abs(p.x - 0.35 * (p.y - 7.0)), 1.6); total += vec3(0.98, 0.99, 1.0) * t * (0.20 + 1.05 * smoothstep(1.0, ${f(TETO)}, p.y)); } // a claraboia lava o meio da parede do fundo
  if (naViga > 0.5) total *= vec3(0.92, 0.86, 0.80);
  total += vec3(1.0, 0.98, 0.94) * 1.1 * smoothstep(${f(TETO - 0.03)}, ${f(TETO + 0.5)}, p.y) * step(ax, ${f(CLAR.x + 0.05)});
  vec3 q = p + S * ((${f(TETO)} - p.y) / S.y), a = p + S * (max(${f(CEU)} - p.y, 0.0) / S.y); float s = 0.05 + 0.022 * max(${f(TETO)} - p.y, 0.0);
  float sol = borda(${f(CLAR.x)} - abs(q.x), s) * borda(-3.0 - q.z, s) * borda(${f(CLAR.x + 0.55)} - a.x, s) * step(0.02, dot(g, S)) * (1.0 - tapa(p, S, ${caixa(X, VIGA.y, TETO + 0.3, VIGA.z0, VIGA.z1)}));
  if (p.y < 0.2 && p.z > ${f(-C + 0.03)}) { // no piso: uma faixa de sol em diagonal, da esquerda para a direita, como na imagem (e outra, fraca, depois da ponte)
    float u = p.z - 0.62 * p.x, w = borda(p.x + 4.4, 0.35) * borda(3.1 - p.x, 0.25); sol = (borda(0.98 - abs(u + 7.0), 0.12) + 0.7 * borda(1.5 - abs(u + 19.0), 0.15)) * w * mix(0.35, 1.0, piso) * step(p.y, ${f(PONTE.y - 0.05)});
    sol += 0.75 * piso * borda(0.62 - abs(p.z + 14.7 + (p.x - 8.0) * 0.12), 0.12) * smoothstep(4.0, 7.6, p.x); }
  total += vec3(1.0, 0.88, 0.72) * sol * clamp(dot(n, S) * 1.5, 0.0, 1.2) * (g.x > 0.5 ? 0.98 : fundo > 0.5 ? 1.15 : 1.75);
  float noRecuo = step(6.0, p.x) * borda(${f((ALC.z0 - ALC.z1) / 2)} - abs(p.z - ${f((ALC.z0 + ALC.z1) / 2)}), 0.03) * step(${f(XR + 0.02)}, p.x) * step(0.05, p.y); // o recuo da direita: sol da tarde, em diagonal
  total += vec3(1.0, 0.86, 0.62) * noRecuo * (0.12 + 1.45 * borda(2.9 - p.y + (p.x - ${f(X)}) * 1.9 + (p.z - ${f(ALC.z0)}) * -0.9, 0.12));
  if (p.z < ${f(-C - 0.02)}) total = vec3(1.0, 0.86, 0.68) * (0.12 + 0.75 * exp(-(${f(NICHO.h)} - p.y) / 1.1) + 0.25 * piso) * mix(1.0, 0.6, smoothstep(${f(-C)}, ${f(-C - NICHO.fundo)}, p.z)); // o nicho, separado e quase no escuro
  float parede = p.x > 0.0 && p.z < ${f(ALC.z1)} ? ${f(XR)} : ${f(X)}, naFita = smoothstep(${f(X - 3.4)}, ${f(X - 0.9)}, ax) * step(p.z, -0.05) * step(${f(-C)}, p.z) * (1.0 - step(p.x, 0.0) * borda(0.98 - abs(p.z - ${f(PORTA.z)}), 0.05)) * (1.0 - noRecuo);
  total += fitaAmbar(max(parede - 0.04 - ax, 0.0), max(p.y, 0.0), n, -n.x * sign(p.x)) * naFita * (p.x < 0.0 ? 1.5 : 0.75) * (1.0 - 0.3 * piso) * (1.0 - fundo);
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * exp(-max(p.y - base, 0.0) / 0.35);
  if (base < 0.0 && piso > 0.5 && p.y < 0.05) { float beira = min(${f(NAVE.x)} - ax, ${f(NAVE.z)} - p.z), k = clamp(floor(beira / ${f(NAVE.t)}), 0.0, ${f(NAVE.n - 1)}); total *= 1.0 - 0.3 * exp(-max(beira - k * ${f(NAVE.t)}, 0.0) / 0.14); } // sombra no canto de cada degrau
  vec2 b = abs(vec2(p.x, p.z - ${f((PONTE.z0 + PONTE.z1) / 2)})) - vec2(${f(PONTE.x)}, ${f((PONTE.z0 - PONTE.z1) / 2)}); // embaixo da ponte
  if (p.y < ${f(PONTE.y - 0.05)}) total *= 1.0 - 0.75 * borda(-max(b.x, b.y), 0.3) * (1.0 - step(abs(g.y), 0.5) * step(${f(PONTE.y - PONTE.e)}, p.y)); else if (max(b.x, b.y) < 0.02 && p.y < 0.3) total = total * 2.6 + 0.35; // o corten da ponte pega a claraboia
  if (piso > 0.5 && abs(p.y) < 0.1) { ${PEDESTAIS.map((e) => `total *= 1.0 - 0.6 * exp(-length(max(abs(p.xz - vec2(${f(e.x)}, ${f(e.z)})) - vec2(${f(e.w / 2)}, ${f(e.d / 2)}), 0.0)) / 0.2);`).join(" ")} }
  if (p.y > 0.2 && p.y < 0.5 && ax < 6.0 && ax > 3.2 && p.z < -0.5 && p.z > ${f(-C + 0.5)}) total *= abs(g.y) < 0.4 ? 0.75 : 0.62; // os pedestais
  return total * 3.14159;
}`;
/** Os degraus são uma rampa lisa para quem anda. */
const desce = (x: number, z: number) => { const b = Math.min(NAVE.x - Math.abs(x), NAVE.z - z); return FUNDO * Math.min(1, Math.max(0, (b + 0.12) / (NAVE.t * (NAVE.n - 1) + 0.24))) || 0; };
export const PONTE_S10: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, gira: 4.93, xisto: [1.55, 2.67], veioCorrido: true, travertino: [2.9, 2.05, 0],
  piso(x, z, m = 0.42) {
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + m || x < -X + m || x > (z < ALC.z1 + m ? XR : X) - m || PEDESTAIS.some((e) => perto(x, z, e))) return null;
    const ax = Math.abs(x), d = Math.max(z - PONTE.z0, PONTE.z1 - z); // d < 0: em cima da ponte
    if (ax < PONTE.x && d < -0.22) return PONTE.y; if (ax < NAVE.x + 0.1 && d < 0.4) return null; // da nave não se sobe na ponte, nem dela se cai
    return desce(x, z);
  },
  lugares: [
    { x: -X, z: -6, nx: 1, y: 0 }, { x: X, z: -6, nx: -1, y: 0 }, { x: -X, z: -11, nx: 1, y: 0 }, { x: X, z: -11.2, nx: -1, y: 0 }, { x: 0, z: -C, nx: 0, y: FUNDO }, { x: -X, z: -16.2, nx: 1, y: 0 }, { x: XR, z: -18.4, nx: -1, y: 0 }, { x: -X, z: -21, nx: 1, y: 0 }, { x: XR, z: -23.8, nx: -1, y: 0 },
    { x: -5.4, z: -C, nx: 0, y: 0 }, { x: -4.6, z: 0, nx: 0, y: 0 }, { x: 4.6, z: 0, nx: 0, y: 0 },
  ].map((l) => ({ ...l, nz: l.nx ? 0 : l.z ? 1 : -1, deita: 0, luz: [l.nx ? Math.sign(l.x) * 4.6 : l.x, l.nx && l.z < VIGA.z0 + 1.4 && l.z > VIGA.z1 - 1.8 ? VIGA.y : TETO, l.nx ? l.z : l.z ? l.z + 2.8 : -2.8] as V3, forca: 80, alcance: 13 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(), { x: N, z: Z, t, h, n } = NAVE;
    chaoPlano(p, "calcario", -X - 0.1, X + 1, 0, Z); chaoPlano(p, "calcario", -X - 0.1, -N, Z, -C); chaoPlano(p, "calcario", N, X + 1, Z, -C);
    for (let k = 0; k < n; k++) { // a nave: degraus nos dois lados e na frente
      const a = N - k * t, z = Z - k * t, y1 = -k * h, y0 = y1 - h, b = a - t, w = z - t, fim = k === n - 1;
      for (const s of [-1, 1]) { p.poly("blocos", [[s * a, y0, z], [s * a, y0, -C], [s * a, y1, -C], [s * a, y1, z]], [-s, 0, 0], [s * a, y1 - 1.3, z], k); if (!fim) chaoPlano(p, "blocos", s > 0 ? b : -a, s > 0 ? a : -b, z, -C, y0, [s > 0 ? b - 1 : -a, y0, z + 0.3 + k]); }
      p.poly("blocos", [[-a, y0, z], [a, y0, z], [a, y1, z], [-a, y1, z]], [0, 0, -1], [-a, y1 - 1.3, z], k + 5); if (!fim) chaoPlano(p, "blocos", -b, b, z, w, y0); else chaoPlano(p, "calcario", -a, a, z, -C, y0);
    }
    { const { x, z0, z1, y, e } = PONTE, u = 0.22; p.caixa("corten", -x, x, y - 0.03, y, z1, z0, 1); p.caixa("corten", -x + u, x - u, y - e, y - 0.03, z1 + u / 2, z0 - u / 2, 2); // a ponte: chapa larga, viga embaixo e três pilares juntos
      for (const [i, c] of PILARES.entries()) for (const z of [z0 - 0.55, z1 + 0.55]) p.caixa("corten", c - 0.17, c + 0.17, FUNDO, y - e, z - 0.17, z + 0.17, i + 3); }
    trecho(p, "xisto", -1, X, 0, -C, 0, TETO, 0.12, PORTA); const fita = (s: number, w: number, z0: number, z1: number) => p.caixa("fita", s > 0 ? w - 0.05 : -w + 0.01, s > 0 ? w - 0.01 : -w + 0.05, 0.004, 0.035, z1, z0); fita(-1, X, 0, PORTA.z + 1); fita(-1, X, PORTA.z - 1, -C);
    trecho(p, "travertino", 1, X, 0, ALC.z0, 0, TETO, 1, undefined, 2); trecho(p, "travertino", 1, XR, ALC.z1, -C, 0, TETO, 1.4, undefined, 5); p.poly("travertino", [[ALC.x, 0, ALC.z0], [ALC.x, 0, ALC.z1], [ALC.x, TETO, ALC.z1], [ALC.x, TETO, ALC.z0]], [-1, 0, 0]); fita(1, X, 0, ALC.z0); fita(1, XR, ALC.z1, -C);
    { const { x0, x1, h: H, fundo } = NICHO, z = -C, zf = z - fundo; // parede do fundo, com o nicho de corten
      p.caixa("tabuas", -X - 0.1, x0, FUNDO, CEU, z - 0.3, z); p.caixa("tabuas", x1, X + 1, 0, CEU, z - 0.3, z, 1); p.caixa("tabuas", x0, x1, H, CEU, z - 0.3, z, 2);
      p.poly("corten", [[x0, 0, zf], [x1, 0, zf], [x1, H, zf], [x0, H, zf]], [0, 0, 1]); for (const [x, s] of [[x0 + 0.012, 1], [x1 - 0.012, -1]] as const) p.poly("corten", [[x, 0, z + 0.04], [x, 0, zf], [x, H, zf], [x, H, z + 0.04]], [s, 0, 0]); teto(p, "corten", x0, x1, z + 0.04, zf, H - 0.012); chaoPlano(p, "calcario", x0, x1, z, zf);
      for (const x of [x0 - 0.05, x1]) p.caixa("corten", x, x + 0.05, 0, H + 0.05, z, z + 0.04); p.caixa("corten", x0 - 0.05, x1 + 0.05, H, H + 0.05, z, z + 0.04); for (const x of [x0 + 1, x1 - 1]) p.caixa("fita", x - 0.05, x + 0.05, H - 0.03, H - 0.012, zf + 0.6, zf + 0.7); }
    p.caixa("viga", -X, X + 0.02, VIGA.y, TETO + 0.3, VIGA.z1, VIGA.z0, 2); const K = CLAR.x;
    teto(p, "viga", -X - 0.1, X + 1, 0, CLAR.z0, TETO); teto(p, "viga", -X - 0.1, -K, CLAR.z0, -C, TETO); teto(p, "viga", K, X + 1, CLAR.z0, -C, TETO);
    for (const s of [-1, 1]) p.poly("quadro", [[s * K, TETO, CLAR.z0], [s * K, TETO, -C], [s * K, CEU, -C], [s * K, CEU, CLAR.z0]], [-s, 0, 0]); p.poly("quadro", [[-K, TETO, CLAR.z0], [K, TETO, CLAR.z0], [K, CEU, CLAR.z0], [-K, CEU, CLAR.z0]], [0, 0, -1]); teto(p, "ceu", -K, K, CLAR.z0, -C, CEU);
    paredeDaEntrada(p, "tabuas", -X - 0.1, X + 1, TETO, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
  },
};
