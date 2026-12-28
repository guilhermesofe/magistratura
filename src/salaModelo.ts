// DIREITO TRIBUTÁRIO: o molde das salas novas (da 3 em diante). Cada sala é um arquivo com medidas, piso, lugares das obras, luz e peças.
// Eixo: entra em z = 0 e segue para -z. A porta de saída fica SEMPRE na parede da esquerda, perto do fundo (dali sai a escada da rocha).
import * as THREE from "three";
import type { Pedreiro, V3 } from "./pedreiro";

export interface LugarNovo { x: number; z: number; nx: number; nz: number; y: number; deita: number; luz: V3; forca: number; alcance: number; /** altura do chão de quem olha, se a obra está mais alta (nicho) */ chao?: number }
export interface Expositor { x: number; z: number; w: number; d: number; h: number; /** altura do piso embaixo dele */ y?: number }
export type Pecas = Record<string, unknown>;
export interface SalaNova {
  L: number; C: number; /** porta de saída: na parede da esquerda (x = -L/2) ou onde x e rumo (rad) mandarem */ saida: { y: number; z: number; x?: number; rumo?: number };
  /** até onde vai a sala, se passar de L (vão da escada): x0, x1 */
  ate?: [number, number];
  /** Altura do piso; null: ali não se pisa. m = folga do corpo; y = altura de quem anda (salas de dois níveis). */
  piso(x: number, z: number, m?: number, y?: number): number | null;
  lugares: LugarNovo[];
  /** GLSL com `vec3 luzDaSala(vec3 p, vec3 n, vec3 g)`. */
  luz: string;
  /** quanto o céu gira (rad), para as nuvens ficarem na abertura */
  gira?: number;
  /** pedras de travertino: largura, altura e mata-junta */
  travertino?: V3;
  /** os veios do travertino seguem de uma pedra para a outra (paredes mais uniformes) */
  veioCorrido?: boolean;
  /** tem janela para o cânion: para que lado ela olha (rad), a altura do meio dela (m) e quanto a vista se abre por metro de vidro */
  janela?: { olha: number; meio: number; abre: [number, number]; /** janela na parede do lado direito: o z do meio dela */ z?: number };
  /** água da sala (canaletas, espelhos): material feito com as fotos do usuário */
  agua?(paraSala: { value: THREE.Matrix4 }, seixo: THREE.Texture, ceu: THREE.Texture, ondas: THREE.Texture): THREE.ShaderMaterial;
  /** placas da ardósia de veios soltos: largura e altura */
  xisto?: [number, number];
  /** feixe de luz no ar */
  raio?(paraSala: { value: THREE.Matrix4 }): THREE.ShaderMaterial;
  construir(g: THREE.Group, mats: Pecas, op: { primeira: boolean; ultima: boolean }, expositores: (p: Pedreiro, l: Expositor[]) => void): void;
}
export const VAO = { L: 1.9, H: 3.05 }, ENTRADA = 1.2; // porta de saída; meia-largura da entrada
export const n3 = (n: number) => n.toFixed(3);
export const perto = (x: number, z: number, e: { x: number; z: number; w: number; d: number }, f = 0.32) => Math.abs(x - e.x) < e.w / 2 + f && Math.abs(z - e.z) < e.d / 2 + f;
/** Quem está no vão da porta de saída (a parede da esquerda fica em x = -X). */
export const noVao = (x: number, z: number, X: number, zp: number, m: number) => Math.abs(z - zp) < VAO.L / 2 - m && x < -X + m + 0.5 && x > -X - 0.12;

