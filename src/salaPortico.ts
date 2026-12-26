// DIREITO TRIBUTÁRIO: Sala 5 · O Pórtico dos Princípios (docs/imagens-tributario/sala-5.jpg): as garantias que sustentam o teto e seguram o poder.
// Seis pilares de ardósia sustentam uma laje só, que não toca nas paredes: em volta dela corre a fenda de céu.
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, LUZ_COMUM, SOMBRA_DE_CAIXA, n3 as f, noVao, paredeDaEntrada, perto, teto, trecho, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 8, C = 28, TOPO = 9.2, LAJE = { x: 4.7, y: 7.8, y1: 9, z0: -1.9, z1: -25.4 };
const PX = 3.2, PZ = [-8.8, -15.4, -22], PL = 1.1; // pilares: afastamento do eixo, linhas e largura
const PORTA = { z: -20.7, y: 0 }, TR = { y0: 0.98, y1: 2.42, sai: 0.16 };
const PEDESTAIS: Expositor[] = [-1, 1].flatMap((s) => [-7.7, -18.4].map((z) => ({ x: s * 5.55, z, w: 1.5, d: 2.2, h: 0.46 })));

const LUZ = `${LUZ_COMUM}${SOMBRA_DE_CAIXA}
const vec3 S = vec3(-0.560, 0.640, -0.526);
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), piso = smoothstep(0.6, 0.9, g.y), fora = smoothstep(${f(LAJE.x - 0.3)}, ${f(LAJE.x + 0.4)}, ax), sob = step(p.y, ${f(LAJE.y + 0.1)});
  float ceu = tiraDeCeu(p, n, vec2(-6.6, 9.6), 2.8) + tiraDeCeu(p, n, vec2(6.6, 9.6), 2.8);
  { vec3 q = vec3(p.z, p.y, p.x), m = vec3(n.z, n.y, n.x); ceu += (tiraDeCeu(q, m, vec2(${f(-C + 1.2)}, 9.6), 2.6) + tiraDeCeu(q, m, vec2(-0.9, 9.6), 1.8)) * 0.9; }
  vec3 total = vec3(0.95, 0.98, 1.0) * ceu * 1.1 + vec3(1.0, 0.93, 0.84) * (0.17 + 0.10 * clamp(-n.y, 0.0, 1.0));
  vec3 c = p + S * ((${f(TOPO)} - p.y) / S.y); // o sol de verdade: passa pela fenda ou por cima da laje, e os pilares fazem sombra
  float sol = (1.0 - tapa(p, S, vec3(0.0, ${f((LAJE.y + LAJE.y1) / 2)}, ${f((LAJE.z0 + LAJE.z1) / 2)}), vec3(${f(LAJE.x)}, ${f((LAJE.y1 - LAJE.y) / 2)}, ${f((LAJE.z0 - LAJE.z1) / 2)}))) * borda(c.x + ${f(X)}, 0.1) * borda(c.z + ${f(C)}, 0.1) * step(0.02, dot(g, S));
  if (p.y > ${f(LAJE.y - 0.01)} && ax < ${f(LAJE.x + 0.05)} && g.y < 0.5) sol *= 0.4;
  total += vec3(1.0, 0.87, 0.68) * 1.25 * sol * clamp(dot(n, S) * 1.5, 0.0, 1.25) * (1.0 - piso);
  float u = p.z * 0.86 + p.x * 0.52, faixa = borda(1.35 - abs(mod(-u, 7.3) - 2.6), 0.10); // no piso: o sol entre as sombras dos pilares, em diagonal
  float w = p.x * 0.86 - (p.z + 13.7) * 0.02; total += vec3(1.0, 0.85, 0.64) * 1.05 * piso * step(p.y, 0.3) * faixa * borda(w + 2.35, 0.12) * borda(2.1 - w, 0.35) * borda(p.z + 24.5, 0.8);
  float naFita = max(step(4.8, ax), step(p.z, ${f(-C + 2.7)}) * (1.0 - step(4.8, ax))), porta = step(p.x, 0.0) * borda(0.98 - abs(p.z - ${f(PORTA.z)}), 0.05) * step(5.3, ax);
  float longe = ax > 5.3 && (${f(X)} - ax) < (p.z + ${f(C)}) ? ${f(X - 0.04)} - ax : p.z + ${f(C - 0.04)}; vec3 cara = longe == p.z + ${f(C - 0.04)} ? vec3(n.z) : vec3(-n.x * sign(p.x));
  float baixo = p.y < ${f(TR.y0)} ? 1.0 : 0.25; // o travertino que se projeta segura a luz embaixo dele
  total += fitaAmbar(max(longe, 0.0), max(p.y, 0.0), n, cara.x) * naFita * (1.0 - porta) * 1.5 * baixo;
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * exp(-max(p.y, 0.0) / 0.4);
  if (p.y < ${f(TR.y0)} && ax > 7.5 && g.y < 0.5) total *= 0.86;
  if (piso > 0.5) { for (int i = 0; i < 3; i++) { float z = i == 0 ? ${f(PZ[0])} : i == 1 ? ${f(PZ[1])} : ${f(PZ[2])}; total *= 1.0 - 0.5 * exp(-length(max(abs(vec2(ax - ${f(PX)}, p.z - z)) - ${f(PL / 2)}, 0.0)) / 0.3); }
    for (int i = 0; i < 2; i++) { float z = i == 0 ? -7.7 : -18.4; total *= 1.0 - 0.55 * exp(-length(max(abs(vec2(ax - 5.55, p.z - z)) - vec2(0.75, 1.1), 0.0)) / 0.22); } }
  return total * 3.14159;
}`;
export const PORTICO: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, gira: 1.57,
  piso(x, z, m = 0.42) {
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + TR.sai + m || Math.abs(x) > X - TR.sai - m || PEDESTAIS.some((e) => perto(x, z, e)) || PZ.some((q) => perto(Math.abs(x), z, { x: PX, z: q, w: PL, d: PL }))) return null; return 0;
  },
  lugares: [
    { x: X, z: -11.6, nx: -1 }, { x: -X, z: -11.6, nx: 1 }, { x: X, z: -17.1, nx: -1 }, { x: -X, z: -15.6, nx: 1 }, { x: X, z: -23.4, nx: -1 }, { x: 0, z: -C, nx: 0 }, { x: -5.2, z: -C, nx: 0 }, { x: 5.2, z: -C, nx: 0 },
    { x: X, z: -4, nx: -1 }, { x: -X, z: -4, nx: 1 }, { x: -4.6, z: 0, nx: 0 }, { x: 4.6, z: 0, nx: 0 },
  ].map((l) => ({ ...l, x: l.nx ? l.x - Math.sign(l.x) * TR.sai : l.x, z: !l.nx && l.z ? l.z + TR.sai : l.z, y: 0, nz: l.nx ? 0 : l.z ? 1 : -1, deita: 0, luz: [l.nx ? Math.sign(l.x) * 5 : l.x, LAJE.y, l.nx ? l.z : l.z ? l.z + 3 : -3] as V3, forca: 70, alcance: 12 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(); chaoPlano(p, "calcario", -X - 0.1, X + 0.1, 0, -C);
    for (const s of [-1, 1]) { trecho(p, "tabuas", s, X, 0, -C, 0, TOPO, 0.12, PORTA, s > 0 ? 1 : 0);
      const faixa = (z0: number, z1: number, k: number) => { p.caixa("travertino", s > 0 ? X - TR.sai : -X - 0.02, s > 0 ? X + 0.02 : -X + TR.sai, TR.y0, TR.y1, z1, z0, k); p.caixa("fita", s > 0 ? X - 0.05 : -X + 0.01, s > 0 ? X - 0.01 : -X + 0.05, 0.004, 0.035, z1, z0); };
      if (s > 0) faixa(0, -C, 3); else { faixa(0, PORTA.z + 1.24, 1); faixa(PORTA.z - 1.24, -C, 2); }
      for (const [i, z] of PZ.entries()) { const x = s * PX, m = PL / 2; for (let k = 0; k < 2; k++) { const y0 = k ? 3.95 : 0.03, y1 = k ? LAJE.y : 3.94; p.caixa("pilar", x - m, x + m, y0, y1, z - m, z + m, i * 5 + k * 2 + (s > 0 ? 11 : 0)); } p.caixa("sombra", x - m + 0.03, x + m - 0.03, 0, 3.96, z - m + 0.03, z + m - 0.03); // duas pedras inteiras por pilar
        p.caixa("latao", s > 0 ? PX + m : -X, s > 0 ? X : -PX - m, 0, 0.005, z - 0.02, z + 0.02); if (s > 0) p.caixa("latao", -PX + m, PX - m, 0, 0.005, z - 0.02, z + 0.02); } // a medida da igualdade: o mesmo filete liga todos
      p.caixa("latao", s * PX - 0.02, s * PX + 0.02, 0, 0.005, -C, 0); }
    p.caixa("tabuas", -X - 0.1, X + 0.1, 0, TOPO, -C - 0.3, -C); p.caixa("travertino", -X, X, TR.y0, TR.y1, -C - 0.02, -C + TR.sai, 6); p.caixa("fita", -X, X, 0.004, 0.035, -C + 0.01, -C + 0.05);
    p.caixa("viga", -LAJE.x, LAJE.x, LAJE.y, LAJE.y1, LAJE.z1, LAJE.z0); teto(p, "ceu", -X - 0.1, X + 0.1, 0.2, -C - 0.2, TOPO);
    paredeDaEntrada(p, "tabuas", -X - 0.1, X + 0.1, TOPO, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
  },
};
