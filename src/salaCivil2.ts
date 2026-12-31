// DIREITO CIVIL: Sala 2 · Os Degraus da Capacidade, versão 2 (docs/imagens-civil/sala-2-v2.jpg e o script -v2 do usuário em ferramentas/galeria/civil/salas/).
// Três patamares, como na lei: incapacidade absoluta, relativa e capacidade plena. A trilha sobe entre jardins em cascata: a água de um patamar cai no de baixo. Quem não sobe os degraus sobe pela rampa: ninguém fica embaixo.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, n3 as f, perto, type LugarNovo, type SalaNova } from "./salaModelo";
import { bancoDeCedro, corrimao, folhaDeCobre, guardaDeVidro, lamina, LUZ_CIVIL, paredeComVao, pedestais, PORTA_CIVIL, pousa, reflexoDaSala, tetoDeCedro } from "./salaCivilComum";
import { Jardineiro, sorteio } from "./jardimCivil";
import { bordaDaIlha, contorno, naAgua, pisoRecortado, ponteDeLajes, veuDagua, type P2 as Ponto } from "./ilhasCivil";

const X = 8.9, XF = 10, C = 34, H = 12.5, ALTO = 1.5; // face dos maciços, fundo dos nichos, comprimento, forro
const P2 = 0.6, P3 = 1.2, D1 = 10.5, D2 = 22.5, LANCE = 1.6, XD = 3; // patamares, onde começam os degraus e até onde vão para a direita
const RAMPA = { x: -6.35, s0: 9, s1: 24.1 }, MURO = { x0: -6.35, x1: -6.0 };
const MACICOS: [number, number][] = [[0, 3.2], [9.6, 13.8], [20.2, 24.4], [30.8, 34]], TOPO = 5.4;
const NICHOS = [{ a: 3.2, b: 9.6, y: 0 }, { a: 13.8, b: 20.2, y: P2 + 0.45 }, { a: 24.4, b: 30.8, y: P3 + 0.45 }];
const PONTE = { a: 26.2, b: 29, y: 6.18, t: 6.6 }, PORTA = { x: 6.9, y: P3 }, CLAR = [6.75, 17.25, 27.5], CX = 3.6, CZ = 2.4;
const PEDESTAIS = [{ x: -4.3, z: -6.4, w: 1.9, d: 1.9, h: 0.72, y: 0 }, { x: 5.3, z: -19.8, w: 1.8, d: 1.6, h: 0.72, y: P2 }, { x: 5.2, z: -25.6, w: 1.6, d: 1.3, h: 0.72, y: P3 }]; export const BANCO = { x: 0.2, z: -18.6, w: 0.95, d: 2.6, y: P2 };
const AGUA = -0.13, FUNDURA = -0.5, FUNDO = [-1.9, 1.9];
/** As ilhas (x, s, raio): a = metros da entrada em que começa cada piso. As de baixo entram embaixo do patamar 2 pelos lados da escada. */
const CANTEIRO = contorno([[-6.4, 0.7, 0.05], [-2.5, 0.7, 0.05], [-2.5, 4.3, 0.05], [-6.4, 4.3, 0.05]]);
const ESQ1 = contorno([[-5.95, 9.0, 0.1], [-3.5, 9.0, 0.5], [-3.0, 9.9, 0.3], [-3.0, 10.5, 0], [-3.0, 12.1, 0], [-3.0, 15.0, 0], [-5.95, 15.0, 0], [-5.95, 12.1, 0], [-5.95, 10.5, 0]]), ESQ2 = contorno([[-5.95, 15.2, 0.05], [-3.0, 15.2, 0.05], [-2.6, 17.4, 1.6], [-1.6, 19.4, 1.6], [-1.6, 21.8, 0.7], [-5.95, 21.8, 0.1]]);
const DIR1 = contorno([[2.6, 0.7, 0.05], [3.02, 8.4, 0.4], [3.02, 10.44, 0.05], [7.4, 10.44, 0.05], [7.4, 0.7, 0.05]]), DIR2 = contorno([[3.4, 10.64, 0.05], [2.3, 13.4, 1.8], [3.3, 15.4, 1.6], [3.3, 17.6, 0.7], [7.4, 17.6, 0.15], [7.4, 10.64, 0.05]]);
const ALTOS = [contorno([[-5.9, 28.9, 0.05], [-2.6, 28.9, 0.05], [-2.6, 32.6, 0.05], [-5.9, 32.6, 0.05]]), contorno([[2.6, 28.9, 0.05], [5.1, 28.9, 0.05], [5.1, 32.6, 0.05], [2.6, 32.6, 0.05]])];
const ILHAS = [CANTEIRO, ESQ1, ESQ2, DIR1, DIR2, ...ALTOS], PONTES = [{ xa: 2.86, xb: 7.45, s0: 5.4, s1: 7.4 }], alto = (s: number) => (s < D1 ? 0 : s < D2 ? P2 : P3);

