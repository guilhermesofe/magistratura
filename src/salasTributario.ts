// DIREITO TRIBUTÁRIO: Sala 1 · A Fortaleza das Limitações (render do usuário, 24/12). Cofre cívico, brutalismo mineral: nada branco, nada espelhado.
// Eixo da sala: entra em z = 0 e segue para -z. Paredes em talude (contrafortes de ardósia com faixa de travertino) e, entre eles, painéis de corten.
// Dois níveis: térreo e passarela (mezanino) à esquerda, com escada reta. Anda-se por ALTURA DE PISO (pisoTributario): a escada é uma rampa lisa.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ouro } from "./ouro";

export type SalaTributario = "fortaleza";
export const SALAS_TRIBUTARIO: SalaTributario[] = ["fortaleza"];
export const ehTributario = (e: string): e is SalaTributario => (SALAS_TRIBUTARIO as string[]).includes(e);
export const TITULO_TRIBUTARIO: Record<SalaTributario, string> = { fortaleza: "A Fortaleza das Limitações" };
/** Aulas do Intensivo I que moram nesta sala: poder de tributar e suas limitações (princípios, anterioridade, imunidades). */
const AULAS: Record<SalaTributario, number[]> = { fortaleza: [1, 4, 5, 6, 7, 8] };
export const salaTributario = (curso: string | null | undefined, aula: number | null | undefined): SalaTributario | undefined =>
  (curso ?? "").trim().toLowerCase() === "intensivo i" ? SALAS_TRIBUTARIO.find((s) => AULAS[s].includes(aula ?? 0)) : undefined;

/* ============ MEDIDAS (metros) ============ */
type V3 = [number, number, number];
const CF = 4.6, BAIA = 1.9, PASSO = CF + BAIA, N = 5; // contraforte, painel de corten, e quantos contrafortes por lado
export const FORTALEZA = { L: 15, C: N * CF + (N - 1) * BAIA };
const { L, C } = FORTALEZA, TOPO = 12.6; // as paredes passam do forro e somem na luz das fendas
const PE = 6.6, FACE = 7.05, FUNDO_BAIA = 7.45, TAL = 3.4, FAIXA = 4.65; // pé do talude, face de cima, corten, onde acaba o talude e onde acaba o travertino
const LEN = Math.atan((FACE - PE) / TAL); // inclinação do talude
const FORRO = 4.2, VIGA = 10.3; // meia-largura do forro de caixotões e a face de baixo das vigas
const MEZ = { y: 4.8, x: -4.75, z1: -19.4, x1: -1.2 }; // passarela: altura, beira, fim e a ponta do patamar
const ESC = { x: -3.25, W: 2.2, z0: -8.2, z1: -17.2, lance: 3.9, n: 12 }; // escada reta: meio, largura, pé, topo, lance e degraus por lance (patamar no meio)
export const MEDIDAS_TRIBUTARIO: Record<SalaTributario, { L: number; C: number }> = { fortaleza: { L, C } };
/** Porta de saída (quando houver a sala 2): no último painel de corten da esquerda. */
export const saidaTributario = () => ({ z: -(3 * PASSO + CF + BAIA / 2), y: 0 });
export const PORTA_TRIB = { L: BAIA, H: 3.05 };
const EXPOSITORES: { x: number; z: number; w: number; d: number; h: number }[] = [{ x: 2.7, z: -7, w: 2.3, d: 1.5, h: 0.46 }, { x: 2.3, z: -14.6, w: 1.9, d: 1.3, h: 0.46 }, { x: -0.6, z: -23.4, w: 1.9, d: 1.2, h: 0.46 }];
const BANCO = { x: 0.2, z: -18.6, w: 0.5, d: 1.8, h: 0.45 };
const COLUNAS: [number, number][] = [[MEZ.x1 - 0.12, MEZ.z1 + 0.12], [MEZ.x + 0.1, MEZ.z1 + 0.12], [ESC.x - ESC.W / 2 + 0.04, -12.7], [ESC.x + ESC.W / 2 - 0.04, -12.7]];

/* ============ ENCAIXE DO MEZANINO ENVIADO EM .glb ============
 * Pôr o arquivo em public/ e escrever o caminho em `url`: a passarela provisória some e entra ele. position/rotation/scale: ajuste livre (rotação em graus).
 * bronze: troca os materiais do arquivo por bronze envelhecido (some a sombra pintada do escaneamento). O chão que se pisa continua o de MEZ e ESC, acima. */
export const MEZANINO_GLB = { url: "", position: [0, 0, 0] as V3, rotation: [0, 0, 0] as V3, scale: 1, bronze: true };

