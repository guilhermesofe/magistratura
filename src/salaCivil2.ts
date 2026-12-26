// DIREITO CIVIL: Sala 2 · Os Degraus da Capacidade (docs/imagens-civil/sala-2.jpg e o script do usuário em ferramentas/galeria/civil/salas/).
// Três patamares, como na lei: incapacidade absoluta, relativa e capacidade plena. Quem não sobe os degraus sobe pela rampa: ninguém fica embaixo.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, n3 as f, perto, type LugarNovo, type SalaNova } from "./salaModelo";
import { bancoDeCedro, folhaDeCobre, guardaDeVidro, lamina, LUZ_CIVIL, paredeComVao, pedestais, PORTA_CIVIL, pousa, redomaDoCeu, reflexoNaAgua, tetoDeCedro } from "./salaCivilComum";
import { Jardineiro, sorteio } from "./jardimCivil";

const X = 8.9, XF = 10, C = 34, H = 12.5, ALTO = 1.5; // face dos maciços, fundo dos nichos, comprimento, forro
const P2 = 0.6, P3 = 1.2, D1 = 10.5, D2 = 22.5, LANCE = 1.6, XD = 2.9; // patamares, onde começam os degraus e até onde vão para a direita
const RAMPA = { x: -6.35, s0: 9, s1: 24.1 }, MURO = { x0: -6.35, x1: -6.0 };
const MACICOS: [number, number][] = [[0, 3.2], [9.6, 13.8], [20.2, 24.4], [30.8, 34]], TOPO = 5.4;
const NICHOS = [{ a: 3.2, b: 9.6, y: 0 }, { a: 13.8, b: 20.2, y: P2 + 0.45 }, { a: 24.4, b: 30.8, y: P3 + 0.45 }];
const PONTE = { a: 26.2, b: 29, y: 6.18, t: 6.6 }, PORTA = { s: 29.4, y: P3 }, CLAR = [6.75, 17.25, 27.25], CX = 5, CZ = 2.25;
const PEDESTAIS = [{ x: 4.6, z: -6.2, w: 1.9, d: 1.9, h: 0.66, y: 0 }, { x: -3.6, z: -17.3, w: 1.7, d: 1.7, h: 0.66, y: P2 }, { x: 3.9, z: -28.2, w: 1.7, d: 1.7, h: 0.66, y: P3 }], BANCO = { x: 5.2, z: -16.5, w: 3.4, d: 0.95, y: P2 };
const PAT = { b: 44.5, h: 7.4 };

