// DIREITO CIVIL: Sala 1 · O Pátio da Nascente (docs/imagens-civil/sala-1.jpg e o script do usuário em ferramentas/galeria/civil/salas/).
// A personalidade nasce e pede luz: nave clara de dois níveis; à esquerda as paredes das obras e a varanda, à direita o vidro inteiro para o jardim com a nascente.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, n3 as f, perto, type LugarNovo, type SalaNova } from "./salaModelo";
import { bancoDeCedro, folhaDeCobre, guardaDeVidro, lamina, LUZ_CIVIL, paredeComVao, pedestais, PORTA_CIVIL, pousa, redomaDoCeu, reflexoNaAgua, tetoDeCedro } from "./salaCivilComum";
import { Jardineiro, sorteio } from "./jardimCivil";

const X = 9, C = 34, H = 11.2, ALTO = 2.3; // meia-largura, comprimento, forro, fundura das claraboias
const MZ = { y: 5.4, b: 4.85, x: -5.4 }; // varanda: piso, face de baixo, beira
const PIL: [number, number][] = [[6.4, 7.4], [13.2, 14.4], [17.4, 19.6], [25, 26], [31.5, 32.4]], SAL = 0.34; // pilares de terracota (metros da entrada) e quanto saem da parede
const VAO_ESC = { a: 14.4, b: 17.4 }, ESC = { x0: -13.5, x1: -9.3, meio: -11.4, a: 13.2, b: 22.2, s0: 16.2, s1: 20.7, n: 15 }; // o vão da escada, atrás da parede
const CLAR = [6.5, 17.5, 28.5], CX = 3.2, CZ = 3;
const CANAL = { x0: 7.65, x1: 8.86 }, VX = 8.95; // canaleta de água e o plano do vidro
const PAT = { x: 19.5, h: 7.2 }, LAGO = { x0: 10.1, z0: -0.9, z1: -25.6 };
const PORTA = { x: -7.2, y: 0 };
const PEDESTAIS = [{ x: -2.7, z: -8.4, w: 1.9, d: 1.9, h: 0.66 }, { x: 4.7, z: -14.6, w: 1.8, d: 1.8, h: 0.66 }, { x: 4.7, z: -25.8, w: 1.8, d: 1.8, h: 0.66 }], BANCO = { x: -2.6, z: -17.6, w: 1.0, d: 3.6 };
const PAINEIS = [{ s: 3.5, w: 3.6 }, { s: 10.3, w: 3.4 }, { s: 22.3, w: 3.3 }, { s: 28.7, w: 3.3 }], PH = [0.75, 3.55], FUNDO = [-1.25, 4.75]; // os panos de pedra lisa onde vão as obras

