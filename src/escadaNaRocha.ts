// TRIBUTÁRIO, a parte de fora (25/12): cada sala atravessa a rocha; sai-se do outro lado, sobe-se a escada encostada no paredão e entra-se na sala do andar de cima.
// Eixo: a porta de saída fica em x = 0, z = 0; a rocha vai até z = -D; dali para -z, a escada e o cânion. x corre pelo paredão. As peças vêm de scripts/escada-rocha.py.
// SÓ APARECE quando se sai: as duas portas de correr fecham a vista (ver GaleriaPorDentro, passagens).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Pedreiro, type V3 } from "./pedreiro";
import { solidoDe } from "./solidos";

/* ============ MEDIDAS (metros), as mesmas do script ============ */
export const ANDAR = 4.814; // quanto se sobe de uma sala para a outra
export const PORTA_DE_CIMA = 12.6; // onde fica a porta da sala seguinte, pelo paredão
/** DUAS SALAS POR ANDAR (usuário, 26/12): da 1ª para a 2ª do andar anda-se pela varanda; só da 2ª para a seguinte se sobe a escada. i: a sala aonde se chega (a primeira é 0). */
export const sobeAte = (i: number) => i % 2 === 0;
const D = 1.8, X0 = 2.1, X1 = -2.037, XP = -3.402, XF = 15.01, ZF = -4.2, ZM = -1.411, Z2 = -2.822, M = ANDAR / 2, VAO = { L: 1.9, H: 3.05 };
const ACIMA = 5, ABAIXO = 5; // andares desenhados para cima e para baixo de quem está ali
const FORA = "/galerias/salas/tributario/fora/";
/** De que ponto do cânion se olha: ponto (nas medidas do arquivo), rumo do vazio (rad) e tamanho. */
const SITIO = { p: [-5, -13.6, -86] as V3, rumo: 0.25, k: 4 };
export const SOL = new THREE.Vector3(0.62, 0.6, -0.5).normalize(); // de onde vem o sol (nas coordenadas do corredor de fora); a sombra dos bichos cai para o lado oposto

/** Altura do piso em (x, z) para quem está na altura y; null: ali não se pisa. */
export function pisoDeFora(x: number, z: number, y: number, sobe = true): number | null {
  const g = 0.3, w = z + D, perto = (h: number) => (Math.abs(h - y) < 0.6 ? h : null), em = (a: number, b: number, v: number) => v > a && v < b;
  if (w > -g) { // dentro da rocha: os dois túneis
    if (z > 0.4) return null;
    return Math.abs(x) < VAO.L / 2 - g ? perto(0) : Math.abs(x - PORTA_DE_CIMA) < VAO.L / 2 - g ? perto(sobe ? ANDAR : 0) : null;
  }
  if (!sobe && x < X0 + g && w < ZM + g) return null; // sem subir: a escada fica fechada pela grade
  const lance1 = em(ZF + g, Z2 - g, w), lance2 = em(Z2 + g, ZM - g, w);
  if (em(X1, X0 + g, x)) { // os lances são rampas lisas
    const t = Math.min(1, Math.max(0, (X0 - x) / (X0 - X1))), h = lance1 ? perto(M * t) : lance2 ? perto(ANDAR - M * t) : null; if (h !== null) return h; }
  if (em(XP + g, X1 + 0.01, x) && em(ZF + g, ZM - g, w)) return perto(M);
  if (Math.hypot(x - 2.14, w - ZM) < 0.26 || Math.hypot(x - 3.49, w - ZM) < 0.26) return null; // postes
  if (!(em(X0 + g, XF - g, x) && w > ZF + g) && !(em(XP + g, X0 + g + 0.01, x) && w > ZM + g)) return null;
  return perto(0) ?? perto(ANDAR);
}

