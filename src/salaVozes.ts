// DIREITO TRIBUTÁRIO: Sala 8 · A Casa das Vozes (docs/imagens-tributario/sala-8.jpg): cultura livre, e um rio que se divide entre muitos.
// Teto de lâminas dobradas de concreto, como o de uma sala de concerto; arquibancada à direita; o canal se divide em dois e depois em quatro.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, janela, LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, teto, trecho, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 9, C = 28, TETO = 7.7, DOBRA = 7.25, CEU = 8.8;
const LAM = { passo: 2.94, m: 1.2 }, LAMINAS = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => k * LAM.passo), TIRANTES = [-5.5, -11, -16.5, -22];
const PIL = [-6.6, -14.5, -22.4], PW = 0.95, PS = 0.28; // pilares de ardósia
const PORTA = { z: -24.3, y: 0 }, JAN = { x: 7.7, y0: 0.95, y1: 3.75 };
const DEG = { x: [4.95, 6.15, 7.35], h: 0.42, z0: -6.2, z1: -26.9 };
const PEDESTAIS: Expositor[] = [{ x: -3.3, z: -5.8, w: 1.9, d: 2.1, h: 0.5 }, { x: 3.35, z: -10.6, w: 1.6, d: 1.8, h: 0.5 }];
/** Os trechos do canal: de (x, z) até (x, z), meia-largura. Um, dois, quatro. */
const RIOS: [number, number, number, number, number][] = [[0, -1.1, 0, -11.2, 0.5], ...[-1, 1].flatMap((s) => [[0, -11.2, s * 2.05, -14.4, 0.36], [s * 2.05, -14.4, s * 1.05, -16.6, 0.27], [s * 2.05, -14.4, s * 3.15, -16.6, 0.27], [s * 1.05, -16.6, s * 1.05, -26.6, 0.27], [s * 3.15, -16.6, s * 3.15, -26.6, 0.27]] as [number, number, number, number, number][])];
const PONTE = [-9.1, -8.1]; // a laje que cruza o canal