const LUZ = `${LUZ_CIVIL}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), lado = p.x < 0.0 ? -1.0 : 1.0, s = -p.z, piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y);
  if (s > ${f(C + 0.06)}) return noJardim(n) * 3.14159;
  if (p.y > ${f(H - 0.02)}) { float t = (p.y - ${f(H)}) / ${f(ALTO)}; return (DIA * (0.60 + 1.2 * t * t) + vec3(1.0, 0.86, 0.68) * 0.25) * mix(1.0, 0.66, forro * step(p.y, ${f(H + 0.01)})) * 3.14159; }
  float clar = 0.0; ${CLAR.map((c) => `clar += mancha(p, n, vec4(${f(-CX)}, ${f(CX)}, ${f(-c - CZ)}, ${f(-c + CZ)}), ${f(H + 0.3)});`).join(" ")}
  float jan = clamp(0.4 - n.z * 0.6, 0.0, 1.0) * 1.9 / (1.6 + 0.30 * (${f(C)} - s)), nicho = step(${f(X + 0.02)}, ax) * step(p.y, ${f(TOPO + 0.02)});
  float sobPonte = borda(${f((PONTE.b - PONTE.a) / 2)} - abs(s - ${f((PONTE.a + PONTE.b) / 2)}), 1.3) * step(p.y, ${f(PONTE.y - 0.01)}); clar *= 1.0 - 0.4 * sobPonte;
  vec3 total = DIA * (0.36 + 1.0 * clar + 0.42 * jan) + vec3(1.0, 0.85, 0.68) * 0.13;
  total *= mix(vec3(1.0), vec3(0.90, 0.82, 0.73), forro);
  if (nicho > 0.5) { float a = 1e3, base = 0.0, dentro = 0.0; // os nichos: claros por dentro, com o fio âmbar embaixo e em cima
    ${NICHOS.map((k) => `if (s > ${f(k.a - 0.02)} && s < ${f(k.b + 0.02)}) { base = ${f(k.y)}; dentro = 1.0; }`).join(" ")}
    float y = max(p.y - base, 0.0), t = max(${f(TOPO)} - p.y, 0.0), longe = ${f(XF)} - ax; total = total * mix(0.62, 0.86, clamp(-n.x * lado, 0.0, 1.0)) + AMBAR * dentro * (0.95 * fitaNoPe(longe + 0.10, y) + 0.80 * fitaNoPe(longe + 0.10, t)) + vec3(1.0, 0.90, 0.75) * 0.20 * dentro; }
  if (piso > 0.5 && p.y < 0.03 && s > 3.2 && s < 9.6) total += AMBAR * 0.55 * fitaNoPe(max(${f(XF)} - ax, 0.0), 0.0);
  if (forro > 0.5 && p.y < 7.0) total = DIA * 0.50 + vec3(1.0, 0.86, 0.70) * 0.12; // embaixo da ponte: a luz que volta do piso
  if (piso > 0.5) { float beira = 0.0; ${[D1, D2].map((d, i) => `for (int k = 0; k < 4; k++) { float b = ${f(d)} + 0.4 * float(k); if (p.x < ${f(XD)} && p.x > ${f(MURO.x1)}) beira = max(beira, exp(-abs(s - b) / 0.10) * step(s, b)); } if (p.x >= ${f(XD)}) beira = max(beira, exp(-abs(s - ${f(d)}) / 0.22) * step(s, ${f(d)}) * step(p.y, ${f(i * P2 + 0.03)}));`).join(" ")} total *= 1.0 - 0.34 * beira;
    total *= 1.0 - 0.28 * exp(-abs(p.x - ${f(MURO.x1)}) / 0.22) * step(${f(MURO.x1)}, p.x) * step(8.9, s) * step(s, 24.1); total *= 1.0 - 0.30 * exp(-max(${f(X)} - ax, 0.0) / 0.22) * (1.0 - nicho); ${pousa([...PEDESTAIS, BANCO], 0.34, 0.55)} }
  if (g.z > 0.5 && p.y < 1.3 && ax < ${f(X)}) total *= 0.80; // os espelhos dos degraus
  return total * 3.14159;
}`;
const naRampa = (s: number) => P3 * Math.min(1, Math.max(0, (s - RAMPA.s0) / (RAMPA.s1 - RAMPA.s0)));
const lance = (s: number, d: number, y: number) => y + P2 * Math.min(1, Math.max(0, (s - d) / LANCE));
function piso(x: number, z: number, m = 0.42): number | null {
  const s = -z, g = 0.3; if (s < m || s > C - m) return null;
  if (s > PORTA.s - PORTA_CIVIL.L / 2 + 0.34 && s < PORTA.s + PORTA_CIVIL.L / 2 - 0.34 && x > X - m - 0.1 && x < XF + 0.6) return P3; // a porta de cobre, no último nicho
  const nicho = s > NICHOS[0].a + m && s < NICHOS[0].b - m; if (Math.abs(x) > (nicho ? XF : X) - m) return null;
  if ([...PEDESTAIS, BANCO].some((e) => perto(x, z, e))) return null;
  if (s > RAMPA.s0 - g && s < RAMPA.s1 + g && x > MURO.x0 - g && x < MURO.x1 + g) return null;
  if (x < MURO.x0) return naRampa(s);
  for (const d of [D1, D2]) { if (x > XD && Math.abs(s - d) < g) return null; if (Math.abs(x - XD) < g && s > d - g && s < d + LANCE * 0.6) return null; } // a frente dos patamares não se sobe, só pelos degraus
  if (x > XD) return s < D1 ? 0 : s < D2 ? P2 : P3;
  return s < D2 ? lance(s, D1, 0) : lance(s, D2, P2);
}
const em = (lado: number, s: number, y: number, chao = y, x = XF): LugarNovo => ({ x: lado * (x - 0.02), z: -s, nx: -lado, nz: 0, y, deita: 0, luz: [lado * 5.2, 11, -s], forca: 90, alcance: 15, chao });
const lugares: LugarNovo[] = [em(-1, 6.4, 0), em(1, 6.4, 0), em(1, 11.9, P2, P2, X), em(-1, 11.7, naRampa(11.7), undefined, X), em(-1, 17, NICHOS[1].y, naRampa(17)), em(1, 17, NICHOS[1].y, P2), em(1, 21.2, P2, P2, X), em(-1, 22.3, naRampa(22.3), undefined, X), em(-1, 27.6, NICHOS[2].y, P3),
  ...[-4.8, 4.8].map((x): LugarNovo => ({ x, z: 0, nx: 0, nz: -1, y: 0, deita: 0, luz: [x, 11, -4.5], forca: 120, alcance: 15 }))];
