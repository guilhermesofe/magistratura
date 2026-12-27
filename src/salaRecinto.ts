// DIREITO TRIBUTÁRIO: Sala 7 · O Recinto Intocável (docs/imagens-tributario/sala-7.jpg): um lugar onde o tributo não entra.
// Quatro paredes de travertino claro, separadas nos cantos por fendas de luz, sobre um degrau, com um fosso de seixos em volta e uma laje só para entrar.
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, ralo, teto, trecho, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 8.5, C = 19, TETO = 8.4, CEU = 10, MZ = -11.3; // MZ: meio do recinto
const R = { fora: 3, e: 0.42, frente: 2.32, alto: 5.3, porta: 0.92, portaH: 3.15 }, BASE = { l: 3.65, y: 0.28 }, FOSSO = { l: 5.15, y: -0.22 }, LAJE = 1.1; // recinto, degrau, fosso e a laje de entrada
const FURO = 2.35, FENDAS = [-3.2, -13.3], FL = 0.42; // abertura do teto; rasgos verticais das paredes de ardósia
const PORTA = { z: -15.95, y: 0 };
const PEDESTAIS: Expositor[] = [-1, 1].map((s) => ({ x: s * 6.95, z: -7.4, w: 1.25, d: 2.2, h: 0.46 }));

