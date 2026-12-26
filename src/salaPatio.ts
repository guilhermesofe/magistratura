// DIREITO TRIBUTÁRIO: Sala 3 · O Pátio da Contrapartida (docs/imagens-tributario/sala-3.jpg): paga-se e recebe-se algo de volta.
// Três plataformas que sobem: o balcão (a taxa), o travertino em degraus (a obra que valoriza) e o filete de latão que sai e volta (o empréstimo).
import { Pedreiro, type V3 } from "./pedreiro";
import { LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, teto, trecho, vaoDaPorta, chaoPlano, type Expositor, type SalaNova } from "./salaModelo";

const X = 7, C = 24, TETO = 7, CEU = 8.4, NIVEL = 0.45, DEG = NIVEL / 3, PISA = 0.42;
const SOBE = [-7.4, -15.2]; // onde começa cada lance de três degraus
const VIGAS = [-4.05, -8.1, -12.0, -15.9, -19.1, -22.3], VG = { h: 0.7, l: 0.6 }, LONG = { x0: 3.45, x1: 3.8 }; // vigas e a longarina na beira da claraboia
const PILAR = { l: 1.1, sai: 0.35 }, PILARES = [VIGAS[1], VIGAS[3], VIGAS[5]];
const PORTA = { z: -18.8, y: 2 * NIVEL };
const BALCAO = { x: 4.75, z: -4.35, w: 1.15, d: 4.5, h: 0.98 };
const PEDESTAIS: Expositor[] = [{ x: 1.7, z: -11.7, w: 2.5, d: 1.5, h: 0.46, y: NIVEL }, { x: 0, z: -20.1, w: 2.1, d: 1.2, h: 0.46, y: 2 * NIVEL }];
const nivel = (z: number) => { const t = (a: number) => Math.min(1, Math.max(0, (a + 0.15 - z) / (3 * PISA))); return NIVEL * (t(SOBE[0]) + t(SOBE[1])); };

const LUZ = `${LUZ_COMUM}
float chaoDaqui(float z) { return ${f(NIVEL)} * (step(z, ${f(SOBE[0] - PISA)}) + step(z, ${f(SOBE[1] - PISA)})); }
float vigas(float z, float s) { float l = 1.0; ${VIGAS.map((z) => `l *= 1.0 - borda(0.47 - abs(z - ${f(z)}), s);`).join(" ")} return l; }
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float alto = max(p.y - chaoDaqui(p.z), 0.0), piso = smoothstep(0.6, 0.9, g.y), dir = step(${f(LONG.x0 + 0.05)}, p.x);
  float ceu = tiraDeCeu(p, n, vec2(5.4, 7.7), 3.2) * mix(1.0, 0.72 + 0.28 * vigas(p.z, 0.5), smoothstep(3.0, 6.5, p.y));
  vec3 total = vec3(1.0, 0.97, 0.92) * ceu * 1.05 + vec3(1.0, 0.92, 0.82) * (0.17 + 0.09 * clamp(-n.y, 0.0, 1.0) + 0.07 * clamp(n.z, 0.0, 1.0));
  total += vec3(1.0, 0.95, 0.88) * 0.75 * smoothstep(6.6, 7.8, p.y) * dir; // o poço da claraboia
  vec3 S = normalize(vec3(-0.36, 0.72, -0.56)), q = p + S * ((6.65 - p.y) / S.y), a = p + S * (max(8.4 - p.y, 0.0) / S.y); // o sol rasante na parede da direita, cortado pelas vigas
  float sol = dir * step(p.y, 7.0) * borda(q.x - ${f(LONG.x1)}, 0.08) * borda(a.x - ${f(LONG.x1)}, 0.25) * vigas(q.z, 0.05) * borda(a.z + ${f(C)}, 0.1) * step(0.35, dot(g, S));
  sol = max(sol, dir * step(7.0, p.y) * step(0.3, dot(g, S)));
  total += vec3(1.0, 0.85, 0.65) * sol * clamp(dot(n, S) * 1.5, 0.0, 1.3) * 1.25;
  float banho = borda(p.x + 2.9, 0.8) * borda(0.2 - p.x, 0.8) * vigas(p.z - 1.2, 0.55); // o claro que a parede devolve ao piso, entre as vigas
  total += vec3(1.0, 0.85, 0.62) * piso * banho * 1.0;
  total *= 1.0 - 0.3 * step(6.98, p.y) * step(g.y, -0.5) * (1.0 - dir); total += vec3(1.0, 0.96, 0.90) * 0.16 * step(0.5, g.z) * step(6.2, p.y) * step(p.y, 7.0) * step(p.z, -1.0); // a laje escurece entre as vigas e a face delas pega o claro
  float naFita = max(borda(-8.65 - p.z, 0.08) * borda(p.z + 15.35, 0.08), borda(-16.45 - p.z, 0.08) * borda(p.z + 21.75, 0.08)) * step(3.0, p.x);
  total += fitaAmbar(max(6.72 - p.x, 0.0), alto, n, -n.x) * naFita * 1.25;
  total *= 1.0 - 0.34 * (1.0 - piso) * (1.0 - naFita) * exp(-alto / 0.45) - 0.4 * piso * (1.0 - naFita) * exp(-max(${f(X)} - abs(p.x), 0.0) / 0.45);
  for (int i = 0; i < 2; i++) { vec4 e = i == 0 ? vec4(1.7, -11.7, 1.25, 0.75) : vec4(0.0, -20.1, 1.05, 0.6); vec2 d = max(abs(p.xz - e.xy) - e.zw, 0.0); total *= 1.0 - 0.55 * piso * exp(-length(d) / 0.22); }
  { vec2 d = max(abs(p.xz - vec2(4.75, -4.35)) - vec2(0.57, 2.25), 0.0); total *= 1.0 - 0.6 * piso * exp(-length(d) / 0.3); }
  return total * 3.14159;
}`;

