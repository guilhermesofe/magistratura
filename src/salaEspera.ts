// DIREITO TRIBUTÁRIO: Sala 6 · A Galeria da Espera (docs/imagens-tributario/sala-6.jpg): o tempo entre a lei e a cobrança, e a estrada livre.
// Quatro pórticos de concreto; entre eles, faixas de céu. O último intervalo é bem mais comprido. No meio, a estrada até a janela do cânion.
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, janela, LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, SOMBRA_DE_CAIXA, teto, trecho, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 5, C = 34, TETO = 6.5, CEU = 7.5, FENDA = 2.3; // FENDA: meia-largura do céu
const PORT = [-7.4, -14.4, -21.2, -32.6], PT = { sai: 1, e: 1, viga: 5.35 }; // pórticos: meio, quanto saem da parede, espessura e a face de baixo da viga
const PORTA = { z: -30.6, y: 0 }, JAN = 1.3, VIA = 1.1;
const PEDESTAIS: Expositor[] = [{ x: -2.75, z: -5.35, w: 1.35, d: 2, h: 0.46 }, { x: 2.6, z: -17.9, w: 1.4, d: 2, h: 0.46 }];
const VAOS: [number, number][] = [0, ...PORT].map((z, i) => [i ? z - PT.e / 2 : 0, i < 4 ? PORT[i] + PT.e / 2 : -C] as [number, number]).filter(([a, b]) => a - b > 1.5);

