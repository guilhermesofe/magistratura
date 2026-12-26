// DIREITO TRIBUTÁRIO: Sala 4 · Os Canais do Destino (docs/imagens-tributario/sala-4.jpg): cada dinheiro já nasce com um destino certo.
// Duas canaletas correm ao lado do passeio de concreto e se abrem para os nichos das paredes, cada um embaixo de uma abertura de céu.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, teto, trecho, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 6, C = 30, TETO = 6, CEU = 7.3, FUNDO = 6.9; // FUNDO: até onde o nicho entra na parede
const CZ = [-7.6, -14.8, -22], NL = 1; // meio e meia-largura de cada nicho (e da abertura do teto)
const NICHOS: [number, number, string][] = [[-1, CZ[0], "corten"], [1, CZ[0], "contraforte"], [1, CZ[1], "contraforte"], [1, CZ[2], "contraforte"], [-1, CZ[2], "tabuas"]]; // três de ardósia à direita, um de corten à esquerda e a última abertura
const A0 = 3.9, C0 = 1.15, C1 = 1.8, CT = 0.42, INI = -1.2, AGUA = -0.09, FD = -0.24; // abertura do teto; canaleta: de C0 a C1; meia-largura das que vão aos nichos
const PORTA = { z: -26, y: 0 };
const PEDESTAIS: Expositor[] = [{ x: 3.75, z: -5.2, w: 1.5, d: 1.8, h: 0.46 }, { x: -3.45, z: -11.4, w: 1.5, d: 2, h: 0.46 }, { x: 3.55, z: -18.4, w: 1.4, d: 1.7, h: 0.46 }];
const caixa4 = (s: number, z: number) => `vec4(${f(s > 0 ? A0 : -FUNDO)}, ${f(s > 0 ? FUNDO : -A0)}, ${f(z - NL)}, ${f(z + NL)})`;

