// DIREITO TRIBUTÁRIO: Sala 9 · A Fenda da Incidência (docs/imagens-tributario/sala-9.jpg): a lei em cima, o fato embaixo; onde se encontram, passa a luz.
// Um bloco de concreto desce do teto sobre um bloco de ardósia. Entre os dois sobra uma fenda, e o sol de um rasgo no travertino atravessa por ela.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, SOMBRA_DE_CAIXA, teto, trecho, VAO, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 7.5, C = 26, TETO = 8.6, CEU = 9.5;
const BL = { m: 2.1, z: -10.4, y0: 1.5, y1: 2.24 }, FURO = 2.75; // os dois blocos: meia-largura, meio, topo da ardósia e pé do concreto; abertura do teto em volta
const FAIXAS = [-5.6, -14.2, -24.6], FW = 0.95, FS = 0.09; // ardósia em pé na parede de concreto
const PORTA = { z: -22.6, y: 0 };
const RASGO = { m: 0.65, y0: 0.9, y1: 4.6, fundo: 0.75 }, SOL: V3 = [0.9222, 0.0553, -0.3828], RZ = BL.z + (X * SOL[2]) / SOL[0]; // rasgo da direita: a reta do sol passa pelo meio da fenda
const PEDESTAIS: Expositor[] = [{ x: -3.1, z: -5.2, w: 2.3, d: 1.7, h: 0.42 }, { x: 3.6, z: -5.9, w: 2.1, d: 1.5, h: 0.42 }, { x: 4.6, z: -19.4, w: 1.6, d: 1.3, h: 0.42 }];

/** Quanto do sol do rasgo chega em p: tem de entrar pelo rasgo e não bater em nenhum dos dois blocos. */
const RAIO = `${SOMBRA_DE_CAIXA}
const vec3 S = vec3(${SOL.map((v) => v.toFixed(4)).join(", ")});
float doRasgo(vec3 p) { vec3 q = p + S * ((${f(X)} - p.x) / S.x); float s = 0.03 + 0.02 * (${f(X)} - p.x);
  return borda(${f(RASGO.m)} - abs(q.z - ${f(RZ)}), s) * borda(q.y - ${f(RASGO.y0)}, s) * borda(${f(RASGO.y1)} - q.y, s * 1.6)
    * (1.0 - tapa(p, S, vec3(0.0, ${f(BL.y0 / 2)}, ${f(BL.z)}), vec3(${f(BL.m)}, ${f(BL.y0 / 2)}, ${f(BL.m)}))) * (1.0 - tapa(p, S, vec3(0.0, ${f((BL.y1 + CEU) / 2)}, ${f(BL.z)}), vec3(${f(BL.m)}, ${f((CEU - BL.y1) / 2)}, ${f(BL.m)}))); }`;
