// DIREITO CIVIL: o que as salas têm em comum. Casa de luz: calcário marfim, arenito terracota, cedro cor de mel, cobre rosado, bronze escuro e um jardim murado.
import * as THREE from "three";
import { Pedreiro, type V3 } from "./pedreiro";
import { LUZ_COMUM, n3 as f, type Expositor, type Pecas } from "./salaModelo";

export const PORTA_CIVIL = { L: 2.1, H: 3.4 }, PASSAGEM = 3.2; // porta de cobre e a passagem curta entre duas salas
export const LUZ_CIVIL = `${LUZ_COMUM}
const vec3 DIA = vec3(1.0, 0.955, 0.88), AMBAR = vec3(1.0, 0.70, 0.38), SOL = vec3(-0.337, 0.819, 0.385);
float foco(vec3 p, float a, float alto, float y) { float h = max(alto - y, 0.05), w = 0.28 + 0.42 * h; return exp(-a * a / (w * w)) * smoothstep(0.0, 0.5, h) * 1.25 / (1.0 + 0.42 * h); }
float fitaNoPe(float longe, float alto) { float r = length(vec2(longe, alto)); return 1.0 / (0.55 + 2.1 * r + 1.5 * r * r); }
float sombraDoPano(vec2 q, vec2 h) { vec2 d = max(abs(q - vec2(0.0, -0.05)) - h, 0.0); return 1.0 - 0.42 * exp(-length(d) / 0.085); }
vec3 noJardim(vec3 n) { return vec3(1.0, 0.97, 0.90) * (0.62 + 0.75 * max(dot(n, SOL), 0.0)); }
`;
/** Sombra no chão em volta de uma peça. */
export const pousa = (l: { x: number; z: number; w: number; d: number; y?: number }[], raio = 0.28, forca = 0.5) => l.map((e) => `if (abs(p.y - ${f(e.y ?? 0)}) < 0.03) total *= 1.0 - ${f(forca)} * exp(-length(max(abs(p.xz - vec2(${f(e.x)}, ${f(e.z)})) - vec2(${f(e.w / 2)}, ${f(e.d / 2)}), 0.0)) / ${f(raio)});`).join(" ");