/* ============ ANDAR EM DOIS NÍVEIS ============ */
/** Altura da rampa lisa que cobre os degraus (o corpo não trava nas quinas). */
export const rampaDaEscada = (z: number) => { const d = ESC.z0 - z, t = ESC.lance, meio = MEZ.y / 2, pat = ESC.z0 - ESC.z1 - 2 * t; return d <= 0 ? 0 : d < t ? (meio * d) / t : d < t + pat ? meio : Math.min(MEZ.y, meio + (meio * (d - t - pat)) / t); };
/** Altura do piso em (x, z) para quem está na altura y; null: ali não se pisa (parede, guarda-corpo, vazio). m = folga do corpo. */
export function pisoTributario(x: number, z: number, y: number, m = 0.42): number | null {
  if (z > -m || z < -C + m) return null;
  const naEscada = Math.abs(x - ESC.x) < ESC.W / 2 - 0.3 && z <= ESC.z0 && z > ESC.z1, r = rampaDaEscada(z), g = 0.34;
  if (naEscada && Math.abs(r - y) < 0.6) return r;
  if (y > MEZ.y - 0.5) { // em cima: passarela e patamar; os guarda-corpos são barreiras
    const parede = x > -FACE + m, passarela = x < MEZ.x - g && z > MEZ.z1 + g, patamar = x < MEZ.x1 - g && z > MEZ.z1 + g && z < ESC.z1 - (Math.abs(x - ESC.x) < ESC.W / 2 - 0.3 ? 0 : g);
    return parede && (passarela || patamar) ? MEZ.y : null;
  }
  if (Math.abs(x) > PE - m && !(x < 0 && x > -FUNDO_BAIA && Math.abs(z - saidaTributario().z) < BAIA / 2 - m)) return null;
  if (Math.abs(x - ESC.x) < ESC.W / 2 + 0.3 && z < ESC.z0 + 0.3 && z > ESC.z1 && r < 2.35 && !(z > ESC.z0 && Math.abs(x - ESC.x) < ESC.W / 2 - 0.3)) return null; // a escada baixa não se atravessa
  const perto = (a: number, b: number, w: number, d: number, f = 0.32) => Math.abs(x - a) < w / 2 + f && Math.abs(z - b) < d / 2 + f;
  if (EXPOSITORES.some((e) => perto(e.x, e.z, e.w, e.d)) || perto(BANCO.x, BANCO.z, BANCO.w, BANCO.d) || COLUNAS.some(([a, b]) => perto(a, b, 0.14, 0.14))) return null;
  return 0;
}