/* ============ LUZ ============ */
const f = (n: number) => n.toFixed(3);
/** Fim de tarde: sol de lado (com a sombra da escada na rocha), céu por cima e o claro quente que o cânion devolve. Dentro dos túneis, uma fita âmbar. */
export const LUZ_FORA = `
uniform sampler2D sombraDoSol; uniform mat4 paraSol;
float solAqui(vec3 p) {
  vec3 q = (paraSol * vec4(p, 1.0)).xyz * 0.5 + 0.5; if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return 1.0; float s = 0.0;
  for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -0.35 : 0.35, i == 0 || i == 2 ? -0.35 : 0.35) / 1024.0; float d = texture2D(sombraDoSol, q.xy + o).r; s += d > 0.999 ? 0.25 : step(q.z - 0.0042, d) * 0.25; }
  return s;
}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float dentro = max(p.z + ${f(D - 0.05)}, 0.0), aberto = exp(-dentro / 0.75);
  vec3 ceu = vec3(0.56, 0.68, 0.88) * (0.42 + 0.38 * n.y - 0.16 * n.z), volta = vec3(0.86, 0.55, 0.38) * (0.30 - 0.16 * n.y - 0.14 * n.z);
  vec3 total = (ceu + volta) * aberto + vec3(1.0, 0.82, 0.58) * 2.9 * max(dot(n, vec3(${f(SOL.x)}, ${f(SOL.y)}, ${f(SOL.z)})), 0.0) * step(0.0, dot(g, vec3(${f(SOL.x)}, ${f(SOL.y)}, ${f(SOL.z)})) + 0.1) * solAqui(p + g * 0.05) * step(p.z, ${f(-D + 0.7)});
  if (p.z > ${f(-D - 0.06)}) { float y = mod(p.y + 0.4, ${f(ANDAR)}) - 0.4; total += vec3(1.0, 0.70, 0.42) * (0.18 + 0.75 / (0.5 + max(y, 0.0))) * smoothstep(-0.1, 0.5, dentro); }
  return total * 3.14159;
}
vec3 reflexoDeFora(vec3 p, vec3 n, vec3 g, vec3 v) { // o que o metal espelha: céu em cima, paredão no horizonte, terra embaixo, a rocha atrás e o sol
  vec3 r = reflect(v, n), s = vec3(${f(SOL.x)}, ${f(SOL.y)}, ${f(SOL.z)}); float a = dot(r, s);
  vec3 c = mix(vec3(0.20, 0.115, 0.08), vec3(0.36, 0.23, 0.18), smoothstep(-0.7, 0.05, r.y)); c = mix(c, mix(vec3(0.86, 0.80, 0.70), vec3(0.40, 0.54, 0.74), smoothstep(0.2, 0.9, r.y)), smoothstep(0.02, 0.30, r.y));
  c = mix(c, vec3(0.20, 0.12, 0.09), smoothstep(-0.1, 0.5, r.z) * smoothstep(1.0, 0.6, r.y));
  return c * exp(-max(p.z + ${f(D - 0.05)}, 0.0) / 0.75) * 0.9 + vec3(1.0, 0.86, 0.66) * (1.6 * pow(max(a, 0.0), 14.0) + 5.0 * pow(max(a, 0.0), 90.0)) * solAqui(p + g * 0.05);
}`;
export interface SolDeFora { mapa: { value: THREE.Texture | null }; matriz: { value: THREE.Matrix4 }; /** altura da porta da sala seguinte: 0 (mesmo andar) ou ANDAR */ degrau: { value: number } }
export const solDeFora = (): SolDeFora => ({ mapa: { value: null }, matriz: { value: new THREE.Matrix4() }, degrau: { value: ANDAR } });
/** Só da rocha de perto: mistura a foto com ela mesma noutra escala (não se vê repetir), mancha escura escorrida, e os vãos das portas. */
export const ROCHA_GLSL = `
uniform float degrau;
float acaso(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float nuvem(vec2 v) { vec2 i = floor(v), q = fract(v); q = q * q * (3.0 - 2.0 * q); return mix(mix(acaso(i), acaso(i + vec2(1.0, 0.0)), q.x), mix(acaso(i + vec2(0.0, 1.0)), acaso(i + vec2(1.0, 1.0)), q.x), q.y); }`;
/** O céu de fora, virado: a faixa de nuvem passa por cima (de frente ela afunilava num triângulo) e o sol fica do lado em que brilha no rio. */
export const CEU_DE_FORA = `o.xz = 0.70711 * vec2(-o.z - o.x, o.z - o.x);`;
export const FUROS = `{ bool la = vPs.x > ${f(PORTA_DE_CIMA / 2)}; float yf = vPs.y - (la ? degrau : 0.0); if (yf > -0.3 && yf < ${f(VAO.H + 0.2)} && abs(vPs.x - (la ? ${f(PORTA_DE_CIMA)} : 0.0)) < ${f(VAO.L / 2 + 0.2)}) discard; }`;