/** Folha dupla de cobre rosado, que corre para o lado. */
export function folhaDeCobre(nome: string, mats: Pecas, largura = PORTA_CIVIL.L, alto = PORTA_CIVIL.H) {
  const p = new Pedreiro(), g = new THREE.Group(), a = largura / 2 + 0.06, h = alto + 0.05; for (const s of [-1, 1]) { p.caixa("cobreLiso", Math.min(0.0004 * s, a * s), Math.max(0.0004 * s, a * s), -0.012, h, -0.03, 0.03, s); for (const z of [-0.055, 0.055]) p.caixa("bronzeC", s * 0.1 - 0.014, s * 0.1 + 0.014, 0.8, 1.9, z - 0.014, z + 0.014); }
  p.montar(g, mats as Record<string, unknown>); g.name = nome; g.userData.passo = largura + 0.14; return g;
}
/** Parede deitada em x (de frente para z), de x0 a x1, com um vão de porta no meio x = v (se houver). */
export function paredeComVao(p: Pedreiro, mat: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, v?: { x: number; y: number; L?: number; H?: number }) {
  if (!v) return p.caixa(mat, x0, x1, y0, y1, z0, z1); const l = (v.L ?? PORTA_CIVIL.L) / 2, t = v.y + (v.H ?? PORTA_CIVIL.H);
  p.caixa(mat, x0, v.x - l, y0, y1, z0, z1); p.caixa(mat, v.x + l, x1, y0, y1, z0, z1); p.caixa(mat, v.x - l, v.x + l, t, y1, z0, z1); if (v.y > y0) p.caixa(mat, v.x - l, v.x + l, y0, v.y, z0, z1);
}
/** Bloco de pedra com colar de cedro e tampo de cobre (os expositores das imagens). */
export function pedestais(p: Pedreiro, l: Expositor[]) {
  l.forEach(({ x, z, w, d, h, y = 0 }, i) => { const X = w / 2, Z = d / 2; p.caixa("sombraC", x - X + 0.07, x + X - 0.07, y, y + 0.05, z - Z + 0.07, z + Z - 0.07);
    p.caixa("bloco", x - X, x + X, y + 0.045, y + h * 0.62, z - Z, z + Z, i); p.caixa("sombraC", x - X + 0.02, x + X - 0.02, y + h * 0.62, y + h * 0.65, z - Z + 0.02, z + Z - 0.02); p.caixa("cedroD", x - X, x + X, y + h * 0.65, y + h * 0.95, z - Z, z + Z, i); p.caixa("cobreLiso", x - X - 0.012, x + X + 0.012, y + h * 0.95, y + h, z - Z - 0.012, z + Z + 0.012, i); });
}
/** Banco de cedro maciço; deita: comprido em x. */
export function bancoDeCedro(p: Pedreiro, x: number, z: number, w: number, d: number, y = 0) {
  const h = 0.46, e = 0.13, emX = w > d; p.caixa(emX ? "cedroD" : "cedro", x - w / 2, x + w / 2, y + h - e, y + h, z - d / 2, z + d / 2);
  for (const s of [-1, 1]) if (emX) p.caixa("cedro", x + s * (w / 2 - 0.42) - 0.14, x + s * (w / 2 - 0.42) + 0.14, y, y + h - e, z - d / 2 + 0.06, z + d / 2 - 0.06, 1); else p.caixa("cedro", x - w / 2 + 0.06, x + w / 2 - 0.06, y, y + h - e, z + s * (d / 2 - 0.42) - 0.14, z + s * (d / 2 - 0.42) + 0.14, 1);
}
/** Teto de cedro em y, de x0 a x1 e z0 a z1 (z1 < z0), com poços de claraboia abertos nele. brises: lâminas de cedro no poço. */
export function tetoDeCedro(p: Pedreiro, x0: number, x1: number, z0: number, z1: number, y: number, pocos: { x0: number; x1: number; z0: number; z1: number; brises: number }[], alto: number) {
  const plano = (a: number, b: number, c: number, d: number) => { if (b - a > 0.01 && c - d > 0.01) p.poly("cedro", [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], [0, -1, 0], [0, y, z0]); }; const X0 = pocos[0].x0, X1 = pocos[0].x1; plano(x0, X0, z0, z1); plano(X1, x1, z0, z1); let z = z0;
  for (const c of pocos) { plano(X0, X1, z, c.z0); z = c.z1; const t = y + alto, W = "cedroD";
    p.poly(W, [[X0, y, c.z0], [X1, y, c.z0], [X1, t, c.z0], [X0, t, c.z0]], [0, 0, -1]); p.poly(W, [[X0, y, c.z1], [X1, y, c.z1], [X1, t, c.z1], [X0, t, c.z1]], [0, 0, 1]);
    p.poly(W, [[X0, y, c.z0], [X0, y, c.z1], [X0, t, c.z1], [X0, t, c.z0]], [1, 0, 0]); p.poly(W, [[X1, y, c.z0], [X1, y, c.z1], [X1, t, c.z1], [X1, t, c.z0]], [-1, 0, 0]);
    p.poly("dia", [[X0, t, c.z0], [X1, t, c.z0], [X1, t, c.z1], [X0, t, c.z1]], [0, -1, 0]);
    for (let k = 1; k <= c.brises; k++) { const x = X0 + ((X1 - X0) * k) / (c.brises + 1); p.caixa("cedro", x - 0.05, x + 0.05, y + alto * 0.36, y + alto * 0.36 + 0.42, c.z1, c.z0, k); } }
  plano(X0, X1, z, z1);
}
/** Guarda-corpo de vidro com corrimão de cobre, de A a B (o pé em y de cada ponta). */
export function guardaDeVidro(p: Pedreiro, a: V3, b: V3, alto = 1.02, passo = 1.7) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / passo)), em = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t], lado: V3 = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? [0, 0, 1] : [1, 0, 0];
  p.poly("vidro", [em(0, 0.02), em(1, 0.02), em(1, alto), em(0, alto)], lado); for (let k = 0; k <= n; k++) p.barra("bronzeC", em(k / n, 0), em(k / n, alto), 0.022, 0.022); p.barra("cobre", em(0, alto + 0.02), em(1, alto + 0.02), 0.07, 0.045);
}
/** Corrimão preso na parede: suportes de bronze a cada metro e pouco, e as duas pontas entram na parede. px: o x da parede. */
export function corrimao(p: Pedreiro, a: V3, b: V3, px: number, l = 0.05) {
  p.barra("cobre", a, b, l, l); const n = Math.max(1, Math.round(Math.hypot(b[1] - a[1], b[2] - a[2]) / 1.15)), em = (t: number, dy = 0): V3 => [a[0], a[1] + (b[1] - a[1]) * t + dy, a[2] + (b[2] - a[2]) * t], na = ([, y, z]: V3): V3 => [px, y, z];
  for (const q of [a, b]) p.barra("cobre", [q[0] + Math.sign(a[0] - px) * (l / 2), q[1], q[2]], na(q), l, l);
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, c = em(t, -0.075), s = Math.sign(a[0] - px); p.barra("bronzeC", em(t, -l / 2), c, 0.016, 0.016); p.barra("bronzeC", [c[0] + s * 0.008, c[1], c[2]], na(c), 0.016, 0.016); p.barra("bronzeC", na(c), [px + s * 0.008, c[1], c[2]], 0.06, 0.06); }
}
/** Água rasa sobre seixos: ondinha leve, o céu e o muro claro refletidos de raspão. */
export function aguaClara(paraSala: { value: THREE.Matrix4 }, seixo: THREE.Texture, ondas: THREE.Texture) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { paraSala, seixo: { value: seixo }, ondas: { value: ondas }, tempo: { value: 0 } },
    vertexShader: "uniform mat4 paraSala; varying vec3 vP, vO; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = (paraSala * w).xyz; vO = (paraSala * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D seixo, ondas; uniform float tempo; varying vec3 vP, vO;