/* ============ LUGARES DAS OBRAS ============ */
export interface LugarTributario { x: number; z: number; nx: number; nz: number; y: number; /** o quanto a obra se deita com o talude (rad) */ deita: number; luz: V3; forca: number; alcance: number }
/** Na ordem do passeio: a nave (alternando os lados), a passarela e, por último, atrás da escada. Uma obra por contraforte. */
export const LUGARES_TRIBUTARIO: LugarTributario[] = ([[-1, 0, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [-1, 3, 0], [1, 3, 0], [-1, 4, 0], [1, 4, 0], [-1, 2, 1], [-1, 1, 1], [-1, 0, 1], [-1, 2, 0], [-1, 1, 0]] as const).map(([s, k, alto]) => {
  const z = -(k * PASSO + CF / 2), sob = s < 0 && !alto && z > MEZ.z1;
  return { x: s * (alto ? FACE : PE), z, nx: -s, nz: 0, y: alto ? MEZ.y : 0, deita: alto ? 0 : LEN, luz: [s * (sob ? 5.1 : FORRO), sob ? 4.38 : VIGA, z], forca: sob ? 16 : alto ? 120 : 230, alcance: sob ? 8 : 18 };
});
export const lugarTributario = (i: number) => LUGARES_TRIBUTARIO[i % LUGARES_TRIBUTARIO.length];

/* ============ MATERIAIS ============ */
const foto = (url: string, cor: boolean) => { const t = new THREE.Texture(); t.userData.url = url; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = cor ? 4 : 1; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const largo = (t: THREE.Texture, k: number) => { t.repeat.set(k, k); return t; };
/** O que o metal reflete: fendas frias em cima, pedra escura em volta e o âmbar do rodapé. */
let reflexo: THREE.CanvasTexture | null = null;
const cofre = () => { if (reflexo) return reflexo; const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 128);
  for (const [k, cor] of [[0, "#5b5f62"], [0.25, "#4a5254"], [0.5, "#3a3f40"], [0.62, "#6a4a30"], [0.75, "#6e6355"], [1, "#6b6458"]] as const) g.addColorStop(k, cor);
  x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.filter = "blur(3px)"; x.fillStyle = "#f4f9ff"; for (const k of [24, 88, 152, 216]) x.fillRect(k, 8, 20, 30);
  reflexo = new THREE.CanvasTexture(c); reflexo.mapping = THREE.EquirectangularReflectionMapping; reflexo.colorSpace = THREE.SRGBColorSpace; return reflexo; };

/** A LUZ da sala, em conta (sem luzes de verdade nem sombra a calcular): fendas frias do teto, manchas de sol, janelas do desfiladeiro e o âmbar rasante no pé do corten. */
const LUZ = `
vec3 luzDaFortaleza(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), s = p.x < 0.0 ? -1.0 : 1.0, piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y), desce = max(12.2 - p.y, 0.0);
  float ceu = mix(mix(0.34 + 1.25 * exp(-desce / 3.4), 0.36 + 0.34 * smoothstep(2.6, 6.4, ax) + 0.5 * smoothstep(3.5, 6.0, p.y) * smoothstep(3.8, 5.0, ax), piso), 0.17, forro);
  float ritmo = smoothstep(0.55, 0.1, abs(mod(-p.z, 5.1) - 2.55)); // as vigas das fendas fazem sombra no alto da parede
  ceu *= 1.0 - 0.5 * ritmo * exp(-desce / 1.7) * (1.0 - piso);
  ceu *= clamp(0.34 + 1.36 * dot(n, normalize(vec3(-s * 0.55, 1.0, 0.12))), 0.04, 2.0) * mix(1.0, 0.7, piso);
  float sob = smoothstep(${(MEZ.x + 0.9).toFixed(2)}, ${(MEZ.x - 0.5).toFixed(2)}, p.x) * smoothstep(${(MEZ.z1 - 1).toFixed(2)}, ${(MEZ.z1 + 0.6).toFixed(2)}, p.z) * (1.0 - smoothstep(4.3, 4.72, p.y)); // sombra embaixo da passarela
  ceu *= 1.0 - 0.6 * sob;
  float canto = 1.0 - 0.45 * piso * exp(-max(${PE.toFixed(2)} - ax, 0.0) / 0.4) * step(p.y, 0.3) - 0.3 * (1.0 - piso) * exp(-p.y / 0.5);
  vec3 total = vec3(0.86, 0.94, 1.0) * ceu * canto + vec3(1.0, 0.86, 0.7) * 0.07;
  float viga = smoothstep(9.9, 10.5, p.y) * (1.0 - piso) * (1.0 - forro); // as laterais das vigas acendem com o céu das fendas (ideia do "Brutalist Interior" do usuário)
  total += vec3(0.88, 0.95, 1.0) * viga * (0.95 * clamp(n.x * s, 0.0, 1.0) * exp(-max(4.2 - ax, 0.0) / 1.7) + 0.38 * abs(n.z) * smoothstep(1.5, 4.2, ax));
  vec3 v = vec3(clamp(p.x, -5.0, 5.0), 4.5, -${C.toFixed(1)}) - p; float d = length(v); // janelas do fundo
  total += vec3(1.0, 0.9, 0.74) * 0.95 * exp(-d / 6.5) * clamp(dot(n, v / d) + 0.2, 0.0, 1.0) * canto;
  vec3 S = vec3(-0.40, 0.86, -0.32); float t = (10.9 - p.y) / S.y; vec3 q = p + S * t; float qx = abs(q.x); // sol pela fenda
  float raio = smoothstep(4.25, 4.6, qx) * smoothstep(7.0, 6.7, qx) * smoothstep(0.28, 0.5, abs(mod(-q.z, 5.1) - 2.55)) * step(0.0, t) * step(q.z, 0.0);
  total += vec3(1.0, 0.93, 0.82) * raio * clamp(dot(n, S) + 0.1, 0.0, 1.0) * mix(0.16, 1.9, smoothstep(2.0, 9.5, p.y)) * (1.0 - 0.9 * sob);
  float k = clamp(floor((-p.z - ${(CF / 2).toFixed(1)}) / ${PASSO.toFixed(1)}), 0.0, ${(N - 2).toFixed(1)}), zc = -(k * ${PASSO.toFixed(1)} + ${(CF + BAIA / 2).toFixed(2)}); // a fita no pé do painel de corten mais perto
  vec3 f = vec3(s * 7.22, 0.02, clamp(p.z, zc - ${(BAIA / 2 - 0.05).toFixed(2)}, zc + ${(BAIA / 2 - 0.05).toFixed(2)})) - p; float r = length(f);
  float dentro = max(step(${(PE - 0.02).toFixed(2)}, ax) * step(abs(p.z - zc), ${(BAIA / 2 + 0.02).toFixed(2)}), piso);
  total += vec3(1.0, 0.66, 0.36) * dentro * (clamp(dot(n, f / max(r, 0.01)), 0.0, 1.0) + 0.3) * 1.7 / (0.25 + r + 0.75 * r * r) * smoothstep(5.5, 1.0, r);
  return total * 3.14159;
}`;
interface OpMineral { rough: number; metal?: number; /** placa: largura, altura (m) e mata-junta */ placa?: V3; relevo?: number; /** metros que a foto cobre */ lado?: number; brilho?: number; /** a foto já traz as juntas: corre inteira pela parede, medida na sala, virada ao acaso em cada módulo */ inteira?: boolean; /** peça escaneada: a foto é o mapa dela (uv próprio) */ peca?: boolean }
export function materiaisTributario() {
  const paraSala = { value: new THREE.Matrix4() };
  const mineral = (url: string, hex: number, { rough, metal = 0, placa = [60, 60, 0], relevo = 1, lado = 3, brilho = 0.5, inteira = false, peca = false }: OpMineral, claro = 0.5) => {
    const rel = foto(url.replace(".jpg", "-relevo.jpg"), false), cor = new THREE.Color(hex).multiplyScalar(1 / claro); // a foto tem média 0,5: a cor pedida é a que se vê
    const m = new THREE.MeshStandardMaterial({ color: cor, map: foto(url, true), roughness: rough, metalness: metal, ...(metal ? { envMap: cofre(), envMapIntensity: brilho } : {}) });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { relevoMap: { value: rel }, placa: { value: new THREE.Vector3(...placa) }, forca: { value: relevo }, paraSala });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 medida; varying vec2 vMed; varying vec3 vPs, vNs, vNw; uniform mat4 paraSala;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMed = medida; vec4 pw = modelMatrix * vec4(transformed, 1.0); vPs = (paraSala * pw).xyz; vNw = mat3(modelMatrix) * normal; vNs = mat3(paraSala) * vNw;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vMed; varying vec3 vPs, vNs, vNw; uniform mat4 paraSala; uniform sampler2D relevoMap; uniform vec3 placa; uniform float forca;\n${LUZ}`)
        .replace("#include <map_fragment>", `vec2 gx = fwidth(vMed); float px = max(gx.x, gx.y);
          vec2 pl = vMed / placa.xy; pl.x += 0.5 * placa.z * mod(floor(pl.y), 2.0); vec2 id = floor(pl), de = (fract(pl) - 0.5) * placa.xy, falta = placa.xy * 0.5 - abs(de);
          vec4 sorte = fract(fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453) * vec4(1.0, 57.31, 113.7, 239.1));
          vec2 uvp = vMed / ${lado.toFixed(2)} + sorte.xy;
          ${inteira ? `vec3 an = abs(vNs); uvp = (an.y > 0.7 ? vPs.xz : an.x > 0.7 ? vPs.zy : vPs.xy + vec2(${FUNDO_BAIA.toFixed(2)}, 0.0)) / ${lado.toFixed(2)}; sorte = fract(sin(dot(floor(uvp), vec2(127.1, 311.7))) * vec4(43758.5453, 1.0, 1.0, 2357.77)); float vira = sorte.x < 0.5 ? -1.0 : 1.0; uvp.x *= vira; sorte.w = 0.25 + 0.5 * sorte.w;` : "float vira = 1.0;"} ${peca ? "uvp = vMed; sorte.w = 0.5;" : ""}
          diffuseColor.rgb *= texture2D(map, uvp).rgb * (0.86 + 0.28 * sorte.w);
          vec3 rl = texture2D(relevoMap, uvp).rgb * 2.0 - 1.0; rl.x *= vira; float junta = min(falta.x, falta.y), tapa = clamp((0.004 - junta) / px + 0.5, 0.0, 1.0) * min(1.0, 0.3 + 0.004 / px);
          diffuseColor.rgb *= 1.0 - 0.6 * tapa; vec2 incl = rl.xy * forca + sign(de) * smoothstep(0.018, 0.004, falta) * min(1.0, 0.012 / px) * 0.5;
          vec3 No = normalize(vNw), To = abs(No.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), No)), Bo = cross(No, To), Np = normalize(No + To * incl.x + Bo * incl.y);
          vec3 Ns = normalize(vNs), Ts = abs(Ns.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), Ns)), Nps = normalize(Ns + Ts * incl.x + cross(Ns, Ts) * incl.y);`)
        .replace("vec3 Ns = normalize(vNs), Ts", peca ? `vec3 q0 = dFdx(vPs), q1 = dFdy(vPs), nS = normalize(vNs), p1 = cross(q1, nS), p0 = cross(nS, q0); vec2 s0 = dFdx(vMed), s1 = dFdy(vMed); vec3 tp = p1 * s0.x + p0 * s1.x, bp = p1 * s0.y + p0 * s1.y; float dt = max(dot(tp, tp), dot(bp, bp)), es = dt == 0.0 ? 0.0 : inversesqrt(dt);
          vec3 nR = normalize(nS + (tp * rl.x + bp * rl.y) * es * forca); incl = vec2(0.0); vec3 Ns = nR, Ts` : "vec3 Ns = normalize(vNs), Ts").replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness * (1.0 + rl.z * 0.35) + tapa * 0.3, 0.06, 1.0);")
        .replace("#include <normal_fragment_maps>", peca ? "normal = normalize((viewMatrix * vec4(transpose(mat3(paraSala)) * Nps, 0.0)).xyz);" : "normal = normalize((viewMatrix * vec4(Np, 0.0)).xyz);")
        .replace("#include <lights_fragment_end>", "irradiance = luzDaFortaleza(vPs, Nps, Ns);\n#include <lights_fragment_end>");
    };
    m.customProgramCacheKey = () => `tributario${lado}${inteira}${peca}`; return Object.assign(m, { relevo: rel });
  };
  const T = "/galerias/salas/tributario/", ardosia: OpMineral = { rough: 0.9, lado: 2.6 }; // as pedras são as do usuário (scripts/pedra-tributario.py): a cor da foto manda, aqui só se acerta o claro
  return { paraSala,
    ardosia: mineral(`${T}ardosia.jpg`, 0x454c49, { ...ardosia, placa: [CF / 2, 1.72, 0] }), ardosiaAlta: mineral(`${T}ardosia.jpg`, 0x454c49, { ...ardosia, placa: [CF / 2, 3.2, 0] }),
    corten: mineral(`${T}corten.jpg`, 0x777a78, { rough: 0.65, metal: 0.3, placa: [BAIA / 2, 2.6, 0], lado: 2.4, brilho: 0.7 }),
    travertino: mineral(`${T}travertino.jpg`, 0xcfc6b4, { rough: 0.85, placa: [CF / 2, 1.25, 0], lado: 2.2 }, 0.55),
    calcario: mineral(`${T}calcario.jpg`, 0x9b9382, { rough: 0.95, placa: [1.8, 0.9, 1], lado: 2 }),
    concreto: mineral(`${T}forma.jpg`, 0x918b83, { rough: 0.9, lado: (2 * FUNDO_BAIA) / 5, inteira: true }), viga: mineral(`${T}concreto.jpg`, 0x6d6964, { rough: 0.92, lado: 4.8 }),
    basalto: mineral(`${T}rocha.jpg`, 0x46484a, { rough: 0.9, lado: 1.3, relevo: 0.8 }), bronze: ouro({ color: 0x84684a, metalness: 0.9, roughness: 0.4, envMap: cofre(), envMapIntensity: 1.5 }, { mapa: largo(foto(`${T}corten.jpg`, true), 0.7), media: 0.2 }), // bronze envelhecido: o metal polido das galerias, em tom de bronze, com a pátina lisa da chapa do usuário
    latao: ouro({ color: 0xc5a059, metalness: 0.95, roughness: 0.3 }, { mapa: largo(foto(`${T}latao.jpg`, true), 0.9), media: 0.4 }), // latão desta sala (cor pedida pelo usuário): os riscos do ouro + a pátina do Metal042A que ele enviou
    alasca: mineral(`${T}alasca-9.jpg`, 0x8a8178, { rough: 0.8, peca: true }, 0.4), // a rocha escaneada do usuário (expositores)
    ceu: new THREE.MeshBasicMaterial({ color: 0xf2f7fb }), fita: new THREE.MeshBasicMaterial({ color: 0xffc98a }), sombra: new THREE.MeshBasicMaterial({ color: 0x060606 }),
    nevoa: new THREE.MeshBasicMaterial({ color: 0x706558 }), // a névoa no fundo do vale, para quem olha do alto
    fora: new THREE.MeshBasicMaterial({ map: foto(`${T}desfiladeiro.jpg`, true), side: THREE.BackSide, fog: false }) };
}
export type MateriaisTributario = ReturnType<typeof materiaisTributario>;
type Nome = Exclude<keyof MateriaisTributario, "paraSala" | "fora" | "nevoa">;

/* ============ PEDREIRO: junta tudo por material (poucas peças para a placa de vídeo) ============ */
class Pedreiro {
  b = new Map<Nome, { p: number[]; n: number[]; m: number[] }>();
  /** Polígono plano; olha = para que lado a face aparece. medida: metros desde `de` (o canto da peça), para as placas nascerem na quina. */
  poly(mat: Nome, pts: V3[], olha: V3, de: V3 = pts[0], sorte = 0) {
    const v = (i: number) => new THREE.Vector3(...pts[i]), nn = v(1).sub(v(0)).cross(v(2).sub(v(0))).normalize(); if (nn.dot(new THREE.Vector3(...olha)) < 0) { pts = [...pts].reverse(); nn.negate(); }
    const t = Math.abs(nn.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0).cross(nn).normalize(), bi = nn.clone().cross(t), o = new THREE.Vector3(...de), a = this.b.get(mat) ?? { p: [], n: [], m: [] }; this.b.set(mat, a);
    const us = pts.map((q) => new THREE.Vector3(...q).sub(o)), med = us.map((q) => [q.dot(t) + sorte * 92, q.dot(bi)]); // 92 m = múltiplo das larguras de placa: outra pedra, mesma junta
    for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) { a.p.push(...pts[k]); a.n.push(nn.x, nn.y, nn.z); a.m.push(...med[k]); }
  }
  caixa(mat: Nome, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, sorte = 0) {
    const f = (a: V3, b: V3, c: V3, d: V3, o: V3) => this.poly(mat, [a, b, c, d], o, a, sorte);
    f([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, z0 < z1 ? -1 : 1]); f([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, z0 < z1 ? 1 : -1]);
    f([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); f([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]);
    f([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]); f([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
  }
  /** Barra de seção l x a, de um ponto a outro (corrimão, longarina). */
  barra(mat: Nome, de: V3, ate: V3, l: number, a: number) {
    const A = new THREE.Vector3(...de), B = new THREE.Vector3(...ate), d = B.clone().sub(A).normalize(), s = Math.abs(d.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : d.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), u = s.clone().cross(d);
    const q = (p: THREE.Vector3, i: number, j: number) => p.clone().addScaledVector(s, (i * l) / 2).addScaledVector(u, (j * a) / 2).toArray() as V3;
    for (const [i, j, i2, j2, n] of [[-1, -1, -1, 1, s.clone().negate()], [1, -1, 1, 1, s], [-1, 1, 1, 1, u], [-1, -1, 1, -1, u.clone().negate()]] as [number, number, number, number, THREE.Vector3][]) this.poly(mat, [q(A, i, j), q(B, i, j), q(B, i2, j2), q(A, i2, j2)], n.toArray() as V3);
    for (const [p, n] of [[A, d.clone().negate()], [B, d]] as [THREE.Vector3, THREE.Vector3][]) this.poly(mat, [q(p, -1, -1), q(p, 1, -1), q(p, 1, 1), q(p, -1, 1)], n.toArray() as V3);
  }
  montar(g: THREE.Object3D, mats: MateriaisTributario) {
    for (const [k, a] of this.b) { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(a.p, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(a.n, 3)); geo.setAttribute("medida", new THREE.Float32BufferAttribute(a.m, 2)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(a.m, 2));
      const m = new THREE.Mesh(geo, mats[k]); m.name = k; m.receiveShadow = true; m.castShadow = k === "bronze"; g.add(m); }
  }
}

/* ============ PEÇAS ============ */
function paredeLateral(p: Pedreiro, s: number, porta: boolean) {
  const cara: V3 = [-s, 0, 0];
  for (let k = 0; k < N; k++) {
    const z0 = -k * PASSO, z1 = z0 - CF, sorte = k + (s > 0 ? 7 : 1), de = (x: number, y: number): V3 => [x, y, s > 0 ? z1 : z0], faixa = (m: Nome, x0: number, y0: number, x1: number, y1: number) => {
      p.poly(m, [[s * x0, y0, z0], [s * x0, y0, z1], [s * x1, y1, z1], [s * x1, y1, z0]], cara, de(s * x0, y0), sorte);
      for (const [z, n, tem] of [[z0, 1, k > 0], [z1, -1, k < N - 1]] as const) if (tem) p.poly(m, [[s * x0, y0, z], [s * FUNDO_BAIA, y0, z], [s * FUNDO_BAIA, y1, z], [s * x1, y1, z]], [0, 0, n], [s * FUNDO_BAIA, y0, z], sorte); }; // as faces que olham para o corten
    p.caixa("sombra", s * (PE + 0.07), s * FUNDO_BAIA, 0, 0.1, z1 + 0.05, z0 - 0.05); // sombra no rodapé: a parede parece solta do chão
    faixa("ardosia", PE, 0.08, FACE, TAL); p.poly("ardosia", [[s * PE, 0.08, z0], [s * PE, 0.08, z1], [s * (PE + 0.1), 0.08, z1], [s * (PE + 0.1), 0.08, z0]], [0, -1, 0]);
    faixa("travertino", FACE, TAL, FACE, FAIXA); faixa("ardosiaAlta", FACE, FAIXA, FACE, TOPO);
    for (const [y, x] of [[2.95, PE + (FACE - PE) * (2.95 / TAL)], [7.75, FACE]]) { // trilho de pendurar obra
      if (s > 0 || y < 4 || z1 > MEZ.z1 - 2) { p.caixa("bronze", s * (x - 0.09), s * (x - 0.05), y, y + 0.06, z1 + 0.5, z0 - 0.5); for (const z of [z1 + 0.9, z0 - 0.9]) p.caixa("bronze", s * (x - 0.06), s * (x + 0.02), y + 0.015, y + 0.045, z - 0.02, z + 0.02); } }
    if (k === N - 1) continue;
    const a = z1, b = z1 - BAIA, y0 = porta && s < 0 && k === 3 ? PORTA_TRIB.H : 0;
    p.poly("corten", [[s * FUNDO_BAIA, y0, a], [s * FUNDO_BAIA, y0, b], [s * FUNDO_BAIA, TOPO, b], [s * FUNDO_BAIA, TOPO, a]], cara, [s * FUNDO_BAIA, 0, s > 0 ? b : a], sorte);
    if (!y0) p.caixa("fita", s * 7.26, s * 7.34, 0.004, 0.03, b + 0.06, a - 0.06);
  }
}
function forro(p: Pedreiro) {
  p.poly("viga", [[-FORRO, 11.15, 0], [FORRO, 11.15, 0], [FORRO, 11.15, -C], [-FORRO, 11.15, -C]], [0, -1, 0]); // fundo dos caixotões
  for (const x of [-FORRO + 0.2, -1.4, 1.4, FORRO - 0.2]) p.caixa("viga", x - 0.2, x + 0.2, VIGA, Math.abs(x) > 2 ? TOPO : 11.2, -C, 0, x);
  const n = 12; for (let k = 0; k <= n; k++) { const z = -(C * k) / n; p.caixa("viga", -FORRO, FORRO, VIGA + 0.02, 11.2, Math.max(z - 0.18, -C), Math.min(z + 0.18, 0), k); }
  for (const s of [-1, 1]) { // fendas: vigas curtas e a luz do dia por cima
    for (let z = -2.55; z > -C; z -= 5.1) p.caixa("viga", s * FORRO, s * FUNDO_BAIA, 10.6, 11.5, z - 0.28, z + 0.28, z);
    p.poly("ceu", [[s * FORRO, TOPO - 0.05, 0], [s * FUNDO_BAIA, TOPO - 0.05, 0], [s * FUNDO_BAIA, TOPO - 0.05, -C], [s * FORRO, TOPO - 0.05, -C]], [0, -1, 0]);
  }
}
const JANELAS = [-4.75, -1.95, 1.95, 4.75], JL = 1.2, JH = 8.7;
function paredeDoFundo(p: Pedreiro) {
  const z = -C, e = 0.55, X = FUNDO_BAIA; let x = -X;
  for (const j of [...JANELAS, null]) { const fim = j === null ? X : j - JL / 2; p.caixa("concreto", x, fim, 0, JH, z - e, z, x); if (j !== null) x = j + JL / 2; }
  p.caixa("concreto", -X, X, JH, TOPO, z - e, z);
  for (const j of JANELAS) { p.caixa("concreto", j - JL / 2, j + JL / 2, 0, 0.12, z - e, z); for (const s of [-1, 1]) p.caixa("bronze", j + s * (JL / 2 - 0.02) - 0.02, j + s * (JL / 2 - 0.02) + 0.02, 0.12, JH, z - 0.36, z - 0.3); p.caixa("bronze", j - JL / 2, j + JL / 2, JH - 0.04, JH, z - 0.36, z - 0.3); }
}
function paredeDaEntrada(p: Pedreiro, porta: boolean) {
  const X = FUNDO_BAIA, v = 1.2; if (!porta) { p.caixa("concreto", -X, X, 0, TOPO, 0, 0.3); return; }
  p.caixa("concreto", -X, -v, 0, TOPO, 0, 0.3); p.caixa("concreto", v, X, 0, TOPO, 0, 0.3); p.caixa("concreto", -v, v, PORTA_TRIB.H, TOPO, 0, 0.3);
}
function pisoEFiletes(p: Pedreiro) {
  p.poly("calcario", [[-FUNDO_BAIA, 0, 0], [FUNDO_BAIA, 0, 0], [FUNDO_BAIA, 0, -C], [-FUNDO_BAIA, 0, -C]], [0, 1, 0]);
  for (const x of [-4.55, 0, 4.55]) p.caixa("latao", x - 0.014, x + 0.014, 0, 0.004, -C, 0);
  for (let k = 0; k < N - 1; k++) { const z = -(k * PASSO + CF + BAIA / 2); p.caixa("latao", -PE, PE, 0, 0.004, z - 0.014, z + 0.014); }
}
/** A rocha do Alasca do usuário saindo do piso (metade enterrada), com um tampo de latão onde a escultura pousa. */
async function rochas(g: THREE.Object3D, mats: MateriaisTributario) {
  const { scene } = await new GLTFLoader().loadAsync("/modelos/rochas/alasca-9.glb"); let geo: THREE.BufferGeometry | null = null; scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) geo = (o as THREE.Mesh).geometry; });
  if (!geo) throw new Error("rocha vazia"); const r = geo as THREE.BufferGeometry; const uv = r.getAttribute("uv"); r.setAttribute("medida", new THREE.Float32BufferAttribute(Array.from({ length: uv.count }, (_, i) => [uv.getX(i), 1 - uv.getY(i)]).flat(), 2)); /* a foto solta é virada */ r.computeBoundingBox(); const b = r.boundingBox!, p = new Pedreiro();
  EXPOSITORES.forEach(({ x, z, w, d, h }, i) => { const k = Math.min(w / (b.max.x - b.min.x), d / (b.max.z - b.min.z)) * 1.12, m = new THREE.Mesh(r, mats.alasca); m.name = "rocha"; m.scale.setScalar(k); m.rotation.y = [0.15, Math.PI - 0.2, 0.1][i]; m.position.set(x, h - b.max.y * k, z); m.castShadow = m.receiveShadow = true; g.add(m);
    p.caixa("latao", x - w * 0.2, x + w * 0.2, h - 0.12, h + 0.012, z - d * 0.2, z + d * 0.2); });
  p.montar(g, mats);
}
function banco(p: Pedreiro) {
  const { x, z, w, d, h } = BANCO; p.caixa("bronze", x - w / 2, x + w / 2, h - 0.05, h, z - d / 2, z + d / 2); for (const k of [-1, 1]) p.caixa("bronze", x - w / 2, x + w / 2, 0, h - 0.05, z + k * (d / 2 - 0.05) - 0.025, z + k * (d / 2 - 0.05) + 0.025);
}
/** Reserva, se o arquivo da rocha falhar: bloco lascado feito em conta. */
function expositores(p: Pedreiro) {
  let s = 11; const sorteio = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
  for (const { x, z, w, d, h } of EXPOSITORES) { // bloco de basalto lascado, tampo de latão embutido
    const nx = 9, nz = 6, ny = 3, por = (a: V3, n: V3): V3 => { const e = a[1] < 0.07 || a[1] > h - 0.01 ? 0.02 : 0.09; return [a[0] + n[0] * sorteio() * e + sorteio() * 0.04 * Math.abs(n[2]), a[1] + (a[1] < 0.07 || a[1] > h - 0.01 ? 0 : sorteio() * 0.06), a[2] + n[2] * sorteio() * e + sorteio() * 0.04 * Math.abs(n[0])]; };
    const quina = new Map<string, V3>(), pt = (a: V3, n: V3) => { const k = a.map((q) => q.toFixed(3)).join(); let v = quina.get(k); if (!v) quina.set(k, (v = por(a, n))); return v; };
    const lado = (n: V3, q: (u: number, v: number) => V3, nu: number) => { for (let i = 0; i < nu; i++) for (let j = 0; j < ny; j++) { const [a, b, c, e] = [q(i / nu, j / ny), q((i + 1) / nu, j / ny), q((i + 1) / nu, (j + 1) / ny), q(i / nu, (j + 1) / ny)].map((t) => pt(t, n)); p.poly("basalto", [a, b, c], n, [x, 0, z]); p.poly("basalto", [a, c, e], n, [x, 0, z]); } }, y = (v: number) => 0.06 + v * (h - 0.06);
    for (const k of [-1, 1]) { lado([0, 0, k], (u, v) => [x - w / 2 + u * w, y(v), z + (k * d) / 2], nx); lado([k, 0, 0], (u, v) => [x + (k * w) / 2, y(v), z - d / 2 + u * d], nz); }
    p.poly("basalto", [[x - w / 2, h - 0.004, z - d / 2], [x + w / 2, h - 0.004, z - d / 2], [x + w / 2, h - 0.004, z + d / 2], [x - w / 2, h - 0.004, z + d / 2]], [0, 1, 0]);
    p.caixa("sombra", x - w / 2 + 0.1, x + w / 2 - 0.1, 0, 0.07, z - d / 2 + 0.1, z + d / 2 - 0.1); p.caixa("latao", x - w / 2 + 0.07, x + w / 2 - 0.07, h - 0.02, h + 0.018, z - d / 2 + 0.07, z + d / 2 - 0.07);
  }
}
/** Passarela e escada retas de bronze: ficam até entrar um .glb em MEZANINO_GLB. */
function mezaninoProvisorio(p: Pedreiro) {
  const y = MEZ.y, B: Nome = "bronze", ripas = 4;
  const guarda = (a: V3, b: V3, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.5))) => { const em = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t];
    for (let i = 0; i <= n; i++) p.barra(B, em(i / n, -0.2), em(i / n, 1.03), 0.045, 0.045); p.barra(B, em(0, 1.05), em(1, 1.05), 0.06, 0.045); for (let k = 1; k <= ripas; k++) p.barra(B, em(0, 0.12 + (k - 1) * 0.24), em(1, 0.12 + (k - 1) * 0.24), 0.018, 0.018); };
  p.caixa(B, -FUNDO_BAIA, MEZ.x, y - 0.06, y, MEZ.z1, 0); p.caixa(B, MEZ.x, MEZ.x1, y - 0.06, y, MEZ.z1, ESC.z1); // chapas do piso
  const viga = (x0: number, x1: number, z0: number, z1: number) => { const deX = x1 - x0 > z1 - z0, e = 0.05, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2; // perfil em I
    for (const [a, b] of [[y - 0.4, y - 0.375], [y - 0.085, y - 0.06]]) p.caixa(B, deX ? x0 : xm - 0.08, deX ? x1 : xm + 0.08, a, b, deX ? zm - 0.08 : z0, deX ? zm + 0.08 : z1); p.caixa(B, deX ? x0 : xm - e / 2, deX ? x1 : xm + e / 2, y - 0.38, y - 0.08, deX ? zm - e / 2 : z0, deX ? zm + e / 2 : z1); };
  viga(MEZ.x - 0.12, MEZ.x, MEZ.z1, 0); viga(MEZ.x1 - 0.1, MEZ.x1, MEZ.z1, ESC.z1); viga(-FUNDO_BAIA, MEZ.x1, MEZ.z1, MEZ.z1 + 0.1); viga(MEZ.x, MEZ.x1, ESC.z1 - 0.1, ESC.z1);
  for (let k = 0; k < 12; k++) viga(-FUNDO_BAIA, MEZ.x - 0.1, -(k + 0.5) * 1.55 - 0.05, -(k + 0.5) * 1.55 + 0.05);
  for (const [x, z] of COLUNAS) p.barra(B, [x, 0, z], [x, z < -15 ? y - 0.38 : y / 2 - 0.15, z], 0.12, 0.12);
  const e0 = ESC.x - ESC.W / 2, e1 = ESC.x + ESC.W / 2, zp = ESC.z0 - ESC.lance, zq = ESC.z1 + ESC.lance, meio = y / 2, pisa = ESC.lance / ESC.n, sobe = meio / (ESC.n + 1);
  for (const [z, b] of [[ESC.z0, 0], [zq, meio]]) for (let i = 0; i < ESC.n; i++) { const a = z - i * pisa, t = b + (i + 1) * sobe; p.caixa(B, e0 + 0.05, e1 - 0.05, t - 0.045, t, a - pisa - 0.02, a); p.caixa(B, e0 + 0.05, e1 - 0.05, t - sobe, t - 0.045, a - 0.025, a - 0.01); }
  p.caixa(B, e0, e1, meio - 0.06, meio, zq, zp);
  for (const x of [e0, e1]) { p.barra(B, [x, 0.02, ESC.z0 + 0.03], [x, meio - 0.06, zp], 0.05, 0.3); p.barra(B, [x, meio - 0.15, zp], [x, meio - 0.15, zq], 0.05, 0.3); p.barra(B, [x, meio - 0.06, zq], [x, y - 0.12, ESC.z1], 0.05, 0.3);
    guarda([x, 0.12, ESC.z0], [x, meio + 0.02, zp], 3); guarda([x, meio, zp], [x, meio, zq], 1); guarda([x, meio + 0.12, zq], [x, y + 0.02, ESC.z1], 3); }
  guarda([MEZ.x, y, -0.06], [MEZ.x, y, ESC.z1]); guarda([MEZ.x, y, ESC.z1], [e0, y, ESC.z1], 1); guarda([e1, y, ESC.z1], [MEZ.x1, y, ESC.z1], 1); guarda([MEZ.x1, y, ESC.z1], [MEZ.x1, y, MEZ.z1]); guarda([MEZ.x1, y, MEZ.z1], [-FACE, y, MEZ.z1]);
}
/** Encaixa o .glb do mezanino (MEZANINO_GLB) no lugar do provisório. Falhou: fica o provisório. */
export async function encaixarMezanino(g: THREE.Object3D, mats: MateriaisTributario, op = MEZANINO_GLB): Promise<boolean> {
  if (!op.url) return false;
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(op.url);
  if (op.bronze) scene.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (!m.geometry.getAttribute("normal")) m.geometry.computeVertexNormals(); const uv = m.geometry.getAttribute("uv") ?? new THREE.Float32BufferAttribute(new Float32Array(m.geometry.getAttribute("position").count * 2), 2); m.geometry.setAttribute("medida", uv); m.geometry.setAttribute("uv", uv); m.material = mats.bronze; });
  scene.position.set(...op.position); scene.rotation.set(...(op.rotation.map((a) => (a * Math.PI) / 180) as V3)); scene.scale.setScalar(op.scale); scene.name = "mezanino"; const prov = g.getObjectByName("mezanino-provisorio"); if (prov) g.remove(prov); g.add(scene); return true;
}

/** Monta a sala no grupo g (que já está no seu lugar na cena). */
export async function construirTributario(g: THREE.Group, mats: MateriaisTributario, op: { primeira: boolean; ultima: boolean }) {
  g.updateWorldMatrix(true, false); mats.paraSala.value.copy(g.matrixWorld).invert();
  const p = new Pedreiro(); for (const s of [-1, 1]) paredeLateral(p, s, !op.ultima);
  forro(p); paredeDoFundo(p); paredeDaEntrada(p, !op.primeira); pisoEFiletes(p); banco(p); p.montar(g, mats);
  await rochas(g, mats).catch(() => { const e = new Pedreiro(); expositores(e); e.montar(g, mats); });
  const mz = new THREE.Group(), q = new Pedreiro(); mz.name = "mezanino-provisorio"; mezaninoProvisorio(q); q.montar(mz, mats); g.add(mz);
  const R = 26, fora = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 40, 48, 1, true, Math.PI / 2, Math.PI), mats.fora); fora.position.set(0, 11, -C); fora.name = "desfiladeiro"; g.add(fora);
  const nevoa = new THREE.Mesh(new THREE.CircleGeometry(R, 48), mats.nevoa); nevoa.rotation.x = -Math.PI / 2; nevoa.position.set(0, -8.95, -C); g.add(nevoa); // o desfiladeiro, curvo, longe das janelas
  await encaixarMezanino(g, mats).catch((e) => console.error("mezanino", e));
}
/** Corredor de concreto até a sala seguinte (entra em z = 0, sai à direita no fim). */
export function corredorTributario(g: THREE.Group, len: number, W: number, mats: MateriaisTributario) {
  const p = new Pedreiro(), h = PORTA_TRIB.H, a = W / 2;
  p.poly("calcario", [[-a, 0, 0], [a, 0, 0], [a, 0, -len], [-a, 0, -len]], [0, 1, 0]); p.poly("viga", [[-a, h, 0], [a, h, 0], [a, h, -len], [-a, h, -len]], [0, -1, 0]);
  p.caixa("concreto", -a - 0.1, -a, 0, h, -len, 0); p.caixa("concreto", a, a + 0.1, 0, h, -len + W, 0); p.caixa("concreto", -a, a, 0, h, -len - 0.1, -len); for (const s of [-1, 1]) p.caixa("fita", s * (a - 0.05), s * (a - 0.02), 0.004, 0.03, -len, 0); p.montar(g, mats);
}