const LUZ = `${LUZ_COMUM}${SOMBRA_DE_CAIXA}
const vec3 S = vec3(-0.640, 0.620, -0.454);
float foraDosPorticos(float z, float s) { return ${PORT.map((z) => `borda(abs(z - ${f(z)}) - ${f(PT.e / 2)}, s)`).join(" * ")}; }
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), piso = smoothstep(0.6, 0.9, g.y), rit = foraDosPorticos(p.z, 0.9);
  float ceu = tiraDeCeu(p, n, vec2(0.0, ${f(TETO + 0.6)}), 4.4) * mix(0.62, 1.0, rit) + 0.16 * abs(n.z) * smoothstep(1.5, 5.5, p.y);
  vec3 total = vec3(0.98, 0.98, 0.95) * ceu * 0.95 + vec3(1.0, 0.92, 0.82) * (0.17 + 0.08 * clamp(-n.y, 0.0, 1.0) + 0.05 * clamp(n.z, 0.0, 1.0));
  total += vec3(1.0, 0.98, 0.93) * 0.85 * smoothstep(${f(TETO - 0.03)}, ${f(TETO + 0.35)}, p.y) * step(ax, ${f(FENDA + 0.05)});
  vec3 q = p + S * ((${f(TETO)} - p.y) / S.y), a = p + S * (max(${f(CEU)} - p.y, 0.0) / S.y); // o sol pela fenda, cortado pelos pórticos
  float sol = borda(${f(FENDA)} - abs(q.x), 0.06) * borda(${f(FENDA)} - abs(a.x), 0.1) * foraDosPorticos(q.z, 0.05) * borda(a.z + ${f(C)}, 0.1) * step(p.y, ${f(TETO)}) * step(0.02, dot(g, S));
  if (sol > 0.01) { ${PORT.map((z) => `sol *= 1.0 - tapa(p, S, vec3(${f(X - PT.sai / 2)}, 3.2, ${f(z)}), vec3(${f(PT.sai / 2)}, 3.3, ${f(PT.e / 2)}));`).join(" ")} }
  total += vec3(1.0, 0.87, 0.67) * 1.35 * sol * clamp(dot(n, S) * 1.45, 0.0, 1.2);
  total += vec3(1.0, 0.89, 0.72) * 0.55 * piso * borda(p.x - 1.7 - 0.5 * (p.z + 34.0) / 34.0, 0.9) * foraDosPorticos(p.z - 1.6 + 0.5 * p.x, 0.35); // o claro no piso da direita
  vec3 v = vec3(clamp(p.x, -0.9, 0.9), clamp(p.y, 0.4, 4.8), ${f(-C)}) - p; float d = length(v); total += vec3(1.0, 0.88, 0.70) * 1.3 * exp(-d / 6.0) * clamp(dot(n, v / max(d, 0.01)) + 0.15, 0.0, 1.0);
  float naFita = step(3.0, ax) * foraDosPorticos(p.z, 0.06) * (1.0 - step(p.x, 0.0) * borda(0.98 - abs(p.z - ${f(PORTA.z)}), 0.05));
  total += fitaAmbar(max(${f(X - 0.04)} - ax, 0.0), max(p.y, 0.0), n, -n.x * sign(p.x)) * naFita * 1.4;
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * exp(-max(p.y, 0.0) / 0.45);
  if (piso > 0.5) { ${PEDESTAIS.map((e) => `total *= 1.0 - 0.55 * exp(-length(max(abs(p.xz - vec2(${f(e.x)}, ${f(e.z)})) - vec2(${f(e.w / 2)}, ${f(e.d / 2)}), 0.0)) / 0.22);`).join(" ")}
    ${PORT.map((z) => `total *= 1.0 - 0.4 * exp(-length(max(abs(vec2(ax - ${f(X - PT.sai / 2)}, p.z - ${f(z)})) - ${f(PT.e / 2)}, 0.0)) / 0.3);`).join(" ")} }
  if (p.z < -33.9) total *= 0.72; // a parede da janela fica na sombra, como na imagem
  return total * 3.14159;
}`;
export const ESPERA: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, gira: 0.94, travertino: [3.1, 1.3, 0], janela: { olha: 0.62, meio: 2.7, abre: [0.13, 0.13] },
  piso(x, z, m = 0.42) {
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + m || Math.abs(x) > X - m || PEDESTAIS.some((e) => perto(x, z, e)) || PORT.some((q) => Math.abs(z - q) < PT.e / 2 + m && Math.abs(x) > X - PT.sai - m)) return null; return 0;
  },
  lugares: [
    { x: X, z: -10.9, nx: -1 }, { x: -X, z: -10.9, nx: 1 }, { x: X, z: -17.8, nx: -1 }, { x: -X, z: -17.8, nx: 1 }, { x: X, z: -24.5, nx: -1 }, { x: -X, z: -24.4, nx: 1 }, { x: X, z: -29, nx: -1 }, { x: -X, z: -4.2, nx: 1 }, { x: X, z: -4.2, nx: -1 }, { x: 3.1, z: 0, nx: 0 }, { x: -3.1, z: 0, nx: 0 },
  ].map((l) => ({ ...l, y: 0, nz: l.nx ? 0 : -1, deita: 0, luz: [l.x - (l.nx ? Math.sign(l.x) * 2.9 : 0), TETO, l.nx ? l.z : -2.8] as V3, forca: 55, alcance: 10 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(); chaoPlano(p, "calcario", -X - 0.1, -VIA, 0, -C); chaoPlano(p, "calcario", VIA, X + 0.1, 0, -C); chaoPlano(p, "escovado", -VIA, VIA, 0, -C); chaoPlano(p, "escovado", -JAN, JAN, -C, -C - 0.3);
    for (const s of [-1, 1]) { p.caixa("latao", s * VIA - 0.035, s * VIA + 0.035, 0, 0.006, -C, 0);
      for (const [i, [a, b]] of VAOS.entries()) { const w = i === VAOS.length - 1 ? -C : b; trecho(p, "travertino", s, X, a, w, 0, TETO, 0.12, PORTA, i + (s > 0 ? 6 : 0));
        const fita = (z0: number, z1: number) => p.caixa("fita", s > 0 ? X - 0.05 : -X + 0.01, s > 0 ? X - 0.01 : -X + 0.05, 0.004, 0.035, z1, z0); if (s < 0 && PORTA.z < a && PORTA.z > b) { fita(a, PORTA.z + 1); fita(PORTA.z - 1, b); } else fita(a, b); }
      for (const z of PORT) p.caixa("coluna", s > 0 ? X - PT.sai : -X - 0.1, s > 0 ? X + 0.1 : -X + PT.sai, 0, TETO, z - PT.e / 2, z + PT.e / 2); }
    for (const [i, z] of PORT.entries()) p.caixa("coluna", -X + PT.sai, X - PT.sai, PT.viga, i < 3 ? CEU : TETO + 0.02, z - PT.e / 2, z + PT.e / 2);
    for (const [i, [a, b0]] of VAOS.entries()) for (const s of [-1, 1]) { const b = i === VAOS.length - 1 ? -C : b0; teto(p, "viga", s > 0 ? FENDA : -X - 0.1, s > 0 ? X + 0.1 : -FENDA, a, b, TETO); p.poly("quadro", [[s * FENDA, TETO, a], [s * FENDA, TETO, b], [s * FENDA, CEU, b], [s * FENDA, CEU, a]], [-s, 0, 0]); }
    teto(p, "ceu", -FENDA - 0.1, FENDA + 0.1, 0.1, -C, CEU);
    p.caixa("tabuas", -X - 0.1, -JAN, 0, CEU, -C - 0.4, -C); p.caixa("tabuas", JAN, X + 0.1, 0, CEU, -C - 0.4, -C, 2); p.caixa("tabuas", -JAN, JAN, PT.viga, CEU, -C - 0.4, -C); janela(p, -JAN, JAN, 0, PT.viga, -C - 0.3);
    paredeDaEntrada(p, "tabuas", -X - 0.1, X + 0.1, CEU, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
  },
};