void main() { vec3 v = normalize(vP - vO); vec2 a = texture2D(ondas, vP.xz * 0.23 + vec2(tempo * 0.011, tempo * 0.007)).rg - 0.5, b = texture2D(ondas, vP.zx * 0.61 - vec2(tempo * 0.017, -tempo * 0.013)).rg - 0.5, o = a * 0.7 + b * 0.5;
  vec3 n = normalize(vec3(o.x * 0.34, 1.0, o.y * 0.34)); vec2 q = vP.xz + v.xz / max(-v.y, 0.3) * 0.16 + o * 0.035; vec3 s = texture2D(seixo, q / 1.35).rgb, s2 = texture2D(seixo, q.yx / 2.3 + 0.31).rgb;
  float pd = dot(s, vec3(0.33)); vec3 fundo = mix(s, s2, 0.35) * mix(vec3(0.62, 0.50, 0.26), vec3(0.36, 0.44, 0.24), smoothstep(0.3, 0.7, s2.g)) * 1.25; fundo *= 0.75 + 0.9 * pow(clamp(0.5 + (a.x + b.y) * 1.4, 0.0, 1.0), 3.0);
  float fr = clamp(0.10 + 0.80 * pow(1.0 - clamp(-dot(v, n), 0.0, 1.0), 2.6), 0.0, 0.86); // o quanto a água deixa ver o jardim refletido (a cópia de cabeça para baixo, embaixo dela)
  vec3 cor = fundo * vec3(0.66, 0.64, 0.50) + vec3(0.9, 0.92, 0.9) * pow(clamp(0.5 + (a.y + b.x) * 1.7, 0.0, 1.0), 6.0) * 0.10; gl_FragColor = vec4(cor, 1.0 - fr);
  #include <colorspace_fragment>
}` });
  return Object.assign(m, { foto1: seixo, foto2: ondas }); // à vista da galeria, que baixa as fotos
}
/** O céu claro da manhã, com nuvens altas. */
export function ceuDaManha() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 d; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float m(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3.0 - 2.0 * q); return mix(mix(h(i), h(i + vec2(1, 0)), q.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), q.x), q.y); }
void main() { vec3 o = normalize(d); vec2 u = o.xz / (abs(o.y) + 0.25) * 2.2; float n = m(u) * 0.5 + m(u * 2.1 + 5.0) * 0.27 + m(u * 4.3 + 9.0) * 0.15 + m(u * 8.7) * 0.08; vec3 c = mix(vec3(0.93, 0.92, 0.88), vec3(0.55, 0.71, 0.86), smoothstep(0.0, 0.85, abs(o.y))); c = mix(c, vec3(0.97, 0.96, 0.94), smoothstep(0.42, 0.72, n) * 0.85); gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}` });
}
export const redomaDoCeu = (g: THREE.Object3D, mats: Pecas, x: number, z: number) => { const c = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), mats.ceuC as THREE.Material); c.position.set(x, 0, z); c.name = "ceu"; c.renderOrder = -5; g.add(c); };
/** Só os triângulos acima da água: o que está mergulhado, espelhado, sairia para fora dela. */
function soAcima(geo: THREE.BufferGeometry, y: number) {
  const P = geo.getAttribute("position"), fica: number[] = []; for (let i = 0; i < P.count; i += 3) if (Math.min(P.getY(i), P.getY(i + 1), P.getY(i + 2)) > y - 0.012) fica.push(i, i + 1, i + 2);
  const g = new THREE.BufferGeometry(); for (const nome of Object.keys(geo.attributes)) g.setAttribute(nome, geo.getAttribute(nome)); g.setIndex(fica); return g;
}
/** O reflexo na água de dentro da sala: os jardins deste nível e a sala em volta (paredes, forro e aberturas claras), de cabeça para baixo a partir da água em y. */
export function reflexoDaSala(g: THREE.Object3D, mats: Pecas, y: number, jardins: THREE.Object3D[], s: { x0: number; x1: number; C: number; H: number; claros: [number, number, number, number][]; /** contorno (x, s) do trecho refletido, se não for a sala inteira */ planta?: [number, number][] }) {
  const r = new THREE.Group(), p = new Pedreiro(), { x0, x1, C, H } = s; r.name = "reflexo"; for (const j of jardins) { for (const o of j.children) if ((o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh) r.add(new THREE.Mesh(soAcima((o as THREE.Mesh).geometry, y), (o as THREE.Mesh).material)); (j.userData.rochasEm as ((g: THREE.Object3D) => void) | undefined)?.(r); }
  const q = s.planta ?? [[x0, 0], [x1, 0], [x1, C], [x0, C]]; // em volta, sempre no mesmo sentido (direita da entrada, fundo, esquerda)
  q.forEach(([a, b], i) => { const [c, d] = q[(i + 1) % q.length]; p.poly("muroRefletido", [[a, y, -b], [c, y, -d], [c, H, -d], [a, H, -b]], [-(d - b), 0, -(c - a)]); });
  p.poly("forroRefletido", [[x0, H, 0], [x1, H, 0], [x1, H, -C], [x0, H, -C]], [0, -1, 0]); for (const [a, b, c, e] of s.claros) p.poly("claroRefletido", [[a, H - 0.05, -c], [b, H - 0.05, -c], [b, H - 0.05, -e], [a, H - 0.05, -e]], [0, -1, 0]);
  p.montar(r, mats as Record<string, unknown>); r.scale.y = -1; r.position.y = 2 * y; g.add(r);
}
/** Lâmina d'água deitada. */
export const lamina = (g: THREE.Object3D, mats: Pecas, x0: number, x1: number, z0: number, z1: number, y: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, Math.abs(z1 - z0)), mats.agua as THREE.Material); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.name = "agua"; g.add(m); };