/* ============ PEÇAS ============ */
export interface MateriaisDeFora { paraSala: { value: THREE.Matrix4 }; penhasco: THREE.Material; aco: THREE.Material; portal: THREE.Material; pisoTunel: THREE.Material; folha: THREE.Material; canion: THREE.MeshBasicMaterial; ceuAberto: THREE.Material; rio: THREE.Material; moita: THREE.Material; fita: THREE.Material; sol: SolDeFora }
const BRUMA = "vec3 bruma(vec3 c, float longe) { return mix(c, vec3(0.80, 0.68, 0.56), 0.5 * (1.0 - exp(-longe / 420.0))); }";
/** O cânion: a foto aérea do usuário dá a cor; de perto, a pedra nítida (a mesma da escada, em três tamanhos) dá o grão que falta à foto. Some por trás da rocha de perto. */
export function pintarCanion(m: THREE.MeshBasicMaterial, paraSala: { value: THREE.Matrix4 }, pedra: THREE.Texture) {
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { paraSala, pedra: { value: pedra } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 pc; uniform mat4 paraSala;").replace("#include <begin_vertex>", "#include <begin_vertex>\npc = (paraSala * modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 pc; uniform mat4 paraSala; uniform sampler2D pedra; ${BRUMA}
      float grao(vec2 v) { return (texture2D(pedra, v).g + 0.02) / (textureLod(pedra, v, 7.0).g + 0.02); } // 1 = igual à média: clareia e escurece, sem mudar a cor
      float graoEmVolta(vec3 p, vec3 w) { return grao(p.xy) * w.z + grao(p.zy) * w.x + grao(p.xz) * w.y; }`).replace("#include <map_fragment>", `#include <map_fragment>
      if ((pc.z > -1.0 && abs(pc.x - 6.0) < 26.0) || (pc.z > 1.5 && pc.y > -3.0 && abs(pc.x - 6.0) < 40.0)) discard; // o chão passa por baixo da escada; só some dentro da rocha, onde ficam as salas
      float longe = distance(pc, (paraSala * vec4(cameraPosition, 1.0)).xyz); vec3 nf = normalize(cross(dFdx(pc), dFdy(pc))), w = pow(abs(nf), vec3(4.0)); w /= w.x + w.y + w.z;
      float colado = exp(-pow(longe / 75.0, 2.0)); diffuseColor.rgb = mix(diffuseColor.rgb, textureLod(map, vMapUv, 3.2).rgb, 0.9 * colado); // bem perto, a foto só dá a cor; o desenho é da pedra nítida
      float verde = smoothstep(-0.02, 0.05, diffuseColor.g - max(diffuseColor.r * 0.93, diffuseColor.b * 1.05));
      float g1 = graoEmVolta(pc / 5.5, w), g2 = graoEmVolta(pc.yzx * vec3(1.0, 1.0, 1.0) / 19.0, w.yzx), g3 = graoEmVolta(pc / 1.6 + 0.31, w);
      float fino = mix(1.0, g1, 0.75 * exp(-longe / 230.0)) * mix(1.0, g2, 0.6 * exp(-longe / 520.0)) * mix(1.0, g3, 0.6 * exp(-longe / 45.0));
      vec3 a1 = texture2D(pedra, pc.xz / 7.0).rgb * w.y + texture2D(pedra, pc.xy / 7.0).rgb * w.z + texture2D(pedra, pc.zy / 7.0).rgb * w.x, m1 = textureLod(pedra, vec2(0.5), 11.0).rgb;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(dot(a1 / m1, vec3(0.4, 0.45, 0.15))), a1 / m1, 0.45), 0.95 * colado); fino = mix(fino, mix(1.0, g3, 0.35) * mix(1.0, g2, 0.35), colado);
      diffuseColor.rgb *= clamp(fino, 0.25, 2.2) * mix(vec3(1.0), vec3(0.62, 0.70, 0.50), verde * exp(-longe / 300.0));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.68, 0.60), 0.85 * exp(-longe / 120.0) * (1.0 - verde)); // de perto a terra é vermelha (foto do lugar)
      diffuseColor.rgb *= mix(vec3(1.0), vec3(1.55, 1.12, 0.86), smoothstep(0.55, 1.0, diffuseColor.b / max(diffuseColor.r, 0.01))); /* a sombra da foto era roxa: volta ao vermelho da mesma pedra */
      diffuseColor.rgb = bruma(pow(diffuseColor.rgb, vec3(1.0, 1.04, 1.1)) * vec3(1.32, 1.18, 1.06), length(pc));`); };
  m.customProgramCacheKey = () => "tributario-canion2"; return m;
}
/** O rio: água funda, verde-azulada, que corre; reflete o céu e os paredões. Rasa e transparente na margem. */
export function aguaDoRio(paraSala: { value: THREE.Matrix4 }, ondas: THREE.Texture, ceu: THREE.Texture, giraCeu: string, tempo = { value: 0 }) {
  const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { paraSala, ondas: { value: ondas }, ceu: { value: ceu }, tempo },
    vertexShader: "uniform mat4 paraSala; varying vec3 p, olho; varying float margem; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = (paraSala * w).xyz; olho = (paraSala * vec4(cameraPosition, 1.0)).xyz; margem = uv.x * 40.0; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D ondas, ceu; uniform float tempo; varying vec3 p, olho; varying float margem; ${BRUMA}
vec3 noCeu(vec3 o) { ${giraCeu} return texture2D(ceu, 0.5 + 0.5 * vec2(o.x, -o.z) / max(length(o.xz), 1e-4) * min(acos(clamp(o.y, 0.0, 1.0)) / 1.4661, 0.995)).rgb; }
vec2 onda(vec2 q, vec2 v) { return texture2D(ondas, q + tempo * v).xy - 0.5; }
void main() {
  vec3 v = normalize(p - olho); float longe = length(p - olho);
  vec2 o = onda(p.xz / 13.0, vec2(0.018, 0.026)) + 0.8 * onda(p.zx / 5.1, vec2(-0.035, 0.022)) + 0.6 * onda(p.xz / 1.9, vec2(0.05, -0.06)) * exp(-longe / 60.0), lento = onda(p.xz / 71.0, vec2(0.003, 0.005));
  vec3 n = normalize(vec3(o * 0.30 / (1.0 + longe * 0.0022) + lento * 0.1, 1.0).xzy), r = reflect(v, n); r.y = abs(r.y) + 0.01;
  float F = 0.03 + 0.97 * pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 4.0), ceuVe = smoothstep(0.10, 0.34, r.y + lento.x * 0.2); // baixo: o paredão refletido; alto: o céu
  vec3 paredao = mix(vec3(0.040, 0.042, 0.052), vec3(0.15, 0.095, 0.085), smoothstep(0.0, 0.25, r.y)), refl = mix(paredao, noCeu(r) * vec3(0.42, 0.50, 0.62), ceuVe);
  float funda = smoothstep(0.0, 1.0, (margem + lento.y * 9.0) / (5.0 + 7.0 * smoothstep(-0.2, 0.3, lento.x))); vec3 agua = mix(vec3(0.050, 0.060, 0.024), vec3(0.008, 0.021, 0.034), funda) * (1.0 + 1.6 * (o.x + o.y) * 0.5);
  float brilho = pow(max(dot(r, normalize(vec3(${f(SOL.x)}, ${f(SOL.y)}, ${f(SOL.z)}))), 0.0), 260.0);
  vec3 c = mix(agua, refl, F) + vec3(1.0, 0.85, 0.6) * brilho * 1.4; float raso = smoothstep(0.0, 5.0, margem + o.x * 2.0);
  c += vec3(0.42, 0.38, 0.32) * smoothstep(0.55, 0.9, 1.0 - abs(margem - 0.7 - o.x * 1.6)) * 0.35; // fio claro onde a água toca a margem
  gl_FragColor = vec4(mix(c, bruma(c, length(p)), 0.45), mix(0.55, 0.985, raso));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  return Object.assign(m, { fotos1: ondas, fotos2: ceu, tempo }); // soltas no material: é assim que a galeria acha as fotos para carregar
}
/** Moita: folhas recortadas; escura embaixo, clara em cima, cada uma no seu tom. */
export function pintarMoita(m: THREE.MeshBasicMaterial) {
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float alto, tom;").replace("#include <begin_vertex>", "#include <begin_vertex>\nalto = position.y; tom = fract(sin(dot(instanceMatrix[3].xz, vec2(12.98, 78.23))) * 4375.85);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float alto, tom;").replace("#include <map_fragment>", "#include <map_fragment>\nvec2 tx = vMapUv * vec2(2048.0, 3072.0); float mip = max(0.0, 0.5 * log2(max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))))); diffuseColor.a *= 1.0 + mip * 0.55; /* de longe a folha fina não some */\ndiffuseColor.rgb *= (0.55 + 1.25 * clamp(alto, 0.0, 1.0)) * mix(vec3(1.12, 0.96, 0.86), vec3(0.74, 0.80, 0.72), tom); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))) * mix(vec3(1.12, 1.0, 0.72), vec3(0.95, 1.0, 0.85), fract(tom * 7.0)), diffuseColor.rgb, 0.45 + 0.35 * fract(tom * 13.0));"); }; m.customProgramCacheKey = () => "tributario-planta"; return m;
}
/** Os dois vãos de verdade (sair da sala de baixo, entrar na seguinte): batentes de concreto e túneis. Nenhuma porta de enfeite: porta que se vê é porta que abre (usuário, 26/12). */
export function vaos(p: Pedreiro, sobe: boolean) {
  const a = VAO.L / 2, h = VAO.H, e = 0.36, z0 = -D - 0.05, z1 = -D + 0.75;
  for (const [x, y] of [[0, 0], [PORTA_DE_CIMA, sobe ? ANDAR : 0]]) {
    p.caixa("portal", x - a - e, x - a, y - 0.2, y + h + e, z0, z1); p.caixa("portal", x + a, x + a + e, y - 0.2, y + h + e, z0, z1); p.caixa("portal", x - a, x + a, y + h, y + h + e, z0, z1);
    p.caixa("pisoTunel", x - a, x + a, y - 0.2, y, z0, 0);
    const f0 = x ? -0.42 : 0; // onde o túnel começa: encostado na sala. A folha corre para dentro da parede, sem deixar fresta
    for (const s of [-1, 1]) { p.poly("portal", [[x + s * a, y, z1], [x + s * a, y, f0], [x + s * a, y + h, f0], [x + s * a, y + h, z1]], [-s, 0, 0], [x + s * a, y, z1]);
      p.poly("portal", [[x + s * a, y, f0], [x + s * (a + 0.4), y, f0], [x + s * (a + 0.4), y + h + 0.3, f0], [x + s * a, y + h + 0.3, f0]], [0, 0, 1]); p.caixa("fita", x + s * (a - 0.05), x + s * (a - 0.02), y + 0.004, y + 0.03, z1, -0.45);
      if (x) p.poly("portal", [[x + s * 1.2, y, f0], [x + s * 1.2, y, -0.28], [x + s * 1.2, y + h, -0.28], [x + s * 1.2, y + h, f0]], [-s, 0, 0]); } // o trilho da folha, entre o túnel e a parede da sala
    p.poly("portal", [[x - a, y + h, z1], [x + a, y + h, z1], [x + a, y + h, f0], [x - a, y + h, f0]], [0, -1, 0]);
    if (x) { p.poly("portal", [[x - 1.2, y + h, f0], [x + 1.2, y + h, f0], [x + 1.2, y + h, -0.28], [x - 1.2, y + h, -0.28]], [0, -1, 0]); p.poly("pisoTunel", [[x - 1.2, y + 0.001, 0], [x + 1.2, y + 0.001, 0], [x + 1.2, y + 0.001, f0], [x - 1.2, y + 0.001, f0]], [0, 1, 0]); }
  }
}
/** A rocha de perto: malha com o relevo da própria foto; plana só o bastante para a escada encostar, e some para trás nas beiradas. */
export function rocha(altura: (u: number, v: number) => number, passo = 0.3): THREE.BufferGeometry {
  const xa = -36, xb = 48, ya = -30, yb = 34, nx = Math.round((xb - xa) / passo), ny = Math.round((yb - ya) / passo), P = new Float32Array((nx + 1) * (ny + 1) * 3), U = new Float32Array((nx + 1) * (ny + 1) * 2), I: number[] = [];
  const onda = (x: number, y: number) => 0.5 + 0.25 * Math.sin(x * 0.31 + 1.7 * Math.sin(y * 0.13)) + 0.25 * Math.sin(y * 0.22 + 1.3 * Math.sin(x * 0.17 + 2));
  for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i++) {
    const x = xa + ((xb - xa) * k) / nx, y = ya + ((yb - ya) * j) / ny, fora = Math.max(0, XP - 1.2 - x, x - XF - 1.2), solto = Math.min(1, fora / 6), beira = Math.max(0, fora - 14) / 16, alto = Math.max(0, y - 20) / 14;
    let z = -D + 0.5 - 0.62 * altura(x / 7, y / 7) + 0.25 * solto - solto * 2.4 * onda(x, y) - solto * 0.8 * altura(x / 19 + 0.3, y / 19) + 16 * beira * beira + 7 * alto * alto;
    if (!solto) z = Math.max(z, -D + 0.02);
    P.set([x, y, z], i * 3); U.set([x, y], i * 2);
    if (j < ny && k < nx) I.push(i, i + nx + 1, i + 1, i + 1, i + nx + 1, i + nx + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("medida", new THREE.BufferAttribute(U, 2)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const guardado = new Map<string, Promise<Record<string, THREE.BufferGeometry>>>();
const traz = (nome: string) => { let p = guardado.get(nome); if (!p) { p = new GLTFLoader().loadAsync(FORA + nome + "?v=2" /* 29/12: o corrimão voltou; muda este número quando trocar um .glb daqui, para o app não usar o antigo guardado */).then(({ scene }) => { const r: Record<string, THREE.BufferGeometry> = {}; scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.setAttribute("medida", m.geometry.getAttribute("uv")); r[m.name] = m.geometry; } }); return r; }); p.catch(() => guardado.delete(nome)); guardado.set(nome, p); } return p; };
const lerAltura = async () => { const im = await new THREE.ImageLoader().loadAsync(FORA + "penhasco-altura.png"), c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 256, 256).data;
  const em = (i: number, j: number) => d[(((j % 256) + 256) % 256) * 1024 + (((i % 256) + 256) % 256) * 4] / 255;
  return (u: number, v: number) => { const a = u * 256 - 0.5, b = (1 - v) * 256 - 0.5, i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j; return (em(i, j) * (1 - s) + em(i + 1, j) * s) * (1 - t) + (em(i, j + 1) * (1 - s) + em(i + 1, j + 1) * s) * t; }; };

/** Monta a parte de fora no grupo g (na porta de saída da sala de baixo). nivel: o andar da sala de onde se sai (0 = o primeiro); sobe: a sala seguinte fica um andar acima. Devolve quem prepara a sombra do sol, uma vez só. */
export async function construirFora(g: THREE.Group, mats: MateriaisDeFora, nivel: number, sobe = true, mataToda = false): Promise<(r: THREE.WebGLRenderer) => void> {
  g.updateWorldMatrix(true, false); mats.paraSala.value.copy(g.matrixWorld).invert();
  const [esc, can, rio, plantas, altura] = await Promise.all([traz("escada.glb"), traz("canion.glb"), traz("rio.glb"), traz("plantas.glb"), lerAltura()]);
  const p = new Pedreiro(); vaos(p, sobe); mats.sol.degrau.value = sobe ? ANDAR : 0; p.montar(g, mats as unknown as Record<string, unknown>);
  const n = ABAIXO + ACIMA + 1, torre = new THREE.InstancedMesh(esc.andar, mats.aco, n), m = new THREE.Matrix4(); torre.name = "escada"; torre.frustumCulled = false; { const sol = solidoDe([esc.andar], 0.12, 1); g.userData.metal = (x: number, y: number, z: number) => { const k = Math.round(y / ANDAR); for (const q of [k - 1, k, k + 1]) if (q >= -ABAIXO && q <= ACIMA && sol(x, y - q * ANDAR, z + D)) return true; return false; }; } // o metal da torre: bichos que voam desviam dele
  for (let i = 0; i < n; i++) torre.setMatrixAt(i, m.makeTranslation(0, (i - ABAIXO) * ANDAR, -D)); g.add(torre);
  for (const [nome, k] of [["fecha-desce", 0], ["fecha-sobe", sobe ? 1 : 0]] as const) { const q = new THREE.Mesh(esc[nome], mats.aco); q.position.set(0, k * ANDAR, -D); q.name = nome; g.add(q); } // a escada continua, mas o passeio é só entre as duas salas
  const r = new THREE.Mesh(rocha(altura), mats.penhasco); r.name = "penhasco"; g.add(r);
  const c = new THREE.Mesh(can.canion, mats.canion), { p: s, rumo, k } = SITIO; c.name = "canion"; c.scale.setScalar(k); c.rotation.y = rumo + Math.PI / 2; c.position.set(-s[0] * k, -s[1] * k - nivel * ANDAR, -s[2] * k).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.rotation.y); c.frustumCulled = false; g.add(c);
  const tras = c.clone(); tras.name = "canion-tapa"; tras.position.y -= 0.12; tras.position.x += 0.1; c.renderOrder = 2; tras.renderOrder = 3; g.add(tras); /* por último: o que a escada e a rocha tapam nem é pintado */ // a mesma malha um dedo atrás: tapa as frestas entre os pedaços do escaneamento
  const agua = new THREE.Mesh(rio.agua, mats.rio), o = new THREE.Object3D(), cor = new THREE.Color();
  c.updateMatrix(); agua.name = "rio"; agua.matrixAutoUpdate = false; agua.matrix.copy(c.matrix); agua.frustumCulled = false; g.add(agua);
  for (const nome of Object.keys(plantas)) { if (nome.startsWith("em-")) continue; // cada espécie, perto (1) e longe (2), é desenhada de uma vez só
    const l = plantas["em-" + nome].getAttribute("position"), lu = plantas["em-" + nome].getAttribute("uv"), moitas = new THREE.InstancedMesh(plantas[nome], mats.moita, l.count);
    for (let i = 0; i < l.count; i++) { const luz = Math.floor(lu.getX(i) / 10), h = lu.getX(i) - luz * 10, v = lu.getY(i); o.position.fromBufferAttribute(l, i).applyMatrix4(c.matrix); o.position.y -= 0.04; o.rotation.y = v * 6.28; o.scale.set(h * (0.9 + 0.35 * v), h, h * (0.9 + 0.35 * v)); o.updateMatrix(); moitas.setMatrixAt(i, o.matrix); moitas.setColorAt(i, cor.setScalar(Math.min(1, 0.12 + luz * 0.1))); }
    if (!mataToda && nome.endsWith("-2") && !nome.startsWith("tamareira")) moitas.count = Math.ceil(l.count * 0.55); /* na escada, uma parte: não pesar (usuário, 27/12). A foto das janelas usa todas */ moitas.name = "plantas"; moitas.frustumCulled = false; g.add(moitas); }
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(760, 48, 24), mats.ceuAberto); ceu.name = "ceu-de-fora"; ceu.frustumCulled = false; g.add(ceu);
  return (rr) => { // sombra da escada na rocha e nela mesma: um desenho só, visto do sol (nada se mexe ali)
    const alvo = new THREE.WebGLRenderTarget(1024 * 2, 1024 * 2, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType) }), R = 13, cam = new THREE.OrthographicCamera(-R, R, R, -R, 1, 61), meio = new THREE.Vector3(5.2, ANDAR / 2, -D - 2), so = new THREE.Scene();
    const t = new THREE.InstancedMesh(esc.andar, new THREE.MeshBasicMaterial(), n); t.instanceMatrix.copy(torre.instanceMatrix); t.frustumCulled = false; so.add(t);
    cam.position.copy(meio).addScaledVector(SOL, 30); cam.lookAt(meio); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const antes = rr.getRenderTarget(); rr.setRenderTarget(alvo); rr.clear(); rr.render(so, cam); rr.setRenderTarget(antes); (t.material as THREE.Material).dispose(); t.dispose();
    mats.sol.mapa.value = alvo.depthTexture; mats.sol.matriz.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  };
}

/* ============ AS PORTAS DE CORRER ============ */
/** Folha de corten com puxador de latão, no vão (largura l) que olha para +z. Quem a move é a galeria. */
export function folhaDeCorrer(nome: string, l: number, mats: { corten: THREE.Material; latao: THREE.Material }) {
  const p = new Pedreiro(), g = new THREE.Group(), a = l / 2 + 0.06, h = VAO.H + 0.06; p.caixa("corten", -a, a, 0.006, h, -0.03, 0.03); for (const z of [-0.05, 0.05]) p.caixa("latao", a - 0.3, a - 0.26, 0.85, 1.75, z - 0.02, z + 0.02);
  p.montar(g, mats); g.name = nome; g.userData.passo = l + 0.12; return g;
}
