// ÁGUA de Direito Constitucional (pedido do usuário, 22/12): espelhos d'água, jatos, fontes de taça e fossos.
// O movimento é a ANIMAÇÃO do modelo enviado pelo usuário (scripts/animacao-da-agua.py: 96 quadros, laço de 4 s); a ondulação miúda vem do outro modelo (scripts/ondas-da-agua.py). Todo o movimento é feito na placa de vídeo: aqui só anda o relógio.
import * as THREE from "three";

export type Jato = { x: number; z: number; alto: number; /** cai a esta distância (x, z); sem isso, sobe reto */ ate?: [number, number] };
export type Agua =
  | { t: "tanque"; x: number; z: number; w: number; d: number; /** altura da borda */ h: number; /** em cima de quê */ y?: number; jatos?: Jato[]; /** onde caem as bicas dos leões */ gotas?: [number, number][]; livre?: boolean; /** quadrado sem água no meio (canteiro da árvore): lado */ vao?: number }
  | { t: "taca"; x: number; z: number; R: number; /** a fonte esculpida de três taças: aqui só a água; a pedra vem do modelo */ tres?: boolean };
/** Fonte de três taças (tamanho real do modelo, R = 1,5 m). Cada taça: altura da água, raio por dentro, raio da beirada, altura da beirada. */
export const TRES_TACAS = { bacia: { y: 0.24, dentro: 1.24 }, tacas: [{ y: 1.35, dentro: 0.64, fora: 0.787, topo: 1.392 }, { y: 2.025, dentro: 0.415, fora: 0.51, topo: 2.057 }, { y: 2.462, dentro: 0.265, fora: 0.332, topo: 2.491 }], bico: 2.62 };
export const BORDA = 0.2; const G = 9.8;
export const NIVEL = 0.05; // a água fica 5 cm abaixo da borda

/** Tanques no eixo da sala, em trechos de até 7 m com passagem entre eles. Longe da entrada e da porta da saída (no fim, à esquerda). */
const noEixo = (C: number, w: number, jatos: (w: number, d: number) => Jato[]): Agua[] => {
  const z0 = -4, z1 = -C + 4, n = Math.ceil((z0 - z1) / 7), d = (z0 - z1 - 1.6 * (n - 1)) / n;
  return Array.from({ length: n }, (_, k) => ({ t: "tanque" as const, x: 0, z: z0 - d / 2 - k * (d + 1.6), w, d, h: 0.32, jatos: jatos(w, d) })); };
const retos = (n: number, alto: number) => (_: number, d: number): Jato[] => Array.from({ length: n }, (_, k) => ({ x: 0, z: -d / 2 + ((k + 0.5) * d) / n, alto }));
/** Arcos cruzados dos dois lados (como nos jardins do Generalife). */
const cruzados = (n: number, alto: number) => (w: number, d: number): Jato[] => Array.from({ length: n * 2 }, (_, k) => { const s = k % 2 ? 1 : -1, z = -d / 2 + ((Math.floor(k / 2) + 0.5 + (s > 0 ? 0.12 : -0.12)) * d) / n; return { x: s * (w / 2 - 0.3), z, alto, ate: [-s * (w / 2 - 0.42) * 0.45, z] as [number, number] }; });
/** Tanque encostado na parede do fundo, sem chegar à porta da esquerda. */
const noFundo = (L: number, C: number, d: number, folga: number, alto: number, n: number): Agua => { const w = L - folga; return { t: "tanque", x: folga / 2, z: -C + d / 2, w, d, h: 0.32, jatos: Array.from({ length: n }, (_, k) => ({ x: -w / 2 + ((k + 0.5) * w) / n, z: 0, alto })) }; };