/* ============ A PASSAGEM ENTRE DUAS SALAS ============ (porta em z = 0, a sala seguinte começa em z = -PASSAGEM) */
export const LUZ_PASSAGEM = `${LUZ_CIVIL}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) { float a = fitaNoPe(1.05 - abs(p.x), max(p.y, 0.0)); return (DIA * (0.36 + 0.24 * clamp(n.y, 0.0, 1.0)) + AMBAR * 1.0 * a + DIA * 0.5 * exp(-abs(p.z + 1.6) / 0.9) * smoothstep(0.5, 3.4, p.y)) * 3.14159; }`;
export const pisoPassagem = (x: number, z: number) => (Math.abs(x) < PORTA_CIVIL.L / 2 - 0.34 && z < 0.45 && z > -PASSAGEM - 0.45 ? 0 : null);
export function construirPassagem(g: THREE.Group, mats: Pecas) {
  const p = new Pedreiro(), X = PORTA_CIVIL.L / 2, H = PORTA_CIVIL.H, a = -0.42, b = -PASSAGEM + 0.42; // as folhas correm fora da passagem
  for (const s of [-1, 1]) { p.caixa("marfim", Math.min(s * X, s * (X + 0.2)), Math.max(s * X, s * (X + 0.2)), 0, H, b, a); p.caixa("ambar", s * (X - 0.02) - 0.02, s * (X - 0.02) + 0.02, 0.004, 0.03, b, a); }
  p.poly("piso", [[-X, 0, 0], [X, 0, 0], [X, 0, -PASSAGEM], [-X, 0, -PASSAGEM]], [0, 1, 0]); p.poly("cedro", [[-X, H, 0], [X, H, 0], [X, H, -PASSAGEM], [-X, H, -PASSAGEM]], [0, -1, 0]); p.montar(g, mats as Record<string, unknown>);
}