/** GLSL que todas usam. borda: transição macia; tiraDeCeu: claridade que vem de uma abertura comprida no teto (eixo z); fitaAmbar: a luz escondida no pé da parede. */
export const LUZ_COMUM = `
float borda(float a, float s) { return smoothstep(-s, s, a); }
float tiraDeCeu(vec3 p, vec3 n, vec2 c, float larga) { vec2 v = c - p.xy; float r = max(length(v), 0.3); v /= r; return larga * clamp(dot(n.xy, v) * 0.9 + 0.1, 0.0, 1.0) * clamp(v.y, 0.05, 1.0) / (r + 0.5 * larga); }
float mancha(vec3 p, vec3 n, vec4 a, float y) { vec3 c = vec3(clamp(p.x, a.x, a.y), y, clamp(p.z, a.z, a.w)), v = mix(vec3((a.x + a.y) * 0.5, y, (a.z + a.w) * 0.5), c, 0.5) - p; float r2 = dot(v, v), area = (a.y - a.x) * (a.w - a.z); v /= sqrt(max(r2, 0.01)); return area * clamp(dot(n, v) * 0.9 + 0.1, 0.0, 1.0) * clamp(v.y, 0.03, 1.0) / (3.14159 * r2 + area); }
vec3 fitaAmbar(float longe, float alto, vec3 n, float praFora) { float r = length(vec2(longe, alto)); vec2 v = vec2(-longe, -alto) / max(r, 0.01); return vec3(1.0, 0.63, 0.31) * 1.25 * (0.30 + 0.8 * clamp(praFora * v.x + n.y * v.y, 0.0, 1.0)) * 0.62 / (0.22 + r + 1.1 * r * r); }
`;
/** GLSL: quanto uma caixa (meio, meia-medida) tapa o sol para quem está em p. */
export const SOMBRA_DE_CAIXA = `
float tapa(vec3 p, vec3 S, vec3 c, vec3 h) { vec3 a = (c - h - p) / S, b = (c + h - p) / S, i = min(a, b), j = max(a, b); float e = max(max(i.x, i.y), i.z), f = min(min(j.x, j.y), j.z); return smoothstep(0.0, 0.03 + 0.03 * max(e, 0.0), f - max(e, 0.02)); }
`;
/** Parede da entrada, com o vão para quem chega da escada. */
export function paredeDaEntrada(p: Pedreiro, mat: string, X0: number, X1: number, topo: number, porta: boolean) {
  if (!porta) { p.caixa(mat, X0, X1, 0, topo, 0, 0.3); return; }
  p.caixa(mat, X0, -ENTRADA, 0, topo, 0, 0.3); p.caixa(mat, ENTRADA, X1, 0, topo, 0, 0.3); p.caixa(mat, -ENTRADA, ENTRADA, VAO.H, topo, 0, 0.3);
}
/** O vão da porta de saída, com a trave de corten por cima. Sem sala depois, fecha com uma folha de corten. */
export function vaoDaPorta(p: Pedreiro, X: number, y: number, z: number, ultima: boolean, chao = "calcario") {
  const a = z + VAO.L / 2, b = z - VAO.L / 2, f = -X - 0.12, t = y + VAO.H;
  for (const [q, s] of [[a, -1], [b, 1]] as const) p.poly("painel", [[-X, y, q], [f, y, q], [f, t, q], [-X, t, q]], [0, 0, s]);
  p.poly("painel", [[-X, t, a], [f, t, a], [f, t, b], [-X, t, b]], [0, -1, 0]); p.poly(chao, [[-X, y, a], [f, y, a], [f, y, b], [-X, y, b]], [0, 1, 0]);
  if (ultima) p.poly("corten", [[f, y, a], [f, y, b], [f, t, b], [f, t, a]], [1, 0, 0]);
  p.caixa("corten", -X, -X + 0.1, t, t + 0.24, b - 0.28, a + 0.28);
}
/** Parede lateral em x = lado * X, de z0 a z1 (z1 < z0), com a porta de saída aberta no meio se `porta` cair nela. */
export function trecho(p: Pedreiro, mat: string, lado: number, X: number, z0: number, z1: number, y0: number, y1: number, fundo = 0.12, porta?: { z: number; y: number }, sorte = 0) {
  const c = (a: number, b: number, h0: number, h1: number) => p.caixa(mat, Math.min(lado * X, lado * (X + fundo)), Math.max(lado * X, lado * (X + fundo)), h0, h1, b, a, sorte);
  if (!porta || lado > 0 || porta.z > z0 || porta.z < z1) return c(z0, z1, y0, y1);
  const a = porta.z + VAO.L / 2, b = porta.z - VAO.L / 2, t = porta.y + VAO.H;
  c(z0, a, y0, y1); c(b, z1, y0, y1); if (y1 > t) c(a, b, Math.max(t, y0), y1);
}
export const chaoPlano = (p: Pedreiro, mat: string, x0: number, x1: number, z0: number, z1: number, y = 0, de?: V3) => p.poly(mat, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], de);
export const teto = (p: Pedreiro, mat: string, x0: number, x1: number, z0: number, z1: number, y: number, de?: V3) => p.poly(mat, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, -1, 0], de);
/** Um ralo no chão (pedido do usuário, 27/12): moldura e grelha de bronze, com o fundo escuro embaixo. As barras cruzam o lado mais curto. */
export function ralo(p: Pedreiro, x0: number, x1: number, z0: number, z1: number, y = 0) {
  const e = 0.016, h = y + 0.006, noX = x1 - x0 > z1 - z0, n = Math.round((noX ? x1 - x0 : z1 - z0) / 0.034);
  p.poly("sombra", [[x0, y + 0.001, z0], [x1, y + 0.001, z0], [x1, y + 0.001, z1], [x0, y + 0.001, z1]], [0, 1, 0]);
  for (const [a, b, c, d] of [[x0, x1, z0, z0 + e], [x0, x1, z1 - e, z1], [x0, x0 + e, z0, z1], [x1 - e, x1, z0, z1]]) p.caixa("bronze", a, b, y, h + 0.003, c, d);
  for (let i = 1; i < n; i++) { const t = i / n, w = 0.0075; if (noX) { const x = x0 + (x1 - x0) * t; p.caixa("bronze", x - w, x + w, y, h, z0, z1); } else { const z = z0 + (z1 - z0) * t; p.caixa("bronze", x0, x1, y, h, z - w, z + w); } }
}
/** Uma janela para o cânion em z: a vista e os montantes finos de bronze (folhas = quantos vidros). O vidro pode ir até o piso: a vista tem a volta inteira. */
export function janela(p: Pedreiro, x0: number, x1: number, y0: number, y1: number, z: number, folhas = 1) {
  const e = 0.028; p.poly("vista", [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, 1]);
  for (let k = 0; k <= folhas; k++) { const x = x0 + ((x1 - x0) * k) / folhas; p.caixa("bronze", Math.max(x0, x - e), Math.min(x1, x + e), y0, y1, z + 0.02, z + 0.08); } for (const y of [y0, y1 - 2 * e]) p.caixa("bronze", x0, x1, y, y + 2 * e, z + 0.02, z + 0.08);
}
/** A vista das janelas: o cânion do rio, fotografado em volta inteira, 360 x 180 graus (horizonte.jpg, feito por scripts/horizonte-canion.html), e lido pela DIREÇÃO do olhar, como coisa muito longe. Não há nada fora da sala: não vaza na escada.  Na largura do vidro a vista se abre um pouco mais que a de verdade: de longe já se vê o rio. */
export function vistaDoCanion(paraSala: { value: THREE.Matrix4 }, horizonte: THREE.Texture, { olha, meio, abre, z }: NonNullable<SalaNova["janela"]>) {
  const m = new THREE.ShaderMaterial({ uniforms: { paraSala, horizonte: { value: horizonte } },
    vertexShader: `uniform mat4 paraSala; varying vec3 olhar, vidro; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vidro = (paraSala * w).xyz; olhar = mat3(paraSala) * (w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D horizonte; varying vec3 olhar, vidro;
void main() { float t = olhar.y / max(length(olhar.xz), 1e-3) + (vidro.y - ${n3(meio)}) * ${n3(abre[1])};
  float u = 0.5 + (atan(olhar.x, -olhar.z) + ${z === undefined ? "vidro.x" : `(vidro.z - ${n3(z)})`} * ${n3(abre[0])} + ${n3(olha)}) / 6.28319, v = 0.5 + atan(t) / 3.14159; vec3 c = textureGrad(horizonte, vec2(u, v), dFdx(vec2(u, v)) * 0.7, dFdy(vec2(u, v)) * 0.7).rgb;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}` });
  return Object.assign(m, { fotos1: horizonte });
}
