// DIREITO TRIBUTÁRIO: Sala 2 · A Nascente dos Tributos (imagem aprovada pelo usuário, 24/12): competência e tributos, de onde nasce o dinheiro do Estado.
// Eixo da sala: entra em z = 0 e segue para -z. À esquerda, a parede inclinada sobre o tanque; à direita, o bloco de concreto suspenso; céu aberto entre os dois.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Pedreiro, type V3 } from "./pedreiro";

/* ============ MEDIDAS (metros) ============ */
export const NASCENTE = { L: 13, C: 31 };
const { C } = NASCENTE, TOPO = 10.2, INC = 0.293; // a parede avança 29 cm a cada metro que sobe
const PE = -5.4, DOBRA = 5.7, SALTO = 0.1; // pé da parede inclinada, altura da dobra e quanto a parte de cima avança
const parede = (y: number) => PE + INC * y + (y > DOBRA ? SALTO : 0);
const TANQUE = { x: 0.8, z0: -2.2, z1: -23.4, agua: -0.42, fundo: -0.95 };
export const BEIRA_DA_AGUA = TANQUE.x + 0.13; // onde fica o poste das obras penduradas sobre a água
const DIR = 6, BLOCO = { x: 1.9, x1: 5.72, y: 4.1, cx: 4.8 }; // parede da direita e o bloco suspenso (face, fim, altura de baixo e do fundo dos caixotões)
const CONTRAFORTES = [8, 18.1], CB = { larg: 1.3, sai: 1.15 };
const CORTEN = [6, 12.1, 18.2, 24.3], CL = 1.3, CR = 0.3; // meio de cada painel (distância da entrada), largura e recuo
const JAN = { w: 1.9, h: 8.9 };
export const PORTA_NASCENTE = -27.6;
const PORTA = { L: 1.9, H: 3.05 };
const PEDESTAIS = [6, 12.1, 18.2].map((s) => ({ x: 3.75, z: -s, w: 1.2, d: 2.5, h: 0.46 }));
const ARVORE = { x: -0.45, z: -26.2 }, VASOS = [-2.75, 2.75].map((x) => ({ x, z: -C + 1.25, R: 0.78, h: 0.78 }));

/** Altura do piso: a passarela da direita, as duas plataformas e nada em cima da água. m = folga do corpo. */
export function pisoNascente(x: number, z: number, m = 0.42): number | null {
  if (z > -m || z < -C + m || x > DIR - m) return null;
  if (Math.abs(z - PORTA_NASCENTE) < PORTA.L / 2 - m && x < -4.4) return x > -NASCENTE.L / 2 - 0.1 ? 0 : null; // dentro do vão da porta
  if (x < parede(1.7) + m) return null; // a cabeça não entra na parede inclinada
  if (x < TANQUE.x + 0.12 && z < TANQUE.z0 + 0.12 && z > TANQUE.z1 - 0.12) return null; // tanque
  const perto = (a: number, b: number, w: number, d: number, f = 0.32) => Math.abs(x - a) < w / 2 + f && Math.abs(z - b) < d / 2 + f;
  if (z < -C + 1.5 && Math.abs(x) < 1.95) return null; // não se encosta no vidro: dali se veria o fim do vale
  if (PEDESTAIS.some((e) => perto(e.x, e.z, e.w, e.d)) || VASOS.some((v) => Math.hypot(x - v.x, z - v.z) < v.R + 0.32) || Math.hypot(x - ARVORE.x, z - ARVORE.z) < 0.5) return null;
  return 0;
}
/** Lugares das obras, na ordem do passeio: um por vão de concreto da direita, o fundo, os lados da entrada e, por último, a parede inclinada, sobre a água. */
export const lugaresNascente: { x: number; z: number; nx: number; nz: number; y: number; deita: number; luz: V3; forca: number; alcance: number }[] = [
  ...[9.05, 15.15, 21.25, 2.7, 27.6].map((s) => ({ x: DIR - 0.07, z: -s, nx: -1, nz: 0, y: 0, deita: 0, luz: [3.4, BLOCO.y, -s] as V3, forca: 22, alcance: 9 })),
  { x: 4.3, z: -C, nx: 0, nz: 1, y: 0, deita: 0, luz: [4.3, BLOCO.y, -C + 2.6], forca: 22, alcance: 9 }, { x: 3.9, z: 0, nx: 0, nz: -1, y: 0, deita: 0, luz: [3.9, BLOCO.y, -2.6], forca: 22, alcance: 9 },
  { x: -3.1, z: 0, nx: 0, nz: -1, y: 0, deita: 0, luz: [2.1, BLOCO.y, -2.6], forca: 60, alcance: 10 },
  ...[13.05, 21, 4.7].map((s) => ({ x: parede(TANQUE.agua), z: -s, nx: 1, nz: 0, y: TANQUE.agua, deita: -Math.atan(INC), luz: [2.1, BLOCO.y, -s] as V3, forca: 90, alcance: 12 }))];