const CEUS = `
const vec3 S = vec3(-0.300, 0.752, -0.587);
float noFuro(vec3 q, vec4 a, float s) { return borda(q.x - a.x, s) * borda(a.y - q.x, s) * borda(q.z - a.z, s) * borda(a.w - q.z, s); }
float solDosFuros(vec3 p) { vec3 q = p + S * ((${f(TETO)} - p.y) / S.y); float s = 0.03 + 0.012 * (${f(TETO)} - p.y), l = 0.0; ${NICHOS.map(([s, z]) => `l = max(l, noFuro(q, ${caixa4(s, z)}, s));`).join(" ")} return l; }`;
const LUZ = `${LUZ_COMUM}${CEUS}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float piso = smoothstep(0.6, 0.9, g.y), ax = abs(p.x), ceu = 0.0;
  ${NICHOS.map(([s, z]) => `ceu += mancha(p, n, ${caixa4(s, z)}, ${f(TETO + 0.3)});`).join("\n  ")}
  vec3 total = vec3(0.98, 0.98, 0.96) * ceu * 1.9 + vec3(1.0, 0.93, 0.84) * (0.20 + 0.07 * clamp(-n.y, 0.0, 1.0) + 0.06 * clamp(n.z, 0.0, 1.0));
  total += vec3(1.0, 0.98, 0.94) * 0.95 * smoothstep(${f(TETO - 0.05)}, ${f(TETO + 0.5)}, p.y) * step(${f(A0 - 0.05)}, ax); // o poço de cada abertura
  total += vec3(1.0, 0.86, 0.66) * 1.45 * solDosFuros(p) * step(p.y, ${f(TETO)}) * clamp(dot(n, S) * 1.6, 0.0, 1.3) * step(0.05, dot(g, S));
  float nicho = 0.0; ${NICHOS.map(([s, z]) => `nicho = max(nicho, step(0.0, p.x * ${f(s)}) * borda(${f(NL)} - abs(p.z - ${f(z)}), 0.03));`).join(" ")}
  float naFita = (1.0 - nicho) * step(2.5, ax) * step(${f(-C + 0.2)}, p.z) * (1.0 - step(p.x, 0.0) * borda(${f(0.98)} - abs(p.z - ${f(PORTA.z)}), 0.05));
  total += fitaAmbar(max(${f(X - 0.04)} - ax, 0.0), max(p.y, 0.0), n, -n.x * sign(p.x)) * naFita * 1.35;
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * exp(-max(p.y, 0.0) / 0.45);
  ${PEDESTAIS.map((e) => `total *= 1.0 - 0.55 * piso * exp(-length(max(abs(p.xz - vec2(${f(e.x)}, ${f(e.z)})) - vec2(${f(e.w / 2)}, ${f(e.d / 2)}), 0.0)) / 0.22);`).join("\n  ")}
  { float m = max(borda(0.62 - abs(p.x + 0.25), 0.12) * borda(0.75 - abs(p.z + 4.1 + 0.3 * p.x), 0.1), borda(0.6 - abs(p.x), 0.12) * borda(0.8 - abs(p.z + 13.2 + 0.3 * p.x), 0.1)); total += vec3(1.0, 0.86, 0.66) * 0.75 * m * piso * step(p.y, 0.1); } // o sol pousado no passeio
  if (p.y < -0.004) total *= 0.32; // as paredes fundas das canaletas
  return total * 3.14159;
}`;
/** Fio de água claro sobre seixos: o fundo aparece por refração e o reflexo é conta (teto, aberturas e paredes). */
function agua(paraSala: { value: THREE.Matrix4 }, seixo: THREE.Texture, ceu: THREE.Texture, ondas: THREE.Texture) {
  const m = new THREE.ShaderMaterial({ uniforms: { paraSala, seixo: { value: seixo }, ceu: { value: ceu }, ondas: { value: ondas }, tempo: { value: 0 } },
    vertexShader: `uniform mat4 paraSala; varying vec3 p, olho; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = (paraSala * w).xyz; olho = (paraSala * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D seixo, ceu, ondas; uniform float tempo; varying vec3 p, olho; ${LUZ_COMUM}${CEUS}
vec3 visto(vec3 o, vec3 d) {
  float t = (${f(TETO)} - o.y) / max(d.y, 1e-3), k = (${f(X)} * sign(d.x) - o.x) / (abs(d.x) < 1e-3 ? 1e-3 : d.x); vec3 q = o + d * t; float furo = 0.0; ${NICHOS.map(([s, z]) => `furo = max(furo, noFuro(q, ${caixa4(s, z)}, 0.03));`).join(" ")}
  vec3 alto = mix(vec3(0.075, 0.066, 0.056), texture2D(ceu, 0.5 + 0.35 * d.xz).rgb * 1.1, furo);
  vec3 w = o + d * k; vec3 lado = vec3(0.17, 0.15, 0.125) * (0.7 + 1.6 * solDosFuros(w)) + vec3(0.42, 0.25, 0.11) * exp(-max(w.y, 0.0) / 0.5);
  return k < t ? lado : alto;
}
void main() {
  vec3 v = normalize(p - olho); float longe = length(p - olho);
  vec2 corre = abs(p.x) < ${f(C1 + 0.02)} ? vec2(0.0, tempo * 0.09) : vec2(-sign(p.x) * tempo * 0.09, 0.0); // corre da entrada para os nichos
  vec2 o1 = texture2D(ondas, p.xz / 2.6 + corre * 0.7, 1.5).xy - 0.5, o2 = texture2D(ondas, p.zx / 1.2 + corre.yx * 1.2, 1.5).xy - 0.5;
  vec3 n = normalize(vec3((o1 + 0.6 * o2) * 0.17 / (1.0 + longe * 0.12), 1.0).xzy), r = reflect(v, n); r.y = abs(r.y) + 0.002;
  float F = 0.04 + 0.96 * pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 4.2);
  vec3 b = refract(v, normalize(mix(vec3(0.0, 1.0, 0.0), n, 0.4)), 0.75); vec2 q = p.xz + b.xz * (${f(AGUA - FD)} / max(-b.y, 0.25));
  vec3 pedra = texture2D(seixo, q / 0.95).rgb; float sol = solDosFuros(vec3(q.x, 0.0, q.y)), rede = pow(1.0 - abs(texture2D(ondas, q / 0.5 + corre * 0.6).x * 2.0 - 1.0), 5.0);
  vec3 fundo = pow(pedra * 2.0, vec3(1.25)) * vec3(0.105, 0.112, 0.092) * (1.0 + sol * vec3(2.6, 2.1, 1.4) * (0.6 + rede));
  gl_FragColor = vec4(mix(fundo, visto(p, r), F), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  return Object.assign(m, { fotos1: seixo, fotos2: ceu, fotos3: ondas });
}
/** Os retângulos de água vistos de cima: as duas canaletas compridas e o ramo até cada nicho. [x0, x1, z0 (perto), z1] */
export const CANALETAS: [number, number, number, number][] = [...[-1, 1].map((s) => [Math.min(s * C0, s * C1), Math.max(s * C0, s * C1), INI, CZ[2] - CT] as [number, number, number, number]), ...NICHOS.map(([s, z]) => [s > 0 ? C1 : -FUNDO, s > 0 ? FUNDO : -C1, z + CT, z - CT] as [number, number, number, number])];
function pisos(p: Pedreiro) {
  chaoPlano(p, "escovado", -C0, C0, 0, -C); chaoPlano(p, "calcario", -FUNDO, -C0, 0, INI); chaoPlano(p, "calcario", C0, FUNDO, 0, INI); // o passeio do meio, de concreto escovado
  const fim = CZ[2] - CT; for (const s of [-1, 1]) { const q = (a: number, b: number) => [Math.min(s * a, s * b), Math.max(s * a, s * b)] as const; chaoPlano(p, "calcario", ...q(C0, FUNDO), fim, -C);
    let z = INI; for (const [t, c] of NICHOS) if (t === s) { chaoPlano(p, "calcario", ...q(C1, FUNDO), z, c + CT); z = c - CT; } }
  const L = 0.09, borda = (x0: number, x1: number, z0: number, z1: number) => p.caixa("quadro", x0, x1, FD, 0.022, z1, z0), fio = (x0: number, x1: number, z0: number, z1: number) => p.caixa("latao", x0, x1, 0, 0.005, z1, z0);
  for (const s of [-1, 1]) { const q = (a: number, b: number) => [Math.min(s * a, s * b), Math.max(s * a, s * b)] as const, meus = NICHOS.filter(([t]) => t === s).map(([, c]) => c);
    borda(...q(C0 - L, C0), INI + L, fim - L); fio(...q(C0 - 0.24, C0 - 0.21), INI + 0.2, fim - 0.2); borda(...q(C0, C1), INI + L, INI); borda(...q(C0, C1), fim, fim - L); fio(...q(C0 - 0.24, C1 + 0.24), INI + 0.23, INI + 0.2); // do lado do passeio a borda corre inteira
    let z = INI + L; for (const c of meus) { borda(...q(C1, C1 + L), z, c + CT); fio(...q(C1 + 0.21, C1 + 0.24), z + 0.1, c + CT + 0.21); borda(...q(C1 + L, FUNDO), c + CT + L, c + CT); fio(...q(C1 + 0.21, FUNDO), c + CT + 0.24, c + CT + 0.21); borda(...q(C1 + (c === CZ[2] ? 0 : L), FUNDO), c - CT, c - CT - L); fio(...q(C1 + 0.21, FUNDO), c - CT - 0.21, c - CT - 0.24); z = c - CT; } }
}
function pontes(p: Pedreiro) { for (const [s, c] of NICHOS) for (const k of [-1, 1]) if (c + k > CZ[2] - 0.5) p.caixa("escovado", Math.min(s * (C0 - 0.09), s * (C1 + 0.09)), Math.max(s * (C0 - 0.09), s * (C1 + 0.09)), -0.05, 0.026, c + k * (CT + 0.32) - 0.24, c + k * (CT + 0.32) + 0.24); } // lajes que cruzam a canaleta antes e depois de cada nicho
function paredes(p: Pedreiro) {
  for (const s of [-1, 1]) { const meus = NICHOS.filter(([t]) => t === s); let a = 0;
    for (const [i, nicho] of [...meus, null].entries()) { const b = nicho ? nicho[1] + NL : -C, porta = s < 0 && !nicho, fundo = porta ? 0.12 : FUNDO - X;
      trecho(p, "tabuas", s, X, a, b, 0, TETO, fundo, PORTA, i); trecho(p, "travertino", s, X - 0.012, a, b, 3.1, 3.62, 0.05, undefined, i); // a faixa embutida
      const pedaco = (z0: number, z1: number, k: number) => { p.caixa("travertino", s > 0 ? X - 0.13 : -X - 0.02, s > 0 ? X + 0.02 : -X + 0.13, 0.72, 1.72, z1, z0, k); p.caixa("fita", s > 0 ? X - 0.05 : -X + 0.01, s > 0 ? X - 0.01 : -X + 0.05, 0.004, 0.035, z1, z0); }; // o painel que se projeta e a luz no pé da parede
      if (porta) { pedaco(a - 0.05, PORTA.z + 1.3, i); pedaco(PORTA.z - 1.3, b, i + 5); } else pedaco(a - (i ? 0.05 : 0), b + (nicho ? 0.05 : 0), i + (s > 0 ? 9 : 0));
      if (porta) p.poly("tabuas", [[-X, 0, a], [-FUNDO, 0, a], [-FUNDO, CEU, a], [-X, CEU, a]], [0, 0, 1]); // o lado do último nicho
      if (!nicho) break;
      const [, z, mat] = nicho; trecho(p, mat, s, FUNDO, z + NL, z - NL, -0.3, CEU, 0.05, undefined, i); a = z - NL; } }
  p.caixa("tabuas", -FUNDO, FUNDO, 0, TETO, -C - 0.3, -C);
}
function forro(p: Pedreiro) { // laje lisa com as aberturas em cima dos nichos
  teto(p, "viga", -A0, A0, 0, -C, TETO);
  for (const s of [-1, 1]) { const x0 = s > 0 ? A0 : -FUNDO, x1 = s > 0 ? FUNDO : -A0; let a = 0; for (const [t, z] of NICHOS) if (t === s) { teto(p, "viga", x0, x1, a, z + NL, TETO, [-A0, TETO, 0]); a = z - NL;
      for (const [q, n] of [[z + NL, -1], [z - NL, 1]] as const) p.poly("quadro", [[x0, TETO, q], [x1, TETO, q], [x1, CEU, q], [x0, CEU, q]], [0, 0, n]); const xi = s * A0; p.poly("quadro", [[xi, TETO, z + NL], [xi, TETO, z - NL], [xi, CEU, z - NL], [xi, CEU, z + NL]], [s, 0, 0]);
      teto(p, "ceu", x0, x1, z + NL, z - NL, CEU); }
    teto(p, "viga", x0, x1, a, -C, TETO, [-A0, TETO, 0]); }
}
export const CANAIS: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, agua,
  piso(x, z, m = 0.42) { // as canaletas são rasas e estreitas: passa-se por cima delas
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + m || Math.abs(x) > X - 0.13 - m || PEDESTAIS.some((e) => perto(x, z, e))) return null; return 0;
  },
  lugares: [
    { x: X - 0.13, z: -11.2, nx: -1 }, { x: -X + 0.13, z: -11.6, nx: 1 }, { x: -X + 0.13, z: -17.6, nx: 1 }, { x: X - 0.13, z: -18.4, nx: -1 }, { x: X - 0.13, z: -26.6, nx: -1 }, { x: 0, z: -C, nx: 0 }, { x: -3.95, z: -C, nx: 0 }, { x: 3.95, z: -C, nx: 0 },
    { x: -X + 0.13, z: -3.4, nx: 1 }, { x: X - 0.13, z: -3.4, nx: -1 }, { x: -3.7, z: 0, nx: 0 }, { x: 3.7, z: 0, nx: 0 },
  ].map((l) => ({ ...l, y: 0, nz: l.nx ? 0 : l.z ? 1 : -1, deita: 0, luz: [l.x - (l.nx ? Math.sign(l.x) * 3 : 0), TETO, l.z + (l.nx ? 0 : l.z ? 3 : -3)] as V3, forca: 50, alcance: 10 })),
  construir(g, mats, op, expositores) {
    const p = new Pedreiro(); pisos(p); pontes(p); paredes(p); forro(p); paredeDaEntrada(p, "tabuas", -FUNDO, FUNDO, CEU, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
    const pos: number[] = []; for (const [x0, x1, z0, z1] of CANALETAS) pos.push(x0, AGUA, z0, x1, AGUA, z0, x1, AGUA, z1, x0, AGUA, z0, x1, AGUA, z1, x0, AGUA, z1);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); const lamina = new THREE.Mesh(geo, mats.agua as THREE.Material); lamina.name = "agua"; g.add(lamina);
  },
};
