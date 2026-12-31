// DIREITO CIVIL: Sala 1 · O Pátio da Nascente, versão 2 (docs/imagens-civil/sala-1-v2.jpg e o script -v2 do usuário em ferramentas/galeria/civil/salas/).
// A personalidade nasce e pede luz: o pátio agora é a própria sala. A trilha de arenito serpenteia entre ilhas de água, musgo e árvores; à esquerda as paredes das obras e a varanda, à direita a parede alta sob as lâminas de cedro.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, n3 as f, perto, type LugarNovo, type SalaNova } from "./salaModelo";
import { bancoDeCedro, corrimao, folhaDeCobre, guardaDeVidro, lamina, LUZ_CIVIL, paredeComVao, pedestais, PORTA_CIVIL, pousa, redomaDoCeu, reflexoDaSala, tetoDeCedro } from "./salaCivilComum";
import { Jardineiro, sorteio } from "./jardimCivil";
import { bordaDaIlha, contorno, naAgua, pisoRecortado, ponteDeLajes, veuDagua } from "./ilhasCivil";

const X = 9, XD = 10, C = 34, H = 12.4, ALTO = 2.3; // parede da esquerda, da direita, comprimento, forro, fundura das claraboias
const MZ = { y: 5.4, b: 4.85, x: -5.4 }; // varanda: piso, face de baixo, beira
const PIL: [number, number][] = [[6.4, 7.4], [13.2, 14.4], [17.4, 19.6], [25, 26], [31.5, 32.4]], SAL = 0.34; // pilares de terracota (metros da entrada) e quanto saem da parede
const VAO_ESC = { a: 14.4, b: 17.4 }, ESC = { x0: -13.5, x1: -9.3, meio: -11.4, a: 13.2, b: 22.2, s0: 16.2, s1: 20.7, n: 15 }; // o vão da escada, atrás da parede
const CLAR = [6.5, 17.5, 28.5], CX = 3.2, CZ = 3;
const FORRO = 5.5; // até onde vai o forro de cedro; daí para a direita, lâminas e céu
const AGUA = -0.13, FUNDURA = -0.5;
/** As ilhas (x, s, raio da curva): canteiro da entrada, a da nascente e as duas da direita. */
const CANTEIRO = contorno([[-6.3, 0.7, 0.05], [-2.3, 0.7, 0.05], [-2.3, 7.4, 0.05], [-6.3, 7.4, 0.05]]);
const NASCENTE = contorno([[-6.2, 13.2, 0.15], [-2.3, 13.2, 0.2], [-2.3, 15.8, 2.6], [-0.5, 18.4, 2.6], [-0.5, 25.6, 0.9], [-6.2, 25.6, 0.15]]);
const DIREITA = contorno([[2.4, 0.7, 0.05], [2.8, 10.9, 0.9], [2.0, 12.6, 1.6], [3.5, 14.9, 2.2], [3.5, 16.4, 0.9], [7.5, 16.4, 0.15], [7.5, 0.7, 0.05]]);
const FUNDOS = contorno([[3.4, 20.8, 1.2], [2.0, 23.6, 2.4], [2.0, 27.8, 1.6], [7.5, 27.8, 0.15], [7.5, 20.8, 0.15]]);
const ILHAS = [CANTEIRO, NASCENTE, DIREITA, FUNDOS];
const PONTES = [{ xa: 2.66, xb: 7.55, s0: 8.1, s1: 10.1, lado: 1 }, { xa: -6.25, xb: -0.45, s0: 22.3, s1: 24.1, lado: -1 }];
const PORTA = { x: -7.2, y: 0 };
const PEDESTAIS = [{ x: -4.1, z: -10.2, w: 1.9, d: 1.9, h: 0.72 }, { x: 5.3, z: -18.6, w: 1.8, d: 1.6, h: 0.72 }]; export const BANCOS = [{ x: 1.75, z: -5.6, w: 0.95, d: 3 }, { x: 0.15, z: -28, w: 0.95, d: 2.6 }];
const PAINEIS = [{ s: 3.5, w: 3.6 }, { s: 10.3, w: 3.4 }, { s: 22.3, w: 3.3 }, { s: 28.7, w: 3.3 }], PH = [0.75, 3.55], FUNDO = [-1.25, 4.75], PARD = [7.5, 17, 26.5], PHD = [0.9, 5.1]; // os panos de pedra lisa onde vão as obras