function solido(p: Pedreiro, mat: string, x0: number, x1: number, s0: number, s1: number, y0: [number, number], y1: [number, number]) { // laje ou muro inclinado: y embaixo e em cima, em cada ponta
  const q = (x: number, s: number, y: number): V3 => [x, y, -s]; p.poly(mat, [q(x0, s0, y1[0]), q(x1, s0, y1[0]), q(x1, s1, y1[1]), q(x0, s1, y1[1])], [0, 1, 0]);
  for (const [x, d] of [[x0, -1], [x1, 1]]) p.poly(mat, [q(x, s0, y0[0]), q(x, s1, y0[1]), q(x, s1, y1[1]), q(x, s0, y1[0])], [d, 0, 0], q(x, s0, 0));
  p.poly(mat, [q(x0, s0, y0[0]), q(x1, s0, y0[0]), q(x1, s0, y1[0]), q(x0, s0, y1[0])], [0, 0, 1]); p.poly(mat, [q(x0, s1, y0[1]), q(x1, s1, y0[1]), q(x1, s1, y1[1]), q(x0, s1, y1[1])], [0, 0, -1]);
}
function patamares(p: Pedreiro) {
  chaoPlano(p, "piso", -XF, XF, 0, -D1); chaoPlano(p, "piso", MURO.x1, X, -D1 - LANCE, -D2, P2); chaoPlano(p, "piso", XD, X, -D1, -D1 - LANCE, P2); chaoPlano(p, "piso", -X, X, -D2 - LANCE, -C, P3); chaoPlano(p, "piso", XD, X, -D2, -D2 - LANCE, P3);
  for (const [d, y] of [[D1, 0], [D2, P2]]) { p.poly("bloco", [[XD, y, -d], [X, y, -d], [X, y + P2, -d], [XD, y + P2, -d]], [0, 0, 1]); p.poly("bloco", [[XD, y, -d], [XD, y, -d - LANCE], [XD, y + P2, -d - LANCE], [XD, y + P2, -d]], [-1, 0, 0]);
    for (let k = 0; k < 4; k++) { const a = d + k * 0.4, t = y + (k + 1) * 0.15; p.poly("bloco", [[MURO.x1, t - 0.15, -a], [XD, t - 0.15, -a], [XD, t, -a], [MURO.x1, t, -a]], [0, 0, 1], undefined, k + 1); chaoPlano(p, "piso", MURO.x1, XD, -a, -a - 0.4, t);
      p.caixa("cobreLiso", -2.46, -2.34, t - 0.15, t + 0.005, -a, -a + 0.006); p.caixa("cobreLiso", -2.46, -2.34, t, t + 0.005, -a - 0.4, -a); } }
  for (const [x, a, b, y] of [[-2.4, 0, D1, 0], [2.78, 0, D1, 0], [-2.4, D1 + LANCE, D2, P2], [2.78, D1 + LANCE, D2, P2], [-2.4, D2 + LANCE, C - 0.1, P3], [2.78, D2 + LANCE, C - 0.1, P3]]) p.caixa("cobreLiso", x - 0.06, x + 0.06, y, y + 0.005, -b, -a);
  solido(p, "piso", -X, MURO.x0, RAMPA.s0, RAMPA.s1, [-0.1, -0.1], [0.001, P3]); solido(p, "terracota", MURO.x0, MURO.x1, RAMPA.s0 - 0.35, RAMPA.s1, [0, 0], [0.92, P3 + 0.92]); solido(p, "terracotaLisa", MURO.x0 - 0.015, MURO.x1 + 0.015, RAMPA.s0 - 0.37, RAMPA.s1 + 0.015, [0.92, P3 + 0.92], [0.98, P3 + 0.98]);
  p.barra("cobre", [-X + 0.09, 0.92, -RAMPA.s0], [-X + 0.09, P3 + 0.92, -RAMPA.s1], 0.055, 0.055); p.barra("cobre", [MURO.x0 - 0.08, 0.72, -RAMPA.s0], [MURO.x0 - 0.08, P3 + 0.72, -RAMPA.s1], 0.05, 0.05);
  for (let k = 0; k < 8; k++) { const s = RAMPA.s0 + 0.5 + k * 2, y = naRampa(s) + 0.9; if (!NICHOS.some((n) => s > n.a && s < n.b && n.y < y)) p.caixa("cobre", -X, -X + 0.08, y - 0.02, y + 0.02, -s - 0.02, -s + 0.02); }
}
function laterais(p: Pedreiro) {
  for (const s of [-1, 1]) { const c = (mat: string, x0: number, x1: number, y0: number, y1: number, a: number, b: number, sorte = 0) => p.caixa(mat, Math.min(s * x0, s * x1), Math.max(s * x0, s * x1), y0, y1, -b, -a, sorte);
    const [pa, pb, t] = [PONTE.a + 0.15, PONTE.b - 0.15, 10.2]; c("terracota", X, XF + 0.3, TOPO, H, 0, pa); c("terracota", X, XF + 0.3, TOPO, H, pb, C); c("terracota", X, XF + 0.3, TOPO, PONTE.t, pa, pb); c("terracota", X, XF + 0.3, t, H, pa, pb); c(s > 0 ? "cobreLiso" : "marfim", XF - 0.25, XF - 0.15, PONTE.t, t, pa, pb); // as aberturas da ponte
    MACICOS.forEach(([a, b], i) => c("terracota", X, XF + 0.1, 0, TOPO, a, b, i + 1));
    NICHOS.forEach((n, i) => { const comPorta = s > 0 && i === 2, a = PORTA.s - PORTA_CIVIL.L / 2, b = PORTA.s + PORTA_CIVIL.L / 2, fim = comPorta ? a - 0.3 : n.b, T = PORTA.y + PORTA_CIVIL.H;
      if (comPorta) { c("marfim", XF, XF + 0.3, 0, TOPO, n.a, a, i); c("marfim", XF, XF + 0.3, T, TOPO, a, b, i); c("marfim", XF, XF + 0.3, 0, TOPO, b, n.b, i); c("cobre", XF - 0.03, XF + 0.05, T, T + 0.12, a - 0.12, b + 0.12); for (const q of [a - 0.06, b + 0.06]) c("cobre", XF - 0.03, XF + 0.05, PORTA.y, T, q - 0.06, q + 0.06); chaoPlano(p, "piso", X, XF + 0.3, -fim, -n.b, P3); }
      else c("marfim", XF, XF + 0.3, 0, TOPO, n.a, n.b, i);
      if (n.y) c("terracota", X, XF, 0, n.y, n.a, fim, i + 5);
      c("ambar", XF - 0.06, XF - 0.015, n.y + 0.004, n.y + 0.04, n.a, fim); c("ambar", XF - 0.06, XF - 0.015, TOPO - 0.04, TOPO - 0.004, n.a, n.b); });
  }
}
function ponte(p: Pedreiro) {
  const { a, b, y, t } = PONTE; p.poly("cedro", [[-X, y, -a], [X, y, -a], [X, y, -b], [-X, y, -b]], [0, -1, 0]); chaoPlano(p, "cedro", -X, X, -a, -b, t);
  for (const s of [a, b]) { p.caixa("cobre", -X, X, y - 0.03, t + 0.03, -s - 0.05, -s + 0.05); guardaDeVidro(p, [-X, t, -s], [X, t, -s], 1.05, 3.6); }
  p.barra("cobre", [-X, t + 0.55, -a], [X, t + 0.55, -a], 0.035, 0.03);
}
function fundo(g: THREE.Group, p: Pedreiro, mats: Record<string, unknown>) {
  const z = -C, V = XF + 0.2; for (let i = 0; i < 7; i++) p.caixa("bronzeC", -X + (i * 2 * X) / 6 - (i === 3 ? 0.11 : 0.06), -X + (i * 2 * X) / 6 + (i === 3 ? 0.11 : 0.06), P3, H, z - 0.1, z + 0.12, i); for (const y of [P3, 5.85, 8.9, H - 0.14]) p.caixa("bronzeC", -X, X, y, y + (y === 5.85 ? 0.2 : 0.13), z - 0.08, z + 0.1);
  p.poly("vidro", [[-X, P3, z], [X, P3, z], [X, H, z], [-X, H, z]], [0, 0, 1]); const y = P3, b = PAT.b, h = PAT.h;
  for (const s of [-1, 1]) p.caixa("terracota", Math.min(s * X, s * V), Math.max(s * X, s * V), 0, H, z - 0.3, z);
  chaoPlano(p, "piso", -V, V, z - 0.1, z - 0.9, y); p.poly("bloco", [[-V, y, z - 0.9], [V, y, z - 0.9], [V, y - 0.4, z - 0.9], [-V, y - 0.4, z - 0.9]], [0, 0, -1]);
  p.caixa("marfim", -V, V, 0, h, -b - 0.4, -b, 2); for (const s of [-1, 1]) { p.caixa("marfim", Math.min(s * V, s * (V + 0.4)), Math.max(s * V, s * (V + 0.4)), 0, h, -b, z - 0.1, s + 3); p.caixa("bronzeC", Math.min(s * (V - 0.06), s * V), Math.max(s * (V - 0.06), s * V), y, 5, -39.6, -36.2); for (const q of [36.35, 38]) p.poly("noite", [[s * (V - 0.07), y + 0.1, -q], [s * (V - 0.07), y + 0.1, -q - 1.45], [s * (V - 0.07), 4.9, -q - 1.45], [s * (V - 0.07), 4.9, -q]], [-s, 0, 0]); }
  const j = new Jardineiro(sorteio(23), [-V + 0.05, V - 0.05, -b + 0.05, z - 0.25]), w = y - 0.1;
  j.monte([-5.2, w, -40.6], 4.6, 3.0, 0.55); j.monte([5.0, w, -41], 4.6, 2.8, 0.8); j.monte([0.2, w, -42.8], 4.2, 1.7, 0.4);
  j.pinheiro([-4.4, w + 0.35, -40.4], 4.1, 0.2); j.arvore([5.6, w + 0.5, -41.4], 5.2, 4, 340, [0.98, 0.9, 0.8], 1.5);
  for (const [a, s, r] of [[-7.6, 39.4, 1.1], [-6.6, 42, 1.1], [-2.2, 39.7, 1.0], [-1.6, 42.4, 1.0], [2.4, 40.2, 0.95], [7.4, 39.6, 1.15], [8.6, 41.6, 1.1], [3.6, 42.8, 1.0], [0.8, 42.4, 0.9], [-8.9, 41.4, 1.0]] as const) j.samambaia([a, w + 0.34, -s], r * 1.15);
  for (const [a, s, c, k, d, v] of [[-3.6, 38.4, 0.8, 0.46, 0.55, 0.45], [-5.4, 38.2, 0.6, 0.36, 0.5, 0.4], [-2.2, 38.8, 0.55, 0.32, 0.42, 0.35], [3.4, 38.8, 0.75, 0.42, 0.55, 0.5], [4.4, 39.9, 1.2, 0.85, 0.85, 0.95], [6.6, 38.9, 0.6, 0.36, 0.45, 0.45], [2.4, 39.6, 0.5, 0.36, 0.42, 0.7], [-7.4, 38.4, 0.5, 0.3, 0.42, 0.3]] as const) j.rocha([a, w + 0.1, -s], c, k, d, v);
  j.montar(g, mats); const fora = new Jardineiro(sorteio(9), [-V - 0.45, V + 0.45, -b - 0.45, 0], true); for (const [a, s, e] of [[-8, 49, 13], [-2.6, 51, 12], [3.4, 50, 12], [9, 49.5, 14], [14, 45, 13], [-14, 45, 13]] as const) fora.arvore([a, -0.5, -s], e, 2, 300, [1.05, 1.02, 1.15], 0.6); fora.montar(g, mats);
  reflexoNaAgua(g, mats, w, { x0: -V, x1: V, z0: z, z1: -b, h }); lamina(g, mats, -V, V, z - 0.9, -b, w); redomaDoCeu(g, mats, 0, -C);
}
export const CIVIL2: SalaNova = {
  L: 2 * XF, C, saida: { x: XF + 0.1, y: PORTA.y, z: -PORTA.s, rumo: -Math.PI / 2 }, luz: LUZ, piso, lugares,
  construir(g, mats, op) {
    const p = new Pedreiro(); patamares(p); laterais(p); ponte(p); fundo(g, p, mats);
    paredeComVao(p, "terracota", -XF - 0.3, XF + 0.3, 0, H, 0, 0.3, op.primeira ? undefined : { x: 0, y: 0 });
    if (op.ultima) { const d = folhaDeCobre("cobre-fechado", mats); d.rotation.y = -Math.PI / 2; d.position.set(XF + 0.04, PORTA.y, -PORTA.s); g.add(d); }
    tetoDeCedro(p, -X, X, 0, -C, H, CLAR.map((c) => ({ x0: -CX, x1: CX, z0: -c + CZ, z1: -c - CZ, brises: 17 })), ALTO);
    pedestais(p, PEDESTAIS); bancoDeCedro(p, BANCO.x, BANCO.z, BANCO.w, BANCO.d, BANCO.y); p.montar(g, mats);
  },
};