/* ============ LUZ ============ */
/** O céu da galeria virado para a nuvem dourada ficar no alto da janela, com azul em volta. */
export const giraCeu = (a: number) => `{ float gc = ${a.toFixed(3)}; o.xz = mat2(cos(gc), sin(gc), -sin(gc), cos(gc)) * o.xz; }`;
export const GIRA_CEU = giraCeu(2.05);
const f = (n: number) => n.toFixed(3);
/** O sol na parede inclinada: as faixas em diagonal da imagem (s = distância da entrada, h = altura). */
const SOL = `
float borda(float a) { return smoothstep(-0.14, 0.14, a); }
float solNaParede(float s, float h) {
  float baixo = borda(s - 1.43 * h - 10.1) * borda(13.8 + 1.4 * h - s) * borda(${f(CONTRAFORTES[1])} - s);
  float alto = borda(h - 6.6) * borda(s - 8.4), fundo = borda(s - 19.0) * borda(23.6 + 0.8 * h - s);
  return max(baixo, max(alto, fundo)) * smoothstep(-0.6, 1.2, h + 0.4);
}
/** Quanto de céu chega: vem da abertura entre a parede inclinada e o bloco suspenso. */
vec3 ceuAberto(vec3 p, vec3 n) {
  float sob = max(p.x - ${f(BLOCO.x)}, 0.0) * step(p.y, 4.85), passa = exp(-sob / 2.3);
  vec3 d = normalize(vec3(-0.25 - p.x, max(${f(TOPO)} - p.y, 0.8) * mix(1.0, 0.35, smoothstep(0.0, 1.5, sob)), 0.0));
  return vec3(0.95, 0.97, 1.0) * passa * (0.14 + 0.72 * clamp(dot(n, d), 0.0, 1.0) + 0.24 * clamp(n.z, 0.0, 1.0));
}
/** A fita âmbar escondida entre o bloco suspenso e a parede da direita. */
vec3 fitaDoBloco(vec3 p, vec3 n) {
  vec2 v = vec2(5.86, ${f(BLOCO.y + 0.05)}) - p.xy; float r = length(v), lava = step(5.7, p.x) * step(p.y, ${f(BLOCO.y + 0.1)});
  vec3 c = vec3(1.0, 0.73, 0.44) * lava * (1.75 * exp(-max(${f(BLOCO.y)} - p.y, 0.0) / 0.75) + 0.42 * exp(-max(${f(BLOCO.y)} - p.y, 0.0) / 3.0)) * (0.35 + 0.65 * clamp(-n.x + 0.9 * n.y, 0.0, 1.3));
  return c + vec3(1.0, 0.74, 0.47) * (1.0 - lava) * step(p.y, 4.85) * step(1.9, p.x) * 0.75 * (clamp(dot(n.xy, v / max(r, 0.01)), 0.0, 1.0) + 0.16) / (0.6 + 0.62 * r);
}`;
export const LUZ_NASCENTE = `${SOL}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float s = -p.z, fora = p.x - (${f(PE)} + ${f(INC)} * p.y); // fora: distância até a parede inclinada
  vec3 total = ceuAberto(p, n) + fitaDoBloco(p, n) + vec3(1.0, 0.86, 0.7) * 0.05;
  vec3 v = vec3(clamp(p.x, -0.9, 0.9), clamp(p.y, 0.5, 8.0), -${f(C)}) - p; float d = length(v); // a janela alta do fundo
  total += vec3(1.0, 0.87, 0.66) * 0.75 * exp(-d / 5.5) * clamp(dot(n, v / max(d, 0.01)) + 0.15, 0.0, 1.0) * step(d, 25.0);
  vec3 sol = vec3(1.0, 0.80, 0.52);
  if (g.x > 0.5 && p.x < 0.0) {
    float naParede = smoothstep(0.35, 0.2, fora), raso = clamp(0.62 + 1.6 * (dot(n, normalize(vec3(0.75, 0.25, -0.6))) - dot(g, normalize(vec3(0.75, 0.25, -0.6)))), 0.2, 1.3); // o relevo aparece na luz rasante
    total += sol * 2.0 * solNaParede(s, p.y) * raso * naParede + sol * 0.5 * borda(p.y - 7.2) * (1.0 - naParede);
    total += sol * 0.12 * smoothstep(3.5, 0.0, p.y) * naParede; // o que a água devolve
  }
  if (g.y > 0.5 && p.y < 0.1) { total += sol * 1.0 * borda(-1.6 - p.x + 0.35 * (s - 24.0)) * borda(25.6 - s) * borda(s - 23.5); total *= 1.0 - 0.35 * exp(-max(${f(DIR)} - p.x, 0.0) / 0.35); }
  total += sol * 0.3 * clamp(-g.x, 0.0, 1.0) * step(${f(BLOCO.y)}, p.y) * smoothstep(8.0, 30.0, s); // o bloco clareia para o fundo, onde bate o sol da parede
  total *= 1.0 - 0.3 * clamp(1.0 - abs(g.y), 0.0, 1.0) * exp(-abs(p.y) / 0.35);
  return total * 3.14159;
}`;

