// DIREITO TRIBUTÁRIO: Sala 1 · A Fortaleza das Limitações (render do usuário, 24/12). Cofre cívico, brutalismo mineral: nada branco, nada espelhado.
// Eixo da sala: entra em z = 0 e segue para -z. Paredes em talude (contrafortes de ardósia com faixa de travertino) e, entre eles, painéis de corten.
// Dois níveis: térreo e passarela (mezanino) à esquerda, com escada reta. Anda-se por ALTURA DE PISO (pisoTributario): a escada é uma rampa lisa.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ouro } from "./ouro";
import { Pedreiro, type V3 } from "./pedreiro";
import { aguaDoRio, CEU_DE_FORA, folhaDeCorrer, FUROS, LUZ_FORA, pintarCanion, pintarMoita, ROCHA_GLSL, solDeFora } from "./escadaNaRocha";
import { aguaDaNascente, construirNascente, giraCeu, GIRA_CEU, lugaresNascente, LUZ_NASCENTE, NASCENTE, pisoNascente, PORTA_NASCENTE, valeDaNascente } from "./salaNascente";
import { type Expositor, type SalaNova, vistaDoCanion } from "./salaModelo";
import { PATIO } from "./salaPatio";
import { CANAIS } from "./salaCanais";
import { PORTICO } from "./salaPortico";
import { ESPERA } from "./salaEspera";
import { RECINTO } from "./salaRecinto";
import { VOZES } from "./salaVozes";
import { AFRESCO, FENDA, LUZ_DA_DIREITA, LUZ_DO_ALTO, POSTER } from "./salaFenda";
import { PONTE_S10 } from "./salaPonte";
import { CIVIS, ehCivil, type SalaCivil } from "./salasCivil";
import { aguaCaindo } from "./ilhasCivil";
import { folhaDeLado, pedraInteira, terraComMusgo } from "./jardimCivil";
import { aguaClara, ceuDaManha, folhaDeCobre, LUZ_PASSAGEM } from "./salaCivilComum";

// Sala 2 · A Nascente dos Tributos: planta, luz e água em salaNascente.ts. Da Sala 3 em diante, cada sala segue o molde de salaModelo.ts.
type SalaDoMolde = "patio" | "canais" | "portico" | "espera" | "recinto" | "vozes" | "incidencia" | "solidariedade";
export type SalaTributario = "fortaleza" | "nascente" | SalaDoMolde;
/** Todas as salas "minerais": a luz vem nos próprios materiais. Tributário e Civil usam o mesmo motor. */
export type SalaMineral = SalaTributario | SalaCivil;
/** As salas novas: basta entrar aqui, no título, nas aulas e na ordem. */
export const NOVAS: Record<SalaDoMolde, SalaNova> = { patio: PATIO, canais: CANAIS, portico: PORTICO, espera: ESPERA, recinto: RECINTO, vozes: VOZES, incidencia: FENDA, solidariedade: PONTE_S10 };
const nova = (s: string): SalaNova | undefined => (NOVAS as Record<string, SalaNova>)[s] ?? (CIVIS as Record<string, SalaNova>)[s];
export const SALAS_TRIBUTARIO: SalaTributario[] = ["fortaleza", "nascente", "patio", "canais", "portico", "espera", "recinto", "vozes", "incidencia", "solidariedade"];
/** É sala mineral (Tributário ou Civil)? */
export const ehTributario = (e: string): e is SalaMineral => (SALAS_TRIBUTARIO as string[]).includes(e) || ehCivil(e);
export const TITULO_TRIBUTARIO: Record<SalaTributario, string> = { fortaleza: "A Fortaleza das Limitações", nascente: "A Nascente dos Tributos", patio: "O Pátio da Contrapartida", canais: "Os Canais do Destino", portico: "O Pórtico dos Princípios", espera: "A Galeria da Espera", recinto: "O Recinto Intocável", vozes: "A Casa das Vozes", incidencia: "A Fenda da Incidência", solidariedade: "A Ponte da Solidariedade" };
/** 1 aula por sala, na ordem: Intensivo I nas Salas 1 a 8; Intensivo II da Sala 9 em diante. */
const COMECA: Record<string, number> = { "intensivo i": 0, "intensivo ii": 8 };
export const salaTributario = (curso: string | null | undefined, aula: number | null | undefined): SalaTributario | undefined => {
  const c = (curso ?? "").trim().toLowerCase(), de = COMECA[c]; return de === undefined || !aula || aula < 1 || (c === "intensivo i" && aula > 8) ? undefined : SALAS_TRIBUTARIO[de + aula - 1];
};

/* ============ MEDIDAS (metros) ============ */
const CF = 4.6, BAIA = 1.9, PASSO = CF + BAIA, N = 5; // contraforte, painel de corten, e quantos contrafortes por lado
export const FORTALEZA = { L: 15, C: N * CF + (N - 1) * BAIA };
const { L, C } = FORTALEZA, TOPO = 12.6; // as paredes passam do forro e somem na luz das fendas
const PE = 6.6, FACE = 7.05, FUNDO_BAIA = 7.45, TAL = 3.4, FAIXA = 4.65; // pé do talude, face de cima, corten, onde acaba o talude e onde acaba o travertino
const LEN = Math.atan((FACE - PE) / TAL); // inclinação do talude
const FORRO = 4.2, VIGA = 10.3; // meia-largura do forro de caixotões e a face de baixo das vigas
const MEZ = { y: 4.8, x: -4.75, z1: -19.4, x1: -1.2 }; // passarela: altura, beira, fim e a ponta do patamar
const ESC = { x: -3.25, W: 2.2, z0: -8.2, z1: -17.2, lance: 3.9, n: 12 }; // escada reta: meio, largura, pé, topo, lance e degraus por lance (patamar no meio)
export const MEDIDAS_TRIBUTARIO: Record<SalaMineral, { L: number; C: number }> = { fortaleza: { L, C }, nascente: NASCENTE, ...NOVAS, ...CIVIS };
/** Porta de saída. Fortaleza: no último painel de corten da esquerda. Nascente: no vão fundo da parede inclinada. */
export const saidaTributario = (sala: SalaMineral = "fortaleza"): { y: number; z: number; x?: number; rumo?: number } => (nova(sala) ? nova(sala)!.saida : sala === "nascente" ? { z: PORTA_NASCENTE, y: 0 } : { z: -(3 * PASSO + CF + BAIA / 2), y: 0 });
export const PORTA_TRIB = { L: BAIA, H: 3.05 };
const EXPOSITORES: Expositor[] = [{ x: 2.7, z: -7, w: 2.3, d: 1.5, h: 0.46 }, { x: 2.3, z: -14.6, w: 1.9, d: 1.3, h: 0.46 }, { x: -0.6, z: -23.4, w: 1.9, d: 1.2, h: 0.46 }];
export const BANCO = { x: 0.2, z: -18.6, w: 0.5, d: 1.8, h: 0.45 };
const COLUNAS: [number, number][] = [[MEZ.x1 - 0.12, MEZ.z1 + 0.12], [MEZ.x + 0.1, MEZ.z1 + 0.12], [ESC.x - ESC.W / 2 + 0.04, -12.7], [ESC.x + ESC.W / 2 - 0.04, -12.7]];