const LUZ = `${LUZ_CIVIL}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y), s = -p.z;
  if (p.x > ${f(VX + 0.06)}) return noJardim(n) * 3.14159;
  float clar = 0.0; ${CLAR.map((c) => `clar += mancha(p, n, vec4(${f(-CX)}, ${f(CX)}, ${f(-c - CZ)}, ${f(-c + CZ)}), ${f(H + 0.4)});`).join(" ")}
  if (p.y > ${f(H - 0.02)}) { float t = (p.y - ${f(H)}) / ${f(ALTO)}; return (DIA * (0.62 + 1.15 * t * t) + vec3(1.0, 0.86, 0.68) * 0.25) * mix(1.0, 0.62, forro * step(p.y, ${f(H + 0.01)})) * 3.14159; } // os poços das claraboias
  float dv = ${f(X)} - p.x, jan = clamp(n.x * 0.62 + 0.38, 0.0, 1.0) * 2.1 / (1.7 + 0.42 * dv) * smoothstep(-2.0, 3.0, s + 1.0);
  float sob = borda(${f(MZ.x)} - p.x, 0.75) * (1.0 - smoothstep(${f(MZ.b - 0.1)}, ${f(MZ.b + 0.06)}, p.y)) * step(${f(-X - 0.4)}, p.x); // embaixo da varanda
  vec3 total = DIA * (0.30 + 0.72 * clar * (1.0 - 0.72 * sob) + 0.46 * jan) + vec3(1.0, 0.84, 0.66) * 0.12;
  if (p.x < ${f(-X - 0.29)}) { float ceu = clamp(n.y * 0.6 + 0.45, 0.0, 1.0); total = DIA * (0.42 + 0.62 * ceu * smoothstep(-2.0, 11.0, p.y)) + vec3(1.0, 0.87, 0.70) * 0.10; if (g.z > 0.5 && s > 15.0 && s < 20.9) total *= 0.70; } // o vão da escada, aberto ao céu
  total *= mix(vec3(1.0), vec3(0.86, 0.80, 0.72), forro);
  float forroVar = forro * step(p.y, ${f(MZ.b + 0.02)}); total += vec3(1.0, 0.93, 0.82) * 0.24 * forroVar; // o piso claro devolve luz para baixo da varanda
  float naParede = step(0.5, g.x) * step(p.x, ${f(-X + SAL + 0.08)}) * step(${f(-X - 0.05)}, p.x);
  if (naParede > 0.5) { float a = 1e3, y = p.y > ${f(MZ.b)} ? p.y - ${f(MZ.y)} : p.y, alto = p.y > ${f(MZ.b)} ? 5.6 : ${f(MZ.b)};
    ${PAINEIS.map((q) => `a = min(a, abs(s - ${f(q.s)}));`).join(" ")} if (p.x < ${f(-X + 0.02)} && p.x > ${f(-X - 0.02)}) { ${PAINEIS.map((q) => `total *= sombraDoPano(vec2(s - ${f(q.s)}, y - ${f((PH[0] + PH[1]) / 2)}), vec2(${f(q.w / 2)}, ${f((PH[1] - PH[0]) / 2)}));`).join(" ")} } total += vec3(1.0, 0.90, 0.74) * 0.62 * foco(p, a, alto, y) * (1.0 - step(p.x, ${f(-X - 0.02)}));
    total += AMBAR * 1.15 * fitaNoPe(0.12, max(y, 0.0)) * step(0.0, y) * step(p.x, ${f(-X + 0.12)}); }
  if (piso > 0.5 && (p.y < 0.05 || abs(p.y - ${f(MZ.y)}) < 0.05)) { float fora = step(${f(VAO_ESC.a)}, s) * step(s, ${f(VAO_ESC.b)}); total += AMBAR * 0.95 * fitaNoPe(p.x + ${f(X - 0.06)}, 0.0) * (1.0 - fora) * step(${f(-X)}, p.x);
    total *= 1.0 - 0.30 * exp(-abs(p.x + ${f(X - SAL)}) / 0.2) * step(${f(-X)}, p.x); }
  if (g.z > 0.5 && p.z < ${f(-C + 0.12)}) { if (p.z < ${f(-C + 0.02)}) { ${FUNDO.map((x) => `total *= sombraDoPano(vec2(p.x - ${f(x)}, p.y - ${f((PH[0] + PH[1] + 0.5) / 2)}), vec2(1.75, ${f((PH[1] + 0.5 - PH[0]) / 2)}));`).join(" ")} } float a = min(abs(p.x - ${f(FUNDO[0])}), abs(p.x - ${f(FUNDO[1])})); total += vec3(1.0, 0.90, 0.74) * 0.70 * foco(p, a, 7.2, p.y) * step(${f(MZ.x)}, p.x) * step(p.y, 7.2); if (p.x > ${f(MZ.x)}) total += AMBAR * 1.0 * fitaNoPe(0.12, max(p.y, 0.0)); }
  if (piso > 0.5 && p.y < 0.05 && p.x > ${f(MZ.x)}) total += AMBAR * 0.8 * fitaNoPe(p.z + ${f(C - 0.06)}, 0.0);
  if (piso > 0.5) { ${pousa([...PEDESTAIS, BANCO], 0.34, 0.55)} }
  total *= 1.0 - 0.16 * (1.0 - piso) * (1.0 - forro) * exp(-max(p.y, 0.0) / 0.3) * (1.0 - naParede);
  return total * 3.14159;
}`;
const degrauDe = (s: number) => (MZ.y / 2) * Math.min(1, Math.max(0, (s - ESC.s0) / (ESC.s1 - ESC.s0)));
function piso(x: number, z: number, m = 0.42, y = 0): number | null {
  const s = -z, h: number[] = [], noVao = Math.abs(x - PORTA.x) < PORTA_CIVIL.L / 2 - 0.34 && s > C - m - 0.1 && s < C + 0.55, naEsc = s > VAO_ESC.a + m && x > -X - 0.35 && x < -X + m + 0.1, g = 0.3;
  const pilar = x < -X + SAL + m && PIL.some(([a, b]) => s > a - m && s < b + m);
  if ((s > m && s < C - m && x > -X + m && x < CANAL.x0 - 0.14 && !pilar && ![...PEDESTAIS, BANCO].some((e) => perto(x, z, e))) || noVao) h.push(0);
  const xa = ESC.meio + g, xb = ESC.x1 - g; // embaixo: do vão para o pé da escada e o 1º lance
  if ((naEsc && s < ESC.s0 - 0.15) || (x > xa && x <= -X - 0.3 && s > ESC.a + m && s < ESC.s0)) h.push(0);
  if (x > xa && x < xb && s >= ESC.s0 && s < ESC.b - m) h.push(degrauDe(s));
  if (x > ESC.x0 + g && x < xb && s > ESC.s1 && s < ESC.b - m) h.push(MZ.y / 2);
  if (x > ESC.x0 + g && x < ESC.meio - g && s >= ESC.s0 && s <= ESC.s1) h.push(MZ.y - degrauDe(s));
  if ((x > ESC.x0 + g && x <= -X - 0.3 && s > ESC.a + m && s < ESC.s0 - (x < ESC.meio - g ? 0 : g)) || (naEsc && s < ESC.s0 - g)) h.push(MZ.y); // o patamar de cima
  if (s > m && s < C - m && x > -X + m && x < MZ.x - g && !pilar) h.push(MZ.y);
  let r: number | null = null; for (const k of h) if (r === null || Math.abs(k - y) < Math.abs(r - y)) r = k; return r;
}
const lugares: LugarNovo[] = [
  ...PAINEIS.map((q): LugarNovo => ({ x: -X + 0.05, z: -q.s, nx: 1, nz: 0, y: 0, deita: 0, luz: [-6.6, 4.7, -q.s], forca: 16, alcance: 8 })),
  ...FUNDO.map((x): LugarNovo => ({ x, z: -C + 0.05, nx: 0, nz: 1, y: 0, deita: 0, luz: [x, 9.5, -C + 4], forca: 120, alcance: 14 })),
  ...PAINEIS.map((q): LugarNovo => ({ x: -X + 0.05, z: -q.s, nx: 1, nz: 0, y: MZ.y, deita: 0, luz: [-6.2, 10.6, -q.s], forca: 22, alcance: 9 })),
  ...[-4.6, 4.6].map((x): LugarNovo => ({ x, z: 0, nx: 0, nz: -1, y: 0, deita: 0, luz: [x, 9.5, -4], forca: 120, alcance: 14 })),
];
function paredeEsquerda(p: Pedreiro) {
  const cortes = [0, PIL[1][0], PIL[2][1], C]; // os dois pilares fecham o vão da escada
  for (const [y0, y1] of [[0, MZ.b], [MZ.y, H]]) for (const k of [0, 2]) p.caixa("marfim", -X - 0.3, -X, y0, y1, -cortes[k + 1], -cortes[k], k);
  p.caixa("marfim", -X - 0.3, -X, MZ.b, MZ.y, -C, 0); p.caixa("marfim", -X - 0.3, -X, H - 0.25, H + 0.02, -VAO_ESC.b, -VAO_ESC.a);
  for (const [i, [a, b]] of PIL.entries()) for (const [y0, y1] of [[0, MZ.b], [MZ.y, H]]) p.caixa("terracota", i === 1 || i === 2 ? -X - 0.32 : -X, -X + SAL, y0, y1, -b, -a, i);
  for (const { s, w } of PAINEIS) for (const y of [0, MZ.y]) p.caixa("marfimLiso", -X, -X + 0.05, y + PH[0], y + PH[1], -s - w / 2, -s + w / 2, s);
  const livres = [[0.05, 6.4], [7.4, 13.2], [19.6, 25], [26, 31.5], [32.4, C]]; for (const [a, b] of livres) for (const y of [0, MZ.y]) p.caixa("ambar", -X + 0.02, -X + 0.075, y + 0.004, y + 0.035, -b, -a);
}
function escada(p: Pedreiro) {
  const { x0, x1, meio, a, b, s0, s1, n } = ESC, T = H + 1.6, meia = MZ.y / 2, d = (s1 - s0) / n, e = meia / n;
  p.poly("marfim", [[x0, 0, -a], [x0, 0, -b], [x0, T, -b], [x0, T, -a]], [1, 0, 0]); p.poly("marfim", [[x0, 0, -b], [x1, 0, -b], [x1, T, -b], [x0, T, -b]], [0, 0, 1]); p.poly("marfim", [[x0, 0, -a], [x1, 0, -a], [x1, T, -a], [x0, T, -a]], [0, 0, -1]);
  p.poly("marfim", [[x1, 0, -PIL[2][1]], [x1, 0, -b], [x1, T, -b], [x1, T, -PIL[2][1]]], [-1, 0, 0]); p.poly("marfim", [[x1, H - 0.25, -a], [x1, H - 0.25, -VAO_ESC.b], [x1, T, -VAO_ESC.b], [x1, T, -a]], [-1, 0, 0]);
  chaoPlano(p, "piso", x0, -X, -a, -b);
  for (let k = 0; k < n; k++) { const s = s0 + k * d; p.caixa("piso", meio, x1, 0, e * (k + 1), -s1 - 0.01, -s, k); const t = s1 - k * d, y = meia + e * (k + 1); p.caixa("piso", x0, meio, y - 0.36, y, -t, -t + d, k + 20); }
  p.caixa("piso", x0, x1, meia - 0.3, meia, -b, -s1); p.caixa("piso", x0, -X, MZ.b, MZ.y, -s0, -a); p.caixa("piso", ESC.meio, -X, MZ.b, MZ.y, -s0, -s0 + 0.02);
  { const q = (s: number, h: number): V3 => [meio, h, -s]; for (const d of [-1, 1]) p.poly("marfim", [q(s0, 0), q(s1, 0), q(s1, meia + 0.05), q(s0, MZ.y + 0.05)], [d, 0, 0]); } // o muro entre os dois lances
  p.barra("cobre", [x1 - 0.09, 0.95, -s0], [x1 - 0.09, meia + 0.95, -s1], 0.05, 0.05); p.barra("cobre", [meio + 0.09, 0.95, -s0], [meio + 0.09, meia + 0.95, -s1], 0.05, 0.05); p.barra("cobre", [x0 + 0.09, meia + 0.95, -s1], [x0 + 0.09, MZ.y + 0.95, -s0], 0.05, 0.05);
  guardaDeVidro(p, [meio, meia + 0.02, -s1], [meio, MZ.y + 0.02, -s0]); guardaDeVidro(p, [meio, MZ.y, -s0], [x1, MZ.y, -s0]); guardaDeVidro(p, [-X - 0.15, MZ.y, -s0], [-X - 0.15, MZ.y, -VAO_ESC.b]);
}
function vidraca(p: Pedreiro) {
  const n = 10; for (let k = 0; k <= n; k++) { const z = -(C * k) / n, e = k % 2 ? 0.05 : 0.075; p.caixa("bronzeC", VX - 0.14, VX + 0.1, -0.1, H, Math.max(-C, z - e), Math.min(0, z + e), k); }
  for (const y of [-0.02, 4.15, 7.9, H - 0.14]) p.caixa("bronzeC", VX - 0.1, VX + 0.07, y, y + 0.13, -C, 0);
  p.poly("vidro", [[VX, 0, 0], [VX, 0, -C], [VX, H, -C], [VX, H, 0]], [-1, 0, 0]);
  p.caixa("cobre", CANAL.x0 - 0.05, CANAL.x0, -0.3, 0.012, -C, 0); p.poly("bloco", [[CANAL.x0, -0.3, 0], [CANAL.x0, -0.3, -C], [CANAL.x0, 0, -C], [CANAL.x0, 0, 0]], [1, 0, 0]);
  p.poly("bloco", [[CANAL.x1, -0.3, 0], [CANAL.x1, -0.3, -C], [CANAL.x1, 0.0, -C], [CANAL.x1, 0.0, 0]], [-1, 0, 0]);
}
function patio(g: THREE.Group, p: Pedreiro, mats: Record<string, unknown>) {
  const x0 = VX + 0.05, x1 = PAT.x, h = PAT.h; chaoPlano(p, "piso", x0, LAGO.x0, 0, -C); chaoPlano(p, "piso", LAGO.x0, x1, 0, LAGO.z0); chaoPlano(p, "piso", LAGO.x0, x1, -30.4, -C); p.poly("bloco", [[LAGO.x0, 0, 0], [LAGO.x0, 0, -C], [LAGO.x0, -0.4, -C], [LAGO.x0, -0.4, 0]], [1, 0, 0]);
  p.caixa("marfim", x1, x1 + 0.4, -0.3, h, -C - 0.4, 0.4); p.caixa("marfim", x0 - 0.1, x1, -0.3, h + 1.6, -C - 0.4, -C, 3); p.caixa("marfim", x0 - 0.1, x1, -0.3, h, 0, 0.4, 5);
  p.caixa("marfim", x0 - 0.1, x0 + 1.5, H - 0.05, H + 0.5, -C - 0.4, 0.4); // o beiral
  for (const [k, s] of [26.3, 27.7, 29.1].entries()) for (let j = 0; j < 5; j++) p.caixa("piso", LAGO.x0 + 0.25 + j * 1.55 + (k % 2) * 0.4, LAGO.x0 + 1.55 + j * 1.55 + (k % 2) * 0.4, -0.12, 0.02, -s - 1.05, -s, j + k * 5); // as lajes de passo
  p.caixa("bronzeC", 12.2, 15.6, 0, 3.6, -C, -C + 0.1); for (const x of [12.3, 13.95]) p.poly("noite", [[x, 0.1, -C + 0.11], [x + 1.55, 0.1, -C + 0.11], [x + 1.55, 3.5, -C + 0.11], [x, 3.5, -C + 0.11]], [0, 0, 1]); // a porta de vidro do outro lado
  const j = new Jardineiro(sorteio(11), [x0 + 0.2, x1 - 0.05, -C + 0.1, -0.1]), y = -0.1;
  j.monte([15.4, y, -14.2], 3.0, 5.0, 0.42); j.monte([17.6, y, -7.4], 2.4, 5.4, 0.55); j.monte([17.2, y, -21], 2.6, 4.6, 0.5);
  j.pinheiro([14.6, 0.24, -14.8], 4.7, 0.5); j.arvore([17.4, 0.3, -9.2], 9.4, 3, 430, [0.92, 0.86, 0.80], 1.6); j.arvore([17.6, 0.25, -22.4], 6.6, 3, 340, [0.95, 0.84, 0.72], 1.4);
  for (const [a, b, r] of [[16.4, -11.6, 1.15], [18.3, -12.4, 1.3], [17.0, -5.2, 1.2], [18.4, -7.0, 1.2], [16.2, -17.4, 1.05], [13.6, -17.0, 0.9], [18.0, -18.6, 1.25], [16.6, -24.2, 1.1], [18.6, -24.6, 1.2], [15.6, -7.6, 0.9], [18.5, -3.2, 1.1]] as const) j.samambaia([a, 0.3, b], r * 1.2);
  for (const [a, b, w, k, d, v] of [[13.1, -13.2, 0.85, 0.5, 0.62, 0.55], [12.7, -15.4, 0.55, 0.34, 0.5, 0.5], [15.4, -9.4, 0.95, 0.56, 0.75, 0.6], [14.5, -8.4, 0.5, 0.3, 0.42, 0.35], [13.6, -11.4, 0.42, 0.24, 0.36, 0.3], [14.6, -18.4, 0.8, 0.46, 0.6, 0.6], [15.2, -20.2, 0.5, 0.3, 0.46, 0.5], [15.6, -4.0, 0.7, 0.42, 0.55, 0.5], [14.8, -24.0, 0.6, 0.34, 0.5, 0.5]] as const) j.rocha([a, y + 0.08, b], w, k, d, v);
  j.montar(g, mats); const fora = new Jardineiro(sorteio(5), [-X, x1 + 0.45, -C - 0.45, 0.5], true); for (const [a, b, h2] of [[23.5, -4, 11.5], [24.5, -15, 12.5], [23, -26, 12], [17, -39, 12.5], [25, -34, 13], [11.5, -40, 11]] as const) fora.arvore([a, -0.5, b], h2, 2, 300, [1.05, 1.02, 1.15], 0.6); fora.montar(g, mats); // a copa das árvores de trás do muro
  reflexoNaAgua(g, mats, -0.1, { x0: LAGO.x0, x1, z0: 0, z1: -C, h }); lamina(g, mats, LAGO.x0, x1, LAGO.z0, -30.4, -0.1); lamina(g, mats, CANAL.x0, CANAL.x1, 0, -C, -0.075); redomaDoCeu(g, mats, 0, -C / 2);
}
export const CIVIL1: SalaNova = {
  L: 2 * X, C, saida: { x: PORTA.x, y: 0, z: -C - 0.1, rumo: 0 }, ate: [ESC.x0, X], luz: LUZ, piso, lugares,
  construir(g, mats, op) {
    const p = new Pedreiro(); chaoPlano(p, "piso", -X, CANAL.x0 - 0.05, 0, -C);
    for (const [x, a, b] of [[-1.55, 0, 9.4], [-1.55, 21, 25.5], [2.65, 8.2, 13.6], [2.65, 22, 26.4]]) p.caixa("cobreLiso", x - 0.055, x + 0.055, 0, 0.005, -b, -a);
    paredeEsquerda(p); escada(p); vidraca(p); patio(g, p, mats);
    paredeComVao(p, "marfim", -X - 0.3, X, 0, H, 0, 0.3, op.primeira ? undefined : { x: 0, y: 0 }); paredeComVao(p, "marfim", -X - 0.3, X, 0, H, -C - 0.3, -C, op.ultima ? undefined : PORTA);
    for (const x of FUNDO) p.caixa("marfimLiso", x - 1.75, x + 1.75, PH[0], PH[1] + 0.5, -C, -C + 0.05, x); p.caixa("ambar", MZ.x, CANAL.x0 - 0.1, 0.004, 0.035, -C + 0.02, -C + 0.075);
    if (op.ultima) { const d = folhaDeCobre("cobre-fechado", mats); d.position.set(PORTA.x, 0, -C + 0.035); g.add(d); }
    p.caixa("cobre", PORTA.x - 1.2, PORTA.x + 1.2, PORTA_CIVIL.H, PORTA_CIVIL.H + 0.1, -C, -C + 0.05); for (const s of [-1, 1]) p.caixa("cobre", PORTA.x + s * 1.125 - 0.075, PORTA.x + s * 1.125 + 0.075, 0, PORTA_CIVIL.H, -C, -C + 0.05);
    p.caixa("forroLiso", -X, MZ.x, MZ.b, MZ.b + 0.03, -C, 0); p.caixa("marfim", MZ.x - 0.02, MZ.x, MZ.b, MZ.y + 0.02, -C, 0, 2); chaoPlano(p, "piso", -X, MZ.x, 0, -C, MZ.y);
    for (const s of [3.5, 7, 10.3, 14, 18.5, 22.3, 28.7]) p.caixa("claroC", -6.95, -6.8, MZ.b - 0.008, MZ.b, -s - 0.075, -s + 0.075);
    guardaDeVidro(p, [MZ.x - 0.05, MZ.y, -0.02], [MZ.x - 0.05, MZ.y, -C + 0.02]);
    tetoDeCedro(p, -X, X, 0, -C, H, CLAR.map((c, k) => ({ x0: -CX, x1: CX, z0: -c + CZ, z1: -c - CZ, brises: k === 1 ? 0 : 11 })), ALTO);
    pedestais(p, PEDESTAIS); bancoDeCedro(p, BANCO.x, BANCO.z, BANCO.w, BANCO.d); p.montar(g, mats);
  },
};
