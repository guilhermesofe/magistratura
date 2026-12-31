// DIREITO ADMINISTRATIVO: as 8 salas de nogueira dos renders do usuário (22/12), na ordem da tabela dele (Sala 02 a Sala 09).
// Eixo da sala: entra em z = 0 e segue para -z; saída na parede esquerda, no fundo. Vão de parede = 2,8 m entre pilastras.
import * as THREE from "three";
import { BANCOS_DO_JARDIM, eixoDoJardim, livreNoJardim, jardimClassico, SAIDA_DO_TERRACO, herasNaFachada, panosDoFundo, FLOREIRA } from "./jardimClassico";
import { tetoDeCaixas, type Desenho, type Ret } from "./tetosDeMadeira";
import { caixinha, Marcenaria, paredeCurva, paredeReta, pisoEm, redonda, tetoEm, type Luz, type Mapa, type NomeMaterial, type V3 } from "./malhaDeMadeira";

export type SalaNogueira = "mezanino" | "colunata" | "cupula" | "nichosluz" | "jardim" | "plenario" | "arquivo" | "crepusculo";
/** Na ordem da tabela do usuário: Sala 02, 03, 04, 05, 06, 07, 08 e 09. */
export const SALAS_ADMINISTRATIVO: SalaNogueira[] = ["mezanino", "colunata", "cupula", "nichosluz", "jardim", "plenario", "arquivo", "crepusculo"];
export const ehNogueira = (e: string): e is SalaNogueira => (SALAS_ADMINISTRATIVO as string[]).includes(e);
/** Defesa do Patrimônio Público é um curso à parte: tem a sua sala (os Patamares do Controle) e não entra no caminho dos Intensivos. */
export const ehDefesa = (curso: string | null | undefined) => /patrim[oô]nio p[uú]blico/i.test(curso ?? "");
/** A sala da aula `a` na galeria aberta pela aula `aberta`: aula do outro grupo não entra (e sala sem aula sai do caminho). */
export const salaNaGaleria = (a: { curso: string | null; titulo: string }, aberta: { curso: string | null }) => (ehDefesa(a.curso) === ehDefesa(aberta.curso) ? salaAdministrativo(a.curso, a.titulo) : undefined);
/** O nome próprio de cada sala; o tema vem embaixo. O nome diz o que se vê: mezanino, arcos, cúpula, nichos, jardim nas janelas, dois patamares, o grande bloco fechado de madeira (cofre) e o entardecer. */
export const NOME_DA_SALA: Record<SalaNogueira, string> = { mezanino: "O Mirante dos Poderes", colunata: "As Arcadas da Administração", cupula: "A Cúpula dos Princípios", nichosluz: "Os Nichos dos Atos",
  jardim: "O Jardim dos Bens Públicos", plenario: "Os Patamares do Controle", arquivo: "O Cofre dos Contratos", crepusculo: "O Crepúsculo do Dano" };
export const TITULO_DA_SALA: Record<SalaNogueira, string> = { mezanino: "Teoria geral, fontes e poderes", colunata: "Organização administrativa", cupula: "Regime jurídico e princípios", nichosluz: "Atos administrativos",
  jardim: "Bens públicos e intervenção na propriedade", plenario: "Processo e controle da Administração", arquivo: "Licitações e contratos", crepusculo: "Responsabilidade civil do Estado" };

/** O tema da aula decide a sala. Vale o assunto que aparece PRIMEIRO no título (a aula 15, "Atos … ; responsabilidade", é de atos). */
const TEMAS: [SalaNogueira, RegExp][] = [
  ["plenario", /improbidade|corrup[cç]|processo administrativo|controle da administra|tribuna(l|is) de contas|patrim[oô]nio p[uú]blico/i],
  ["arquivo", /licita|contratos? administrativ|contrata[cç]/i],
  ["jardim", /interven[cç][aã]o|bens p[uú]blicos|tombamento|desapropria|servid[aã]o|ambiental/i],
  ["crepusculo", /responsabilidade civil/i],
  ["nichosluz", /atos? administrativ/i],
  ["cupula", /regime jur[ií]dico|princ[ií]pios/i],
  ["colunata", /organiza[cç][aã]o|autarquia|funda[cç][oõ]es|estatais|paraestata|terceiro setor|ag[eê]ncias|administra[cç][aã]o (direta|indireta)|agentes p[uú]blicos|servidor|servi[cç]os? p[uú]blico/i],
  ["mezanino", /introdu|conceito|interpreta|fontes|lindb|poder/i],
];
export function salaAdministrativo(curso: string | null | undefined, titulo: string | null | undefined): SalaNogueira {
  if (ehDefesa(curso)) return "plenario"; // improbidade e anticorrupção: controle da Administração
  let melhor: SalaNogueira = "mezanino", onde = Infinity;
  for (const [s, r] of TEMAS) { const m = r.exec(titulo ?? ""); if (m && m.index < onde) { onde = m.index; melhor = s; } }
  return melhor;
}

const B = 2.8; // vão entre pilastras
export const MEDIDAS_NOGUEIRA: Record<SalaNogueira, { L: number; C: number }> = {
  mezanino: { L: 11.2, C: 16.8 }, colunata: { L: 15.4, C: 19.6 }, cupula: { L: 14, C: 14 }, nichosluz: { L: 8.4, C: 14 }, jardim: { L: 8.4, C: 22.4 }, plenario: { L: 8.4, C: 16.8 }, arquivo: { L: 14, C: 14 }, crepusculo: { L: 8.4, C: 14 },
};
/** Meio da porta de saída (parede esquerda) e altura do piso nela. */
export const saidaNogueira = (f: SalaNogueira) => ({ z: f === "cupula" ? -7 : -MEDIDAS_NOGUEIRA[f].C + B / 2, y: f === "plenario" ? PLAT.h : 0 });
export const PORTA = { L: 1.8, H: 3.05 };
const PLAT = { z: -6.0, passo: 0.38, n: 4, h: 0.68 }; // plenário: quatro degraus de ponta a ponta
const MEZ = { y: 3.0, prof: 1.9, abre: -5.6, larg: 1.5, n: 18 }; // balcão: altura, profundidade, onde termina o lado esquerdo; escada
const NAVE = 4.2, ESP = 0.7; // colunata: meia-largura da nave e espessura das arcadas
const BLOCO = { x: 1.3, z: -9.1, m: 1.75 }; // arquivo: centro e meia-largura do bloco
const PEDESTAL = { r: 0.95, h: 0.42 }; // rotunda: pedestal redondo e baixo no centro, referência para girar 360°
export const BANCOS_CREP: [number, number][] = [[0, -5.6], [0, -9.4]];