/** O que há de água em cada sala. A parede das obras (os lados) fica sempre livre. */
export function aguasDaSala(est: string, L: number, C: number): Agua[] {
  const m = -C / 2;
  switch (est) {
    case "sanca": return [{ t: "tanque", x: 0, z: m, w: 3.4, d: 3.4, h: 0.2, vao: 2.1, jatos: [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ x: a * 1.33, z: b * 1.33, alto: 0.55 })) }]; // em volta do canteiro da árvore
    case "claraboia": return noEixo(C, 2.2, retos(3, 1.1));
    case "lisa": return [{ t: "taca", x: 0, z: m, R: 1.5, tres: true }]; // fonte de três taças enviada pelo usuário
    case "pilares": return noEixo(C, 2.4, cruzados(5, 1.15));
    case "divisoria": return [-1, 1].flatMap((s) => [-1, 1].map((f) => ({ t: "tanque" as const, x: s * 2.8, z: m + f * 0.57, w: 1.4, d: 0.84, h: 0.42, gotas: [[0, f * 0.08]] as [number, number][] }))); // sob os leões
    case "janelas": return [noFundo(L, C, 1.1, 2.2, 0.7, 5)];
    case "vidro": return Array.from({ length: Math.floor((C - 7) / 8) + 1 }, (_, k) => ({ t: "tanque" as const, x: 1.95, z: -6.4 - k * 8, w: 0.6, d: 6.4, h: 0.09, livre: true, jatos: [-2, 0, 2].map((z) => ({ x: 0, z, alto: 0.3 })) })).filter((a) => a.z - 3.2 > -C + 3.4);
    case "zenital": return [{ t: "tanque", x: 0, z: m, w: 3.2, d: 3.2, h: 0.32, jatos: [{ x: 0, z: 0, alto: 1.7 }, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ x: a * 1.2, z: b * 1.2, alto: 1.1, ate: [a * 0.3, b * 0.3] as [number, number] }))] }];
    case "ripado": return noEixo(C, 1.7, cruzados(6, 0.95));
    case "oculo": return [{ t: "taca", x: 0, z: m, R: 1.6 }];
    case "caixotoes": return [{ t: "tanque", x: 0, z: m, w: 3, d: 3, h: 0.32, jatos: [[0, 0], [-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z], k) => ({ x, z, alto: k ? 0.8 : 1.5 })) }];
    case "plintos": return [noFundo(L, C, 1.1, 2.4, 0.7, 5), ...([[-2.2, 0.35, 1.6, 1.1, 0.45], [-0.6, 0.45, 1.4, 0.9, 0.62], [1.2, 0.6, 0.8, 0.8, 0.72]].map(([x, y, w, d, k]) => ({ t: "tanque" as const, x, y, z: -C * k, w, d, h: 0.12, livre: true, jatos: [{ x: 0, z: 0, alto: 0.35 }] })))]; // água nascendo em cima dos blocos
    case "nichos": return noEixo(C, 1.6, retos(4, 0.8));
    case "translucidas": return [noFundo(L, C, 1.2, 2.2, 0.8, 6)];
    case "arcadas": return noEixo(C, 2.4, (w, d) => [...cruzados(4, 1.1)(w, d), { x: 0, z: 0, alto: 1.8 }]);
    case "cubo": return [{ t: "tanque", x: 0, z: m, w: 6.2, d: 6.2, h: 0.32, gotas: [[0, 2.7], [2.7, 0], [0, -2.7], [-2.7, 0]] }]; // fosso
    case "espelho": return noEixo(C, 2, retos(4, 1));
    case "fenda": return [noFundo(L, C, 1.2, 2.2, 0.45, 7)];
    case "shed": return noEixo(C, 1.8, retos(3, 0.9));
    case "oceano": return [{ ...noFundo(L, C, 2.4, 2.3, 0, 0), h: 0.1 } as Agua]; // liso, continuando o mar
    case "noturna": return noEixo(C, 2.4, retos(3, 1.4));
    default: return [];
  }
}
/** Por onde não se anda (x, z, meia-largura, meia-profundidade). */
export const blocosDaAgua = (as: Agua[]): [number, number, number, number][] => as.flatMap((a) => (a.t === "taca" ? [[a.x, a.z, a.R * 0.9, a.R * 0.9]] : a.livre ? [] : [[a.x, a.z, a.w / 2, a.d / 2]]) as [number, number, number, number][]);