const LUZ = `${LUZ_CIVIL}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), lado = p.x < 0.0 ? -1.0 : 1.0, s = -p.z, piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y);
  if (p.y > ${f(H - 0.02)}) { float t = (p.y - ${f(H)}) / ${f(ALTO)}; return (DIA * (0.60 + 1.2 * t * t) + vec3(1.0, 0.86, 0.68) * 0.25) * mix(1.0, 0.66, forro * step(p.y, ${f(H + 0.01)})) * 3.14159; }
  float clar = 0.0; ${CLAR.map((c) => `clar += mancha(p, n, vec4(${f(-CX)}, ${f(CX)}, ${f(-c - CZ)}, ${f(-c + CZ)}), ${f(H + 0.3)});`).join(" ")}
  float nicho = step(${f(X + 0.02)}, ax) * step(p.y, ${f(TOPO + 0.02)});
  float sobPonte = borda(${f((PONTE.b - PONTE.a) / 2)} - abs(s - ${f((PONTE.a + PONTE.b) / 2)}), 1.3) * step(p.y, ${f(PONTE.y - 0.01)}); clar *= 1.0 - 0.4 * sobPonte;
  vec3 total = DIA * (0.42 + 1.05 * clar) + vec3(1.0, 0.85, 0.68) * 0.13;
  total *= mix(vec3(1.0), vec3(0.90, 0.82, 0.73), forro);
  if (nicho > 0.5) { float a = 1e3, base = 0.0, dentro = 0.0; // os nichos: claros por dentro, com o fio âmbar embaixo e em cima
    ${NICHOS.map((k) => `if (s > ${f(k.a - 0.02)} && s < ${f(k.b + 0.02)}) { base = ${f(k.y)}; dentro = 1.0; }`).join(" ")}
    float y = max(p.y - base, 0.0), t = max(${f(TOPO)} - p.y, 0.0), longe = ${f(XF)} - ax; total = total * mix(0.62, 0.86, clamp(-n.x * lado, 0.0, 1.0)) + AMBAR * dentro * (0.95 * fitaNoPe(longe + 0.10, y) + 0.80 * fitaNoPe(longe + 0.10, t)) + vec3(1.0, 0.90, 0.75) * 0.20 * dentro; }
  if (piso > 0.5 && p.y < 0.03 && p.y > -0.05 && s > 3.2 && s < 9.6) total += AMBAR * 0.55 * fitaNoPe(max(${f(XF)} - ax, 0.0), 0.0);
  if (forro > 0.5 && p.y < 7.0) total = DIA * 0.50 + vec3(1.0, 0.86, 0.70) * 0.12; // embaixo da ponte: a luz que volta do piso
  if (piso > 0.5) { float beira = 0.0; ${[D1, D2].map((d) => `for (int k = 0; k < 4; k++) { float b = ${f(d)} + 0.4 * float(k); if (abs(p.x) < ${f(XD)}) beira = max(beira, exp(-abs(s - b) / 0.10) * step(s, b)); }`).join(" ")} total *= 1.0 - 0.34 * beira;
    total *= 1.0 - 0.28 * exp(-abs(p.x - ${f(MURO.x1)}) / 0.22) * step(${f(MURO.x1)}, p.x) * step(8.9, s) * step(s, 24.1); total *= 1.0 - 0.30 * exp(-max(${f(X)} - ax, 0.0) / 0.22) * (1.0 - nicho); ${pousa([...PEDESTAIS, BANCO], 0.34, 0.55)} }
  if (g.z > 0.5 && s > ${f(C - 0.12)}) { ${FUNDO.map((x) => `total *= mix(1.0, sombraDoPano(vec2(p.x - ${f(x)}, p.y - 3.6), vec2(1.6, 1.6)), step(${f(C - 0.02)}, s));`).join(" ")} float a = min(abs(p.x - ${f(FUNDO[0])}), abs(p.x - ${f(FUNDO[1])})); total += vec3(1.0, 0.90, 0.74) * 0.55 * foco(p, a, 6.0, p.y - 1.2) * step(p.y, 6.1) + AMBAR * 1.1 * fitaNoPe(0.12, max(p.y - 1.2, 0.0)); }
  if (piso > 0.5 && abs(p.y - 1.2) < 0.04) total += AMBAR * 0.8 * fitaNoPe(${f(C - 0.06)} - s, 0.0);
  float nivel = s < ${f(D1)} ? 0.0 : s < ${f(D2)} ? 0.6 : 1.2; if (piso < 0.5 && ax < 7.6 && p.y < nivel - 0.02 && abs(p.x) > 1.5 && s < 33.0) total *= 0.74; // a paredinha dentro da água
  if (g.z > 0.5 && p.y < 1.3 && ax < ${f(X)} && s < ${f(C - 0.2)}) total *= 0.80; // os espelhos dos degraus
  return total * 3.14159;
}`;
const naRampa = (s: number) => P3 * Math.min(1, Math.max(0, (s - RAMPA.s0) / (RAMPA.s1 - RAMPA.s0)));
const lance = (s: number, d: number, y: number) => y + P2 * Math.min(1, Math.max(0, (s - d) / LANCE));
function piso(x: number, z: number, m = 0.42): number | null {
  const s = -z, g = 0.3; if (Math.abs(x - PORTA.x) < PORTA_CIVIL.L / 2 - 0.34 && s > C - m - 0.1 && s < C + 0.55) return P3; if (s < m || s > C - m) return null;
  const nicho = s > NICHOS[0].a + m && s < NICHOS[0].b - m; if (Math.abs(x) > (nicho ? XF : X) - m) return null;
  if ([...PEDESTAIS, BANCO].some((e) => perto(x, z, e))) return null;
  if (s > RAMPA.s0 - g && s < RAMPA.s1 + g && x > MURO.x0 - g && x < MURO.x1 + g) return null;
  if (x < MURO.x0) return naRampa(s);
  if (ILHAS.some((c) => naAgua(c, x, s)) && !PONTES.some((q) => x > q.xa - 0.4 && x < q.xb + 0.4 && s > q.s0 + 0.3 && s < q.s1 - 0.3)) return null;
  for (const d of [D1, D2]) { if (Math.abs(x) > XD - g && s > d - g && s < d + LANCE + 0.1) return null; } // de um patamar ao outro, só pelos degraus
  if (Math.abs(x) > XD) return alto(s);
  return s < D2 ? lance(s, D1, 0) : lance(s, D2, P2);
}
const em = (lado: number, s: number, y: number, chao = y, x = XF): LugarNovo => ({ x: lado * (x - 0.02), z: -s, nx: -lado, nz: 0, y, deita: 0, luz: [lado * 5.2, 11, -s], forca: 90, alcance: 15, chao });
const lugares: LugarNovo[] = [em(-1, 6.4, 0), em(1, 6.4, 0), em(-1, 11.7, naRampa(11.7), undefined, X), em(-1, 17, NICHOS[1].y, naRampa(17)), em(1, 17, NICHOS[1].y, P2), em(-1, 22.3, naRampa(22.3), undefined, X), em(-1, 27.6, NICHOS[2].y, P3), em(1, 27.6, NICHOS[2].y, P3),
  ...FUNDO.map((x): LugarNovo => ({ x, z: -C + 0.05, nx: 0, nz: 1, y: P3, deita: 0, luz: [x, 5.9, -C + 3.4], forca: 34, alcance: 9 })),
  { x: X - 0.02, z: -21.9, nx: -1, nz: 0, y: P2, deita: 0, luz: [5.2, 11, -21.9], forca: 90, alcance: 15 }];