/* ============ ÁGUA ============ */
/** Água escura e calma com seixos no fundo. O reflexo é CONTA (sabe onde estão a parede, os contrafortes, a janela, o bloco e o céu): não desenha a sala de novo. */
export function aguaDaNascente(paraSala: { value: THREE.Matrix4 }, seixo: THREE.Texture, ceu: THREE.Texture, ondas: THREE.Texture) {
  const m = new THREE.ShaderMaterial({ uniforms: { paraSala, seixo: { value: seixo }, ceu: { value: ceu }, ondas: { value: ondas }, tempo: { value: 0 } },
    vertexShader: `uniform mat4 paraSala; varying vec3 p, olho; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = (paraSala * w).xyz; olho = (paraSala * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D seixo, ceu, ondas; uniform float tempo; varying vec3 p, olho; ${SOL}
vec3 noCeu(vec3 o) { ${GIRA_CEU} return texture2D(ceu, 0.5 + 0.5 * vec2(o.x, -o.z) / max(length(o.xz), 1e-4) * min(acos(clamp(o.y, 0.0, 1.0)) / 1.4661, 0.995)).rgb; }
vec3 visto(vec3 o, vec3 d) { // o que o raio d, saindo de o, encontra na sala
  float t = 1e4; vec3 cor = noCeu(d);
  float a = d.x - ${f(INC)} * d.y; if (a < -1e-4) { float k = (${f(PE)} + ${f(INC)} * o.y - o.x) / a; vec3 q = o + d * k; if (k > 0.0 && k < t && q.y < ${f(TOPO)}) { t = k; float s = -q.z; cor = vec3(0.30, 0.285, 0.265) * (ceuAberto(q, vec3(0.96, -0.28, 0.0)) + vec3(1.0, 0.83, 0.58) * 1.75 * 0.62 * solNaParede(s, q.y)); } }
  for (int i = 0; i < 2; i++) { float s0 = i == 0 ? ${f(CONTRAFORTES[0])} : ${f(CONTRAFORTES[1])}; if (a < -1e-4) { float k = (${f(PE + CB.sai)} + ${f(INC)} * o.y - o.x) / a; vec3 q = o + d * k; if (k > 0.0 && k < t && abs(-q.z - s0) < ${f(CB.larg / 2)} && q.y < ${f(TOPO)}) { t = k; cor = vec3(0.055, 0.075, 0.068) * 1.1; } } }
  if (d.z < -1e-4) { float k = (-${f(C)} - o.z) / d.z; vec3 q = o + d * k; if (k < t && q.y < ${f(TOPO)}) { t = k; cor = vec3(0.34, 0.32, 0.295) * ceuAberto(q, vec3(0.0, 0.0, 1.0)); if (abs(q.x) < ${f(JAN.w / 2)} && q.y < ${f(JAN.h)}) cor = mix(vec3(0.42, 0.27, 0.17), vec3(1.0, 0.80, 0.52), smoothstep(1.6, 3.4, q.y)); } }
  if (d.x > 1e-4) { float k = (${f(BLOCO.x)} - o.x) / d.x; vec3 q = o + d * k; if (k > 0.0 && k < t && q.y > ${f(BLOCO.y)} && q.y < ${f(TOPO)}) { t = k; cor = vec3(0.32, 0.30, 0.285) * (ceuAberto(q, vec3(-1.0, 0.0, 0.0)) + 0.3 * smoothstep(8.0, 30.0, -q.z)); }
    k = (${f(DIR)} - o.x) / d.x; q = o + d * k; if (k > 0.0 && k < t && q.y < ${f(BLOCO.y)}) { t = k; cor = vec3(0.30, 0.27, 0.23) * (fitaDoBloco(q, vec3(-1.0, 0.0, 0.0)) + 0.1); } }
  if (d.y > 0.0) { float k = (${f(BLOCO.y)} - o.y) / d.y; vec3 q = o + d * k; if (k < t && q.x > ${f(BLOCO.x)}) cor = vec3(0.045, 0.04, 0.034); }
  vec3 c = vec3(${f(ARVORE.x)}, 4.1, ${f(ARVORE.z)}) - o; float m = dot(c, d), h = length(c - d * m); if (m > 0.0 && m < t) cor = mix(cor, vec3(0.13, 0.19, 0.05), 0.72 * smoothstep(1.9, 0.9, h));
  return cor;
}
void main() {
  vec3 v = normalize(p - olho); float longe = length(p - olho), calma = 1.0 / (1.0 + longe * 0.05);
  vec2 o1 = texture2D(ondas, p.xz / 3.1 + tempo * vec2(0.011, 0.017)).xy - 0.5, o2 = texture2D(ondas, p.zx / 1.3 - tempo * vec2(0.019, 0.012)).xy - 0.5;
  vec3 n = normalize(vec3((o1 + 0.55 * o2) * 0.16 * calma, 1.0).xzy);
  vec3 r = reflect(v, n); r.y = abs(r.y) + 0.002; float F = 0.05 + 0.95 * pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 3.6);
  vec3 b = refract(v, normalize(mix(vec3(0.0, 1.0, 0.0), n, 0.3)), 0.75); vec2 q = p.xz + b.xz * (${f(TANQUE.agua - TANQUE.fundo)} / max(-b.y, 0.25)); // onde o olhar toca o fundo
  float s = -q.y, luz = 0.5 + 0.35 * smoothstep(-5.0, -1.0, q.x);
  vec3 pedra = texture2D(seixo, q / 1.25).rgb; pedra = mix(pedra, texture2D(seixo, q.yx / 1.9 + 0.31).rgb, 0.35); vec3 fundo = pow(pedra * 2.0, vec3(1.3)) * vec3(0.20, 0.225, 0.185) * luz * smoothstep(0.0, 0.5, ${f(TANQUE.x)} - q.x + 0.12);
  float mancha = borda(s - 11.2) * borda(18.0 - s) * smoothstep(-2.2, -3.4, q.x + 0.12 * (s - 14.0)); // o sol da parede cai na água e treme no fundo
  float rede = texture2D(ondas, q / 0.9 + tempo * vec2(0.03, -0.022)).z; rede = pow(1.0 - abs(texture2D(ondas, q / 1.15 + tempo * vec2(0.02, 0.013)).x * 2.0 - 1.0), 5.0);
  fundo += mancha * vec3(0.36, 0.30, 0.16) * (0.3 + 1.0 * rede) * (0.4 + pedra.r);
  gl_FragColor = vec4(mix(fundo, visto(p, r), F), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  return Object.assign(m, { fotos1: seixo, fotos2: ceu, fotos3: ondas }); // soltas no material: é assim que a galeria acha as fotos para carregar
}
/** O vale do rio atrás da janela (tirado do .glb do usuário com scripts/canion-tributario.html). O alto se desfaz no céu da sala. */
export function valeDaNascente(foto: THREE.Texture) {
  const m = new THREE.MeshBasicMaterial({ map: foto, side: THREE.BackSide, fog: false, transparent: true });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.a *= smoothstep(0.985, 0.79, vMapUv.y); diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.45, 1.55, 1.75)) * 1.35;"); }; m.customProgramCacheKey = () => "tributario-vale"; return m;
}

/* ============ PEÇAS ============ */
function paredeInclinada(p: Pedreiro, ultima: boolean) {
  const z0 = PORTA_NASCENTE + PORTA.L / 2, z1 = PORTA_NASCENTE - PORTA.L / 2, cara: V3 = [1, -INC, 0], fim = -NASCENTE.L / 2 - 0.12;
  const pano = (mat: string, a: number, b: number, y0: number, y1: number, d = 0) => { const X = (y: number) => PE + INC * y + d; p.poly(mat, [[X(y0), y0, a], [X(y0), y0, b], [X(y1), y1, b], [X(y1), y1, a]], cara); };
  pano("tabuas", 0, z0, TANQUE.fundo, DOBRA); pano("tabuas", z1, -C, 0, DOBRA); pano("tabuas", z0, z1, PORTA.H, DOBRA);
  pano("tabuas", 0, -C, DOBRA, TOPO, SALTO); p.poly("concreto", [[parede(DOBRA), DOBRA, 0], [parede(DOBRA) + SALTO, DOBRA, 0], [parede(DOBRA) + SALTO, DOBRA, -C], [parede(DOBRA), DOBRA, -C]], [0, -1, 0]);
  const fundo = ultima ? -6.05 : fim, xh = parede(PORTA.H); // o vão fundo da porta; sem sala depois, termina numa porta de corten
  for (const [z, s] of [[z0, -1], [z1, 1]] as const) p.poly("painel", [[PE, 0, z], [fundo, 0, z], [fundo, PORTA.H, z], [xh, PORTA.H, z]], [0, 0, s]);
  p.poly("painel", [[xh, PORTA.H, z0], [fundo, PORTA.H, z0], [fundo, PORTA.H, z1], [xh, PORTA.H, z1]], [0, -1, 0]); p.poly("escovado", [[PE, 0, z0], [fundo, 0, z0], [fundo, 0, z1], [PE, 0, z1]], [0, 1, 0]);
  if (ultima) p.poly("corten", [[fundo, 0, z0], [fundo, 0, z1], [fundo, PORTA.H, z1], [fundo, PORTA.H, z0]], [1, 0, 0]);
  for (const [i, s] of CONTRAFORTES.entries()) { // contrafortes de ardósia: saem da água e sobem com a parede
    const a = -s + CB.larg / 2, b = -s - CB.larg / 2, y0 = TANQUE.fundo, x = (y: number, d: number) => PE + INC * y + d, q = (y: number, d: number, z: number): V3 => [x(y, d), y, z];
    p.poly("contraforte", [q(y0, CB.sai, a), q(y0, CB.sai, b), q(TOPO, CB.sai, b), q(TOPO, CB.sai, a)], cara, q(y0, CB.sai, a), i);
    for (const [z, n] of [[a, 1], [b, -1]] as const) for (let k = 0; k < 6; k++) { const h0 = y0 + k * 1.965, h1 = Math.min(TOPO, h0 + 1.965); if (h0 >= TOPO) break; p.poly("contraforte", [q(h0, 0, z), q(h0, CB.sai, z), q(h1, CB.sai, z), q(h1, 0, z)], [0, 0, n], q(h0, n > 0 ? 0 : CB.sai, z), i * 7 + k + (n > 0 ? 2 : 9)); }
  }
}
function pisos(p: Pedreiro) {
  const chao = (x0: number, x1: number, z0: number, z1: number) => p.poly("escovado", [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], [0, 1, 0], [TANQUE.x, 0, 0]);
  chao(TANQUE.x, DIR + CR, 0, -C); chao(PE, TANQUE.x, 0, TANQUE.z0); chao(PE, TANQUE.x, TANQUE.z1, -C);
  p.poly("painel", [[TANQUE.x, TANQUE.fundo, TANQUE.z0], [TANQUE.x, TANQUE.fundo, TANQUE.z1], [TANQUE.x, 0, TANQUE.z1], [TANQUE.x, 0, TANQUE.z0]], [-1, 0, 0]);
  for (const [z, n] of [[TANQUE.z0, -1], [TANQUE.z1, 1]] as const) { p.poly("sombra", [[PE - 0.3, TANQUE.fundo, z], [TANQUE.x, TANQUE.fundo, z], [TANQUE.x, -0.22, z], [PE - 0.3, -0.22, z]], [0, 0, n]); p.poly("painel", [[PE - 0.3, -0.26, z + n * 0.05], [TANQUE.x, -0.26, z + n * 0.05], [TANQUE.x, 0, z + n * 0.05], [PE - 0.3, 0, z + n * 0.05]], [0, 0, n]); chao(PE, TANQUE.x, z + n * 0.05, z); }
  p.caixa("latao", TANQUE.x + 0.26, TANQUE.x + 0.31, 0, 0.005, TANQUE.z1, 0); // o filete de latão na beira da água
  p.caixa("seixo", DIR - 0.26, DIR + CR, 0, 0.012, -C, 0); // seixos no pé da parede
  const { x, z } = ARVORE, G = 0.72; p.caixa("sombra", x - G, x + G, 0, 0.004, z - G, z + G); for (let k = 0; k <= 12; k++) { const d = -G + (2 * G * k) / 12; if (Math.abs(d) > 0.13) p.caixa("bronze", x + d - 0.022, x + d + 0.022, 0.004, 0.014, z - G, z + G); } // grelha no pé da árvore
  for (const s of [-1, 1]) { p.caixa("bronze", x - G - 0.03, x + G + 0.03, 0, 0.016, z + s * G - 0.03, z + s * G + 0.03); p.caixa("bronze", x + s * G - 0.03, x + s * G + 0.03, 0, 0.016, z - G, z + G); }
}
function blocoSuspenso(p: Pedreiro) {
  const { x, x1, y, cx } = BLOCO, V = "painel";
  p.poly(V, [[x, y, 0], [x, y, -C], [x, TOPO, -C], [x, TOPO, 0]], [-1, 0, 0], [x, y, 0]); p.poly("viga", [[x, cx, 0], [x1, cx, 0], [x1, cx, -C], [x, cx, -C]], [0, -1, 0]); // a face e o fundo dos caixotões
  for (const [a, b] of [[x, x + 0.42], [3.72, 3.98], [x1 - 0.3, x1]]) p.caixa("viga", a, b, y, cx, -C, 0, a);
  const n = 14; for (let k = 0; k <= n; k++) { const z = -(C * k) / n; p.caixa("viga", x + 0.42, x1 - 0.3, y + 0.02, cx, Math.max(z - 0.13, -C), Math.min(z + 0.13, 0), k); }
  p.caixa("fita", x1 + 0.02, DIR + CR, y + 0.12, y + 0.16, -C, 0); p.caixa("sombra", x1, DIR + CR, y + 0.18, y + 0.24, -C, 0);
}
function paredeDaDireita(p: Pedreiro) {
  const topo = BLOCO.y + 0.2, cara: V3 = [-1, 0, 0]; let a = 0;
  for (const [i, s] of [...CORTEN, null].entries()) { const b = s === null ? C : s - CL / 2;
    p.poly("tabuas", [[DIR, 0, -a], [DIR, 0, -b], [DIR, topo, -b], [DIR, topo, -a]], cara); p.caixa("travertino", DIR - 0.07, DIR + 0.02, 0.66, 1.5, -b, -a, i);
    if (s === null) break;
    p.poly("corten", [[DIR + CR, 0, -b], [DIR + CR, 0, -b - CL], [DIR + CR, topo, -b - CL], [DIR + CR, topo, -b]], cara, [DIR + CR, 0, -b - CL], i);
    for (const [z, n] of [[-b, -1], [-b - CL, 1]] as const) p.poly("concreto", [[DIR, 0, z], [DIR + CR, 0, z], [DIR + CR, topo, z], [DIR, topo, z]], [0, 0, n]);
    a = b + CL; }
}
function pontas(p: Pedreiro, porta: boolean) {
  const X0 = -6.2, X1 = DIR + CR, z = -C, e = 0.45, w = JAN.w / 2;
  p.caixa("painel", X0, -w, 0, TOPO, z - e, z); p.caixa("painel", w, X1, 0, TOPO, z - e, z); p.caixa("painel", -w, w, JAN.h, TOPO, z - e, z); p.caixa("painel", -w, w, 0, 0.06, z - e, z);
  for (const s of [-1, 1]) p.caixa("bronze", s * (w - 0.025) - 0.025, s * (w - 0.025) + 0.025, 0.06, JAN.h, z - 0.3, z - 0.22); p.caixa("bronze", -w, w, JAN.h - 0.05, JAN.h, z - 0.3, z - 0.22); p.caixa("bronze", -w, w, 0.06, 0.11, z - 0.3, z - 0.22);
  if (!porta) p.caixa("concreto", X0, X1, 0, TOPO, 0, 0.3); else { p.caixa("concreto", X0, -1.2, 0, TOPO, 0, 0.3); p.caixa("concreto", 1.2, X1, 0, TOPO, 0, 0.3); p.caixa("concreto", -1.2, 1.2, PORTA.H, TOPO, 0, 0.3); }
  p.poly("ceu", [[-3.2, TOPO - 0.01, 0], [BLOCO.x, TOPO - 0.01, 0], [BLOCO.x, TOPO - 0.01, z], [-3.2, TOPO - 0.01, z]], [0, -1, 0]); // céu aberto: visto pela direção do olhar, como se estivesse muito longe
}
function vasos(p: Pedreiro) {
  for (const { x, z, R, h } of VASOS) { p.roda("sombra", x, z, R - 0.09, 0, 0.06); p.roda("quadro", x, z, R, 0.05, 0.1); p.roda("frisoAlto", x, z, R - 0.02, 0.1, h - 0.08); p.roda("quadro", x, z, R, h - 0.08, h); p.coroa("quadro", x, z, R - 0.08, R, h); p.coroa("sombra", x, z, 0, R - 0.08, h - 0.05); }
}
type Mats = Record<string, unknown> & { vale: THREE.Material; agua: THREE.Material; ceu: THREE.Material };
/** Monta a Sala 2 no grupo g. */
export async function construirNascente(g: THREE.Group, mats: Mats, op: { primeira: boolean; ultima: boolean }, expositores: (p: Pedreiro, lista: typeof PEDESTAIS) => void) {
  const p = new Pedreiro(); paredeInclinada(p, op.ultima); pisos(p); blocoSuspenso(p); paredeDaDireita(p); pontas(p, !op.primeira); vasos(p); expositores(p, PEDESTAIS); p.montar(g, mats);
  const { x, z0, z1, agua } = TANQUE, x0 = parede(agua) - 0.02, lamina = new THREE.Mesh(new THREE.PlaneGeometry(x - x0, z0 - z1).rotateX(-Math.PI / 2), mats.agua); lamina.position.set((x + x0) / 2, agua, (z0 + z1) / 2); lamina.name = "agua"; g.add(lamina);
  const R = 7, H = (53 * R) / 26, y = 1.65 + (0.5 * R) / 26, casca = (r: number, h: number, m: THREE.Material, nome: string, meio: number) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, Math.PI / 2, Math.PI), m); c.position.set(0, meio, -C); c.name = nome; g.add(c); };
  casca(R, H, mats.vale, "vale", y); const tras = (mats.ceu as THREE.MeshBasicMaterial).clone(); tras.onBeforeCompile = mats.ceu.onBeforeCompile; tras.customProgramCacheKey = mats.ceu.customProgramCacheKey; tras.side = THREE.BackSide; casca(R + 0.1, 20, tras, "ceu-do-vale", 12);
  // a árvore e a hera chegam depois; se faltarem, a sala continua inteira
  const traz = (url: string) => new GLTFLoader().loadAsync(url).then((r) => r.scene).catch((e) => { console.error("nascente", url, e); return null; });
  if (typeof document === "undefined") return;
  const [arv, hera] = await Promise.all([traz("/galerias/salas/tributario/arvore.glb"), traz("/galerias/salas/tributario/hera.glb")]);
  if (arv) { arv.scale.setScalar(0.76); arv.rotation.y = 0.6; arv.position.set(ARVORE.x, 0, ARVORE.z); arv.name = "arvore"; arv.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; m?.color?.set(m.alphaTest ? 0xf6eccb : 0x9a8a78); }); g.add(arv); }
  if (hera) for (const [i, v] of VASOS.entries()) for (let k = 0; k < 3; k++) { const h = hera.clone(); h.scale.set(1.36 - k * 0.2, 1.5, 1.4 - k * 0.2); h.rotation.y = i * 1.3 + k * 2.2; h.position.set(v.x, v.h - 1.2 - 0.02 + k * 0.03, v.z); g.add(h); }
}