/** Um quadro da animação no ponto p (1 = um ladrilho, espelhado para emendar): inclinação em x e z, altura. quadros: quantos por segundo. */
const animacao = (quadros: number) => `
#define MAR_FUNDO vec3(0.035, 0.085, 0.17)
#define MAR_CRISTA vec3(0.10, 0.22, 0.32)
uniform sampler2D viva; uniform float t;
vec3 quadro(vec2 m, float f){ return texture2D(viva, (vec2(mod(f, 12.0), floor(f / 12.0)) * 34.0 + 1.0 + m * 32.0) / vec2(408.0, 272.0)).rgb * 2.0 - 1.0; }
vec3 aguaViva(vec2 p){ vec2 q = mod(p, 2.0), m = 1.0 - abs(q - 1.0); float f = mod(t * ${quadros.toFixed(1)}, 96.0), a = floor(f); vec3 v = mix(quadro(m, a), quadro(m, mod(a + 1.0, 96.0)), f - a); v.xy *= (1.0 - 2.0 * step(1.0, q)) * smoothstep(0.0, 0.07, m) * smoothstep(0.0, 0.07, 1.0 - m); return v; } // na emenda a onda fica plana: sem dobra
`;
const quadros = (nome: string) => { const x = new THREE.Texture(); x.userData.url = `/galerias/salas/civica/${nome}.png`; x.flipY = false; x.generateMipmaps = false; x.minFilter = THREE.LinearFilter; return x; };
const FIM = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}";
export function materiaisDaAgua(noite: boolean) {
  const ondas = new THREE.Texture(); ondas.userData.url = "/galerias/salas/civica/ondas.jpg"; ondas.wrapS = ondas.wrapT = THREE.RepeatWrapping; ondas.anisotropy = 4;
  const viva = quadros("agua-viva"), ANIMACAO = animacao(24);
  const tempo = { value: 0 }, com = <T extends THREE.Material>(m: T, tx: Record<string, THREE.Texture>) => Object.assign(m, tx); // as fotos penduradas no material são baixadas com as outras da sala
  /** peixes: a água deixa ver o que nada logo abaixo; sem peixe por cima do fundo, a cor é exatamente a mesma. raso: ondas baixas (espelhos e taças). */
  const superficie = (gotas: THREE.Vector3[], peixes = false, raso = false) => com(new THREE.ShaderMaterial({
    defines: peixes ? { PEIXES: "", BRILHO: "0.3" } : { BRILHO: "1.0" }, ...(peixes ? { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : {}),
    uniforms: { t: tempo, viva: { value: viva }, ondas: { value: ondas }, gotas: { value: Array.from({ length: 12 }, (_, i) => gotas[i] ?? new THREE.Vector3(0, 0, 0)) }, noite: { value: noite ? 1 : 0 } },
    vertexShader: ANIMACAO + "varying vec3 vW; varying vec2 vL; void main(){ vL = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); w.y += aguaViva(w.xz / 1.7).z * " + (raso ? "0.006" : "0.03") + " + " + (peixes && !raso ? "0.022" : "0.0") + "; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: ANIMACAO + `uniform float noite; uniform sampler2D ondas; uniform vec3 gotas[12]; varying vec3 vW; varying vec2 vL;
void main(){
  vec3 a = texture2D(ondas, vW.xz * 0.36 + t * vec2(0.020, 0.013)).rgb, b = texture2D(ondas, vW.zx * 0.27 - t * vec2(0.015, 0.022)).rgb;
  vec3 viva1 = aguaViva(vW.xz / 1.7);
  vec2 n = (a.xy + b.yx - 1.0) * 0.11 + viva1.xy * 0.24;
  for (int i = 0; i < 12; i++) { if (gotas[i].z <= 0.0) continue; vec2 d = vL - gotas[i].xy; float r = length(d) + 1e-4; n += d / r * cos(r * 30.0 - t * 9.0) * exp(-r * 2.6) * gotas[i].z * 0.22; } // anéis onde a água cai
  vec3 N = normalize(vec3(-n.x, 1.0, -n.y)), V = normalize(cameraPosition - vW);
  float rede = exp(-abs(a.z + b.z - 1.0 + viva1.z * 0.25) * 11.0), crista = clamp(viva1.z * 0.5 + (a.z + b.z - 1.0) * 1.2, 0.0, 1.0);
  vec3 cor = mix(MAR_FUNDO, MAR_CRISTA, crista) + rede * vec3(0.012, 0.035, 0.055); // o azul do mar da sala 20, em todas as salas
  vec3 R = reflect(-V, N); float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0); F = clamp(F * 0.8 + (smoothstep(0.012, 0.0, abs(a.x + b.y - 1.0 + viva1.x * 0.35) - 0.03) * 0.16 + smoothstep(0.30, 0.42, n.x + n.y) * 0.25) * (0.35 + 0.65 * crista) * BRILHO, 0.0, 0.75); // riscos claros nas dobras das ondas
  vec3 sala = mix(mix(vec3(0.74, 0.72, 0.80), vec3(0.42, 0.56, 0.84), smoothstep(0.05, 0.6, R.y)), mix(vec3(0.05, 0.03, 0.02), vec3(0.05, 0.09, 0.22), smoothstep(0.1, 0.6, R.y)), noite);
  float brilho = pow(max(dot(R, normalize(vec3(0.35, 0.8, -0.45))), 0.0), 160.0) + pow(max(dot(R, normalize(vec3(-0.5, 0.55, -0.6))), 0.0), 220.0); brilho *= BRILHO;
  gl_FragColor = vec4(mix(cor, sala, F) + brilho * vec3(1.0, 0.93, 0.8) * 0.9, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#ifdef PEIXES
  { vec3 tudo = gl_FragColor.rgb; float a = clamp(0.16 + F * 1.5 + crista * 0.45 + brilho, 0.0, 1.0); gl_FragColor = vec4(MAR_FUNDO, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
  gl_FragColor = vec4(tudo - gl_FragColor.rgb * (1.0 - a), a); }
#endif
}` }), { ondas, viva });
  // água caindo: véu com os fios das próprias ondas, no tempo da queda (uv.y = segundos desde que a água saiu; uv.x = metros em volta): por isso ela acelera, estica e se rompe em fios como a de verdade
  const cortina = (filme: number, abre: number, side: THREE.Side = THREE.DoubleSide) => com(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side, uniforms: { t: tempo, ondas: { value: ondas }, noite: { value: noite ? 1 : 0 } },
    vertexShader: "varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
    fragmentShader: `uniform float t, noite; uniform sampler2D ondas; varying vec2 vU; varying vec3 vN, vV;
void main(){
  float q = max(vU.y, 0.0), v = vU.y - t, a = texture2D(ondas, vec2(vU.x * 1.7, v * 0.62)).b, b = texture2D(ondas, vec2(vU.x * 4.3 + 0.37, v * 0.95 + 0.2)).b;
  float f = a * 0.6 + b * 0.4, corte = 0.42 + ${abre.toFixed(2)} + 0.10 * smoothstep(0.1, 0.5, q), fio = smoothstep(corte, corte + 0.26, f), lado = 1.0 - abs(dot(normalize(vN), vV));
  vec3 cor = mix(vec3(0.50, 0.58, 0.66), vec3(0.95, 0.97, 1.0), fio);
  gl_FragColor = vec4(cor * mix(1.0, 0.75, noite), ${filme.toFixed(2)} * mix(1.0, 0.45, smoothstep(0.1, 0.5, q)) + 0.44 * fio + 0.22 * lado * lado);${FIM}` }), { ondas });
  const queda = cortina(0.24, 0), quedaFina = cortina(0.03, 0.05, THREE.BackSide); // fina: deixa ver a pedra esculpida atrás; só a metade voltada para quem olha (mais leve)
  // GOTAS naturais (regra do usuário): pequenas (3 a 8 mm), transparentes, riscadas pela própria velocidade como o olho vê. A cada voo a gota sorteia outro rumo, outra força e outro lugar: nunca se repete.
  const gotas = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo, noite: { value: noite ? 1 : 0 }, tela: { value: 900 } },
    vertexShader: `attribute vec4 voo; attribute vec4 jeito; uniform float t, tela; varying vec2 vD; varying vec3 vG;
float ac(float n){ return fract(sin(n * 91.345 + jeito.x * 47.853) * 43758.5453); }
void main(){ float T = voo.w, c = t / T + jeito.x, n = mod(floor(c), 977.0), s = fract(c) * T, f = 1.0 - 0.5 * ac(n) * ac(n + 0.3), w = 6.2831853 * ac(n + 0.5), e = jeito.y * sqrt(ac(n + 0.7));
  vec3 v = vec3(voo.x + cos(w) * e, voo.y * f, voo.z + sin(w) * e), p = position; float g = 6.2831853 * ac(n + 0.9); p.xz += vec2(cos(g), sin(g)) * jeito.z; // jeito.z: raio do anel de onde saem
  p += v * s; p.y -= ${(G / 2).toFixed(2)} * s * s; v.y -= ${G.toFixed(1)} * s;
  vec4 m = modelViewMatrix * vec4(p, 1.0); vec3 u = (modelViewMatrix * vec4(v, 0.0)).xyz; float k = tela * projectionMatrix[1][1] * 0.5 / max(-m.z, 0.05);
  vec2 d = (u.xy + m.xy * u.z / max(-m.z, 0.05)) * k * 0.0055; float L = min(length(d), 13.0), r = k * jeito.w * 0.5, R = clamp(r, 0.55, 2.2); // meio risco: 1/90 s de movimento
  vD = vec2(d.x, -d.y) / max(length(d), 1e-4) * L; float vivo = (voo.y > 0.0 ? step(s, T * f) : 1.0) * step(m.z, -0.15);
  vG = vec3(R, vivo * min(1.0, r / R + 0.12) * mix(1.0, 0.6, L / 13.0), ac(n + 0.2)); gl_PointSize = 2.0 * (L + R + 1.0); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float noite; varying vec2 vD; varying vec3 vG;
void main(){ float M = length(vD), Q = M + vG.x + 1.0; vec2 q = (gl_PointCoord - 0.5) * 2.0 * Q, u = vD / max(M, 1e-4); float x = clamp(dot(q, u), -M, M), d = length(q - x * u);
  float a = (1.0 - smoothstep(vG.x - 0.5, vG.x + 0.6, d)) * vG.y; if (a < 0.01) discard;
  float luz = smoothstep(0.1, -0.7, (q.x + q.y) / (vG.x + 0.01) * 0.6); vec3 c = mix(vec3(0.56, 0.62, 0.67), vec3(1.0), clamp(luz + step(0.45, vG.z) * 0.6, 0.0, 1.0)); // umas pegam a luz, outras só se adivinham
  gl_FragColor = vec4(c * mix(1.0, 0.8, noite), a * 0.62);${FIM}` });
  // FUNDO DE PEDRAS ROLADAS (26/12, modelo do usuário): visto através da água, na profundidade em que estaria: o olhar entorta ao entrar na água e segue até as pedras ou até a parede do tanque; quanto mais fundo, mais azul (MAR_FUNDO)
  const pedras = new THREE.Texture(); pedras.userData.url = "/galerias/salas/civica/fundo-pedras.webp"; pedras.wrapS = pedras.wrapT = THREE.RepeatWrapping; pedras.colorSpace = THREE.SRGBColorSpace; pedras.anisotropy = 8;
  /** a, b: meia-largura e meia-profundidade da água; redondo: a é o raio; fundura em metros; liso: sem pedras (a sala do mar) */
  const fundo = (a: number, b: number, redondo: boolean, fundura: number, liso = false) => com(new THREE.ShaderMaterial({ defines: { ...(redondo ? { REDONDO: "" } : {}), ...(liso ? { LISO: "" } : {}) }, uniforms: { t: tempo, pedras: { value: pedras }, ondas: { value: ondas }, viva: { value: viva }, meia: { value: new THREE.Vector3(a, b, fundura) }, noite: { value: noite ? 1 : 0 } },
    vertexShader: "varying vec3 vP, vC, vW; void main(){ vP = position; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: ANIMACAO + `uniform sampler2D pedras, ondas; uniform vec3 meia; uniform float noite; varying vec3 vP, vC, vW;
void main(){ vec3 cor = MAR_FUNDO;
#ifndef LISO
  vec2 o = aguaViva(vW.xz / 1.7).xy * 0.10 + (texture2D(ondas, vW.xz * 0.36 + t * vec2(0.020, 0.013)).xy - 0.5) * 0.10; // a onda balança o que se vê
  vec3 d = refract(normalize(vP - vC), normalize(vec3(-o.x, 1.0, -o.y)), 0.752); float s = meia.z / max(-d.y, 0.2), chao = s;
#ifdef REDONDO
  float A = dot(d.xz, d.xz) + 1e-6, B = dot(vP.xz, d.xz), K = dot(vP.xz, vP.xz) - meia.x * meia.x; s = min(s, max(0.0, (-B + sqrt(max(B * B - A * K, 0.0))) / A));
#else
  vec2 q = (sign(d.xz) * meia.xy - vP.xz) / (d.xz + sign(d.xz) * 1e-5); s = min(s, max(0.0, min(q.x, q.y)));
#endif
  vec2 p = vW.xz + d.xz * chao; vec3 pd = texture2D(pedras, p / 1.5).rgb; float parede = smoothstep(0.0, 0.03, chao - s);
  float r1 = texture2D(ondas, p * 0.9 + t * vec2(0.05, 0.03)).b, r2 = texture2D(ondas, p.yx * 1.1 - t * vec2(0.04, 0.05)).b; // a rede de luz que dança no fundo
  pd *= 0.85 + 1.5 * exp(-abs(r1 + r2 - 1.0) * 14.0);
  pd = mix(pd, vec3(0.42, 0.37, 0.29) * (1.0 - 0.5 * clamp(-d.y * s / meia.z, 0.0, 1.0)), parede); // a parede de pedra clara do tanque
  cor = mix(pd * vec3(0.62, 0.86, 1.0) * mix(1.0, 0.6, noite), MAR_FUNDO, 1.0 - exp(-s * 1.5));
#endif
  gl_FragColor = vec4(cor, 1.0);` + FIM }), { pedras, ondas, viva });
  return { tempo, superficie, fundo, queda, quedaFina, gotas };
}
/** MAR da sala 20: em cima, o céu da foto 360°; do horizonte para baixo, mar de verdade, com as ondas do modelo "Water Export"
 *  (enviado pelo usuário), refletindo o céu e o sol da própria foto. É só a pintura da esfera do céu: nenhuma peça a mais. */
export function materialDoMar(mapa: THREE.Texture, tempo: { value: number }) {
  const viva = quadros("mar-vivo");
  return Object.assign(new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { t: tempo, viva: { value: viva }, mapa: { value: mapa } },
    vertexShader: "varying vec3 vP, vC; void main(){ vP = position; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: animacao(13) + `uniform sampler2D mapa; varying vec3 vP, vC;
vec3 ceu(vec3 d, float n){ return textureLod(mapa, vec2(fract(atan(d.z, -d.x) / 6.2831853), 0.5 + asin(clamp(d.y, -1.0, 1.0)) / 3.14159265), n).rgb; }
void main(){
  vec3 d = normalize(vP - vC); vec3 cor;
  if (d.y > 0.0) cor = ceu(normalize(vec3(d.x, max(d.y, 0.012), d.z)), 0.0); // (a foto tem um risco escuro bem no horizonte)
  else {
    float s = 4.5 / max(-d.y, 0.0015); vec2 p = vC.xz + d.xz * s; // onde o olhar toca o mar, 4,5 m abaixo
    vec3 a = aguaViva(p / 17.0 + t * vec2(0.006, 0.010)), b = aguaViva(p.yx / 6.3 + 0.37 - t * vec2(0.016, 0.009)), c = aguaViva(p / 61.0 + 0.71);
    vec2 n = a.xy * 0.30 * exp(-s / 90.0) + b.yx * 0.22 * exp(-s / 32.0) + c.xy * 0.22 * exp(-s / 330.0);
    vec3 N = normalize(vec3(-n.x, 1.0, -n.y)), R = reflect(d, N); R.y = abs(R.y) + 0.012;
    float F = 0.04 + 0.96 * pow(1.0 - max(dot(-d, N), 0.0), 5.0), crista = max(a.z * 0.6 + b.z * 0.4, 0.0) * exp(-s / 60.0);
    vec3 fundo = mix(MAR_FUNDO, MAR_CRISTA, crista);
    cor = mix(fundo, ceu(normalize(R), 2.0), clamp(F, 0.0, 0.92));
    cor = mix(ceu(vec3(d.x, 0.012, d.z), 1.0), cor, smoothstep(0.0, 0.02, -d.y)); // bruma no horizonte
  }
  gl_FragColor = vec4(cor, 1.0);${FIM}` }), { mapa, viva });
}
export type MateriaisDaAgua = ReturnType<typeof materiaisDaAgua>;

/** Cano d'água que segue a trajetória da queda, afinando e abrindo. */
export function fio(p: THREE.Vector3, v: THREE.Vector3, T: number, r0: number, r1: number, m: THREE.Material) {
  const N = 28, K = 8, pos: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Vector3(), a = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const q = (i / N) * T; c.copy(v).multiplyScalar(q).add(p); c.y -= (G / 2) * q * q;
    a.copy(v); a.y -= G * q; a.normalize(); e.set(-v.z, 0, v.x); if (e.lengthSq() < 1e-6) e.set(1, 0, 0); e.normalize(); f.crossVectors(a, e); const r = r0 + (r1 - r0) * (i / N);
    for (let k = 0; k <= K; k++) { const w = (k / K) * Math.PI * 2; pos.push(c.x + (e.x * Math.cos(w) + f.x * Math.sin(w)) * r, c.y + (e.y * Math.cos(w) + f.y * Math.sin(w)) * r, c.z + (e.z * Math.cos(w) + f.z * Math.sin(w)) * r); uv.push(k / K * 0.4, q); }
    if (i) for (let k = 0; k < K; k++) { const o = (i - 1) * (K + 1) + k, u = o + K + 1; idx.push(o, u, o + 1, o + 1, u, u + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, m);
}
type Voo = { p: THREE.Vector3; v: THREE.Vector3; T: number; n: number; abre: number; /** saem ao acaso de um anel com este raio */ anel?: number };
const respingos = (l: Voo[], m: THREE.ShaderMaterial) => {
  const pos: number[] = [], voo: number[] = [], jeito: number[] = []; let k = 7; const ac = () => (k = (k * 16807) % 2147483647) / 2147483647; // o resto do sorteio é na placa de vídeo
  for (const { p, v, T, n, abre, anel = 0 } of l) for (let i = 0; i < n; i++) { pos.push(p.x, p.y, p.z); voo.push(v.x, v.y, v.z, T * (0.96 + 0.08 * ac())); jeito.push(ac(), abre, anel * (0.985 + 0.05 * ac()), 0.003 + 0.005 * ac() ** 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("voo", new THREE.Float32BufferAttribute(voo, 4)); g.setAttribute("jeito", new THREE.Float32BufferAttribute(jeito, 4));
  const o = new THREE.Points(g, m), tam = new THREE.Vector2(); o.frustumCulled = false;
  o.onBeforeRender = (r) => { const h = r.getRenderTarget()?.height ?? r.getDrawingBufferSize(tam).y; if (m.uniforms.tela.value !== h) { m.uniforms.tela.value = h; m.uniformsNeedUpdate = true; } }; return o; }; // tamanho real da gota em qualquer tela
/** Bica: sai de p e cai em ate (altura do chão da água). */
export function bica(p: THREE.Vector3, ate: THREE.Vector3, m: MateriaisDaAgua, r = 0.035) {
  const T = Math.sqrt((2 * (p.y - ate.y)) / G), v = new THREE.Vector3((ate.x - p.x) / T, 0, (ate.z - p.z) / T), g = new THREE.Group();
  g.add(fio(p, v, T, r, 0.028, m.queda), respingos([{ p, v, T, n: 30, abre: 0.05 }, { p: ate, v: new THREE.Vector3(0, 1.3, 0), T: 0.265, n: 60, abre: 0.5, anel: 0.025 }, { p: ate, v: new THREE.Vector3(0, 0.7, 0), T: 0.143, n: 50, abre: 0.6, anel: 0.03 }], m.gotas)); g.traverse((o) => { o.raycast = () => {}; }); return g;
}
/** Monta a água no lugar. pedra: bordas e taças; filete: o friso de latão. */
export function montarAgua(sala: THREE.Object3D, a: Agua, m: MateriaisDaAgua, pedra: THREE.Material, filete: THREE.Material, /** a água de baixo tem peixes */ peixes = false, /** sala do mar: fundo só azul */ mar = false) {
  const g = new THREE.Group(); g.position.set(a.x, a.t === "tanque" ? a.y ?? 0 : 0, a.z); const voos: Voo[] = [];
  const caixa = (w: number, h: number, d: number, x: number, y: number, z: number, mt = pedra) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); };
  const embaixo = (s: THREE.Mesh, forma: THREE.BufferGeometry, mt: THREE.Material) => { s.renderOrder = -1; const f = new THREE.Mesh(forma, mt); f.position.y = s.position.y - 0.024; g.add(f); };
  const jorrar = (j: Jato, y: number) => { const p = new THREE.Vector3(j.x, y, j.z), vy = Math.sqrt(2 * G * j.alto);
    if (j.ate) { const T = (2 * vy) / G, v = new THREE.Vector3((j.ate[0] - j.x) / T, vy, (j.ate[1] - j.z) / T); g.add(fio(p, v, T, 0.011, 0.02, m.queda)); voos.push({ p, v, T, n: 45, abre: 0.06 }, { p: new THREE.Vector3(j.ate[0], y, j.ate[1]), v: new THREE.Vector3(0, 0.9, 0), T: 1.8 / G, n: 28, abre: 0.4, anel: 0.02 }); }
    else { g.add(fio(p, new THREE.Vector3(0, vy, 0), vy / G, 0.012, 0.005, m.queda)); voos.push({ p, v: new THREE.Vector3(0, vy, 0), T: (2 * vy) / G, n: Math.round(140 + 160 * j.alto), abre: 0.2 }); } };
  if (a.t === "tanque") {
    const { w, d, h } = a, B = Math.min(BORDA, w * 0.14), y = Math.max(0.03, h - NIVEL), js = a.jatos ?? [];
    for (const s of [-1, 1]) { caixa(w, h, B, 0, h / 2, s * (d / 2 - B / 2)); caixa(B, h, d - 2 * B, s * (w / 2 - B / 2), h / 2, 0);
      caixa(w - 2 * B, 0.012, 0.015, 0, h - 0.004, s * (d / 2 - B), filete); caixa(0.015, 0.012, d - 2 * B, s * (w / 2 - B), h - 0.004, 0, filete); }
    const cai = [...js.map((j) => new THREE.Vector3(j.ate?.[0] ?? j.x, j.ate?.[1] ?? j.z, 0.35 + 0.25 * Math.min(1, j.alto))), ...(a.gotas ?? []).map(([x, z]) => new THREE.Vector3(x, z, 0.7))];
    const plano = new THREE.PlaneGeometry(w - 2 * B, d - 2 * B, Math.ceil(w * 7), Math.ceil(d * 7)).rotateX(-Math.PI / 2);
    if (a.vao) { const q = plano.getAttribute("position"), ix = plano.getIndex()!, r = a.vao / 2, dentro = (k: number) => Math.abs(q.getX(k)) < r && Math.abs(q.getZ(k)) < r, l: number[] = [];
      for (let k = 0; k < ix.count; k += 3) { const t = [ix.getX(k), ix.getX(k + 1), ix.getX(k + 2)]; if (!t.every(dentro)) l.push(...t); } plano.setIndex(l); }
    const s = new THREE.Mesh(plano, m.superficie(cai, peixes, h < 0.15)); s.position.y = y; s.name = "agua"; g.add(s); if (peixes) embaixo(s, plano, m.fundo(w / 2 - B, d / 2 - B, false, h < 0.15 ? 0.22 : 0.4, mar)); js.forEach((j) => jorrar(j, y));
  } else {
    const R = a.R, torno = (p: [number, number][]) => { const t = new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 64), pedra); t.castShadow = t.receiveShadow = true; g.add(t); };
    const disco = (r: number, y: number, gs: THREE.Vector3[]) => { const bacia = peixes && !temBacia; temBacia = true; const s = new THREE.Mesh(new THREE.RingGeometry(0, r, 64, 8).rotateX(-Math.PI / 2), m.superficie(gs, bacia, bacia)); s.position.y = y; s.name = "agua"; g.add(s); if (bacia) embaixo(s, s.geometry, m.fundo(r, r, true, 0.3)); }; let temBacia = false; // a primeira é a de baixo
    const veu = (r: number, y0: number, y1: number, beira: [number, number][] = []) => { const p = [...beira.map(([x, y]) => new THREE.Vector2(x, y)), ...Array.from({ length: 13 }, (_, k) => { const u = k / 12; return new THREE.Vector2(r + 0.1 * Math.sqrt(u) * Math.min(1, y0 - y1), y0 - (y0 - y1) * u); })], l = new THREE.LatheGeometry(p, 64), u = l.getAttribute("uv"); for (let k = 0; k < u.count; k++) u.setXY(k, Math.round(u.getX(k) * r * 6.283 * 1.7) === 0 && u.getX(k) < 1e-6 ? 0 : u.getX(k) * Math.round(r * 6.283), ((y) => (y <= y0 + 1e-4 && u.getY(k) * (p.length - 1) >= beira.length - 0.01 ? Math.sqrt((2 * Math.max(0, y0 - y)) / G) : (u.getY(k) * (p.length - 1) - beira.length) * 0.05))(l.getAttribute("position").getY(k))); g.add(new THREE.Mesh(l, a.tres ? m.quedaFina : m.queda));
      const T = Math.sqrt((2 * (y0 - y1)) / G), n = Math.round(r * 260), pe = r + 0.1 * Math.min(1, y0 - y1), c = new THREE.Vector3(0, y1, 0);
      voos.push({ p: c, v: new THREE.Vector3(0, 1.1, 0), T: 2.2 / G, n, abre: 0.4, anel: pe }, { p: c, v: new THREE.Vector3(0, 0.6, 0), T: 1.2 / G, n, abre: 0.35, anel: pe }, { p: new THREE.Vector3(0, y0, 0), v: new THREE.Vector3(), T, n: Math.round(n / 2), abre: 0.12, anel: r + 0.04 }); }; // coroa miúda, espuma rente e gotas soltas do véu
    const r1 = R * 0.56, r2 = R * 0.28, anel = (r: number, f: number) => Array.from({ length: 6 }, (_, k) => new THREE.Vector3(Math.cos((k * Math.PI) / 3) * r, Math.sin((k * Math.PI) / 3) * r, f));
    if (a.tres) { const { bacia, tacas, bico } = TRES_TACAS; // a água sobe à beirada de cada taça e cai na de baixo
      disco(bacia.dentro, bacia.y, anel(tacas[0].fora + 0.1, 0.3));
      tacas.forEach((t, k) => { const acima = tacas[k + 1]; disco(t.dentro, t.y, acima ? anel(acima.fora + 0.05, 0.2) : [new THREE.Vector3(0, 0, 0.35)]);
        veu(t.fora + 0.006, t.topo - 0.03, k ? tacas[k - 1].y : bacia.y, [[t.dentro - 0.01, t.y + 0.002], [t.dentro + 0.03, t.topo + 0.006], [t.fora - 0.02, t.topo + 0.004]]); });
      jorrar({ x: 0, z: 0, alto: 0.4 }, bico);
    } else { // duas taças, de mármore torneado
    torno([[R, 0], [R, 0.06], [R - 0.06, 0.1], [R - 0.06, 0.32], [R, 0.37], [R + 0.02, 0.42], [R - 0.02, 0.45], [R - 0.16, 0.45], [R - 0.18, 0.42], [R - 0.2, 0.2]]); disco(R - 0.17, 0.38, anel(r1 + 0.1, 0.3));
    torno([[0.3, 0.3], [0.3, 0.46], [0.22, 0.52], [0.15, 0.66], [0.19, 0.8], [0.13, 0.95], [0.16, 1.02], [r1 * 0.55, 1.08], [r1 * 0.9, 1.2], [r1, 1.31], [r1, 1.34], [r1 - 0.04, 1.34], [r1 * 0.85, 1.25]]); disco(r1 - 0.03, 1.325, anel(r2 + 0.08, 0.2)); veu(r1 + 0.005, 1.335, 0.38);
    torno([[0.14, 1.28], [0.14, 1.38], [0.09, 1.45], [0.07, 1.58], [0.1, 1.68], [r2 * 0.6, 1.72], [r2 * 0.92, 1.8], [r2, 1.88], [r2 - 0.03, 1.89], [r2 * 0.8, 1.82]]); disco(r2 - 0.02, 1.88, [new THREE.Vector3(0, 0, 0.4)]); veu(r2 + 0.004, 1.885, 1.325); jorrar({ x: 0, z: 0, alto: 0.5 }, 1.88); }
  }
  if (voos.length) g.add(respingos(voos, m.gotas));
  g.traverse((o) => { o.raycast = () => {}; }); sala.add(g); // o clique passa: não atrapalha obras nem mapas
}