/* ============ ENCAIXE DO MEZANINO ENVIADO EM .glb ============
 * Pôr o arquivo em public/ e escrever o caminho em `url`: a passarela provisória some e entra ele. position/rotation/scale: ajuste livre (rotação em graus).
 * bronze: troca os materiais do arquivo por bronze envelhecido (some a sombra pintada do escaneamento). O chão que se pisa continua o de MEZ e ESC, acima. */
export const MEZANINO_GLB = { url: "", position: [0, 0, 0] as V3, rotation: [0, 0, 0] as V3, scale: 1, bronze: true };

/* ============ ANDAR EM DOIS NÍVEIS ============ */
/** Altura da rampa lisa que cobre os degraus (o corpo não trava nas quinas). */
export const rampaDaEscada = (z: number) => { const d = ESC.z0 - z, t = ESC.lance, meio = MEZ.y / 2, pat = ESC.z0 - ESC.z1 - 2 * t; return d <= 0 ? 0 : d < t ? (meio * d) / t : d < t + pat ? meio : Math.min(MEZ.y, meio + (meio * (d - t - pat)) / t); };
/** Altura do piso em (x, z) para quem está na altura y; null: ali não se pisa (parede, guarda-corpo, vazio). m = folga do corpo. */
export function pisoTributario(x: number, z: number, y: number, m = 0.42, sala: SalaMineral = "fortaleza"): number | null {
  if (nova(sala)) return nova(sala)!.piso(x, z, m, y);
  if (sala === "nascente") return pisoNascente(x, z, m);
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
export const lugarTributario = (i: number, sala: SalaMineral = "fortaleza") => { const l: (LugarTributario & { chao?: number })[] = nova(sala)?.lugares ?? (sala === "nascente" ? lugaresNascente : LUGARES_TRIBUTARIO); return l[i % l.length]; };

/* ============ MATERIAIS ============ */
const fotoNova = (url: string, cor: boolean) => { const t = new THREE.Texture(); t.userData.url = url; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = cor ? 4 : 1; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** As fotos do cânion vêm coladas numa só, com a origem em cima (como nos .glb). */
const fotoDoCanion = (t: THREE.Texture) => { t.flipY = false; t.anisotropy = 8; return t; };
const largo = (t: THREE.Texture, k: number) => { t.repeat.set(k, k); return t; };
/** O que o metal reflete: fendas frias em cima, pedra escura em volta e o âmbar do rodapé. */
let reflexo: THREE.CanvasTexture | null = null;
const cofre = () => { if (reflexo) return reflexo; const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 128);
  for (const [k, cor] of [[0, "#5b5f62"], [0.25, "#4a5254"], [0.5, "#3a3f40"], [0.62, "#6a4a30"], [0.75, "#6e6355"], [1, "#6b6458"]] as const) g.addColorStop(k, cor);
  x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.filter = "blur(3px)"; x.fillStyle = "#f4f9ff"; for (const k of [24, 88, 152, 216]) x.fillRect(k, 8, 20, 30);
  reflexo = new THREE.CanvasTexture(c); reflexo.mapping = THREE.EquirectangularReflectionMapping; reflexo.colorSpace = THREE.SRGBColorSpace; return reflexo; };

/** A LUZ da sala, em conta (sem luzes de verdade nem sombra a calcular): fendas frias do teto, manchas de sol, janelas do desfiladeiro e o âmbar rasante no pé do corten. */
const LUZ = `
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), s = p.x < 0.0 ? -1.0 : 1.0, piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y), desce = max(12.2 - p.y, 0.0);
  float ceu = mix(mix(0.34 + 1.25 * exp(-desce / 3.4), 0.36 + 0.34 * smoothstep(2.6, 6.4, ax) + 0.5 * smoothstep(3.5, 6.0, p.y) * smoothstep(3.8, 5.0, ax), piso), 0.17, forro);
  float ritmo = smoothstep(0.55, 0.1, abs(mod(-p.z, 5.1) - 2.55)); // as vigas das fendas fazem sombra no alto da parede
  ceu *= 1.0 - 0.5 * ritmo * exp(-desce / 1.7) * (1.0 - piso);
  ceu *= clamp(0.34 + 1.36 * dot(n, normalize(vec3(-s * 0.55, 1.0, 0.12))), 0.04, 2.0) * mix(1.0, 0.7, piso);
  float sob = smoothstep(${(MEZ.x + 0.9).toFixed(2)}, ${(MEZ.x - 0.5).toFixed(2)}, p.x) * smoothstep(${(MEZ.z1 - 1).toFixed(2)}, ${(MEZ.z1 + 0.6).toFixed(2)}, p.z) * (1.0 - smoothstep(4.3, 4.72, p.y)); // sombra embaixo da passarela
  ceu *= 1.0 - 0.6 * sob;
  float canto = 1.0 - 0.45 * piso * exp(-max(${PE.toFixed(2)} - ax, 0.0) / 0.4) * step(p.y, 0.3) - 0.3 * (1.0 - piso) * exp(-p.y / 0.5);
  vec3 total = vec3(0.86, 0.94, 1.0) * ceu * canto + vec3(1.0, 0.86, 0.7) * (0.07 + 0.17 * (1.0 - piso) * (1.0 - forro) * exp(-p.y / 5.0) * clamp(0.75 - 0.5 * n.y, 0.0, 1.2)); // o claro que o piso devolve para as paredes
  float viga = smoothstep(9.9, 10.5, p.y) * (1.0 - piso) * (1.0 - forro); // as laterais das vigas acendem com o céu das fendas (ideia do "Brutalist Interior" do usuário)
  total += vec3(0.88, 0.95, 1.0) * viga * (0.95 * clamp(n.x * s, 0.0, 1.0) * exp(-max(4.2 - ax, 0.0) / 1.7) + 0.38 * abs(n.z) * smoothstep(1.5, 4.2, ax));
  total += vec3(0.98, 0.96, 0.92) * forro * smoothstep(9.0, 9.8, p.y) * mix(0.13, 0.34, smoothstep(10.9, 11.1, p.y)); // o claro que o piso devolve para o fundo dos caixotões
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
const LUZES: Record<SalaMineral | "fora" | "passagem", string> = { nascimento: CIVIS.nascimento.luz, capacidade: CIVIS.capacidade.luz, passagem: LUZ_PASSAGEM, fortaleza: LUZ, nascente: LUZ_NASCENTE, fora: LUZ_FORA, patio: PATIO.luz, canais: CANAIS.luz, portico: PORTICO.luz, espera: ESPERA.luz, recinto: RECINTO.luz, vozes: VOZES.luz, incidencia: FENDA.luz, solidariedade: PONTE_S10.luz };
interface OpMineral { rough: number; metal?: number; /** placa: largura, altura (m) e mata-junta */ placa?: V3; relevo?: number; /** metros que a foto cobre */ lado?: number; brilho?: number; /** a foto já traz as juntas: corre inteira pela parede, medida na sala, virada ao acaso em cada módulo */ inteira?: boolean; /** começo da foto na peça (0 a 1): para a emenda da forma não cair no meio dela */ canto?: [number, number]; fiada?: boolean; furos?: [number, number]; /** marcas das tábuas da forma por cima da foto: altura de cada tábua (m) */ tabua?: number; /** foto que é uma faixa: largura e altura (m); corre deitada pela peça */ faixa?: [number, number]; /** a rocha de fora: sem repetição à vista e com os vãos das portas */ rocha?: boolean; reflete?: boolean; /** pedras quase do mesmo tom entre si (0 a 1: quanto variam) */ varia?: number; /** foto real e nítida que dá o grão de perto: endereço, metros e força (a de baixo só dá a cor e os veios) */ grao?: [string, number, number]; /** estica a foto deitada (m por m): os veios compridos do travertino saem da própria foto do usuário */ veio?: [number, number] }
/** banco: as fotos já pedidas (a mesma foto serve às duas salas e ao corredor, sem subir de novo para a placa de vídeo). */
/** O que o cobre e o bronze das salas de Civil refletem: claraboias em cima, pedra clara em volta, piso claro. */
let reflexoCivil: THREE.CanvasTexture | null = null;
const casaClara = () => { if (reflexoCivil) return reflexoCivil; const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 128);
  for (const [k, cor] of [[0, "#e6dccd"], [0.3, "#a8968a"], [0.45, "#c2b6a8"], [0.55, "#94867a"], [0.75, "#c2b7a8"], [1, "#b3a898"]] as const) g.addColorStop(k, cor); x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.filter = "blur(4px)"; x.fillStyle = "#fffdf6"; for (const k of [10, 96, 180]) x.fillRect(k, 4, 46, 24); x.fillStyle = "#eef2ea"; x.fillRect(214, 38, 34, 30);
  reflexoCivil = new THREE.CanvasTexture(c); reflexoCivil.mapping = THREE.EquirectangularReflectionMapping; reflexoCivil.colorSpace = THREE.SRGBColorSpace; return reflexoCivil; };
export function materiaisTributario(sala: SalaMineral | "fora" | "passagem" = "fortaleza", banco = new Map<string, THREE.Texture>()) {
  const foto = (url: string, cor: boolean, k = 1) => { const c = `${url}|${k}`; if (!banco.has(c)) banco.set(c, largo(fotoNova(url, cor), k)); return banco.get(c)!; }, n2 = sala === "nascente", nv = nova(sala), sol = solDeFora();
  const paraSala = { value: new THREE.Matrix4() };
  const mineral = (url: string, hex: number, { rough, metal = 0, placa = [60, 60, 0], relevo = 1, lado = 3, brilho = 0.5, inteira = false, faixa, tabua, rocha, reflete, veio, canto, fiada, furos, varia, grao }: OpMineral, claro = 0.5) => {
    const rel = foto(url.replace(".jpg", "-relevo.jpg"), false), cor = new THREE.Color(hex).multiplyScalar(1 / claro); // a foto tem média 0,5: a cor pedida é a que se vê
    const m = new THREE.MeshStandardMaterial({ color: cor, map: foto(url, true), roughness: rough, metalness: metal, ...(metal ? { envMap: cofre(), envMapIntensity: brilho } : {}) });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { relevoMap: { value: rel }, placa: { value: new THREE.Vector3(...placa) }, forca: { value: relevo }, paraSala, luzDoAlto: LUZ_DO_ALTO, luzDaDireita: LUZ_DA_DIREITA, ...(grao ? { graoMap: { value: foto(grao[0], true) }, graoRel: { value: foto(grao[0].replace(".jpg", "-relevo.jpg"), false) } } : {}), ...(sala === "fora" ? { sombraDoSol: sol.mapa, paraSol: sol.matriz, degrau: sol.degrau } : {}) });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 medida; varying vec2 vMed; varying vec3 vPs, vNs, vNw; uniform mat4 paraSala;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMed = medida; vec4 pw = modelMatrix * vec4(transformed, 1.0); vPs = (paraSala * pw).xyz; vNw = mat3(modelMatrix) * normal; vNs = mat3(paraSala) * vNw;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vMed; varying vec3 vPs, vNs, vNw; uniform sampler2D relevoMap; uniform vec3 placa; uniform float forca; uniform mat4 paraSala; uniform vec3 luzDoAlto, luzDaDireita; ${grao ? "uniform sampler2D graoMap, graoRel;" : ""}\n${rocha ? ROCHA_GLSL : ""}\n${LUZES[sala]}`)
        .replace("#include <map_fragment>", `${rocha ? FUROS : ""} vec2 gx = fwidth(vMed); float px = max(gx.x, gx.y);
          vec2 pl = vMed / placa.xy; pl.x += 0.5 * placa.z * mod(floor(pl.y), 2.0); vec2 id = floor(pl), de = (fract(pl) - 0.5) * placa.xy, falta = placa.xy * 0.5 - abs(de);
          vec4 sorte = fract(fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453) * vec4(1.0, 57.31, 113.7, 239.1));
          vec2 uvp = vMed / ${lado.toFixed(2)} + ${canto ? `vec2(${canto[0].toFixed(3)}, ${canto[1].toFixed(3)})` : fiada ? "vec2(sorte.x, 0.0)" : "sorte.xy"}; ${fiada ? "sorte.w = 0.4 + 0.2 * sorte.w;" : varia !== undefined ? `sorte.w = 0.5 + ${varia.toFixed(2)} * (sorte.w - 0.5);` : ""}
          ${veio ? `uvp = vMed / vec2(${veio[0].toFixed(2)}, ${veio[1].toFixed(2)}) + sorte.xy; uvp.y += 0.05 * sin(vMed.x * 0.55 + sorte.x * 9.0) + 0.02 * sin(vMed.x * 2.1 + sorte.y * 9.0); sorte.w = 0.3 + 0.4 * sorte.w;` : ""}
          ${faixa ? `uvp = vec2(vMed.x / ${faixa[0].toFixed(2)}, clamp(vMed.y / ${faixa[1].toFixed(2)}, 0.004, 0.996)); sorte.w = 0.5;` : ""}
          ${inteira ? `vec3 an = abs(vNs); uvp = (an.y > 0.7 ? vPs.xz : an.x > 0.7 ? vPs.zy : vPs.xy + vec2(${FUNDO_BAIA.toFixed(2)}, 0.0)) / ${lado.toFixed(2)}; sorte = fract(sin(dot(floor(uvp), vec2(127.1, 311.7))) * vec4(43758.5453, 1.0, 1.0, 2357.77)); float vira = sorte.x < 0.5 ? -1.0 : 1.0; uvp.x *= vira; sorte.w = 0.25 + 0.5 * sorte.w;` : "float vira = 1.0;"}
          ${rocha ? `uvp = vMed / ${lado.toFixed(2)}; sorte.w = 0.5; vec2 uv2 = vMed.xy / ${(lado * 1.73).toFixed(2)} + 0.37; float troca = smoothstep(0.42, 0.62, nuvem(vMed / 6.3 + 3.0) * 0.7 + nuvem(vMed / 2.1) * 0.3);
          float escorre = nuvem(vec2(vMed.x / 1.7, vMed.y / 13.0)) * nuvem(vMed / 9.0 + 7.0);
          diffuseColor.rgb *= mix(texture2D(map, uvp).rgb, texture2D(map, uv2).rgb, troca) * (0.8 + 0.45 * nuvem(vMed / 11.0 + 1.3)) * mix(vec3(1.0), vec3(0.42, 0.36, 0.38), smoothstep(0.28, 0.55, escorre)); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), diffuseColor.rgb, 0.8);
          vec3 rl = mix(texture2D(relevoMap, uvp).rgb, texture2D(relevoMap, uv2).rgb, troca) * 2.0 - 1.0;` : `diffuseColor.rgb *= ${veio ? "mix(texture2D(map, uvp).rgb, texture2D(map, uvp.xy * vec2(1.7, 0.31) + 0.37).rgb, 0.4)" : grao ? "texture2D(map, uvp, 1.3).rgb" : "texture2D(map, uvp).rgb"} * (0.86 + 0.28 * sorte.w);
          vec3 rl = ${grao ? `texture2D(relevoMap, uvp, 1.3).rgb * 2.0 - 1.0; { vec2 ug = vMed / ${grao[1].toFixed(2)} + sorte.zx; diffuseColor.rgb *= mix(1.0, (texture2D(graoMap, ug).g + 0.03) / (textureLod(graoMap, ug, 7.0).g + 0.03), ${grao[2].toFixed(2)}); rl.xy += (texture2D(graoRel, ug).xy * 2.0 - 1.0) * ${(0.8 * grao[2]).toFixed(2)}; }` : "texture2D(relevoMap, uvp).rgb * 2.0 - 1.0;"}`} rl.x *= vira; ${tabua ? `diffuseColor.rgb *= 0.92 + 0.16 * fract(sin(dot(floor(vec2(vMed.x / 2.98 + 0.37 * floor(vMed.y / ${tabua.toFixed(3)}), vMed.y / ${tabua.toFixed(3)})), vec2(12.98, 78.23))) * 43758.5453); float emenda = ${(tabua / 2).toFixed(4)} - abs(fract(vMed.y / ${tabua.toFixed(3)}) - 0.5) * ${tabua.toFixed(3)}; diffuseColor.rgb *= 1.0 - 0.34 * clamp((0.003 - emenda) / px + 0.5, 0.0, 1.0) * min(1.0, 0.25 + 0.003 / px);` : ""} float junta = min(falta.x, falta.y), tapa = clamp((0.004 - junta) / px + 0.5, 0.0, 1.0) * min(1.0, 0.3 + 0.004 / px);
          ${furos ? `{ vec2 cf = (fract(vMed / vec2(${furos[0].toFixed(3)}, ${furos[1].toFixed(3)})) - 0.5) * vec2(${furos[0].toFixed(3)}, ${furos[1].toFixed(3)}); float rf = length(cf), pf = min(1.0, 0.03 / px); diffuseColor.rgb *= 1.0 - pf * (0.6 * smoothstep(0.021 + px, 0.015, rf) + 0.1 * smoothstep(0.045, 0.02, rf)); rl.xy += cf / max(rf, 1e-3) * smoothstep(0.02, 0.026, rf) * smoothstep(0.038, 0.028, rf) * 0.8 * pf; }` : ""} // furo de tirante da fôrma
          diffuseColor.rgb *= 1.0 - 0.6 * tapa; vec2 incl = rl.xy * forca + sign(de) * smoothstep(0.018, 0.004, falta) * min(1.0, 0.012 / px) * 0.5;
          vec3 No = normalize(vNw), To = abs(No.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), No)), Bo = cross(No, To), Np = normalize(No + To * incl.x + Bo * incl.y);
          vec3 Ns = normalize(vNs), Ts = abs(Ns.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), Ns)), Nps = normalize(Ns + Ts * incl.x + cross(Ns, Ts) * incl.y);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness * (1.0 + rl.z * 0.35) + tapa * 0.3, 0.06, 1.0);")
        .replace("#include <normal_fragment_maps>", "normal = normalize((viewMatrix * vec4(Np, 0.0)).xyz);")
        .replace("#include <lights_fragment_end>", `irradiance = luzDaSala(vPs, Nps, Ns);\n${sala === "incidencia" && !faixa ? "irradiance *= mix(vec3(1.0), luzDoAlto, (1.0 - smoothstep(-3.8, -1.4, vPs.x)) * smoothstep(-17.8, -16.2, vPs.z)); // o canto das obras; a pintura e o pôster ficam como são\nirradiance *= mix(vec3(1.0), luzDaDireita, smoothstep(1.4, 3.8, vPs.x) * smoothstep(-17.8, -16.2, vPs.z)); // o lado de lá, laranja\n" : ""}${reflete ? "radiance = reflexoDeFora(vPs, normalize(mix(Ns, Nps, 0.5)), Ns, normalize(vPs - (paraSala * vec4(cameraPosition, 1.0)).xyz));" : ""}\n#include <lights_fragment_end>`);
    };
    m.customProgramCacheKey = () => `tributario${sala}${lado}${inteira}${faixa}${tabua}${rocha}${reflete}${veio}${canto}${fiada}${furos}${varia}${grao}luzDoAlto3`; return Object.assign(m, { relevo: rel });
  };
  /** Céu nas fendas do teto: um disco visto pela direção do olhar, como se estivesse muito longe (scripts/ceu-tributario.py). */
  const ceuDasFendas = (url: string) => { const m = new THREE.MeshBasicMaterial({ map: foto(url, true), fog: false, ...(sala === "fora" ? { side: THREE.BackSide, depthWrite: false } : {}) }); m.onBeforeCompile = (s) => { s.uniforms.paraSala = paraSala;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 olhar; uniform mat4 paraSala;").replace("#include <begin_vertex>", "#include <begin_vertex>\nolhar = mat3(paraSala) * ((modelMatrix * vec4(transformed, 1.0)).xyz - cameraPosition);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 olhar;").replace("#include <map_fragment>", `vec3 o = normalize(olhar); ${n2 ? GIRA_CEU : nv?.gira ? giraCeu(nv.gira) : sala === "fora" ? CEU_DE_FORA : ""} vec2 uc = 0.5 + 0.5 * vec2(o.x, -o.z) / max(length(o.xz), 1e-4) * min(acos(clamp(o.y, 0.0, 1.0)) / ${nv ? "2.05" : "1.4661"}, 0.995); diffuseColor.rgb *= ${nv ? "mix(pow(texture2D(map, uc).rgb, vec3(0.85)) * 1.12, vec3(0.90, 0.92, 0.93), 0.08)" : "texture2D(map, uc).rgb"}; ${sala === "fora" ? "diffuseColor.rgb = mix(vec3(0.74, 0.72, 0.64), diffuseColor.rgb, smoothstep(0.05, 0.34, o.y));" : ""}`); }; m.customProgramCacheKey = () => `tributario-ceu${sala}`; return m; };
  const T = "/galerias/salas/tributario/", ardosia: OpMineral = { rough: 0.85, lado: 2.6, varia: 0.6 }; // as pedras são as do usuário (scripts/pedra-tributario.py): a cor da foto manda, aqui só se acerta o claro
  const areia = (k = 0.85): [string, number, number] => [`${T}calcario.jpg`, 1.3, k], veia = (k = 0.7): [string, number, number] => [`${T}travertino.jpg`, 1.5, k];
  const FORA = `${T}fora/`, largo2: V3 = [400, 400, 0], painelNv: OpMineral = { rough: 0.92, placa: [2.4, 400, 0], lado: 5, fiada: true, furos: [1.2, 0.9], relevo: 0.8, grao: areia(0.8) }; // salas 3 em diante: pedras tiradas das imagens aprovadas (scripts/pedras-gemini.py)
  if (sala === "passagem" || ehCivil(sala)) { // DIREITO CIVIL (salaCivilComum.ts): pedras e madeira feitas das fotos do usuário (scripts/materiais-civil.py)
    const V = "/galerias/salas/civil/", bloco: V3 = [2.0, 1.05, 0.5], cor = (k: number) => new THREE.MeshBasicMaterial({ color: k });
    const vivo = (r: number, g: number, b: number) => { const m = new THREE.MeshBasicMaterial(); m.color.setRGB(r, g, b); return m; }, metal = (color: number, roughness: number, forca: number) => ouro({ color, metalness: 0.95, roughness, envMap: casaClara(), envMapIntensity: forca }, { mapa: foto(`${T}corten.jpg`, true, 0.13), media: 0.22 });
    const agua = aguaClara(paraSala, foto(`${T}seixo.jpg`, true), foto("/galerias/salas/civica/ondas.jpg", false));
    return { paraSala, sol, piso: mineral(`${V}arenito.jpg`, 0xe3cbb0, { rough: 0.8, varia: 0.45, placa: [2.3, 0.92, 0.37], lado: 3.6, relevo: 0.8 }), bloco: mineral(`${V}arenito.jpg`, 0xe0c3a5, { rough: 0.8, varia: 0.3, placa: [400, 400, 0], lado: 3, relevo: 0.8 }),
      terracota: mineral(`${V}terracota.jpg`, sala === "capacidade" ? 0xd9bda0 : 0xcda389, { rough: 0.88, varia: 0.4, placa: bloco, lado: 4, relevo: 0.9 }), terracotaLisa: mineral(`${V}terracota.jpg`, sala === "capacidade" ? 0xd9bda0 : 0xcda389, { rough: 0.85, varia: 0.2, placa: [400, 400, 0], lado: 4, relevo: 0.6 }),
      marfim: mineral(`${V}calcario.jpg`, 0xe6ceb0, { rough: 0.86, varia: 0.35, placa: bloco, lado: 4, relevo: 0.8 }), marfimLiso: mineral(`${V}calcario.jpg`, 0xf0e2cb, { rough: 0.8, placa: [400, 400, 0], lado: 4.4, relevo: 0.5 }), forroLiso: mineral(`${V}calcario.jpg`, 0xe0ccb0, { rough: 0.9, placa: [400, 400, 0], lado: 5, relevo: 0.2 }),
      cedro: mineral(`${V}cedro.jpg`, 0xbb8763, { rough: 0.66, varia: 0.6, placa: [0.13, 400, 0], lado: 1.7, relevo: 0.6 }), cedroD: mineral(`${V}cedro-d.jpg`, 0xc39270, { rough: 0.62, varia: 0.5, placa: [400, 0.36, 0], lado: 1.7, relevo: 0.6 }),
      cobre: metal(0xb58874, 0.38, 1.15), cobreLiso: metal(0xac7f6a, 0.42, 1.1), bronzeC: metal(0x40372f, 0.5, 0.8), corten: cor(0x6a4030), latao: cor(0x40362c),
      vidro: new THREE.MeshBasicMaterial({ color: 0xf4ecdd, transparent: true, opacity: 0.085, depthWrite: false, side: THREE.DoubleSide }), noite: cor(0x4a4034), muroRefletido: cor(0xd8c8ae), sombraC: cor(0x1c1510), dia: vivo(3.2, 3.05, 2.8), claroC: vivo(3, 2.7, 2.1), ambar: vivo(2.6, 1.75, 0.95), ceuC: ceuDaManha(),
      planta: folhaDeLado(new THREE.MeshBasicMaterial({ map: foto(`${V}jardim.webp`, true), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, fog: false })), pedraDoJardim: pedraInteira(new THREE.MeshBasicMaterial({ map: foto(`${V}rocha-liquen.jpg`, true), vertexColors: true, fog: false })), musgo: terraComMusgo(new THREE.MeshBasicMaterial({ map: foto(`${V}musgo.jpg`, true), vertexColors: true, fog: false }), foto(`${V}terra.jpg`, true)),
      agua, queda: aguaCaindo(agua.uniforms.tempo), forroRefletido: cor(0x9c7052), claroRefletido: cor(0xf3ecdf) } as never; // as mesmas funções servem às duas matérias
  }
  return { paraSala, sol,
    ...(sala === "incidencia" ? { silverTape: Object.assign(new THREE.MeshBasicMaterial({ map: foto("/galerias/salas/fita.png", true), transparent: true, depthWrite: false, toneMapped: false, color: 0xd8d2c8 /* a luz da sala */ }), { name: "silverTape" }), afresco: mineral("/galerias/salas/afresco-justiniano.jpg", 0xd9d4cc, { rough: 0.9, placa: [400, 400, 0], faixa: [AFRESCO.l, AFRESCO.h], relevo: 0.45 }, 1), poster: mineral("/galerias/salas/poster-extincao.jpg", 0xd9d4cc, { rough: 0.9, placa: [400, 400, 0], faixa: [POSTER.l, POSTER.h], relevo: 0 }, 1) } : {}), // o afresco e o pôster: a mesma luz da parede, a imagem na cor dela
    // a parte de fora (escadaNaRocha.ts): a rocha de perto, o aço da escada do usuário, os batentes e o cânion
    penhasco: Object.assign(mineral(`${FORA}penhasco.jpg`, 0xffffff, { rough: 0.95, placa: largo2, lado: 7, relevo: 1.1, rocha: true }), { color: new THREE.Color(1.75, 1.85, 2.9) }) /* a foto é ocre: o rosado do cânion */, aco: mineral(`${FORA}aco.jpg`, 0x8b9094, { rough: 0.42, metal: 0.8, placa: largo2, lado: 0.8, relevo: 0.25, brilho: 1, reflete: true }),
    portal: mineral(`${T}liso.jpg`, 0xa39d94, { rough: 0.92, placa: largo2, lado: 1.6, relevo: 0.2 }), pisoTunel: mineral(`${T}calcario.jpg`, 0x9b9382, { rough: 0.95, placa: [1.8, 0.9, 1], lado: 2 }), folha: mineral(`${T}corten.jpg`, 0x777a78, { rough: 0.65, metal: 0.3, placa: largo2, lado: 2.4, brilho: 0.7 }),
    canion: pintarCanion(new THREE.MeshBasicMaterial({ map: sala === "fora" ? fotoDoCanion(foto(`${FORA}canion.jpg`, true)) : null, side: THREE.DoubleSide, fog: false }), paraSala, foto(`${FORA}penhasco.jpg`, true)), ceuAberto: ceuDasFendas(`${T}ceu.jpg`),
    rio: aguaDoRio(paraSala, foto("/galerias/salas/civica/ondas.jpg", false), foto(`${T}ceu.jpg`, true), ""), moita: pintarMoita(new THREE.MeshBasicMaterial({ map: Object.assign(foto(`${FORA}plantas.webp`, true), { flipY: false }), alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide, fog: false })),
    ardosia: mineral(`${T}lascada.jpg`, 0x83837d, { ...ardosia, placa: [CF / 2, 1.72, 0] }), ardosiaAlta: mineral(`${T}lascada.jpg`, 0x83837d, { ...ardosia, placa: [CF / 2, 3.2, 0] }),
    corten: mineral(`${T}corten.jpg`, 0x777a78, { rough: 0.65, metal: 0.3, placa: nv ? [60, 2.3, 0] : n2 ? [1.3, 2.9, 0] : [BAIA / 2, 2.6, 0], lado: 2.4, brilho: 0.7 }),
    travertino: nv ? mineral(`${T}g-travertino.jpg`, 0xc3b29b, { rough: 0.85, placa: nv.travertino ?? [2.25, 1.25, 0], relevo: 0.5, lado: 5, fiada: nv.veioCorrido, grao: veia() }) : mineral(`${T}travertino.jpg`, 0xcfc6b4, { rough: 0.85, placa: n2 ? [2.4, 1.25, 0] : [CF / 2, 1.25, 0], lado: 2.2 }, 0.55),
    calcario: nv ? mineral(`${T}g-calcario.jpg`, 0x9d9182, { rough: 0.95, relevo: 0.8, placa: [2.4, 1.2, 1], lado: 5, grao: areia() }) : mineral(`${T}calcario.jpg`, 0x9b9382, { rough: 0.95, placa: [1.8, 0.9, 1], lado: 2 }),
    pilar: mineral(`${T}lascada.jpg`, 0x868d8b, { rough: 0.85, placa: largo2, lado: 2.8, relevo: 1 }),
    concreto: nv ? mineral(`${T}g-concreto.jpg`, 0xa0988e, painelNv) : mineral(`${T}forma.jpg`, 0x918b83, { rough: 0.9, lado: (2 * FUNDO_BAIA) / 5, inteira: true }), viga: nv ? mineral(`${T}g-concreto.jpg`, 0x9a9085, painelNv) : mineral(`${T}forma.jpg`, 0x827c74, { rough: 0.9, lado: (2 * FUNDO_BAIA) / 5, inteira: true }),
    friso: mineral(`${T}friso.jpg`, 0xc2baac, { rough: 0.92, faixa: [3, 0.35] }), quadro: mineral(`${T}liso.jpg`, 0xb3a899, { rough: 0.92, lado: 1.6, relevo: 0.12 }), bronze: ouro({ color: 0x84684a, metalness: 0.9, roughness: 0.4, envMap: cofre(), envMapIntensity: 1.5 }, { mapa: foto(`${T}corten.jpg`, true, 0.7), media: 0.2 }), // bronze envelhecido: o metal polido das galerias, em tom de bronze, com a pátina lisa da chapa do usuário
    latao: ouro({ color: nv ? 0x9c7a3c : 0xc5a059, metalness: 0.95, roughness: 0.3 }, { mapa: foto(`${T}latao.jpg`, true, 0.9), media: 0.4 }), // latão desta sala (cor pedida pelo usuário): os riscos do ouro + a pátina do Metal042A que ele enviou
    tabuas: nv ? mineral(`${T}g-concreto.jpg`, 0xa19a90, painelNv) : mineral(`${T}forma.jpg`, 0x8a847b, { rough: 0.92, lado: (2 * FUNDO_BAIA) / 5, inteira: true, tabua: 0.2 }),
    // só da Nascente: contrafortes de ardósia, concreto liso em painéis, piso escovado e seixos
    contraforte: nv ? mineral(`${T}lascada.jpg`, 0x868d8b, { rough: 0.85, varia: 0.6, placa: [1.3, 2.05, 0], lado: 2.6, relevo: 1 }) : mineral(`${T}lascada.jpg`, 0x8b8b85, { ...ardosia, placa: [1.3, 2.05, 0] }), painel: mineral(`${T}liso.jpg`, 0xa39d94, { rough: 0.9, placa: [2.1, 2.9, 0], lado: 1.6, relevo: 0.12 }),
    escovado: nv ? mineral(`${T}g-calcario.jpg`, 0xa9a39b, { rough: 0.6, placa: [60, 3, 0], lado: 5, relevo: 0.2, grao: areia(0.6) }) : mineral(`${T}escovado.jpg`, 0x8f877d, { rough: 0.8, placa: [2.6, 2.6, 0], lado: 2.6, relevo: 0.35 }), seixo: mineral(`${T}seixo.jpg`, 0x857e74, { rough: 0.9, lado: 0.9 }), frisoAlto: mineral(`${T}friso.jpg`, 0xc2baac, { rough: 0.92, faixa: [5.2, 0.6] }),
    coluna: mineral(`${T}g-concreto.jpg`, 0xa19a90, { ...painelNv, placa: largo2, furos: [0.62, 0.6] }),
    xisto: mineral(`${T}lascada.jpg`, 0x848c8a, { rough: 0.85, placa: nv?.xisto ? [...nv.xisto, 0] : largo2, lado: 3, relevo: 1 }), // ardósia de veios soltos das Salas 9 e 10
    muralha: mineral(`${T}lascada.jpg`, 0xabb2ae, { rough: 0.85, varia: 0.6, placa: [2.1, 1.85, 0], lado: 2.8, relevo: 0.9 }), concretoLiso: mineral(`${T}liso.jpg`, 0xaaa39a, { rough: 0.9, placa: largo2, lado: 1.6, relevo: 0.15 }), blocos: mineral(`${T}g-calcario.jpg`, 0x9f9486, { rough: 0.95, relevo: 0.8, placa: [2.3, 1.3, 0], lado: 5, grao: areia() }),
    claro: new THREE.MeshBasicMaterial({ color: 0xffe2ae }), raio: nv?.raio ? nv.raio(paraSala) : new THREE.MeshBasicMaterial(),
    vista: nv?.janela !== undefined ? vistaDoCanion(paraSala, foto(`${T}horizonte.jpg`, true), nv.janela) : new THREE.MeshBasicMaterial(),
    vale: valeDaNascente(foto(`${T}vale.jpg`, true)), agua: nv?.agua ? nv.agua(paraSala, foto(`${T}seixo.jpg`, true), foto(`${T}ceu.jpg`, true), foto("/galerias/salas/civica/ondas.jpg", false)) : n2 ? aguaDaNascente(paraSala, foto(`${T}seixo.jpg`, true), foto(`${T}ceu.jpg`, true), foto("/galerias/salas/civica/ondas.jpg", false)) : new THREE.MeshBasicMaterial(),
    ceu: ceuDasFendas(`${T}ceu.jpg`), fita: new THREE.MeshBasicMaterial({ color: 0xffc98a }), sombra: new THREE.MeshBasicMaterial({ color: 0x060606 }),
    nevoa: new THREE.MeshBasicMaterial({ map: foto(`${T}desfiladeiro-fundo.jpg`, true), fog: false }), // o fundo do vale, fotografado de cima (scripts/canion-tributario.html, fundo=2048)
    fora: new THREE.MeshBasicMaterial({ map: foto(`${T}desfiladeiro.jpg`, true), side: THREE.BackSide, fog: false }) };
}
export type MateriaisTributario = ReturnType<typeof materiaisTributario>;
type Nome = Exclude<keyof MateriaisTributario, "paraSala" | "sol" | "canion" | "rio" | "moita" | "fora" | "nevoa">;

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
    if (y0) { const f = -L / 2 - 0.1, w = -FUNDO_BAIA; // o vão da saída: piso, lados e teto até encostar no túnel, sem fresta
      p.poly("calcario", [[w, 0, a], [f, 0, a], [f, 0, b], [w, 0, b]], [0, 1, 0]); p.poly("painel", [[w, y0, a], [f, y0, a], [f, y0, b], [w, y0, b]], [0, -1, 0]);
      for (const [z, n] of [[a, -1], [b, 1]] as const) p.poly("painel", [[w, 0, z], [f, 0, z], [f, y0, z], [w, y0, z]], [0, 0, n]); }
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
function expositores(p: Pedreiro, lista = EXPOSITORES) {
  const Q: Nome = "quadro", B = 0.075, F = 0.018; // B: canto liso; F: quanto o friso entra; y0: sombra no pé
  for (const [i, { x, z, w, d, h: alt, y: chao = 0 }] of lista.entries()) { // concreto com frisos verticais quebrados (do vaso enviado pelo usuário), cantos lisos e tampo de latão embutido
    const h = alt + chao, y0 = chao + 0.05, X = w / 2, Z = d / 2, a = y0 + 0.03, b = h - 0.05;
    p.caixa("sombra", x - X + 0.1, x + X - 0.1, chao, y0 + 0.02, z - Z + 0.1, z + Z - 0.1);
    p.caixa(Q, x - X, x + X, b, h, z - Z, z + Z, i); p.caixa(Q, x - X, x + X, y0, a, z - Z, z + Z, i);
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) p.caixa(Q, x + s * (X - B / 2) - B / 2, x + s * (X - B / 2) + B / 2, a, b, z + t * (Z - B / 2) - B / 2, z + t * (Z - B / 2) + B / 2, i);
      p.poly("friso", [[x - X + B, a, z + s * (Z - F)], [x + X - B, a, z + s * (Z - F)], [x + X - B, b, z + s * (Z - F)], [x - X + B, b, z + s * (Z - F)]], [0, 0, s], [x - X, a, z], i + (s > 0 ? 0 : 5));
      p.poly("friso", [[x + s * (X - F), a, z - Z + B], [x + s * (X - F), a, z + Z - B], [x + s * (X - F), b, z + Z - B], [x + s * (X - F), b, z - Z + B]], [s, 0, 0], [x, a, z - Z], i + (s > 0 ? 3 : 8));
    }
    p.caixa("latao", x - X + 0.07, x + X - 0.07, h - 0.02, h + 0.012, z - Z + 0.07, z + Z - 0.07);
  }
}
function banco(p: Pedreiro) {
  const { x, z, w, d, h } = BANCO; p.caixa("bronze", x - w / 2, x + w / 2, h - 0.05, h, z - d / 2, z + d / 2); for (const k of [-1, 1]) p.caixa("bronze", x - w / 2, x + w / 2, 0, h - 0.05, z + k * (d / 2 - 0.05) - 0.025, z + k * (d / 2 - 0.05) + 0.025);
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
export async function construirTributario(g: THREE.Group, mats: MateriaisTributario, op: { primeira: boolean; ultima: boolean }, sala: SalaMineral = "fortaleza") {
  g.updateWorldMatrix(true, false); mats.paraSala.value.copy(g.matrixWorld).invert();
  // as portas de correr para a escada da rocha: a de saída (para o andar de cima) e a de entrada (de quem chega de baixo)
  if (ehCivil(sala)) { const s = saidaTributario(sala);
    if (!op.ultima) { const f = folhaDeCobre("porta-saida", mats); f.rotation.y = s.rumo!; f.position.set(s.x!, s.y, s.z); f.translateZ(-0.26); f.userData.dono = f.position.clone(); g.add(f); }
    if (!op.primeira) { const f = folhaDeCobre("porta-entrada", mats); f.position.set(0, 0, 0.36); f.userData.dono = f.position.clone(); g.add(f); }
    return CIVIS[sala].construir(g, mats, op, expositores); }
  if (!op.ultima) { const f = folhaDeCorrer("porta-saida", PORTA_TRIB.L, mats), { z, y } = saidaTributario(sala); f.rotation.y = Math.PI / 2; f.position.set(-MEDIDAS_TRIBUTARIO[sala].L / 2 - 0.15, y, z); f.userData.dono = f.position.clone(); g.add(f); }
  if (!op.primeira) { const f = folhaDeCorrer("porta-entrada", 2.4, mats); f.position.set(0, 0, 0.36); f.userData.dono = f.position.clone(); g.add(f); }
  if (nova(sala)) return nova(sala)!.construir(g, mats, op, expositores);
  if (sala === "nascente") return construirNascente(g, mats, op, expositores);
  const p = new Pedreiro(); for (const s of [-1, 1]) paredeLateral(p, s, !op.ultima);
  forro(p); paredeDoFundo(p); paredeDaEntrada(p, !op.primeira); pisoEFiletes(p); expositores(p); banco(p); p.montar(g, mats);
  const mz = new THREE.Group(), q = new Pedreiro(); mz.name = "mezanino-provisorio"; mezaninoProvisorio(q); q.montar(mz, mats); g.add(mz);
  const R = 26, fora = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 40, 48, 1, true, Math.PI / 2, Math.PI), mats.fora); fora.position.set(0, 11, -C); fora.name = "desfiladeiro"; g.add(fora);
  const nevoa = new THREE.Mesh(new THREE.CircleGeometry(R, 48), mats.nevoa); nevoa.rotation.x = -Math.PI / 2; nevoa.position.set(0, -8.95, -C); nevoa.name = "desfiladeiro"; g.add(nevoa); // o desfiladeiro, curvo, longe das janelas
  await encaixarMezanino(g, mats).catch((e) => console.error("mezanino", e));
}