const LUZ = `${LUZ_CIVIL}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y), s = -p.z;
  float clar = 0.0; ${CLAR.map((c) => `clar += mancha(p, n, vec4(${f(-CX)}, ${f(CX)}, ${f(-c - CZ)}, ${f(-c + CZ)}), ${f(H + 0.4)});`).join(" ")}
  if (p.y > ${f(H - 0.02)} && p.x > ${f(FORRO - 0.3)}) return DIA * (0.75 + 0.55 * clamp(g.y, 0.0, 1.0) - 0.2 * clamp(-g.y, 0.0, 1.0)) * 3.14159; // as lâminas do lado de fora
  if (p.y > ${f(H - 0.02)}) { float t = (p.y - ${f(H)}) / ${f(ALTO)}; return (DIA * (0.62 + 1.15 * t * t) + vec3(1.0, 0.86, 0.68) * 0.25) * mix(1.0, 0.62, forro * step(p.y, ${f(H + 0.01)})) * 3.14159; } // os poços das claraboias
  float jan = 1.5 * tiraDeCeu(p, n, vec2(${f((FORRO + XD) / 2)}, ${f(H + 0.6)}), 4.6); // o céu entre as lâminas, à direita
  float sob = borda(${f(MZ.x)} - p.x, 0.75) * (1.0 - smoothstep(${f(MZ.b - 0.1)}, ${f(MZ.b + 0.06)}, p.y)) * step(${f(-X - 0.4)}, p.x); // embaixo da varanda
  vec3 total = DIA * (0.30 + 0.72 * clar * (1.0 - 0.72 * sob) + jan * (1.0 - 0.75 * sob)) + vec3(1.0, 0.84, 0.66) * 0.12;
  if (p.x < ${f(-X - 0.29)}) { float ceu = clamp(n.y * 0.6 + 0.45, 0.0, 1.0); total = DIA * (0.42 + 0.62 * ceu * smoothstep(-2.0, 11.0, p.y)) + vec3(1.0, 0.87, 0.70) * 0.10; if (g.z > 0.5 && s > 15.0 && s < 20.9) total *= 0.70; } // o vão da escada, aberto ao céu
  total *= mix(vec3(1.0), vec3(0.86, 0.80, 0.72), forro);
  float forroVar = forro * step(p.y, ${f(MZ.b + 0.02)}); total += vec3(1.0, 0.93, 0.82) * 0.24 * forroVar; // o piso claro devolve luz para baixo da varanda
  if (g.x < -0.5 && p.x > ${f(XD - 0.12)}) { float a = 1e3; ${PARD.map((q) => `a = min(a, abs(s - ${f(q)}));`).join(" ")} // a parede da direita: riscos de sol das lâminas, luz nas obras e fio âmbar no pé
    float desce = ${f(H)} - p.y, risca = smoothstep(-0.25, 0.45, sin((s - desce * 0.55) * 6.684)); total += vec3(1.0, 0.93, 0.80) * 0.30 * risca * exp(-desce / 5.5); if (p.x > ${f(XD - 0.02)}) { ${PARD.map((q) => `total *= sombraDoPano(vec2(s - ${f(q)}, p.y - ${f((PHD[0] + PHD[1]) / 2)}), vec2(2.2, ${f((PHD[1] - PHD[0]) / 2)}));`).join(" ")} }
    total += vec3(1.0, 0.90, 0.74) * 0.40 * foco(p, a, 7.6, p.y) + AMBAR * 1.05 * fitaNoPe(0.12, max(p.y, 0.0)); }
  float naParede = step(0.5, g.x) * step(p.x, ${f(-X + SAL + 0.08)}) * step(${f(-X - 0.05)}, p.x);
  if (naParede > 0.5) { float a = 1e3, y = p.y > ${f(MZ.b)} ? p.y - ${f(MZ.y)} : p.y, alto = p.y > ${f(MZ.b)} ? 5.6 : ${f(MZ.b)};
    ${PAINEIS.map((q) => `a = min(a, abs(s - ${f(q.s)}));`).join(" ")} if (p.x < ${f(-X + 0.02)} && p.x > ${f(-X - 0.02)}) { ${PAINEIS.map((q) => `total *= sombraDoPano(vec2(s - ${f(q.s)}, y - ${f((PH[0] + PH[1]) / 2)}), vec2(${f(q.w / 2)}, ${f((PH[1] - PH[0]) / 2)}));`).join(" ")} } total += vec3(1.0, 0.90, 0.74) * 0.62 * foco(p, a, alto, y) * (1.0 - step(p.x, ${f(-X - 0.02)}));
    total += AMBAR * 1.15 * fitaNoPe(0.12, max(y, 0.0)) * step(0.0, y) * step(p.x, ${f(-X + 0.12)}); }
  if (piso > 0.5 && (p.y < 0.05 || abs(p.y - ${f(MZ.y)}) < 0.05)) { float fora = step(${f(VAO_ESC.a)}, s) * step(s, ${f(VAO_ESC.b)}); total += AMBAR * 0.95 * fitaNoPe(p.x + ${f(X - 0.06)}, 0.0) * (1.0 - fora) * step(${f(-X)}, p.x);
    total *= 1.0 - 0.30 * exp(-abs(p.x + ${f(X - SAL)}) / 0.2) * step(${f(-X)}, p.x); }
  if (g.z > 0.5 && p.z < ${f(-C + 0.12)}) { if (p.z < ${f(-C + 0.02)}) { ${FUNDO.map((x) => `total *= sombraDoPano(vec2(p.x - ${f(x)}, p.y - ${f((PH[0] + PH[1] + 0.5) / 2)}), vec2(1.75, ${f((PH[1] + 0.5 - PH[0]) / 2)}));`).join(" ")} } float a = min(abs(p.x - ${f(FUNDO[0])}), abs(p.x - ${f(FUNDO[1])})); total += vec3(1.0, 0.90, 0.74) * 0.70 * foco(p, a, 7.2, p.y) * step(${f(MZ.x)}, p.x) * step(p.y, 7.2); total += AMBAR * 1.0 * fitaNoPe(length(vec2(0.12, max(${f(MZ.x)} - p.x, 0.0) * 1.6)), max(p.y, 0.0)); }
  if (piso > 0.5 && p.y < 0.05) total += AMBAR * 0.8 * fitaNoPe(length(vec2(p.z + ${f(C - 0.06)}, max(${f(MZ.x)} - p.x, 0.0) * 1.6)), 0.0);
  if (piso > 0.5) { total += AMBAR * 0.85 * fitaNoPe(${f(XD - 0.06)} - p.x, 0.0) * step(p.y, 0.05); ${pousa([...PEDESTAIS, ...BANCOS], 0.34, 0.55)} }
  if (p.y < -0.02) total *= 0.62; // a paredinha dentro da água
  total *= 1.0 - 0.16 * (1.0 - piso) * (1.0 - forro) * exp(-max(p.y, 0.0) / 0.3) * (1.0 - naParede);
  return total * 3.14159;
}`;
const degrauDe = (s: number) => (MZ.y / 2) * Math.min(1, Math.max(0, (s - ESC.s0) / (ESC.s1 - ESC.s0)));
function piso(x: number, z: number, m = 0.42, y = 0): number | null {
  const s = -z, h: number[] = [], noVao = Math.abs(x - PORTA.x) < PORTA_CIVIL.L / 2 - 0.34 && s > C - m - 0.1 && s < C + 0.55, naEsc = s > VAO_ESC.a + m && x > -X - 0.35 && x < -X + m + 0.1, g = 0.3;
  const pilar = x < -X + SAL + m && PIL.some(([a, b]) => s > a - m && s < b + m);
  if ((s > m && s < C - m && x > -X + m && x < XD - m && !pilar && ![...PEDESTAIS, ...BANCOS].some((e) => perto(x, z, e)) && (!ILHAS.some((c) => naAgua(c, x, s)) || PONTES.some((q) => x > q.xa - 0.4 && x < q.xb + 0.4 && s > q.s0 + 0.3 && s < q.s1 - 0.3))) || noVao) h.push(0);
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
  ...PARD.map((q): LugarNovo => ({ x: XD - 0.05, z: -q, nx: -1, nz: 0, y: 0, deita: 0, luz: [6.4, 10, -q], forca: 110, alcance: 14 })),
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
  const ini = Math.max(s0, PIL[2][1] + 0.12), yi = 0.95 + (meia * (ini - s0)) / (s1 - s0); // na parede da direita, só começa onde há parede: antes disso é o vão da entrada
  corrimao(p, [x1 - 0.09, yi, -ini], [x1 - 0.09, meia + 0.95, -s1], x1); corrimao(p, [meio + 0.09, 0.95, -s0 - 0.05], [meio + 0.09, meia + 0.95, -s1 + 0.05], meio); corrimao(p, [x0 + 0.09, meia + 0.95, -s1], [x0 + 0.09, MZ.y + 0.95, -s0], x0);
  guardaDeVidro(p, [meio, meia + 0.02, -s1], [meio, MZ.y + 0.02, -s0]); guardaDeVidro(p, [meio, MZ.y, -s0], [x1, MZ.y, -s0]); guardaDeVidro(p, [-X - 0.15, MZ.y, -s0], [-X - 0.15, MZ.y, -VAO_ESC.b]);
}
/** A parede da direita: pilares de terracota até o céu, panos lisos para as obras e, no alto, as lâminas de cedro. */
function paredeDireita(p: Pedreiro) {
  const T = H + 0.9; p.caixa("marfim", XD, XD + 0.3, 0, T, -C, 0, 4); for (const [i, a] of [1.3, 11.7, 21.3, 31.4].entries()) p.caixa("terracota", XD - 0.3, XD, 0, T, -a - 1, -a, i + 6);
  for (const s of PARD) p.caixa("marfimLiso", XD - 0.05, XD, PHD[0], PHD[1], -s - 2.2, -s + 2.2, s); for (const [a, b] of [[0.05, 1.3], [2.3, 11.7], [12.7, 21.3], [22.3, 31.4], [32.4, C - 0.05]]) p.caixa("ambar", XD - 0.075, XD - 0.02, 0.004, 0.035, -b, -a);
  p.caixa("cedroD", FORRO, FORRO + 0.14, H - 0.02, T, -C, 0); for (const z of [0.3, -C - 0.3]) p.caixa("marfim", FORRO, XD + 0.3, H, T, Math.min(z, z > 0 ? 0 : -C), Math.max(z, z > 0 ? 0 : -C)); // a beira do forro
  for (let k = 0; k < 36; k++) p.caixa("cedro", FORRO + 0.1, XD, H + 0.08, H + 0.5, -0.5 - k * 0.94 - 0.06, -0.5 - k * 0.94 + 0.06, k);
}
/** As ilhas: água rasa, musgo, samambaias, pedras, árvores e a nascente. */
function ilhas(g: THREE.Group, p: Pedreiro, mats: Record<string, unknown>) {
  pisoRecortado(p, "piso", -X, XD, 0, C, ILHAS); for (const c of ILHAS) bordaDaIlha(p, c, () => 0, FUNDURA); for (const q of PONTES) ponteDeLajes(p, q.xa, q.xb, q.s0, q.s1);
  for (const [x, a, b] of [[-2.36, 7.4, 13.2], [3.44, 16.4, 20.8], [-0.56, 25.6, 31], [2.0, 27.8, 31]]) p.caixa("cobreLiso", x, x + 0.085, 0, 0.012, -b, -a); // o filete segue de uma ilha à outra
  const jardins: THREE.Object3D[] = [], y = AGUA, ilha = (semente: number, c: typeof CANTEIRO, x0: number, x1: number, planta: (j: Jardineiro) => void) => { const j = new Jardineiro(sorteio(semente), [x0, x1, -C + 0.1, -0.05]), h = new THREE.Group(); j.ilha = c; j.piso = () => 0; planta(j); j.montar(h, mats); jardins.push(h); g.add(h); };
  ilha(3, CANTEIRO, -7.6, -1.9, (j) => { j.monte([-4.3, y, -4], 4, 6.5, 0.5); j.monte([-5.3, y, -2.2], 1.6, 2, 0.75);
    for (const [x, s, r] of [[-4.3, 1.5, 1.2], [-5.6, 3.2, 1.3], [-3.2, 1.5, 0.95], [-5.4, 4.9, 1.15], [-3.1, 3.2, 0.7], [-4.9, 3.9, 1.1], [-5.7, 5.7, 1.0], [-3.6, 2.4, 0.9], [-4.6, 5.6, 0.7], [-2.8, 5.2, 0.55]]) j.samambaia([x, 0.12, -s], r * 1.45); for (const [x, s, w, h, d, v] of [[-3.9, 4.9, 0.85, 0.52, 0.62, 0.45], [-4.7, 6.2, 0.4, 0.24, 0.34, 0.4], [-2.9, 4.0, 0.26, 0.15, 0.22, 0.2]]) j.rocha([x, 0.08, -s], w, h, d, v);
    j.muda("bananeira", [-5.6, y, -1.5], 1.0); j.muda("costela", [-4.5, y, -2.9], 0.95); j.muda("costela", [-5.5, y, -7.0], 0.8); j.muda("folhagem-clara", [-3.3, y, -3.9], 1); j.muda("folhagem-clara", [-3.2, y, -6.2], 0.9); j.muda("flor-lilas", [-3.0, y, -2.5], 1, ["lilas", "branca"]); j.muda("flor-lilas", [-3.6, y, -6.0], 0.9, ["lilas", "branca"]); j.muda("capim-alto", [-2.7, y, -4.6], 0.8); j.muda("capim-alto", [-2.9, y, -7.1], 0.8); });
  ilha(11, NASCENTE, -5.3, 1.6, (j) => { j.monte([-4.4, y, -18.6], 2.1, 4.2, 0.42); j.monte([-2.9, y, -20.4], 1.7, 1.8, 0.34);
    j.bordo([-3.6, 0.1, -18.8], 7.4, 3, 1364); j.bordo([-2.6, 0.08, -21.2], 5.6, 3, 924);
    for (const [x, s, r] of [[-4.9, 15.9, 0.95], [-2.4, 19.2, 0.8], [-4.6, 20.4, 1.0], [-1.9, 21.2, 0.7], [-4.9, 21.6, 0.9], [-3.4, 16.6, 0.6], [-3.0, 22.0, 0.75], [-2.7, 18.2, 0.65], [-5.0, 18.6, 0.8]]) j.samambaia([x, 0.12, -s], r * 1.45);
    j.cuba([-3.5, y - 0.05, -15.2], 0.85, 0.62); j.rocha([-4.3, y + 0.05, -15.3], 0.5, 0.42, 0.45, 0.55); j.rocha([-3.9, y + 0.02, -15.9], 0.6, 0.5, 0.45, 0.6);
    for (const [x, s, w, h, d, v] of [[-1.7, 19.0, 0.5, 0.32, 0.4, 0.4], [-1.3, 20.2, 0.42, 0.26, 0.34, 0.35], [-2.5, 17.6, 0.34, 0.2, 0.28, 0.3], [-1.6, 17.9, 0.22, 0.13, 0.2, 0.2], [-1.3, 21.5, 0.34, 0.22, 0.3, 0.3], [-3.2, 24.9, 0.4, 0.24, 0.3, 0.4], [-5.2, 13.9, 0.34, 0.2, 0.28, 0.35]]) j.rocha([x, y + 0.04, -s], w, h, d, v);
    j.muda("palmeirinha", [-4.4, y, -17.1], 1); j.muda("samambaia-larga", [-4.0, y, -19.6], 1.1); j.muda("flor-lilas", [-2.2, y, -18.6], 0.85, ["branca", "amarela"]); j.muda("capim-alto", [-1.8, y, -20.6], 0.9); j.muda("capim-alto", [-2.4, y, -22.4], 0.8); j.muda("folhagem-azul", [-3.6, y, -21.9], 1); j.muda("lavanda", [-2.9, y, -17.3], 1); });
  ilha(7, DIREITA, 1.4, 9.7, (j) => { j.monte([6.7, y, -3.6], 1.9, 3.4, 0.5); j.monte([5.9, y, -13.2], 2.4, 2.9, 0.42);
    j.bordo([5.5, 0.12, -13.3], 8.8, 3, 1672);
    for (const [x, s, r] of [[6.9, 1.6, 1.25], [7.0, 4.2, 1.25], [7.0, 6.3, 1.0], [5.7, 1.5, 0.95], [6.8, 11.3, 0.95], [6.9, 13.4, 1.05], [6.6, 15.3, 1.0], [4.5, 14.2, 0.7], [6.6, 12.4, 0.9], [6.2, 14.4, 0.9], [5.0, 15.0, 0.65], [6.6, 3.6, 1.0], [6.7, 0.9, 1.0], [6.9, 7.3, 0.75], [4.7, 13.0, 0.5]]) j.samambaia([x, 0.13, -s], r * 1.45);
    for (const [x, s, w, h, d, v] of [[5.5, 3.6, 0.85, 0.52, 0.66, 0.5], [5.2, 5.6, 0.48, 0.3, 0.4, 0.3], [5.4, 6.8, 0.36, 0.22, 0.3, 0.25], [4.6, 2.2, 0.36, 0.2, 0.3, 0.2], [4.3, 11.6, 0.62, 0.38, 0.48, 0.35], [3.7, 12.7, 0.36, 0.24, 0.3, 0.3], [4.4, 13.1, 0.55, 0.42, 0.42, 0.6], [4.2, 15.5, 0.36, 0.22, 0.3, 0.3]]) j.rocha([x, y + 0.05, -s], w, h, d, v);
    j.muda("costela", [6.2, y, -2.6], 1); j.muda("palmeirinha", [6.3, y, -5.2], 1); j.muda("flor-lilas", [5.4, y, -4.6], 1, ["rosa", "coral"]); j.muda("folhagem-azul", [5.9, y, -6.1], 1); j.muda("folhagem-clara", [5.2, y, -2.3], 0.9); j.muda("bananeira", [6.8, y, -11.9], 0.95); j.muda("flor-lilas", [4.9, y, -12.0], 0.9, ["rosa", "branca"]); j.muda("roseira-rosa", [5.4, y, -15.3], 0.9); j.muda("capim-alto", [4.2, y, -14.4], 0.8); });
  ilha(19, FUNDOS, 1.2, 9.7, (j) => { j.monte([5.4, y, -24.4], 2.3, 3.0, 0.4); j.bordo([4.6, 0.12, -24], 6.2, 3, 1056); j.bordo([6.5, 0.1, -25.8], 3.6, 4, 572);
    for (const [x, s, r] of [[3.9, 22.6, 0.75], [6.8, 23.4, 1.0], [3.6, 25.6, 0.8], [5.2, 26.6, 0.9], [6.9, 26.9, 0.9], [6.6, 21.9, 0.8], [4.4, 25.4, 0.7]]) j.samambaia([x, 0.12, -s], r * 1.45); for (const [x, s, w, h, d, v] of [[3.4, 23.6, 0.5, 0.32, 0.4, 0.4], [4.3, 21.9, 0.42, 0.26, 0.34, 0.3], [2.9, 24.7, 0.36, 0.22, 0.3, 0.3], [3.2, 26.8, 0.44, 0.28, 0.36, 0.4], [5.1, 21.6, 0.32, 0.2, 0.28, 0.3]]) j.rocha([x, y + 0.04, -s], w, h, d, v);
    j.muda("costela", [6.4, y, -22.4], 0.85); j.muda("flor-lilas", [4.4, y, -22.9], 0.9, ["amarela", "coral"]); j.muda("lavanda", [3.8, y, -24.4], 1); j.muda("folhagem-clara", [4.9, y, -25.6], 1); });
  const olho = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), mats.agua as THREE.Material); olho.rotation.x = -Math.PI / 2; olho.position.set(-3.5, y + 0.45, -15.2); olho.name = "agua"; g.add(olho); veuDagua(g, mats, [-3.5, y + 0.47, -14.5], 0.4, 0.47, 0, 0.2);
  reflexoDaSala(g, mats, y, jardins, { x0: -X, x1: XD, C, H, claros: [[FORRO, XD, 0, C], ...CLAR.map((c): [number, number, number, number] => [-CX, CX, c - CZ, c + CZ])] });
  for (const [x0, x1, a, b] of [[-6.3, -0.3, 13, 25.8], [1.9, 7.6, 0.6, 16.6], [1.9, 7.6, 20.7, 27.9]]) lamina(g, mats, x0, x1, -a, -b, y); redomaDoCeu(g, mats, 0, -C / 2);
}
export const CIVIL1: SalaNova = {
  L: 2 * XD, C, saida: { x: PORTA.x, y: 0, z: -C - 0.1, rumo: 0 }, ate: [ESC.x0, XD], luz: LUZ, piso, lugares,
  construir(g, mats, op) {
    const p = new Pedreiro(); 
    paredeEsquerda(p); escada(p); paredeDireita(p); ilhas(g, p, mats);
    paredeComVao(p, "marfim", -X - 0.3, XD + 0.3, 0, H, 0, 0.3, op.primeira ? undefined : { x: 0, y: 0 }); paredeComVao(p, "marfim", -X - 0.3, XD + 0.3, 0, H, -C - 0.3, -C, op.ultima ? undefined : PORTA);
    for (const x of FUNDO) p.caixa("marfimLiso", x - 1.75, x + 1.75, PH[0], PH[1] + 0.5, -C, -C + 0.05, x); p.caixa("ambar", MZ.x, XD - 0.02, 0.004, 0.035, -C + 0.02, -C + 0.075);
    if (op.ultima) { const d = folhaDeCobre("cobre-fechado", mats); d.position.set(PORTA.x, 0, -C + 0.035); g.add(d); }
    chaoPlano(p, "piso", PORTA.x - PORTA_CIVIL.L / 2, PORTA.x + PORTA_CIVIL.L / 2, -C, -C - 0.3, -0.002); // a soleira, sem fresta
    p.caixa("cobre", PORTA.x - 1.2, PORTA.x + 1.2, PORTA_CIVIL.H, PORTA_CIVIL.H + 0.1, -C, -C + 0.05); for (const s of [-1, 1]) p.caixa("cobre", PORTA.x + s * 1.125 - 0.075, PORTA.x + s * 1.125 + 0.075, 0, PORTA_CIVIL.H, -C, -C + 0.05);
    p.caixa("forroLiso", -X, MZ.x, MZ.b, MZ.b + 0.03, -C, 0); p.caixa("marfim", MZ.x - 0.02, MZ.x, MZ.b, MZ.y + 0.02, -C, 0, 2); chaoPlano(p, "piso", -X, MZ.x, 0, -C, MZ.y);
    for (const s of [3.5, 7, 10.3, 14, 18.5, 22.3, 28.7]) p.caixa("claroC", -6.95, -6.8, MZ.b - 0.008, MZ.b, -s - 0.075, -s + 0.075);
    guardaDeVidro(p, [MZ.x - 0.05, MZ.y, -0.02], [MZ.x - 0.05, MZ.y, -C + 0.02]);
    tetoDeCedro(p, -X, FORRO, 0, -C, H, CLAR.map((c, k) => ({ x0: -CX, x1: CX, z0: -c + CZ, z1: -c - CZ, brises: k === 1 ? 0 : 9 })), ALTO);
    pedestais(p, PEDESTAIS); for (const b of BANCOS) bancoDeCedro(p, b.x, b.z, b.w, b.d); p.montar(g, mats);
  },
};