const LUZ = `${LUZ_COMUM}${RAIO}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), piso = smoothstep(0.6, 0.9, g.y); vec2 c = vec2(p.x, p.z - ${f(BL.z)}); float m = max(abs(c.x), abs(c.y)); vec2 ds = max(abs(c) - ${f(BL.m)}, 0.0); float longe = length(ds);
  float noBloco = step(m, ${f(BL.m + 0.03)}) * step(0.02, p.y), naFenda = noBloco * step(${f(BL.y0 - 0.02)}, p.y) * step(p.y, ${f(BL.y1 + 0.3)}) * step(0.5, abs(g.y));
  float ceu = mancha(p, n, vec4(${f(-FURO)}, ${f(FURO)}, ${f(BL.z - FURO)}, ${f(BL.z + FURO)}), ${f(TETO + 0.3)}) * 0.8; // o céu em volta do bloco
  vec3 total = vec3(1.0, 0.98, 0.94) * ceu * 1.5 + vec3(1.0, 0.96, 0.90) * (0.35 + 0.09 * clamp(-n.y, 0.0, 1.0) + 0.12 * clamp(n.z, 0.0, 1.0) + 0.05 * clamp(n.x, 0.0, 1.0));
  if (noBloco > 0.5) total += vec3(0.98, 0.98, 0.95) * 0.85 * smoothstep(5.0, ${f(TETO + 0.2)}, p.y) * step(abs(g.y), 0.4); // o bloco de cima recebe o céu que corre nele
  total += vec3(1.0, 0.98, 0.94) * 0.9 * smoothstep(${f(TETO - 0.03)}, ${f(TETO + 0.4)}, p.y) * step(m, ${f(FURO + 0.05)});
  total += vec3(1.0, 0.72, 0.38) * 1.15 * doRasgo(p) * step(0.0, dot(g, S)) * clamp(dot(n, S) * 1.5 + 0.12, 0.0, 1.3) * (naFenda > 0.5 ? 0.0 : 1.0);
  vec3 r = vec3(${f(X - 0.1)}, clamp(p.y, ${f(RASGO.y0)}, ${f(RASGO.y1)}), ${f(RZ)}) - p; float d = length(r); total += vec3(1.0, 0.76, 0.46) * 0.7 * clamp(dot(n, r / max(d, 0.01)) + 0.25, 0.0, 1.0) / (0.7 + d * d * 0.55) * step(ax, ${f(X + 0.02)}); // o claro em volta do rasgo
  if (p.x > ${f(X + 0.01)}) total = total * 0.5 + vec3(1.0, 0.76, 0.44) * 1.5 * smoothstep(${f(RASGO.y1 + 1.5)}, ${f(RASGO.y1 - 0.6)}, p.y); // dentro do rasgo
  if (naFenda > 0.5) total = vec3(1.0, 0.72, 0.38) * (g.y > 0.0 ? 1.0 : 1.5) * (0.55 + 0.8 * smoothstep(1.0, 2.1, m)); // a fenda: âmbar escondido
  total += vec3(1.0, 0.70, 0.38) * 0.75 * noBloco * step(abs(g.y), 0.4) * exp(-min(abs(p.y - ${f(BL.y1)}), abs(p.y - ${f(BL.y0)})) / 0.14);
  float naFita = smoothstep(${f(X - 3.4)}, ${f(X - 0.9)}, ax) * step(p.z, -0.05) * (1.0 - step(p.x, 0.0) * borda(${f(VAO.L / 2 + 0.03)} - abs(p.z - ${f(PORTA.z)}), 0.05)); ${FAIXAS.map((z) => `naFita *= 1.0 - step(p.x, 0.0) * borda(${f(FW / 2)} - abs(p.z - ${f(z)}), 0.05);`).join(" ")} naFita *= 1.0 - step(0.0, p.x) * borda(${f(RASGO.m)} - abs(p.z - ${f(RZ)}), 0.05);
  total += fitaAmbar(max(${f(X - 0.04)} - ax, 0.0), max(p.y, 0.0), n, -n.x * sign(p.x)) * naFita * 1.7 + fitaAmbar(max(p.z + ${f(C - 0.04)}, 0.0), max(p.y, 0.0), n, n.z) * 1.1 * borda(-p.z - 20.0, 1.5);
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * (1.0 - noBloco) * exp(-max(p.y, 0.0) / 0.4);
  if (piso > 0.5 && p.y < 0.1) { total *= 1.0 - 0.6 * exp(-longe / 0.45); ${PEDESTAIS.map((e) => `total *= 1.0 - 0.55 * exp(-length(max(abs(p.xz - vec2(${f(e.x)}, ${f(e.z)})) - vec2(${f(e.w / 2)}, ${f(e.d / 2)}), 0.0)) / 0.22);`).join(" ")} }
  if (abs(g.y) < 0.4 && p.y < 0.4 && ax < 5.6 && noBloco < 0.5 && p.z < -0.5 && p.z > ${f(-C + 0.5)}) total *= 0.62; // os lados dos pedestais
  return total * 3.14159;
}`;
/** O feixe de luz no ar: folhas finas na direção do sol, acesas só onde ele passa de verdade. */
function raio(paraSala: { value: THREE.Matrix4 }) {
  return new THREE.ShaderMaterial({ uniforms: { paraSala }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `uniform mat4 paraSala; varying vec3 p; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = (paraSala * w).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 p; ${LUZ_COMUM}${RAIO}
void main() { float anda = ${f(X)} - p.x, beira = p.y - ${f(RASGO.y0)} + anda * 0.06; float a = doRasgo(p) * exp(-anda / 7.5) * smoothstep(-0.1, 1.1, beira) * smoothstep(${f(RASGO.y1 - RASGO.y0 + 0.1)}, 1.6, beira); gl_FragColor = vec4(vec3(1.0, 0.72, 0.38) * a * 0.25, 1.0);
}` });
}
export const FENDA: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, gira: 1.26, veioCorrido: true, travertino: [2.4, 2.1, 0], raio,
  piso(x, z, m = 0.42) {
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + m || Math.abs(x) > X - m || PEDESTAIS.some((e) => perto(x, z, e)) || perto(x, z, { x: 0, z: BL.z, w: 2 * BL.m, d: 2 * BL.m })) return null; return 0;
  },
  lugares: [
    { x: X, z: -7.6, nx: -1 }, { x: -X, z: -9.9, nx: 1 }, { x: X, z: -17.6, nx: -1 }, { x: -X, z: -18.3, nx: 1 }, { x: 0, z: -C, nx: 0 }, { x: X, z: -2.9, nx: -1 }, { x: -X, z: -2.6, nx: 1 }, { x: X, z: -22.4, nx: -1 },
    { x: 4.9, z: -C, nx: 0 }, { x: -4.7, z: -C, nx: 0 }, { x: -4.4, z: 0, nx: 0 }, { x: 4.4, z: 0, nx: 0 },
  ].map((l) => ({ ...l, y: 0, nz: l.nx ? 0 : l.z ? 1 : -1, deita: 0, luz: [l.nx ? l.x - Math.sign(l.x) * 3 : l.x, TETO, l.nx ? l.z : l.z ? l.z + 2.8 : -2.8] as V3, forca: 85, alcance: 13 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(), { m, z: zb, y0, y1 } = BL; chaoPlano(p, "calcario", -X - 0.1, X + RASGO.fundo, 0, -C);
    // os dois blocos, cada um em duas pedras com a junta no meio
    for (const s of [0, 1]) { const a = s ? 0 : -m, b = s ? m : 0; p.caixa("xisto", a, b, 0, y0, zb - m, zb + m, s * 3 + 2); p.caixa("coluna", a, b, y1, CEU, zb - m, zb + m, s * 2); }
    const o = 0.32; p.caixa("latao", -m + o, m - o, y0, y0 + 0.012, zb - m + o, zb + m - o); // tampo de latão, na fenda
    for (const s of [-1, 1]) { const u = m - o; p.caixa("fita", s * u - 0.02, s * u + 0.02, y1 - 0.03, y1, zb - u, zb + u); p.caixa("fita", -u, u, y1 - 0.03, y1, zb + s * u - 0.02, zb + s * u + 0.02); }
    // esquerda: concreto de fôrma e três faixas de ardósia
    let a = 0; const fita = (s: number, z0: number, z1: number) => p.caixa("fita", s > 0 ? X - 0.05 : -X + 0.01, s > 0 ? X - 0.01 : -X + 0.05, 0.004, 0.035, z1, z0);
    for (const [i, z] of [...FAIXAS, null].entries()) { const b = z === null ? -C : z + FW / 2; trecho(p, "tabuas", -1, X, a, b, 0, TETO, 0.12, PORTA, i); if (PORTA.z < a && PORTA.z > b) { fita(-1, a, PORTA.z + 1); fita(-1, PORTA.z - 1, b); } else fita(-1, a, b);
      if (z === null) break; p.caixa("pilar", -X - 0.1, -X + FS, 0, TETO, z - FW / 2, z + FW / 2, i * 2 + 1); a = z - FW / 2; }
    p.caixa("corten", -X + 0.1, -X + 0.15, PORTA.y + VAO.H + 0.04, PORTA.y + VAO.H + 0.2, PORTA.z - 1.2, PORTA.z + 2.9); // o trilho da porta de correr
    // direita: travertino, com o rasgo do sol
    const r0 = RZ + RASGO.m, r1 = RZ - RASGO.m, F = X + RASGO.fundo; trecho(p, "travertino", 1, X, 0, r0, 0, TETO, RASGO.fundo, undefined, 1); trecho(p, "travertino", 1, X, r1, -C, 0, TETO, RASGO.fundo, undefined, 4); fita(1, 0, r0); fita(1, r1, -C);
    p.poly("travertino", [[F, 0, r0], [F, 0, r1], [F, TETO, r1], [F, TETO, r0]], [-1, 0, 0]); p.poly("claro", [[F - 0.01, RASGO.y0, r0], [F - 0.01, RASGO.y0, r1], [F - 0.01, RASGO.y1, r1], [F - 0.01, RASGO.y1, r0]], [-1, 0, 0]);
    p.caixa("tabuas", -X - 0.1, X + 0.1, 0, TETO, -C - 0.3, -C, 3); p.caixa("fita", -X, X, 0.004, 0.035, -C + 0.01, -C + 0.05);
    for (const z of [zb + m + 0.35, -3.3]) p.caixa("latao", -X, X, 0, 0.005, z - 0.026, z + 0.026); // o filete cruza a sala e liga os dois lados
    for (const s of [-1, 1]) p.caixa("latao", s > 0 ? m : -X, s > 0 ? X : -m, 0, 0.005, zb - 0.018, zb + 0.018); // e passa por baixo do bloco
    const c = zb + FURO, d = zb - FURO, W = X + 0.8; teto(p, "viga", -W, W, 0, c, TETO); teto(p, "viga", -W, W, d, -C, TETO); teto(p, "viga", -W, -FURO, c, d, TETO); teto(p, "viga", FURO, W, c, d, TETO);
    for (const s of [-1, 1]) { p.poly("quadro", [[s * FURO, TETO, c], [s * FURO, TETO, d], [s * FURO, CEU, d], [s * FURO, CEU, c]], [-s, 0, 0]); const z = zb + s * FURO; p.poly("quadro", [[-FURO, TETO, z], [FURO, TETO, z], [FURO, CEU, z], [-FURO, CEU, z]], [0, 0, -s]); } teto(p, "ceu", -FURO, FURO, c, d, CEU);
    paredeDaEntrada(p, "tabuas", -X - 0.1, W, TETO, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
    const q = new Pedreiro(), T = (2 * X) / SOL[0]; for (const k of [-0.45, -0.15, 0.15, 0.45]) { const em = (t: number, y: number): V3 => [X - SOL[0] * t, y - SOL[1] * t, RZ + k - SOL[2] * t]; q.poly("raio", [em(0, RASGO.y0), em(T, RASGO.y0), em(T, RASGO.y1), em(0, RASGO.y1)], [0, 0, 1]); }
    q.montar(g, mats); const f0 = g.getObjectByName("raio")!; f0.receiveShadow = false; f0.renderOrder = 3; f0.raycast = () => {}; // o feixe não atrapalha o clique
  },
};