const LUZ = `${LUZ_COMUM}
const vec3 S = vec3(-0.300, 0.860, -0.410);
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  vec2 c = vec2(p.x, p.z - ${f(MZ)}); float ax = abs(p.x), m = max(abs(c.x), abs(c.y)), piso = smoothstep(0.6, 0.9, g.y);
  float dentro = borda(${f(R.fora - 0.1)} - m, 0.05); // dentro do recinto (as faces de dentro)
  if (m < ${f(R.fora + 0.02)} && g.y < 0.5) dentro = step(dot(g.xz, c), 0.0) * step(p.y, ${f(R.alto)});
  vec4 furo = vec4(${f(-FURO)}, ${f(FURO)}, ${f(MZ - FURO)}, ${f(MZ + FURO)});
  float ceu = mancha(p, n, furo, ${f(TETO + 0.3)}), livre = mix(mix(0.62, 1.0, smoothstep(4.0, 7.5, p.y)), 1.0, dentro);
  vec3 total = vec3(1.0, 0.98, 0.94) * ceu * livre * 2.6 + vec3(1.0, 0.92, 0.82) * (0.30 + 0.08 * clamp(-n.y, 0.0, 1.0) + 0.07 * clamp(n.z, 0.0, 1.0)) + vec3(1.0, 0.90, 0.74) * dentro * 0.75;
  total += vec3(1.0, 0.98, 0.94) * 0.95 * smoothstep(${f(TETO - 0.03)}, ${f(TETO + 0.4)}, p.y) * step(m, ${f(FURO + 0.05)});
  if (m < ${f(R.fora + 0.05)} && dentro < 0.5) total += vec3(1.0, 0.95, 0.86) * 0.16; // a face de fora do recinto recebe o claro da sala
  vec3 q = p + S * ((${f(TETO)} - p.y) / S.y), a = p + S * (max(${f(CEU)} - p.y, 0.0) / S.y);
  float sol = borda(q.x - furo.x, 0.08) * borda(furo.y - q.x, 0.08) * borda(q.z - furo.z, 0.08) * borda(furo.w - q.z, 0.08) * borda(a.x - furo.x, 0.12) * borda(a.z - furo.z, 0.12) * step(0.02, dot(g, S)) * max(dentro, step(${f(TETO)}, p.y));
  total += vec3(1.0, 0.89, 0.72) * 1.2 * sol * clamp(dot(n, S) * 1.4, 0.0, 1.2);
  vec2 canto = abs(c) - vec2(${f((R.frente + R.fora - R.e) / 2)}, ${f(R.fora - R.e / 2)}); // as fendas de luz nos cantos: acendem de baixo para cima
  float perto = exp(-length(canto) / 0.42) * step(p.y, ${f(R.alto + 0.05)}) * step(0.05, p.y) * step(m, ${f(R.fora + 0.02)}) * abs(g.x); total *= 1.0 - 0.6 * perto; total += vec3(1.0, 0.64, 0.32) * perto * (0.7 + 1.9 * exp(-p.y / 1.3));
  float naFita = step(${f(FOSSO.l + 0.3)}, max(ax, abs(c.y))) * (1.0 - step(p.x, 0.0) * borda(0.98 - abs(p.z - ${f(PORTA.z)}), 0.05) * step(6.0, ax)), lado = ${f(X - 0.04)} - ax, fim = p.z + ${f(C - 0.04)};
  total += (lado < fim ? fitaAmbar(max(lado, 0.0), max(p.y, 0.0), n, -n.x * sign(p.x)) : fitaAmbar(max(fim, 0.0), max(p.y, 0.0), n, n.z)) * naFita * 1.9 * (1.0 - step(-0.35, p.z));
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * exp(-abs(p.y) / 0.4);
  if (p.y < -0.02) total *= 1.1 + 0.9 * smoothstep(0.0, 0.5, min(m - ${f(BASE.l)}, ${f(FOSSO.l)} - m) * 2.0); // o fosso escurece junto das bordas
  if (ax > ${f(X + 0.02)} && min(abs(p.z - ${f(FENDAS[0])}), abs(p.z - ${f(FENDAS[1])})) < ${f(FL / 2 + 0.02)}) total *= 0.45;
  if (piso > 0.5) total *= 1.0 - 0.55 * exp(-length(max(abs(vec2(ax - 6.95, p.z + 7.4)) - vec2(0.62, 1.1), 0.0)) / 0.22);
  return total * 3.14159;
}`;
const sobe = (z: number) => Math.min(1, Math.max(0, (MZ + FOSSO.l + 0.15 - z) / (FOSSO.l - BASE.l + 0.3))) * BASE.y;
export const RECINTO: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, gira: 1.26, travertino: [2.1, 0.98, 1],
  piso(x, z, m = 0.42) {
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + m || Math.abs(x) > X - m || PEDESTAIS.some((e) => perto(x, z, e))) return null;
    const dx = Math.abs(x), dz = Math.abs(z - MZ), k = 0.3; if (Math.max(dx, dz) > FOSSO.l + 0.12) return 0;
    if (dx < LAJE - 0.12 && z > MZ + R.fora + k) return sobe(z); // a laje de entrada
    if (dx < R.porta - k + 0.05 && z > MZ - 0.1 && z <= MZ + R.fora + k) return BASE.y; // a porta do recinto
    return dx < R.fora - R.e - k && dz < R.fora - R.e - k ? BASE.y : null; // dentro; o fosso não se pisa
  },
  lugares: [
    { x: 0, z: -C, nx: 0, y: 0 }, { x: X, z: -10.6, nx: -1, y: 0 }, { x: -X, z: -10.6, nx: 1, y: 0 }, { x: R.fora - R.e, z: MZ, nx: -1, y: BASE.y }, { x: -R.fora + R.e, z: MZ, nx: 1, y: BASE.y }, { x: X, z: -16, nx: -1, y: 0 },
    { x: -5.2, z: -C, nx: 0, y: 0 }, { x: 5.2, z: -C, nx: 0, y: 0 }, { x: -4.9, z: 0, nx: 0, y: 0 }, { x: 4.9, z: 0, nx: 0, y: 0 },
  ].map((l) => ({ ...l, nz: l.nx ? 0 : l.z ? 1 : -1, deita: 0, luz: [l.x - (l.nx ? Math.sign(l.x) * (l.y ? 2.4 : 3) : 0), TETO, l.z + (l.nx ? 0 : l.z ? 2.6 : -2.8)] as V3, forca: 90, alcance: 13 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(), F = FOSSO.l, B = BASE.l, z0 = MZ + F, z1 = MZ - F;
    chaoPlano(p, "calcario", -X - 0.1, X + 0.1, 0, z0); chaoPlano(p, "calcario", -X - 0.1, X + 0.1, z1, -C); chaoPlano(p, "calcario", -X - 0.1, -F, z0, z1); chaoPlano(p, "calcario", F, X + 0.1, z0, z1); chaoPlano(p, "seixo", -F, F, z0, z1, FOSSO.y);
    for (const s of [-1, 1]) { p.poly("quadro", [[s * F, FOSSO.y, z0], [s * F, FOSSO.y, z1], [s * F, 0, z1], [s * F, 0, z0]], [-s, 0, 0]); const z = MZ + s * F; p.poly("quadro", [[-F, FOSSO.y, z], [F, FOSSO.y, z], [F, 0, z], [-F, 0, z]], [0, 0, -s]);
      p.caixa("latao", s * (F + 0.2) - 0.018, s * (F + 0.2) + 0.018, 0, 0.005, z1 - 0.2, z0 + 0.2); p.caixa("latao", -F - 0.2, F + 0.2, 0, 0.005, z + s * 0.2 - 0.018, z + s * 0.2 + 0.018); }
    p.caixa("escovado", -B, B, FOSSO.y, BASE.y, MZ - B, MZ + B); chaoPlano(p, "calcario", -R.fora, R.fora, MZ + R.fora, MZ - R.fora, BASE.y + 0.004);
    { const a = z0 + 0.3, b = MZ + B - 0.05, y = BASE.y + 0.012; p.poly("concretoLiso", [[-LAJE, 0.012, a], [LAJE, 0.012, a], [LAJE, y, b], [-LAJE, y, b]], [0, 1, 0]); for (const s of [-1, 1]) p.poly("concretoLiso", [[s * LAJE, -0.08, a], [s * LAJE, y - 0.12, b], [s * LAJE, y, b], [s * LAJE, 0.012, a]], [s, 0, 0]); } // a laje de entrada, quase plana
    for (const s of [-1, 1]) { // as quatro paredes do recinto, soltas umas das outras
      p.caixa("travertino", s > 0 ? R.fora - R.e : -R.fora, s > 0 ? R.fora : -R.fora + R.e, BASE.y, R.alto, MZ - R.fora, MZ + R.fora, s + 2);
      const a = MZ + s * R.fora, b = a - s * R.e, q = (x0: number, x1: number, y0: number, y1: number) => [[a, s], [b, -s]].forEach(([z, n]) => p.poly("travertino", [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, n], [-R.frente * n, BASE.y, z], s + 7));
      q(-R.frente, -R.porta, BASE.y, R.alto); q(R.porta, R.frente, BASE.y, R.alto); q(-R.porta, R.porta, R.portaH, R.alto);
      for (const t of [-1, 1]) { p.poly("travertino", [[t * R.frente, BASE.y, a], [t * R.frente, BASE.y, b], [t * R.frente, R.alto, b], [t * R.frente, R.alto, a]], [t, 0, 0]); p.poly("travertino", [[t * R.porta, BASE.y, a], [t * R.porta, BASE.y, b], [t * R.porta, R.portaH, b], [t * R.porta, R.portaH, a]], [-t, 0, 0]); }
      p.poly("travertino", [[-R.porta, R.portaH, a], [R.porta, R.portaH, a], [R.porta, R.portaH, b], [-R.porta, R.portaH, b]], [0, -1, 0]); p.poly("travertino", [[-R.frente, R.alto, a], [R.frente, R.alto, a], [R.frente, R.alto, b], [-R.frente, R.alto, b]], [0, 1, 0]);
      for (const t of [-1, 1]) p.caixa("fita", t * ((R.frente + R.fora - R.e) / 2) - 0.05, t * ((R.frente + R.fora - R.e) / 2) + 0.05, BASE.y, BASE.y + 0.03, Math.min(a, b) + 0.12, Math.max(a, b) - 0.12); }
    for (const s of [-1, 1]) { let a = 0; for (const [i, z] of [...FENDAS, null].entries()) { const b = z === null ? -C : z + FL / 2; trecho(p, "muralha", s, X, a, b, 0, TETO, z === null ? 0.12 : 0.3, PORTA, i + (s > 0 ? 3 : 0));
        const fita = (z0: number, z1: number) => p.caixa("fita", s > 0 ? X - 0.05 : -X + 0.01, s > 0 ? X - 0.01 : -X + 0.05, 0.004, 0.035, z1, z0); if (z === null && s < 0) { fita(a - 0.1, PORTA.z + 1); fita(PORTA.z - 1, b); } else fita(a - 0.1, b + 0.1);
        if (z === null) break; const ra = [s * (X + 0.09), s * (X + 0.3)].sort((m, n) => m - n); ralo(p, ra[0], ra[1], z - FL / 2, z + FL / 2); trecho(p, "muralha", s, X + 0.3, z + FL / 2, z - FL / 2, 0, TETO, 0.05, undefined, i + 8); p.poly("muralha", [[s * X, 0, z - FL / 2], [s * (X + 0.35), 0, z - FL / 2], [s * (X + 0.35), TETO, z - FL / 2], [s * X, TETO, z - FL / 2]], [0, 0, 1]); a = z - FL / 2; } }
    p.caixa("muralha", -X - 0.1, X + 0.1, 0, TETO, -C - 0.3, -C, 4); p.caixa("fita", -X, X, 0.004, 0.035, -C + 0.01, -C + 0.05);
    const a = MZ + FURO, b = MZ - FURO; teto(p, "viga", -X - 0.4, X + 0.4, 0, a, TETO); teto(p, "viga", -X - 0.4, X + 0.4, b, -C, TETO); teto(p, "viga", -X - 0.4, -FURO, a, b, TETO); teto(p, "viga", FURO, X + 0.4, a, b, TETO);
    for (const s of [-1, 1]) { p.poly("quadro", [[s * FURO, TETO, a], [s * FURO, TETO, b], [s * FURO, CEU, b], [s * FURO, CEU, a]], [-s, 0, 0]); const z = MZ + s * FURO; p.poly("quadro", [[-FURO, TETO, z], [FURO, TETO, z], [FURO, CEU, z], [-FURO, CEU, z]], [0, 0, -s]); } teto(p, "ceu", -FURO, FURO, a, b, CEU);
    paredeDaEntrada(p, "muralha", -X - 0.4, X + 0.4, TETO, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
  },
};