/* ---------- escada curva do mezanino ---------- */
const ESC_P: [number, number][] = [[-1.7, -7.4], [-3.6, -10.4], [-2.4, -16.8 + 1.9]];
const escada = (t: number): [number, number] => { const [a, b, c] = ESC_P, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; };
const lateral = (t: number): [number, number] => { const a = escada(Math.max(0, t - 0.01)), b = escada(Math.min(1, t + 0.01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
function naEscada(x: number, z: number) { let t = 0, d = Infinity; for (let k = 0; k <= 80; k++) { const p = escada(k / 80), q = Math.hypot(p[0] - x, p[1] - z); if (q < d) { d = q; t = k / 80; } } return { t, d }; }

/** Altura do piso em (x, z) para quem está na altura y; null: ali não se pisa (parede, coluna, vazio do balcão). m = folga do corpo. */
export function pisoNogueira(f: SalaNogueira, x: number, z: number, y: number, m = 0.42): number | null {
  const { L, C } = MEDIDAS_NOGUEIRA[f], dentro = Math.abs(x) < L / 2 - m && z < -m && z > -C + m, perto = (cx: number, cz: number, hx: number, hz: number, g = 0.3) => Math.abs(x - cx) < hx + g && Math.abs(z - cz) < hz + g;
  if (f === "cupula") return Math.hypot(x, z + 7) < 7 - m && Math.hypot(x, z + 7) > PEDESTAL.r + 0.3 ? 0 : null; // contorna o pedestal do centro
  if (f === "jardim" && x > L / 2 - m && x < L / 2 + 25) { // a porta do meio fica aberta: sai-se para o terraço e o jardim (usuário, 31/12)
    const d = z - eixoDoJardim(C), u = x - L / 2 - 0.35; if (u < 0.1 + Math.min(m, 0.3)) return Math.abs(d) < 0.9 - Math.min(m, 0.3) ? (u < -0.05 ? 0 : -0.05) : null; return livreNoJardim(u, d, -C - 13 - eixoDoJardim(C), -0.95 - eixoDoJardim(C), Math.min(m, 0.3)) ? -0.05 : null; }
  if (!dentro) return null;
  switch (f) {
    case "colunata": { // pilares das arcadas
      for (const s of [-1, 1]) for (let k = 0; k <= 7; k++) if (perto(s * (NAVE + ESP / 2), -k * B, ESP / 2 + 0.12, 0.45, 0.25)) return null;
      return 0; }
    case "plenario": return z > PLAT.z ? 0 : Math.min(PLAT.h, ((PLAT.z - z) / (PLAT.passo * PLAT.n)) * PLAT.h);
    case "arquivo": return (x > 1.4 - m && z > -5.6 - m) || perto(BLOCO.x, BLOCO.z, BLOCO.m, BLOCO.m, 0.4) ? null : 0;
    case "crepusculo": return BANCOS_CREP.some(([a, b]) => perto(a, b, 1.05, 0.24, 0.28)) ? null : 0;
    case "mezanino": {
      const { t, d } = naEscada(x, z), alto = y > MEZ.y - 0.5, bx = L / 2 - MEZ.prof, g = 0.34;
      if (d < MEZ.larg / 2 - 0.2 && Math.abs(t * MEZ.y - y) < 0.6) return t * MEZ.y; // na escada
      if (alto) { // balcão: direita, fundo, frente e o pedaço da esquerda; o guarda-corpo não se atravessa
        const naChegada = z < -C + MEZ.prof + 0.5 && Math.abs(x - ESC_P[2][0]) < MEZ.larg / 2 - 0.25;
        return x > bx + g || z < -C + MEZ.prof - g || z > -MEZ.prof + g || (x < -bx - g && z > MEZ.abre + g) || naChegada ? MEZ.y : null;
      }
      if (d < MEZ.larg / 2 + 0.3 && t > 0.02 && t < 0.8) return null; // debaixo da escada baixa
      return colunasDoMezanino().some(([a, b]) => Math.hypot(a - x, b - z) < 0.55) ? null : 0;
    }
  }
  return 0;
}
function colunasDoMezanino(): [number, number][] {
  const { L, C } = MEDIDAS_NOGUEIRA.mezanino, x = L / 2 - MEZ.prof + 0.22, z1 = -C + MEZ.prof - 0.22, z0 = -MEZ.prof + 0.22;
  return [...[z0, -5.4, -8.4, -11.4, z1].map((z) => [x, z] as [number, number]), [-x, z0], [-x, MEZ.abre + 0.3], [-0.6, z1], [1.4, z1], [-1.9, z0], [1.9, z0]];
}

/* ---------- lugares das obras: o meio dos vãos de parede, alternando os lados ---------- */
export interface Lugar { x: number; z: number; nx: number; nz: number; y: number; luz: V3; /** força do foco (perto da obra, sob o balcão, é menor) */ forca: number }
const T0 = 5.8; // face de baixo das vigas do teto
export function lugaresNogueira(f: SalaNogueira): Lugar[] {
  const { L, C } = MEDIDAS_NOGUEIRA[f], out: Lugar[] = [], por = (x: number, z: number, nx: number, nz: number, y = 0, luz = 6.15, dl = 1.4) => out.push({ x, z, nx, nz, y, luz: [x + nx * dl, luz, z + nz * dl], forca: luz - y < 3 ? 9 : 42 });
  if (f === "cupula") { for (const k of [2, 10, 4, 8, 5, 7, 6, 1, 11]) { const a = Math.PI / 2 + (k * Math.PI) / 6, x = Math.cos(a), z = Math.sin(a); por(7 * x, -7 + 7 * z, -x, -z, 0, 6.95, 1.6); } return out; }
  if (f === "mezanino") { // térreo (teoria geral) e depois o balcão (lei e jurisprudência)
    for (const y of [0, MEZ.y]) for (const k of [1, 2, 3, 4]) { if (!y || k < 2) por(-L / 2, -(k + 0.5) * B, 1, 0, y, y ? 7.55 : 2.8, y ? 1.3 : 0.9); por(L / 2, -(k + 0.5) * B, -1, 0, y, y ? 7.55 : 2.8, y ? 1.3 : 0.9); }
    for (const y of [0, MEZ.y]) for (const x of [0, B]) por(x, -C, 0, 1, y, y ? 7.55 : 2.8, y ? 1.3 : 0.9);
    return out;
  }
  const n = Math.round(C / B), y1 = (z: number) => (f === "plenario" && z < PLAT.z - 1 ? PLAT.h : 0);
  for (let k = 0; k < n; k++) { const z = -(k + 0.5) * B; if (f === "plenario" && k === 2) continue; // vão dos degraus
    if (k < n - 1) por(-L / 2, z, 1, 0, y1(z)); if (f !== "jardim" && (k < n - 1 || f === "arquivo") && !(f === "arquivo" && k < 2)) por(L / 2, z, -1, 0, y1(z)); }
  if (f === "arquivo") { const { x, z, m } = BLOCO; por(x, z + m, 0, 1); por(x - m, z, -1, 0); por(x, z - m, 0, -1); por(x + m, z, 1, 0); }
  if (f !== "crepusculo") { const w = f === "colunata" ? [0, -B, B] : f === "arquivo" ? [0, -B, B, -2 * B, 2 * B] : [0, -B, B]; for (const x of w) por(x, -C, 0, 1, f === "plenario" ? PLAT.h : 0); }
  return out;
}
export const lugarNogueira = (f: SalaNogueira, i: number): Lugar => { const l = lugaresNogueira(f); return l[i % l.length]; };

/* ---------- materiais ---------- */
const EXP = 0.56; // a luz pintada, antes do "filme" da câmera
/** A CARA de cada sala: o tom que multiplica a madeira e o piso (a textura continua a mesma, com o veio). */
type Tinta = Partial<Record<NomeMaterial, V3 | ((x: number, y: number, z: number) => V3)>>;
const TINTA: Record<SalaNogueira, Tinta> = {
  mezanino: { madeira: [1.12, 1.08, 1.02] }, // nogueira
  colunata: { madeira: [2.0, 2.25, 2.1], friso: [2.0, 2.25, 2.1], capitel: [1.9, 2.1, 1.95], piso: [0.62, 0.56, 0.52] }, // carvalho cor de mel, piso escuro
  cupula: { madeira: (_x, y) => (y > 5.35 ? [0.3, 0.62, 1.5] : [1.3, 1.04, 0.86]), friso: [1.3, 1.04, 0.86], capitel: [1.3, 1.04, 0.86] }, // cerejeira, e a cúpula azul-noite
  nichosluz: { madeira: (x, _y, z) => ((Math.abs(x) > 4.21 && z > -11.2) || z < -14.01 || (z > 0.01 && Math.abs(x) > 1) ? [1.15, 0.95, 0.75] : [0.36, 0.38, 0.42]), friso: [0.4, 0.42, 0.45], capitel: [0.45, 0.45, 0.46], piso: [0.34, 0.31, 0.32] }, // ébano; só o fundo dos nichos brilha
  jardim: { madeira: [0.80, 0.93, 0.69], entalhe: [1.25, 3.3, 4.9], friso: [1.25, 3.3, 4.9], capitel: [1.9, 4.6, 6.0], piso: [1.12, 1.28, 1.45] }, // pintada de verde-sálvia, com capitéis claros; a madeira daqui é o cedro claro do usuário (madeiraClara), mais nítido
  plenario: { madeira: [1.2, 0.84, 0.78], friso: [1.2, 0.84, 0.78], capitel: [1.3, 0.95, 0.85], piso: [0.62, 0.46, 0.4] }, // mogno
  arquivo: { madeira: (x, y, z) => (Math.abs(x - BLOCO.x) < BLOCO.m + 0.5 && Math.abs(z - BLOCO.z) < BLOCO.m + 0.5 && y < 5.3 ? [1.95, 1.9, 1.15] : [0.72, 0.78, 0.86]), piso: [0.55, 0.58, 0.66] }, // tabaco escuro; o cofre cor de bronze
  crepusculo: { madeira: [0.5, 0.68, 0.98], friso: [0.52, 0.7, 1.0], capitel: [0.6, 0.78, 1.05], piso: [0.52, 0.6, 0.78] }, // madeira queimada, azulada
};
function pintar(m: Marcenaria, f: SalaNogueira) {
  for (const [k, t] of Object.entries({ entalhe: TINTA[f].madeira /* a flor da porta tem a cor da porta */, ...TINTA[f] }) as [NomeMaterial, NonNullable<Tinta[NomeMaterial]>][]) { const b = m.baldes.get(k); if (!b) continue;
    for (let i = 0; i < b.cor.length; i += 3) { const c = typeof t === "function" ? t(b.pos[i], b.pos[i + 1], b.pos[i + 2]) : t; b.cor[i] *= c[0]; b.cor[i + 1] *= c[1]; b.cor[i + 2] *= c[2]; } }
}
const URLS: Partial<Record<NomeMaterial, string>> = { madeira: "madeira", friso: "friso", capitel: "capitel", piso: "espinha", folhas: "folhas", entalhe: "entalhe" };
export function materiaisNogueira() {
  const tex = (n: string) => { const t = new THREE.Texture(); t.userData.url = n.includes(".") ? `/galerias/salas/${n}` : `/galerias/salas/nogueira/${n}.jpg`; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const feitos = {} as Record<NomeMaterial | "vidro" | "crepusculo" | "reflexo" | "terraco" | "madeiraClara" | "pedraClara", THREE.Material>;
  const pintado = (map: THREE.Texture | null, cor = 0xffffff, op: THREE.MeshLambertMaterialParameters = {}, relevo?: THREE.Texture, forca = 0, tinta = 0) => { // a luz vem do vértice (some-se a ela só o spot de cada obra)
    const m = new THREE.MeshLambertMaterial({ map, color: cor, vertexColors: true, ...op });
    m.onBeforeCompile = (s) => { if (relevo) { s.uniforms.relevoMap = { value: relevo }; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D relevoMap;").replace("#include <map_fragment>", `#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5), ${tinta.toFixed(2)});\n{ vec2 rl = texture2D(relevoMap, vMapUv).xy * 2.0 - 1.0; diffuseColor.rgb *= max(0.3, 1.0 + (rl.x + rl.y) * ${forca.toFixed(2)}); }`); }
      s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "").replace("#include <emissivemap_fragment>", `totalEmissiveRadiance = diffuseColor.rgb * vColor.rgb * ${EXP.toFixed(2)}; diffuseColor.rgb *= 0.35;`).replace("#include <lights_fragment_end>", "irradiance = vec3(0.0);\n#include <lights_fragment_end>"); };
    m.customProgramCacheKey = () => `nogueira${relevo ? `${forca}|${tinta}` : ""}`; return Object.assign(m, { relevo }); };
  for (const k of ["madeira", "friso", "capitel", "folhas", "entalhe"] as NomeMaterial[]) feitos[k] = pintado(tex(URLS[k]!), k === "folhas" ? 0xc9b48c : 0xffffff);
  feitos.piso = pintado(tex(URLS.piso!), 0xffffff, { transparent: true, opacity: 0.84 });
  feitos.pedra = pintado(null, 0xb9ab93); feitos.luz = new THREE.MeshBasicMaterial({ vertexColors: true });
  feitos.vidro = new THREE.MeshBasicMaterial({ color: 0xeaf2f6, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide });
  const veio = (feitos.madeira as THREE.MeshLambertMaterial).map!; veio.wrapS = veio.wrapT = THREE.MirroredRepeatWrapping; // folha aberta, como na marcenaria: a emenda da foto some
  feitos.crepusculo = new THREE.MeshBasicMaterial({ color: 0xe08d62, map: tex("paisagem-360-mar.jpg"), side: THREE.DoubleSide, fog: false, depthWrite: false }); // volta inteira: não falta chão embaixo da janela
  const foto = (n: string, k: number, cor = true) => { const t = tex(n); t.repeat.set(k, k); if (!cor) t.colorSpace = THREE.NoColorSpace; return t; };
  feitos.madeiraClara = pintado(foto("civil/cedro.jpg", 1.7), 0xffffff, {}, foto("civil/cedro-relevo.jpg", 1.7, false), 0.45, 0.62 /* pintada: o veio aparece por baixo da tinta, de leve */); feitos.pedraClara = pintado(foto("civil/calcario.jpg", 1.5), 0xf0e4cd, {}, foto("civil/calcario-relevo.jpg", 1.5, false), 0.5);
  feitos.terraco = lajes(tex("civil/arenito.jpg"), foto("civil/arenito-relevo.jpg", 1, false));
  return feitos;
}
/** Terraço em lajes grandes de arenito (o usuário gosta de peças bem maiores): cada laje pega um pedaço da foto, com um tom seu, junta fina e relevo ao sol. */
function lajes(map: THREE.Texture, relevo: THREE.Texture) {
  const m = new THREE.MeshBasicMaterial({ map, fog: false }); m.onBeforeCompile = (s) => { s.uniforms.relevoMap = { value: relevo };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vChao;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvChao = position.xy;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vChao; uniform sampler2D relevoMap;").replace("#include <map_fragment>", `vec2 t = vec2(2.1, 1.4), q = vChao / t; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 id = floor(q), f = fract(q); vec4 r = fract(sin(vec4(dot(id, vec2(12.98, 78.23)), dot(id, vec2(39.34, 11.13)), dot(id, vec2(73.15, 52.23)), dot(id, vec2(9.15, 27.23)))) * 43758.5453);
      vec2 uv = vChao / 3.4 * (r.w > 0.5 ? 1.0 : -1.0) + r.xy, gx = dFdx(vChao) / 3.4, gy = dFdy(vChao) / 3.4; vec3 c = textureGrad(map, uv, gx, gy).rgb; vec2 rl = textureGrad(relevoMap, uv, gx, gy).xy * 2.0 - 1.0; if (r.w <= 0.5) rl = -rl;
      vec2 b = min(f, 1.0 - f) * t; float px = max(length(fwidth(vChao)), 1e-4), j = clamp((0.006 - min(b.x, b.y)) / px + 0.5, 0.0, 1.0) * min(1.0, 0.012 / px);
      diffuseColor.rgb = c * vec3(1.34, 1.17, 0.94) * (0.82 + 0.3 * r.z) * (1.0 + (rl.x + rl.y) * 0.6) * (1.0 - 0.6 * j);`); };
  m.customProgramCacheKey = () => "nogueira-lajes"; return Object.assign(m, { relevo });
}
export type MateriaisNogueira = ReturnType<typeof materiaisNogueira>;

/* ---------- peças da ordem coríntia ---------- */
type Pt = [number, number];
const MOLDURA: Pt[] = [[0, 0], [0.004, 0.028], [0.03, 0.045], [0.055, 0.036], [0.07, 0.016], [0.1, 0.014], [0.115, 0.024], [0.13, 0.006]];
const QUADRINHO: Pt[] = [[0, 0], [0.006, 0.02], [0.022, 0.026], [0.04, 0.006], [0.052, 0.006], [0.075, 0.018]];
interface Nivel { y0: number; A: number; dado?: boolean; pobre?: boolean } // piso e base da arquitrave; dado = lambri baixo; pobre = sem entablamento (sob o balcão)
const NIVEL: Nivel = { y0: 0, A: 4.2, dado: true };

function pilastra(m: Marcenaria, M: Mapa, u: number, n: Nivel) {
  const { y0, A } = n, l = 0.21, cap = Math.min(0.46, (A - y0) * 0.13), b = n.dado ? y0 + 1.08 : y0;
  if (n.dado) { // pedestal com almofada
    m.bloco(M, u - 0.31, u + 0.31, y0, y0 + 0.24, 0, 0.24); m.bloco(M, u - 0.29, u + 0.29, y0 + 0.24, y0 + 0.28, 0, 0.22);
    m.bloco(M, u - 0.27, u + 0.27, y0 + 0.28, y0 + 0.96, 0, 0.19); m.laco(M, u - 0.19, u + 0.19, y0 + 0.36, y0 + 0.88, QUADRINHO.map(([i, w]) => [i, w + 0.19]));
    m.bloco(M, u - 0.3, u + 0.3, y0 + 0.96, y0 + 1.02, 0, 0.23); m.bloco(M, u - 0.33, u + 0.33, y0 + 1.02, y0 + 1.08, 0, 0.26);
  }
  for (const [h, w, z] of [[0.07, 0.29, 0.2], [0.05, 0.265, 0.18], [0.03, 0.24, 0.155], [0.05, 0.255, 0.17], [0.03, 0.225, 0.145]].reduce<[number, number, number][]>((r, [h, w, z]) => { r.push([(r.length ? r[r.length - 1][0] : 0) + h, w, z]); return r; }, [])) { const i = [0.07, 0.12, 0.15, 0.2, 0.23].indexOf(+h.toFixed(2)); m.bloco(M, u - w, u + w, b + [0, 0.07, 0.12, 0.15, 0.2][Math.max(0, i)], b + h, 0, z); }
  const v0 = b + 0.23, v1 = A - cap, W = 0.125; // fuste canelado
  m.placa(M, u - l, u - l + 0.03, v0, v1, W, { n: 1, nv: 4 }); m.placa(M, u + l - 0.03, u + l, v0, v1, W, { n: 1, nv: 4 });
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const a = v0 + ((v1 - v0) * j) / 4, c = v0 + ((v1 - v0) * (j + 1)) / 4; m.q(M, s < 0 ? [[u - l, a, 0], [u - l, a, W], [u - l, c, W], [u - l, c, 0]] : [[u + l, a, W], [u + l, a, 0], [u + l, c, 0], [u + l, c, W]], { tom: 0.8 }); }
  const N = 5, p = (2 * l - 0.06) / N;
  for (let k = 0; k < N; k++) { const a = u - l + 0.03 + k * p, f = 0.014, d = 0.022; const pts: [number, number, number][] = [[a, W, 1.05], [a + f, W, 0.5], [a + p * 0.36, W - d, 0.62], [a + p * 0.64, W - d, 0.98], [a + p - f, W, 1.05], [a + p, W, 0]];
    for (let s = 0; s < 5; s++) for (let j = 0; j < 3; j++) { const c = v0 + ((v1 - v0) * j) / 3, e = v0 + ((v1 - v0) * (j + 1)) / 3; m.q(M, [[pts[s][0], c, pts[s][1]], [pts[s + 1][0], c, pts[s + 1][1]], [pts[s + 1][0], e, pts[s + 1][1]], [pts[s][0], e, pts[s][1]]], { tom: pts[s][2] }); } }
  m.bloco(M, u - l - 0.02, u + l + 0.02, v1 - 0.03, v1 + 0.01, 0, W + 0.03);
  capitel(m, M, u, v1, cap, l, W);
}
/** Capitel: o entalhe do render sobre um sino que abre para fora. */
function capitel(m: Marcenaria, M: Mapa, u: number, v: number, h: number, l: number, W: number, lados = true) {
  const R = 5, meia = (t: number) => l + 0.02 + 0.09 * t * t * t + (t > 0.55 ? 0.02 : 0), sai = (t: number) => W + 0.02 + 0.1 * t * t;
  for (let j = 0; j < R; j++) { const a = j / R, b = (j + 1) / R, ta = 0.02 + a * 0.98, tb = 0.02 + b * 0.98;
    for (let k = 0; k < 2; k++) { const x0 = k / 2, x1 = (k + 1) / 2, X = (x: number, t: number) => u + (x * 2 - 1) * meia(t);
      m.q(M, [[X(x0, a), v + a * h, sai(a)], [X(x1, a), v + a * h, sai(a)], [X(x1, b), v + b * h, sai(b)], [X(x0, b), v + b * h, sai(b)]], { mat: "capitel", uv: [[x0, ta], [x1, ta], [x1, tb], [x0, tb]] }); }
    if (lados) for (const s of [-1, 1]) { const A: V3 = [u + s * meia(a), v + a * h, 0], C: V3 = [u + s * meia(a), v + a * h, sai(a)], D: V3 = [u + s * meia(b), v + b * h, sai(b)], E: V3 = [u + s * meia(b), v + b * h, 0]; m.q(M, s < 0 ? [A, C, D, E] : [C, A, E, D], { mat: "capitel", tom: 0.75, uv: s < 0 ? [[0.55, ta], [1, ta], [1, tb], [0.55, tb]] : [[0, ta], [0.45, ta], [0.45, tb], [0, tb]] }); } }
}
/** Coluna redonda canelada, com base e capitel. */
function coluna(m: Marcenaria, x: number, z: number, y0: number, y1: number) {
  const r = 0.17, h = 0.36; m.bloco(pisoEm(y0), z - 0.27, z + 0.27, x - 0.27, x + 0.27, 0, 0.08);
  m.torno(x, z, [[0.26, y0 + 0.08], [0.27, y0 + 0.12], [0.25, y0 + 0.16], [0.21, y0 + 0.18], [0.21, y0 + 0.21], [0.23, y0 + 0.24], [0.21, y0 + 0.27], [r + 0.01, y0 + 0.3]], 20);
  m.torno(x, z, [[r, y0 + 0.3], [r * 1.01, y0 + 1.2], [r * 0.96, y0 + 2], [r * 0.88, y1 - h - 0.04]], 20, { estrias: 16 }); m.torno(x, z, [[r, y1 - h - 0.05], [r + 0.02, y1 - h - 0.02], [r, y1 - h]], 20);
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, dx = Math.round(Math.cos(a)), dz = Math.round(Math.sin(a)); capitel(m, paredeReta(x, z, dx, dz), 0, y1 - h, h - 0.05, 0.13, 0.13, false); }
  m.bloco(pisoEm(y1 - 0.05), z - 0.27, z + 0.27, x - 0.27, x + 0.27, 0, 0.05); m.placa(tetoEm(y1 - 0.05), x - 0.27, x + 0.27, z - 0.27, z + 0.27, 0, { tom: 0.6 });
}
/** Arquitrave, friso entalhado, dentículos, mísulas e cornija; em cima, a sanca acesa. */
function entablamento(m: Marcenaria, M: Mapa, u0: number, u1: number, A: number, op: { e0?: number; e1?: number; sanca?: boolean; passo?: number } = {}) {
  const f = (p: Pt[], tom = 1) => m.faixa(M, u0, u1, p, { ...op, tom });
  f([[0, A - 0.02], [0.07, A - 0.02], [0.07, A + 0.09], [0.09, A + 0.09], [0.09, A + 0.18], [0.12, A + 0.2], [0.12, A + 0.24], [0.08, A + 0.25]]);
  const a0 = u0 - (op.e0 ?? 0) * 0.08, a1 = u1 + (op.e1 ?? 0) * 0.08; m.placa(M, a0, a1, A + 0.25, A + 0.55, 0.08, { mat: "friso", uvm: (u, v) => [u / B, 0.03 + ((v - A - 0.25) / 0.3) * 0.94], nv: 1 });
  f([[0.08, A + 0.55], [0.12, A + 0.57], [0.12, A + 0.59], [0.1, A + 0.59], [0.1, A + 0.68], [0.18, A + 0.69], [0.18, A + 0.82], [0.36, A + 0.82], [0.36, A + 0.89], [0.39, A + 0.9], [0.43, A + 0.98], [0.43, A + 1.01], [0.2, A + 1.01]]);
  const l0 = u0 - (op.e0 ?? 0) * 0.1, l1 = u1 + (op.e1 ?? 0) * 0.1, nd = Math.round((l1 - l0) / 0.1); for (let k = 0; k < nd; k++) { const u = l0 + ((k + 0.5) * (l1 - l0)) / nd; m.bloco(M, u - 0.03, u + 0.03, A + 0.6, A + 0.675, 0.1, 0.155, { tom: 1.12 }); }
  const s0 = u0 - (op.e0 ?? 0) * 0.3, s1 = u1 + (op.e1 ?? 0) * 0.3, nm = Math.max(1, Math.round((s1 - s0) / 0.28)); for (let k = 0; k < nm; k++) { const u = s0 + ((k + 0.5) * (s1 - s0)) / nm; m.bloco(M, u - 0.055, u + 0.055, A + 0.73, A + 0.82, 0.18, 0.32, { tom: 1.25 }); m.bloco(M, u - 0.045, u + 0.045, A + 0.69, A + 0.73, 0.18, 0.26, { tom: 1.1 }); }
  if (op.sanca !== false) m.faixa(M, u0, u1, [[0.2, A + 1.01], [0.08, A + 1.1], [0.02, A + 1.25], [0, A + 1.45], [0, A + 1.59], [0.2, A + 1.592]], { ...op, mat: "luz" });
}
type Vao = "arcoaberto" | "painel" | "porta" | "fechada" | "nicho" | "janela" | "arcojanela" | "arco" | "nada";
/** Um vão de parede, entre os eixos u0 e u1 de duas pilastras. */
function vao(m: Marcenaria, M: Mapa, u0: number, u1: number, tipo: Vao, n: Nivel) {
  const { y0, A } = n, c = (u0 + u1) / 2, w = (u1 - u0) / 2 - 0.42, dadoAlto = y0 + 1.08;
  const parede = (a: number, b: number, v0: number, v1: number, tom = 0.94) => m.placa(M, a, b, v0, v1, 0, { tom });
  const lambri = (a: number, b: number) => { // rodapé, almofadas e régua
    m.faixa(M, a, b, [[0.07, y0], [0.07, y0 + 0.22], [0.05, y0 + 0.24], [0.03, y0 + 0.28], [0, y0 + 0.3]]); m.faixa(M, a, b, [[0, dadoAlto - 0.14], [0.03, dadoAlto - 0.12], [0.05, dadoAlto - 0.06], [0.09, dadoAlto - 0.04], [0.09, dadoAlto], [0, dadoAlto + 0.02]]);
    const l = b - a, q = (x0: number, x1: number) => m.laco(M, x0, x1, y0 + 0.38, y0 + 0.87, QUADRINHO); if (l > 1.7) { q(a + 0.34, a + 0.62); q(a + 0.72, b - 0.72); q(b - 0.62, b - 0.34); } else if (l > 0.9) q(a + 0.36, b - 0.36); };
  const topo = A - 0.22;
  if (tipo === "painel") {
    const base = n.dado ? dadoAlto + 0.16 : y0 + 0.3; parede(u0, u1, y0, A); if (n.dado) lambri(u0, u1); else m.faixa(M, u0, u1, [[0.06, y0], [0.06, y0 + 0.16], [0, y0 + 0.2]]);
    m.laco(M, c - w, c + w, base, topo, MOLDURA, { passo: 1.2 }); m.placa(M, c - w + 0.13, c + w - 0.13, base + 0.13, topo - 0.13, 0.006, { tom: 1.05, n: 4, nv: 5 });
  } else if (tipo === "porta" || tipo === "fechada") {
    const h = Math.min(PORTA.H, A - y0 - 0.2), l = PORTA.L / 2, d = tipo === "porta" ? -0.16 : -0.2, t = y0 + h;
    parede(u0, c - l, y0, A); parede(c + l, u1, y0, A); parede(c - l, c + l, t, A); if (n.dado) { lambri(u0, c - l - 0.17); lambri(c + l + 0.17, u1); }
    m.q(M, [[c - l, y0, d], [c - l, t, d], [c - l, t, 0], [c - l, y0, 0]], { tom: 0.7 }); m.q(M, [[c + l, y0, d], [c + l, y0, 0], [c + l, t, 0], [c + l, t, d]], { tom: 0.7 }); m.q(M, [[c - l, t, 0], [c + l, t, 0], [c + l, t, d], [c - l, t, d]].reverse() as V3[], { tom: 0.9 });
    m.placa(((u: number, v: number, w: number) => M(u, y0 + 0.002 + w, -v)) as Mapa, c - l, c + l, 0, -d + 0.03, 0, { tom: 1.6, deitado: true }); // soleira
    for (const s of [-1, 1]) { const x = c + s * (l + 0.085); m.bloco(M, x - 0.085, x + 0.085, y0, t + 0.17, 0, 0.05); m.bloco(M, x + s * 0.045 - 0.03, x + s * 0.045 + 0.03, y0, t + 0.17, 0.05, 0.075, { tom: 1.08 }); }
    m.bloco(M, c - l, c + l, t, t + 0.17, 0, 0.05); m.faixa(M, c - l - 0.2, c + l + 0.2, [[0.05, t + 0.17], [0.08, t + 0.2], [0.08, t + 0.26], [0.16, t + 0.29], [0.19, t + 0.34], [0.19, t + 0.36], [0, t + 0.37]]);
    if (A - t > 0.8) m.laco(M, c - l, c + l, t + 0.46, A - 0.12, QUADRINHO);
    if (tipo === "fechada") { m.placa(M, c - l, c + l, y0, t, d, { tom: 0.72 }); m.bloco(M, c - 0.012, c + 0.012, y0, t, d, d + 0.012, { tom: 0.4 });
      for (const s of [-1, 1]) for (const [a, b] of [[0.14, 0.95], [1.08, 1.95], [2.08, h - 0.14]]) m.laco(M, c + Math.min(s * 0.12, s * (l - 0.12)), c + Math.max(s * 0.12, s * (l - 0.12)), y0 + a, y0 + b, QUADRINHO.map(([i, x]) => [i * 1.3, x + d]), { tom: 0.8 });
      for (const s of [-1, 1]) { const x = c + (s * l) / 2, mh = 0.33, mw = mh * 0.62; m.placa(M, x - mw, x + mw, y0 + 1.515 - mh, y0 + 1.515 + mh, d + 0.012, { mat: "entalhe", tom: 0.72 /* o mesmo da porta */, nv: 1, uvm: (u, v) => [(u - x + mw) / (2 * mw), (v - y0 - 1.515 + mh) / (2 * mh)] }); } } // flor entalhada (Wood Carving 015) na almofada do meio
  } else if (tipo === "nicho") {
    const a = c - w + 0.06, b = c + w - 0.06, v0 = dadoAlto + 0.2, v1 = topo - 0.04, P = -0.42; parede(u0, a, y0, A); parede(b, u1, y0, A); parede(a, b, y0, v0); parede(a, b, v1, A); lambri(u0, u1);
    m.laco(M, a - 0.13, b + 0.13, v0 - 0.13, v1 + 0.13, MOLDURA.map(([i, x]) => [i, x * 1.3])); const fita = (_: number, v: number) => 1.1 + 4.1 * Math.exp(-(v1 - v) / 0.24) + 2.5 * Math.exp(-(v1 - v) / 0.95); // luz quente (22/12: um pouco mais forte, para o recuo se destacar)
    m.placa(M, a, b, v0, v1, P, { tom: fita, n: 4, nv: 12 });
    for (let j = 0; j < 10; j++) { const e = v0 + ((v1 - v0) * j) / 10, g = v0 + ((v1 - v0) * (j + 1)) / 10; m.q(M, [[a, e, 0], [a, e, P], [a, g, P], [a, g, 0]], { tom: (u, v) => fita(u, v) * 0.8 }); m.q(M, [[b, e, P], [b, e, 0], [b, g, 0], [b, g, P]], { tom: (u, v) => fita(u, v) * 0.8 }); }
    m.q(M, [[a, v0, P], [b, v0, P], [b, v0, 0], [a, v0, 0]].reverse() as V3[], { tom: 0.8 }); m.q(M, [[a, v1, 0], [b, v1, 0], [b, v1, P], [a, v1, P]].reverse() as V3[], { tom: 1.6 }); 
    m.bloco(M, a, b, v1 - 0.06, v1, -0.05, -0.02, { tom: 0.9 }); // régua que esconde a fita
  } else if (tipo === "janela") { // crepúsculo: janelão reto, com bandeira
    const a = c - w + 0.02, b = c + w - 0.02, v0 = dadoAlto + 0.12, v1 = topo, tr = v0 + (v1 - v0) * 0.64; parede(u0, a, y0, A); parede(b, u1, y0, A); parede(a, b, y0, v0); parede(a, b, v1, A); lambri(u0, u1); m.laco(M, a - 0.12, b + 0.12, v0 - 0.12, v1 + 0.12, [[0, 0], [0.01, 0.05], [0.06, 0.06], [0.1, 0.03], [0.12, 0]]);
    const D = -0.22; m.q(M, [[a, v0, 0], [a, v0, D], [a, v1, D], [a, v1, 0]], { tom: 1.1 }); m.q(M, [[b, v0, D], [b, v0, 0], [b, v1, 0], [b, v1, D]], { tom: 1.1 }); m.q(M, [[a, v0, D], [b, v0, D], [b, v0, 0], [a, v0, 0]].reverse() as V3[], { tom: 1.2 }); m.q(M, [[a, v1, 0], [b, v1, 0], [b, v1, D], [a, v1, D]].reverse() as V3[]);
    const bar = (x0: number, x1: number, y2: number, y3: number, g = 0.05) => m.bloco(M, x0, x1, y2, y3, D, D + g, { tom: 0.75 });
    for (const x of [a, b - 0.06]) bar(x, x + 0.06, v0, v1, 0.09); bar(a, b, v0, v0 + 0.07, 0.09); bar(a, b, v1 - 0.06, v1, 0.09); bar(a, b, tr - 0.05, tr + 0.05, 0.1); bar(c - 0.045, c + 0.045, v0, v1, 0.09);
    for (const s of [-1, 1]) bar(c + (s * (b - a)) / 4 - 0.013, c + (s * (b - a)) / 4 + 0.013, v0, v1); for (let k = 1; k < 4; k++) bar(a, b, v0 + ((tr - v0) * k) / 4 - 0.013, v0 + ((tr - v0) * k) / 4 + 0.013); bar(a, b, (tr + v1) / 2 - 0.013, (tr + v1) / 2 + 0.013);
  } else if (tipo === "arcojanela" || tipo === "arcoaberto" || tipo === "arco") {
    const vitral = tipo !== "arco", aberto = tipo === "arcoaberto", r = vitral ? 0.93 : 0.95, sp = vitral ? 2.92 : 2.95, D = vitral ? -0.3 : -ESP, K = 20, P = (k: number, R = r): [number, number] => { const t = Math.PI - (k / K) * Math.PI; return [c + R * Math.cos(t), sp + R * Math.sin(t)]; };
    parede(u0, c - r, y0, A); parede(c + r, u1, y0, A);
    for (let k = 0; k < K; k++) { const p = P(k), q = P(k + 1); m.q(M, [[p[0], p[1], 0], [q[0], q[1], 0], [q[0], A, 0], [p[0], A, 0]], { tom: 0.94 });
      m.q(M, [[p[0], p[1], D], [q[0], q[1], D], [q[0], q[1], 0], [p[0], p[1], 0]], { tom: vitral ? 1.0 : 0.95 }); // intradorso
      const arq = [[0, 0], [0.01, 0.045], [0.06, 0.055], [0.075, 0.035], [0.14, 0.03], [0.17, 0.05], [0.19, 0]]; for (let s = 0; s < arq.length - 1; s++) { const [a0, w0] = arq[s], [a1, w1] = arq[s + 1], A0 = P(k, r + a0), A1 = P(k + 1, r + a0), B1 = P(k + 1, r + a1), B0 = P(k, r + a1); m.q(M, [[...A0, w0], [...A1, w0], [...B1, w1], [...B0, w1]], { tom: s % 2 ? 0.85 : 1.08 }); } }
    for (let j = 0; j < 4; j++) { const e = y0 + ((sp - y0) * j) / 4, g = y0 + ((sp - y0) * (j + 1)) / 4; m.q(M, [[c - r, e, 0], [c - r, e, D], [c - r, g, D], [c - r, g, 0]], { tom: vitral ? 1.25 : 0.9 }); m.q(M, [[c + r, e, D], [c + r, e, 0], [c + r, g, 0], [c + r, g, D]], { tom: vitral ? 1.25 : 0.9 }); }
    if (vitral) { for (const s of [-1, 1]) { const x = c + s * (r + 0.09); m.bloco(M, x - 0.09, x + 0.09, y0, sp, 0, 0.045); }
      m.placa(((u: number, v: number, w: number) => M(u, y0 + 0.002 + w, -v)) as Mapa, c - r, c + r, 0, -D, 0, { tom: 1.5, deitado: true }); const G = D + 0.02, bar = (x0: number, x1: number, y2: number, y3: number, g = 0.05) => m.bloco(M, x0, x1, y2, y3, G, G + g, { tom: 0.95, n: 1, deitado: x1 - x0 > y3 - y2 }); if (!aberto) bar(c - 0.055, c + 0.055, y0, sp, 0.08); for (const s of [-1, 1]) { if (aberto) { folhaAberta(m, M, c, s, r, y0, sp, D); continue; } const x = c + s * (r - 0.04); bar(x - 0.04, x + 0.04, y0, sp, 0.08); bar(c + s * 0.47 - 0.015, c + s * 0.47 + 0.015, y0, sp); }
      if (!aberto) bar(c - r, c + r, y0, y0 + 0.24, 0.07); bar(c - r, c + r, sp - 0.05, sp + 0.07, 0.1); if (!aberto) for (let k = 1; k < 5; k++) { const y = y0 + 0.24 + ((sp - y0 - 0.29) * k) / 5; bar(c - r, c + r, y - 0.015, y + 0.015); }
      const raio = (a: number, r0: number, r1: number, e: number) => { const x = Math.cos(a), y = Math.sin(a), q = (R: number, s: number): V3 => [c + R * x - s * e * y, sp + R * y + s * e * x, G + 0.05]; m.q(M, [q(r0, -1), q(r1, -1), q(r1, 1), q(r0, 1)], { tom: 0.95 }); }; for (const a of [0.25, 0.5, 0.75]) raio(a * Math.PI, a === 0.5 ? 0 : 0.42, r, 0.018);
      for (const [R, e] of [[0.42, 0.03], [r - 0.04, 0.07]]) for (let k = 0; k < K; k++) { const p = P(k, R), q = P(k + 1, R), p1 = P(k, R + e), q1 = P(k + 1, R + e); m.q(M, [[...p, G + 0.06], [...q, G + 0.06], [...q1, G + 0.06], [...p1, G + 0.06]], { tom: 0.95 }); }
    } else { // pilar: almofadas, imposta e pedra de fecho
      for (const s of [-1, 1]) { const x0 = s < 0 ? u0 : c + r, x1 = s < 0 ? c - r : u1; m.bloco(M, x0 - (s < 0 ? 0 : 0.05), x1 + (s < 0 ? 0.05 : 0), sp - 0.16, sp, 0, 0.06); m.bloco(M, x0 - (s < 0 ? 0 : 0.03), x1 + (s < 0 ? 0.03 : 0), sp - 0.22, sp - 0.16, 0, 0.035); m.bloco(M, x0 - (s < 0 ? 0 : 0.05), x1 + (s < 0 ? 0.05 : 0), y0, y0 + 0.24, 0, 0.07); m.bloco(M, x0 - (s < 0 ? 0 : 0.05), x1 + (s < 0 ? 0.05 : 0), dadoAlto - 0.1, dadoAlto, 0, 0.08); }
      for (const s of [-1, 1]) { const Mi: Mapa = s < 0 ? (u, v, w) => M(c - r + w, v, -u) : (u, v, w) => M(c + r - w, v, -ESP + u); m.laco(Mi, 0.1, ESP - 0.1, y0 + 0.34, dadoAlto - 0.2, QUADRINHO); m.laco(Mi, 0.1, ESP - 0.1, dadoAlto + 0.12, sp - 0.34, QUADRINHO); m.bloco(Mi, 0, ESP, sp - 0.16, sp, 0, 0.06); m.bloco(Mi, 0, ESP, y0, y0 + 0.24, 0, 0.06); m.bloco(Mi, 0, ESP, dadoAlto - 0.1, dadoAlto, 0, 0.07); }
      m.bloco(M, c - 0.1, c + 0.1, sp + r - 0.04, A - 0.04, 0, 0.12); m.bloco(M, c - 0.075, c + 0.075, sp + r, A - 0.02, 0.12, 0.17);
    }
  }
}
/** Meia porta de vidro aberta para fora, encostada na ombreira: a mesma grade das janelas, vista dos dois lados. */
function folhaAberta(m: Marcenaria, M: Mapa, c: number, s: number, r: number, y0: number, sp: number, D: number) {
  const l = r - 0.02, x = c + s * (r - 0.03), faces: Mapa[] = [(u, v, w) => M(x - w, v, D - u), (u, v, w) => M(x + w, v, D - l + u)]; // para dentro do vão e para fora
  faces.forEach((F, k) => { const b = (a: number, e: number, v0: number, v1: number, g = 0.02) => m.bloco(F, k ? l - e : a, k ? l - a : e, v0, v1, -0.02, g, { tom: 0.95 });
    b(0, 0.09, y0 + 0.02, sp - 0.05); b(l - 0.09, l, y0 + 0.02, sp - 0.05); b(0.09, l - 0.09, y0 + 0.02, y0 + 0.24); b(0.09, l - 0.09, sp - 0.14, sp - 0.05); b(l / 2 - 0.015, l / 2 + 0.015, y0 + 0.24, sp - 0.14, 0.012); for (let q = 1; q < 5; q++) { const y = y0 + 0.24 + ((sp - y0 - 0.29) * q) / 5; b(0.09, l - 0.09, y - 0.015, y + 0.015, 0.012); }
    b(l - 0.06, l - 0.03, y0 + 0.95, y0 + 1.15, 0.05); }); // o puxador
}
/** Os três bancos de pedra do terraço, nas contas da sala. */
export const bancosDoJardim = (): [number, number][] => { const { L, C } = MEDIDAS_NOGUEIRA.jardim; return BANCOS_DO_JARDIM.d.map((d) => [L / 2 + 0.35 + BANCOS_DO_JARDIM.u, eixoDoJardim(C) + d]); };
const ehPorta = (t: Vao) => t === "porta" || t === "fechada";
/** Parede inteira: pilastras nos eixos (recuadas nos cantos), os vãos e o entablamento. */
function parede(m: Marcenaria, M: Mapa, vaos: Vao[], n: Nivel, op: { e0?: number; e1?: number; b?: number; semEnt?: boolean; passo?: number; sanca?: boolean; pontas?: [boolean, boolean] } = {}) {
  const b = op.b ?? B, L = vaos.length * b, [p0, p1] = op.pontas ?? [true, true];
  vaos.forEach((t, k) => m.fila.push(() => vao(m, M, k * b, (k + 1) * b, t, n)));
  for (let k = 0; k <= vaos.length; k++) { if ((k === 0 && (!p0 || ehPorta(vaos[0]))) || (k === vaos.length && (!p1 || ehPorta(vaos[k - 1])))) continue; /* a coluna do canto cairia em cima do batente */ m.fila.push(() => pilastra(m, M, k === 0 ? (op.e0 ? 0.33 : 0.36) : k === vaos.length ? L - (op.e1 ? 0.33 : 0.36) : k * b, n)); }
  if (!op.semEnt) m.fila.push(() => entablamento(m, M, 0, L, n.A, op));
}
const CAIXOTAO: Pt[] = [[0, 0], [0.2, 0], [0.21, -0.03], [0.24, -0.05], [0.24, -0.16], [0.27, -0.18], [0.27, -0.3], [0.3, -0.32], [0.46, -0.33], [0.48, -0.36], [0.53, -0.36], [0.56, -0.4]];
/** Um caixotão do teto: vigas, dentículos, mísulas e o painel do fundo. */
function caixotao(m: Marcenaria, y: number, x0: number, x1: number, z0: number, z1: number) {
  const M = tetoEm(y); m.laco(M, x0, x1, z0, z1, CAIXOTAO.slice(0, 3), { passo: 1.4, tom: 1.05 }); m.laco(M, x0, x1, z0, z1, CAIXOTAO.slice(2, 8), { passo: 1.4, tom: 0.5 }); m.laco(M, x0, x1, z0, z1, CAIXOTAO.slice(7), { passo: 1.4, tom: 0.85 }); m.placa(M, x0 + 0.56, x1 - 0.56, z0 + 0.56, z1 - 0.56, -0.4, { tom: 1.05 });
  const lx = x1 - x0, lz = z1 - z0;
  for (const [i, d, p, h0, h1, t] of [[0.27, 0.13, 0.22, -0.26, -0.18, 1.35], [0.24, 0.045, 0.1, -0.13, -0.07, 1.15]]) {
    for (let k = 0, n = Math.round((lx - 2 * i - 0.1) / p); k < n; k++) { const u = x0 + i + 0.05 + ((k + 0.5) * (lx - 2 * i - 0.1)) / n, e = p * 0.24; m.bloco(M, u - e, u + e, z0 + i, z0 + i + d, h0, h1, { tom: t }); m.bloco(M, u - e, u + e, z1 - i - d, z1 - i, h0, h1, { tom: t }); }
    for (let k = 0, n = Math.round((lz - 2 * i - 0.1) / p); k < n; k++) { const v = z0 + i + 0.05 + ((k + 0.5) * (lz - 2 * i - 0.1)) / n, e = p * 0.24; m.bloco(M, x0 + i, x0 + i + d, v - e, v + e, h0, h1, { tom: t }); m.bloco(M, x1 - i - d, x1 - i, v - e, v + e, h0, h1, { tom: t }); }
  }
}
function roseta(m: Marcenaria, x: number, y: number, z: number, e = 1) {
  const N = 12, P = (r0: number, k: number, h: number): V3 => { const r = r0 * e; return [x + r * Math.cos((k / N) * Math.PI * 2), y - h, z + r * Math.sin((k / N) * Math.PI * 2)]; };
  for (let k = 0; k < N; k++) for (const [r0, h0, r1, h1] of [[0.12, 0, 0.115, 0.02], [0.115, 0.02, 0.05, k % 2 ? 0.045 : 0.015], [0.05, 0.03, 0.0001, 0.055]]) m.qm([P(r0, k, h0), P(r0, k + 1, h0), P(r1, k + 1, h1), P(r1, k, h1)], [Math.cos(((k + 0.5) / N) * 6.283) * 0.3, -1, Math.sin(((k + 0.5) / N) * 6.283) * 0.3], { tom: k % 2 ? 1.1 : 0.8 });
}
/** O desenho de teto de cada sala: NUNCA repetir (REGRAS.md). O mezanino guarda o clássico, a rotunda tem a cúpula. */
export const TETO_DA_SALA: Partial<Record<SalaNogueira, Desenho>> = { colunata: "octogonos", nichosluz: "fundas", jardim: "losangos", plenario: "central", arquivo: "gavetas", crepusculo: "sois" };
const tetoDa = (m: Marcenaria, f: SalaNogueira, ...rs: Ret[]) => { for (const r of rs) tetoDeCaixas(m, T0, TETO_DA_SALA[f]!, r, (x, y, z, e) => roseta(m, x, y, z, e)); };
/** Teto de caixotões numa grade de vãos; tem(i, j) diz se a casa existe (planta em L). */
function teto(m: Marcenaria, y: number, x0: number, nx: number, nz: number, lx = B, tem: (i: number, j: number) => boolean = () => true) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (tem(i, j)) { m.fila.push(() => caixotao(m, y, x0 + i * lx, x0 + (i + 1) * lx, -(j + 1) * B, -j * B)); if (i && j && tem(i - 1, j) && tem(i, j - 1)) roseta(m, x0 + i * lx, y, -j * B); }
}

/* ---------- a luz pintada ---------- */
/** dist(x, z): distância até a sanca mais próxima; A: base da arquitrave; y0: piso. */
const luzDaSala = (dist: (x: number, z: number) => number, A: number, extra?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => V3 | null): Luz => (x, y, z, nx, ny, nz) => {
  const e = extra?.(x, y, z, nx, ny, nz); if (e) return e;
  if (y > A + 1.0) { const d = Math.max(0, dist(x, z)), k = Math.exp(-d / 0.75), g = ny < -0.5 ? 0.62 + 2.9 * k : ny > 0.5 ? 0.9 : 0.6 + 2.0 * k; return [g * 1.08, g * (0.97 + 0.02 * k), g * (0.85 - 0.02 * k)]; }
  let g = 0.6 + 0.46 * Math.exp(-(((y / A - 0.62) / 0.34) ** 2)); if (y > A) g *= 0.92; if (ny > 0.5) g *= 1.35; else if (ny < -0.5) g *= 0.38; else g *= 1 + 0.25 * ny;
  return [g, g * 0.97, g * 0.92];
};
const PISO_UV = (u: number, v: number): [number, number] => [u / 1.15, v / 1.61]; // u = z, v = x
function piso(m: Marcenaria, x0: number, x1: number, z0: number, z1: number, y: number, dist: (x: number, z: number) => number, extra?: (x: number, z: number) => number) {
  const antes = m.luz; m.luz = (x, _y, z) => { const d = Math.max(0, dist(x, z)), g = 1.55 * (0.58 + 0.42 * (1 - Math.exp(-d / 1.1))) * (extra?.(x, z) ?? 1); return [g * 1.03, g, g * 0.94]; };
  m.placa(pisoEm(y), z0, z1, x0, x1, 0, { mat: "piso", uvm: PISO_UV }); m.luz = antes;
}
/** Balaústre torneado, repetido por instâncias (um desenho só para todos). */
function balaustres(g: THREE.Group, mats: MateriaisNogueira, l: V3[], h = 0.8, luz = 1) {
  const m = new Marcenaria((_x, y, _z, nx, ny, nz) => { const k = (0.72 + 0.25 * ny + 0.22 * nx + 0.12 * nz + 0.25 * (y / h)) * luz; return [k, k * 0.97, k * 0.92]; });
  m.torno(0, 0, [[0.045, 0], [0.045, 0.06], [0.03, 0.08], [0.035, 0.11], [0.024, 0.14], [0.05, 0.25], [0.056, 0.32], [0.045, 0.42], [0.026, 0.56], [0.022, 0.62], [0.034, 0.65], [0.026, 0.68], [0.045, 0.72], [0.045, h]].map(([r, y]) => [r, y]), 8);
  const im = new THREE.InstancedMesh(m.geometria("madeira")!, mats.madeira, l.length), M = new THREE.Matrix4(); l.forEach((p, i) => im.setMatrixAt(i, M.makeTranslation(...p))); im.computeBoundingSphere(); g.add(im);
}
/** Guarda-corpo: régua de baixo, corrimão e balaústres pelos pontos dados (na altura do piso). */
function guardaCorpo(m: Marcenaria, pts: V3[], bal: V3[], passo = 0.23) {
  m.linha(pts, caixinha(0.16, 0.0, 0.1)); m.linha(pts, caixinha(0.13, 0.9, 0.94)); m.linha(pts, redonda(0.055, 8, 0.98), { tom: 1.15 }); let resto = passo / 2;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]); let s = resto; for (; s < l; s += passo) { const t = s / l; bal.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.1, a[2] + (b[2] - a[2]) * t]); } resto = s - l; }
}
function pilarete(m: Marcenaria, x: number, y: number, z: number, bola = false) {
  m.bloco(pisoEm(y), z - 0.09, z + 0.09, x - 0.09, x + 0.09, 0, 1.02); for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) m.laco(paredeReta(x + dz * 0.09, z - dx * 0.09, dx, dz), -0.06, 0.06, y + 0.15, y + 0.88, [[0, 0], [0.01, 0.01], [0.025, 0]]); m.bloco(pisoEm(y + 1.02), z - 0.12, z + 0.12, x - 0.12, x + 0.12, 0, 0.05);
  if (bola) m.torno(x, z, [[0.05, y + 1.07], [0.04, y + 1.1], [0.09, y + 1.17], [0.1, y + 1.22], [0.08, y + 1.28], [0.02, y + 1.33], [0.001, y + 1.36]], 12);
}

/* ---------- montagem ---------- */
export interface OpNogueira { primeira: boolean; ultima: boolean }
/** Constrói a sala inteira (menos o espelho do piso), aos pedacinhos: entre um e outro, `respiro` deixa a tela andar (false = parou). */
export async function construirNogueira(g: THREE.Group, f: SalaNogueira, mats: MateriaisNogueira, op: OpNogueira, respiro: () => Promise<boolean> = async () => true, fatia = 6) {
  if (f === "jardim") mats = { ...mats, madeira: mats.madeiraClara };
  const { L, C } = MEDIDAS_NOGUEIRA[f], nz = Math.round(C / B), A = 4.2, saida: Vao = op.ultima ? "fechada" : "porta", entrada: Vao = op.primeira ? "fechada" : "porta", ret = (x: number, z: number) => Math.min(x + L / 2, L / 2 - x, -z, z + C), bal: V3[] = [];
  const rep = (t: Vao, n: number): Vao[] => Array.from({ length: n }, () => t);
  let m = new Marcenaria(luzDaSala(ret, A)), fora: Promise<unknown> | undefined; fora?.catch(() => {});
  const caixa = (lat: Vao, dir: Vao[], fundo: Vao[]) => { // sala de planta retangular, 3 vãos de largura
    parede(m, paredeReta(-L / 2, 0, 0, -1), [...rep(lat, nz - 1), saida], NIVEL); parede(m, paredeReta(-L / 2, -C, 1, 0), fundo, NIVEL); parede(m, paredeReta(L / 2, -C, 0, 1), dir, NIVEL); parede(m, paredeReta(L / 2, 0, -1, 0), [lat === "nicho" ? "nicho" : "painel", entrada, lat === "nicho" ? "nicho" : "painel"], NIVEL); tetoDa(m, f, [-L / 2, L / 2, -C, 0]); };
  if (f === "nichosluz") { caixa("nicho", ["fechada", ...rep("nicho", nz - 1)], rep("nicho", 3)); piso(m, -L / 2, L / 2, -C, 0, 0, ret); }
  else if (f === "crepusculo") {
    caixa("painel", ["fechada", ...rep("painel", nz - 1)], rep("janela", 3)); piso(m, -L / 2, L / 2, -C, 0, 0, ret, (x, z) => 1 + 0.3 * Math.exp(-((z + C) / 2.5)) * (0.7 + 0.3 * Math.cos((x * Math.PI * 2) / B)));
    for (const [x, z] of BANCOS_CREP) { const P = pisoEm(0); for (const s of [-1, 1]) m.bloco(P, z - 0.22, z + 0.22, x + s * 0.95 - 0.045, x + s * 0.95 + 0.045, 0, 0.4); m.bloco(P, z - 0.24, z + 0.24, x - 1.02, x + 1.02, 0.4, 0.48, { tom: 0.95 }); m.placa(tetoEm(0.4), x - 1.02, x + 1.02, z - 0.24, z + 0.24, 0, { tom: 0.7 }); }
    const vista = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), mats.crepusculo); vista.scale.x = -1; vista.rotation.y = -0.69; vista.position.set(0, 1.6, -C / 2); vista.renderOrder = -10; g.add(vista); // o sol na janela do meio, o horizonte na altura dos olhos
  } else if (f === "plenario") {
    caixa("painel", ["fechada", ...rep("painel", nz - 1)], rep("painel", 3)); const { z: zs, passo, n, h } = PLAT, zt = zs - passo * (n - 1), dh = h / n;
    piso(m, -L / 2, L / 2, zs, 0, 0, ret, (_x, z) => 1 + 0.35 * Math.exp(-(z - zs) / 0.35)); piso(m, -L / 2, L / 2, -C, zt, h, ret); fundoDoPiso(g, -L / 2, L / 2, -C, zt, h);
    for (let k = 0; k < n; k++) { const z = zs - k * passo, M = paredeReta(-L / 2, z, 1, 0), y = k * dh; // espelho, bocel e a fita de luz escondida nele
      m.placa(M, 0, L, y, y + dh - 0.035, -0.03, { tom: (_u, v) => 0.8 + 1.9 * Math.exp(-(y + dh - 0.035 - v) / 0.05), nv: 4 }); m.faixa(M, 0, L, [[-0.03, y + dh - 0.036], [0.01, y + dh - 0.035], [0.02, y + dh - 0.02], [0.01, y + dh]], { tom: 1.1 }); m.faixa(M, 0, L, [[-0.029, y + dh - 0.045], [-0.02, y + dh - 0.038]], { mat: "luz", tom: 1.3 });
      if (k < n - 1) m.placa(pisoEm(y + dh), z - passo, z + 0.01, -L / 2, L / 2, 0, { tom: 1.7, nv: 6, deitado: true }); }
    m.faixa(paredeReta(-L / 2, -C, 1, 0), 0, L, [[0.09, h], [0.09, h + 0.14], [0.06, h + 0.17]]); for (const s of [-1, 1]) { const M = s < 0 ? paredeReta(-L / 2, zt, 0, -1) : paredeReta(L / 2, -C, 0, 1); m.faixa(M, 0, C + zt, [[0.1, h], [0.1, h + 0.14], [0.06, h + 0.17]]); // rodapé do platô
      m.qm([[s * (L / 2 - 0.1), 0, zs + 0.5], [s * (L / 2 - 0.1), 0.34, zs + 0.5], [s * (L / 2 - 0.1), h + 0.34, zt - 0.1], [s * (L / 2 - 0.1), 0, zt - 0.1]], [-s, 0, 0]); m.linha([[s * (L / 2 - 0.13), 0.34, zs + 0.5], [s * (L / 2 - 0.13), h + 0.34, zt - 0.1]], caixinha(0.16, 0, 0.05)); }
  } else if (f === "jardim") { caixa("painel", rep("arcojanela", nz).map((t, k) => (k === nz - 1 - Math.floor(-eixoDoJardim(C) / B) ? "arcoaberto" : t)), rep("painel", 3)); piso(m, -L / 2, L / 2, -C, 0, 0, ret, (x) => 1 + 0.25 * Math.exp(-(L / 2 - x) / 2)); fora = jardim(g, mats, L, C, nz); }
  else if (f === "colunata") {
    const X = NAVE, Lx = L / 2, laje = ESP, corr = Lx - X - laje, dist = (x: number, z: number) => { const a = Math.abs(x); return Math.min(-z, z + C, a < X + laje / 2 ? X - a : Math.min(a - X - laje, Lx - a)); }; m = new Marcenaria(luzDaSala(dist, A));
    const curta: Vao[] = ["painel"], P0 = paredeReta(-X, 0, 0, -1), P1 = paredeReta(X, -C, 0, 1), arcos = rep("arco", nz);
    parede(m, P0, arcos, NIVEL); parede(m, P1, arcos, NIVEL); // arcadas: lado da nave
    for (const M of [((u, v, w) => P0(C - u, v, -laje - w)) as Mapa, ((u, v, w) => P1(C - u, v, -laje - w)) as Mapa]) { for (let k = 0; k < nz; k++) { const c = (k + 0.5) * B, r = 0.95, sp = 2.95; // lado do corredor (o vão já tem o intradorso)
        m.placa(M, k * B, c - r, 0, A, 0, { tom: 0.9 }); m.placa(M, c + r, (k + 1) * B, 0, A, 0, { tom: 0.9 }); for (let q = 0; q < 14; q++) { const a = Math.PI - (q / 14) * Math.PI, b = Math.PI - ((q + 1) / 14) * Math.PI; m.q(M, [[c + r * Math.cos(a), sp + r * Math.sin(a), 0], [c + r * Math.cos(b), sp + r * Math.sin(b), 0], [c + r * Math.cos(b), A, 0], [c + r * Math.cos(a), A, 0]], { tom: 0.9 }); }
        for (const [x0, x1] of [[k * B, c - r], [c + r, (k + 1) * B]]) { m.bloco(M, x0, x1, sp - 0.16, sp, 0, 0.05); m.bloco(M, x0, x1, 0, 0.24, 0, 0.06); m.bloco(M, x0, x1, 0.98, 1.08, 0, 0.06); } } entablamento(m, M, 0, C, A); }
    parede(m, paredeReta(-Lx, 0, 0, -1), [...rep("painel", nz - 1), saida], NIVEL); parede(m, paredeReta(Lx, -C, 0, 1), ["fechada", ...rep("painel", nz - 1)], NIVEL);
    parede(m, paredeReta(-X, -C, 1, 0), rep("painel", 3), NIVEL); parede(m, paredeReta(X, 0, -1, 0), ["painel", entrada, "painel"], NIVEL);
    for (const M of [paredeReta(-Lx, -C, 1, 0), paredeReta(Lx - corr, -C, 1, 0), paredeReta(Lx, 0, -1, 0), paredeReta(-Lx + corr, 0, -1, 0)]) parede(m, M, curta, NIVEL, { b: corr });
    tetoDa(m, f, [-X, X, -C, 0], [-Lx, -Lx + corr, -C, 0], [Lx - corr, Lx, -C, 0]); piso(m, -Lx, Lx, -C, 0, 0, dist);
  } else if (f === "arquivo") {
    const dist = (x: number, z: number) => { const seg: [number, number, number, number][] = [[-7, 0, -7, -14], [-7, -14, 7, -14], [7, -14, 7, -5.6], [7, -5.6, 1.4, -5.6], [1.4, -5.6, 1.4, 0], [1.4, 0, -7, 0]]; let d = 9; for (const [a, b, c, e] of seg) { const dx = c - a, dz = e - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - a - t * dx, z - b - t * dz)); } const q = BLOCO; return Math.min(d, Math.hypot(Math.max(0, Math.abs(x - q.x) - q.m), Math.max(0, Math.abs(z - q.z) - q.m))); }; m = new Marcenaria(luzDaSala(dist, A));
    parede(m, paredeReta(-7, 0, 0, -1), [...rep("painel", 4), saida], NIVEL); parede(m, paredeReta(-7, -14, 1, 0), rep("painel", 5), NIVEL); parede(m, paredeReta(7, -14, 0, 1), rep("painel", 3), NIVEL); parede(m, paredeReta(7, -5.6, -1, 0), rep("painel", 2), NIVEL, { e1: 1 }); parede(m, paredeReta(1.4, -5.6, 0, 1), rep("painel", 2), NIVEL, { e0: 1 }); parede(m, paredeReta(1.4, 0, -1, 0), [entrada, "painel", "painel"], NIVEL);
    tetoDa(m, f, [-7, 1.4, -14, 0], [1.4, 7, -14, -5.6]); piso(m, -7, 1.4, -14, 0, 0, dist); piso(m, 1.4, 7, -14, -5.6, 0, dist);
    const { x, z, m: q } = BLOCO, faces: [number, number, number, number][] = [[x - q, z + q, 1, 0], [x + q, z + q, 0, -1], [x + q, z - q, -1, 0], [x - q, z - q, 0, 1]], pe = 0.07; // bloco central: quatro faces de exposição, base acesa
    for (const [a, b, dx, dz] of faces) { const M = paredeReta(a, b, dx, dz), S: Mapa = (u, v, w) => M(u, v + pe, w); parede(m, S, ["painel"], { ...NIVEL, A: A - 0.16 }, { b: 2 * q, e0: 1, e1: 1, sanca: false }); m.faixa(M, 0, 2 * q, [[-0.06, 0.0], [-0.06, pe]], { mat: "luz", tom: 1.25 });
      m.placa(((u: number, v: number, w: number) => M(u, 0.004 + w, v)) as Mapa, -0.1, 2 * q + 0.1, 0, 0.001, 0); }
    const topo = pisoEm(A - 0.16 + pe + 1.02); m.placa(topo, z - q - 0.5, z + q + 0.5, x - q - 0.5, x + q + 0.5, 0, { tom: 1.6 }); brilhoNoPiso(g, x, z, q);
  } else if (f === "cupula") cupula(g, m = new Marcenaria(luzDaSala((x, z) => 7 - Math.hypot(x, z + 7), A, luzDaCupula)), A, entrada, saida);
  else mezanino(m = new Marcenaria(luzDaSala(ret, 5.6, luzDoMezanino)), L, C, nz, saida, entrada, bal);
  let ini = performance.now(); const pausa = async () => { if (performance.now() - ini < fatia) return true; const segue = await respiro(); ini = performance.now(); return segue; };
  for (const t of m.fila) { t(); if (!(await pausa())) return; }
  pintar(m, f);
  for (const k of m.baldes.keys()) { const me = new THREE.Mesh(m.geometria(k)!, mats[k]); me.receiveShadow = k !== "luz"; if (k === "piso") me.renderOrder = 1; g.add(me); await pausa(); }
  if (bal.length) balaustres(g, mats, bal);
  corDaSanca(g, mats); try { await fora; } catch (e) { console.error("jardim", e); }
}
/** Forro escuro sob o piso onde não há reflexo (o piso é um pouco transparente). */
function fundoDoPiso(g: THREE.Group, x0: number, x1: number, z0: number, z1: number, y: number) { const me = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ color: 0x4a2f1d })); me.rotation.x = -Math.PI / 2; me.position.set((x0 + x1) / 2, y - 0.004, (z0 + z1) / 2); g.add(me); }
/** A sanca (material "luz") tem a sua própria cor: creme claro, um pouco mais forte embaixo. */
function corDaSanca(g: THREE.Group, mats: MateriaisNogueira) { g.traverse((o) => { const me = o as THREE.Mesh; if (me.material !== mats.luz) return; const c = me.geometry.getAttribute("color"), p = me.geometry.getAttribute("position"); me.geometry.computeBoundingBox(); const y0 = Math.max(me.geometry.boundingBox!.min.y, me.geometry.boundingBox!.max.y - 0.59); for (let i = 0; i < c.count; i++) { const y = p.getY(i) - y0, k = 0.42 + 0.85 * Math.exp(-Math.max(0, y) / 0.3); c.setXYZ(i, 1.1 * k, 0.64 * k, 0.27 * k); } }); }
function brilhoNoPiso(g: THREE.Group, x: number, z: number, q: number) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; c.filter = "blur(7px)"; c.strokeStyle = "rgba(255,196,120,0.75)"; c.lineWidth = 12; c.strokeRect(28, 28, 200, 200);
  const me = new THREE.Mesh(new THREE.PlaneGeometry(q * 2 * 1.28, q * 2 * 1.28), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); me.rotation.x = -Math.PI / 2; me.position.set(x, 0.008, z); me.renderOrder = 2; g.add(me);
}

/* ---------- Sala 04: rotunda com cúpula e óculo ---------- */
const CUP = { r: 6.72, y: 5.3, h: 4.6, oculo: 1.75 };
const luzDaCupula = (_x: number, y: number, _z: number, _nx: number, ny: number): V3 | null => { if (y < 5.25) return null; const t = (y - CUP.y) / CUP.h, g = 1.5 * (0.8 + 1.1 * Math.exp(-t / 0.1) + 0.9 * Math.max(0, t - 0.45)) * (ny > 0.3 ? 1.1 : ny < -0.9 ? 0.95 : 1); return [g * 1.06, g * 0.98, g * 0.86]; };
function cupula(g: THREE.Group, m: Marcenaria, A: number, entrada: Vao, saida: Vao) {
  const N = 12, R = 7, arco = (2 * Math.PI * R) / N, passo = 0.62; // 12 vãos; a entrada (z = 0) e a saída (x = -7) ficam no meio de um vão
  for (let k = 0; k < N; k++) { const M = paredeCurva(0, -7, R, Math.PI / 2 - Math.PI / N + (k * 2 * Math.PI) / N); m.fila.push(() => { vaoCurvo(m, M, arco, k === 0 ? entrada : k === 3 ? saida : k === 9 ? "fechada" : "painel"); pilastra(m, M, 0, NIVEL); entablamento(m, M, 0, arco, A, { passo, sanca: false }); m.faixa(M, 0, arco, [[0.2, 5.2], [0.21, 5.38], [0.29, 5.54]], { passo, mat: "luz" }); }); }
  m.luz = ((antes) => (x, y, z, a, b, c) => (y < 0.02 ? [0.95, 0.92, 0.87].map((k) => k * 1.55 * (0.72 + 0.36 * Math.exp(-((Math.hypot(x, z + 7) / 4.2) ** 2)))) as V3 : antes(x, y, z, a, b, c)))(m.luz);
  const disco = (r0: number, r1: number) => { const n = 48; for (let k = 0; k < n; k++) { const a = (k / n) * 6.28318, b = ((k + 1) / n) * 6.28318, P = (r: number, t: number): V3 => [r * Math.cos(t), 0, -7 + r * Math.sin(t)], p = [P(r0, a), P(r0, b), P(r1, b), P(r1, a)]; m.qm(p, [0, 1, 0], { mat: "piso", uv: p.map((q) => PISO_UV(q[2], q[0])) }); } }; for (const [a, b] of [[0.01, 1.4], [1.4, 2.8], [2.8, 4.2], [4.2, 5.6], [5.6, 7.02]]) disco(a, b);
  { const { r, h } = PEDESTAL, n = 48, y = h + 0.001; // pedestal do centro: base, almofada e tampo
    m.torno(0, -7, [[r, 0], [r, 0.09], [r - 0.03, 0.11], [r - 0.07, 0.13], [r - 0.07, h - 0.13], [r - 0.03, h - 0.1], [r, h - 0.07], [r + 0.02, h - 0.04], [r + 0.02, h - 0.01], [r, h]], n, { tom: 1.15 });
    for (let k = 0; k < n; k++) { const P = (q: number, j: number): V3 => { const a = (j / n) * 2 * Math.PI; return [q * Math.cos(a), y, -7 + q * Math.sin(a)]; }; for (const [a, b, tom] of [[0.02, r - 0.16, 1.25], [r - 0.16, r - 0.13, 0.7], [r - 0.13, r, 1.2]]) { const p = [P(a, k), P(a, k + 1), P(b, k + 1), P(b, k)]; m.qm(p, [0, 1, 0], { tom, uv: p.map((v) => [v[0] / 3.2, v[2] / 2.7]) }); } } }
  // cúpula: caixotões radiais; φ de 0 (base) até o óculo
  const { r, y, h, oculo } = CUP, fim = Math.acos(oculo / r), n = 28, an = 6, D: Mapa = (u, v, w) => { const a = u, c = Math.cos(v) * (r - w); return [c * Math.cos(a), y + Math.sin(v) * (h - w * 0.8), -7 + c * Math.sin(a)]; };
  let f0 = 0.05; const da = (2 * Math.PI) / n; 
  for (let j = 0; j < an; j++) { const f1 = j === an - 1 ? fim - 0.05 : f0 + (fim - 0.1) * [0.205, 0.193, 0.177, 0.158, 0.141, 0.126][j]; const esc = 1 / (r * Math.cos((f0 + f1) / 2)), e2 = 1 / ((r + h) / 2);
    const de = f0; m.fila.push(() => { const f0 = de; for (let k = 0; k < n; k++) { const a0 = k * da, a1 = a0 + da, perf: Pt[] = [[0, 0], [0.075, 0], [0.08, -0.05], [0.125, -0.055], [0.13, -0.11], [0.18, -0.115], [0.2, -0.17], [0.25, -0.17], [0.26, -0.155]], lim = Math.min(1, ((f1 - f0) / e2 / 2 - 0.12) / 0.26, (da / esc / 2 - 0.12) / 0.26), U = (i: number) => i * esc * lim, V = (i: number) => i * e2 * lim;
      const canto = (q: number, i: number): [number, number] => [[a0 + U(i), f0 + V(i)], [a1 - U(i), f0 + V(i)], [a1 - U(i), f1 - V(i)], [a0 + U(i), f1 - V(i)]][q % 4] as [number, number];
      for (let q = 0; q < 4; q++) for (let s = 0; s < perf.length - 1; s++) { const [i0, w0] = perf[s], [i1, w1] = perf[s + 1], A0 = canto(q, i0), A1 = canto(q + 1, i0), B1 = canto(q + 1, i1), B0 = canto(q, i1), uv = (p: [number, number]): [number, number] => [(p[0] / esc) / 3.2, p[1] / e2 / 2.7]; m.q(D, [[...A0, w0], [...A1, w0], [...B1, w1], [...B0, w1]], { uv: [uv(A0), uv(A1), uv(B1), uv(B0)], tom: s % 2 === 0 ? 1.1 : [0.95, 0.7, 0.42, 0.7][q] }); }
      const c = [0, 1, 2, 3].map((q) => canto(q, 0.26)); m.q(D, c.map((p) => [...p, -0.155] as V3), { tom: 1, uv: c.map((p) => [(p[0] / esc) / 3.2 + k * 0.13, p[1] / e2 / 2.7 + j * 0.31]) }); } });
    f0 = f1; }
  m.faixa(D, 0, 2 * Math.PI, [[0, f0], [0.05, f0 + 0.005], [0.07, fim - 0.02], [0.02, fim]], { passo: da });
  const yo = y + Math.sin(fim) * h, tub = new THREE.Mesh(new THREE.CylinderGeometry(oculo, oculo, 0.7, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0xf1e9dc, side: THREE.BackSide })); tub.position.set(0, yo + 0.32, -7); g.add(tub);
  for (const [q, c] of [[0.02, 0x9b8a74], [0.25, 0xcdbfa9]]) { const an = new THREE.Mesh(new THREE.TorusGeometry(oculo - 0.02, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: c })); an.rotation.x = Math.PI / 2; an.position.set(0, yo + q, -7); g.add(an); }
  const ceu = new THREE.Mesh(new THREE.CircleGeometry(oculo, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3.1, 3.2) })); ceu.rotation.x = Math.PI / 2; ceu.position.set(0, yo + 0.66, -7); g.add(ceu);
}
/** Painel ou porta em parede curva: as mesmas peças, com cortes miúdos para acompanhar o círculo. */
function vaoCurvo(m: Marcenaria, M: Mapa, l: number, tipo: Vao) {
  if (tipo !== "painel") { vao(m, M, 0, l, tipo, NIVEL); return; }
  const n = 8, y = 1.08; m.placa(M, 0, l, 0, 4.2, 0, { tom: 0.94, n }); m.faixa(M, 0, l, [[0.07, 0], [0.07, 0.22], [0.05, 0.24], [0.03, 0.28], [0, 0.3]], { passo: 0.5 }); m.faixa(M, 0, l, [[0, y - 0.14], [0.03, y - 0.12], [0.05, y - 0.06], [0.09, y - 0.04], [0.09, y], [0, y + 0.02]], { passo: 0.5 });
  m.laco(M, 0.36, 0.66, 0.38, 0.87, QUADRINHO); m.laco(M, 0.78, l - 0.78, 0.38, 0.87, QUADRINHO, { passo: 0.5 }); m.laco(M, l - 0.66, l - 0.36, 0.38, 0.87, QUADRINHO);
  m.laco(M, 0.42, l - 0.42, 1.24, 3.98, MOLDURA, { passo: 0.5 }); m.placa(M, 0.55, l - 0.55, 1.37, 3.85, 0.012, { tom: 1.05, n: 7, nv: 5 });
}

/* ---------- Sala 02: mezanino e escada curva ---------- */
const luzDoMezanino = (x: number, y: number, z: number, _nx: number, ny: number, _nz: number): V3 | null => {
  const { L, C } = MEDIDAS_NOGUEIRA.mezanino, bx = L / 2 - MEZ.prof, sob = y < MEZ.y && (x > bx || z < -C + MEZ.prof || z > -MEZ.prof || (x < -bx && z > MEZ.abre)); if (!sob) return null;
  const f = Math.max(x - bx, -C + MEZ.prof - z, z + MEZ.prof, x < -bx && z > MEZ.abre ? -bx - x : 0), g = (0.72 - 0.13 * Math.min(1.9, Math.max(0, f))) * (ny > 0.5 ? 1.25 : ny < -0.5 ? 0.62 : 1); return [g, g * 0.95, g * 0.88]; };
function mezanino(m: Marcenaria, L: number, C: number, nz: number, saida: Vao, entrada: Vao, bal: V3[]) {
  const Y = MEZ.y, p = MEZ.prof, x1 = L / 2, bx = x1 - p, baixo: Nivel = { y0: 0, A: Y - 0.12, dado: true }, alto: Nivel = { y0: Y, A: 5.6 }, liso: Vao[] = Array.from({ length: nz }, () => "painel"), quatro: Vao[] = ["painel", "painel", "painel", "painel"];
  const lados: [Mapa, Vao[]][] = [[paredeReta(-x1, 0, 0, -1), [...liso.slice(1), saida]], [paredeReta(-x1, -C, 1, 0), quatro], [paredeReta(x1, -C, 0, 1), liso], [paredeReta(x1, 0, -1, 0), quatro]];
  lados.forEach(([M, v], i) => { if (i < 3) parede(m, M, v, baixo, { semEnt: true }); else { const b = [3.35, 4.5, 3.35]; let u = 0; b.forEach((l, k) => { vao(m, M, u, u + l, k === 1 ? entrada : "painel", baixo); pilastra(m, M, k ? u : 0.36, baixo); u += l; }); pilastra(m, M, u - 0.36, baixo); }
    parede(m, M, i < 3 ? liso.slice(0, v.length) : quatro, alto); }); // entrada no meio da parede da frente (4 vãos: o meio cairia numa pilastra)
  m.placa(paredeReta(-x1, 0, 0, -1), 0, C, Y - 0.13, Y + 0.02); m.faixa(paredeReta(-x1, 0, 0, -1), -MEZ.abre, C - p, [[0, Y - 0.2], [0.06, Y - 0.16], [0.16, Y - 0.04], [0.16, Y + 0.02], [0, Y + 0.04]]); // cinta entre os andares, onde não há balcão
  teto(m, 7.2, -x1, 4, nz);
  const dist = (x: number, z: number) => Math.min(x + x1, x1 - x, -z, z + C); piso(m, -x1, x1, -C, 0, 0, dist, (x, z) => (luzDoMezanino(x, 0, z, 0, 0, 0) ? 0.62 : 1.02));
  // balcão: assoalho, forro e a testeira com dentículos
  const chapas: [number, number, number, number][] = [[bx, x1, -C, 0], [-x1, bx, -C, -C + p], [-x1, bx, -p, 0], [-x1, -bx, MEZ.abre, -p]];
  for (const [a, b, c, d] of chapas) { m.placa(pisoEm(Y), c, d, a, b, 0, { deitado: true, tom: 1.05 }); m.placa(tetoEm(Y - 0.12), a, b, c, d); }
  const borda: [Mapa, number, { e0?: number; e1?: number }][] = [ // w > 0 olha para o vazio central
    [paredeReta(bx, -C + p, 0, 1), C - 2 * p, {}], [paredeReta(-x1, -C + p, 1, 0), 2 * bx + p, {}], [paredeReta(bx, -p, -1, 0), 2 * bx, {}], [paredeReta(-bx, -p, 0, -1), -p - MEZ.abre, { e1: 1 }], [paredeReta(-bx, MEZ.abre, -1, 0), p, { e0: 1 }]];
  borda.forEach(([M, l, q]) => {
    m.faixa(M, 0, l, [[-0.3, Y - 0.3], [0, Y - 0.3], [0, Y - 0.2], [0.03, Y - 0.19], [0.03, Y - 0.08], [0.07, Y - 0.05], [0.07, Y + 0.01], [-0.1, Y + 0.012]], { ...q, tom: 1.05 }); const n = Math.round(l / 0.1); for (let k = 0; k < n; k++) { const u = ((k + 0.5) * l) / n; m.bloco(M, u - 0.028, u + 0.028, Y - 0.17, Y - 0.1, 0.03, 0.06, { tom: 1.1 }); }
    m.faixa(((u, v, w) => M(l - u, v, -0.3 - w)) as Mapa, 0, l, [[0, Y - 0.3], [0, Y - 0.12]], { tom: 0.7 }); });
  for (const [x, z] of colunasDoMezanino()) coluna(m, x, z, 0, Y - 0.3);
  // guarda-corpo (aberto na chegada da escada)
  const e = 0.13, xc = ESC_P[2][0], a = xc - MEZ.larg / 2 - 0.04, b = xc + MEZ.larg / 2 + 0.04, zf = -C + p - e, trechos: V3[][] = [[[-x1 + 0.05, Y, zf], [a, Y, zf]], [[b, Y, zf], [bx + e, Y, zf], [bx + e, Y, -p + e], [-bx - e, Y, -p + e], [-bx - e, Y, MEZ.abre + e], [-x1 + 0.05, Y, MEZ.abre + e]]];
  for (const t of trechos) guardaCorpo(m, t, bal); for (const [x, z] of [[bx + e, zf], [bx + e, -p + e], [-bx - e, -p + e], [-bx - e, MEZ.abre + e], [bx + e, -5.4], [bx + e, -8.4], [bx + e, -11.4], [1.4, zf], [0, -p + e]]) pilarete(m, x, Y, z); pilarete(m, a, Y, zf, true); pilarete(m, b, Y, zf, true);
  // escada curva
  const { n, larg } = MEZ, dh = Y / n, P = (t: number, s: number): Pt => { const c = escada(t), l = lateral(t); return [c[0] + l[0] * s, c[1] + l[1] * s]; }, W = larg / 2;
  for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, y0 = k * dh, y1 = y0 + dh, w = W + (k ? 0 : 0.14), a0 = P(t0, -w), b0 = P(t0, w), a1 = P(t1, -w), b1 = P(t1, w), c0 = escada(Math.max(0, t0 - 0.02)), c1 = escada(t0 + 0.02), fr: V3 = [c0[0] - c1[0], 0, c0[1] - c1[1]];
    m.qm([[a0[0], y1, a0[1]], [b0[0], y1, b0[1]], [b1[0], y1, b1[1]], [a1[0], y1, a1[1]]], [0, 1, 0], { tom: 0.92 }); m.qm([[a0[0], y0, a0[1]], [b0[0], y0, b0[1]], [b0[0], y1, b0[1]], [a0[0], y1, a0[1]]], fr, { tom: 0.85 });
    const lf = Math.hypot(fr[0], fr[2]), fx = (fr[0] / lf) * 0.03, fz = (fr[2] / lf) * 0.03; m.linha([[a0[0] + fx, y1, a0[1] + fz], [b0[0] + fx, y1, b0[1] + fz]], caixinha(0.05, -0.04, 0.004), { tom: 1.15 }); // bocel
    if (!k) for (const s of [-1, 1]) { const q0 = P(t0, s * w), q1 = P(t1, s * w), l = lateral(t0); m.qm([[q0[0], 0, q0[1]], [q1[0], 0, q1[1]], [q1[0], y1, q1[1]], [q0[0], y1, q0[1]]], [l[0] * s, 0, l[1] * s]); } }
  const T = 28; for (const s of [-1, 1]) { const pts: V3[] = []; for (let k = 0; k <= T; k++) { const t = k / T, q = P(t, s * (W + 0.02)); pts.push([q[0], t * Y + 0.12 * (1 - t), q[1]]); } // longarinas e corrimãos
    m.linha(pts, caixinha(0.09, -0.34, 0.12)); m.linha(pts, caixinha(0.13, 0.1, 0.15), { tom: 1.1 }); guardaCorpo(m, pts.slice(1).map(([x, y, z]) => [x, y + 0.05, z]), bal, 0.2); pilarete(m, ...((q) => [q[0], dh, q[1]] as V3)(P(0.02, s * (W + 0.02))), true); }
  for (let k = 0; k < T; k++) { const t0 = k / T, t1 = (k + 1) / T, a0 = P(t0, -W), b0 = P(t0, W), a1 = P(t1, -W), b1 = P(t1, W), y0 = t0 * Y - 0.2, y1 = t1 * Y - 0.2; m.qm([[a0[0], y0, a0[1]], [b0[0], y0, b0[1]], [b1[0], y1, b1[1]], [a1[0], y1, a1[1]]], [0, -1, 0], { tom: 1.2 }); }
}

/* ---------- Sala 06: o jardim clássico lá fora e o sol no piso ---------- */
/** A casa vista do jardim: parede de pedra com os arcos das janelas, pilastras, cornija e platibanda; depois da sala, arcos cegos até a sebe do fundo. */
function fachada(m: Marcenaria, x: number, C: number, nz: number) {
  const antes = m.luz; m.luz = (...a) => { const [q, v, b] = antes(...a); return [q * 1.62, v * 1.55, b * 1.42]; }; // de costas para o sol, mas a pedra clara devolve a luz do terraço
  const F = paredeReta(x, 0, 0, -1), r = 0.925, sp = 2.92, H = 5.9, K = 18, o = { mat: "pedra" as const, tom: 1.12 }, n = Math.ceil((C + 13) / B), fim = n * B;
  for (let k = 0; k < n; k++) { const a = k * B, c = a + B / 2, b = a + B; m.placa(F, a, c - r, -0.06, sp, 0, o); m.placa(F, c + r, b, -0.06, sp, 0, o); m.placa(F, a, c - r, sp, H, 0, o); m.placa(F, c + r, b, sp, H, 0, o);
    const P = (q: number, R = r): [number, number] => { const t = Math.PI - (q / K) * Math.PI; return [c + R * Math.cos(t), sp + R * Math.sin(t)]; };
    for (let q = 0; q < K; q++) { const p0 = P(q), p1 = P(q + 1); m.q(F, [[...p0, 0], [...p1, 0], [p1[0], H, 0], [p0[0], H, 0]], o); for (const [i0, w0, i1, w1, t] of [[0, 0, 0, 0.05, 0.9], [0, 0.05, 0.17, 0.05, 1.25], [0.17, 0.05, 0.17, 0, 0.8]]) m.q(F, [[...P(q, r + i0), w0], [...P(q + 1, r + i0), w0], [...P(q + 1, r + i1), w1], [...P(q, r + i1), w1]], { mat: "pedra", tom: t }); }
    for (const s of [-1, 1]) { const e = c + s * (r + 0.085); m.bloco(F, e - 0.085, e + 0.085, -0.06, sp, 0, 0.05, { ...o, tom: 1.25 }); m.bloco(F, e - 0.12, e + 0.12, sp - 0.14, sp, 0, 0.09, { ...o, tom: 1.3 }); }
    m.bloco(F, c - 0.1, c + 0.1, sp + r - 0.03, sp + r + 0.36, 0, 0.12, { ...o, tom: 1.35 });
    if (k >= nz) { const f = -0.18; m.placa(F, c - r, c + r, -0.06, sp + r, f, { ...o, tom: 0.95 }); for (let q = 0; q < K; q++) { const p0 = P(q), p1 = P(q + 1); m.q(F, [[...p1, f], [...p1, 0], [...p0, 0], [...p0, f]], { ...o, tom: 0.8 }); } /* o forro curvo do arco cego: sem ele se via o céu por cima */ for (const s of [-1, 1]) m.q(F, s < 0 ? [[c - r, -0.06, f], [c - r, -0.06, 0], [c - r, sp, 0], [c - r, sp, f]].reverse() as V3[] : [[c + r, -0.06, f], [c + r, -0.06, 0], [c + r, sp, 0], [c + r, sp, f]], { ...o, tom: 0.8 }); } }
  for (let k = 0; k <= n; k++) { const e = Math.min(fim - 0.2, Math.max(0.2, k * B)); m.bloco(F, e - 0.2, e + 0.2, -0.06, H - 0.55, 0, 0.09, { ...o, tom: 1.2 }); m.bloco(F, e - 0.25, e + 0.25, -0.06, 0.3, 0, 0.14, { ...o, tom: 1.15 }); if (k > 0 && k < n) { m.bloco(F, e - 0.26, e + 0.26, -0.06, FLOREIRA, 0.1, 0.5, { ...o, tom: 1.1 }); m.bloco(F, e - 0.22, e + 0.22, FLOREIRA, FLOREIRA + 0.008, 0.14, 0.46, { ...o, tom: 0.22 }); /* a floreira e a terra dela */ } m.faixa(F, e - 0.24, e + 0.24, [[0.09, H - 0.8], [0.14, H - 0.76], [0.14, H - 0.7], [0.18, H - 0.6], [0.18, H - 0.55], [0, H - 0.55]], { ...o, tom: 1.3 }); }
  m.faixa(F, 0, fim, [[0, H - 0.55], [0.1, H - 0.53], [0.1, H - 0.3], [0.16, H - 0.26], [0.16, H - 0.2], [0.34, H - 0.1], [0.38, H - 0.06], [0.38, H], [0.02, H + 0.03], [0.02, H + 0.55], [0.08, H + 0.58], [0.08, H + 0.66], [-0.3, H + 0.68]], { ...o, tom: 1.25 });
  for (let k = 0; k < Math.round(fim / 0.3); k++) m.bloco(F, k * 0.3 + 0.08, k * 0.3 + 0.22, H - 0.3, H - 0.2, 0.1, 0.2, { ...o, tom: 1.2, n: 1, nv: 1 });
  m.luz = antes;
}
function jardim(g: THREE.Group, mats: MateriaisNogueira, L: number, C: number, nz: number) {
  const x0 = L / 2 + 0.35, sol: V3 = [-0.55, 0.72, 0.42], m = new Marcenaria((x, y, z, nx, ny, nz1) => { const k = 0.75 + 1.5 * Math.max(0, nx * sol[0] + ny * sol[1] + nz1 * sol[2]) + 0.05 * Math.sin(x * 7 + z * 9 + y * 5); return [k * 1.02, k, k * 0.93]; });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(5, 60), mats.terraco); chao.rotation.x = -Math.PI / 2; chao.position.set(x0 + 2.2, -0.06, -28); g.add(chao);
  const P = pisoEm(-0.05), meio = eixoDoJardim(C);
  const Y = -0.05, xb = x0 + 4.2; /* a saída do terraço: os pedestais dos leões ficam no vão, e o primeiro pilar vem depois deles (antes o pilar atravessava o leão) */ const panos = panosDoFundo(-C - 13 - meio); for (const [de, n] of [[meio + SAIDA_DO_TERRACO + 3.08 * 3, 3], [meio - SAIDA_DO_TERRACO, panos]]) for (let k = 0; k < n; k++) for (const [l, a, b, tom] of [[0.3, 0, 0.12, 1.18], [0.32, 0.78, 0.92, 1.25]]) m.linha([[xb, Y, de - k * 3.08], [xb, Y, de - (k + 1) * 3.08]], caixinha(l, a, b), { mat: "pedra", tom }); /* em pedras de 3 m: numa peça só, comprida demais, ela aparecia através da parede */ // balaustrada de pedra
  const bl: V3[] = []; for (const s of [1, -1]) for (let k = 0; k <= (s > 0 ? 33 : 11 * panos); k++) { const z = meio + s * (SAIDA_DO_TERRACO + k * 0.28); if (k % 11 === 0) m.bloco(P, z - 0.17, z + 0.17, xb - 0.18, xb + 0.18, 0, 1.02, { mat: "pedra", tom: 1.18 }); else bl.push([xb, Y + 0.12, z]); }
  fachada(m, x0 - 0.01, C, nz);
  for (const k of m.baldes.keys()) g.add(new THREE.Mesh(m.geometria(k)!, k === "pedra" ? mats.pedraClara : mats[k])); const bs = new THREE.Group(); balaustres(bs, { ...mats, madeira: mats.pedraClara } as MateriaisNogueira, bl, 0.68, 1.5); g.add(bs);
  const pronto = Promise.all([jardimClassico(g, x0, C, mats.pedraClara), herasNaFachada(g, x0 - 0.01, B, nz, meio, (Math.ceil((C + 13) / B)) * B)]);
  // sol pelas janelas: a mancha de cada vidraça, inclinada, somada ao piso
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512; const c = cv.getContext("2d")!; c.filter = "blur(3px)"; c.fillStyle = "rgba(255,206,136,0.3)"; c.beginPath(); c.moveTo(24, 500); c.lineTo(24, 160); c.arc(128, 160, 104, Math.PI, 0); c.lineTo(232, 500); c.closePath(); c.fill(); c.globalCompositeOperation = "destination-out"; c.fillStyle = "rgba(0,0,0,0.85)"; c.fillRect(120, 20, 16, 490); for (const x of [72, 180]) c.fillRect(x, 160, 5, 350); for (let y = 160; y < 500; y += 68) c.fillRect(20, y, 220, y === 160 ? 14 : 5);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; const pos: number[] = [], uv: number[] = [], w = 0.93, alc = 3.4, desl = -1.9;
  for (let k = 0; k < nz; k++) { const z = -(k + 0.5) * B, a = L / 2 - 0.15, q = [[a, z - w], [a, z + w], [a - alc, z + w + desl], [a - alc, z - w + desl]], t = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const i of [0, 3, 2, 0, 2, 1]) { pos.push(q[i][0], 0.006, Math.min(-0.05, Math.max(-C + 0.05, q[i][1]))); uv.push(t[i][0], t[i][1]); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); const luz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); luz.renderOrder = 3; g.add(luz); return pronto;
}

/** Corredor de nogueira entre as salas: entra em z = 0, segue até -len; a saída fica na lateral direita, no fim. */
export function corredorNogueira(g: THREE.Group, len: number, W: number, mats: MateriaisNogueira) {
  const A = 3.3, m = new Marcenaria((_x, y, _z, _nx, ny) => { const k = (0.86 + 0.26 * Math.exp(-(((y - 2) / 1.2) ** 2))) * (ny > 0.5 ? 1.2 : ny < -0.5 ? 0.9 : 1); return [k, k * 0.95, k * 0.87]; }), h = W / 2, n: Nivel = { y0: 0, A, dado: true };
  const lado = (M: Mapa, l: number, meio?: [number, number]) => { const k = Math.max(1, Math.round(l / 2.4)), b = l / k; if (meio) { m.placa(M, 0, meio[0], 0, A); m.placa(M, meio[1], l, 0, A); m.placa(M, meio[0], meio[1], PORTA.H, A); } else for (let i = 0; i < k; i++) vao(m, M, i * b, (i + 1) * b, "painel", n);
    m.faixa(M, 0, l, [[0, A], [0.05, A], [0.05, A + 0.12], [0.12, A + 0.16], [0.16, A + 0.24], [0.02, A + 0.24]]); m.faixa(M, 0, l, [[0.1, A + 0.25], [0, A + 0.42]], { mat: "luz" }); };
  const v = PORTA.L / 2; lado(paredeReta(-h, 0, 0, -1), len); lado(paredeReta(-h, -len, 1, 0), W); lado(paredeReta(h, -len, 0, 1), W, [h - v, h + v]); if (len > W + 0.3) lado(paredeReta(h, -len + W, 0, 1), len - W); lado(paredeReta(h, 0, -1, 0), W, [h - v, h + v]);
  m.placa(tetoEm(A + 0.42), -h, h, -len, 0, 0, { tom: 1.1 }); m.placa(pisoEm(0.003), -len, 0, -h, h, 0, { mat: "piso", uvm: PISO_UV });
  fundoDoPiso(g, -h, h, -len, 0, 0); for (const k of m.baldes.keys()) { const me = new THREE.Mesh(m.geometria(k)!, mats[k]); if (k === "piso") me.renderOrder = 1; g.add(me); } corDaSanca(g, mats);
}