const SOL = `
const vec3 S = vec3(0.500, 0.720, 0.482);
float fendas(vec3 p, float s) { vec3 q = p + S * ((${f(TETO)} - p.y) / S.y); float k = abs(mod(q.x + ${f(LAM.passo / 2)}, ${f(LAM.passo)}) - ${f(LAM.passo / 2)}); float t = 1.0; ${TIRANTES.map((z) => `t *= borda(abs(q.z - ${f(z)}) - 0.3, 0.08);`).join(" ")} return borda(${f(LAM.passo / 2 - LAM.m)} - k, s) * step(abs(q.x), ${f(X)}) * t * borda(-q.z, 0.1); }`;
const LUZ = `${LUZ_COMUM}${SOL}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), piso = smoothstep(0.6, 0.9, g.y), ceu = 0.0, dir = step(0.0, p.x);
  float base = p.x > ${f(DEG.x[0] - 0.02)} && p.z < ${f(DEG.z0 + 0.02)} && p.z > ${f(DEG.z1)} ? (p.x > ${f(DEG.x[2] - 0.02)} ? ${f(3 * DEG.h)} : p.x > ${f(DEG.x[1] - 0.02)} ? ${f(2 * DEG.h)} : ${f(DEG.h)}) : 0.0;
  for (int i = -3; i <= 3; i++) ceu += tiraDeCeu(p, n, vec2(float(i) * ${f(LAM.passo)}, ${f(TETO + 0.6)}), 0.75);
  vec3 total = vec3(0.98, 0.98, 0.95) * ceu * 1.15 + vec3(1.0, 0.93, 0.84) * (0.17 + 0.08 * clamp(-n.y, 0.0, 1.0) + 0.05 * clamp(n.z, 0.0, 1.0));
  if (p.y > ${f(DOBRA)} && ax < ${f(X - 0.03)}) total += vec3(1.0, 0.97, 0.92) * 0.8 * smoothstep(${f(TETO - 0.05)}, ${f(TETO + 0.5)}, p.y) * step(abs(g.y), 0.4);
  total += vec3(1.0, 0.97, 0.92) * 0.55 * smoothstep(5.4, 8.2, p.y) * step(${f(X - 0.35)}, ax); // a fenda junto das paredes
  float s = mix(0.05, 0.42, piso), sol = fendas(p, s) * step(p.y, ${f(DOBRA + 0.3)}) * step(0.02, dot(g, S));
  total += vec3(1.0, 0.85, 0.62) * (piso > 0.5 ? 1.05 : 1.3) * sol * clamp(dot(n, S) * 1.5, 0.0, 1.2);
  total += vec3(1.0, 0.86, 0.64) * 0.45 * (1.0 - piso) * step(p.x, -8.0) * borda(p.y - 3.4, 0.7) * borda(5.6 - p.y, 0.7); // o sol raso na faixa de travertino
  vec3 v = vec3(clamp(p.x, ${f(-JAN.x)}, ${f(JAN.x)}), clamp(p.y, 1.2, 3.2), ${f(-C)}) - p; float d = length(v); total += vec3(1.0, 0.90, 0.76) * 0.9 * exp(-d / 5.0) * clamp(dot(n, v / max(d, 0.01)) + 0.15, 0.0, 1.0);
  float alto = max(p.y - base, 0.0), naFita = step(6.3, ax) * step(p.z, -0.05) * (1.0 - step(p.x, 0.0) * borda(0.98 - abs(p.z - ${f(PORTA.z)}), 0.05)); ${PIL.map((z) => `naFita *= borda(abs(p.z - ${f(z)}) - ${f(PW / 2)}, 0.04);`).join(" ")}
  total += fitaAmbar(max(${f(X - 0.04)} - ax, 0.0), alto, n, -n.x * sign(p.x)) * naFita * 1.4 * step(base - 0.05, p.y);
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * exp(-alto / 0.4);
  if (dir > 0.5 && base > 0.0 && piso > 0.5) { float b = p.x > ${f(DEG.x[2])} ? 9.0 : p.x > ${f(DEG.x[1])} ? ${f(DEG.x[2])} : ${f(DEG.x[1])}; if (b < 8.9) total *= 1.0 - 0.4 * exp(-(b - p.x) / 0.18); }
  if (piso > 0.5 && p.y < 0.1) { ${PEDESTAIS.map((e) => `total *= 1.0 - 0.55 * exp(-length(max(abs(p.xz - vec2(${f(e.x)}, ${f(e.z)})) - vec2(${f(e.w / 2)}, ${f(e.d / 2)}), 0.0)) / 0.22);`).join(" ")} }
  return total * 3.14159;
}`;
/** O canal inteiro num plano só, rente ao piso: a conta sabe a distância até cada trecho e desenha a borda de pedra, o filete de latão, a parede funda e a água. As emendas saem perfeitas. */
function agua(paraSala: { value: THREE.Matrix4 }, seixo: THREE.Texture, ceu: THREE.Texture, ondas: THREE.Texture) {
  const m = new THREE.ShaderMaterial({ uniforms: { paraSala, seixo: { value: seixo }, ceu: { value: ceu }, ondas: { value: ondas }, tempo: { value: 0 } },
    vertexShader: `uniform mat4 paraSala; varying vec3 p, olho; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = (paraSala * w).xyz; olho = (paraSala * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D seixo, ceu, ondas; uniform float tempo; varying vec3 p, olho; ${LUZ}
float trechoDe(vec2 q, vec2 a, vec2 b, float w) { vec2 d = b - a, e = q - a; return length(e - d * clamp(dot(e, d) / dot(d, d), 0.0, 1.0)) - w; }
float rio(vec2 q) { float d = 1e3; ${RIOS.map(([a, b, c, d, w]) => `d = min(d, trechoDe(q, vec2(${f(a)}, ${f(b)}), vec2(${f(c)}, ${f(d)}), ${f(w)}));`).join(" ")} return max(d, max(q.y + 1.2, -26.5 - q.y)); }
vec2 rumo(vec2 q) { return q.y > -11.2 ? vec2(0.0, -1.0) : q.y > -14.4 ? normalize(vec2(sign(q.x) * 2.05, -3.2)) : q.y > -16.6 ? normalize(vec2(sign(q.x) * sign(abs(q.x) - 2.05) * 1.05, -2.2)) : vec2(0.0, -1.0); }
void main() {
  float d = rio(p.xz), px = fwidth(d) + 1e-4, ponte = max(p.z - ${f(PONTE[1])}, ${f(PONTE[0])} - p.z); vec3 v = normalize(p - olho), cima = vec3(0.0, 1.0, 0.0), cor;
  float fio = abs(d - 0.30) - 0.015; if (d > 0.16 + px && fio > px) discard;
  vec3 luz = luzDaSala(p, cima, cima) / 3.14159, pedra = vec3(0.245, 0.225, 0.195) * luz * (0.86 + 0.28 * texture2D(ondas, p.xz * 1.3).x);
  if (d > 0.16) { if (fio > px) discard; cor = vec3(0.34, 0.235, 0.10) * (luz + 0.08); }
  else if (d > 0.0 || ponte < 0.0) cor = pedra * (ponte < 0.0 && ponte > -0.012 ? 0.5 : 1.0);
  else {
    vec3 a = p + v * (0.10 / max(-v.y, 0.02)); float da = rio(a.xz);
    if (da > 0.0 || (a.z < ${f(PONTE[1])} && p.z > ${f(PONTE[1])}) || (a.z > ${f(PONTE[0])} && p.z < ${f(PONTE[0])})) cor = pedra * 0.42; // a parede do canal
    else { float longe = length(a - olho); vec2 r0 = rumo(a.xz), corre = -r0 * tempo * 0.10;
      vec2 o1 = texture2D(ondas, a.xz / 2.6 + corre, 1.5).xy - 0.5, o2 = texture2D(ondas, a.zx / 1.2 + corre.yx * 1.3, 1.5).xy - 0.5; vec3 n = normalize(vec3((o1 + 0.6 * o2) * 0.17 / (1.0 + longe * 0.12), 1.0).xzy), r = reflect(v, n); r.y = abs(r.y) + 0.002;
      float F = 0.04 + 0.96 * pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 4.0); vec3 b = refract(v, normalize(mix(cima, n, 0.4)), 0.75); vec2 q = a.xz + b.xz * (0.16 / max(-b.y, 0.25));
      vec3 fundo = pow(texture2D(seixo, q / 0.95).rgb * 2.0, vec3(1.25)) * vec3(0.17, 0.18, 0.15) * (0.35 + luz) * smoothstep(0.10, -0.12, rio(q));
      vec3 t = a + r * ((${f(TETO)} - a.y) / max(r.y, 1e-3)), espelho; float k = abs(mod(t.x + ${f(LAM.passo / 2)}, ${f(LAM.passo)}) - ${f(LAM.passo / 2)}); espelho = mix(vec3(0.10, 0.09, 0.075), vec3(0.62, 0.63, 0.62), smoothstep(${f(LAM.passo / 2 - LAM.m + 0.12)}, ${f(LAM.passo / 2 - LAM.m - 0.05)}, k));
      if (r.z < -1e-3) { vec3 w = a + r * ((${f(-C)} - a.z) / r.z); if (w.y < ${f(TETO)}) espelho = abs(w.x) < ${f(JAN.x)} && w.y > ${f(JAN.y0)} && w.y < ${f(JAN.y1)} ? mix(vec3(0.30, 0.21, 0.17), vec3(0.72, 0.70, 0.66), smoothstep(2.2, 3.3, w.y)) : vec3(0.17, 0.155, 0.135); }
      cor = mix(fundo, espelho, F); } }
  gl_FragColor = vec4(cor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  return Object.assign(m, { fotos1: seixo, fotos2: ceu, fotos3: ondas });
}
/** A arquibancada como ela é, sem a rampa lisa de quem visita: os bichos sobem degrau por degrau (42 cm). null: fora dela. */
export const arquibancadaReal = (x: number, z: number): number | null => { if (z > DEG.z0 - 0.05 || z < DEG.z1 + 0.05 || x < DEG.x[0] - 1.5 || x > X) return null; return DEG.h * DEG.x.filter((a) => x > a).length; };
const naArquibancada = (x: number, z: number) => { const t = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a))), [a, b, c] = DEG.x; return DEG.h * (t(a - 0.35, a + 0.1, x) + t(b - 0.35, b + 0.1, x) + t(c - 0.35, c + 0.1, x)) * t(-DEG.z0 - 1, -DEG.z0 + 0.5, -z) * t(DEG.z1 - 0.7, DEG.z1 + 0.4, z); };
export const VOZES: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, agua, gira: -1.26, travertino: [2.4, 1.3, 0], janela: { olha: 0.3, meio: 2.3, abre: [0.1, 0.17] },
  piso(x, z, m = 0.42) { // o canal é raso: passa-se por cima
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + m || Math.abs(x) > X - m || PEDESTAIS.some((e) => perto(x, z, e)) || (Math.abs(x) > X - PS - m && PIL.some((q) => Math.abs(z - q) < PW / 2 + m))) return null; return naArquibancada(x, z);
  },
  lugares: [
    { x: -X, z: -10.5, nx: 1, y: 0 }, { x: X, z: -10.5, nx: -1, y: 3 * DEG.h }, { x: -X, z: -18.4, nx: 1, y: 0 }, { x: X, z: -18.4, nx: -1, y: 3 * DEG.h }, { x: -X, z: -3.2, nx: 1, y: 0 }, { x: X, z: -3.1, nx: -1, y: 0 }, { x: -4.6, z: 0, nx: 0, y: 0 }, { x: 4.6, z: 0, nx: 0, y: 0 },
  ].map((l) => ({ ...l, nz: l.nx ? 0 : -1, deita: 0, luz: [l.x - (l.nx ? Math.sign(l.x) * 3.1 : 0), DOBRA, l.nx ? l.z : -3] as V3, forca: 75, alcance: 12 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(); chaoPlano(p, "calcario", -X - 0.1, X + 0.1, 0, -C);
    for (const [i, x] of DEG.x.entries()) { const y = i * DEG.h, h = y + DEG.h, z0 = DEG.z0 - i * 0.02, z1 = DEG.z1; p.poly("blocos", [[x, y, z0], [x, y, z1], [x, h, z1], [x, h, z0]], [-1, 0, 0], [x, y, z1], i); chaoPlano(p, "blocos", x, X + 0.1, z0, z1, h, [x, h, z1]); for (const [z, n] of [[z0, 1], [z1, -1]] as const) p.poly("blocos", [[x, y, z], [X, y, z], [X, h, z], [x, h, z]], [0, 0, n], [x, y, z], i + 4);
      const w = X - x - 0.02; if (i === 0) for (let k = 0; k < 2; k++) p.caixa("blocos", x + 0.5, x + 0.5 + Math.min(w, 2), 0, DEG.h * (k + 1) / 3 * 1, z0, z0 + 0.7 - k * 0.35, k + 7); } // três degraus largos, com o acesso na frente
    for (const s of [-1, 1]) { let a = 0; for (const [i, z] of [...PIL, null].entries()) { const b = z === null ? -C : z + PW / 2; trecho(p, "tabuas", s, X, a, b, 0, CEU, 0.12, PORTA, i + (s > 0 ? 4 : 0)); trecho(p, "travertino", s, X - 0.03, a, b, 3.85, 5.05, 0.05, undefined, i + (s > 0 ? 4 : 0));
        const y = s > 0 ? 3 * DEG.h : 0, fita = (z0: number, z1: number, h = 0) => p.caixa("fita", s > 0 ? X - 0.05 : -X + 0.01, s > 0 ? X - 0.01 : -X + 0.05, h + 0.004, h + 0.035, z1, z0); if (z === null && s < 0) { fita(a, PORTA.z + 1); fita(PORTA.z - 1, b); } else if (s > 0 && i === 0) { fita(a, DEG.z0); fita(DEG.z0, b, y); } else fita(a, Math.max(b, s > 0 ? DEG.z1 : -99), y);
        if (z === null) break; p.caixa("contraforte", s > 0 ? X - PS : -X - 0.1, s > 0 ? X + 0.1 : -X + PS, 0, CEU, z - PW / 2, z + PW / 2, i + (s > 0 ? 5 : 0)); a = z - PW / 2; } }
    for (const [i, x] of LAMINAS.entries()) { const a = x - LAM.m, b = x + LAM.m; // lâminas dobradas
      for (const [u, n] of [[a, -1], [b, 1]] as const) { p.poly("viga", [[u, TETO, 0], [x, DOBRA, 0], [x, DOBRA, -C], [u, TETO, -C]], [n * 0.35, -1, 0], [u, TETO, 0], i); p.poly("quadro", [[u, TETO, 0], [u, TETO, -C], [u, CEU, -C], [u, CEU, 0]], [n, 0, 0], [u, TETO, 0], i); } }
    for (const z of TIRANTES) p.caixa("viga", -X, X, TETO + 0.15, TETO + 0.5, z - 0.17, z + 0.17); teto(p, "ceu", -X - 0.1, X + 0.1, 0.2, -C - 0.2, CEU);
    const { x: J, y0, y1 } = JAN, zf = -C - 0.4; p.caixa("tabuas", -X - 0.1, -J, 0, CEU, zf, -C); p.caixa("tabuas", J, X + 0.1, 0, CEU, zf, -C, 1); p.caixa("tabuas", -J, J, 0, y0, zf, -C); p.caixa("tabuas", -J, J, y1, CEU, zf, -C); janela(p, -J, J, y0, y1, -C - 0.3, 5);
    paredeDaEntrada(p, "tabuas", -X - 0.1, X + 0.1, CEU, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
    const lamina = new THREE.Mesh(new THREE.PlaneGeometry(8, 26.4).rotateX(-Math.PI / 2), mats.agua as THREE.Material); lamina.position.set(0, 0.008, -13.8); lamina.name = "agua"; g.add(lamina);
  },
};