function pisos(p: Pedreiro) {
  const zs = [0, ...SOBE, -C];
  for (let i = 0; i < 3; i++) { const y = i * NIVEL, z0 = i ? zs[i] - 2 * PISA : 0; chaoPlano(p, "calcario", -X - 0.1, X + 0.1, z0, zs[i + 1], y);
    if (i < 2) for (let k = 0; k < 3; k++) { const z = zs[i + 1] - k * PISA, h = y + (k + 1) * DEG; // degraus largos, de parede a parede
      p.poly("escovado", [[-X, h - DEG, z], [X, h - DEG, z], [X, h - 0.03, z], [-X, h - 0.03, z]], [0, 0, 1], [-X, h - DEG, z], k); p.caixa("escovado", -X, X, h - 0.03, h, z - (k < 2 ? PISA : 0.42), z + 0.025, k + 3); } }
  // o filete de latão sai do pedestal, dá a volta no piso e volta ao mesmo ponto
  const y = 2 * NIVEL, e = 0.035, q = PEDESTAIS[1], zf = q.z + q.d / 2, za = -17.35, zb = -22.6, L = (x0: number, x1: number, z0: number, z1: number) => p.caixa("latao", x0 - e, x1 + e, y, y + 0.005, z1 - e, z0 + e);
  for (const s of [-1, 1]) { L(s * 0.16, s * 0.16, za, zf); L(s * 4.3, s * 4.3, za, zb); L(Math.min(s * 0.16, s * 4.3), Math.max(s * 0.16, s * 4.3), za, za); } L(-4.3, 4.3, zb, zb);
}
function paredes(p: Pedreiro) {
  const m = PILAR.l / 2;
  trecho(p, "tabuas", -1, X, 0, PILARES[0] + m, 0, TETO); trecho(p, "corten", -1, X + 0.08, PILARES[0] - m, PILARES[0] - m - 1.15, 0, TETO, 0.04); trecho(p, "tabuas", -1, X, PILARES[0] - m - 1.15, PILARES[1] + m + 0.8, 0, TETO, 0.12, undefined, 1);
  trecho(p, "corten", -1, X + 0.08, PILARES[1] + m + 0.8, PILARES[1] + m, 0, TETO, 0.04); trecho(p, "tabuas", -1, X, PILARES[1] - m, PILARES[2] + m, 0, TETO, 0.12, PORTA, 2); trecho(p, "tabuas", -1, X, PILARES[2] - m, -C, 0, TETO);
  trecho(p, "tabuas", 1, X, 0, PILARES[0] + m, 0, CEU); trecho(p, "tabuas", 1, X, PILARES[2] - m, -C, 0, CEU);
  for (const s of [-1, 1]) for (const [i, z] of PILARES.entries()) p.caixa("contraforte", s > 0 ? X - PILAR.sai : -X - 0.1, s > 0 ? X + 0.1 : -X + PILAR.sai, 0, s > 0 ? CEU : TETO, z - m, z + m, i + (s > 0 ? 4 : 0));
  for (const [i, [a, b]] of ([[PILARES[0] - m, PILARES[1] + m], [PILARES[1] - m, PILARES[2] + m]] as const).entries()) { // a obra que valoriza: três trechos de travertino, cada um mais alto e mais saliente; por trás, corten e concreto
    const y = (i + 1) * NIVEL, l = (a - b) / 3; trecho(p, "corten", 1, X + 0.06, a, a - 1.15, 0, CEU, 0.06); trecho(p, "tabuas", 1, X, a - 1.15, b + 0.75, 0, CEU, 0.12, undefined, i); trecho(p, "corten", 1, X + 0.06, b + 0.75, b, 0, CEU, 0.06);
    for (let k = 0; k < 3; k++) { const h = y + [4.35, 3.45, 2.55][k], sai = [0.2, 0.15, 0.1][k]; p.caixa("travertino", X - sai, X + 0.05, y + 0.07, h, a - (k + 1) * l, a - k * l, k + i * 3); }
    p.caixa("fita", X - 0.07, X - 0.03, y + 0.012, y + 0.05, b, a); p.caixa("sombra", X - 0.03, X + 0.02, y, y + 0.08, b, a); }
  p.caixa("tabuas", -X - 0.1, X + 0.1, 0, CEU, -C - 0.3, -C);
}
function forro(p: Pedreiro) {
  teto(p, "viga", -X - 0.1, LONG.x0, 0, -C, TETO); p.caixa("viga", LONG.x0, LONG.x1, TETO - 0.5, CEU, -C, 0);
  for (const [i, z] of VIGAS.entries()) p.caixa("viga", -X, X, TETO - VG.h, TETO + 0.02, z - VG.l / 2, z + VG.l / 2, i);
  teto(p, "ceu", LONG.x1 - 0.1, X + 0.2, 0, -C, CEU);
}
function balcao(p: Pedreiro) { // concreto da forma com tampo grosso de latão; a ponta de quem chega é chanfrada
  const { x, z, w, d, h } = BALCAO, a = x - w / 2, b = x + w / 2, k = z - d / 2, t = z + d / 2;
  const planta = (o: number): [number, number][] => [[a + o, k + o], [b - o, k + o], [b - o, t - o], [a + 0.55 + o * 0.5, t - o], [a + o, t - 1.3 - o * 0.5]];
  const corpo = (mat: string, o: number, y0: number, y1: number, tampo: boolean) => { const q = planta(o); q.forEach(([x0, z0], i) => { const [x1, z1] = q[(i + 1) % q.length], n: V3 = [z0 - z1, 0, x1 - x0], fora = (n[0] * ((x0 + x1) / 2 - x) + n[2] * ((z0 + z1) / 2 - z)) < 0 ? ([-n[0], 0, -n[2]] as V3) : n; p.poly(mat, [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], fora, [x0, y0, z0], i); }); if (tampo) p.poly(mat, q.map(([u, v]) => [u, y1, v] as V3), [0, 1, 0]); };
  corpo("sombra", 0.09, 0, 0.08, false); corpo("concreto", 0, 0.07, h - 0.06, false); corpo("sombra", 0.03, h - 0.06, h - 0.045, false); corpo("latao", -0.02, h - 0.045, h, true);
}
export const PATIO: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, gira: 1.26, travertino: [2.17, 1.3, 0],
  piso(x, z, m = 0.42) {
    if (noVao(x, z, X, PORTA.z, m)) return PORTA.y;
    if (z > -m || z < -C + m || Math.abs(x) > X - m || (Math.abs(x) > X - PILAR.sai - m && PILARES.some((q) => Math.abs(z - q) < PILAR.l / 2 + m))) return null;
    if (PEDESTAIS.some((e) => perto(x, z, e)) || perto(x, z, BALCAO)) return null;
    return nivel(z);
  },
  lugares: [
    { x: -X, z: -3.8, nx: 1, y: 0 }, { x: X - 0.2, z: -12, nx: -1, y: NIVEL }, { x: -X, z: -12.35, nx: 1, y: NIVEL }, { x: X - 0.2, z: -19.1, nx: -1, y: 2 * NIVEL },
    { x: 0, z: -C, nx: 0, y: 2 * NIVEL }, { x: -4.6, z: -C, nx: 0, y: 2 * NIVEL }, { x: 4.6, z: -C, nx: 0, y: 2 * NIVEL }, { x: -4.1, z: 0, nx: 0, y: 0 }, { x: 4.1, z: 0, nx: 0, y: 0 }, { x: X, z: -4.6, nx: -1, y: 0 },
  ].map((l) => ({ ...l, nz: l.nx ? 0 : l.z ? 1 : -1, deita: 0, luz: [l.x - (l.nx ? Math.sign(l.x) * 3.2 : 0), TETO - VG.h, l.z + (l.nx ? 0 : l.z ? 3 : -3)] as V3, forca: 60, alcance: 11 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(); pisos(p); paredes(p); forro(p); balcao(p); paredeDaEntrada(p, "tabuas", -X - 0.1, X + 0.1, CEU, !op.primeira); vaoDaPorta(p, X, PORTA.y, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
  },
};