function solido(p: Pedreiro, mat: string, x0: number, x1: number, s0: number, s1: number, y0: [number, number], y1: [number, number]) { // laje ou muro inclinado: y embaixo e em cima, em cada ponta
  const q = (x: number, s: number, y: number): V3 => [x, y, -s]; p.poly(mat, [q(x0, s0, y1[0]), q(x1, s0, y1[0]), q(x1, s1, y1[1]), q(x0, s1, y1[1])], [0, 1, 0]);
  for (const [x, d] of [[x0, -1], [x1, 1]]) p.poly(mat, [q(x, s0, y0[0]), q(x, s1, y0[1]), q(x, s1, y1[1]), q(x, s0, y1[0])], [d, 0, 0], q(x, s0, 0));
  p.poly(mat, [q(x0, s0, y0[0]), q(x1, s0, y0[0]), q(x1, s0, y1[0]), q(x0, s0, y1[0])], [0, 0, 1]); p.poly(mat, [q(x0, s1, y0[1]), q(x1, s1, y0[1]), q(x1, s1, y1[1]), q(x0, s1, y1[1])], [0, 0, -1]);
}
function patamares(p: Pedreiro) {
  pisoRecortado(p, "piso", -XF, XF, 0, D1, ILHAS); pisoRecortado(p, "piso", MURO.x1, -XD, D1, D2, ILHAS, P2); pisoRecortado(p, "piso", XD, X, D1, D2, ILHAS, P2); pisoRecortado(p, "piso", -XD, XD, D1 + LANCE, D2, ILHAS, P2);
  pisoRecortado(p, "piso", -X, X, D2 + LANCE, C, ILHAS, P3); for (const [a, b] of [[MURO.x1, -XD], [XD, X]]) chaoPlano(p, "piso", a, b, -D2, -D2 - LANCE, P3);
  for (const [a, b, d, y] of [[XD, X, D1, 0], [XD, X, D2, P2], [MURO.x1, -XD, D2, P2]]) p.poly("bloco", [[a, y + (d === D1 ? FUNDURA : 0), -d], [b, y + (d === D1 ? FUNDURA : 0), -d], [b, y + P2, -d], [a, y + P2, -d]], [0, 0, 1]);
  for (const c of ILHAS) bordaDaIlha(p, c, c === ESQ1 ? (s) => (s < D1 + LANCE ? 0 : P2) : () => alto(c[c.length - 1][1]), alto(c[0][1]) + FUNDURA); for (const q of PONTES) ponteDeLajes(p, q.xa, q.xb, q.s0, q.s1);
  for (const [d, y] of [[D1, 0], [D2, P2]]) for (let k = 0; k < 4; k++) { const a = d + k * 0.4, t = y + (k + 1) * 0.15; p.caixa("bloco", -XD, XD, y + (d === D1 ? FUNDURA : 0), t - 0.002, -d - LANCE, -a, k + 1); chaoPlano(p, "piso", -XD, XD, -a, -a - 0.4, t, [0, t, 0]);
    for (const x of [-XD, XD - 0.1]) { p.caixa("cobreLiso", x, x + 0.1, t - 0.15, t + 0.006, -a, -a + 0.008); p.caixa("cobreLiso", x, x + 0.1, t, t + 0.006, -a - 0.4, -a); } }
  for (const [x, d, y] of [[XD, D1, 0], [XD, D2, P2], [-XD, D2, P2]]) p.poly("bloco", [[x, y, -d], [x, y, -d - LANCE], [x, y + P2, -d - LANCE], [x, y + P2, -d]], [-x, 0, 0]);
  for (const [x, a, b, y] of [[-2.58, 4.3, 8.9, 0], [3.38, 17.6, D2, P2], [-1.68, 21.8, D2, P2], [-3, D2 + LANCE, 28.9, P3], [2.9, D2 + LANCE, 28.9, P3]]) p.caixa("cobreLiso", x, x + 0.085, y, y + 0.012, -b, -a);
  solido(p, "piso", -X, MURO.x0, RAMPA.s0, RAMPA.s1, [-0.1, -0.1], [0.001, P3]); solido(p, "terracota", MURO.x0, MURO.x1, RAMPA.s0 - 0.35, RAMPA.s1, [0, 0], [0.92, P3 + 0.92]); solido(p, "terracotaLisa", MURO.x0 - 0.015, MURO.x1 + 0.015, RAMPA.s0 - 0.37, RAMPA.s1 + 0.015, [0.92, P3 + 0.92], [0.98, P3 + 0.98]);
  corrimao(p, [-X + 0.09, 0.92, -RAMPA.s0], [-X + 0.09, P3 + 0.92, -RAMPA.s1], -X, 0.055); corrimao(p, [MURO.x0 - 0.08, 0.72, -RAMPA.s0], [MURO.x0 - 0.08, P3 + 0.72, -RAMPA.s1], MURO.x0);
  for (let k = 0; k < 8; k++) { const s = RAMPA.s0 + 0.5 + k * 2, y = naRampa(s) + 0.9; if (!NICHOS.some((n) => s > n.a && s < n.b && n.y < y)) p.caixa("cobre", -X, -X + 0.08, y - 0.02, y + 0.02, -s - 0.02, -s + 0.02); }
}
function laterais(p: Pedreiro) {
  for (const s of [-1, 1]) { const c = (mat: string, x0: number, x1: number, y0: number, y1: number, a: number, b: number, sorte = 0) => p.caixa(mat, Math.min(s * x0, s * x1), Math.max(s * x0, s * x1), y0, y1, -b, -a, sorte);
    const [pa, pb, t] = [PONTE.a + 0.15, PONTE.b - 0.15, 10.2]; c("terracota", X, XF + 0.3, TOPO, H, 0, pa); c("terracota", X, XF + 0.3, TOPO, H, pb, C); c("terracota", X, XF + 0.3, TOPO, PONTE.t, pa, pb); c("terracota", X, XF + 0.3, t, H, pa, pb); c(s > 0 ? "cobreLiso" : "marfim", XF - 0.25, XF - 0.15, PONTE.t, t, pa, pb); // as aberturas da ponte
    MACICOS.forEach(([a, b], i) => c("terracota", X, XF + 0.1, 0, TOPO, a, b, i + 1));
    NICHOS.forEach((n, i) => { const fim = n.b; c("marfim", XF, XF + 0.3, 0, TOPO, n.a, n.b, i); c("marfimLiso", XF - 0.05, XF, n.y + 0.6, n.y + 3.6, (n.a + n.b) / 2 - 1.7, (n.a + n.b) / 2 + 1.7, i);
      if (n.y) c("terracota", X, XF, 0, n.y, n.a, fim, i + 5);
      c("ambar", XF - 0.06, XF - 0.015, n.y + 0.004, n.y + 0.04, n.a, fim); c("ambar", XF - 0.06, XF - 0.015, TOPO - 0.04, TOPO - 0.004, n.a, n.b); });
  }
}
function ponte(p: Pedreiro) {
  const { a, b, y, t } = PONTE; p.poly("cedro", [[-X, y, -a], [X, y, -a], [X, y, -b], [-X, y, -b]], [0, -1, 0]); chaoPlano(p, "cedro", -X, X, -a, -b, t);
  for (const s of [a, b]) { p.caixa("cobre", -X, X, y - 0.03, t + 0.03, -s - 0.05, -s + 0.05); guardaDeVidro(p, [-X, t, -s], [X, t, -s], 1.05, 3.6); }
  p.barra("cobre", [-X, t + 0.55, -a], [X, t + 0.55, -a], 0.035, 0.03);
}
function fundo(g: THREE.Group, p: Pedreiro, mats: Record<string, unknown>, ultima: boolean) {
  paredeComVao(p, "marfim", -XF - 0.3, XF + 0.3, 0, H, -C - 0.3, -C, ultima ? undefined : PORTA); for (const s of [-1, 1]) { p.caixa("terracota", Math.min(s * X, s * (X - 0.7)), Math.max(s * X, s * (X - 0.7)), P3, H, -C, -C + 0.3, 8 + s); }
  for (const x of FUNDO) p.caixa("marfimLiso", x - 1.6, x + 1.6, P3 + 0.8, P3 + 4, -C, -C + 0.05, x); p.caixa("ambar", -X + 0.72, PORTA.x - 1.25, P3 + 0.004, P3 + 0.035, -C + 0.02, -C + 0.075);
  if (ultima) { const d = folhaDeCobre("cobre-fechado", mats); d.position.set(PORTA.x, PORTA.y, -C + 0.035); g.add(d); } const T = PORTA.y + PORTA_CIVIL.H;
  chaoPlano(p, "piso", PORTA.x - PORTA_CIVIL.L / 2, PORTA.x + PORTA_CIVIL.L / 2, -C, -C - 0.3, P3 - 0.002); // a soleira, sem fresta
  p.caixa("cobre", PORTA.x - 1.2, PORTA.x + 1.2, T, T + 0.1, -C, -C + 0.05); for (const s of [-1, 1]) p.caixa("cobre", PORTA.x + s * 1.125 - 0.075, PORTA.x + s * 1.125 + 0.075, PORTA.y, T, -C, -C + 0.05);
}
/** Os jardins em cascata, um por patamar; cada água reflete o jardim do seu nível. */
function jardins(g: THREE.Group, mats: Record<string, unknown>) {
  const niveis: THREE.Object3D[][] = [[], [], []], ilha = (nivel: number, semente: number, c: Ponto[], planta: (j: Jardineiro, y: number) => void) => { const j = new Jardineiro(sorteio(semente), [-X + 0.05, X - 0.05, -C + 0.1, -0.05]), h = new THREE.Group(); j.ilha = c; j.piso = c === ESQ1 ? (s) => (s < D1 + LANCE ? 0 : P2) : () => alto(c[c.length - 1][1]); planta(j, nivel * P2 + AGUA); j.montar(h, mats); niveis[nivel].push(h); g.add(h); };
  const verde = (j: Jardineiro, y: number, l: number[][]) => l.forEach(([x, s, r]) => j.samambaia([x, y + 0.25, -s], r * 1.45)), pedras = (j: Jardineiro, y: number, l: number[][]) => l.forEach(([x, s, w, h, d, v]) => j.rocha([x, y + 0.05, -s], w, h, d, v));
  ilha(0, 3, CANTEIRO, (j, y) => { j.monte([-4.4, y, -2.4], 4, 4, 0.5); verde(j, y, [[-4.4, 1.4, 1.1], [-5.6, 2.8, 1.2], [-5.3, 3.8, 0.8], [-4.6, 2.5, 0.9], [-3.0, 3.4, 0.6], [-2.9, 2.3, 0.6]]); pedras(j, y + 0.1, [[-4.0, 3.2, 0.82, 0.5, 0.6, 0.45], [-3.0, 2.9, 0.26, 0.15, 0.22, 0.2]]); j.muda("palmeirinha", [-5.4, y, -1.6], 1.25); j.muda("folhagem-azul", [-4.1, y, -2.3], 1.1); j.muda("flor-lilas", [-3.3, y, -2.5], 1, ["coral", "amarela"]); j.muda("lavanda", [-5.0, y, -4.0], 1.1); j.muda("roseira-rosa", [-3.9, y, -1.2], 0.9); });
  ilha(0, 11, ESQ1, (j, y) => { j.monte([-5.2, y, -12.6], 1.4, 2.9, 0.5); j.bordo([-4.7, y + 0.2, -13], 7.6, 3, 1300); verde(j, y, [[-5.4, 10.6, 0.8], [-5.3, 11.8, 0.85], [-5.3, 14.0, 0.9], [-4.2, 13.9, 0.7], [-3.7, 14.5, 0.5]]); pedras(j, y, [[-3.9, 11.6, 0.42, 0.28, 0.34, 0.4], [-3.6, 12.8, 0.34, 0.22, 0.28, 0.3], [-5.3, 9.6, 0.4, 0.24, 0.32, 0.4], [-3.7, 14.0, 0.4, 0.3, 0.3, 0.4], [-5.0, 14.6, 0.5, 0.42, 0.34, 0.5]]); j.muda("samambaia-larga", [-4.3, y, -11.3], 1.1); j.muda("flor-lilas", [-4.3, y, -13.1], 0.85, ["branca"]); j.muda("capim-alto", [-3.9, y, -10.4], 0.85); });
  ilha(1, 12, ESQ2, (j, y) => { j.monte([-4.6, y, -19.2], 1.6, 2.4, 0.4); j.cuba([-4.1, y - 0.05, -16.7], 0.78, 0.58); j.bordo([-4.9, y + 0.3, -20.2], 3.6, 4, 420); verde(j, y, [[-5.3, 17.6, 0.8], [-3.9, 18.2, 0.7], [-3.2, 19.4, 0.7], [-5.2, 19.0, 0.8], [-5.2, 21.2, 0.8]]); pedras(j, y, [[-4.8, 16.6, 0.42, 0.4, 0.36, 0.55], [-2.9, 18.8, 0.36, 0.24, 0.3, 0.3], [-2.4, 20.0, 0.42, 0.26, 0.34, 0.35], [-2.3, 21.2, 0.34, 0.2, 0.28, 0.3], [-5.4, 15.6, 0.3, 0.2, 0.22, 0.4], [-3.4, 17.5, 0.28, 0.17, 0.24, 0.2]]); j.muda("costela", [-5.1, y, -18.2], 0.8); j.muda("flor-lilas", [-3.2, y, -20.2], 0.85, ["vinho", "rosa"]); j.muda("folhagem-clara", [-4.3, y, -21.3], 0.95); j.muda("capim-alto", [-2.8, y, -21.0], 0.75); });
  ilha(0, 7, DIR1, (j, y) => { j.monte([6.6, y, -3.0], 1.9, 2.8, 0.5); verde(j, y, [[6.8, 1.5, 1.2], [6.9, 3.9, 1.1], [5.7, 1.5, 0.95], [6.6, 0.9, 0.9], [6.9, 2.8, 0.9], [6.8, 8.6, 0.8]]); pedras(j, y, [[5.4, 3.3, 0.85, 0.52, 0.66, 0.5], [5.0, 4.6, 0.42, 0.28, 0.36, 0.3], [4.5, 2.2, 0.36, 0.2, 0.3, 0.2], [6.7, 9.3, 0.6, 0.4, 0.45, 0.5], [3.7, 9.7, 0.36, 0.24, 0.3, 0.4], [5.9, 8.4, 0.3, 0.18, 0.26, 0.3]]); j.muda("roseira-rosa", [5.9, y, -2.9], 1); j.muda("lavanda", [5.2, y, -2.4], 1.1); j.muda("lavanda", [5.7, y, -4.5], 1); j.muda("folhagem-azul", [6.3, y, -3.8], 1); j.muda("flor-lilas", [6.5, y, -8.7], 0.8, ["lilas", "rosa"]); });
  ilha(1, 9, DIR2, (j, y) => { j.monte([5.9, y, -14.4], 2.2, 3, 0.42); j.bordo([5.4, y + 0.25, -14.6], 8.2, 3, 1700); j.bordo([6.6, y + 0.2, -16.6], 3.4, 4, 380); verde(j, y, [[6.8, 14.2, 1.0], [6.6, 15.4, 0.9], [4.6, 15.6, 0.7], [5.7, 16.6, 0.8], [6.3, 13.2, 0.8], [4.9, 16.9, 0.6]]); pedras(j, y, [[4.4, 12.6, 0.62, 0.38, 0.48, 0.35], [3.7, 13.7, 0.36, 0.24, 0.3, 0.3], [4.5, 14.1, 0.52, 0.42, 0.42, 0.6], [4.1, 16.6, 0.36, 0.22, 0.3, 0.3], [6.9, 11.3, 0.4, 0.26, 0.3, 0.4], [4.2, 11.2, 0.3, 0.2, 0.22, 0.4]]); j.muda("bananeira", [6.8, y, -12.6], 0.9); j.muda("folhagem-clara", [5.0, y, -13.2], 1); j.muda("flor-lilas", [4.7, y, -15.2], 0.9, ["amarela", "branca"]); j.muda("samambaia-larga", [5.7, y, -16.8], 1); });
  for (const [k, c] of ALTOS.entries()) ilha(2, 21 + k, c, (j, y) => { const x = k ? 3.85 : -4.2; j.monte([x, y, -30.7], 3.4, 4, 0.42); j.bordo([x + (k ? 0.1 : -0.2), y + 0.35, -30.9], 4.7, 3, 620); verde(j, y, [[x - 0.8, 29.6, 0.75], [x + 0.6, 29.5, 0.75], [x, 30.1, 0.6], [x - 0.7, 31.6, 0.7], [x + 0.7, 31.5, 0.7]]); pedras(j, y + 0.12, [[x + 0.2, 29.4, 0.3, 0.2, 0.26, 0.3]]); if (k) { j.muda("palmeirinha", [x - 0.7, y, -29.9], 0.8); j.muda("flor-lilas", [x + 0.4, y, -29.9], 0.7, ["rosa", "branca"]); } else { j.muda("costela", [x + 0.5, y, -30], 0.65); j.muda("lavanda", [x - 0.5, y, -29.9], 0.9); } });
  const y1 = AGUA, y2 = P2 + AGUA, olho = new THREE.Mesh(new THREE.CircleGeometry(0.56, 24), mats.agua as THREE.Material); olho.rotation.x = -Math.PI / 2; olho.position.set(-4.1, y2 + 0.42, -16.7); olho.name = "agua"; g.add(olho); veuDagua(g, mats, [-4.1, y2 + 0.44, -16.06], 0.38, 0.44, 0, 0.2);
  veuDagua(g, mats, [-4.3, P2 + 0.03, -15.0], 0.9, 0.76, 0, 0.12); veuDagua(g, mats, [5.2, P2 + 0.03, -10.46], 1.3, 0.76, 0, 0.12); // a água de cima cai no espelho de baixo
  const claros = CLAR.map((c): [number, number, number, number] => [-CX, CX, c - CZ, c + CZ]); reflexoDaSala(g, mats, y1, niveis[0], { x0: -X, x1: X, C, H, claros }); reflexoDaSala(g, mats, y2, niveis[1], { x0: -X, x1: X, C, H, claros, planta: [[-5.95, 15.2], [-3, 15.2], [-3, 12.1], [3, 12.1], [3, 10.6], [X, 10.6], [X, C], [-5.95, C]] });
  lamina(g, mats, -6, -3, -8.9, -15.05, y1); lamina(g, mats, 2.5, 7.45, -0.6, -10.48, y1); lamina(g, mats, -6, -1.5, -15.15, -21.9, y2); lamina(g, mats, 2.2, 7.45, -10.62, -17.7, y2);
}
export const CIVIL2: SalaNova = {
  L: 2 * XF, C, saida: { x: PORTA.x, y: PORTA.y, z: -C - 0.1, rumo: 0 }, luz: LUZ, piso, lugares,
  construir(g, mats, op) {
    const p = new Pedreiro(); patamares(p); laterais(p); ponte(p); fundo(g, p, mats, op.ultima); jardins(g, mats);
    paredeComVao(p, "terracota", -XF - 0.3, XF + 0.3, 0, H, 0, 0.3, op.primeira ? undefined : { x: 0, y: 0 });
    tetoDeCedro(p, -X, X, 0, -C, H, CLAR.map((c) => ({ x0: -CX, x1: CX, z0: -c + CZ, z1: -c - CZ, brises: 0 })), ALTO);
    pedestais(p, PEDESTAIS); bancoDeCedro(p, BANCO.x, BANCO.z, BANCO.w, BANCO.d, BANCO.y); p.montar(g, mats);
  },
};
