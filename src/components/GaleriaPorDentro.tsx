// Prumo — a galeria por dentro, ao lado da apostila: sem maquete, sem plataforma.
// Visual da imagem de referência (sala cinza clara, spots no teto, piso claro com reflexo); anda-se nela em 1ª pessoa.
// Regras (public/galerias/REGRAS.md): obras voltadas para a linha do meio; nas quinas, para o centro da sala;
// peças planas rentes à parede; peças pequenas em vitrine; nada voando.
import { baseDaChave, chaveDoItem, corDaObra, itemDaChave, limparTextoNumero, tomDoNumero } from "../obrasApostila";
import { perguntar } from "../perguntar";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { bolinhas, carregar, ObraTelaCheia, pecasDaObra, type NumeroNaObra } from "./ObraEm3D";
import { QuadroDoNumero } from "./QuadroDoNumero";
import { arrumarQuadros } from "../lugarDosQuadros";
import { direcao, distancias, maquina, marcaDe, nomeDaSala, olharPara, oQueMandar, VERSAO_DAS_FOTOS, type Dir, type PontoDaSala, type SalaFotografada, type SalaNoCelular } from "../fotosDaSala";
import { Destaque } from "./Destaque";
import { contornosDe, pintarDestaque } from "../contorno";
import { Braces, Cloud, MessageCircle, MoveUpRight, Network, ChevronDown, PawPrint, Trash2, Volume2, VolumeX } from "lucide-react";
import { Sons, somLigado, type Cena } from "../sons";
import { adesivosDoMapa, comAlvo, comSeta, type Alvo, ESCALA_INICIAL, fontesDoMapa, ideiaEm, naAlca, noTexto, medirNaTela, setaEm, novoId, novaChave, novaPlaca, ehPlaca, novaIdeia, vazio, type Caixa, type MapaMental, type MapasPorSala } from "../mapaMental";
import { acharParede, descartarSeta, figurasDoMapa, setaEntreMapas, setaPeloAr, frenteDe, PapelDoMapa, type Lugar } from "../mapaNaParede";
import { CORES_DA_SETA, EditorDoMapa, type MaoDoMapa, type ParedeDoMapa } from "./EditorDoMapa";
import { colarNaPeca, lugarDoAdesivo, type Adesivo, type AdesivosPorObra } from "../adesivos";
import { AdesivosNaObra, type CenaAdesivos } from "./AdesivosNaObra";
import { cartelaDoTitulo, descartarCartela } from "./TituloDaObra";
import { lugarDoPoste, nomeDaObra, posteDaObra } from "../posteDaObra";
import { telaClara, vestirQuadro } from "../molduras";
import { ouro } from "../ouro";
import { guardaDaEscada, naCurvaDoVidro, vidroCurvo } from "../guardaDaEscada";
import { VENTO, EM_VOLTA_DO_TRONCO } from "../mudas";
import { canteiroDaArvore } from "../jardimCivil";
import { alturaDaEscada, construirForma, dentroDaPlanta, DOMO, domoDeCeu, ehForma, ESCADA, FORMAS, MEDIDAS_FORMA, esculturaNoLugar, luzNoTeto, pisoComEscadas, planta, quadroNaParede, type FormaSala } from "../salasForma";
import { fazerEsfera, lerEsferas, lugarDaEsfera } from "../esferas";
import { MenuDeCategorias } from "./MenuDeCategorias";
import { curvaPeloAr, ehBalao, mesmaPonta, type Ponta, type PontaNoMundo, type SetaLivre, type SetasPorSala } from "../setasLivres";
import { DA_SALA, type Categoria, chaveDaEsfera, esferasDaSala, type EsferaSolta, type EsferasPorSala } from "../esferasSoltas";
import { PainelDaEsfera } from "./PainelDaEsfera";
import { PETS_NA_SALA, porBando, porBichos, porUrna, type Pouso, type Recanto, type Vivos } from "../bichos";
import { alturaNaMalha, ehPesada, relevo } from "../chaoRapido";
import { aberturasDe, vaosDe } from "../aberturas";
import { bandoDaJanela, povoarCanion, VIDRO_DO_CANION, cantosLivres, luzDosBichos, povoarJardim, pousosNoChao, quemMora, visitas, vasoDaSala, type Materia } from "../habitantes";
import { aguaLivre, LAGOS, lagosDe, PASSO, porPatos, type Lago as Lago_ } from "../patos";
import { ALCANCE_GATO, ALCANCE_LEBRE, apoioFirme, bichoDe, DODO, escolherPet, type Pet, PETS, petEscolhido, type Terreno, porCompanheiro, SENTADINHO, type Amiguinho, type Beira, type Companheiro, type Poleiro } from "../companheiro";
import { eixoDoJardim } from "../jardimClassico";
import { carregarPeixes, lagoDe, moradores, porPeixes, type Lago } from "../peixes";
import { aguasDaSala, blocosDaAgua, materialDoMar, montarAgua } from "../agua";
import { colunasDaSala, FIGURAS, porFigura, porColunas, porFontes, porLeoes, RAIO_COLUNA, type LugarDoLeao, materiaisCivicos, pedra as pedraEmMetros, PLACA } from "../pedraCivica";
import { construirNogueira, corredorNogueira, ehNogueira, lugarNogueira, materiaisNogueira, MEDIDAS_NOGUEIRA, pisoNogueira, PORTA as PORTA_NOGUEIRA, saidaNogueira, SALAS_ADMINISTRATIVO, type MateriaisNogueira, type SalaNogueira } from "../salasNogueira";
import { assentosDe, bancoNoRaio, bancosDasObras, ladoDeSentar, type Assento, type ModeloDeBanco, type ObraDeFrente } from "../bancos";
import { arquibancadaReal } from "../salaVozes";
import { CIVIS, ehCivil, salaCivil, SALAS_CIVIL } from "../salasCivil";
import { construirPassagem, PASSAGEM, pisoPassagem } from "../salaCivilComum";
import { ANDAR, construirFora, pisoDeFora, PORTA_DE_CIMA, SOL, sobeAte } from "../escadaNaRocha";
import { AFRESCO, baseDaEstela, CHAVE_DA_ESTELA, CHAVE_DO_AFRESCO, CHAVE_DO_POSTER, ESTELA, POSTER, RELEVO, RELEVOS, arcoDaVolta } from "../salaFenda";
import { construirTributario, ehTributario, lugarTributario, materiaisTributario, MEDIDAS_TRIBUTARIO, pisoTributario, PORTA_TRIB, saidaTributario, salaTributario, SALAS_TRIBUTARIO, type SalaMineral } from "../salasTributario";
import { BEIRA_DA_AGUA } from "../salaNascente";

/** Os comandos vão para o lado onde o MOUSE está (galeria ou apostila), menos quando se está escrevendo num campo. */
export const escrevendo = () => { const a = document.activeElement as HTMLElement | null; return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
// ao mudar de sala o leitor é refeito (apostila nova): lembra que o mouse estava na galeria, para as setas não caírem na apostila
let mouseNaGaleria = false, saiuEm = 0, retomar = () => {};
/** A apostila ao lado trocou: a galeria (a mesma, viva) continua com o teclado. */
export const galeriaContinua = () => retomar();
export const mouseNaApostila = () => { mouseNaGaleria = false; };

export interface ObraNoCorredor { chave: string; galeria: string; obra: string; pagina: number; y: number; texto: string; cor: string; numeros: NumeroNaObra[] }

const SANCA = 0.45, SANCA_ALT = 0.35; // rasgo da sanca: largura e altura (m)
const LARG_SANCA = 8, ALT = 4.2, OLHO = 1.6, VAO_SANCA = 4.5; // largura e pé-direito (m), altura dos olhos, espaço por obra em cada parede
// FRENTE de cada obra: quanto girar a peça do .glb para ela olhar para +Z (medido peça a peça, vendo as 8 posições). Vale para as duas paredes:
// quem passa no meio da sala, para e se vira, vê a obra de frente (regra do usuário). Obra nova sem placa no .glb: medir e pôr aqui.
export const FRENTE: Record<string, number> = { "100": 1.5 * Math.PI, "200": 1.5 * Math.PI, "300": 1.75 * Math.PI, "400": Math.PI, "600": Math.PI / 2, "700": Math.PI / 2, "820": 0.375 * Math.PI, "900": Math.PI }; // só constitucional-1
const frenteDaObra = (galeria: string, obra: string) => (galeria === "galerias/constitucional-1" ? FRENTE[obra] : undefined);
const isDentro = (a: THREE.Object3D, b: THREE.Object3D) => { for (let p = b.parent; p; p = p.parent) if (p === a) return true; return false; };
const NO_MARMORE = ["galerias/constitucional-1#400"]; // Marbury: faixa de mármore branco na parede, do chão ao teto, atrás dele (pedido do usuário)
// estilos de sala (uma galeria diferente para cada matéria): sanca (Constitucional) e claraboia (formato mais largo e curto)
export type EstiloSala = FormaSala | SalaNogueira | SalaMineral | "onda" | "sanca" | "claraboia" | "lisa" | "pilares" | "divisoria" | "janelas" | "vidro" | "zenital" | "ripado" | "oculo" | "caixotoes" | "plintos" | "nichos" | "translucidas" | "arcadas" | "cubo" | "espelho" | "fenda" | "shed" | "oceano" | "noturna";
export const ESTILOS: EstiloSala[] = ["sanca", "claraboia", "lisa", "pilares", "divisoria", "janelas", "vidro", "zenital", "ripado", "oculo", "caixotoes", "plintos", "nichos", "translucidas", "arcadas", "cubo", "espelho", "fenda", "shed", "oceano", "noturna"]; // 16 cubo central, 23 espelho d'água, 25 shed, 26 oceano, 27 noturna (fim) // 08 claraboia central, 09 teto ripado, 10 óculo, 11 caixotões, 12 plintos, 15 nichos, 17 divisórias translúcidas, 20 arcadas // vidro: uma lateral toda de vidro (do chão ao teto) com pilares de concreto; obras só na parede branca // pilares: salão largo, duas fileiras de pilares finos, fitas de luz no teto // lisa: caixa branca, teto liso com spots pequenos
const PORTA_FOLGA = 3; // trecho livre no fim da sala 1, onde fica a porta (só um vão na parede)
/** Quadro que toma a parede do FUNDO da sala, de ponta a ponta, sem cortar nem esticar (pedido do usuário). */
const NO_FUNDO = ["galerias/empresarial-2-fundo#200"];
const TAM_FUNDO = 0.73; // quadro do fundo em relação à parede cheia (pedido do usuário, 23/12: menor, na mesma proporção e centralizado)
const doFundo = (o: { galeria: string; obra: string }) => NO_FUNDO.includes(`${o.galeria}#${o.obra}`);
/** Quadro que o usuário pôs num lugar certo: a parede (1 direita, -1 esquerda) a distância (m) da entrada da sala até o meio do quadro e a altura (m) do meio dele (sem nada: a dos olhos). */
const NA_PAREDE: Record<string, { lado: 1 | -1; z: number; y?: number }> = { "galerias/empresarial-2-frente#300": { lado: 1, z: 12.2 }, "galerias/empresarial-2-casamento#400": { lado: 1, z: 5.6, y: 2.2 } };
/** Salas com plantas e pisos próprios (dois níveis): Administrativo (nogueira) e Tributário (fortaleza). */
type SalaPropria = SalaNogueira | SalaMineral;
/** O caminho entre duas salas minerais, medido da porta de saída: onde fica a porta da sala seguinte. Tributário: a escada na rocha; Civil: uma passagem curta, reta. */
const CAMINHO = { rocha: { x: PORTA_DE_CIMA, y: ANDAR, z: 0, giro: Math.PI }, reto: { x: 0, y: 0, z: -PASSAGEM, giro: 0 } };
const ehPropria = (e: string): e is SalaPropria => ehNogueira(e) || ehTributario(e);
/** Altura do piso da sala no mundo (as de Tributário são andares, uma dentro da outra na montagem). */
const alturaDe = (g: THREE.Object3D) => { let y = 0; for (let o: THREE.Object3D | null = g; o; o = o.parent) y += o.position.y; return y; };
const pisoProprio = (e: SalaPropria, x: number, z: number, y: number, m?: number) => (ehNogueira(e) ? pisoNogueira(e, x, z, y, m) : pisoTributario(x, z, y, m, e));
const lugarProprio = (e: SalaPropria, i: number): { x: number; z: number; nx: number; nz: number; y: number; luz: [number, number, number]; forca: number; deita?: number; alcance?: number; chao?: number } => (ehNogueira(e) ? lugarNogueira(e, i) : lugarTributario(i, e));
const saidaPropria = (e: SalaPropria) => (ehNogueira(e) ? saidaNogueira(e) : saidaTributario(e));
const NA_VITRINE = ["galerias/constitucional-1#700", "galerias/constitucional-1#900"];

/** O desenho do botão de categorias: uma bolinha de vidro com o anel de ouro. */
const Bolinha = () => <svg width="25" height="21" viewBox="0 0 25 21" aria-hidden="true"><defs><radialGradient id="bolinha" cx="0.36" cy="0.28" r="0.8"><stop offset="0" stopColor="#fff" /><stop offset="0.28" stopColor="#dbe9f3" stopOpacity="0.85" /><stop offset="0.75" stopColor="#7f9db3" stopOpacity="0.6" /><stop offset="1" stopColor="#eaf5fc" stopOpacity="0.9" /></radialGradient></defs>
  <path d="M2.2 13.6C0.6 9.6 22 3.6 23 7.8" fill="none" stroke="#a97c2c" strokeWidth="1.5" /><circle cx="12.5" cy="10.5" r="8" fill="url(#bolinha)" /><path d="M23 7.8C24 12 4 17.8 2.2 13.6" fill="none" stroke="#f0cd7e" strokeWidth="1.7" strokeLinecap="round" /></svg>;

type Escada = { frente: boolean; fundo: boolean } | null;
const retangulo = (L: number, C: number): [number, number][] => { const p: [number, number][] = [], n = Math.ceil(L), m = Math.ceil(C);
  for (let k = 0; k < n; k++) p.push([-L / 2 + (L * k) / n, 0]); for (let k = 0; k < m; k++) p.push([L / 2, (-C * k) / m]);
  for (let k = 0; k < n; k++) p.push([L / 2 - (L * k) / n, -C]); for (let k = 0; k < m; k++) p.push([-L / 2, -C + (C * k) / m]); return p; };
export interface SalaDaGaleria { id?: number; /** número da sala no letreiro (sem ele, a posição na galeria) */ numero?: number; titulo: string; /** o assunto, embaixo do nome */ tema?: string; /** curso e número da aula ("Intensivo II · Aula 1") */ aula?: string; obras: ObraNoCorredor[]; atual?: boolean; estilo?: EstiloSala; arvore?: string; /** nome fixo da sala (os mapas mentais dela ficam guardados por ele) */ chave?: string }
/** A sala vai além da sua largura (o vão da escada da Sala 1 de Civil)? */
const materiaDe = (est: EstiloSala): Materia => (ehNogueira(est) ? "administrativo" : ehCivil(est) ? "civil" : ehTributario(est) ? "tributario" : ehForma(est) || est === "onda" ? "empresarial" : "constitucional");
const dentroDaLargura = (est: EstiloSala, L: number, x: number, folga: number) => { const a = ehCivil(est) ? CIVIS[est].ate : undefined; return x > (a?.[0] ?? -L / 2) - folga && x < (a?.[1] ?? L / 2) + folga; };
const chaveDaSala = (sa: SalaDaGaleria) => sa.chave ?? `sala:${sa.id ?? sa.titulo}`;
/** Disciplinas com galeria ao lado da apostila. Cada disciplina tem a sua, personalizada, quando o usuário mandar:
 *  Tributário (Sala 1, a fortaleza, e Sala 2, a nascente: salasTributario.ts), Administrativo (8 salas de nogueira, uma por TEMA: salasNogueira.ts), Constitucional (todas as aulas) e Empresarial (Intensivo I e II, uma sala por aula, na ordem). As outras ficam sem galeria. */
export const temGaleria = (materia: string | null | undefined, curso?: string | null, aula?: number | null) =>
  (/direito tribut/i.test(materia ?? "") && !!salaTributario(curso, aula)) || (/direito civil/i.test(materia ?? "") && !!salaCivil(curso, aula)) || /constitucional|direito administrativo/i.test(materia ?? "") || (/empresarial/i.test(materia ?? "") && /^intensivo i{1,2}$/i.test((curso ?? "").trim()));
/** Empresarial: o formato de cada sala, NA ORDEM DO CURSO: Intensivo I (aulas 1 a 8) e depois Intensivo II.
 *  A "onda" (a 1ª sala feita, com Os Síndicos) é a do Intensivo II, aula 1. Aula sem formato aqui ainda não tem sala. */
export const SALAS_EMPRESARIAL: EstiloSala[] = ["elipse", "rotunda", "recortes", "octogono", "espiral", "crescente", "bloco", "trevo", "onda", "triangulo"];
export const AULAS_INTENSIVO_I_EMPRESARIAL = 8;
/** Sala de uma aula de Empresarial (Intensivo I ou II). */
export const salaEmpresarial = (curso: string | null | undefined, aula: number | null | undefined): EstiloSala | undefined => {
  if (!aula) return undefined;
  const c = (curso ?? "").trim().toLowerCase();
  const k = c === "intensivo i" ? aula - 1 : c === "intensivo ii" ? AULAS_INTENSIVO_I_EMPRESARIAL + aula - 1 : -1;
  return k >= 0 ? SALAS_EMPRESARIAL[k] : undefined;
};
const COM_ESCADA = new Set<EstiloSala>(SALAS_EMPRESARIAL);
/** Constitucional: cada sala tem, bem no meio, uma árvore diferente (na ordem das aulas). */
export const ARVORES_CONSTITUCIONAL = ["/galerias/salas/arvore-1.glb"];
/** Canteiro sob cada árvore (bases guardadas: base-arvore-1 = canteiro quadrado de pedra com terra; base-arvore-2 = reserva). */
const BASE_DA_ARVORE: Record<string, string> = { "/galerias/salas/arvore-1.glb": "/galerias/salas/base-arvore-1.glb" };
const CANTEIRO = 2.2; // largura do canteiro (m)
/** Medidas de cada formato de sala: largura e espaço por obra em cada parede. */
export const MEDIDAS: Record<EstiloSala, { L: number; VAO: number }> = { ...Object.fromEntries(FORMAS.map((f) => [f, { L: MEDIDAS_FORMA[f].L, VAO: 4 }])) as Record<FormaSala, { L: number; VAO: number }>, ...Object.fromEntries(SALAS_ADMINISTRATIVO.map((f) => [f, { L: MEDIDAS_NOGUEIRA[f].L, VAO: 4 }])) as Record<SalaNogueira, { L: number; VAO: number }>, ...Object.fromEntries([...SALAS_TRIBUTARIO, ...SALAS_CIVIL].map((f) => [f, { L: MEDIDAS_TRIBUTARIO[f].L, VAO: 4 }])) as Record<SalaMineral, { L: number; VAO: number }>, onda: { L: 11, VAO: 4.5 }, sanca: { L: LARG_SANCA, VAO: VAO_SANCA }, claraboia: { L: 10, VAO: 3.6 }, lisa: { L: 9, VAO: 4 }, pilares: { L: 12, VAO: 4 }, divisoria: { L: 10, VAO: 4 }, janelas: { L: 9, VAO: 4.5 }, vidro: { L: 7, VAO: 4 }, zenital: { L: 10, VAO: 4 }, ripado: { L: 9, VAO: 4 }, oculo: { L: 11, VAO: 4 }, caixotoes: { L: 10.5, VAO: 3.5 }, plintos: { L: 11, VAO: 4 }, nichos: { L: 9, VAO: 4 }, translucidas: { L: 10, VAO: 4 }, arcadas: { L: 12, VAO: 4 }, cubo: { L: 13, VAO: 4 }, espelho: { L: 10, VAO: 4 }, fenda: { L: 10, VAO: 4 }, shed: { L: 10, VAO: 4 }, oceano: { L: 10, VAO: 4 }, noturna: { L: 10, VAO: 4 } };
const DIV_VAO = 4; // divisória no meio da sala: largura do vão central (só um buraco, do chão ao teto)
const PILAR = 0.35, PILAR_DA_PAREDE = 2.2; // pilares finos (m) e distância deles até a parede

/** A galeria da matéria por dentro: cada sala é uma apostila do curso, na ordem; uma porta (só um vão) no fim de cada sala leva à seguinte. */
export default function GaleriaPorDentro({ salas: salasIn, afixar = false, onAfixar, onMudarNumero, onTirarNumero, onMoverNumero, onTirarPonto, onAfixarNoNumero, focar, onEntrarSala, titulos, onTitulo, adesivos, onAdesivos, mapas, onMapa, esferas, onEsfera, numerosDasEsferas, setas, onSeta, celular }: {
  salas: SalaDaGaleria[];
  /** entrou (andando) na sala de outra aula: a apostila ao lado troca junto */
  onEntrarSala?: (sala: SalaDaGaleria) => void;
  /** modo "número": o próximo clique numa obra prende o número naquele ponto da peça (na hora, sem abrir a obra) */
  afixar?: boolean; onAfixar?: (chave: string, p: [number, number, number]) => void; /** no modo "número", clicou num número que já existe: liga nele */ onAfixarNoNumero?: (chave: string, n: number) => void;
  /** tira só um dos pontos de um número */ onTirarPonto?: (chave: string, n: number, i: number) => void;
  /** texto (com marca-texto) e tamanho da letra do quadro do número */
  onMudarNumero?: (chave: string, n: number, muda: { texto?: string; tam?: number; contorno?: [number, number, number][]; contornos?: [number, number, number][][] }) => void; onTirarNumero?: (chave: string, n: number) => void;
  onMoverNumero?: (chave: string, n: number, p: [number, number, number], i: number) => void;
  /** número recém-criado ("chave|n"): o quadro dele já abre pronto para escrever */
  focar?: string | null;
  /** títulos que o usuário escreveu ("galeria#obra" → título): viram cartela ao lado da obra */
  titulos?: Record<string, string>; onTitulo?: (chave: string, titulo: string) => void;
  /** adesivos colados pelo usuário em cada obra ("galeria#obra" → lista) */
  adesivos?: AdesivosPorObra; onAdesivos?: (chave: string, l: Adesivo[]) => void;
  /** mapas mentais nas paredes (por sala); null apaga */
  mapas?: MapasPorSala; onMapa?: (sala: string, id: string, mapa: MapaMental | null) => void;
  /** setas que saem de uma obra ou de uma esfera (por sala); null tira */
  setas?: SetasPorSala; onSeta?: (sala: string, id: string, s: SetaLivre | null) => void;
  /** esferas das categorias (por sala); null tira. Os números presos nelas: "esfera#id" → lista */
  esferas?: EsferasPorSala; onEsfera?: (sala: string, id: string, e: EsferaSolta | null) => void; numerosDasEsferas?: Record<string, NumeroNaObra[]>;
  /** galeria no celular (automático): o que já está no Drive (null: sem link ou sem o script novo) e como mandar uma sala */
  celular?: { salas: () => Promise<Map<string, SalaNoCelular> | null>; mandar: (s: SalaFotografada) => Promise<void> };
}) {
  const caixa = useRef<HTMLDivElement>(null);
  // uma sala por formato, sem repetir: aulas além dos formatos existentes esperam novos modelos de sala
  const lista = useRef(salasIn); lista.current = salasIn.slice(0, ESTILOS.length);
  const [aberta, setAberta] = useState<ObraNoCorredor | null>(null);
  // mapa mental: "novo" (ou o mapa que muda de lugar) espera o clique na parede; mapaAberto está no editor
  const [mapaAberto, setMapaAberto] = useState<{ sala: string; mapa: MapaMental; novo?: boolean; seta?: string } | null>(null), [marcando, setMarcando] = useState<"novo" | MapaMental | null>(null), [aviso, setAviso] = useState("");
  const [voltar, setVoltar] = useState<{ sala: string; mapa: MapaMental } | null>(null); // o mapa como estava antes de ser arrastado (botão "Desfazer")
  useEffect(() => { if (mapaAberto || marcando) setVoltar(null); }, [mapaAberto, marcando]);
  const marcandoRef = useRef(marcando); marcandoRef.current = marcando;
  const mapasRef = useRef(mapas), mapaCb = useRef(onMapa), porMapas = useRef(() => {}); mapasRef.current = mapas; mapaCb.current = onMapa;
  const parede3D = useRef<ParedeDoMapa | null>(null), mao = useRef<MaoDoMapa | null>(null); // escrever na parede: a galeria pinta, o editor cuida do texto
  useEffect(() => { porMapas.current(); }, [mapas, mapaAberto]);
  useEffect(() => { if (!marcando) { setAviso(""); return; } const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); setMarcando(null); } }; window.addEventListener("keydown", t, true); return () => window.removeEventListener("keydown", t, true); }, [marcando]);
  // esferas das categorias: a lista do botão e a esfera clicada (com o painel dela)
  const [escolhendo, setEscolhendo] = useState(false), [esferaAberta, setEsferaAberta] = useState<{ sala: string; id: string } | null>(null), painelEsfera = useRef<HTMLDivElement>(null);
  const esferasRef = useRef(esferas), esferaCb = useRef(onEsfera), porEsferas = useRef(() => {}), novaEsfera = useRef<(c: Categoria) => void>(() => {}), acharEsfera = useRef<(id: string) => EsferaSolta | undefined>(() => undefined); esferasRef.current = esferas; esferaCb.current = onEsfera;
  const esferaAbertaRef = useRef(esferaAberta); esferaAbertaRef.current = esferaAberta;
  useEffect(() => { porEsferas.current(); }, [esferas]);
  // seta entre quaisquer coisas: o botão pede dois cliques (de onde sai, onde chega); setaAberta: a escolhida, com as cores à mostra
  const [puxando, setPuxando] = useState<{ a?: Ponta; i?: number } | null>(null), [setaAberta, setSetaAberta] = useState<{ sala: string; id: string } | null>(null), [erroSeta, setErroSeta] = useState("");
  const puxandoRef = useRef(puxando), setaAbertaRef = useRef(setaAberta), setasRef = useRef(setas), setaCb = useRef(onSeta), porSetas = useRef(() => {}); puxandoRef.current = puxando; setaAbertaRef.current = setaAberta; setasRef.current = setas; setaCb.current = onSeta;
  useEffect(() => { porSetas.current(); }, [setas, setaAberta, puxando]);
  useEffect(() => { setErroSeta(""); }, [puxando]);
  useEffect(() => { if (marcando || mapaAberto || afixar) { setPuxando(null); setSetaAberta(null); } }, [marcando, mapaAberto, afixar]);
  const sons = useRef<Sons | null>(null), chamaBicho = useRef<() => void>(() => {}), trocaBicho = useRef<() => void>(() => {}), [pet, setPet] = useState(petEscolhido), [petAberto, setPetAberto] = useState(false), [comSom, setComSom] = useState(somLigado);
  useEffect(() => { if (!puxando && !setaAberta) return; const t = (e: KeyboardEvent) => { const apaga = setaAberta && (e.key === "Delete" || e.key === "Backspace") && !(e.target as HTMLElement).closest?.("input,textarea,[contenteditable=true]"); if (e.key !== "Escape" && !apaga) return; e.preventDefault(); e.stopImmediatePropagation(); if (apaga) setaCb.current?.(setaAberta.sala, setaAberta.id, null); setPuxando(null); setSetaAberta(null); }; window.addEventListener("keydown", t, true); return () => window.removeEventListener("keydown", t, true); }, [puxando, setaAberta]);
  useEffect(() => { if (marcando || mapaAberto || afixar) { setEscolhendo(false); setEsferaAberta(null); } }, [marcando, mapaAberto, afixar]);
  const celularRef = useRef(celular); celularRef.current = celular;
  const pausada = useRef(false); pausada.current = !!aberta; // com a obra aberta em tela cheia, a galeria atrás não é redesenhada (mais leve)
  const [, setCarregando] = useState<Record<number, { t: number; f: number }>>({}); // sala → obras: total e já chegadas
  // a galeria só é refeita se as salas mudarem ou se outra aula for aberta por fora; ANDAR até outra sala troca a apostila, mas não refaz nada
  const iAtual = lista.current.findIndex((x) => x.atual), aCaminho = useRef(new Set<number>()), feita = useRef({ i: iAtual, vez: 0 });
  if (feita.current.i !== iAtual) { if (!aCaminho.current.delete(iAtual)) feita.current.vez++; feita.current.i = iAtual; }
  const chaves = `${feita.current.vez}~` + salasIn.map((sa) => [...new Set(sa.obras.map((o) => `${o.galeria}#${o.obra}`))].sort().join("|")).join("||");
  const barra0 = useRef<HTMLDivElement>(null), barra1 = useRef<HTMLDivElement>(null); // barras de carregamento: ao abrir a galeria e ao passar de sala
  const [dica, setDica] = useState(true); useEffect(() => { const t = setTimeout(() => setDica(false), 12000); return () => clearTimeout(t); }, []); // a ajuda some sozinha
  const [nome, setNome] = useState<{ n: number; titulo: string; tema?: string; aula?: string } | null>(null); // o nome da sala fica no alto e troca quando se entra noutra; o tema da aula some sozinho
  const [abrindo, setAbrindo] = useState(true); // até a primeira sala estar preparada
  // números presos nas obras: cada um com o seu quadro ao lado (posição atualizada a cada quadro do desenho)
  const numeros = [...new Map([...lista.current.flatMap((sa) => sa.obras), ...Object.entries(numerosDasEsferas ?? {}).map(([chave, numeros]) => ({ chave, numeros, cor: corDaObra(chave) }))].flatMap((o) => bolinhas(o.numeros).map((nn) => {
    const dono = `${o.chave}|${nn.n}`, id = nn.i ? `${dono}|${nn.i}` : dono;
    return [id, { id, dono, i: nn.i, muitos: nn.muitos, mais: nn.i ? undefined : nn.mais, chave: o.chave, n: nn.n, p: nn.p, contornos: contornosDe(nn), texto: nn.texto ?? "", tam: nn.tam ?? 14.5, cor: tomDoNumero(o.cor, nn.n) }] as const;
  }))).values()];
  const nums = useRef(numeros); nums.current = numeros;
  const numerosRef = useRef(numerosDasEsferas); numerosRef.current = numerosDasEsferas;
  const rotulos = useRef(new Map<string, HTMLDivElement>());
  const svg = useRef<SVGSVGElement>(null), ativo = useRef<string | null>(null); // número sob o mouse: destaca a parte contornada dele
  useEffect(() => { if (afixar) mao.current?.fechar(); }, [afixar]); // o número vai no balão: quem estava escrevendo nele termina (e salva)
  const afixarRef = useRef(afixar); afixarRef.current = afixar;
  const afixarCb = useRef(onAfixar); afixarCb.current = onAfixar;
  // arrastar um número para outro ponto da obra (salva sozinho ao soltar)
  const arrasta = useRef<{ id: string; chave: string; n: number; i: number; muitos: boolean; x: number; y: number; andou: boolean } | null>(null);
  const tirarPontoCb = useRef(onTirarPonto); tirarPontoCb.current = onTirarPonto; const noNumeroCb = useRef(onAfixarNoNumero); noNumeroCb.current = onAfixarNoNumero;
  const moverCb = useRef(onMoverNumero); moverCb.current = onMoverNumero;
  // cartelas com o título de cada obra: trocam na hora, sem refazer a galeria
  const titulosRef = useRef(titulos); titulosRef.current = titulos;
  const cartelas = useRef(new Map<string, () => void>());
  const adesivosRef = useRef(adesivos); adesivosRef.current = adesivos;
  const colagens = useRef(new Map<string, () => void>());
  // adesivos em qualquer lugar da sala onde se está (usuário, 31/12): parede, chão, banco, pedestal
  const [salaAd, setSalaAd] = useState<string | null>(null), [colandoNaSala, setColandoNaSala] = useState(false), cenaDaSala = useRef<CenaAdesivos | null>(null);
  useEffect(() => { colagens.current.forEach((f) => f()); }, [adesivos]);
  useEffect(() => { cartelas.current.forEach((f) => f()); }, [titulos]);
  const entrarCb = useRef(onEntrarSala); entrarCb.current = onEntrarSala;
  useEffect(() => {
    if (!focar) return;
    // o quadro novo aparece já pronto para escrever (mostra antes de focar; tenta de novo até pegar)
    let k = 0;
    const t = setInterval(() => {
      const d = rotulos.current.get(focar), ed = d?.querySelector<HTMLElement>("[contenteditable]");
      if (d && ed) { d.style.display = "block"; if (document.activeElement !== ed) ed.focus(); if (document.activeElement === ed) clearInterval(t); }
      if (++k > 40) clearInterval(t);
    }, 50);
    return () => clearInterval(t);
  }, [focar]);

  useEffect(() => {
    const el = caixa.current!;
    const r = new THREE.WebGLRenderer({ antialias: true }); r.domElement.style.background = "#000"; /* a borda macia das folhas grava transparência na tela: com a página clara atrás, viravam pontinhos brancos (31/12) */
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.localClippingEnabled = true; // recorte: só o desfiladeiro da Sala 1 de Tributário usa
    r.shadowMap.enabled = true;
    r.shadowMap.autoUpdate = false; // nada se mexe na sala: a sombra é calculada uma vez, não a cada quadro
    r.debug.checkShaderErrors = false; // essa conferência faz o navegador parar e esperar a placa de vídeo
    setAbrindo(true);
    el.prepend(r.domElement);
    Object.assign(r.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%", outline: "none" });
    r.domElement.tabIndex = 0;
    r.domElement.style.touchAction = "none"; // arrastar com o dedo vira a cabeça, não rola a página
    const pegaTeclado = () => { mouseNaGaleria = true; if (mao.current) { if (!escrevendo()) mao.current.focar(); return; } if (!escrevendo()) r.domElement.focus({ preventScroll: true }); };
    retomar = () => { if (mouseNaGaleria) pegaTeclado(); };
    r.domElement.addEventListener("pointerenter", pegaTeclado);
    r.domElement.addEventListener("pointermove", () => { if (document.activeElement !== r.domElement) pegaTeclado(); }); // se um botão ficou com o teclado, a galeria pega de volta
    r.domElement.addEventListener("wheel", (e) => e.preventDefault(), { passive: false }); // a roda aqui não mexe na apostila nem no zoom
    if (mouseNaGaleria && Date.now() - saiuEm < 20_000) pegaTeclado(); // refeita ao mudar de sala: continua com o teclado

    const cena = new THREE.Scene();
    (window as unknown as { __cena?: unknown }).__cena = cena; /* só para testes */
    // CONSTITUCIONAL: pedra clara, latão fosco e luz quente. Empresarial e Administrativo têm os materiais deles
    const civ = lista.current.some((x) => x.estilo && (ehForma(x.estilo) || x.estilo === "onda" || ehPropria(x.estilo))) ? null : materiaisCivicos();
    const civil = ehCivil(lista.current[0]?.estilo ?? ""), caminho = civil ? CAMINHO.reto : CAMINHO.rocha, pisoDoCaminho = civil ? pisoPassagem : pisoDeFora, fortaleza = ehTributario(lista.current[0]?.estilo ?? ""); // Tributário: a luz da sala está nos materiais dela (a geral só chega às obras)
    const K = <T,>(antes: T, civica: T) => (civ ? civica : antes), QUENTE = 0xffe3c0;
    cena.background = new THREE.Color(civil ? 0xe9dcc6 : fortaleza ? 0x14171a : ehNogueira(lista.current[0]?.estilo ?? "") ? 0x24150c : K(0xc9cbcd, 0xe4ddd0));
    cena.add(new THREE.HemisphereLight(K(0xf2f5fa, 0xfff6e8), K(0xa0a2a6, 0xc4b69f), 1.0));

    // sala: paredes cinza claras, teto, piso claro e brilhante (reflexo suave)
    const parede: THREE.MeshStandardMaterial = civ?.parede ?? new THREE.MeshStandardMaterial({ color: 0xb4b6b8, roughness: 0.9 });
    const tetoM = new THREE.MeshStandardMaterial({ color: K(0xb9bbbd, 0xe6dfd2), roughness: 0.95, emissive: K(0x6c6e70, 0xa8a193) }); // teto cinza médio, como na referência
    RectAreaLightUniformsLib.init();
    const fotosTrib = new Map<string, THREE.Texture>(), pedras = (sala: SalaMineral | "passagem" | "fora") => materiaisTributario(sala, fotosTrib); // Tributário: as salas dividem as mesmas fotos
    // esferas das categorias: as que vêm com a obra (daObra) e as que o usuário põe; cada uma é refeita só quando muda o símbolo, o nome ou o tamanho
    type Posta = { json: string; i: number; d: EsferaSolta; g?: THREE.Group; casca?: THREE.Group; baloes?: THREE.Mesh[]; itens?: THREE.Mesh[]; baixo?: number; chao?: THREE.Object3D; alt: number; anda?: (t: number, olho: THREE.Vector3) => void; bloco: [number, number, number, number] };
    const postas = new Map<string, Posta>(), daObra = new Map<number, EsferaSolta[]>(); let pega: { x: Posta; dist: number; off: THREE.Vector3; ini: { x: number; y: number }; e: PointerEvent; andou: boolean; mexeu: boolean; max: number; quando: number } | null = null;
    const relogiosTrib: { value: number }[] = []; // a água da Nascente
    const PORTA_L = 2.4; // vão de passagem entre as salas: só um buraco, DO CHÃO AO TETO (sem verga, batente ou folha)
    let nogueira: MateriaisNogueira | null = null; const madeira = () => (nogueira ??= materiaisNogueira()); // salas de Administrativo
    /** Monta uma sala no grupo g (eixo ao longo de -z, entrada em z = 0): piso com reflexo, sanca de ponta a ponta,
     *  teto rebaixado ou CLARABOIA, paredes. portaEsqZ: vão na parede esquerda (z do centro); portaFrente: vão no meio da parede da entrada. */
    // lateral de vidro do chão ao teto, com pilares de concreto, e a paisagem lá fora (panorâmica 4:1 do bosque no outono, 16384 × 4096)
    // as fotos só são baixadas quando a sala que as usa vai aparecer (carregarFoto)
    const tex360 = (url: string) => { const t = new THREE.Texture(); t.userData.url = url; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const paisagem = tex360("/galerias/salas/paisagem-360-outono.jpg"), paisagemJanelas = tex360("/galerias/salas/paisagem-360-fadas.jpg");
    const vidraca = (g: THREE.Group, L: number, C: number, H: number) => {
      const concreto = civ?.parede ?? new THREE.MeshStandardMaterial({ color: 0xcfcac2, roughness: 0.95 });
      const caixilho = civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.5, metalness: 0.5 });
      const vidro = new THREE.MeshBasicMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.08, depthWrite: false });
      const x = L / 2 + 0.05;
      for (let z = 0; z >= -C; z -= 4) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, H, 0.5), concreto); p.position.set(x - 0.15, H / 2, Math.max(-C + 0.25, Math.min(-0.25, z))); g.add(p); }
      for (let z = -1; z > -C; z -= 1) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, 0.05), caixilho); m.position.set(x, H / 2, z); g.add(m); }
      const v = new THREE.Mesh(new THREE.PlaneGeometry(C, H), vidro); v.rotation.y = -Math.PI / 2; v.position.set(x, H / 2, -C / 2); g.add(v);
      // paisagem 360 de outono em volta da sala: de qualquer ângulo, sem sobra, com chão de verdade lá fora
      const fundo = new THREE.Mesh(new THREE.SphereGeometry(Math.max(60, C), 64, 32), new THREE.MeshBasicMaterial({ map: paisagem, side: THREE.BackSide, fog: false }));
      fundo.scale.x = -1; fundo.position.set(0, 1.6, -C / 2); g.add(fundo);
    };
    const paredeNoite = civ?.noite ?? new THREE.MeshStandardMaterial({ color: 0x3a3e44, roughness: 0.85 });
    const ceuMar = tex360("/galerias/salas/paisagem-360-mar.jpg"), ceuMontanhas = tex360("/galerias/salas/paisagem-360-montanhas.jpg"), ceuNebulosa = tex360("/galerias/salas/paisagem-360-nebulosa.jpg");
    // céu visto por claraboias: o vidro mostra o céu na direção do olhar (como um buraco de verdade para fora)
    const ceuEnv = ceuMar.clone(); ceuEnv.mapping = THREE.EquirectangularRefractionMapping;
    const vistaCeu = new THREE.MeshBasicMaterial({ envMap: ceuEnv, refractionRatio: 1, side: THREE.DoubleSide });
    // céu "anime" (azul com nuvens e sol) para o vidro inclinado da sala shed
    const marmoreBranco = tex360("/galerias/salas/marmore-branco.jpg");
    marmoreBranco.wrapS = marmoreBranco.wrapT = THREE.MirroredRepeatWrapping;
    const ceuAnime = tex360("/galerias/salas/paisagem-360-anime.jpg");
    const ceuAnimeLado = tex360("/galerias/salas/ceu-anime-alto.jpg"); // o mesmo céu, visto de lado e sem esticar (nuvens perto do horizonte)
    /** Paisagem 360 em volta da sala (aparece por toda abertura: janela, vidro, claraboia). */
    const ceu360 = (g: THREE.Group, t: THREE.Texture, C: number, desce = 0, mat: THREE.Material = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })) => {
      const esf = new THREE.Mesh(new THREE.SphereGeometry(Math.max(60, C), 64, 32), mat);
      esf.scale.x = -1; esf.position.set(0, 1.6 - desce, -C / 2); g.add(esf); };
    const grafite = civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x3a3d41, roughness: 0.45, metalness: 0.5 });
    const blocos = new Map<THREE.Object3D, [number, number, number, number][]>(); // obstáculos no chão de cada sala: x, z, meia-largura, meia-profundidade
    const curvas = new Map<THREE.Group, [number, number, number, number, number][]>(); // cantos curvos: centro, lado (x, z) e raio; anda-se até rente à curva

    // luz suave pintada (cone na parede, quadrado/disco de luz no piso): textura de degradê somada à cena
    const degrade = (forma: "cone" | "quadrado" | "disco" | "listras") => {
      const cv = document.createElement("canvas"); cv.width = cv.height = 128; const cx = cv.getContext("2d")!;
      if (forma === "cone") { const gr = cx.createRadialGradient(64, 0, 4, 64, 30, 110); gr.addColorStop(0, "rgba(255,246,232,0.45)"); gr.addColorStop(1, "rgba(255,246,232,0)"); cx.fillStyle = gr; cx.beginPath(); cx.moveTo(52, 0); cx.lineTo(76, 0); cx.lineTo(118, 128); cx.lineTo(10, 128); cx.fill(); }
      else if (forma === "disco") { const gr = cx.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128); }
      else if (forma === "listras") { // luz do dia suave, com a sombra fraca dos caixilhos e bordas esfumadas
        cx.filter = "blur(3px)"; cx.fillStyle = "rgba(255,253,246,0.22)"; cx.fillRect(10, 4, 108, 120);
        for (let y = 6; y < 122; y += 10) { cx.fillStyle = "rgba(255,253,246,0.28)"; cx.fillRect(10, y, 108, 7); } }
      else { for (let k = 0; k < 20; k++) { cx.fillStyle = `rgba(255,255,255,${0.05})`; cx.fillRect(k * 2, k * 2, 128 - k * 4, 128 - k * 4); } }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const luzPintada = (forma: "cone" | "quadrado" | "disco" | "listras") => new THREE.MeshBasicMaterial({ map: degrade(forma), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const fitaLuz = new THREE.MeshBasicMaterial({ color: K(0xf4f7ff, QUENTE) });
    const tetoBranco = new THREE.MeshStandardMaterial({ color: K(0xe4e6e8, 0xece6da), emissive: K(0x9a9c9e, 0xb8b1a3), roughness: 0.9 });
    /** Forro liso com um furo (quadrado ou redondo) no meio: o poço sobe acima do forro, até o céu. */
    const forroFurado = (g: THREE.Group, L: number, C: number, H: number, furo: THREE.Path) => {
      const sh = new THREE.Shape(); sh.moveTo(-L / 2, 0); sh.lineTo(L / 2, 0); sh.lineTo(L / 2, -C); sh.lineTo(-L / 2, -C); sh.closePath(); sh.holes.push(furo);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false, curveSegments: 64 }), tetoBranco);
      m.rotation.x = Math.PI / 2; m.position.y = H + 0.1; g.add(m); /* forma (x, -z) deitada: o furo fica em (x, z) */ };
    const branco = new THREE.MeshStandardMaterial({ color: K(0xeceef0, 0xf1ebdf), roughness: 0.85, emissive: K(0x7c7e80, 0x857f73) });
    // sala "onda" (Empresarial): luz quente da sanca, parede branca, piso de granilite escuro com juntas douradas
    const fitaQuente = new THREE.MeshBasicMaterial({ color: 0xffe3bd });
    const degradeQuente = () => {
      const cv = document.createElement("canvas"); cv.width = 8; cv.height = 256; const cx = cv.getContext("2d")!;
      const gr = cx.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,214,160,0.75)"); gr.addColorStop(0.12, "rgba(255,206,150,0.42)");
      gr.addColorStop(0.45, "rgba(255,200,140,0.12)"); gr.addColorStop(1, "rgba(255,200,140,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 8, 256);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    };
    const paredeOnda = new THREE.MeshStandardMaterial({ color: 0xf4f1ec, roughness: 0.92, emissive: 0x7a7670 });
    const granilite = (() => {
      const cv = document.createElement("canvas"); cv.width = cv.height = 1024; const cx = cv.getContext("2d")!;
      cx.fillStyle = "#47474a"; cx.fillRect(0, 0, 1024, 1024);
      for (let k = 0; k < 26000; k++) { const v = Math.random(), r = Math.random() < 0.97 ? 0.6 + Math.random() * 1.4 : 2 + Math.random() * 2.5;
        cx.fillStyle = v < 0.5 ? `rgba(30,30,32,${0.5 + Math.random() * 0.4})` : v < 0.85 ? `rgba(120,120,124,${0.4 + Math.random() * 0.4})` : `rgba(215,212,205,${0.5 + Math.random() * 0.4})`;
        cx.beginPath(); cx.arc(Math.random() * 1024, Math.random() * 1024, r, 0, Math.PI * 2); cx.fill(); }
      cx.fillStyle = "rgba(217,179,104,0.95)"; cx.fillRect(0, 0, 1024, 3); cx.fillRect(0, 0, 3, 1024); // junta dourada (placa de 3 m)
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
    })();
    const graniliteM = granilite.clone(); graniliteM.repeat.set(1 / 3, 1 / 3); graniliteM.needsUpdate = true; // piso recortado: uv em metros (placa de 3 m)
    // ESCADA no chão (fim da sala) e corredor curto por baixo, até a escada que sobe na sala seguinte
    const pedra = new THREE.MeshStandardMaterial({ color: 0xc9b9a0, roughness: 0.6, emissive: 0x3a332a }); // travertino claro, como os pedestais dos renders
    const bronze = ouro();
    const vidroGuarda = vidroCurvo();
    const construirEscadas = (g: THREE.Group, C: number, esc: NonNullable<Escada>) => {
      const { W, RUN, D, LC, DEGRAUS: n } = ESCADA, run = RUN / n, rise = D / n;
      const caixa = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); return b; };
      const lance = (zT: number, s: number) => { // zT: borda de cima (piso da sala); s: para onde desce (-1 fundo, +1 frente)
        for (let k = 0; k < n; k++) { const y = -(k + 1) * rise; caixa(W, y + D + 0.1, run + 0.005, 0, (y - D - 0.1) / 2, zT + s * (k + 0.5) * run, pedra);
          caixa(W, 0.012, 0.03, 0, y + 0.006, zT + s * k * run + s * 0.02, bronze); } // focinho de bronze em cada degrau
        for (const sx of [-1, 1]) {
          caixa(0.1, D + 0.1, RUN, sx * (W / 2 + 0.05), -(D + 0.1) / 2, zT + (s * RUN) / 2, paredeOnda);            // paredes do vão
        }
        g.add(guardaDaEscada(zT, s, bronze, vidroGuarda)); // vidro curvo com frisos e corrimão (src/guardaDaEscada.ts)
      };
      if (esc.fundo) {
        lance(-C + RUN, -1);
        // corredor curto por baixo da parede do fundo: piso, paredes, teto baixo e luz quente escondida
        const z0 = -C, z1 = -C - LC, zc = (z0 + z1) / 2;
        caixa(W + 0.2, 0.1, LC, 0, -D - 0.05, zc, pedra);
        caixa(W + 0.2, 0.2, LC + 0.02, 0, -0.1, zc, paredeOnda);
        for (const sx of [-1, 1]) {
          caixa(0.1, D, LC, sx * (W / 2 + 0.05), -D / 2, zc, paredeOnda);
          const f = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, LC), fitaQuente); f.position.set(sx * (W / 2 - 0.02), -0.22, zc); g.add(f);
          const q = new THREE.Mesh(new THREE.PlaneGeometry(LC, 1.4), degradeQuente()); q.rotation.y = -sx * Math.PI / 2; q.position.set(sx * W / 2 - sx * 0.01, -0.9, zc); g.add(q);
        }
        const l = new THREE.PointLight(0xffd7a8, 3, 6, 1.6); l.position.set(0, -0.6, zc); g.add(l);
      }
      if (esc.frente) lance(-RUN, 1);
    };

    const leoes = new Map<THREE.Object3D, LugarDoLeao[]>(), leoesPostos: THREE.Object3D[] = []; let moldeLeao: Promise<THREE.Object3D> | null = null; // Constitucional
    const leao = (g: THREE.Object3D, x: number, y: number, z: number, d: number, giro = 0, fonte?: number) => { if (!civ) return; if (!leoes.has(g)) leoes.set(g, []); leoes.get(g)!.push({ x, y, z, d, giro, fonte }); };
    const montarLeoes = async (g: THREE.Object3D) => { const l = leoes.get(g); if (!l) return; moldeLeao ??= new GLTFLoader().loadAsync("/galerias/salas/civica/leao.glb").then((x) => x.scene);
      try { leoesPostos.push(...await porLeoes(g, l, () => vivo, moldeLeao, civ!.agua)); acomodarMapas(); } catch { moldeLeao = null; } };
    const colunas = new Map<THREE.Object3D, [number, number][]>(); let moldeColuna: Promise<THREE.Object3D> | null = null;
    const montarColunas = async (g: THREE.Object3D) => { const l = colunas.get(g); if (!l) return; moldeColuna ??= new GLTFLoader().loadAsync("/galerias/salas/civica/coluna.glb").then((x) => x.scene);
      try { const m = await moldeColuna; if (!vivo) return; leoesPostos.push(...porColunas(g, l, ALT, m, civ!.coluna)); acomodarMapas(); } catch { moldeColuna = null; } };
    const figuras = new Map<THREE.Object3D, { est: string; C: number }>();
    // um vasinho de flores no capitel da estátua (usuário, 27/12): o topo é medido na peça; onde não é plano ou não há altura livre, não vai
    const vasinho = async (g: THREE.Object3D, fig: THREE.Object3D, est: string) => { g.updateMatrixWorld(true); const ra = new THREE.Raycaster(), b = new THREE.Box3().setFromObject(fig), P = 0.03, baixo = new THREE.Vector3(0, -1, 0), p = new THREE.Vector3(), o = g.worldToLocal(b.getCenter(new THREE.Vector3())), y1 = b.max.y + 0.1, y0 = alturaDe(g), H: (number | null)[][] = [];
      for (let i = 0; i < 16; i++) { H.push([]); for (let j = 0; j < 16; j++) { ra.set(g.localToWorld(p.set(o.x * 0 + (i - 7.5) * P, 0, fig.position.z + 0.02 + j * P)).setY(y1), baixo); ra.far = 0.8; const h = ra.intersectObject(fig, true)[0]; H[i].push(h ? h.point.y - y0 : null); if (j % 2) await noQuadro(() => {}); /* a estátua é pesada: dois raios por quadro */ if (!vivo) return; } }
      const f = apoioFirme(H, P, 1.2, 9, { meio: 0.055, lado: 0.055, desnivel: 0.035 }); if (!f || !vivo) return;
      const vai = (di: number, dj: number) => { let n = 0; for (let h = H[f.i + di]?.[f.j + dj]; h !== null && h !== undefined && Math.abs(h - f.y) < 0.07; n++) h = H[f.i + di * (n + 2)]?.[f.j + dj * (n + 2)]; return n; }, e = vai(-1, 0), d = vai(1, 0), fr = vai(0, 1), at = vai(0, -1), largo = (e + d + 1) * P, fundo = (fr + at + 1) * P; // o tampo inteiro onde ele pousa: o vaso fica no meio e do tamanho dele
      const x = (f.i + (d - e) / 2 - 7.5) * P, z = fig.position.z + 0.02 + (f.j + (fr - at) / 2) * P, k = Object.keys(FIGURAS).indexOf(est), teto = (ra.set(g.localToWorld(p.set(x, 0, z)).setY(y0 + f.y + 0.05), new THREE.Vector3(0, 1, 0)), (ra.far = 1), ra.intersectObject(g, true).find((q) => q.object.visible && !(q.object as THREE.Mesh).userData.vidro)), alto = Math.min(Math.max(0.2, Math.min(0.46, 1.15 * Math.min(largo, fundo * 1.5))), teto ? teto.distance - 0.03 : 1); if (alto < 0.19) return;
      ((window as unknown as { __vasinhos?: unknown[] }).__vasinhos ??= []).push({ est, alto, largo, fundo, p: g.localToWorld(p.set(x, 0, z)).toArray(), y: y0 + f.y, medida: b.getSize(new THREE.Vector3()).toArray() }); /* só para testes */
      const a = vasoDaSala("constitucional", "capitel", k * 3 + 2)!; await porUrna(g, { ...a, h: alto }, x, g.worldToLocal(p.set(0, y0 + f.y, 0)).y, z, luzDosBichos("constitucional", est), k); };
    const montarFigura = async (g: THREE.Object3D) => { const l = figuras.get(g); if (!l) return;
      try { const m = (await new GLTFLoader().loadAsync(`/galerias/salas/civica/figuras/${FIGURAS[l.est]}.glb`)).scene; if (!vivo) return; const fig = porFigura(g, l.est, l.C, m); leoesPostos.push(fig); acomodarMapas(); await vasinho(g, fig, l.est); } catch (e) { console.error("figura", e); } };
    const fontes = new Map<THREE.Object3D, { x: number; z: number }[]>(); let moldeFonte: Promise<THREE.Object3D> | null = null;
    const montarFontes = async (g: THREE.Object3D) => { const l = fontes.get(g); if (!l) return; moldeFonte ??= new GLTFLoader().loadAsync("/galerias/salas/civica/fonte-tres-tacas.glb").then((x) => x.scene);
      try { const m = await moldeFonte; if (vivo) porFontes(g, l, m); } catch { moldeFonte = null; } };
    const lagos = new Map<THREE.Object3D, { ls: Lago[]; noite: boolean; semente: number }>();
    const montarPeixes = async (g: THREE.Object3D) => { const l = lagos.get(g); if (!l) return;
      try { const e = await carregarPeixes(l.ls.flatMap((x) => x.quem ?? [])); if (vivo) l.ls.forEach((x, k) => porPeixes(g, x, e, civ!.agua.tempo, l.noite, l.semente + k * 13)); } catch (x) { console.error("peixes", x); } };
    /** O traço de cada sala na altura do olhar (e os formatos novos). Tudo dentro da sala, sem tocar a porta. */
    const detalhes = (g: THREE.Group, est: EstiloSala, L: number, C: number, pe: number | null,
      bx: (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => THREE.Mesh) => {
      const H = ALT + SANCA_ALT, bl: [number, number, number, number][] = []; blocos.set(g, bl);
      const cols = civ ? colunasDaSala(est, C) : []; if (cols.length) { colunas.set(g, cols); for (const [x, z] of cols) bl.push([x, z, RAIO_COLUNA * ALT, RAIO_COLUNA * ALT]); }
      if (civ && FIGURAS[est]) { figuras.set(g, { est, C }); if (est !== "nichos") bl.push([0, -C + 0.35, 0.78, 0.35]); }
      if (civ) { const as = aguasDaSala(est, L, C), ag = est === "noturna" ? civ.aguaNoite : civ.agua; bl.push(...blocosDaAgua(as)); const tr = as.flatMap((a) => (a.t === "taca" && a.tres ? [a] : [])); if (tr.length) fontes.set(g, tr); const ls = as.map((a, k) => { const l = lagoDe(est, a); return l && { ...l, quem: moradores(est, ESTILOS.indexOf(est), k, l.n) }; }); lagos.set(g, { ls: ls.filter((l) => l !== null), noite: est === "noturna", semente: ESTILOS.indexOf(est) * 31 + 7 }); for (const [k, a] of as.entries()) montarAgua(g, a, ag, a.t === "taca" ? civ.liso : est === "noturna" ? civ.noite : est === "cubo" || est === "divisoria" || est === "plintos" ? civ.arenito : civ.parede, civ.latao, !!ls[k], est === "oceano"); } // água
      const naPorta = (lado: number, z: number, folga = 0.4) => lado < 0 && pe !== null && Math.abs(z - pe) < PORTA_L / 2 + folga;
      const fita = (w: number, h: number, d: number, x: number, y: number, z: number) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fitaLuz); f.position.set(x, y, z); g.add(f); };
      const obrasZ: number[] = []; const VAO = MEDIDAS[est].VAO; for (let z = -2 - VAO / 2; z > -C + 1.5; z -= VAO) obrasZ.push(z);
      if (est === "sanca") {
        // 01: sanca invertida no rodapé (fita de luz rente ao chão) + moldura de luz no piso
        for (const lado of [-1, 1]) {
          if (pe !== null && lado < 0) { fita(0.03, 0.03, -(pe + PORTA_L / 2) - 0.2, -L / 2 + 0.03, 0.02, (pe + PORTA_L / 2) / 2 - 0.1); fita(0.03, 0.03, pe - PORTA_L / 2 + C - 0.2, -L / 2 + 0.03, 0.02, (pe - PORTA_L / 2 - C) / 2); }
          else fita(0.03, 0.03, C - 0.2, lado * (L / 2 - 0.03), 0.02, -C / 2);
          fita(0.05, 0.005, C - 1.4, lado * (L / 2 - 0.6), 0.006, -C / 2);
        }
        fita(L - 0.06, 0.03, 0.03, 0, 0.02, -C + 0.03); fita(L - 1.2, 0.005, 0.05, 0, 0.006, -C + 0.6);
      } else if (est === "claraboia") {
        // 02: frisos pretos verticais nas paredes, alinhados com os trilhos do teto: painéis para as obras
        const friso = civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.6 });
        for (const lado of [-1, 1]) for (let z = -2; z > -C + 0.5; z -= VAO) if (!naPorta(lado, z)) bx(0.02, H, 0.03, lado * (L / 2 - 0.005), H / 2, z, friso);
        for (const x of civ ? [-L / 4, L / 4] : [-L / 4, 0, L / 4]) bx(0.03, H, 0.02, x, H / 2, -C + 0.005, friso); // no Constitucional o meio é da figura
      } else if (est === "lisa") {
        // 03: cones de luz suaves nas paredes sob os spots + pontinhos de luz rentes ao piso
        const cone = luzPintada("cone"), ponto = new THREE.MeshBasicMaterial({ color: 0xffffff });
        for (const lado of [-1, 1]) for (let z = -1.5; z > -C + 0.5; z -= 2.5) {
          if (naPorta(lado, z, 0.8)) continue;
          const c = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), cone); c.rotation.y = -lado * Math.PI / 2; c.position.set(lado * (L / 2 - 0.01), H - 1.4, z); g.add(c);
          const d = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), ponto); d.rotation.x = -Math.PI / 2; d.position.set(lado * (L / 2 - 0.35), 0.006, z); g.add(d);
        }
      } else if (est === "janelas") {
        // 06: luz rosada perto das aberturas, que puxa a paisagem para o reflexo do piso
        const ro = new THREE.RectAreaLight(0xffc4dc, 3, L, 1.2); ro.position.set(0, H - 0.1, -C + 0.6); ro.lookAt(0, 0, -C + 0.6); g.add(ro);
      } else if (est === "vidro") {
        // 07: bancos baixos em cinza-escuro junto aos pilares do vidro
        const banco = civ?.arenito ?? new THREE.MeshStandardMaterial({ color: 0x45484c, roughness: 0.7 });
        for (let z = -4; z > -C + 3; z -= 8) { bx(0.5, 0.42, 1.8, L / 2 - 0.65, 0.21, z, banco); bl.push([L / 2 - 0.65, z, 0.25, 0.9]); }
      } else if (est === "zenital") {
        // 08: grande claraboia quadrada no meio do teto, e o quadrado de luz no piso
        const Q = 3.4, P = 0.8, cz = -C / 2, furo = new THREE.Path(); furo.moveTo(-Q / 2, cz + Q / 2); furo.lineTo(-Q / 2, cz - Q / 2); furo.lineTo(Q / 2, cz - Q / 2); furo.lineTo(Q / 2, cz + Q / 2); furo.closePath();
        forroFurado(g, L, C, H, furo);
        for (const [w, d, x, z] of [[Q, 0.05, 0, cz - Q / 2], [Q, 0.05, 0, cz + Q / 2], [0.05, Q, -Q / 2, cz], [0.05, Q, Q / 2, cz]] as const) bx(w, P, d, x, H + P / 2, z, tetoBranco); // poço acima do forro
        const ceu = new THREE.Mesh(new THREE.PlaneGeometry(Q, Q), vistaCeu); ceu.rotation.x = Math.PI / 2; ceu.position.set(0, H + P, cz); g.add(ceu);
        const ch = new THREE.Mesh(new THREE.PlaneGeometry(Q * 1.3, Q * 1.3), luzPintada("quadrado")); (ch.material as THREE.MeshBasicMaterial).opacity = K(1, 0.13); ch.rotation.x = -Math.PI / 2; ch.position.set(0, 0.008, cz); g.add(ch);
        const ra = new THREE.RectAreaLight(K(0xffffff, 0xfff4e4), K(8, 2.4), Q, Q); ra.position.set(0, H, cz); ra.lookAt(0, 0, cz); g.add(ra);
      } else if (est === "ripado") {
        // 09: vigas brancas atravessando o teto, com luz linear nos intervalos
        for (let z = -0.6; z > -C + 0.3; z -= 0.75) { bx(L - 2 * SANCA, 0.4, 0.12, 0, H - 0.2, z, branco); fita(L - 2 * SANCA - 0.4, 0.02, 0.05, 0, H - 0.03, z - 0.37); }
      } else if (est === "oculo") {
        // 10: óculo circular no teto, com anel de luz, e o disco fosco no piso
        const R = 1.6, P = 0.9, cz = -C / 2, furo = new THREE.Path(); furo.absarc(0, cz, R, 0, Math.PI * 2, true); forroFurado(g, L, C, H, furo);
        const cil = new THREE.Mesh(new THREE.CylinderGeometry(R, R, P, 64, 1, true), new THREE.MeshStandardMaterial({ color: K(0xeef0f2, 0xf2ecdf), roughness: 0.9, emissive: K(0x8c8e90, 0x959084), side: THREE.BackSide }));
        cil.position.set(0, H + P / 2, cz); g.add(cil); // poço fundo, acima do forro
        const ceu = new THREE.Mesh(new THREE.CircleGeometry(R, 64), vistaCeu); ceu.rotation.x = Math.PI / 2; ceu.position.set(0, H + P, cz); g.add(ceu);
        const anel = new THREE.Mesh(new THREE.TorusGeometry(R, 0.03, 8, 64), fitaLuz); anel.rotation.x = Math.PI / 2; anel.position.set(0, H + 0.12, -C / 2); g.add(anel);
        const disco = new THREE.Mesh(new THREE.CircleGeometry(R, 64), civ?.claro ?? new THREE.MeshStandardMaterial({ color: 0xc4c7cb, roughness: 0.6 })); disco.rotation.x = -Math.PI / 2; disco.position.set(0, 0.007, -C / 2); g.add(disco);
        const ch = new THREE.Mesh(new THREE.PlaneGeometry(R * 3, R * 3), luzPintada("disco")); (ch.material as THREE.MeshBasicMaterial).opacity = K(1, 0.13); ch.rotation.x = -Math.PI / 2; ch.position.set(0, 0.009, -C / 2); g.add(ch);
      } else if (est === "caixotoes") {
        // 11: teto em grelha 3×3 de caixotões fundos, cada um com luz própria; painéis discretos nas paredes
        const w = L - 2 * SANCA, d = C - 1;
        for (let k = 0; k <= 3; k++) { bx(0.25, 0.6, d, -w / 2 + (k * w) / 3, H - 0.3, -C / 2, branco); bx(w, 0.6, 0.25, 0, H - 0.3, -0.5 - (k * d) / 3, branco); }
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const ra = new THREE.RectAreaLight(K(0xf4f7ff, QUENTE), K(2, 0.9), w / 3 - 0.4, d / 3 - 0.4); ra.position.set(-w / 3 + a * w / 3, H - 0.05, -0.5 - d / 6 - (b * d) / 3); ra.lookAt(ra.position.x, 0, ra.position.z); g.add(ra); }
        const friso = civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x5d6166, roughness: 0.8 });
        for (const lado of [-1, 1]) for (let k = 1; k < 3; k++) { const z = -0.5 - (k * d) / 3; if (!naPorta(lado, z)) bx(0.02, H - 0.6, 0.04, lado * (L / 2 - 0.005), (H - 0.6) / 2, z, friso); }
      } else if (est === "plintos") {
        // 12: plintos monolíticos baixos, alturas variadas, com fita de luz recuada na base
        const pm = civ?.arenito ?? new THREE.MeshStandardMaterial({ color: 0x8e9297, roughness: 0.85, emissive: 0x3c3e41 });
        const P: [number, number, number, number][] = [[-2.2, 0.35, 1.6, 1.1], [-0.6, 0.45, 1.4, 0.9], [0.9, 1.5, 0.55, 0.55], [2.4, 1.1, 0.7, 0.7], [1.2, 0.6, 0.8, 0.8], [-1.6, 0.9, 0.6, 0.6]];
        const zs = [0.45, 0.62, 0.5, 0.36, 0.72, 0.28];
        P.forEach(([x, h, w, d], k) => { const z = -C * zs[k]; const b = bx(w, h - 0.06, d, x, (h + 0.06) / 2, z, pm); b.castShadow = true; bx(w - 0.08, 0.06, d - 0.08, x, 0.03, z, pm);
          fita(w - 0.06, 0.01, 0.02, x, 0.01, z + d / 2 - 0.05); fita(w - 0.06, 0.01, 0.02, x, 0.01, z - d / 2 + 0.05); fita(0.02, 0.01, d - 0.06, x + w / 2 - 0.05, 0.01, z); fita(0.02, 0.01, d - 0.06, x - w / 2 + 0.05, 0.01, z); bl.push([x, z, w / 2, d / 2]); });
      } else if (est === "nichos") {
        // 15: paredes grossas com nichos retangulares, luz escondida no alto de cada um (uma obra por nicho)
        const grosso = civ?.arenito ?? parede; // a parede grossa em outra pedra: o recuo do nicho se destaca
        const P = 0.4, NB = 0.7, NT = 3.1, NW = VAO - 1.1;
        for (const lado of [-1, 1]) {
          const x = lado * (L / 2 - P / 2); let z0 = 0;
          for (const z of obrasZ) {
            if (naPorta(lado, z, 1.2)) continue;
            const a = z + NW / 2, b = z - NW / 2;
            if (z0 - a > 0.01) bx(P, H, z0 - a, x, H / 2, (z0 + a) / 2, grosso);
            bx(P, NB, NW, x, NB / 2, z, grosso); bx(P, H - NT, NW, x, (H + NT) / 2, z, grosso);
            fita(0.04, 0.02, NW - 0.2, lado * (L / 2 - 0.08), NT - 0.03, z); z0 = b;
            bl.push([x, z, P / 2, NW / 2 + 0.6]);
          }
          if (z0 > -C && !(lado < 0 && pe !== null && pe > z0 - 4)) bx(P, H, z0 + C, x, H / 2, (z0 - C) / 2, grosso);
        }
        { const W = L * 0.55, P = 0.4, z = -C + P / 2; // fundo também grosso, com um nicho largo no centro
          bx(L, 0.7, P, 0, 0.35, z, grosso); bx(L, H - 2.9, P, 0, (H + 2.9) / 2, z, grosso);
          for (const sx of [-1, 1]) bx((L - W) / 2, 2.2, P, sx * (W / 2 + (L - W) / 4), 1.8, z, grosso);
          fita(W - 0.2, 0.02, 0.04, 0, 2.87, -C + 0.08); }
      } else if (est === "translucidas") {
        // 17: biombos de vidro jateado com perfil preto fino, em pé no meio da sala
        const vid = new THREE.MeshStandardMaterial({ color: K(0xdfe3e8, 0xf0ebe0), roughness: 0.25, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
        const preto = civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.5 });
        const biombo = (x: number, z: number, giro: number) => {
          const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = giro; g.add(b);
          for (const [sx, gi] of [[-0.6, 0.25], [0.6, -0.25]]) {
            const f = new THREE.Group(); f.position.x = sx; f.rotation.y = gi; b.add(f);
            const v = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.6), vid); v.position.y = 1.45; f.add(v);
            for (const [w, h, px, py] of [[1.2, 0.04, 0, 2.77], [1.2, 0.04, 0, 0.13], [0.04, 2.68, -0.6, 1.45], [0.04, 2.68, 0.6, 1.45]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), preto); m.position.set(px, py, 0); f.add(m); }
            for (const px of [-0.45, 0.45]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.45), preto); p.position.set(px, 0.02, 0); f.add(p); }
          }
          bl.push([x, z, 1.2, 0.5]);
        };
        biombo(1.6, -C * 0.3, 0.3); biombo(-1.4, -C * 0.55, -0.4); biombo(1.2, -C * 0.78, 0.15);
      } else if (est === "cubo") {
        // 16: bloco cúbico fechado em grafite no meio, com base iluminada: o visitante contorna para ver o resto
        const Q = 4.4, cz = -C / 2, cm = civ?.arenito ?? new THREE.MeshStandardMaterial({ color: 0x4a4e54, roughness: 0.8, emissive: 0x2a2d31 });
        const b = bx(Q, H - 0.1, Q, 0, (H + 0.1) / 2, cz, cm); b.castShadow = true; bx(Q - 0.12, 0.1, Q - 0.12, 0, 0.05, cz, cm);
        fita(Q - 0.1, 0.01, 0.02, 0, 0.01, cz + Q / 2 - 0.08); fita(Q - 0.1, 0.01, 0.02, 0, 0.01, cz - Q / 2 + 0.08); fita(0.02, 0.01, Q - 0.1, Q / 2 - 0.08, 0.01, cz); fita(0.02, 0.01, Q - 0.1, -Q / 2 + 0.08, 0.01, cz);
        bl.push([0, cz, Q / 2, Q / 2]);
        for (let k = 0; k < 4; k++) leao(g, Math.sin(k * Math.PI / 2) * Q / 2, 2.35, cz + Math.cos(k * Math.PI / 2) * Q / 2, 1.7, k * Math.PI / 2, 0.27); // um leão em cada face
      } else if (est === "espelho") {
        // 23: canaleta rasa de água escura contornando as paredes, com pontes de piso claro
        const agua = civ?.agua.superficie([]) ?? new THREE.MeshBasicMaterial({ color: 0x0b0c0e }), ponte = civ?.claro ?? new THREE.MeshStandardMaterial({ color: 0xd8dadd, roughness: 0.4 });
        const A = 1.0;
        for (const lado of [-1, 1]) {
          const x = lado * (L / 2 - A / 2);
          for (const [z0, z1] of (lado < 0 && pe !== null ? [[-0.2, pe + PORTA_L / 2 + 0.1], [pe - PORTA_L / 2 - 0.1, -C + 0.2]] : [[-0.2, -C + 0.2]])) {
            const w = new THREE.Mesh(new THREE.PlaneGeometry(A, z0 - z1), agua); w.rotation.x = -Math.PI / 2; w.position.set(x, 0.03, (z0 + z1) / 2); g.add(w);
          }
          fita(0.02, 0.02, C - 0.4, lado * (L / 2 - 0.02), 0.03, -C / 2);
          for (const z of obrasZ) if (!naPorta(lado, z, 0.6)) bx(A + 0.05, 0.08, 1.1, x, 0.04, z, ponte);
        }
        const w = new THREE.Mesh(new THREE.PlaneGeometry(L, A), agua); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.03, -C + A / 2); g.add(w); for (const x of [-2.6, 0, 2.6]) leao(g, x, 2.1, -C, x ? 0.9 : 1.2, 0, 0.035); // fonte: o leão jorra na canaleta
      } else if (est === "onda") {
        // EMPRESARIAL 1 (render do usuário): caixa branca de cantos curvos, forro claro com um RASGO EM "S" de claraboia
        // (luz do dia, vidro com montantes), sanca de luz QUENTE em volta de todo o forro, piso escuro de granilite
        // com juntas douradas (a mureta do fundo saiu a pedido do usuário, 22/12)
        const R = 1.8, quente = degradeQuente();
        // forro com o rasgo em S: centro x(u) e largura w(u) (afina nas pontas). A borda do forro SOBE EM CURVA (raio RF)
        // até as paredes do poço (POCO de altura), como no render: borda grossa, lisa e arredondada; lá em cima, o vidro
        // com montantes bem visíveis e o céu claro
        const z0 = -0.5, z1 = -C + 0.5, N = 140, RF = 0.38, POCO = 1.5, ARCO = 8;
        const cx = (u: number) => 0.24 * L * Math.cos(Math.PI * 1.45 * u + 0.15), larg = (u: number) => 0.45 + 1.45 * Math.pow(Math.sin(Math.PI * u), 0.6);
        const dcx = (u: number) => (cx(u + 1e-3) - cx(u - 1e-3)) / (2e-3 * (z1 - z0)); // dx/dz
        const zU = (u: number) => z0 + (z1 - z0) * u;
        // para cada lado: borda do vidro (x, z) e a normal para fora (no plano do forro)
        const bordas = [-1, 1].map((sd) => Array.from({ length: N + 1 }, (_, k) => { const u = k / N, d = dcx(u), n = Math.hypot(1, d);
          return { x: cx(u) + (sd * larg(u)) / 2, z: zU(u), nx: (sd * 1) / n, nz: (-sd * d) / n }; }));
        const furo = new THREE.Path(); const contorno = [...bordas[0], ...bordas[1].slice().reverse()].map((p) => [p.x + p.nx * RF, p.z + p.nz * RF]);
        furo.moveTo(contorno[0][0], contorno[0][1]); for (const [x, z] of contorno.slice(1)) furo.lineTo(x, z); furo.closePath();
        const sh = new THREE.Shape(); sh.moveTo(-L / 2, 0.1); sh.lineTo(L / 2, 0.1); sh.lineTo(L / 2, -C - 0.1); sh.lineTo(-L / 2, -C - 0.1); sh.closePath(); sh.holes.push(furo);
        const forro = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xf2efea, roughness: 0.95, emissive: 0xb4b0aa }));
        forro.rotation.x = Math.PI / 2; forro.position.y = H + 0.1; g.add(forro);
        // curva + parede do poço numa malha só (sombreado liso): mais clara para cima, onde bate o dia
        const pocoM = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
        const perfil: [number, number][] = []; // (afastamento para fora, altura)
        for (let a = 0; a <= ARCO; a++) { const t = (a / ARCO) * Math.PI / 2; perfil.push([RF - RF * Math.sin(t), RF - RF * Math.cos(t)]); }
        for (let a = 1; a <= 6; a++) perfil.push([0, RF + ((POCO - RF) * a) / 6]);
        // DEGRADÊ da luz do dia (como no render): embaixo, o mesmo tom quente do forro; subindo, clareia até o branco
        // levemente frio do vidro. O lado esquerdo do S fica um pouco na sombra; o direito recebe mais dia.
        const suave = (t: number) => t * t * (3 - 2 * t);
        const tom = (y: number, sd: number) => { const f = suave(Math.min(1, Math.pow(y / POCO, 0.7))), lado = sd < 0 ? 1 - 0.08 * Math.sin(Math.PI * f) : 1;
          const c = (0.6 + 0.4 * f) * lado; return [c * (1.02 - 0.03 * f), c * (1.0 - 0.01 * f), c * (0.96 + 0.05 * f)]; };
        const fita = (pts: typeof bordas[0], sd = 1) => {
          const pos: number[] = [], cor: number[] = [], idx: number[] = [], M = perfil.length;
          pts.forEach((p, k) => { for (const [d, y] of perfil) { pos.push(p.x + p.nx * d, H + y, p.z + p.nz * d); cor.push(...tom(y, sd).map((c) => Math.min(1, c))); }
            if (k) for (let j = 0; j < M - 1; j++) { const a0 = (k - 1) * M + j, b0 = k * M + j; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } });
          const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); geo.setIndex(idx);
          g.add(new THREE.Mesh(geo, pocoM));
        };
        fita(bordas[0], -1); fita(bordas[1], 1);
        for (const k of [0, N]) fita([bordas[0][k], bordas[1][k]].map((p, i) => ({ x: p.x, z: p.z, nx: 0, nz: k ? -1 : 1, _i: i }))); // pontas fechadas
        // céu claro lá em cima e o vidro: dois trilhos ao longo das bordas e montantes atravessados, cinza-alumínio
        g.add(domoDeCeu(DOMO.onda, 0, H + POCO, -C / 2)); // domo de céu nublado claro (luz suave, como no render)
        const alu = new THREE.MeshBasicMaterial({ color: 0x9aa3ab });
        for (const bd of bordas) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bd.map((p) => new THREE.Vector3(p.x - p.nx * 0.03, H + POCO - 0.04, p.z - p.nz * 0.03))), N, 0.03, 6), alu));
        for (let k = 5; k < N - 3; k += 7) { const u = k / N, m = new THREE.Mesh(new THREE.BoxGeometry(larg(u), 0.05, 0.04), alu);
          m.position.set(cx(u), H + POCO - 0.04, zU(u)); m.rotation.y = Math.atan(dcx(u)); g.add(m); }
        // (22/12) luz de REBOTE suave sob a aba esquerda do forro (tira a sombra escura e mostra a curva contínua do S)
        for (const u of [0.2, 0.5, 0.8]) { const xl = (cx(u) - larg(u) / 2 - RF - L / 2) / 2; if (xl > -1.2) continue;
          const lr = new THREE.PointLight(0xfff1e2, 2.2, 5.5, 1.8); lr.position.set(xl, H - 0.9, zU(u)); g.add(lr); }
        // luz do dia que desce pelo rasgo: mancha suave no piso, seguindo o S
        const dia = luzPintada("disco"); (dia as THREE.MeshBasicMaterial).opacity = 0.16;
        for (let k = 10; k < N; k += 14) { const u = k / N; const d = new THREE.Mesh(new THREE.PlaneGeometry(larg(u) * 1.6, 1.6), dia);
          d.rotation.x = -Math.PI / 2; d.position.set(cx(u), 0.012, zU(u)); d.renderOrder = 1; g.add(d); }
        // cantos curvos (o de trás à esquerda só se não houver saída ali)
        const cantos: [number, number, number][] = [[1, 1, 0], [-1, 1, 3 * Math.PI / 2], [1, -1, Math.PI / 2], ...(pe === null ? [[-1, -1, Math.PI] as [number, number, number]] : [])];
        const curvo = (sx: number, sz: number) => cantos.some(([a, b]) => a === sx && b === sz);
        for (const [sx, sz, t0] of cantos) {
          const ccx = sx * (L / 2 - R), ccz = sz > 0 ? -R : -C + R;
          const w = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 40, 1, true, t0, Math.PI / 2), paredeOnda); w.position.set(ccx, H / 2, ccz); w.receiveShadow = true; g.add(w);
          const gl = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.01, R - 0.01, 1.7, 40, 1, true, t0, Math.PI / 2), quente); gl.position.set(ccx, H - 0.85, ccz); g.add(gl);
          curvas.set(g, [...(curvas.get(g) ?? []), [ccx, ccz, sx, sz, R]]);
        }
        // sanca quente nas paredes retas: fita escondida + o brilho que desce pela parede
        const brilhoParede = (x: number, z: number, comp: number, giro: number) => {
          if (comp < 0.05) return;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(comp, 1.7), quente); m.position.set(x, H - 0.85, z); m.rotation.y = giro; g.add(m);
          const f = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.02, 0.03), fitaQuente); f.position.set(x, H - 0.03, z); f.rotation.y = giro; g.add(f);
        };
        for (const lado of [-1, 1]) {
          const za = curvo(lado, 1) ? -R : 0, zb = curvo(lado, -1) ? -C + R : -C, xw = lado * (L / 2 - 0.015), giro = -lado * Math.PI / 2;
          if (lado < 0 && pe !== null) { brilhoParede(xw, (za + pe + PORTA_L / 2) / 2, za - (pe + PORTA_L / 2), giro); brilhoParede(xw, (pe - PORTA_L / 2 + zb) / 2, pe - PORTA_L / 2 - zb, giro); }
          else brilhoParede(xw, (za + zb) / 2, za - zb, giro);
        }
        { const xa = curvo(-1, -1) ? -L / 2 + R : -L / 2, xb = L / 2 - R; brilhoParede((xa + xb) / 2, -C + 0.015, xb - xa, 0); }
        for (const sx of [-1, 1]) { const xa = PORTA_L / 2, xb = L / 2 - R; brilhoParede(sx * (xa + xb) / 2, -0.015, xb - xa, Math.PI); }
        // rodapé recuado escuro (a parede parece flutuar sobre o piso)
        for (const lado of [-1, 1]) bx(0.02, 0.04, C - 2 * R, lado * (L / 2 - 0.005), 0.02, -C / 2, grafite);
      } else if (est === "shed") {
        // 25 (fiel ao render): dentes de serra ao comprido. Cada dente: vidro INCLINADO à esquerda (com caixilhos
        // atravessados) + plano branco que desce para a direita. A luz entra pelo vidro e cai em diagonal para a direita.
        // posição dos vidros como no render: vidro 1 perto da parede esquerda, viga branca estreita, vidro 2 no meio, plano largo até a direita
        const h = 1.5, gx = 0.12 * L, xs = [-0.42 * L, -0.08 * L], fim = [xs[1], L / 2 - SANCA];
        ceu360(g, ceuAnime, C);
        // céu de lado: um forro de nuvens bem alto, visto pelos vidros (sem esticar); a parte de baixo da foto (horizonte) fica à esquerda
        const cvA = document.createElement("canvas"); cvA.width = cvA.height = 256; const ca = cvA.getContext("2d")!;
        const gr = ca.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0.7, "#fff"); gr.addColorStop(0.95, "#000"); ca.fillStyle = gr; ca.fillRect(0, 0, 256, 256);
        const forroCeu = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshBasicMaterial({ map: ceuAnimeLado, alphaMap: new THREE.CanvasTexture(cvA), transparent: true, depthWrite: false, fog: false }));
        forroCeu.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)));
        forroCeu.position.set(0, 1.6 + 25, -C / 2); forroCeu.renderOrder = -1; g.add(forroCeu);
        const pin = new THREE.MeshBasicMaterial({ color: K(0xe9ebee, 0xefe8da), side: THREE.DoubleSide }); // branco iluminado pelo dia
        const pinG = new THREE.MeshBasicMaterial({ color: K(0xffffff, 0xfff4e2), vertexColors: true, side: THREE.DoubleSide });
        const vidro = new THREE.MeshBasicMaterial({ color: 0xdfe8f2, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
        const perfil = civ?.latao ?? new THREE.MeshBasicMaterial({ color: 0x5c6066 });                                  // perfis finos cinza-escuro
        const oitao = civ ? pedraEmMetros(civ.parede.map!, 0xfffaf2, 0.5) : parede.clone(); oitao.side = THREE.DoubleSide;                                     // triângulo do alto = parede
        const quad = (p: THREE.Vector3[], m: THREE.Material, uv?: number[]) => { const q = new THREE.BufferGeometry().setFromPoints(p);
          q.setIndex([0, 1, 2, 0, 2, 3]); if (uv) q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.computeVertexNormals(); const me = new THREE.Mesh(q, m); g.add(me); return me; };
        const cvB = document.createElement("canvas"); cvB.width = cvB.height = 64; const cb = cvB.getContext("2d")!; cb.fillStyle = K("#4a4e54", "#d9b368"); cb.fillRect(0, 0, 64, 4);
        const barras = new THREE.CanvasTexture(cvB); barras.wrapS = barras.wrapT = THREE.RepeatWrapping;
        const caixilhos = new THREE.MeshBasicMaterial({ map: barras, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
        const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), R = C / 0.55;
        quad([V(-L / 2 + SANCA, H, 0), V(xs[0], H, 0), V(xs[0], H, -C), V(-L / 2 + SANCA, H, -C)], pin);                 // faixa lisa até o 1º vidro
        for (let k = 0; k < 2; k++) {
          const x0 = xs[k], x1 = fim[k], xt = x0 + gx;
          const z0 = 0.05, z1 = -C - 0.05;                                                                      // até os triângulos das pontas (sem fresta)
          quad([V(x0, H, z1), V(xt, H + h, z1), V(xt, H + h, z0), V(x0, H, z0)], vidro);                                     // vidro inclinado
          quad([V(x0, H - 0.005, z0), V(xt, H + h - 0.005, z0), V(xt, H + h - 0.005, z1), V(x0, H - 0.005, z1)], caixilhos, [0, 0, 1, 0, 1, R, 0, R]);
          const pl = quad([V(xt, H + h, z0), V(x1, H, z0), V(x1, H, z1), V(xt, H + h, z1)], pinG);                         // plano branco
          pl.geometry.setAttribute("color", new THREE.Float32BufferAttribute([0.96, 0.96, 0.97, 0.5, 0.51, 0.53, 0.5, 0.51, 0.53, 0.96, 0.96, 0.97], 3)); // claro no alto, sombra embaixo
          bx(0.035, 0.035, C, x0, H, -C / 2, perfil); bx(0.035, 0.035, C, xt, H + h, -C / 2, perfil);
          for (const zf of [z0, z1]) { const tri = new THREE.Shape(); tri.moveTo(x0, H); tri.lineTo(x1, H); tri.lineTo(xt, H + h); tri.closePath();
            const t = new THREE.Mesh(new THREE.ShapeGeometry(tri), oitao); t.position.z = zf; g.add(t); }      // triângulo = a própria parede subindo
        }
        // a luz do dia pintada na parede do fundo e no piso (um quadro do tamanho de cada superfície, somado à luz da sala)
        const pinta = (w: number, hh: number, desenha: (cx: CanvasRenderingContext2D, W: number, HH: number) => void, borra = 3) => {
          const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round(512 * hh / w); const cx = cv.getContext("2d")!;
          cx.filter = `blur(${borra}px)`; desenha(cx, cv.width, cv.height); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
          return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: K(1, 0.4), blending: THREE.AdditiveBlending, depthWrite: false }); };
        // parede: cada faixa nasce logo abaixo do seu vidro (já no triângulo do alto da parede) e desce para a direita
        const Ht = H + h;
        const luzParede = new THREE.Mesh(new THREE.PlaneGeometry(L, Ht), pinta(L, Ht, (cx, W, HH) => {
          const px = (x: number) => ((x + L / 2) / L) * W, py = (y: number) => ((Ht - y) / Ht) * HH, dx = 0.43 * L / H, wb = 0.22 * L;
          cx.beginPath(); cx.rect(0, py(H), W, HH);                                                       // só na parede e nos triângulos
          for (let k = 0; k < 2; k++) { cx.moveTo(px(xs[k]), py(H)); cx.lineTo(px(xs[k] + gx), py(H + h)); cx.lineTo(px(fim[k]), py(H)); cx.closePath(); }
          cx.clip();
          for (const x0 of xs) {
            const a0 = x0 + 0.03 * L, borda = (y: number) => px(a0 + dx * (H - y));                       // borda esquerda da faixa na altura y
            cx.fillStyle = "rgba(255,251,242,0.14)"; cx.beginPath();                                       // faixa inteira, fraca
            cx.moveTo(borda(Ht), py(Ht)); cx.lineTo(borda(Ht) + px(wb) - px(0), py(Ht)); cx.lineTo(borda(0) + px(wb) - px(0), py(0)); cx.lineTo(borda(0), py(0)); cx.fill();
            for (let y1 = Ht; y1 > 0; y1 -= 0.36) {                                                        // listras dos caixilhos, inclinadas
              const y2 = Math.max(0, y1 - 0.25), inc = 0.05 * HH, w = px(wb) - px(0); cx.fillStyle = "rgba(255,251,242,0.72)"; cx.beginPath();
              cx.moveTo(borda(y1), py(y1)); cx.lineTo(borda(y1) + w, py(y1) + inc); cx.lineTo(borda(y2) + w, py(y2) + inc); cx.lineTo(borda(y2), py(y2)); cx.fill(); }
          }
        }, 7));
        luzParede.position.set(0, Ht / 2, -C + 0.012); g.add(luzParede);
        // piso: mancha clara do lado direito, saindo da parede do fundo para a frente, com as listras dos caixilhos atravessadas
        const chao = new THREE.Mesh(new THREE.PlaneGeometry(L, C), pinta(L, C, (cx, W, HH) => {
          const px = (x: number) => ((x + L / 2) / L) * W, pz = (d: number) => (d / C) * HH; // d: distância da parede do fundo
          for (const [xa, xb, ate, a] of [[0.03 * L, 0.48 * L, Math.min(0.45 * C, 5), 0.6], [-0.17 * L, 0.0 * L, Math.min(0.28 * C, 3), 0.22]] as const)
            for (let d = 0.08; d < ate; d += 0.52) { const f = 1 - d / ate, sx = 0;
              cx.fillStyle = `rgba(255,251,242,${a * (0.35 + 0.65 * f)})`; cx.fillRect(px(xa + sx), pz(d), px(xb) - px(xa), pz(0.32)); }
        }, 2));
        for (const lado of [-1, 1]) fita(0.03, 0.03, C - 0.1, lado * (L / 2 - 0.04), H - 0.06, -C / 2);  // linha de LED no alto das paredes
        chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0.009, -C / 2); chao.renderOrder = 1; g.add(chao); // depois do véu do piso
      } else if (est === "noturna") {
        // 27: encerramento: paredes cinza-chumbo, piso escuro espelhado, teto de vidro em grelha para o céu de nebulosas
        const caix = civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.5, metalness: 0.5 });
        for (let k = 0; k <= 4; k++) bx(0.08, 0.12, C, -L / 2 + (k * L) / 4, H, -C / 2, caix);
        for (let z = 0; z >= -C; z -= C / 4) bx(L, 0.12, 0.08, 0, H, z, caix);
        bx(L, 0.5, 0.6, 0, H + 0.25, -0.3, caix); bx(L, 0.5, 0.6, 0, H + 0.25, -C + 0.3, caix);
        ceu360(g, ceuNebulosa, C);
        for (const lado of [-1, 1]) fita(0.04, 0.02, C - 0.2, lado * (L / 2 - 0.05), 0.02, -C / 2);
      } else if (est === "arcadas") {
        // 20: duas fileiras de pórticos facetados (pilar + arco chanfrado até a parede): nave central e galerias laterais
        const PX = L / 2 - 2.6, PW = 0.55, AB = 2.85, CH = 0.6; // pilar da nave, abertura até a parede, altura do arco, chanfro
        for (const lado of [-1, 1]) for (let z = -2; z > -C + 1; z -= VAO) {
          if (naPorta(lado, z, 1)) continue;
          const xa = PX - PW / 2, xb = L / 2, o0 = PX + PW / 2, o1 = L / 2 - 0.35; // pórtico de xa até a parede; vão de o0 a o1
          const sh = new THREE.Shape(); sh.moveTo(xa, 0); sh.lineTo(xb, 0); sh.lineTo(xb, H); sh.lineTo(xa, H); sh.closePath();
          const v = new THREE.Path(); v.moveTo(o0, 0); v.lineTo(o0, AB - CH); v.lineTo(o0 + CH, AB); v.lineTo(o1 - CH, AB); v.lineTo(o1, AB - CH); v.lineTo(o1, 0); v.closePath(); sh.holes.push(v);
          const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: PW, bevelEnabled: false }), civ?.arenito ?? parede);
          m.position.set(0, 0, z - PW / 2); if (lado < 0) m.scale.x = -1; m.castShadow = m.receiveShadow = true; g.add(m); leao(g, lado * (o0 + o1) / 2, (AB + H) / 2, z + PW / 2, 1); // leão no alto do arco
          bl.push([lado * PX, z, PW / 2, PW / 2]); bl.push([lado * (L / 2 - 0.17), z, 0.17, PW / 2]);
        }
      }
    };
    const construirSala = (g: THREE.Group, est: EstiloSala, L: number, C: number, portaEsqZ: number | null, portaDirZ: number | null, portaFrente: boolean, esc: Escada = null) => {
      const forma = ehForma(est) ? est : null;
      // piso: planta da sala (ou o retângulo) com o recorte das escadas
      const contorno = forma || esc ? pisoComEscadas(forma ? planta(forma) : retangulo(L, C), C, !!esc?.frente, !!esc?.fundo) : null;
      const geoPiso = () => { if (!contorno) return new THREE.PlaneGeometry(L, C);
        const sh = new THREE.Shape(); sh.moveTo(contorno[0][0], -contorno[0][1]); for (const [x, z] of contorno.slice(1)) sh.lineTo(x, -z); sh.closePath();
        return new THREE.ShapeGeometry(sh); };
      const bx = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); return b; };
      const pw = est === "noturna" ? paredeNoite : est === "onda" ? paredeOnda : parede; // a última sala inverte a luz: paredes cinza-chumbo
      const brilho = est === "shed"; // shed: piso claro e brilhante como no render (reflexo mais nítido e mais forte)
      const espelho = new Reflector(geoPiso(), est === "onda" || forma ? { textureWidth: 384, textureHeight: 768, color: 0x77777a } : brilho ? { textureWidth: 384, textureHeight: 768, color: 0xb4b5b7 } : { textureWidth: 192, textureHeight: 384, color: 0x8a8b8c } /* baixa resolução = reflexo esfumado */);
      espelho.rotation.x = -Math.PI / 2; espelho.position.set(0, 0, contorno ? 0 : -C / 2); g.add(espelho);
      const onda = est === "onda" || !!forma; // Empresarial: granilite escuro polido (reflexo forte, como no render)
      if (onda && !contorno) { granilite.repeat.set(L / 3, C / 3); granilite.offset.set(0.5, 0); }
      const veu = new THREE.Mesh(geoPiso(), civ && est !== "noturna" ? pedraEmMetros(civ.marmore, 0xffffff, 0.27, { roughness: 0.3, transparent: true, opacity: brilho ? 0.7 : 0.84 }, PLACA.piso) : new THREE.MeshStandardMaterial({ color: est === "noturna" ? K(0x0c0d0f, 0x17130f) : onda ? 0xffffff : 0xd4d5d6, map: onda ? (contorno ? graniliteM : granilite) : null, roughness: 0.35, transparent: true, opacity: est === "noturna" ? 0.6 : brilho ? 0.6 : onda ? 0.72 : 0.9, emissive: brilho ? 0x5a5c5f : 0x000000 }));
      veu.rotation.x = -Math.PI / 2; veu.position.set(0, 0.003, contorno ? 0 : -C / 2); veu.receiveShadow = true; g.add(veu);
      if (esc) construirEscadas(g, C, esc);
      if (esc) { // (22/12) ORIENTAÇÃO 360°: filete de latão no piso logo depois da entrada, de parede a parede, e um curto no eixo apontando o fundo
        const z0 = esc.frente ? -ESCADA.RUN - 0.25 : -0.35, latao = ouro();
        let x0 = -L / 2 + 0.2, x1 = L / 2 - 0.2;
        if (forma) { const pl = planta(forma), xs: number[] = []; pl.forEach((a, i) => { const b = pl[(i + 1) % pl.length]; if ((a[1] - z0) * (b[1] - z0) < 0) xs.push(a[0] + ((z0 - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
          if (xs.length >= 2) { x0 = Math.min(...xs) + 0.2; x1 = Math.max(...xs) - 0.2; } }
        bx(x1 - x0, 0.004, 0.025, (x0 + x1) / 2, 0.007, z0, latao);
        bx(0.018, 0.004, 1.4, 0, 0.007, z0 - 0.7, latao);
      }
      if (est === "vidro") {
        // teto de concreto com trilhos escuros de spots, ao comprido
        // aletas transversais curtas: marcam o ritmo da caminhada
        for (let az = -1; az > -C + 0.5; az -= 1.2) bx(L * 0.55, 0.22, 0.06, 0, ALT + SANCA_ALT - 0.11, az, branco);
      } else if (est === "divisoria") {
        // parede no meio da sala, de lado a lado, com um vão grande no centro; teto liso com fitas de luz
        const w = (L - DIV_VAO) / 2, Hh = ALT + SANCA_ALT;
        // monólitos em grafite mais escuro, com recuo iluminado na base (parecem flutuar); trilhos pretos curtos só sobre eles
        const mono = civ?.arenito ?? new THREE.MeshStandardMaterial({ color: 0x52565b, roughness: 0.85, emissive: 0x26282b });
        for (const sx of [-1, 1]) {
          const d = bx(w, Hh - 0.08, 0.3, sx * (DIV_VAO / 2 + w / 2), (Hh + 0.08) / 2, -C / 2, mono); d.castShadow = true; for (const f of [0, 1]) leao(g, sx * 2.8, 2.3, -C / 2 + (f ? -0.15 : 0.15), 1.2, f * Math.PI, 0.37);
          bx(w - 0.1, 0.08, 0.2, sx * (DIV_VAO / 2 + w / 2), 0.04, -C / 2, mono);
          for (const fz of [-0.16, 0.16]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.02, 0.03), fitaLuz); f.position.set(sx * (DIV_VAO / 2 + w / 2), 0.012, -C / 2 + fz); g.add(f); }
          for (const fz of [-0.9, 0.9]) bx(w * 0.8, 0.05, 0.05, sx * (DIV_VAO / 2 + w / 2), Hh - 0.15, -C / 2 + fz, grafite);
        }
      } else if (est === "pilares") {
        // teto liso branco com fitas de luz compridas; duas fileiras de pilares finos, entre as obras
        const fitaM = new THREE.MeshBasicMaterial({ color: K(0xfbfdff, 0xfff0d8) });
        for (const fx of [-L / 2 + 1.2, -L / 6, L / 6, L / 2 - 1.2]) {
          const f = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, C - 1.5), fitaM); f.position.set(fx, ALT + SANCA_ALT - 0.02, -C / 2); g.add(f);
        }
        const pm = civ?.parede ?? new THREE.MeshStandardMaterial({ color: 0xeceef0, roughness: 0.8 });
        for (const px of [-L / 2 + PILAR_DA_PAREDE, L / 2 - PILAR_DA_PAREDE]) for (let pz = -2; pz > -C + 1; pz -= 4) {
          const pi = bx(PILAR, ALT + SANCA_ALT, PILAR, px, (ALT + SANCA_ALT) / 2, pz, pm); pi.castShadow = true;
          // base e capitel em metal grafite + quinas escuras: o pilar se destaca da parede
          for (const y of [0.1, ALT + SANCA_ALT - 0.1]) bx(PILAR + 0.06, 0.2, PILAR + 0.06, px, y, pz, grafite);
          for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.04, ALT + SANCA_ALT, 0.04, px + qx * PILAR / 2, (ALT + SANCA_ALT) / 2, pz + qz * PILAR / 2, grafite);
        }
      } else if (est === "lisa") {
        // teto liso, com fileiras de spots pequenos embutidos
        const dl = new THREE.MeshBasicMaterial({ color: 0xffffff });
        for (const sx of [-L / 4, L / 4]) for (let zz = -1.5; zz > -C + 0.5; zz -= 2.5) {
          const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), dl); d.rotation.x = Math.PI / 2; d.position.set(sx, ALT + SANCA_ALT - 0.01, zz); g.add(d);
        }
      } else if (est === "sanca") bx(L - 2 * SANCA, 0.3, C, 0, ALT + 0.15, -C / 2, tetoM); // teto rebaixado (as laterais dele fecham a sanca)
      else if (est === "claraboia") {
        // CLARABOIA no meio do teto, de ponta a ponta: poço de luz do dia + trilhos de spots nas bordas
        const CL = 2.6, PO = 0.7, lat = (L - 2 * SANCA - CL) / 2;
        for (const sx of [-1, 1]) {
          bx(lat, 0.3, C, sx * (CL / 2 + lat / 2), ALT + 0.15, -C / 2, tetoM);
          bx(0.06, PO, C, sx * (CL / 2 + 0.03), ALT + PO / 2, -C / 2, new THREE.MeshStandardMaterial({ color: K(0xeef0f2, 0xf2ecdf), roughness: 0.9 })); // paredes do poço
          bx(0.05, 0.05, C - 0.4, sx * (CL / 2 + 0.12), ALT - 0.03, -C / 2, civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.5 })); // trilho
        }
        const ceu = new THREE.Mesh(new THREE.PlaneGeometry(CL, C), vistaCeu);
        ceu.rotation.x = Math.PI / 2; ceu.position.set(0, ALT + PO, -C / 2); g.add(ceu);
      }
      if (est !== "noturna" && est !== "shed" && est !== "zenital" && est !== "oculo" && est !== "onda" && !forma) for (const [w, x] of est === "claraboia" ? [[L / 2 - 1.36, -(L / 4 + 0.68)], [L / 2 - 1.36, L / 4 + 0.68]] : [[L, 0]]) /* na claraboia, o poço fica livre até o céu */ bx(w, 0.1, C, x, ALT + SANCA_ALT + 0.05, -C / 2, est === "vidro" ? new THREE.MeshStandardMaterial({ color: K(0xa8a39b, 0xd9cfbd), roughness: 0.95, emissive: K(0x504c46, 0x7d7465) }) : est !== "sanca" && est !== "claraboia" ? new THREE.MeshStandardMaterial({ color: K(0xe4e6e8, 0xece6da), emissive: K(0x9a9c9e, 0xb8b1a3), roughness: 0.9 }) : tetoM); // fundo da sanca (na lisa: teto branco)
      const H = ALT + SANCA_ALT;
      if (!forma) { // salas de planta própria (Empresarial) fazem as paredes delas
      // parede direita inteira; esquerda com vão (se houver)
      for (const [lado, pz] of [[-1, portaEsqZ], [1, portaDirZ]] as [number, number | null][]) {
        const xp = lado * (L / 2 + 0.05);
        // janelas: as paredes laterais têm claraboias redondas (buracos para fora, a paisagem 360 aparece por eles)
        const furos = est !== "janelas" ? [] : (() => { const f: number[] = []; for (let zz = -2; zz > -C + 1; zz -= 4.5)
          if (!(lado < 0 && pz !== null && Math.abs(zz - pz) < PORTA_L / 2 + 0.6)) f.push(zz); return f; })();
        const bxp = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
          const za = z + d / 2, zb = z - d / 2, dentro = furos.filter((f) => f < za - 0.5 && f > zb + 0.5);
          if (!dentro.length) return bx(w, h, d, x, y, z, m);
          const sh = new THREE.Shape(); sh.moveTo(zb, 0); sh.lineTo(za, 0); sh.lineTo(za, h); sh.lineTo(zb, h); sh.closePath();
          for (const f of dentro) { const c = new THREE.Path(); c.absarc(f, 2.1, 0.75, 0, Math.PI * 2, true); sh.holes.push(c); }
          const geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 40 });
          const me = new THREE.Mesh(geo, m); me.rotation.y = -Math.PI / 2; me.position.set(x + w / 2, 0, 0); me.receiveShadow = true; g.add(me);
          for (const f of dentro) { // aro escuro em volta de cada claraboia
            const aro = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 4, 64), civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x3f4246, roughness: 0.4, metalness: 0.6 }));
            aro.rotation.y = Math.PI / 2; aro.position.set(x - Math.sign(x) * 0.06, 2.1, f); g.add(aro); }
        };
        if (est === "vidro" && lado > 0) { vidraca(g, L, C, H); continue; } // vidro na lateral direita (à esquerda ficam a porta e as obras)
        if (pz === null) { bxp(0.1, H, C, xp, H / 2, -C / 2, pw); continue; }
        const z1 = pz + PORTA_L / 2, z2 = pz - PORTA_L / 2;
        bxp(0.1, H, -z1, xp, H / 2, z1 / 2, pw); // da entrada até a porta (só um vão, do chão ao teto)
        bxp(0.1, H, z2 + C, xp, H / 2, (z2 - C) / 2, pw); // da porta até o fundo
      }
      if (est === "oceano") {
        // 26: parede do fundo toda de vidro, sem pilares, aberta para o mar no crepúsculo
        for (const x of [-L / 6, L / 6]) bx(0.03, H, 0.04, x, H / 2, -C - 0.05, grafite);
        for (const [w, x] of [[L, 0]] as const) { bx(w, 0.05, 0.08, x, 0.025, -C - 0.05, grafite); bx(w, 0.05, 0.08, x, H - 0.025, -C - 0.05, grafite); }
        ceu360(g, ceuMar, C, 0, civ ? materialDoMar(ceuMar, civ.agua.tempo) : undefined); // mar em movimento
      } else if (est === "fenda") {
        // 24: rasgo horizontal estreito (5:1) na altura dos olhos, de quase toda a parede do fundo: montanhas nevadas
        const FL = L - 1.6, FA = FL / 5 > 1.2 ? 1.2 : FL / 5, y0 = OLHO - FA / 2;
        bx(L, y0, 0.3, 0, y0 / 2, -C - 0.05, pw); bx(L, H - y0 - FA, 0.3, 0, (H + y0 + FA) / 2, -C - 0.05, pw);
        for (const sx of [-1, 1]) bx((L - FL) / 2, FA, 0.3, sx * (FL / 2 + (L - FL) / 4), y0 + FA / 2, -C - 0.05, pw);
        for (const [w, h, y] of [[FL, 0.03, y0], [FL, 0.03, y0 + FA]] as const) bx(w, h, 0.32, 0, y, -C - 0.05, grafite);
        ceu360(g, ceuMontanhas, C, 13); // desce o céu: pela fenda aparecem as montanhas, não só nuvem
      } else if (est !== "janelas") bx(L, H, 0.1, 0, H / 2, -C - 0.05, pw); // parede do fundo
      else {
        // fundo: mureta baixa + faixa de vidro de lado a lado, com montantes; lá fora, céu claro
        bx(L, 0.9, 0.15, 0, 0.45, -C - 0.05, pw);
        bx(L, 0.25, 0.15, 0, H - 0.125, -C - 0.05, pw);
        const caixilho = civ?.latao ?? new THREE.MeshStandardMaterial({ color: 0x3f4246, roughness: 0.4, metalness: 0.6 }); // cinza-chumbo
        for (let k = 0; k <= 6; k++) bx(0.06, H - 1.15, 0.12, -L / 2 + (k * L) / 6, 0.9 + (H - 1.15) / 2, -C - 0.05, caixilho);
        bx(L, 0.05, 0.12, 0, 2.2, -C - 0.05, caixilho);
        // paisagem 360 (bosque das fadas) em volta da sala: de qualquer ângulo, sem sobra, com chão de verdade lá fora
        const esf = new THREE.Mesh(new THREE.SphereGeometry(60, 64, 32), new THREE.MeshBasicMaterial({ map: paisagemJanelas, side: THREE.BackSide, fog: false }));
        esf.scale.x = -1; esf.position.set(0, 1.6, -C / 2); g.add(esf);
      }
      if (!portaFrente) bx(L, H, 0.1, 0, H / 2, 0.05, pw);
      else {
        const w = (L - PORTA_L) / 2;
        for (const sx of [-1, 1]) bx(w, H, 0.1, sx * (PORTA_L / 2 + w / 2), H / 2, 0.05, pw);
      }
      }
      // LUZ PADRÃO (igual em todas as salas e corredores): luz de área que lava cada parede de cima para baixo
      for (const lado of [-1, 1]) {
        if (est === "sanca" || est === "claraboia") { // fita de luz escondida no rasgo da sanca
          const fita = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, C), new THREE.MeshBasicMaterial({ color: K(0xf7f9ff, QUENTE) }));
          fita.position.set(lado * (L / 2 - SANCA * 0.7), H - 0.02, -C / 2); g.add(fita);
        }
        if (est === "trevo") { // parede curva: a luz comprida encostada na lateral cortava a alcova com uma linha reta; aqui ela fica no meio de cada pétala
          const lt = new THREE.RectAreaLight(0xf4f7ff, 5, 2, 2); lt.position.set(lado * (L / 2 - 3.9), H - 0.05, -3.9); lt.lookAt(lado * (L / 2 - 3.9), 0, -3.9); g.add(lt); continue;
        }
        const ra = new THREE.RectAreaLight(est === "onda" ? 0xffe6c8 : K(0xf4f7ff, QUENTE), K(6, 3.6), C, SANCA * 0.8); // onda: luz quente da sanca
        ra.position.set(lado * (L / 2 - SANCA / 2), H - 0.05, -C / 2); ra.lookAt(lado * (L / 2 - SANCA / 2), 0, -C / 2);
        ra.rotateZ(Math.PI / 2); g.add(ra);
      }
      if (forma) { const bl: [number, number, number, number][] = []; blocos.set(g, bl);
        construirForma(g, forma, { H, parede: paredeOnda, quente: degradeQuente, fitaQuente, grafite, luzDia: () => luzPintada("disco"), paisagem, bl }); }
      else detalhes(g, est, L, C, portaEsqZ, bx);
      return espelho;
    };
    // salas em sequência: a 1ª na origem; no fundo de cada uma, SEMPRE uma saída à esquerda (só um vão), que dá no
    // VÃO DO CENTRO da parede de entrada da sala seguinte (ela vira à esquerda). Se a sala seguinte fosse bater numa
    // sala já feita, um corredor liso (com uma curva) afasta as duas.
    type Sala = { esc: Escada; planta: [number, number][] | null; tronco?: THREE.Vector2; canteiro?: number; espelho: Reflector | null; g: THREE.Group; est: EstiloSala; L: number; VAO: number; C: number; pe: number | null; pd: number | null; frente: boolean; ordem: ObraNoCorredor[] };
    const salas: Sala[] = [];
    const corredores: { g: THREE.Group; len: number; para: number; /** Tributário: a escada na rocha. a, b: quanto a porta de baixo e a de cima estão abertas (0 a 1) */ fora?: { a: number; b: number; pronta: boolean; /** a sala seguinte fica um andar acima (senão, ao lado, no mesmo andar) */ sobe: boolean } }[] = [];
    const caixaDe = (g: THREE.Group, L: number, C: number) => {
      g.updateWorldMatrix(true, false); const bb = new THREE.Box3();
      for (const [x, z] of [[-L / 2 - 0.1, 0.1], [L / 2 + 0.1, 0.1], [-L / 2 - 0.1, -C - 0.1], [L / 2 + 0.1, -C - 0.1]]) bb.expandByPoint(g.localToWorld(new THREE.Vector3(x, 0, z)));
      return bb.expandByVector(new THREE.Vector3(-0.15, 0, -0.15)); // só no chão (x, z)
    };
    // piso que reflete: um espelho nunca redesenha a sala dentro do outro, e o da sala vizinha se atualiza a cada 3 quadros
    let refletindo = false, conta = 0, aquiE = -1;
    const semReflexo: THREE.Object3D[] = []; // o jardim lá fora (900 mil triângulos) não é desenhado de novo no brilho do piso
    const espelhoLeve = (e: Reflector, i: number) => { const f = e.onBeforeRender; let fez = false;
      e.onBeforeRender = function (...a) { if (refletindo || (fez && i !== aquiE && (conta + i) % 3)) return; refletindo = fez = true; const fora = semReflexo.filter((o) => o.visible); for (const o of fora) o.visible = false; try { f.apply(this, a); } finally { refletindo = false; for (const o of fora) o.visible = true; } }; };
    const ocupadas: THREE.Box3[] = [];
    const construirCorredor = (g: THREE.Group, len: number, clara = false) => {
      // corredor: entra em z = 0, segue até -len; a saída fica na lateral direita, no fim
      if (clara) { corredorNogueira(g, len, PORTA_L, madeira()); return; }
      const W = PORTA_L, H = ALT + SANCA_ALT;
      const bx = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); };
      // mesmíssima arquitetura das salas: piso com reflexo esfumado + véu, mesmas paredes e teto; sem holofotes
      const espelho = new Reflector(new THREE.PlaneGeometry(W + 0.2, len), { textureWidth: 192, textureHeight: 384, color: 0x8a8b8c } /* piso padrão */);
      espelho.rotation.x = -Math.PI / 2; espelho.position.set(0, 0, -len / 2); g.add(espelho);
      const veu = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.2, len), civ ? pedraEmMetros(civ.marmore, 0xffffff, 0.27, { roughness: 0.3, transparent: true, opacity: 0.84 }, PLACA.piso) : new THREE.MeshStandardMaterial({ color: 0xd4d5d6, roughness: 0.35, transparent: true, opacity: 0.9 }));
      veu.rotation.x = -Math.PI / 2; veu.position.set(0, 0.003, -len / 2); g.add(veu);
      bx(W + 0.2, 0.1, len, 0, H + 0.05, -len / 2, tetoM); // fundo da sanca
      bx(W + 0.2 - 2 * SANCA, 0.3, len, 0, ALT + 0.15, -len / 2, tetoM); // teto rebaixado: as laterais formam a sanca
      for (const lado of [-1, 1]) { // fita de luz escondida na sanca, de ponta a ponta, lavando a parede
        const fita = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, len), new THREE.MeshBasicMaterial({ color: K(0xf7f9ff, QUENTE) }));
        fita.position.set(lado * (W / 2 - SANCA * 0.7), H - 0.02, -len / 2); g.add(fita);
        const ra = new THREE.RectAreaLight(K(0xf4f7ff, QUENTE), K(6, 3.6), len, SANCA * 0.8);
        ra.position.set(lado * (W / 2 - SANCA / 2), H - 0.05, -len / 2); ra.lookAt(lado * (W / 2 - SANCA / 2), 0, -len / 2); ra.rotateZ(Math.PI / 2); g.add(ra);
      }
      bx(0.1, H, len, -W / 2 - 0.05, H / 2, -len / 2, parede);
      bx(0.1, H, len - W, W / 2 + 0.05, H / 2, -(len - W) / 2, parede);
      bx(W + 0.2, H, 0.1, 0, H / 2, -len - 0.05, parede);
    };
    /** Árvore bem no meio da sala: tão alta que quase encosta no teto (nuvem de pontos, cor por ponto). */
    const plantarArvore = (sa: Sala, url: string) => {
      const teto = (sa.est === "sanca" ? ALT : ALT + SANCA_ALT) - 0.12; // sob o teto rebaixado, quando houver
      const urlBase = BASE_DA_ARVORE[url];
      return Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url),
        urlBase ? new GLTFLoader().loadAsync(urlBase).catch(() => null) : Promise.resolve(null)]).then(([gl, gb]) => {
        if (!vivo) return;
        // canteiro de pedra no chão, no meio da sala; a árvore nasce da terra dele
        let solo = 0;
        if (gb) {
          const cb = gb.scene, bc = new THREE.Box3().setFromObject(cb), tc = bc.getSize(new THREE.Vector3()), mc = bc.getCenter(new THREE.Vector3());
          const kc = CANTEIRO / Math.max(tc.x, tc.z), grupoC = new THREE.Group(); grupoC.add(cb);
          cb.position.set(-mc.x, -bc.min.y, -mc.z); grupoC.scale.setScalar(kc); grupoC.position.set(0, 0, -sa.C / 2);
          cb.traverse((o) => { const ms = o as THREE.Mesh; if (ms.isMesh) { ms.castShadow = ms.receiveShadow = true; } });
          if (civ) { const A = tc.y * kc + 0.012, E = CANTEIRO + 0.05, B = CANTEIRO * 0.12; // borda de travertino, por cima da pedra escura do modelo
            for (const [w, d, x, z] of [[E, B, 0, (E - B) / 2], [E, B, 0, (B - E) / 2], [B, E - 2 * B, (E - B) / 2, 0], [B, E - 2 * B, (B - E) / 2, 0]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, A, d), civ.parede); p.position.set(x, A / 2, z - sa.C / 2); p.castShadow = p.receiveShadow = true; sa.g.add(p); } }
          sa.g.add(grupoC); sa.canteiro = CANTEIRO / 2 + 0.1;
          solo = tc.y * kc * 0.62; // a terra fica a ~64% da altura do canteiro: o tronco entra um pouco nela
          { const v = new THREE.Group(); v.position.set(0, 0, -sa.C / 2); void canteiroDaArvore(v, CANTEIRO * 0.38, solo, tc.y * kc + 0.012, EM_VOLTA_DO_TRONCO, 7 + sa.C).then(() => { if (vivo) sa.g.add(v); }).catch((e) => console.error("canteiro", e)); } // flores e folhagens na terra, em volta do tronco
        }
        const arv = gl.scene, bb = new THREE.Box3().setFromObject(arv), tam = bb.getSize(new THREE.Vector3());
        // tronco: o meio dos pontos REAIS mais baixos (a caixa do .glb começa abaixo do 1º ponto: usar ela deixava a
        // árvore flutuando e fora do centro do canteiro)
        const base = new THREE.Vector3(), v = new THREE.Vector3(); let n = 0, minY = Infinity;
        arv.updateMatrixWorld(true);
        const nuvens: THREE.Points[] = []; arv.traverse((o) => { if ((o as THREE.Points).isPoints) nuvens.push(o as THREE.Points); });
        for (const pts of nuvens) { const a = pts.geometry.getAttribute("position");
          for (let j = 0; j < a.count; j++) { v.fromBufferAttribute(a, j).applyMatrix4(pts.matrixWorld); if (v.y < minY) minY = v.y; } }
        for (const pts of nuvens) { const a = pts.geometry.getAttribute("position");
          for (let j = 0; j < a.count; j++) { v.fromBufferAttribute(a, j).applyMatrix4(pts.matrixWorld); if (v.y < minY + tam.y * 0.04) { base.add(v); n++; } }
          const m = pts.material as THREE.PointsMaterial; m.size = 0.018; m.sizeAttenuation = true; }
        if (n) base.divideScalar(n); else { bb.getCenter(base); minY = bb.min.y; }
        const k = (teto - solo) / (bb.max.y - minY);
        const g = new THREE.Group(); g.add(arv); arv.position.set(-base.x, -minY, -base.z); g.scale.setScalar(k);
        g.position.set(0, solo, -sa.C / 2); sa.g.add(g);
        sa.tronco = new THREE.Vector2(0, -sa.C / 2);
      }).catch(() => {});
    };
    /** Reflexo suave do piso de carvalho (o piso em si é meio transparente e fica por cima). */
    const pisoDeNogueira = (g: THREE.Group, L: number, C: number) => { const e = new Reflector(new THREE.PlaneGeometry(L, C), { textureWidth: 256, textureHeight: 512, color: 0x8a8b8c }); e.rotation.x = -Math.PI / 2; e.position.set(0, -0.004, -C / 2); g.add(e); return e; };
    const abrirSala = (i: number) => {
      const sa = lista.current[i];
      const est = sa.estilo ?? ESTILOS[i % ESTILOS.length], { L, VAO } = MEDIDAS[est];
      const ordem = [...new Map(sa.obras.map((o) => [`${o.galeria}#${o.obra}`, o])).values()].sort((a, b) => a.pagina - b.pagina || a.y - b.y);
      const nog = ehPropria(est) ? est : null, C = nog ? (ehNogueira(nog) ? MEDIDAS_NOGUEIRA[nog] : MEDIDAS_TRIBUTARIO[nog]).C : ehForma(est) ? MEDIDAS_FORMA[est].C : (est === "vidro" ? Math.max(9, ordem.length) /* a de vidro é sempre longa */ : Math.max(2, Math.ceil(ordem.filter((o) => !doFundo(o)).length / 2))) * VAO + 4 + PORTA_FOLGA;
      const ultima = i === lista.current.length - 1, ant = salas[i - 1];
      // Empresarial: a escada no fim da sala desce para um corredor curto que sobe na sala seguinte (em linha reta)
      const esc: Escada = COM_ESCADA.has(est) ? { frente: !!ant?.esc?.fundo, fundo: !ultima } : null;
      const g = new THREE.Group();
      if (!ant) cena.add(g);
      else if (ant.esc?.fundo) { g.position.set(0, 0, -ant.C - ESCADA.LC); ant.g.add(g); }
      else {
        {
          // corredor: sai à esquerda, anda até afastar e vira à direita; a sala segue na direção da anterior
          // (vai alongando o corredor até nem ele nem a sala baterem em nada)
          let len = L / 2 + PORTA_L / 2 + 0.15; // o mais curto possível
          const cg = new THREE.Group(); { const s = ehPropria(ant.est) ? (saidaPropria(ant.est) as { y: number; x?: number; rumo?: number }) : { y: 0 } as { y: number; x?: number; rumo?: number }; cg.position.set(s.x ?? -ant.L / 2 - 0.1, s.y, ant.pe!); cg.rotation.y = s.rumo ?? Math.PI / 2; } ant.g.add(cg);
          if (fortaleza) { // Tributário: sai-se do outro lado da rocha, sobe-se a escada de fora e entra-se um andar acima (escadaNaRocha.ts)
            const sobe = !civil && sobeAte(i); g.position.set(caminho.x, sobe ? caminho.y : 0, caminho.z); g.rotation.y = caminho.giro; cg.add(g); corredores.push({ g: cg, len: 0, para: i, fora: { a: 0, b: 0, pronta: false, sobe } }); g.updateWorldMatrix(true, true);
          } else {
          for (let t = 0; t < 40; t++, len += 1.5) {
            g.position.set(PORTA_L / 2 + 0.1, 0, -len + PORTA_L / 2); g.rotation.y = -Math.PI / 2; cg.add(g);
            const bs = [caixaDe(g, L, C), caixaDe(cg, PORTA_L, len)];
            cg.remove(g);
            if (!ocupadas.some((o) => bs.some((b) => o.intersectsBox(b)))) break;
          }
          construirCorredor(cg, len, !!nog); corredores.push({ g: cg, len, para: i }); ocupadas.push(caixaDe(cg, PORTA_L, len));
          cg.add(g); }
        }
      }
      const pe = ultima || esc ? null : nog ? saidaPropria(nog).z : -C + PORTA_L / 2 + 0.8;
      const espelho = ehTributario(est) ? null /* piso fosco: não espelha */ : nog ? pisoDeNogueira(g, L, C) : construirSala(g, est, L, C, pe, null, !!ant && !esc?.frente, esc); // nogueira: as peças só são montadas em encher(i)
      if (nog) blocos.set(g, []);
      if (esc?.fundo) { // o fim do corredor fica escuro até a sala seguinte ficar pronta
        const escuro = new THREE.Group(), fim = new THREE.Mesh(new THREE.PlaneGeometry(ESCADA.W + 0.2, ESCADA.D), new THREE.MeshBasicMaterial({ color: 0x050506, transparent: true, opacity: 1 }));
        fim.position.set(0, -ESCADA.D / 2, -C - ESCADA.LC + 0.03); escuro.add(fim); g.add(escuro); escuros.set(i + 1, escuro);
      }
      // a saída desta sala já nasce em PENUMBRA (o corredor sem luz): vê-se o escuro antes de chegar nela;
      // quando a sala seguinte (e o corredor) ficam prontos, a penumbra se desfaz devagar
      if (pe !== null && !fortaleza /* Tributário: porta de correr */ && !ehTributario(est) /* sem a mancha escura no vão da porta (usuário, 29/12) */) {
        // corredor MAL ILUMINADO: piso, paredes e teto aparecem apagados e vão escurecendo para dentro
        const H = fortaleza ? PORTA_TRIB.H : nog ? PORTA_NOGUEIRA.H : ALT + SANCA_ALT, F = 4, PORTA_L = fortaleza ? PORTA_TRIB.L : nog ? PORTA_NOGUEIRA.L : 2.4; // fundo da penumbra (m)
        const escuro = new THREE.Group(); escuro.position.set(-L / 2 - (nog ? 0.17 : 0.1), nog ? saidaPropria(nog).y : 0, pe); escuro.rotation.y = Math.PI / 2; g.add(escuro);
        const pl = (w: number, h: number, x: number, y: number, z: number, rx: number, ry: number, base: number) => {
          const geo = new THREE.PlaneGeometry(w, h, 12, 12), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, side: THREE.DoubleSide }));
          m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.updateMatrix();
          // cor por vértice: vai apagando com a profundidade (boca do vão = cor da sala sem luz; fundo = quase preto)
          const pos = geo.getAttribute("position"), cores = new Float32Array(pos.count * 3), v = new THREE.Vector3(), c0 = new THREE.Color(base);
          for (let j = 0; j < pos.count; j++) { v.fromBufferAttribute(pos, j).applyMatrix4(m.matrix); const t = Math.min(1, -v.z / F), k = Math.pow(1 - t, 1.5) * 0.5 + 0.03;
            cores[j * 3] = c0.r * k; cores[j * 3 + 1] = c0.g * k; cores[j * 3 + 2] = c0.b * k; }
          geo.setAttribute("color", new THREE.BufferAttribute(cores, 3)); escuro.add(m); };
        pl(PORTA_L, F, 0, 0.004, -F / 2, -Math.PI / 2, 0, nog ? 0x6b4a30 : K(0x8c8e91, 0xb5aa98));                 // piso (o mesmo cinza claro, sem luz)
        pl(F, H, -PORTA_L / 2, H / 2, -F / 2, 0, Math.PI / 2, nog ? 0x4a2f1f : K(0x9a9c9f, 0xbfb4a1));             // parede
        pl(F, H, PORTA_L / 2, H / 2, -F / 2, 0, -Math.PI / 2, nog ? 0x4a2f1f : K(0x9a9c9f, 0xbfb4a1));             // parede
        pl(PORTA_L, F, 0, H, -F / 2, Math.PI / 2, 0, nog ? 0x3a2417 : K(0x76787b, 0x968c7c));                      // teto
        const fim = new THREE.Mesh(new THREE.PlaneGeometry(PORTA_L, H), new THREE.MeshBasicMaterial({ color: 0x050506, transparent: true, opacity: 1 }));
        fim.position.set(0, H / 2, -F); escuro.add(fim);                             // lá no fundo, escuro
        escuros.set(i + 1, escuro);
      }
      ocupadas.push(caixaDe(g, L, C));
      const nova: Sala = { esc, planta: ehForma(est) ? planta(est) : null, espelho, g, est, L, VAO, C, pe, pd: null, frente: !!ant && !esc?.frente, ordem };
      salas.push(nova); g.updateWorldMatrix(true, true); if (espelho) espelhoLeve(espelho, i);
      // cada sala fica solta na cena (não dentro da anterior): dá para apagar as que estão longe
      const cg = corredores.find((c) => c.para === i)?.g; if (cg) { cg.traverse((o) => { if (o instanceof Reflector) espelhoLeve(o, i); }); cena.attach(cg); cg.visible = false; }
      cena.attach(g); g.visible = false;
    };
    /** Onde se pode andar: dentro de uma das salas ou no vão de uma porta (contas no sistema de cada sala). */
    const tmp = new THREE.Vector3();
    const pode = (x: number, z: number) => salas.some(({ g, L, C, pe, pd, est, frente, tronco, canteiro, esc, planta: pl }) => {
      if (!g.visible) return false; // sala ainda carregando: não entra
      const m = 0.4;
      tmp.set(x, 0, z); g.worldToLocal(tmp);
      if (esc) { // escadas: o guarda-corpo dos lados não se atravessa; dentro do vão, desce/sobe e segue pelo corredor
        const { W, RUN, LC } = ESCADA, borda = (z0: number, z1: number) => tmp.z < z0 && tmp.z > z1 && Math.abs(Math.abs(tmp.x) - W / 2) < 0.28;
        if ((esc.fundo && borda(-C + RUN, -C - 0.1)) || (esc.frente && borda(0.1, -RUN))) return false;
        if ((esc.fundo && naCurvaDoVidro(tmp.x, -C + RUN - tmp.z)) || (esc.frente && naCurvaDoVidro(tmp.x, tmp.z + RUN))) return false;
        if (esc.fundo && Math.abs(tmp.x) < W / 2 - 0.3 && tmp.z < -C + RUN && tmp.z > -C - LC - 0.7) return true;
        if (esc.frente && Math.abs(tmp.x) < W / 2 - 0.3 && tmp.z < 0.7 && tmp.z > -RUN) return true;
      }
      if (tronco && Math.hypot(tmp.x - tronco.x, tmp.z - tronco.y) < 0.6) return false; // não atravessa o tronco
      if (tronco && canteiro && Math.abs(tmp.x - tronco.x) < canteiro && Math.abs(tmp.z - tronco.y) < canteiro) return false; // nem o canteiro
      if (curvas.get(g)?.some(([cx, cz, sx, sz, R]) => (tmp.x - cx) * sx > 0 && (tmp.z - cz) * sz > 0 && Math.hypot(tmp.x - cx, tmp.z - cz) > R - m)) return false;
      if (blocos.get(g)?.some(([bx, bz, hw, hd]) => Math.abs(tmp.x - bx) < hw + 0.3 && Math.abs(tmp.z - bz) < hd + 0.3)) return false; // plintos, painéis, pilares
      const alt = pos.y - olho - alturaDe(g); // altura de quem anda, em relação ao piso desta sala
      if (ehPropria(est)) { const h = pisoProprio(est, tmp.x, tmp.z, alt); if (h !== null && Math.abs(h - alt) < 0.45) return true; }
      if (est === "pilares" && Math.abs(Math.abs(tmp.x) - (L / 2 - PILAR_DA_PAREDE)) < 0.35 && tmp.z < -1.6 && ((-tmp.z - 2 + 0.35) % 4) < 0.7) return false; // não atravessa pilar
      if (est === "divisoria" && Math.abs(tmp.z + C / 2) < 0.5 && Math.abs(tmp.x) > DIV_VAO / 2 - 0.35) return false; // só passa pelo vão
      if (ehPropria(est) ? false : pl ? dentroDaPlanta(pl, tmp.x, tmp.z, m) : Math.abs(tmp.x) < L / 2 - m && tmp.z < -m && tmp.z > -C + m) return true;
      const noVao = (pz: number | null, lado: number) => pz !== null && Math.abs(tmp.z - pz) < PORTA_L / 2 - m && tmp.x * lado >= L / 2 - 0.5 && tmp.x * lado <= L / 2 + 0.3;
      if (ehCivil(est)) return false; // o piso da sala já inclui os vãos das portas
      if (ehPropria(est) && Math.min(Math.abs(alt), Math.abs(alt - saidaPropria(est).y)) > 0.3) return false; // no balcão não há porta
      return noVao(pe, -1) || noVao(pd, 1) || (frente && Math.abs(tmp.x) < PORTA_L / 2 - m && tmp.z > -0.6 && tmp.z < 0.4);
    }) || corredores.some(({ g, len, fora }) => {
      if (fora) { if (!g.visible) return false; tmp.set(x, 0, z); g.worldToLocal(tmp); const naDeBaixo = civil ? tmp.z > -PASSAGEM / 2 : tmp.x < 6, perto = civil ? tmp.z > -0.75 || tmp.z < 0.75 - PASSAGEM : tmp.z > -0.75; // porta fechada não se atravessa
        return !(perto && (naDeBaixo ? fora.a : fora.b) < 0.75) && pisoDoCaminho(tmp.x, tmp.z, pos.y - olho - alturaDe(g), fora.sobe) !== null; }
      tmp.set(x, 0, z); g.worldToLocal(tmp);
      if (!g.visible) return Math.abs(tmp.x) < PORTA_L / 2 - 0.35 && tmp.z < 0.4 && tmp.z > -2.4; // ainda abrindo: já se entra na penumbra (nunca uma parede invisível)
      if (Math.abs(tmp.x) < PORTA_L / 2 - 0.35 && tmp.z < 0.4 && tmp.z > -len + 0.35) return true;
      return tmp.x >= 0 && tmp.x <= PORTA_L / 2 + 0.6 && tmp.z < -len + PORTA_L - 0.4 && tmp.z > -len + 0.4;
    });

    // spot embutido no teto (aro de metal + luz) para cada obra
    const aro = new THREE.MeshStandardMaterial({ color: 0x8c8f92, metalness: 0.8, roughness: 0.3 });
    const luz = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const focos: { s: THREE.SpotLight; sala: THREE.Group }[] = [];
    const spot = (sala: THREE.Group, x: number, z: number, alvo: THREE.Vector3, teto = ALT + SANCA_ALT, forca = K(100, 80), cor = K(0xf6f8ff, 0xfff0dc), alcance = 10) => {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), aro); a.position.set(x, teto - 0.005, z); sala.add(a);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), luz); l.rotation.x = Math.PI / 2; l.position.set(x, teto - 0.02, z); sala.add(l);
      const s = new THREE.SpotLight(cor, forca, alcance, alcance > 10 ? 0.26 /* de longe: facho fechado na obra */ : Math.PI / 4.2, 1.0, 1.6); /* branco neutro; penumbra total: arco suave na parede, sem borda */ s.position.set(x, teto - 0.05, z); s.target.position.copy(alvo);
      s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; sala.add(s, s.target); focos.push({ s, sala });
    };

    // obras: alternando as paredes, na ordem da apostila
    const alvos: THREE.Object3D[] = [];
    const escuros = new Map<number, THREE.Group>(); // sala → a penumbra no vão que leva a ela
    const sumindo: THREE.Group[] = []; // depois da abertura, cada sala nova é preparada em segundo plano
    let vivo = true, espera = 0, acomodarMapas = () => {}; // mapas mentais desviam das obras
    let esperaBancos = 0, agendarBancos = () => {};
    const frentes = new Map<string, { suporte: THREE.Group; lado: number; piso: number }>(); // obra → para que lado ela olha (fotos para o celular)
    const grupos = new Map<string, { grupo: THREE.Group; sala: THREE.Group }>(); // obra → peças (os números ficam presos nelas)
    function carregarObras({ g: sala, L: LARG, VAO, C: COMP, ordem, est }: Sala, i: number) { return new Promise<void>((chegou) => {
    let feitas = 0; const molduraUsadas: string[] = [];
    if (DA_SALA[est] && !daObra.has(i)) { daObra.set(i, [...DA_SALA[est]]); fazerEsferas(); }
    if (!ordem.length) chegou(); // sala vazia
    if (ordem.length) setCarregando((c) => ({ ...c, [i]: { t: ordem.length, f: 0 } }));
    ordem.forEach((o) => { const mural = doFundo(o), idx = mural ? 0 : ordem.filter((x) => !doFundo(x)).indexOf(o); // o do fundo não gasta lugar nas paredes dos lados
      const so1 = est === "vidro"; // sala de vidro: todas as obras na parede branca da esquerda (a direita é vidro)
      const marcado = NA_PAREDE[`${o.galeria}#${o.obra}`], lado = marcado?.lado ?? (so1 ? -1 : idx % 2 ? 1 : -1), z = -(marcado?.z ?? 2 + VAO / 2 + (so1 ? idx : Math.floor(idx / 2)) * VAO);
      carregar(o.galeria).then(async (g) => {
        if (!vivo) return;
        const { grupo, vazio, giro } = pecasDaObra(g, o.obra);
        if (vazio) return;
        // quadro novo: ganha a moldura que combina com ele (variando entre vizinhos)
        const q = await vestirQuadro(grupo, molduraUsadas).catch(() => null); if (q) molduraUsadas.push(q.moldura);
        if (!vivo) return;
        grupos.set(`${o.galeria}#${o.obra}`, { grupo, sala });
        const bb = new THREE.Box3().setFromObject(grupo), c = bb.getCenter(new THREE.Vector3());
        grupo.position.set(-c.x, -bb.min.y, -c.z);
        const pivo = new THREE.Group(); pivo.add(grupo);
        const fr = frenteDaObra(o.galeria, o.obra); pivo.rotation.y = lado * -Math.PI / 2 + (fr ?? -giro); // de frente para a linha do meio
        let tam = new THREE.Box3().setFromObject(pivo).getSize(new THREE.Vector3());
        const fina = Math.min(tam.x, tam.z) < 0.2 * Math.max(tam.x, tam.y, tam.z);
        if (fr === undefined && fina && tam.z < tam.x) { pivo.rotation.y += Math.PI / 2; /* o mesmo giro nas duas paredes: com sinal trocado, numa delas o quadro ficava de costas */ tam = new THREE.Box3().setFromObject(pivo).getSize(new THREE.Vector3()); }
        const plana = fina || /tela|moldura/i.test(grupo.children.map((ch) => ch.name).join(" "));
        const suporte = new THREE.Group(); suporte.add(pivo);
        const pequena = NA_VITRINE.includes(`${o.galeria}#${o.obra}`);
        if (o.galeria === "galerias/constitucional-1" && o.obra === "820") pivo.traverse((m) => { const ms = m as THREE.Mesh; if (!ms.isMesh) return; const c = (ms.material as THREE.MeshStandardMaterial).clone(); c.metalness = 0; c.color?.multiplyScalar(2.6); ms.material = c; }); // bronze muito escuro na foto: clareia para se ver o rosto e a criança
        if (pequena) {
          // peça pequena (documento): numa vitrine, reclinada como numa estante de leitura, voltada para quem olha
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, Math.max(0.9, tam.z + 0.2)), civ?.claro ?? new THREE.MeshStandardMaterial({ color: civil ? 0xcdb793 : fortaleza ? 0x3a3d40 : 0xe8e8e8, roughness: fortaleza ? 0.9 : 0.6 }));
          base.position.y = 0.475; base.castShadow = base.receiveShadow = true; suporte.add(base);
          const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, Math.max(0.9, tam.z + 0.2)), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.25 }));
          vidro.position.y = 0.95 + 0.175; suporte.add(vidro);
          const estante = new THREE.Group(), vira = new THREE.Group(); pivo.rotation.y = fr ?? -giro; estante.add(pivo); estante.rotation.x = o.obra === "700" ? -0.55 : -1; vira.add(estante); vira.rotation.y = lado * -Math.PI / 2; suporte.add(vira);
          pivo.traverse((m) => { const ms = m as THREE.Mesh, mt = ms.material as THREE.MeshStandardMaterial; if (ms.isMesh && mt.map) { const c = mt.clone(); c.color?.setScalar(0.3); c.emissive?.setScalar(0); c.roughness = 1; ms.material = c; } }); // papel sob o foco: sem isso o texto some no branco
          vira.updateWorldMatrix(true, true); { const ps: THREE.Object3D[] = []; pivo.traverse((m) => { if (/^sculpture/.test(m.name) && !ps.some((q) => isDentro(q, m))) ps.push(m); }); // folha e selo: cada um encosta no tampo (nada flutua)
            const pe0 = new THREE.Box3().setFromObject(vira).min.y; for (const q of ps) { const p = q.getWorldPosition(new THREE.Vector3()); p.y -= new THREE.Box3().setFromObject(q).min.y - pe0; q.position.copy(q.parent!.worldToLocal(p)); } }
          const bp = new THREE.Box3().setFromObject(vira); vira.position.set(-(bp.min.x + bp.max.x) / 2, 0.965 - bp.min.y, -(bp.min.z + bp.max.z) / 2);
          tam = new THREE.Vector3(0.7, 1.3, 1);
        }
        if (ehNogueira(est) && !pequena) { // a obra cabe inteira no painel entre duas pilastras (e embaixo do balcão): se for maior, diminui por igual
          const baixo = lugarNogueira(est, idx).luz[1] < 3, k = Math.min(1, (plana ? (est === "nichosluz" ? 1.7 : 1.9) : 2.2) / Math.max(tam.z, plana ? 0 : tam.x), (plana ? (baixo ? 1.6 : 2.6) : baixo ? 2.5 : 3.6) / tam.y);
          if (k < 1) { pivo.scale.multiplyScalar(k); tam.multiplyScalar(k); }
        }
        if (ehTributario(est) && !pequena) { // cabe no contraforte de ardósia, abaixo da faixa de travertino
          const q = lugarProprio(est, idx), estreito = est === "fortaleza" && q.nx > 0 && q.z > -19; // na passarela e atrás da escada, a escultura deixa espaço para passar
          const k = Math.min(1, (plana ? (ehCivil(est) ? 3 : 3.7) : estreito ? 1.1 : 2.2) / Math.max(tam.z, plana ? 0 : tam.x), (plana ? 2.35 : 3.1) / tam.y); if (k < 1) { pivo.scale.multiplyScalar(k); tam.multiplyScalar(k); }
        }
        let sobe = 0; // tudo diminui junto (pintura, moldura e os números presos nela), em volta do mesmo centro
        if (mural) { const cheio = Math.min((LARG - 0.7) / tam.z, 4.2 / tam.y), k = cheio * TAM_FUNDO; sobe = (tam.y * (cheio - k)) / 2; pivo.scale.multiplyScalar(k); tam.multiplyScalar(k); }
        const marmore = NO_MARMORE.includes(`${o.galeria}#${o.obra}`) && plana && !pequena && !ehForma(est) && !ehPropria(est);
        const x = lado * (LARG / 2 - tam.x / 2 - (plana && !pequena ? 0.03 : 0.6) - (marmore ? 0.05 : 0));
        if (marmore) { // faixa de mármore branco polido, do chão ao teto, mais larga que a obra
          const tex = marmoreBranco.clone(); const fw = tam.z + 1.0, fh = ALT + SANCA_ALT;
          tex.repeat.set(fw / 1.6, fh / 3.2);
          const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, fh, fw), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.05, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 }));
          f.position.set(lado * (LARG / 2 - 0.025), fh / 2, z); f.receiveShadow = true; sala.add(f);
        }
        suporte.position.set(x, plana && !pequena ? Math.max(0.3, (marcado?.y ?? OLHO) - tam.y / 2) : 0, z);
        let luzForma: { l: { x: number; y: number; z: number }; alvo: THREE.Vector3 } | null = null;
        if (mural) { suporte.position.set(0, 0.1 + sobe, -COMP + tam.x / 2 + 0.03); suporte.rotation.y = -Math.PI / 2; }
        else if (ehNogueira(est)) { // salas de Administrativo: no meio de cada vão da parede, acima do lambri
          const gira = (dx: number, dz: number) => { suporte.rotation.y = Math.atan2(dx, dz) - Math.atan2(-lado, 0); }, q = lugarNogueira(est, idx), at = (d: number, y: number) => suporte.position.set(q.x + q.nx * d, q.y + y, q.z + q.nz * d);
          if (plana && !pequena) { const noNicho = est === "nichosluz" && tam.z < 1.76; at((noNicho ? -0.41 : 0.03) + tam.x / 2, Math.max(1.2, 2.05 - tam.y / 2)); }
          else { const raio = Math.max(tam.x, tam.z) / 2; at(raio + 0.45, 0); blocos.get(sala)?.push([suporte.position.x, suporte.position.z, raio, raio]); }
          gira(q.nx, q.nz); luzForma = { l: { x: q.luz[0], y: q.luz[1], z: q.luz[2] }, alvo: new THREE.Vector3(q.x, q.y + 1.7, q.z) };
        } else if (ehTributario(est)) { // Tributário: uma obra por contraforte; no talude, o quadro se deita junto com a pedra
          const q = lugarProprio(est, idx), y0 = plana && !pequena ? ehCivil(est) ? Math.max(0.4, 2.15 - tam.y / 2) /* no meio do pano de pedra */ : Math.max(0.4, Math.min(1.75 - tam.y / 2, 2.8 - tam.y)) /* abaixo do trilho de bronze */ : 0, recuo = Math.tan(q.deita!) * Math.max(0, y0 - 0.08), raio = Math.max(tam.x, tam.z) / 2, d = plana && !pequena ? tam.x / 2 + 0.04 - recuo : raio + 0.35;
          suporte.position.set(q.x + q.nx * d, q.y + y0, q.z + q.nz * d); suporte.rotation.order = "YZX"; suporte.rotation.y = Math.atan2(q.nx, q.nz) - Math.atan2(-lado, 0);
          if (plana && !pequena) suporte.rotation.z = -lado * q.deita!; else blocos.get(sala)?.push([suporte.position.x, suporte.position.z, raio, raio]);
          luzForma = { l: { x: q.luz[0], y: q.luz[1], z: q.luz[2] }, alvo: new THREE.Vector3(q.x, q.y + (plana ? y0 + tam.y / 2 : 1.3), q.z) };
        } else if (ehForma(est)) { // salas de Empresarial: posições próprias de cada planta (LUGARES em salasForma.ts)
          const gira = (dx: number, dz: number) => { suporte.rotation.y = Math.atan2(dx, dz) - Math.atan2(-lado, 0); };
          const topo = ALT + SANCA_ALT;
          if (plana && !pequena) {
            const y = Math.max(0.3, OLHO - tam.y / 2), q = quadroNaParede(est, idx, tam.z, y + tam.y), d = tam.x / 2 + 0.03;
            suporte.position.set(q.x + q.nx * d, y, q.z + q.nz * d); gira(q.nx, q.nz);
            const l = luzNoTeto(est, q.x, q.z, q.nx, q.nz, topo); luzForma = { l, alvo: new THREE.Vector3(q.x, 1.4, q.z) };
          } else {
            const raio = Math.max(tam.x, tam.z) / 2, e = esculturaNoLugar(est, idx, raio);
            suporte.position.set(e.x, 0, e.z); gira(e.dx, e.dz);
            blocos.get(sala)?.push([e.x, e.z, raio, raio]); // não se atravessa a escultura
            const l = luzNoTeto(est, e.x, e.z, e.dx, e.dz, topo); luzForma = { l, alvo: new THREE.Vector3(e.x, 1.2, e.z) };
          }
        }
        // luz própria da obra: a textura brilha um pouco, para a sombra da moldura (ou da própria peça) não escurecer a obra
        // só nas obras que escurecem (quadro com moldura que faz sombra); esculturas não ganham brilho (pedido do usuário)
        const brilho = mural ? 0.75 : plana ? 0.45 : 0;
        if (brilho) pivo.traverse((m) => { const ms = m as THREE.Mesh; if (!ms.isMesh) return;
          const pintura = q && !mural && /tela$/.test(ms.name) ? (ms.material as THREE.MeshStandardMaterial).map : null; if (pintura?.image) { ms.material = telaClara(pintura); return; } // a pintura não escurece com a luz da sala
          const novos = ([] as THREE.Material[]).concat(ms.material).map((mt) => { const c = mt.clone() as THREE.MeshStandardMaterial;
            if (c.emissive) { c.emissive = c.map ? new THREE.Color(0xffffff) : c.color.clone() /* sem textura: brilha na própria cor (moldura escura continua escura) */; c.emissiveMap = c.map ?? null; c.emissiveIntensity = c.map ? brilho : brilho * 0.4; } if (mural && c.emissive) { c.emissive.copy(c.color); c.emissiveIntensity = c.map ? 0.8 : 0.6; c.color.multiplyScalar(0.18); c.transparent = true; ms.renderOrder = 1; /* desenhado depois do brilho pintado nos cantos da parede, que passaria por cima */ } /* luz por igual: a sanca não faz faixa na pintura */ return c; });
          ms.material = Array.isArray(ms.material) ? novos : novos[0]; });
        suporte.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) { ms.castShadow = true; ms.receiveShadow = true; ms.userData.chave = `${o.galeria}#${o.obra}`; if (mural) ms.receiveShadow = false; /* a beirada do teto riscava os cantos */ } });
        suporte.userData.rente = plana && !pequena; sala.add(suporte); alvos.push(suporte); acomodarMapas(); frentes.set(`${o.galeria}#${o.obra}`, { suporte, lado, piso: ehPropria(est) && !mural ? lugarProprio(est, idx).chao ?? lugarProprio(est, idx).y : 0 });
        const cola = () => { r.shadowMap.needsUpdate = true; if (vivo) colarNaPeca(grupo, adesivosRef.current?.[`${o.galeria}#${o.obra}`] ?? [], `${o.galeria}#${o.obra}`); };
        colagens.current.set(`${o.galeria}#${o.obra}`, cola); cola();
        // poste dourado com a legenda (autor, título, data…), no chão, à ESQUERDA de quem olha a obra (se ali não couber, à direita)
        const poste = await posteDaObra(`${o.galeria}#${o.obra}`).catch(() => null); if (!vivo) return;
        if (poste) {
          const piso = ehPropria(est) ? lugarProprio(est, idx).y : 0, pl = ehForma(est) ? planta(est) : null;
          suporte.updateMatrix(); const onde = [-lado, lado].map((s) => lugarDoPoste(tam, lado, s, plana && !pequena).applyMatrix4(suporte.matrix)), p = onde.find((q) => !pl || dentroDaPlanta(pl, q.x, q.z, 0.2)) ?? onde[0];
          if (est === "nascente" && piso < 0) { p.x = BEIRA_DA_AGUA; poste.position.set(p.x, 0, p.z); } else /* obra sobre a água: a legenda fica na beira, onde se lê */ poste.position.set(p.x, piso, p.z); poste.rotation.y = suporte.rotation.y - (lado * Math.PI) / 2; sala.add(poste); blocos.get(sala)?.push([p.x, p.z, 0.05, 0.05]); r.shadowMap.needsUpdate = true;
        }
        // conceitos em esferas de vidro, flutuando ao lado da obra (public/galerias/esferas.json)
        const conceitos = (await lerEsferas())[`${o.galeria}#${o.obra}`] ?? []; if (!vivo) return;
        for (const [k, e] of conceitos.entries()) {
          const giraS = suporte.rotation.y, n = { x: -lado * Math.cos(giraS), z: lado * Math.sin(giraS) }, l = lugarDaEsfera(e, { x: suporte.position.x - (n.x * tam.x) / 2, z: suporte.position.z - (n.z * tam.x) / 2 }, n);
          daObra.set(i, [...(daObra.get(i) ?? []), { id: `${o.galeria}#${o.obra}/${k}`, s: e.simbolo, t: e.titulo, ...(e.itens ? { itens: e.itens } : {}), p: [l.x, (ehPropria(est) ? lugarProprio(est, idx).chao ?? lugarProprio(est, idx).y : 0) + e.y, l.z], r: e.r, alt: e.y }]);
        }
        if (conceitos.length) await fazerEsferas(); if (!vivo) return;
        // cartela do título: no quadro, na parede logo abaixo dele; na escultura ou vitrine, inclinada no chão, à frente da peça
        let cartela: THREE.Mesh | null = null, escrito = "";
        const chaveT = `${o.galeria}#${o.obra}`, naParede = plana && !pequena;
        const porTitulo = () => {
          const t = titulosRef.current?.[chaveT] ?? ""; if (!vivo || t === escrito) return; escrito = t;
          if (cartela) { descartarCartela(cartela); cartela = null; } acomodarMapas();
          // no quadro (pedido do usuário): na parede logo ACIMA da moldura; sem parede sobrando em cima, ao LADO esquerdo (os quadros dos
          // números abrem para a direita). Na abóbada a parede de cima vem para a frente: ali fica embaixo. Nunca atrás da moldura.
          const topo = suporte.position.y + tam.y, sobra = (ehPropria(est) ? lugarProprio(est, idx).y + (ehTributario(est) ? 3.3 : 3.95) : ALT - 0.35) - topo, onde = !naParede ? "chao" : est === "crescente" ? "baixo" : sobra >= 0.2 ? "cima" : "lado";
          const c = onde === "chao" ? cartelaDoTitulo(t) : onde === "cima" ? cartelaDoTitulo(t, Math.max(1.2, tam.z), Math.min(0.5, sobra), 0.13)
            : onde === "lado" ? cartelaDoTitulo(t, mural ? Math.min(0.95, (LARG - tam.z) / 2 - 0.25) : 0.95, 1.6) : cartelaDoTitulo(t, Math.max(1.2, tam.z), Math.max(0.12, suporte.position.y - 0.1));
          if (!c) return; cartela = c.malha;
          const eixo = new THREE.Euler(naParede ? 0 : -0.9, -lado * Math.PI / 2, 0, "YXZ"); cartela.rotation.copy(eixo);
          const fundo = lado * (tam.x / 2 + 0.02);
          if (onde === "cima") cartela.position.set(fundo, tam.y + 0.1 + c.alt / 2, 0);
          else if (onde === "lado") cartela.position.set(fundo, OLHO - suporte.position.y, -lado * (tam.z / 2 + 0.15 + c.larg / 2));
          else if (onde === "baixo") cartela.position.set(fundo, -0.04 - c.alt / 2, 0);
          else cartela.position.set(-lado * (tam.x / 2 + 0.12 + c.alt * 0.4), (c.alt / 2) * Math.cos(0.9) + 0.012, 0);
          cartela.userData.chave = chaveT; cartela.userData.cartela = true; suporte.add(cartela);
        };
        cartelas.current.set(chaveT, porTitulo);
        document.fonts.load('500 40px "Newsreader Variable"').catch(() => {}).then(porTitulo);
        if (luzForma) { const { l, alvo } = luzForma as { l: { x: number; y: number; z: number }; alvo: THREE.Vector3 }; if (ehPropria(est)) { const q = lugarProprio(est, idx); spot(sala, l.x, l.z, alvo, l.y, q.forca, 0xffe9cf, q.alcance); } else spot(sala, l.x, l.z, alvo, l.y); }
        else if (!mural) /* o do fundo é claro por si e pela sanca: um foco só mancharia o meio */ spot(sala, lado * (LARG / 2 - SANCA * 0.45), z, new THREE.Vector3(lado * LARG / 2, 1.4, z) /* mira a parede: o arco de luz nasce no alto e desce, como na imagem */);
      }).catch(() => {}).finally(() => {
        if (!vivo) return;
        feitas++; if (feitas === ordem.length) chegou();
        setCarregando((c) => { const r = { ...c }; if (feitas < ordem.length) r[i] = { t: ordem.length, f: feitas }; else delete r[i]; return r; });
      });
    });
    }); }
    // mapas mentais: um "papel" por mapa, colado na parede da sala dele; só repinta o que mudou. O que está sendo escrito é o editor quem pinta
    const papeis = new Map<string, { json: string; i: number; papel: PapelDoMapa }>(), soltos = new Set<THREE.Object3D>(alvos);
    const semObras = () => { alvos.forEach((a) => soltos.add(a)); leoesPostos.forEach((a) => soltos.add(a)); postas.forEach((x) => x.g && soltos.add(x.g)); return soltos; };
    const jsonDe = (i: number, m: MapaMental) => `${i}${JSON.stringify(m)}`;
    const papelDe = (i: number, id: string) => { let x = papeis.get(id); if (x && x.i !== i) { x.papel.descartar(); x = undefined; } if (!x) papeis.set(id, (x = { json: "", i, papel: new PapelDoMapa(salas[i].g, id, semObras, () => [...alvos, ...leoesPostos].filter((a) => a.parent === salas[i].g), () => [...papeis.values()].filter((y) => y.i === i).map((y) => y.papel), salas[i].L / 2) })); return x; };
    // setas entre mapas diferentes: refeitas quando uma das pontas muda (escrever, arrastar, mudar de lugar, apagar)
    const longas = new Map<string, { chave: string; dono: string; obj: THREE.Group }>(); let setaEscolhida: string | null = null;
    const marcaDaSaida = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffc400, toneMapped: false, depthTest: false, transparent: true })); marcaDaSaida.renderOrder = 6; // de onde a seta vai sair
    const pontaNoMundo = (i: number, q: Ponta): PontaNoMundo | null => {
      if (ehBalao(q)) { const x = papeis.get(q.m), c = x?.i === i && x.papel.trilha ? x.papel.caixas.find((k) => k.no.id === q.no) : undefined; if (!x || !c) return null; const pp = x.papel, u = pp.metros, p = pp.noMundo(c.x, c.y), n = pp.normal.clone(), lado = pp.noMundo(c.x + 10, c.y).sub(pp.noMundo(c.x - 10, c.y)).normalize();
        return { p, n, borda: (para) => { const v = para.clone().sub(p), dx = v.dot(lado), dy = v.y, t = Math.min(1, ((c.w / 2 + 4) * u) / (Math.abs(dx) || 1e-6), ((c.h / 2 + 4) * u) / (Math.abs(dy) || 1e-6)); return pp.noMundo(c.x + (dx * t) / u, c.y - (dy * t) / u).addScaledVector(n, 0.02); } }; }
      const esf = q.o?.startsWith(chaveDaEsfera("")) ? postas.get(q.o.slice(chaveDaEsfera("").length)) : undefined;
      if (q.o?.startsWith(chaveDaEsfera(""))) { if (!esf || esf.i !== i) return null; salas[i].g.updateWorldMatrix(true, false); const p = salas[i].g.localToWorld(new THREE.Vector3(...esf.d.p)); if (q.p.some((v) => Math.abs(v) > 1e-6)) { const loc = new THREE.Vector3(...esf.d.p).add(new THREE.Vector3(...q.p)), pt = salas[i].g.localToWorld(loc), n = new THREE.Vector3(...q.n).transformDirection(salas[i].g.matrixWorld); return { p: pt.clone().addScaledVector(n, 0.03), n }; } /* tocou num ponto da categoria (balão, casca): a seta chega ali, não no meio */
        return { p, borda: (para) => p.clone().addScaledVector(para.clone().sub(p).normalize(), esf.d.r * 1.3) /* fora do anel */ }; }
      const de = q.o ? grupos.get(q.o) : undefined, base = q.o ? (de?.sala === salas[i].g ? de.grupo : undefined) : salas[i].g; if (!base) return null; base.updateWorldMatrix(true, false);
      const n = new THREE.Vector3(...q.n).transformDirection(base.matrixWorld); return { p: base.localToWorld(new THREE.Vector3(...q.p)).addScaledVector(n, 0.012), n };
    };
    const fazerSetas = () => {
      const ficam = new Set<string>(), naParede = new Map<number, string>(); // tudo o que a seta tem de contornar: mudou algo, o caminho é refeito
      const cena2 = (i: number) => { let c = naParede.get(i); if (c === undefined) naParede.set(i, (c = [...papeis.values()].filter((x) => x.i === i && x.papel.trilha).map((x) => JSON.stringify([x.papel.caixas.map((k) => pt(x.papel, k)), x.papel.obrasNaParede])).join())); return c; };
      const pt = (p: PapelDoMapa, c: Caixa) => [...p.noMundo(c.x, c.y).toArray().map((v) => v.toFixed(3)), Math.round(c.w), Math.round(c.h), p.metros.toFixed(5), c.no.b];
      for (const [dono, x] of papeis) for (const s of x.papel.setas) {
        if (s.alvo) { const a = x.papel.trilha && x.papel.caixas.find((c) => c.no.id === s.de), base = s.alvo.o ? grupos.get(s.alvo.o)?.grupo : salas[x.i].g; if (!a || !base) continue; base.updateWorldMatrix(true, false); // a obra ainda não chegou: a seta espera
          const lugar: Lugar = { p: base.localToWorld(new THREE.Vector3(...s.alvo.p)), n: new THREE.Vector3(...s.alvo.n).transformDirection(base.matrixWorld), naObra: !!s.alvo.o, noAr: s.alvo.o?.startsWith(chaveDaEsfera("")) }, chave = JSON.stringify([pt(x.papel, a), lugar.p.toArray().map((v) => v.toFixed(3)), s.cor, setaEscolhida === s.id, cena2(x.i)]); ficam.add(s.id);
          const ja = longas.get(s.id); if (ja?.chave === chave) continue; if (ja) { descartarSeta(ja.obj); longas.delete(s.id); }
          const obj = setaEntreMapas(salas[x.i].g, x.papel, lugar, s, setaEscolhida === s.id, [...papeis.values()].filter((v) => v.i === x.i && v.papel.trilha).map((v) => v.papel)); if (obj) { salas[x.i].g.add(obj); longas.set(s.id, { chave, dono, obj }); } continue; }
        const y = s.mapa ? papeis.get(s.mapa) : undefined; if (!y || y.i !== x.i) continue;
        const a = x.papel.caixas.find((c) => c.no.id === s.de), b = y.papel.caixas.find((c) => c.no.id === s.para); if (!a || !b) continue;
        const chave = JSON.stringify([pt(x.papel, a), pt(y.papel, b), s.cor, setaEscolhida === s.id, cena2(x.i)]); ficam.add(s.id);
        const ja = longas.get(s.id); if (ja?.chave === chave) continue; if (ja) { descartarSeta(ja.obj); longas.delete(s.id); }
        const obj = setaEntreMapas(salas[x.i].g, x.papel, y.papel, s, setaEscolhida === s.id, [...papeis.values()].filter((v) => v.i === x.i && v.papel.trilha).map((v) => v.papel)); if (obj) { salas[x.i].g.add(obj); longas.set(s.id, { chave, dono, obj }); } }
      // as que saem de uma obra ou de uma esfera
      for (let i = 0; i < salas.length; i++) { const nome = chaveDaSala(lista.current[i]); for (const s of setasRef.current?.[nome] ?? []) { const a = pontaNoMundo(i, s.a), b = pontaNoMundo(i, s.b); if (!a || !b) continue; ficam.add(s.id); /* a obra ainda não chegou, ou o balão saiu: a seta espera */
        const on = setaAbertaRef.current?.id === s.id, curva = curvaPeloAr(a, b), chave = JSON.stringify([[curva.v0, curva.v1, curva.v2, curva.v3].map((v) => v.toArray().map((q) => q.toFixed(3))), s.cor, on]), ja = longas.get(s.id); if (ja?.chave === chave) continue; if (ja) descartarSeta(ja.obj);
        const obj = setaPeloAr(salas[i].g, s.id, curva, s.cor, on); salas[i].g.add(obj); longas.set(s.id, { chave, dono: "", obj }); } }
      const px = puxandoRef.current, m = px?.a && pontaNoMundo(px.i!, px.a); marcaDaSaida.removeFromParent(); if (m) { salas[px!.i!].g.add(marcaDaSaida); marcaDaSaida.position.copy(salas[px!.i!].g.worldToLocal((m.borda ? m.p.clone().addScaledVector(m.n ?? new THREE.Vector3(), 0.02) : m.p.clone()))); }
      for (const [id, l] of longas) if (!ficam.has(id)) { descartarSeta(l.obj); longas.delete(id); }
    };
    const porNoLugar = (x: Posta) => { const { p, r, alt } = x.d; x.bloco[0] = p[0]; x.bloco[1] = p[2]; x.bloco[2] = x.bloco[3] = alt !== undefined ? r * 0.8 : -9; /* a que o usuário põe não barra o caminho */ if (!x.g) return; x.g.position.set(p[0], p[1] - x.alt, p[2]); x.chao!.visible = alt !== undefined; x.g.updateMatrixWorld(true); };
    const fazerEsferas = async () => {
      const quer = new Map(salas.flatMap((_, i) => esferasDaSala(daObra.get(i) ?? [], esferasRef.current?.[chaveDaSala(lista.current[i])]).map((d) => [d.id, { d, i }] as const))), prontas: Promise<unknown>[] = []; let mudou = false;
      for (const [id, x] of postas) if (!quer.has(id)) { x.g?.removeFromParent(); x.bloco[2] = x.bloco[3] = -9; grupos.delete(chaveDaEsfera(id)); postas.delete(id); mudou = true; }
      for (const [id, { d, i }] of quer) { const json = JSON.stringify([i, d.s, d.t, d.itens, d.r, d.b, d.le, d.rl]); let x = postas.get(id);
        if (x?.json === json) { if (pega?.x !== x && JSON.stringify(x.d) !== JSON.stringify(d)) { x.d = d; porNoLugar(x); mudou = true; } continue; }
        if (!x) { postas.set(id, (x = { json, i, d, alt: 0, bloco: [0, 0, -9, -9] })); blocos.get(salas[i].g)?.push(x.bloco); } x.json = json; x.d = d; porNoLugar(x); const q = x, semente = 1 + [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 9;
        prontas.push(fazerEsfera({ simbolo: d.s, titulo: d.t, itens: d.itens, baloes: d.b, d: 0, y: d.alt ?? 0, r: d.r, le: d.le, rl: d.rl }, semente).then(async (f) => { if (!vivo) return; if (aberta1) await r.compileAsync(f.g, cam, cena); if (!vivo || postas.get(id) !== q || q.json !== json) return;
          q.g?.removeFromParent(); q.g = f.g; q.casca = f.casca; q.baloes = f.baloes; q.itens = f.itens; q.baixo = f.baixo; q.chao = f.chao; q.alt = d.alt ?? 0; q.anda = f.anda; porNoLugar(q); salas[q.i].g.add(f.g); grupos.set(chaveDaEsfera(id), { grupo: f.casca, sala: salas[q.i].g }); q.anda(performance.now() / 1000, pos); fazerSetas(); }).catch((e) => console.error("esfera", e))); }
      if (mudou) fazerSetas(); await Promise.all(prontas);
    };
    porEsferas.current = () => { fazerEsferas(); }; acharEsfera.current = (id) => postas.get(id)?.d;
    /** A esfera sob o mouse (se nada estiver na frente dela). */
    const esferaNoMouse = (e: PointerEvent, exata = true) => { ray.setFromCamera(mirar(e.clientX, e.clientY), cam); let m: { x: Posta; ponto: THREE.Vector3; dist: number } | null = null;
      for (const x of postas.values()) { if (!x.casca || !salas[x.i].g.visible) continue; const h = ray.intersectObjects([x.casca, ...(x.baloes ?? [])], true)[0]; if (h && h.distance < (m?.dist ?? Infinity)) m = { x, ponto: h.point, dist: h.distance }; }
      if (m && exata) { const f = frenteDe(ray, cena, new Set(m.x.g ? [m.x.g] : [])); if (f && f.dist < m.dist) return null; } return m; };
    const PARA_BAIXO = new THREE.Vector3(0, -1, 0);
    /** Leva a esfera com o mouse: à distância em que foi pega (a roda muda), sem atravessar parede, chão nem sair da sala. */
    const levar = (ultimo = false) => { const k = pega; if (!k?.x.g) return; const x = k.x, sa = salas[x.i], so = new Set([x.g!]), v = new THREE.Vector3(); ray.setFromCamera(mirar(k.e.clientX, k.e.clientY), cam); ray.ray.at(k.dist, v).add(k.off);
      const dir = v.clone().sub(cam.position), d = dir.length(), agora = performance.now(); dir.normalize(); if (ultimo || agora - k.quando > 70) { k.quando = agora; ray.set(cam.position, dir); ray.far = Infinity; const f = frenteDe(ray, cena, so); k.max = f ? Math.max(0.5, f.dist - x.d.r * 1.3) : Infinity; }
      v.copy(cam.position).addScaledVector(dir, Math.min(d, k.max)); if (ultimo) { ray.set(v, PARA_BAIXO); ray.far = x.d.r + 0.05; const f = frenteDe(ray, cena, so); ray.far = Infinity; if (f) v.y += x.d.r + 0.05 - f.dist; }
      const l = sa.g.worldToLocal(v); if (!dentroDaLargura(sa.est, sa.L, l.x, 0) || l.z > 0 || l.z < -sa.C) return; const { alt: _a, ...resto } = x.d; x.d = { ...resto, p: l.toArray().map((q) => +q.toFixed(3)) as [number, number, number] }; porNoLugar(x); };
    novaEsfera.current = (c) => { const i = Math.max(0, naSala), sa = salas[i]; if (!sa) return; // nasce na frente de quem olha; se houver parede, antes dela
      const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); ray.set(cam.position, dir); const f = frenteDe(ray, cena, semObras()), v = cam.position.clone().addScaledVector(dir, Math.min(1.9, Math.max(0.9, (f?.dist ?? 9) - 0.5))); v.y -= 0.05; const id = novoId(), sala = chaveDaSala(lista.current[i]);
      esferaCb.current?.(sala, id, { id, s: c.s, t: c.nome, p: sa.g.worldToLocal(v).toArray().map((q) => +q.toFixed(3)) as [number, number, number], r: 0.36 }); setEsferaAberta({ sala, id }); };
    const fazerMapas = () => {
      fazerEsferas();
      const quer = new Map(salas.flatMap((_, i) => (mapasRef.current?.[chaveDaSala(lista.current[i])] ?? []).map((m) => [m.id, { m, i }] as const))), editando = mao.current?.id;
      for (const [id, x] of papeis) if (!quer.has(id) && id !== editando) { x.papel.descartar(); papeis.delete(id); }
      fazerSetas();
      for (const [id, { m, i }] of quer) { if (id === editando || papeis.get(id)?.json === jsonDe(i, m)) continue; const x = papelDe(i, id); x.json = jsonDe(i, m);
        Promise.all([figurasDoMapa(adesivosDoMapa(m.raiz)).catch(() => new Map<string, HTMLImageElement>()), fontesDoMapa()]).then(([figs]) => { if (vivo && papeis.get(id) === x && x.json === jsonDe(i, m) && mao.current?.id !== id) { x.papel.pintar(m, figs); fazerSetas(); acomodarMapas(); } }).catch((e) => console.error("mapa mental", e)); }
    };
    porMapas.current = fazerMapas; porSetas.current = fazerSetas;
    // chegou uma obra ou mudou um título: os mapas que ficariam em cima dela vão para o lugar livre mais perto (os outros não saem do lugar)
    acomodarMapas = () => { clearTimeout(espera); espera = window.setTimeout(() => { if (!vivo) return;
      for (let i = 0; i < salas.length; i++) { const l = [...papeis.values()].filter((x) => x.i === i && x.papel.trilha).map((x) => x.papel); if (!l.length) continue;
        l.forEach((x) => x.acomodar([])); const firmes = l.filter((x) => x.livre); for (const x of l) if (!x.livre) { x.acomodar(firmes); firmes.push(x); } }
      fazerSetas(); agendarBancos(); }, 60); };
    // abre as salas até a da apostila aberta; as seguintes só abrem quando você chega na saída da última aberta
    const ate = Math.max(0, lista.current.findIndex((x) => x.atual));
    for (let i = 0; i <= ate; i++) abrirSala(i);
    fazerMapas();
    aCaminho.current.clear();

    // câmera em 1ª pessoa na entrada, olhando para o fundo da sala
    const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 200);
    const pos = new THREE.Vector3(0, OLHO, -1);
    let yaw = 0, pitch = 0, olho = OLHO;
    /** Altura do piso (só muda nas escadas). */
    let andar = 0; // salas de nogueira: altura do piso onde se está (platô, escada e balcão; as salas seguintes ao platô ficam na altura dele)
    const chao = (x: number, z: number) => {
      for (const sa of salas) { if (!ehPropria(sa.est) || !sa.g.visible) continue; tmp.set(x, 0, z); sa.g.worldToLocal(tmp);
        const h = pisoProprio(sa.est, tmp.x, tmp.z, andar - alturaDe(sa.g), 0.05); if (h !== null && Math.abs(h - (andar - alturaDe(sa.g))) < 0.6) return (andar = alturaDe(sa.g) + h); }
      for (const c of corredores) { if (!c.fora || !c.g.visible) continue; tmp.set(x, 0, z); c.g.worldToLocal(tmp); const h = pisoDoCaminho(tmp.x, tmp.z, andar - alturaDe(c.g), c.fora.sobe); if (h !== null) return (andar = alturaDe(c.g) + h); }
      if (andar) return andar;
      for (const sa of salas) { if (!sa.esc || !sa.g.visible) continue; tmp.set(x, 0, z); sa.g.worldToLocal(tmp);
      const h = alturaDaEscada(tmp.x, tmp.z, sa.C, sa.esc.frente, sa.esc.fundo); if (h) return h; } return 0; };
    { // começa na entrada da sala da apostila aberta, olhando para o fundo dela
      const sa = salas[ate] ?? salas[0];
      if (sa && ehPropria(sa.est)) andar = alturaDe(sa.g);
      if (sa) { pos.copy(sa.g.localToWorld(new THREE.Vector3(sa.est === "bloco" ? 1.6 : sa.est === "arquivo" ? -3.4 : sa.est === "cubo" ? -5.3 : sa.est === "fortaleza" ? 0.6 : sa.est === "nascente" ? 0.9 : 0, OLHO, ehPropria(sa.est) ? -0.6 : sa.esc?.frente ? -ESCADA.RUN - (sa.est === "bloco" ? 0.4 : 0.8) : -1))); // com escada na entrada: já em cima, no piso da sala
        const q = sa.g.getWorldQuaternion(new THREE.Quaternion()); yaw = new THREE.Euler().setFromQuaternion(q, "YXZ").y;
        if (sa.est === "bloco") yaw += 0.7; else if (sa.est === "arquivo") yaw -= 0.12; else if (sa.est === "cubo") yaw -= 0.36; } // arquivo: na ala livre, com o núcleo central de lado; // (22/12) bloco: recuado e ~40° para a esquerda, vendo os corredores em L e o bloco em perspectiva
    }
    (window as unknown as { __irPara?: (x: number, z: number, y: number, h?: number, p?: number, a?: number) => void }).__irPara = (x, z, y, h = OLHO, p = 0, a = andar) => { sentado = null; pos.set(x, h, z); olho = h; yaw = y; pitch = p; andar = a; }; /* só para testes */
    (window as unknown as { __onde?: () => number[] }).__onde = () => [pos.x, pos.y, pos.z, yaw, pitch].map((q) => +q.toFixed(3)); /* só para testes */
    (window as unknown as { __pode?: (x: number, z: number) => boolean }).__pode = (x, z) => pode(x, z); /* só para testes */
    (window as unknown as { __mapa?: () => unknown }).__mapa = () => ({ salas: salas.map((s) => { const b = caixaDe(s.g, s.L, s.C); return { est: s.est, x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }; }), corr: corredores.map((c) => { const b = caixaDe(c.g, PORTA_L, c.len); return { x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }; }) }); /* só para testes */
    // ——— salas acesas: só a sua e as vizinhas. Tudo (fotos, luzes, sombras, reflexo) é preparado aos poucos ANTES de aparecer ———
    type Vista = { salas: Set<number>; sombras: Set<number> };
    let vista: Vista = { salas: new Set(), sombras: new Set() }, pedidaVista = "", aberta1 = false;
    const quadroSeguinte = () => new Promise<void>((ok) => requestAnimationFrame(() => ok()));
    const acender = (v: Vista) => { salas.forEach((sa, i) => { sa.g.visible = v.salas.has(i); }); corredores.forEach((c) => { c.g.visible = v.salas.has(c.para); }); for (const f of focos) f.s.castShadow = [...v.sombras].some((i) => salas[i]?.g === f.sala); };
    const chegadas = new Map<number, Promise<unknown>>();
    /** Sala 9 do Tributário: a Estela de Hammurabi (a lei escrita em pedra), de pé no fundo da sala, de frente para quem entra. Modelo de pmanuelian (Sketchfab, CC-BY-NC-SA 4.0): crédito em public/galerias/salas/LEIA-ME-estela.txt */
    /** Plaquinha do título nas obras que não são quadro de aula (estela, afresco): troca na hora. Fica na sala, não na obra: número não se prende nela. */
    const legendar = (chave: string, g: THREE.Object3D, poe: (c: { malha: THREE.Mesh; alt: number }) => void, ...medidas: number[]) => {
      let cartela: THREE.Mesh | null = null, escrito = "";
      const porTitulo = () => { const t = titulosRef.current?.[chave] || (RELEVOS.find((q) => q.chave === chave)?.titulo ?? ""); if (!vivo || t === escrito) return; escrito = t; if (cartela) { descartarCartela(cartela); cartela = null; } const c = cartelaDoTitulo(t, ...medidas); if (!c) return; cartela = c.malha; poe(c); g.add(cartela); };
      cartelas.current.set(chave, porTitulo); document.fonts.load('500 40px "Newsreader Variable"').catch(() => {}).then(porTitulo);
    };
    /** Adesivos colados na tela cheia aparecem na sala também nas obras que não são quadro de aula (usuário, 31/12). peca: nas mesmas medidas do .glb da tela cheia. */
    const colar = (chave: string, peca: THREE.Object3D) => { const cola = () => { r.shadowMap.needsUpdate = true; if (vivo) colarNaPeca(peca, adesivosRef.current?.[chave] ?? [], chave); }; colagens.current.set(chave, cola); cola(); };
    const pôrEstela = async (g: THREE.Object3D) => { try { if (!vivo) return; const { scene } = await new GLTFLoader().loadAsync("/galerias/salas/estela-de-hammurabi.glb"), caixa = new THREE.Box3().setFromObject(scene), k = ESTELA.alto / (caixa.max.y - caixa.min.y), pai = new THREE.Group(); scene.position.set(-(caixa.max.x + caixa.min.x) / 2, -caixa.min.y, -(caixa.max.z + caixa.min.z) / 2); pai.add(scene); { const s = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3()), base = baseDaEstela(s.x * k, s.z * k, await new THREE.TextureLoader().loadAsync("/galerias/salas/marmore-preto.jpg")); base.position.set(ESTELA.x, 0, ESTELA.z); base.rotation.y = Math.PI / 2; const beira = new THREE.Box3().setFromObject(base).max.x; g.add(base); legendar(CHAVE_DA_ESTELA, g, ({ malha, alt }) => { malha.rotation.set(-0.9, Math.PI / 2, 0, "YXZ"); malha.position.set(beira + 0.12 + alt * 0.4, (alt / 2) * Math.cos(0.9) + 0.012, ESTELA.z); } /* escultura: inclinada no chão, à frente */); } /* a base é da sala, não da obra: número só se prende na pedra */ pai.rotation.y = Math.PI / 2; /* o nó do .glb já leva a frente para +z; aqui ela olha para +x, para quem vê a parede da esquerda */ pai.scale.setScalar(k); pai.position.set(ESTELA.x, ESTELA.base, ESTELA.z); { const foco = new THREE.SpotLight(0xffd6a3, 260, 16, 0.3, 0.6, 1.6); foco.position.set(ESTELA.x + 2.6, ESTELA.luz, ESTELA.z); foco.target.position.set(ESTELA.x, 1.4 + ESTELA.base, ESTELA.z); g.add(foco, foco.target); } /* foco quente na estela (regra das obras) */ scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; const mt = m.material as THREE.MeshStandardMaterial; mt.roughness = 1; mt.envMapIntensity = 0.5; } }); pai.name = "estela"; scene.traverse((o) => { o.userData.chave = CHAVE_DA_ESTELA; }); alvos.push(pai); g.add(pai); colar(CHAVE_DA_ESTELA, scene); grupos.set(CHAVE_DA_ESTELA, { grupo: pai, sala: g as THREE.Group }); /* escultura é obra: aceita número, como o quadro */ } catch (e) { console.error("estela", e); } };
    const registrarAfresco = (g: THREE.Object3D) => { const a = g.getObjectByName("afresco"); if (!a || !vivo) return; a.traverse((o) => { o.userData.chave = CHAVE_DO_AFRESCO; }); alvos.push(a); grupos.set(CHAVE_DO_AFRESCO, { grupo: a as THREE.Group, sala: g as THREE.Group }); colar(CHAVE_DO_AFRESCO, a); /* pintura na parede é obra: número e tela cheia */ const foco = new THREE.SpotLight(0xffd6a3, 120 /* 31/12: "nao colocou luz na outra obra de rafael" */, 16, 0.34, 0.8, 1.6), meio = AFRESCO.y0 + AFRESCO.h / 2; foco.position.set(a.position.x + 3.2, AFRESCO.luz, AFRESCO.z); foco.target.position.set(a.position.x, meio, AFRESCO.z); g.add(foco, foco.target); legendar(CHAVE_DO_AFRESCO, g, ({ malha, alt }) => { malha.rotation.y = Math.PI / 2; malha.position.set(a.position.x + 0.012, AFRESCO.y0 + AFRESCO.h + 0.1 + alt / 2, AFRESCO.z); } /* logo acima da pintura, como nos quadros */, AFRESCO.l, 0.5, 0.13); };
    const registrarPoster = (g: THREE.Object3D) => { const a = g.getObjectByName("poster"); if (!a || !vivo) return; a.traverse((o) => { o.userData.chave = CHAVE_DO_POSTER; }); alvos.push(a); grupos.set(CHAVE_DO_POSTER, { grupo: a as THREE.Group, sala: g as THREE.Group }); colar(CHAVE_DO_POSTER, a); legendar(CHAVE_DO_POSTER, g, ({ malha, alt }) => { malha.rotation.y = Math.PI / 2; malha.position.set(a.position.x + 0.012, POSTER.y0 + POSTER.h + 0.16 + alt / 2, POSTER.z); } /* acima da fita */, 1.5, 0.45, 0.12); };
    /** Sala 9: os dois relevos de Neumagen na parede do fundo, cada um com o seu foco quente. */
    const porRelevos = async (g: THREE.Object3D) => { document.fonts.load('italic 600 100px "Newsreader Variable"').catch(() => {}).then(() => { if (vivo) g.add(arcoDaVolta()); }); for (const q of RELEVOS) { try { if (!vivo) return; const { scene } = await new GLTFLoader().loadAsync(`/galerias/salas/relevo-${q.obra}.glb`), a = new THREE.Group(); scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; /* a sombra do entalhe já está na textura; a calculada pontilhava */ const mt = m.material as THREE.MeshStandardMaterial; if (mt.map) mt.map.anisotropy = 8; if (mt.name === "ouro") mt.envMapIntensity = 1.4; /* as moedas reluzem */ } }); a.add(scene); a.position.set(RELEVO.x, RELEVO.y, RELEVO.z + q.dz); a.rotation.y = -Math.PI / 2; a.scale.setScalar(q.escala); a.traverse((o) => { o.userData.chave = q.chave; }); g.add(a); alvos.push(a); grupos.set(q.chave, { grupo: a, sala: g as THREE.Group }); colar(q.chave, a);
      const foco = new THREE.SpotLight(0xffd6a3, 130, 14, 0.27, 0.7, 1.6); foco.position.set(RELEVO.x - 2.4, RELEVO.luz, RELEVO.z + q.dz); foco.target.position.set(RELEVO.x, RELEVO.y, RELEVO.z + q.dz); g.add(foco, foco.target);
      legendar(q.chave, g, ({ malha, alt }) => { malha.rotation.y = -Math.PI / 2; malha.position.set(RELEVO.x - 0.01, RELEVO.y - q.alt / 2 - 0.1 - alt / 2, RELEVO.z + q.dz); }, Math.max(q.larg, 1.72) * 0.95, 0.36, 0.11 /* a plaquinha não encolhe com a peça: tem de dar para ler */); r.shadowMap.needsUpdate = true; } catch (e) { console.warn("relevo", q.obra, e); } } };
    const montarNogueira = async (i: number) => { const sa = salas[i]; if (ehTributario(sa.est)) { const mt = pedras(sa.est); if (mt.agua instanceof THREE.ShaderMaterial) relogiosTrib.push(mt.agua.uniforms.tempo as { value: number }); await construirTributario(sa.g, mt, { primeira: !i, ultima: sa.pe === null }, sa.est); if (sa.est === "incidencia") { await pôrEstela(sa.g); registrarAfresco(sa.g); registrarPoster(sa.g); await porRelevos(sa.g); } } if (ehNogueira(sa.est)) await construirNogueira(sa.g, sa.est, madeira(), { primeira: !i, ultima: sa.pe === null }, async () => { await quadroSeguinte(); return vivo; }, aberta1 ? 6 : 60); };
    /** Tributário: o cânion e a escada que levam à sala i. Se faltar alguma peça, a porta fica fechada e a sala de cima continua abrindo pela aula. */
    const montarFora = async (i: number) => { const c = corredores.find((x) => x.para === i && x.fora); if (!c) return;
      if (civil) { const mt = pedras("passagem"); c.g.updateWorldMatrix(true, false); mt.paraSala.value.copy(c.g.matrixWorld).invert(); construirPassagem(c.g, mt); c.fora!.pronta = true; return; }
      try { const mt = pedras("fora"), sombra = await construirFora(c.g, mt, Math.floor((i - 1) / 2), c.fora!.sobe); relogiosTrib.push(mt.rio.tempo); await noQuadro(() => sombra(r)); c.fora!.pronta = true; povoarCanion(c.g, ANDAR, c.fora!.sobe, i).then((f) => { canionVivo.push({ g: c.g, f }); (window as unknown as { __canion?: (x: number, y: number, z: number) => number[] }).__canion = (x, y, z) => c.g.localToWorld(V().set(x, y, z)).toArray(); /* só para testes */ }).catch((e) => console.error("bichos do cânion", e)); } catch (e) { console.error("escada na rocha", e); } };
    // O COMPANHEIRO da matéria: anda pela sala com você e muda de sala junto
    let luzDoAmigo = luzDosBichos("constitucional", ""), amigo: Companheiro | null = null, dodo: Companheiro | null = null, bichoAgora: ReturnType<typeof bichoDe> | null = null, pediuAmigo = false; const temProprias = salas.some((x) => ehPropria(x.est)), caixas = new WeakMap<THREE.Object3D, THREE.Box3>(), degraus = new Map<string, number>(), raio = new THREE.Raycaster();
    const comAltura = <T,>(y: number, f: () => T) => { const a = andar, p = pos.y; andar = temProprias || lista.current.some((x) => x.estilo && ehPropria(x.estilo)) ? y : 0; pos.y = olho + y; const r = f(); andar = a; pos.y = p; return r; };
    const pertoDe = new Map<string, THREE.Object3D[]>(), degrauEm = (x: number, z: number, y: number) => { x = Math.round(x / 0.025) * 0.025; z = Math.round(z / 0.05) * 0.05; const k = `${Math.round(x * 40)},${Math.round(z * 20)},${Math.round(y / 0.12)}`; let h = degraus.get(k); if (h === undefined) { h = y; /* mede sempre no meio da casinha: perto da quina, a resposta é a mesma para todas as patas */
        const c = `${Math.floor(x)},${Math.floor(z)},${Math.floor(y / 0.5)}`; let perto = pertoDe.get(c); if (!perto) { perto = []; const X0 = Math.floor(x), Z0 = Math.floor(z), Y0 = Math.floor(y / 0.5) * 0.5; for (const g of [...salas.map((q) => q.g), ...corredores.map((q) => q.g)]) if (g.visible) g.traverseVisible((o) => { const e = o as THREE.Mesh; if (!e.isMesh || (e as unknown as THREE.InstancedMesh).isInstancedMesh || (e.material as THREE.Material).transparent) return; let b = caixas.get(e); if (!b) caixas.set(e, (b = new THREE.Box3().setFromObject(e))); if (b.max.x > X0 - 0.02 && b.min.x < X0 + 1.02 && b.max.z > Z0 - 0.03 && b.min.z < Z0 + 1.03 && b.max.y > Y0 - 0.25 && b.min.y < Y0 + 0.75) perto!.push(e); }); if (pertoDe.size > 60) pertoDe.clear(); pertoDe.set(c, perto); }
        raio.set(V().set(x, y + 0.22, z), V().set(0, -1, 0)); raio.far = 0.44; const t = raio.intersectObjects(perto.filter((o) => !ehPesada(o as THREE.Mesh)), false).find((q) => q.face && Math.abs(q.face.normal.y) > 0.6); let achou = t ? t.point.y : null; for (const o of perto) if (ehPesada(o as THREE.Mesh)) { const a = alturaNaMalha(o as THREE.Mesh, x, z, y + 0.22, y - 0.22); if (a !== null && (achou === null || a > achou)) achou = a; } if (achou !== null) h = achou; if (degraus.size > 12000) degraus.clear(); degraus.set(k, h); } return h; };
    // as beiras d'água da sala: de onde ele alcança a água sem entrar nela. Procura aos pouquinhos (0,6 ms por quadro), uma vez por sala
    const beiras = new Map<number, Beira[]>(), procuras = new Map<number, Generator<void>>(), beirasDaSala = () => beiras.get(aquiE) ?? [];
    const procurar = () => { const i = aquiE; if (!vidasDe.has(i) || !salas[i]) return; let q = procuras.get(i); if (!q) { const l: Beira[] = []; beiras.set(i, l); procuras.set(i, (q = acharBeiras(salas[i].g, l))); } const t0 = performance.now(); while (performance.now() - t0 < 0.6 && !q.next().done); };
    const nadando = new Map<number, { x: number; z: number }[]>(); // os patos de cada sala, para se ouvir
    const soltarPatos = (i: number, lago: Lago_, k: number) => { const { g, est } = salas[i]; porPatos(g, lago, luzDosBichos("civil", est), i * 5 + k).then((q) => { vivos.get(i)?.push(q.anda); nadando.set(i, [...(nadando.get(i) ?? []), ...q.nados]); ((window as unknown as { __patos?: unknown[] }).__patos ??= []).push({ g, lago, ...q }); /* só para testes */ }, (e) => console.error("patos", e)); };
    const molha = (o: THREE.Object3D) => { const h: THREE.Intersection[] = []; THREE.Mesh.prototype.raycast.call(o as THREE.Mesh, raio, h); return h.length > 0; }; // a água das fontes deixa o clique passar: aqui ela conta
    function* acharBeiras(g: THREE.Object3D, l: Beira[]): Generator<void> { const laminas: THREE.Object3D[] = [], y0 = alturaDe(g), de = V(), baixo = V().set(0, -1, 0); g.traverse((o) => { if (o.name === "agua") laminas.push(o); });
      for (const o of laminas) { const b = new THREE.Box3().setFromObject(o), agua = b.max.y, cabe: Beira[] = [];
        for (let x = b.min.x - 0.9; x < b.max.x + 0.9; x += 0.3) for (let z = b.min.z - 0.9; z < b.max.z + 0.9; z += 0.6) { yield; const y = comAltura(y0, () => (pode(x, z) ? chao(x, z) : null)); if (y === null || agua - y > 0.55 || agua - y < -0.5) continue; let m: Beira | null = null;
          for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; for (let s = 0.2; s < (m?.s ?? 0.95); s += 0.05) { const X = x + Math.cos(a) * s, Z = z - Math.sin(a) * s; if (X < b.min.x || X > b.max.x || Z < b.min.z || Z > b.max.z) continue; raio.set(de.set(X, agua + 0.3, Z), baixo); raio.far = 0.6;
            if (molha(o) && (agua > y || !comAltura(y, () => pode(X, Z)))) { m = { x, z, rumo: a, s, r: agua - y }; break; } } } // não a água que corre por baixo do piso
          if (m) cabe.push(m); }
        for (let k = 0; k < cabe.length; k += Math.max(1, Math.ceil(cabe.length / 14))) l.push(cabe[k]); }
      // os patos do Civil: a água vista de cima, um ponto por quadro
      const i = salas.findIndex((s) => s.g === g); if (ehCivil(salas[i].est) && !LAGOS[salas[i].est]) for (const o of laminas) { const b = new THREE.Box3().setFromObject(o), p = V(), molhado: [number, number][] = []; g.worldToLocal(b.min); g.worldToLocal(b.max); const b2 = new THREE.Box3().setFromPoints([b.min, b.max]); if ((b2.max.x - b2.min.x) * (b2.max.z - b2.min.z) < 6) continue;
        for (let x = Math.ceil(b2.min.x / PASSO); x * PASSO < b2.max.x; x++) for (let z = Math.ceil(b2.min.z / PASSO); z * PASSO < b2.max.z; z++) { raio.set(g.localToWorld(p.set(x * PASSO, b2.max.y + 1, z * PASSO)), baixo); raio.far = 1.15; if (raio.intersectObject(g, true).find((q) => q.object.visible)?.object.name === "agua") molhado.push([x, z]); yield; }
        const lago = aguaLivre(b2.max.y, molhado); if (lago) soltarPatos(i, lago, laminas.indexOf(o) + 1); } }
    (window as unknown as { __procura?: () => void }).__procura = () => { for (const q of procuras.values()) while (!q.next().done); }; /* só para testes: mede a água de uma vez */
    // onde gato pula: bancos, bases, molduras largas e esculturas; só com apoio medido para o corpo inteiro. Um raio por vez, sem pesar
    const poleirosDe = new Map<number, Poleiro[]>(), subidas = new Map<number, Generator<void>>(), poleiros = () => poleirosDe.get(aquiE) ?? [];
    const medirPoleiros = () => { const i = aquiE; if (!vidasDe.has(i) || !salas[i] || !(bichoAgora?.gato || bichoAgora?.salta)) return; let q = subidas.get(i); if (!q) { const l: Poleiro[] = []; poleirosDe.set(i, l); subidas.set(i, (q = acharPoleiros(salas[i].g, l))); } const t0 = performance.now(); while (performance.now() - t0 < 0.5 && !q.next().done); };
    function* acharPoleiros(g: THREE.Object3D, l: Poleiro[]): Generator<void> { const y0 = alturaDe(g), baixo = new THREE.Vector3(0, -1, 0), p = new THREE.Vector3(), c = new THREE.Vector3(), obras = [...frentes.values()].map((q) => q.suporte).filter((o) => { for (let a: THREE.Object3D | null = o; a; a = a.parent) if (a === g) return true; return false; });
      const pecas: { o: THREE.Object3D; base: THREE.Object3D; b: THREE.Box3; pesada?: boolean }[] = obras.map((o) => { const inv = o.matrixWorld.clone().invert(), b = new THREE.Box3(), m = new THREE.Matrix4(); let tri = 0; o.traverseVisible((q) => { const e = q as THREE.Mesh; if (!e.isMesh) return; tri += (e.geometry.index?.count ?? e.geometry.getAttribute("position").count) / 3; e.geometry.computeBoundingBox(); b.union(e.geometry.boundingBox!.clone().applyMatrix4(m.multiplyMatrices(inv, e.matrixWorld))); }); return { o, base: o, b, pesada: tri > 60000 }; }), leves: THREE.Object3D[] = []; g.traverseVisible((q) => { const e = q as THREE.Mesh; if (e.isMesh && (e.geometry.index?.count ?? e.geometry.getAttribute("position").count) < 180000) leves.push(e); }); const bateEm = () => raio.intersectObjects(leves, false).length > 0; // os raios não atravessam malha pesada: ela é medida de uma vez, por `relevo`
      for (const [x, z, hw, hd] of blocos.get(g) ?? []) if (Math.min(hw, hd) > 0.2 && !obras.some((o) => Math.hypot(g.worldToLocal(o.getWorldPosition(c)).x - x, c.z - z) < 0.6)) pecas.push({ o: g, base: g, b: new THREE.Box3(new THREE.Vector3(x - hw, 0, z - hd), new THREE.Vector3(x + hw, 1, z + hd)) });
      for (const { o, base, b, pesada } of pecas) { if (b.isEmpty() || Math.max(b.max.x - b.min.x, b.max.z - b.min.z) < 0.3 || Math.min(b.max.x - b.min.x, b.max.z - b.min.z) < 0.1) continue; const fina = Math.min(b.max.x - b.min.x, b.max.z - b.min.z) < 0.24, P = fina ? 0.03 : 0.05, faixa = (a: number, z: number): [number, number] => { const t = z - a, k = Math.min(60, Math.floor(t / P)), u = a + (t - k * P) * (t > 60 * P ? 0.3 : 0.5); return [k, u]; }, [n, x0] = faixa(b.min.x, b.max.x), [m, z0] = faixa(b.min.z, b.max.z), H: (number | null)[][] = [];
        if (pesada) { for (let i = 0; i < n; i++) H.push(Array(m).fill(null)); yield* relevo(o, base, H, x0, z0, P, y0); } else for (let i = 0; i < n; i++) { H.push([]); for (let j = 0; j < m; j++) { base.localToWorld(p.set(x0 + (i + 0.5) * P, 0, z0 + (j + 0.5) * P)); raio.set(p.setY(y0 + 4.2), baixo); raio.far = 4; const h = raio.intersectObject(o, true).find((q) => q.object.visible); H[i].push(h ? h.point.y - y0 : null); yield; } }
        const largo = fina ? null : apoioFirme(H, P, 0.25, 1.5), f0 = largo ?? apoioFirme(H, P, 0.25, o === g ? 1.5 : ALCANCE_GATO, SENTADINHO); if (!f0) continue; const baixinho = f0.y > ALCANCE_LEBRE ? apoioFirme(H, P, 0.25, ALCANCE_LEBRE) : null; /* e um lugar que a lebre alcance */ for (const f of [f0, baixinho]) { if (!f) continue; const em = base.localToWorld(new THREE.Vector3(x0 + (f.i + 0.5) * P, 0, z0 + (f.j + 0.5) * P)), giro = Math.atan2(-base.localToWorld(new THREE.Vector3(1, 0, 0)).sub(base.localToWorld(new THREE.Vector3())).z, base.localToWorld(new THREE.Vector3(1, 0, 0)).sub(base.localToWorld(new THREE.Vector3())).x);
        em.y = y0 + f.y; raio.set(p.copy(em).setY(em.y + 0.05), new THREE.Vector3(0, 1, 0)); raio.far = 0.6; if (bateEm()) continue; yield; // cabeça livre
        const frente = giro + (f.deitado ? Math.PI / 2 : 0), livre = (s: number) => { if (pesada) for (let d = 1; d * P < 0.4; d++) { const ang = (f.deitado ? Math.PI / 2 : 0) + (s * Math.PI) / 2, h = H[f.i + Math.round(Math.cos(ang) * d)]?.[f.j - Math.round(Math.sin(ang) * d)]; if (h != null && h > f.y + 0.15) return false; } raio.set(p.copy(em).setY(em.y + 0.15), new THREE.Vector3(Math.cos(frente + (s * Math.PI) / 2), 0, -Math.sin(frente + (s * Math.PI) / 2))); raio.far = 0.4; return !bateEm(); }, esq = livre(1), dir = livre(-1); if (!esq && !dir) continue; // o lado sem parede é o de quem olha
        // dá para andar lá em cima? mede o plano para a frente e para trás, na largura das patas
        const ao = (s: number) => { const di = f.deitado ? 0 : s, dj = f.deitado ? -s : 0, B = Math.ceil(0.055 / P); let k = 0; for (;;) { const i = f.i + di * (k + 1), j = f.j + dj * (k + 1); let ok = true; for (let e = -B; e <= B && ok; e++) { const h = H[i + (dj ? e : 0)]?.[j + (di ? e : 0)]; ok = h != null && Math.abs(h - f.y) < 0.02; } if (!ok) break; k++; } let m = Math.min(2.2, k * P - 0.26); if (m > 0) for (const alto of [0.12, 0.3]) { raio.set(p.copy(em).setY(em.y + alto), new THREE.Vector3(s * Math.cos(frente), 0, -s * Math.sin(frente))); raio.far = m + 0.3; const h = raio.intersectObjects(leves, false)[0]; if (h) m = Math.min(m, h.distance - 0.3); } return Math.max(0, m); }, trilho = { frente: ao(1), atras: ao(-1) }; yield;
        for (let k = 0; k < 8; k++) for (let d = 0.35; d < 1.3; d += 0.1) { const x = em.x + Math.cos((k * Math.PI) / 4) * d, z = em.z - Math.sin((k * Math.PI) / 4) * d; yield; if (!comAltura(y0, () => pode(x, z))) continue; let X = x, Z = z; for (const d of f.y > 1 ? [0.3, 0.2, 0.12] : [0.12]) { const X_ = x + Math.cos((k * Math.PI) / 4) * d, Z_ = z - Math.sin((k * Math.PI) / 4) * d; if (comAltura(y0, () => pode(X_, Z_))) { X = X_; Z = Z_; break; } } /* salta de um pouco mais longe: as patas de trás passam da quina */ l.push({ x: em.x, z: em.z, y: y0 + f.y, dx: X, dz: Z, rumo: frente, fino: largo || f !== f0 ? undefined : dir ? 1 : -1, trilho }); break; } } } }
    // os sons da sala: o que está perto se ouve mais
    const son = new Sons(); sons.current = son; const acordaSom = () => { if (el.offsetParent) son.acorda(); }; window.addEventListener("pointerdown", acordaSom); window.addEventListener("keydown", acordaSom); let andouEu = 0; const antesEu = new THREE.Vector3(), P_ = new THREE.Vector3(); chamaBicho.current = () => { son.assobia(); amigo?.passeio.chama(); dodo?.passeio.chama(); };
    const cenaDoSom = (): Cena => { const i = aquiE, y = pos.y - olho; andouEu += Math.min(0.3, Math.hypot(pos.x - antesEu.x, pos.z - antesEu.z)); antesEu.copy(pos); let agua: Cena["agua"] = null; for (const b of beirasDaSala()) { const x = b.x + Math.cos(b.rumo) * b.s, z = b.z - Math.sin(b.rumo) * b.s, d = Math.hypot(x - pos.x, z - pos.z); if (!agua || d < agua.d) agua = { d, x, z, forte: b.r > 0.15 ? 1 : 0.6 }; }
      const aqui = salas[i]?.g, aves = aqui ? (vidasDe.get(i) ?? []).filter((v) => v.estado !== "fora").map((v) => { aqui.localToWorld(P_.copy(v.p)); return { x: P_.x, z: P_.z, e: v.especie }; }) : [], patos = (nadando.get(i) ?? []).map((v) => { aqui!.localToWorld(P_.set(v.x, 0, v.z)); return { x: P_.x, z: P_.z }; }), p = amigo?.passeio, m = p && bichoAgora;
      return { x: pos.x, z: pos.z, yaw, agua, aves, patos, andou: andouEu, bicho: p && m && Math.abs(p.y - y) < 1.5 ? { x: p.x, z: p.z, andou: p.andou, passada: Math.max(0.12, (m.passo * m.tam) / (m.salta ? 1 : 2)), ronrona: !!m.gato && (p.jeito === "carinho" || (p.mania?.q === "enrosca" && Math.hypot(p.x - pos.x, p.z - pos.z) < 2.5)) } : null }; };
    (window as unknown as { __poleiros?: () => Poleiro[] }).__poleiros = () => { medirPoleiros(); for (const q of subidas.values()) while (!q.next().done); return poleiros(); }; /* só para testes */
    // quem voa na sala dele, no sistema do mundo, para os dois brincarem
    const V_ = new THREE.Vector3(), avesDaSala = (): Amiguinho[] => { const g = salas[aquiE]?.g; return g ? (vidasDe.get(aquiE) ?? []).filter((v) => v.estado === "pousado").map((v) => { const colega = { x: 0, z: 0 }; let com: { x: number; z: number } | null = null; return { onde: () => { if (com) { g.worldToLocal(V_.set(com.x, 0, com.z)); colega.x = V_.x; colega.z = V_.z; } g.localToWorld(V_.copy(v.p)); return { x: V_.x, y: V_.y, z: V_.z, pousado: v.estado === "pousado" }; }, vai: (x, y, z, olha) => { g.worldToLocal(V_.set(x, y, z)); com = olha; return v.convida(V_.x, V_.y, V_.z, colega); }, tchau: () => v.tchau() }; }) : []; };
    let vezDoAmigo = 0; trocaBicho.current = () => { if (pediuAmigo) chamarAmigo().catch((e) => console.error("companheiro", e)); };
    const chamarAmigo = async () => { pediuAmigo = true; const vez = ++vezDoAmigo, valeAinda = () => vivo && vez === vezDoAmigo, m = materiaDe(salas[0].est), b = bichoDe(m), doisJuntos = m === "administrativo" && b !== DODO, alto = (x: number, z: number, y: number) => { for (const sa of salas) { if (sa.est !== "vozes" || !sa.g.visible) continue; tmp.set(x, 0, z); sa.g.worldToLocal(tmp); const h = arquibancadaReal(tmp.x, tmp.z); if (h !== null && Math.abs(h + alturaDe(sa.g) - y) < 0.6) return h + alturaDe(sa.g); } return null; }, /* degrau alto: a altura de verdade, não a rampa lisa de quem visita */ t: Terreno = { alto, piso: (x, z, y) => alto(x, z, y) ?? comAltura(y, () => chao(x, z)), pode: (x, z, y) => comAltura(y, () => pode(x, z)), degrau: degrauEm, externa: () => corredores.some((c) => c.fora && c.g.userData.vendoFora), /* a sombra segue a luz (usuário, 29/12): fora, o sol de fim de tarde (sombra comprida na diagonal); dentro, o foco do teto mais perto (sombra curta, para longe dele) */ luz: (x, z, y) => { const cf = corredores.find((c) => c.fora && c.g.userData.vendoFora && V().set(x, 0, z).applyMatrix4(c.g.matrixWorld.clone().invert()).z < -1.85 /* só quem está lá fora, passada a porta, está no sol; no túnel e na sala vale a sombra comum */); if (cf) { const v = SOL.clone().transformDirection(cf.g.matrixWorld), h = Math.hypot(v.x, v.z) || 1; return { dx: -v.x / h, dz: -v.z / h, k: h / Math.max(0.2, v.y) }; } let melhor: THREE.Vector3 | null = null, dm = 9; for (const f of focos) { if (!f.sala.visible) continue; const q = f.s.getWorldPosition(V()); const dh = Math.hypot(q.x - x, q.z - z); if (q.y > y + 0.6 && dh < dm) { dm = dh; melhor = q; } } return melhor && dm > 0.15 ? { dx: (x - melhor.x) / dm, dz: (z - melhor.z) / dm, k: Math.min(1.2, dm / (melhor.y - y)) } : null; }, beiras: beirasDaSala, poleiros, aves: avesDaSala }, /* os dois não se atravessam */ longeDe = (o: () => Companheiro | null): Terreno["pode"] => (x, z, y) => { const q = o()?.passeio; return t.pode(x, z, y) && !(q && Math.abs(q.y - y) < 0.6 && Math.hypot(q.x - x, q.z - z) < 0.36); }, c = await porCompanheiro(cena, b, doisJuntos ? { ...t, pode: longeDe(() => dodo) } : t); if (!valeAinda()) return c.solta(); if (!doisJuntos) { dodo?.solta(); dodo = null; } else if (!dodo) void porCompanheiro(cena, DODO, { ...t, pode: longeDe(() => amigo) }, -1).then((q) => { if (!valeAinda()) return q.solta(); dodo = q; (window as unknown as { __dodo?: Companheiro }).__dodo = q; }).catch((e) => console.error("dodô", e)); amigo?.solta(); /* sai um, chega o outro */ amigo = c; bichoAgora = b; (window as unknown as { __amigo?: Companheiro }).__amigo = c; /* só para testes */ };
    const canionVivo: { g: THREE.Group; f: Vivos["anda"] }[] = [];
    /** Pássaros, borboletas e vasos da sala i: só depois das obras, para não pousar nem pôr vaso na frente delas. */
    const vidasDe = new Map<number, Vivos["vidas"]>(), vivos = new Map<number, Vivos["anda"][]>(), BANDO: Partial<Record<EstiloSala, [number, number]>> = { janelas: [34, 9], vidro: [38, 8], oceano: [40, 8], crepusculo: [44, 8] };
    (window as unknown as { __vidas?: unknown }).__vidas = vidasDe; /* só para testes */
    (window as unknown as { __bichos?: () => unknown }).__bichos = () => [...vidasDe].flatMap(([i, l]) => l.map((v) => ({ i, e: v.especie, s: v.estado, p: salas[i].g.localToWorld(v.p.clone()).toArray().map((q) => +q.toFixed(2)) }))); /* só para testes */
    // um banco no meio de cada obra e de cada mapa (usuário, 31/12); refeito quando um mapa muda
    const feitos = new Map<THREE.Object3D, { json: string; objs: THREE.Object3D[]; blocos: [number, number, number, number][] }>();
    const porBancos = (i: number) => { const sa = salas[i], { g, L, C, est } = sa, pl = ehForma(est) ? planta(est) : null;
      g.updateWorldMatrix(true, true);
      const paraSala = g.matrixWorld.clone().invert(), medir = (o: THREE.Object3D, nx: number, nz: number) => { const b = new THREE.Box3(), p = new THREE.Box3(), m = new THREE.Matrix4();
        o.traverseVisible((c) => { const q = c as THREE.Mesh; if (!q.isMesh || q.userData.cartela) return; q.geometry.boundingBox ?? q.geometry.computeBoundingBox(); b.union(p.copy(q.geometry.boundingBox!).applyMatrix4(m.multiplyMatrices(paraSala, q.matrixWorld))); });
        const c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()); return { x: c.x, z: c.z, larg: Math.abs(nz) * t.x + Math.abs(nx) * t.z, alto: t.y, meio: c.y }; };
      const chaoEm = (x: number, z: number, y: number) => (ehPropria(est) ? pisoProprio(est, x, z, y, 0.3) : pl ? (dentroDaPlanta(pl, x, z, 0.3) ? 0 : null) : Math.abs(x) < L / 2 - 0.3 && z < -0.3 && z > -C + 0.3 && !(sa.esc?.fundo && z < -C + ESCADA.RUN) && !(sa.esc?.frente && z > -ESCADA.RUN) ? 0 : null);
      const obras: ObraDeFrente[] = [...frentes.values()].filter((f) => f.suporte.parent === g).map((f) => { const y = f.suporte.rotation.y, nx = -f.lado * Math.cos(y), nz = f.lado * Math.sin(y); return { ...medir(f.suporte, nx, nz), nx, nz, y: f.piso }; });
      for (const k of [CHAVE_DO_AFRESCO, CHAVE_DO_POSTER, CHAVE_DA_ESTELA]) { const x = grupos.get(k); if (x?.sala === g) obras.push({ ...medir(x.grupo, 1, 0), nx: 1, nz: 0, y: 0 }); } // as três olham para +x
      for (const q of RELEVOS) { const x = grupos.get(q.chave); if (x?.sala === g) obras.push({ ...medir(x.grupo, -1, 0), nx: -1, nz: 0, y: 0 }); } // os relevos olham para -x
      for (const { papel, i: onde } of papeis.values()) { if (onde !== i || !papel.trilha || papel.caixas.length < 3) continue; // um mapa (balão solto não é)
        const b = new THREE.Box3(); for (const c of papel.caixas) for (const [a, d] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) b.expandByPoint(papel.noMundo(c.x + (a * c.w) / 2, c.y + (d * c.h) / 2).applyMatrix4(paraSala));
        const n = papel.normal.clone().transformDirection(paraSala), h = Math.hypot(n.x, n.z) || 1, nx = n.x / h, nz = n.z / h, c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
        obras.push({ x: c.x, z: c.z, nx, nz, y: chaoEm(c.x + nx * 2, c.z + nz * 2, 0) ?? 0, larg: Math.abs(nz) * t.x + Math.abs(nx) * t.z, alto: t.y, meio: c.y }); }
      const antes = feitos.get(g), json = JSON.stringify(obras.map((o) => Object.values(o).map((v) => v.toFixed(2)))); if (antes?.json === json) return;
      let caixas = blocos.get(g); if (!caixas) blocos.set(g, (caixas = []));
      if (antes) { antes.objs.forEach((o) => o.removeFromParent()); for (const b of antes.blocos) { const k = caixas.indexOf(b); if (k >= 0) caixas.splice(k, 1); } }
      const modelo: ModeloDeBanco = ehCivil(est) ? "granito" : ehTributario(est) ? "concreto" : ehNogueira(est) ? "classico" : "moderno";
      const postos = bancosDasObras(obras, modelo, (x, z, a, b, y) => !(sa.tronco && Math.hypot(x - sa.tronco.x, z - sa.tronco.y) < 2) && !caixas.some(([p, q, w, d]) => Math.abs(x - p) < a + w + 0.55 && Math.abs(z - q) < b + d + 0.55) && [-1, 0, 1].every((k) => [-1, 0, 1].every((m) => { const h = chaoEm(x + k * (a + 0.4), z + m * (b + 0.4), y); return h !== null && Math.abs(h - y) < 0.04; })), assentosDe(est, L, C));
      const meu = { json, objs: [] as THREE.Object3D[], blocos: postos.map((q) => [q.x, q.z, q.w / 2, q.d / 2] as [number, number, number, number]) }; feitos.set(g, meu); diante.set(g, postos); caixas.push(...meu.blocos); sombrear();
      if (postos.length) modeloDeBanco(modelo).then((o) => { if (!vivo || feitos.get(g) !== meu) return; for (const q of postos) { const b = o.clone(); b.position.set(q.x, q.y, q.z); b.rotation.y = q.giro; g.add(b); meu.objs.push(b); } sombrear(); }).catch((e) => console.error("banco", e));
    };
    agendarBancos = () => { clearTimeout(esperaBancos); esperaBancos = window.setTimeout(() => { if (vivo && !sentado) for (const i of vivos.keys()) porBancos(i); }, 400); };
    const naTela = (v: THREE.Vector3) => { const q = v.clone().project(cam), b = r.domElement.getBoundingClientRect(); return { x: b.left + (q.x * 0.5 + 0.5) * b.width, y: b.top + (-q.y * 0.5 + 0.5) * b.height, z: q.z }; };
    const colados = () => { const sa = salas[aquiE]; return sa && { g: sa.g as THREE.Group, m: (sa.g.userData.adesivos ?? new Map()) as Map<string, THREE.Mesh> }; };
    cenaDaSala.current = {
      colar: (x, y, t, prop, minha) => { const c = colados(); if (!c) return null; const k = t ?? (minha ? 1.4 : prop > 1.5 ? 0.35 : 0.5), l = lugarDoAdesivo(mirar(x, y), cam, c.g, k, prop); return l && { ...l, t: +k.toFixed(4) }; },
      meio: (id) => { const m = colados()?.m.get(id); if (!m) return null; const p = naTela(m.getWorldPosition(new THREE.Vector3())); return { x: p.x, y: p.y, prop: (m.userData.prop as number) || 1 }; },
      achar: (x, y) => { const c = colados(); if (!c?.m.size) return null; const q = new THREE.Raycaster(); q.setFromCamera(mirar(x, y), cam); const hs = q.intersectObjects([...c.m.values()].filter((m) => m.visible), false); if (!hs.length) return null; // a sala só é olhada se o mouse está mesmo num adesivo
        const f = q.intersectObject(c.g, true).find((z) => (z.object as THREE.Mesh).isMesh && !z.object.userData.adesivo && z.object.visible); const h = hs.filter((z) => !f || f.distance >= z.distance - 0.03).sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0]; return h ? (h.object.userData.adesivo as string) : null; },
      tela: (id) => { const m = colados()?.m.get(id); if (!m) return null; const p = naTela(m.getWorldPosition(new THREE.Vector3()).addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), -m.getWorldScale(new THREE.Vector3()).y / 2)), b = r.domElement.getBoundingClientRect(); return p.z < 1 ? { x: p.x - b.left, y: p.y - b.top } : null; },
    };
    const habitar = async (i: number) => { const sa = salas[i], { g, L, C, est, pe } = sa, propria = ehPropria(est), anda: Vivos["anda"][] = []; vivos.set(i, anda); lagosDe(est).forEach((l, k) => soltarPatos(i, l, k + 1));
      const materia = materiaDe(est), luz = luzDosBichos(materia, est), pl = ehForma(est) ? planta(est) : null;
      porBancos(i);
      { const chave = `parede:${chaveDaSala(lista.current[i])}`, cola = () => { if (vivo) colarNaPeca(g, adesivosRef.current?.[chave] ?? []); }; colagens.current.set(chave, cola); cola(); }
      const aguas = civ ? aguasDaSala(est, L, C) : [], tanques = blocosDaAgua(aguas), bl = blocos.get(g) ?? [], semAgua = bl.filter((b) => !tanques.some((t) => t.every((q, k) => q === b[k])));
      const altura = (x: number, z: number) => (ehPropria(est) ? pisoProprio(est, x, z, 0, 0.3) : 0);
      const dentro = (x: number, z: number, m: number) => (ehPropria(est) ? pisoProprio(est, x, z, 0, m) !== null : pl ? dentroDaPlanta(pl, x, z, m) : Math.abs(x) < L / 2 - m && z < -m && z > -C + m) && !(sa.esc?.fundo && Math.abs(x) < ESCADA.W / 2 + m && z < -C + ESCADA.RUN + m) && !(sa.esc?.frente && Math.abs(x) < ESCADA.W / 2 + m && z > -ESCADA.RUN - m) && !(sa.tronco && Math.hypot(x - sa.tronco.x, z - sa.tronco.y) < (sa.canteiro ?? 0.5) + m) && !(est === "divisoria" && Math.abs(z + C / 2) < 0.3 + m && Math.abs(x) > DIV_VAO / 2 - m);
      const bate = (l: [number, number, number, number][], x: number, z: number, m: number) => l.some(([a, b, w, d]) => Math.abs(x - a) < w + m && Math.abs(z - b) < d + m), livre = (x: number, z: number, m: number) => dentro(x, z, m) && !bate(blocos.get(g) ?? bl, x, z, m);
      // vasos: nos cantos, sem tapar obra, mapa nem passagem
      const v = V(), local = (o: THREE.Object3D) => { o.getWorldPosition(v); g.worldToLocal(v); return { x: v.x, z: v.z }; }, frente = [...frentes.values()].filter((f) => f.suporte.parent === g), chave = chaveDaSala(lista.current[i]);
      const ocupado = [...(ehPropria(est) ? Array.from({ length: 24 }, (_, k) => ({ ...lugarProprio(est, k), r: 0.95 })) : []), ...frente.map((f) => { const b = new THREE.Box3().setFromObject(f.suporte), t = b.getSize(V()); return { ...local(f.suporte), r: 0.35 + Math.max(t.x, t.z) / 2 }; }), ...(mapasRef.current?.[chave] ?? []).map((m) => ({ x: m.p[0], z: m.p[2], r: 1.6 })), ...(esferasRef.current?.[chave] ?? []).map((m) => ({ x: m.p[0], z: m.p[2], r: 1 })), { x: 0, z: 0, r: ehTributario(est) ? 3.4 : 2.2 }, ...(est === "cupula" ? [{ x: 0, z: -7, r: 3 }] : []), ...(pe === null ? [] : [{ x: ehPropria(est) ? (saidaPropria(est) as { x?: number }).x ?? -L / 2 : -L / 2, z: pe, r: ehTributario(est) ? 3.4 : 1.9 /* a folha da porta corre para dentro da parede: nada de vaso no vão (usuário, 29/12) */ }])];
      const pousos: Pouso[] = [], vaso = vasoDaSala(materia, est, i); if (vaso) for (const c of cantosLivres(-L / 2, L / 2, -C, 0, livre, ocupado, dentro, (x, z) => [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].every(([a, b]) => Math.abs(altura(x + a, z + b) ?? 0) < 0.02) /* nunca em degrau */).filter((q) => est !== "incidencia" || Math.abs(q.z + 8.6) >= 3) /* Sala 9: sem vaso perto da estela e do afresco (usuário, 31/12: "não coloca vaso ali") */) { pousos.push(...await porUrna(g, vaso, c.x, altura(c.x, c.z) ?? 0, c.z, luz, i * 1.3 + c.x)); blocos.get(g)?.push([c.x, c.z, 0.22, 0.22]); (((window as unknown as { __urnas?: number[][] }).__urnas ??= []).push(g.localToWorld(V().set(c.x, 0, c.z)).toArray())); /* só para testes */ }
      if (!vivo) return;
      for (const a of aguas) { if (a.t === "taca") for (const k of [0.4, 2, 3.7, 5.2]) pousos.push({ x: a.x + Math.cos(k) * a.R * 0.93, y: a.tres ? 0.49 : 0.45, z: a.z + Math.sin(k) * a.R * 0.93, t: "agua" }); else if (!a.livre) for (const [p, q] of [[1, 0.5], [1, -0.4], [-1, 0.2], [-1, -0.7], [0.3, 1]]) pousos.push({ x: a.x + (Math.abs(q) === 1 ? p * a.w * 0.4 : p * (a.w / 2 - 0.1)), y: (a.y ?? 0) + a.h, z: a.z + q * (a.d / 2 - (q === 1 ? 0.1 : 0)), t: "agua" }); }
      const dentroDe = pousos.filter((q) => q.t !== "agua" || dentro(q.x, q.z, 0.1)); dentroDe.push(...pousosNoChao(-L / 2, L / 2, -C, 0, livre, altura, i + 1));
      for (const f of frente) if (f.suporte.userData.rente) { const b = new THREE.Box3().setFromObject(f.suporte), t = b.getCenter(V()); t.y = b.max.y; g.worldToLocal(t); if (t.y > 1.4 && t.y < 3.2) dentroDe.push({ x: t.x, y: t.y, z: t.z, t: "alto" }); } // em cima da moldura
      if (est === "noturna") for (const [a, b] of [[-1, 0.2], [1, 0.35], [1, 0.75], [-1, 0.65], [0, 0.9], [0, 0.12]]) dentroDe.push({ x: a * (L / 2 - 1.5), y: 2.3 + 0.5 * b, z: -C * b, t: "alto" }); // a ronda da coruja
      if (est === "noturna") for (let k = 0; k < 90; k++) { const f = (q: number) => ((k + 0.5) * q) % 1, x = (f(0.7548777) - 0.5) * (L - 1.6), z = -0.8 - f(0.5698403) * (C - 1.6); if (livre(x, z, 0.3)) dentroDe.push({ x, y: 0.4 + 3.3 * f(0.6180340), z, t: "ar" }); } // as borboletas acesas, em todas as alturas
      const alto = ALT - 0.9, r: Recanto = { pousos: dentroDe, livre: (x, z) => dentro(x, z, 0.25) && !bate(semAgua, x, z, 0.05), teto: materia === "constitucional" || materia === "empresarial" ? alto : 2.9, chao: (x, z) => (livre(x, z, 0.4) ? altura(x, z) : null) };
      // a passagem: aberta, eles entram e saem por ela; fechada, ficam os que já estavam
      if (i + 1 < lista.current.length) { if (sa.esc?.fundo) r.porta = { dentro: V().set(0, 1.9, -C + ESCADA.RUN + 0.7), fora: V().set(0, 0.2, -C - 0.6), aberta: () => !!corredorDe(i + 1) }; else if (pe !== null) { const s = propria ? (saidaPropria(est) as { y: number; x?: number; rumo?: number }) : { y: 0 } as { y: number; x?: number; rumo?: number }, a = s.rumo ?? Math.PI / 2, x = s.x ?? -L / 2 - 0.1, em = (d: number, h: number) => V().set(x - Math.sin(a) * d, s.y + h, pe - Math.cos(a) * d);
        r.porta = { dentro: em(-1.1, 1.9), fora: em(1.9, 1.75), aberta: () => { const c = corredorDe(i + 1); return !!c && (!c.fora || c.fora.a > 0.8); } }; } }
      const corredorDe = (k: number) => (salas[k]?.g.visible ? corredores.find((c) => c.para === k) ?? { fora: undefined } : undefined);
      if (est !== "noturna") { const raioV = new THREE.Raycaster(), passa = (a: THREE.Vector3, b: THREE.Vector3) => { const A = g.localToWorld(a.clone()), d = g.localToWorld(b.clone()).sub(A); raioV.far = d.length(); raioV.set(A, d.normalize()); return !raioV.intersectObject(g, true).some(({ object: o }) => o.visible && (o as THREE.Mesh).isMesh && ![(o as THREE.Mesh).material].flat().every((m) => m.blending === THREE.AdditiveBlending)); }; g.updateWorldMatrix(true, true);
        r.vaos = vaosDe(aberturasDe(est, L, C), r.livre, (x, z) => altura(x, z) ?? 0, passa); r.alto = materia === "tributario" ? 4.6 : materia === "civil" ? 3.4 : Math.min(3.1, r.teto); r.teto = Math.max(r.teto, r.alto); (((window as unknown as { __vaos?: unknown[] }).__vaos ??= []).push({ est, vaos: r.vaos, g })); /* só para testes */ } // as aberturas para fora (src/aberturas.ts)
      const entram = (x: Vivos) => { anda.push(x.anda); vidasDe.set(i, [...(vidasDe.get(i) ?? []), ...x.vidas]); }; if (dentroDe.length) entram(await porBichos(g, r, [...quemMora(materia, est, i, aguas.length > 0), ...(r.vaos?.length ? visitas(materia, i) : [])], luz, i + 1));
      const bd = BANDO[est]; if (bd) anda.push(await porBando(g, V().set(0, 0, -C / 2), bd[0], bd[1], new THREE.Color(...(est === "oceano" ? [1.2, 1.2, 1.22] : [0.3, 0.3, 0.34]) as [number, number, number]), i + 1));
      if (VIDRO_DO_CANION[est]) anda.push(await bandoDaJanela(g, C, VIDRO_DO_CANION[est], i + 1));
      if (est === "jardim") entram(await povoarJardim(g, L / 2 + 0.35, eixoDoJardim(C), C)); };
    const encher = (i: number) => { let p = chegadas.get(i); if (!p) { const arv = lista.current[i]?.arvore; chegadas.set(i, (p = Promise.all([montarNogueira(i), carregarObras(salas[i], i), montarFora(i), arv ? plantarArvore(salas[i], arv) : null, montarLeoes(salas[i].g), montarColunas(salas[i].g), montarFontes(salas[i].g), montarFigura(salas[i].g), montarPeixes(salas[i].g)]).then((x) => { if (salas[i].est === "jardim") salas[i].g.traverse((o) => { const e = o as THREE.InstancedMesh; if (e.isMesh && (e.geometry.index?.count ?? 0) * (e.isInstancedMesh ? e.count : 1) > 24_000) semReflexo.push(e); }); return x; }).then((x) => habitar(i).catch((e) => console.error("bichos", e)).then(() => x)))); } return p; };
    const fotos = new Map<string, Promise<HTMLImageElement | null>>(), prontas = new WeakSet<THREE.Texture>();
    const carregarFoto = async (t: THREE.Texture) => { // baixa e descomprime fora da vez do desenho
      const url = t.userData.url as string | undefined;
      if (url && !t.userData.veio) { if (!fotos.has(url)) fotos.set(url, new THREE.ImageLoader().loadAsync(url).catch(() => null)); const img = await fotos.get(url)!; t.userData.veio = true; if (img) { t.image = img; t.needsUpdate = true; } }
      for (let k = 0; k < 600 && vivo && !url && t.image == null; k++) await quadroSeguinte();
      await (t.image as HTMLImageElement | null)?.decode?.().catch(() => {});
    };
    const olhada = new THREE.PerspectiveCamera(100, 1, 0.05, 200), alvoReflexo = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
    let nomeada = -1;
    let espiar: (() => void) | null = null; // um pedaço do preparo, feito dentro do quadro (o desenho normal vem por cima)
    let vez: Promise<void> = Promise.resolve(); // um por quadro, em fila: duas escadas podem pedir a vez juntas
    const noQuadro = (f: () => void) => { const p = vez.then(() => new Promise<void>((ok) => { espiar = () => { try { f(); } finally { ok(); } }; })); vez = p; return p; };
    const preparar = async (i: number) => { // i: a sala onde você está
      const v: Vista = { salas: new Set([i - 1, i, i + 1].filter((k) => k >= 0 && k < salas.length)), sombras: new Set([i]) }, chave = `${i}/${[...v.salas]}`; if (chave === pedidaVista) return; pedidaVista = chave;
      const vale = () => vivo && pedidaVista === chave, nova = [...v.salas].some((k) => !vista.salas.has(k));
      let cheio = 0; const passo = (p: number | null) => { // barra de carregamento, de verdade: anda conforme as etapas; null: some
        cheio = p === null ? 1 : Math.max(cheio, p); const pct = `${Math.round(cheio * 100)}%`;
        for (const b of [barra0.current, barra1.current]) if (b) { b.querySelector<HTMLElement>("[data-cheio]")!.style.width = pct; b.querySelector("[data-pct]")!.textContent = pct; }
        if (barra1.current) barra1.current.style.opacity = aberta1 && nova && p !== null ? "1" : "0"; };
      passo(0.03);
      const mostrar = () => { for (const i of v.salas) if (!vista.salas.has(i)) { const e = escuros.get(i); if (e) { escuros.delete(i); if (aberta1) sumindo.push(e); else e.parent?.remove(e); } }
        vista = v; acender(v); r.shadowMap.needsUpdate = true; passo(null); };
      // a passagem NUNCA fica presa: se o preparo falhar ou demorar demais, a sala abre assim mesmo (o que faltar chega depois)
      if (aberta1) window.setTimeout(() => { if (vale() && vista !== v) mostrar(); }, 20000);
      try {
      { let n = 0; await Promise.all([...v.salas].map(async (k) => { await encher(k); if (vale()) passo(0.03 + (0.32 * ++n) / v.salas.size); })); } if (!vale()) return;
      // sombra na sua sala e, se couber (até 6 focos), nas vizinhas: aí nada muda ao chegar nelas
      const nFocos = (k: number) => focos.filter((f) => f.sala === salas[k].g).length; let n = nFocos(i); for (const k of [i + 1, i - 1]) if (v.salas.has(k) && n + nFocos(k) <= 6) { v.sombras.add(k); n += nFocos(k); }
      const mesmas = (a: Set<number>, b: Set<number>) => a.size === b.size && [...a].every((x) => b.has(x)); if (mesmas(v.salas, vista.salas) && mesmas(v.sombras, vista.sombras)) return passo(null);
      const grupos = [...salas.filter((_, i) => v.salas.has(i)).map((x) => x.g), ...corredores.filter((c) => v.salas.has(c.para)).map((c) => c.g)];
      // 1) fotos: uma por quadro
      const texs = new Set<THREE.Texture>(), pecas: THREE.Mesh[] = [], vistos = new Set<string>();
      for (const g of grupos) g.traverse((o) => { const m = o as THREE.Mesh; if (!m.material) return;
        for (const mt of ([] as THREE.Material[]).concat(m.material)) { for (const [k, x] of Object.entries(mt)) { const t = x as THREE.Texture | null; if (t?.isTexture) { texs.add(t); if (k === "envMap") prontas.add(t); } }
          const k = `${mt.uuid}${m.receiveShadow}${m.type}${Object.keys(m.geometry?.attributes ?? {})}`; if (!vistos.has(k)) { vistos.add(k); pecas.push(m); } } });
      { let n = 0; await Promise.all([...texs].map(async (t) => { await carregarFoto(t); if (vale()) passo(0.35 + (0.2 * ++n) / texs.size); })); } if (!vale()) return;
      let it = 0; for (const t of texs) { passo(0.55 + (0.1 * ++it) / texs.size); if (prontas.has(t) || t.image == null) continue; prontas.add(t); await noQuadro(() => r.initTexture(t)); if (!vale()) return; }
      // 2) materiais com as luzes desta vista, para a tela e para o reflexo do piso: poucos por quadro, compilados em segundo plano
      for (let k = 0; k < pecas.length; k += 6) { passo(0.65 + (0.15 * k) / pecas.length);
        const l = pecas.slice(k, k + 6), lote = { traverse: (f: (o: THREE.Object3D) => void) => l.forEach(f), traverseVisible: () => {} } as unknown as THREE.Object3D;
        await noQuadro(() => { acender(v); for (const rt of [alvoReflexo, null]) { r.setRenderTarget(rt); r.compile(lote, cam, cena); } acender(vista); }); if (!vale()) return;
      }
      for (let k = 0; k < 900 && vale(); k++) { const ps = r.info.programs as unknown as { isReady: () => boolean }[], n = ps.filter((p) => p.isReady()).length; if (n === ps.length) break; passo(0.8 + (0.12 * n) / ps.length); await quadroSeguinte(); }
      if (!vale()) return;
      // 3) uma espiada em volta, em miniatura (o quadro normal cobre): sobe as peças e as sombras antes de você virar
      const novas = [...v.salas].filter((i) => !vista.salas.has(i)).concat(vista.salas.has(i) && !vista.sombras.has(i) ? [i] : []);
      let sombras = true;
      for (const [j, i] of novas.entries()) for (let q = 0; q < 4; q++) { passo(0.92 + (0.08 * (j * 4 + q)) / (novas.length * 4));
        await noQuadro(() => { acender(v); if (sombras) { r.shadowMap.needsUpdate = true; sombras = false; }
          const sa = salas[i], e = aquiE; aquiE = i; olhada.position.copy(sa.g.localToWorld(new THREE.Vector3(0, OLHO, -sa.C / 2))); olhada.rotation.set(-0.25, (q * Math.PI) / 2, 0, "YXZ"); olhada.updateMatrixWorld();
          r.setViewport(0, 0, 96, 96); r.render(cena, olhada); r.setViewport(0, 0, el.clientWidth, el.clientHeight); aquiE = e; acender(vista); }); if (!vale()) return;
      }
      mostrar();
      } catch (e) { if (vale()) { console.error("sala", e); mostrar(); } }
      if (!aberta1) { aberta1 = true; setAbrindo(false); }
    };
    const teclas = new Set<string>();
    const baixa = (e: KeyboardEvent) => { if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) { teclas.add(e.key.toLowerCase()); e.preventDefault(); e.stopPropagation(); } };
    r.domElement.addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "f" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); chamaBicho.current(); } }); // F: assobia
    const solta = (e: KeyboardEvent) => teclas.delete(e.key.toLowerCase());
    r.domElement.addEventListener("keydown", baixa); r.domElement.addEventListener("keyup", solta);
    r.domElement.addEventListener("blur", () => { if (r.domElement.isConnected) teclas.clear(); }); // trocando de apostila a galeria muda de lugar: continua andando
    // ← e → são SEMPRE da galeria (viram a cabeça), esteja o mouse onde estiver: nunca trocam a página nem rolam a apostila
    const lados = (e: KeyboardEvent) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      if (escrevendo() || !el.offsetParent || (e.target as HTMLElement).closest?.("[data-quadro]")) return; // escrevendo, ou galeria escondida (tela estreita)
      e.preventDefault(); e.stopPropagation(); if (!pausada.current) teclas.add(e.key.toLowerCase());
    };
    const soltou = () => teclas.clear();
    window.addEventListener("keydown", lados, true); window.addEventListener("keyup", solta); window.addEventListener("blur", soltou);
    // cursor sobre a galeria: W A S D andam e as setas viram a cabeça; fora dela, voltam a ser da apostila
    r.domElement.addEventListener("pointerleave", () => { if (!arrastando()) r.domElement.blur(); });

    // escrevendo no mapa a câmera NUNCA sai do lugar nem chega perto (pedido do usuário); se a ideia sair da vista, só a cabeça vira, o mínimo
    let desliza: { yaw: number; pitch: number } | null = null;
    /** Sentado num banco: de onde veio (para levantar) e o lugar no assento. */
    let sentado: { de: THREE.Vector3; em: THREE.Vector3; alto: number } | null = null, levantando = false, sobreBanco = false;
    const sombrear = () => { r.shadowMap.needsUpdate = true; }, diante = new Map<THREE.Object3D, Assento[]>(), modelos = new Map<ModeloDeBanco, Promise<THREE.Object3D>>(); // os bancos de frente para as obras, por sala
    const modeloDeBanco = (m: ModeloDeBanco) => { let p = modelos.get(m); if (!p) modelos.set(m, (p = new GLTFLoader().loadAsync(`/galerias/salas/bancos/${m}.glb`).then((a) => { a.scene.traverse((o) => { o.castShadow = o.receiveShadow = true; }); return a.scene; }))); return p; };
    /** O banco debaixo do mouse, a até 7 m, no mesmo ambiente e sem nada na frente. */
    const bancoNoMouse = (e: PointerEvent): { sa: Sala; a: Assento } | null => {
      const sa = salas[aquiE]; if (!sa?.g.visible) return null; const l = [...assentosDe(sa.est, sa.L, sa.C), ...(diante.get(sa.g) ?? [])]; if (!l.length) return null; ray.setFromCamera(mirar(e.clientX, e.clientY), cam);
      const inv = sa.g.matrixWorld.clone().invert(), o = ray.ray.origin.clone().applyMatrix4(inv), d = ray.ray.direction.clone().transformDirection(inv), m = bancoNoRaio(l, o, d); if (!m || m.t > 7 || Math.abs(m.a.y - (o.y - olho)) > 1) return null;
      if (sa.est === "jardim" && (o.x > sa.L / 2) !== (m.a.x > sa.L / 2)) return null; /* não se senta através da vidraça */ return { sa, a: m.a }; };
    const sentar = ({ sa, a }: { sa: Sala; a: Assento }) => {
      const de = sentado?.de ?? pos.clone(), q = sa.g.worldToLocal(de.clone()), [lx, lz] = ladoDeSentar(a, q.x, q.z), aoLongo = a.w > a.d; // senta no ponto do banco mais perto de onde veio
      const lim = (v: number, c: number, t: number) => Math.min(c + Math.max(0, t / 2 - 0.35), Math.max(c - Math.max(0, t / 2 - 0.35), v)), em = sa.g.localToWorld(new THREE.Vector3(aoLongo ? lim(q.x, a.x, a.w) : a.x, a.y, aoLongo ? a.z : lim(q.z, a.z, a.d)));
      if (a.mira !== undefined) em.copy(sa.g.localToWorld(new THREE.Vector3(a.x, a.y, a.z))); // diante da obra: bem no meio, olhando para o meio dela
      const v = new THREE.Vector3(lx, 0, lz).transformDirection(sa.g.matrixWorld); sentado = { de, em, alto: a.h + 0.76 }; levantando = false; desliza = { yaw: Math.atan2(-v.x, -v.z), pitch: a.mira === undefined ? 0 : Math.atan2(a.mira - a.y - a.h - 0.76, a.longe!) }; };
    parede3D.current = {
      lugarDe: (id) => papeis.get(id)?.papel.lugarAgora ?? null,
      pintar: (sala, m, figs, foco) => { const i = salas.findIndex((_, k) => chaveDaSala(lista.current[k]) === sala); if (i < 0) return; const x = papelDe(i, m.id); x.json = foco ? "" : jsonDe(i, m); x.papel.pintar(m, figs, foco); setaEscolhida = foco?.seta ?? null; fazerSetas(); },
      mostrar: (id, no) => {
        if (peguei) return; // arrastando: a cabeça fica parada
        const pp = papeis.get(id)?.papel, c = pp?.caixas.find((q) => q.no.id === no); if (!pp || !c) return;
        const cm = cam.clone(), y0 = desliza?.yaw ?? yaw, p0 = desliza?.pitch ?? pitch; cm.position.copy(pos); cm.rotation.set(p0, y0, 0, "YXZ"); cm.updateMatrixWorld(); // já está virando: vale o destino
        const h = Math.max(1, el.clientHeight), v = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => pp.noMundo(c.x + (sx * c.w) / 2, c.y + (sy * c.h) / 2).project(cm)); if (v.some((q) => q.z > 1)) return;
        const falta = (a: number, b: number, de: number, ate: number) => (b - a > ate - de ? (a + b - de - ate) / 2 : a < de ? a - de : b > ate ? b - ate : 0); // quanto passou da borda (as barras de cima e de baixo contam)
        const xs = v.map((q) => q.x), ys = v.map((q) => q.y), dx = falta(Math.min(...xs), Math.max(...xs), -0.95, 0.95), dy = falta(Math.min(...ys), Math.max(...ys), -1 + 100 / h, 1 - 120 / h), t = Math.tan((cam.fov * Math.PI) / 360);
        if (dx || dy) desliza = { yaw: y0 - Math.atan(dx * t * cam.aspect), pitch: Math.max(-1.2, Math.min(1.2, p0 + Math.atan(dy * t))) };
      },
    };
    mao.current?.repintar(); // a galeria foi refeita com um mapa aberto
    // arrastar: olha em volta; clique curto numa obra: abre
    let arr: { x: number; y: number } | null = null, ini: { x: number; y: number } | null = null;
    const arrastando = () => arr !== null;
    const ray = new THREE.Raycaster();
    const pontoNaSala = (q: THREE.Object3D, ponto: THREE.Vector3, normal: THREE.Vector3) => { const v = (a: THREE.Vector3) => a.toArray().map((x) => +x.toFixed(3)) as [number, number, number]; return { p: v(q.worldToLocal(ponto.clone())), n: v(normal.clone().setY(0).normalize().transformDirection(q.matrixWorld.clone().invert())) }; };
    const mirar = (x: number, y: number) => { const b = r.domElement.getBoundingClientRect(); return new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, -((y - b.top) / b.height) * 2 + 1); };
    /** A ideia de um mapa sob o mouse (se nada estiver na frente dela). */
    const ideiaNoMouse = (e: PointerEvent) => {
      ray.setFromCamera(mirar(e.clientX, e.clientY), cam); let papel: string | null = null, seta: string | null = null;
      for (const h of ray.intersectObjects([...papeis.values()].map((x) => x.papel.obj), true)) { const id = h.object.userData.mapa as string, pp = papeis.get(id)!.papel, q = pp.doUv(h.uv!), c = (id === mao.current?.id && pp.caixas.find((k) => k.no.id === mao.current!.sel && naAlca(k, q.x, q.y))) || ideiaEm(pp.caixas, q.x, q.y) || (id === mao.current?.id && ideiaEm(pp.caixas.filter((k) => k.no.id === mao.current!.sel), q.x, q.y, 12)) /* o escolhido pega um pouco além da borda, para mover */; papel ??= id;
        if (id === mao.current?.id) seta = setaEm(pp.caixas, pp.setas, q.x, q.y)?.id ?? null; if (!c) continue; const f = frenteDe(ray, cena, new Set()); if (f && f.dist < h.distance - pp.tampaAte(h.point.y)) return { papel: null, a: null, seta: null }; return { papel, seta, a: { id, c, ...q, pp, ponto: h.point } }; }
      return { papel, a: null, seta };
    };
    // arrastar um mapa fechado: abre, leva junto com o mouse e fecha ao soltar. Pelo tema vai o mapa inteiro; por um ramo, ele e tudo o que está dentro
    let peguei: { id: string; x: number; y: number; e: PointerEvent; pp: PapelDoMapa; c: Caixa; px: number; py: number; ponto: THREE.Vector3; abriu: boolean; antes?: { sala: string; mapa: MapaMental } } | null = null;
    const donoDoMapa = (id: string) => Object.entries(mapasRef.current ?? {}).flatMap(([sala, l]) => l.filter((x) => x.id === id).map((mapa) => ({ sala, mapa })))[0];
    /** Seta entre mapas sob o mouse (até 8 pixels da linha). */
    const setaNoMouse = (e: PointerEvent) => { const b = r.domElement.getBoundingClientRect(), v = new THREE.Vector3();
      for (const [id, l] of longas) { if (!l.obj.parent?.visible) continue; let ant: [number, number] | null = null;
        for (const p of l.obj.userData.fio as THREE.Vector3[]) { v.copy(p).project(cam); if (v.z > 1) { ant = null; continue; } const q: [number, number] = [b.left + (v.x * 0.5 + 0.5) * b.width, b.top + (0.5 - v.y * 0.5) * b.height];
          if (ant) { const dx = q[0] - ant[0], dy = q[1] - ant[1], k = Math.min(1, Math.max(0, ((e.clientX - ant[0]) * dx + (e.clientY - ant[1]) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(ant[0] + dx * k - e.clientX, ant[1] + dy * k - e.clientY) < 8) return { id, dono: l.dono }; } ant = q; } }
      return null; };
    let segura: { x: number; y: number; ponto: THREE.Vector3; plano: THREE.Plane; dir: THREE.Vector3; k: number; texto: boolean; tema: THREE.Vector2 | null; andou: boolean } | null = null, toque = { t: 0, x: 0, y: 0, n: 0 };
    /** Em cima das letras do balão escolhido: puxar aí seleciona o texto (na borda, move o balão). */
    const letras = (c: Caixa, x: number, y: number) => { const m = mao.current; return !!m && !m.ligando && !m.grifando && c.no.b !== "chave" && c.no.id === m.sel && !naAlca(c, x, y) && noTexto(c, x, y, medirNaTela); };
    let sobreEsfera = false, cursor = ""; // mostra o que o mouse vai fazer: I nas letras, mãozinha de mover na borda, seta dupla na bolinha
    const verCursor = (e: PointerEvent) => { const m = mao.current, pp = m && papeis.get(m.id)?.papel; cursor = ""; if (!m || !pp || m.ligando) return; ray.setFromCamera(mirar(e.clientX, e.clientY), cam); const h = ray.intersectObject(pp.obj, false)[0]; if (!h?.uv) return;
      const q = pp.doUv(h.uv), k = pp.caixas.find((c) => c.no.id === m.sel); if (k && !m.grifando && naAlca(k, q.x, q.y)) { cursor = "nwse-resize"; return; } const c = ideiaEm(pp.caixas, q.x, q.y) ?? (k && ideiaEm([k], q.x, q.y, 12)); if (c) cursor = m.grifando || letras(c, q.x, q.y) ? "text" : "move"; };
    const pdown = (e: PointerEvent) => { e.preventDefault() /* não começa a selecionar texto da apostila */; if (!mao.current) r.domElement.focus({ preventScroll: true }); setEscolhendo(false); setEsferaAberta(null); setSetaAberta(null);
      if (!e.button && !mao.current && !puxandoRef.current && esferaCb.current && !marcandoRef.current && !afixarRef.current) { const m = esferaNoMouse(e); if (m) { desliza = null; pega = { x: m.x, dist: m.dist, off: m.x.g!.localToWorld(new THREE.Vector3(0, m.x.alt, 0)).sub(m.ponto), ini: { x: e.clientX, y: e.clientY }, e, andou: false, mexeu: false, max: Infinity, quando: 0 }; r.domElement.setPointerCapture(e.pointerId); return; } }
      if (mao.current) { // escrevendo na parede: o mouse numa ideia mexe nela; fora, olha em volta
        mao.current.focar(); const { a, seta } = ideiaNoMouse(e);
        if (a?.id === mao.current.id) { agarrar(e, a, mao.current.grifando || !mao.current.ligando && a.c.no.id === mao.current.sel && naAlca(a.c, a.x, a.y), letras(a.c, a.x, a.y)); return; }
        if (a && mao.current.ligando) { mao.current.ligar(a.id, a.c.no.id); ini = null; return; } // a seta termina em outro mapa
        const longa = a || seta ? null : setaNoMouse(e); if (longa?.dono === mao.current.id) { mao.current.seta(longa.id); ini = null; return; }
        if (seta) { mao.current.seta(seta); ini = null; return; }
      } else if (mapaCb.current && !puxandoRef.current && !marcandoRef.current && !afixarRef.current) { const { a } = ideiaNoMouse(e); if (a) peguei = { id: a.id, x: e.clientX, y: e.clientY, e, pp: a.pp, c: a.c, px: a.x, py: a.y, ponto: a.ponto.clone(), abriu: false }; }
      desliza = null; if (!peguei) arr = { x: e.clientX, y: e.clientY }; ini = { x: e.clientX, y: e.clientY }; r.domElement.setPointerCapture(e.pointerId); };
    const agarrar = (e: PointerEvent, a: { c: Caixa; x: number; y: number; pp: PapelDoMapa; ponto: THREE.Vector3 }, alca = false, texto = false) => { if (!mao.current) return; toque = { t: e.timeStamp, x: e.clientX, y: e.clientY, n: e.timeStamp - toque.t < 400 && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 5 ? toque.n + 1 : 1 };
          const n = a.pp.noMundo(a.x + 10, a.y).sub(a.pp.noMundo(a.x - 10, a.y)).normalize(), t = a.c.pai || alca || texto ? null : a.pp.noMundo(0, 0).project(cam), pm = mirar(e.clientX, e.clientY);
          segura = { x: e.clientX, y: e.clientY, ponto: a.ponto.clone(), dir: n, plano: new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0).cross(n).normalize(), a.ponto), k: a.pp.metros, texto, tema: t && new THREE.Vector2(t.x - pm.x, t.y - pm.y), andou: false };
          r.domElement.setPointerCapture(e.pointerId); mao.current.desce(a.c, a.x, a.y, toque.n, e.shiftKey, alca, texto); };
    const pmove = (e: PointerEvent) => {
      const sb = !arr && !pega && !mao.current && !afixarRef.current && !marcandoRef.current && !!bancoNoMouse(e); if (sb !== sobreBanco) { sobreBanco = sb; r.domElement.title = sb ? "Clique para sentar" : ""; }
      if (pega) { if (!pega.andou && Math.hypot(e.clientX - pega.ini.x, e.clientY - pega.ini.y) < 5) return; pega.andou = pega.mexeu = true; pega.e = e; return; }
      if (peguei && !segura) { const k = peguei;
        if (!k.abriu) { if (Math.hypot(e.clientX - k.x, e.clientY - k.y) < 6) return; const d = donoDoMapa(k.id); if (!d) { peguei = null; return; } k.abriu = true; k.antes = d; setMapaAberto(d); }
        if (mao.current?.id !== k.id) return; // o editor aparece no próximo quadro
        agarrar(k.e, { c: k.c, x: k.px, y: k.py, pp: k.pp, ponto: k.ponto }); if (!segura) return; }
      if (segura && mao.current) { const s = segura; if (!s.andou && Math.hypot(e.clientX - s.x, e.clientY - s.y) < (s.texto ? 3 : 6)) return; s.andou = true; desliza = null; const alvo = mirar(e.clientX, e.clientY);
        if (s.tema) { // pelo tema: o mapa inteiro anda pela parede
          ray.setFromCamera(alvo.add(s.tema), cam); const h = acharParede(ray, cena, semObras()), i = papeis.get(mao.current.id)?.i ?? -1; let d = -1; if (h) for (let o: THREE.Object3D | null = h.obj; o && d < 0; o = o.parent) d = salas.findIndex((q) => q.g === o);
          if (h && d === i) { const l = pontoNaSala(salas[i].g, h.ponto, h.n); mao.current.lugar(l.p, l.n); }
          else if (!h && i >= 0) { const q = ray.ray.intersectPlane(s.plano, new THREE.Vector3()), sa = salas[i], pp = papeis.get(mao.current.id)!.papel; // sobre porta, vidro, chão ou teto: segue no mesmo plano da parede
            if (q) { sa.g.worldToLocal(q); q.set(Math.max(-sa.L / 2, Math.min(sa.L / 2, q.x)), Math.max(0, Math.min(pp.trilha.alto + 0.1, q.y)), Math.max(-sa.C, Math.min(0, q.z))); const l = pontoNaSala(sa.g, sa.g.localToWorld(q), pp.normal); mao.current.lugar(l.p, l.n); } }
        } else { ray.setFromCamera(alvo, cam); const q = ray.ray.intersectPlane(s.plano, new THREE.Vector3()); if (q) { q.sub(s.ponto); mao.current.arrasta(q.dot(s.dir) / s.k, -q.y / s.k); } }
        return; }
      if (!arr) { verCursor(e); sobreEsfera = !mao.current && !!esferaCb.current && !e.buttons && !!esferaNoMouse(e, false); return; } yaw -= (e.clientX - arr.x) * 0.005; pitch = Math.max(-1.2, Math.min(1.2, pitch - (e.clientY - arr.y) * 0.005)); arr = { x: e.clientX, y: e.clientY }; };
    /** O lugar sob o mouse (o raio já está mirado): de uma obra, de uma esfera ou da sala i. */
    const lugarNoMouse = (i: number): { q: Alvo; i: number } | null => { const vis = (o: THREE.Object3D | null) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
      const f = frenteDe(ray, cena, new Set([...postas.values()].flatMap((x) => (x.g ? [x.g] : [])))), todos = [...grupos.entries()], h = ray.intersectObjects(todos.map(([, x]) => x.grupo), true).find((q) => q.face && !q.object.userData.adesivo && vis(q.object)), tres = (v: THREE.Vector3) => v.toArray().map((q) => +q.toFixed(4)) as [number, number, number];
      const dono = h && (!f || h.distance <= f.dist + 0.03) ? todos.find(([, x]) => { for (let o: THREE.Object3D | null = h.object; o; o = o.parent) if (o === x.grupo) return true; return false; }) : undefined;
      const de = (base: THREE.Object3D, p: THREE.Vector3, n: THREE.Vector3, o?: string): Alvo => ({ ...(o ? { o } : {}), p: tres(base.worldToLocal(p.clone())), n: tres(n.clone().transformDirection(base.matrixWorld.clone().invert())) });
      if (dono) { const n = h!.face!.normal.clone().transformDirection(h!.object.matrixWorld); if (n.dot(ray.ray.direction) > 0) n.negate(); return { q: de(dono[1].grupo, h!.point, n, dono[0]), i: salas.findIndex((x) => x.g === dono[1].sala) }; }
      return f && i >= 0 ? { q: de(salas[i].g, f.ponto, f.n), i } : null; };
    /** Botão da seta: 1º clique, de onde sai (balão, obra ou esfera); 2º, onde chega. A que sai de um balão fica no mapa dele, que desvia dos outros balões. */
    const puxar = (e: PointerEvent, px: { a?: Ponta; i?: number }) => {
      const em = esferaNoMouse(e), x = em?.x, ideia = x ? null : ideiaNoMouse(e).a; if (!x && !ideia) ray.setFromCamera(mirar(e.clientX, e.clientY), cam);
      // a ponta fica ONDE o usuário tocou (balão ou casca da categoria), guardada em relação ao meio da esfera: acompanha ela se mudar de lugar. [0,0,0] = meio (setas antigas)
      const noToque = (): { p: [number, number, number]; n: [number, number, number] } => { if (!x || !em) return { p: [0, 0, 0], n: [0, 1, 0] }; const g = salas[x.i].g; g.updateWorldMatrix(true, false); const loc = g.worldToLocal(em.ponto.clone()), c = new THREE.Vector3(...x.d.p), off = loc.clone().sub(c), n = off.clone().normalize(); return { p: off.toArray().map((v) => +v.toFixed(3)) as [number, number, number], n: n.toArray().map((v) => +v.toFixed(3)) as [number, number, number] }; };
      const l: { q: Ponta; i: number } | null = x ? { q: { o: chaveDaEsfera(x.d.id), ...noToque() }, i: x.i } : ideia ? { q: { m: ideia.id, no: ideia.c.no.id }, i: papeis.get(ideia.id)!.i } : lugarNoMouse(px.i ?? -1);
      if (!px.a) { if (l && (ehBalao(l.q) || l.q.o)) setPuxando({ a: l.q, i: l.i }); else setErroSeta("Clique num balão, numa obra ou numa categoria."); return; }
      if (!l) return; if (l.i !== px.i) { setErroSeta("As duas pontas ficam na mesma sala. Clique em algo desta sala."); return; } if (mesmaPonta(px.a, l.q)) { setErroSeta("Clique em outro lugar para a seta chegar."); return; }
      const sala = chaveDaSala(lista.current[l.i]), cor = localStorage.getItem("mapa.corSeta") || undefined, de = px.a, para = l.q; setPuxando(null);
      if (ehBalao(de)) { const d = donoDoMapa(de.m); if (!d) return; const antes = d.mapa.setas ?? [], todas = ehBalao(para) ? comSeta(antes, de.no, para.no, para.m === de.m ? undefined : para.m) : comAlvo(antes, de.no, para), nova = todas.length > antes.length ? todas[todas.length - 1] : null;
        mapaCb.current?.(d.sala, d.mapa.id, { ...d.mapa, setas: nova && cor ? [...todas.slice(0, -1), { ...nova, cor }] : todas }); return; }
      const id = novoId(); setaCb.current?.(sala, id, { id, a: de, b: para, ...(cor ? { cor } : {}) }); setSetaAberta({ sala, id }); };
    /** Onde o número está preso: obra, esfera (ou uma legenda, ou um balão dela) ou item de mapa. No item, as medidas são de −0,5 a 0,5 da caixa: o número acompanha o balão que anda, cresce ou muda de lado. */
    const itens3D = new Map<string, { grupo: THREE.Object3D; sala: THREE.Group }>(), eixo = new THREE.Matrix4();
    const ondePrende = (chave: string): { grupo: THREE.Object3D; sala: THREE.Group } | undefined => {
      const k = itemDaChave(chave); if (!k) { const [, id, t, i] = /^esfera#(.+)~([ib])(\d+)$/.exec(chave) ?? []; if (!id) return grupos.get(chave); const x = postas.get(id), m = (t === "i" ? x?.itens : x?.baloes)?.[Number(i)]; return x && m && { grupo: m, sala: salas[x.i].g }; }
      const x = papeis.get(k.mapa), c = x?.papel.trilha && x.papel.caixas.find((q) => q.no.id === k.no); if (!x || !c) return undefined;
      let o = itens3D.get(chave); if (!o) itens3D.set(chave, (o = { grupo: new THREE.Object3D(), sala: salas[x.i].g })); o.sala = salas[x.i].g;
      const pp = x.papel, lado = pp.noMundo(c.x + 10, c.y).sub(pp.noMundo(c.x - 10, c.y)).normalize(), cima = new THREE.Vector3(0, 1, 0);
      o.grupo.position.copy(pp.noMundo(c.x, c.y)); o.grupo.quaternion.setFromRotationMatrix(eixo.makeBasis(lado, cima, lado.clone().cross(cima))); o.grupo.scale.set(c.w * pp.metros, c.h * pp.metros, 1); o.grupo.updateMatrixWorld(true); return o; };
    /** O balão, item de mapa, legenda ou esfera sob o mouse, à frente do que está a "ate" metros. */
    const prenderEm = (e: PointerEvent, ate: number): { chave: string; p: [number, number, number] } | null => {
      ray.setFromCamera(mirar(e.clientX, e.clientY), cam); let m: { chave: string; h: THREE.Intersection } | null = null;
      for (const [id, x] of postas) if (x.g && salas[x.i].g.visible) for (const [t, l] of [["i", x.itens], ["b", x.baloes]] as const) l?.forEach((o, i) => { const h = ray.intersectObject(o, false)[0]; if (h && h.distance < (m?.h.distance ?? ate)) m = { chave: `${chaveDaEsfera(id)}~${t}${i}`, h }; });
      const k = m as { chave: string; h: THREE.Intersection } | null, { a } = ideiaNoMouse(e);
      if (a && a.ponto.distanceTo(cam.position) < (k?.h.distance ?? ate)) return { chave: chaveDoItem(a.id, a.c.no.id), p: [+((a.x - a.c.x) / a.c.w).toFixed(4), +((a.c.y - a.y) / a.c.h).toFixed(4), 0] };
      return k && { chave: k.chave, p: k.h.object.worldToLocal(k.h.point.clone()).toArray() as [number, number, number] }; };
    const pup = (e: PointerEvent) => {
      if (pega) { const k = pega, sala = chaveDaSala(lista.current[k.x.i]); if (k.andou) { k.e = e; levar(true); pega = null; esferaCb.current?.(sala, k.x.d.id, k.x.d); fazerSetas(); } else { pega = null; setEsferaAberta({ sala, id: k.x.d.id }); } return; }
      if (peguei?.abriu) { segura = null; mao.current?.solta(); const { antes } = peguei; setTimeout(() => { peguei = null; if (mao.current) mao.current.fechar(); else setMapaAberto(null); if (antes) setTimeout(() => { if (vivo) setVoltar(antes); }, 60); }, 60); return; } // espera o último passo entrar e salva
      peguei = null;
      if (segura) { segura = null; mao.current?.solta(); return; }
      arr = null; if (!ini || Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 5) return;
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      if (mao.current?.ligando) { // a seta termina no que foi clicado: obra, parede, chão, coluna… (nas outras ideias, quem cuida é o pdown)
        const i = papeis.get(mao.current.id)?.i ?? -1; if (i < 0) return; const l = lugarNoMouse(i); if (l) mao.current.apontar(l.q); return; }
      if (puxandoRef.current) { puxar(e, puxandoRef.current); return; }
      const mk = marcandoRef.current;
      if (mk && mk !== "novo" && mk.a) { // balão NO AR: fica flutuando diante de quem clicou, virado para a pessoa (placa 3D, o mesmo escrito dos dois lados)
        const f = frenteDe(ray, cena, semObras()); let i = -1;
        if (f) for (let o: THREE.Object3D | null = f.obj; o && i < 0; o = o.parent) i = salas.findIndex((s) => s.g === o);
        if (!f || i < 0) { setAviso("Aí não dá: aponte para dentro da sala."); return; }
        const d = Math.max(0.8, Math.min(2.4, f.dist - 0.5)), ponto = ray.ray.at(d, new THREE.Vector3()), face = ray.ray.direction.clone().setY(0).normalize().negate(), l = pontoNaSala(salas[i].g, ponto, face), sala = chaveDaSala(lista.current[i]), mapa: MapaMental = { ...mk, p: l.p, n: l.n, l: 1, a: 1 };
        l.p[1] = +ponto.clone().applyMatrix4(salas[i].g.matrixWorld.clone().invert()).y.toFixed(3); mapa.p = l.p;
        setMarcando(null); if (ehPlaca(mk.raiz) && vazio(mk.raiz)) setMapaAberto({ sala, mapa, novo: true }); else { mapaCb.current?.(sala, mapa.id, mapa); } return;
      }
      if (mk) { // escolher o lugar do mapa mental na parede
        const h = acharParede(ray, cena, semObras()); let i = -1;
        if (h) for (let o: THREE.Object3D | null = h.obj; o && i < 0; o = o.parent) i = salas.findIndex((s) => s.g === o);
        if (!h || i < 0) { setAviso("Aí não dá: clique numa parede livre."); return; }
        const l = pontoNaSala(salas[i].g, h.ponto, h.n);
        const sala = chaveDaSala(lista.current[i]), mapa: MapaMental = mk === "novo" ? { id: novoId(), ...l, l: 1, m: ESCALA_INICIAL, raiz: { ...novaIdeia(), u: 0 } } : { ...mk, ...l, l: 1 };
        setMarcando(null); if (mk === "novo" || (ehPlaca(mk.raiz) && vazio(mk.raiz))) setMapaAberto({ sala, mapa, novo: true }); else { mapaCb.current?.(sala, mapa.id, mapa); if (mapa.raiz.b === "chave") setMapaAberto({ sala, mapa }); /* já dá para esticar e virar */ } return;
      }
      if (afixarRef.current) { // prende o número no ponto clicado da peça (só a peça conta: vitrine e pedestal não)
        const lista = [...grupos.entries()];
        const hit = ray.intersectObjects(lista.map(([, x]) => x.grupo), true)[0], item = prenderEm(e, hit?.distance ?? Infinity);
        if (item) { afixarCb.current?.(item.chave, item.p); return; } if (!hit) return;
        const dono = lista.find(([, x]) => { for (let o: THREE.Object3D | null = hit.object; o; o = o.parent) if (o === x.grupo) return true; return false; });
        if (!dono) return;
        const l = dono[1].grupo.worldToLocal(hit.point.clone());
        afixarCb.current?.(dono[0], [l.x, l.y, l.z]); return;
      }
      const hObra = ray.intersectObjects(alvos, true)[0], { papel, a } = ideiaNoMouse(e); const bc = !hObra && !a && !mao.current ? bancoNoMouse(e) : null; if (bc) { sentar(bc); return; }
      if (a && mapaCb.current) { // clicou num mapa: escreve nele ali mesmo
        const d = donoDoMapa(a.id); if (d) { mao.current?.fechar(); setMapaAberto(d); return; }
      }
      if (!hObra && mapaCb.current) { const l = setaNoMouse(e), d = l?.dono ? donoDoMapa(l.dono) : null; if (l && !l.dono) { mao.current?.fechar(); const i = salas.findIndex((x) => x.g === longas.get(l.id)?.obj.parent); if (i >= 0) setSetaAberta({ sala: chaveDaSala(lista.current[i]), id: l.id }); return; } if (d) { mao.current?.fechar(); setMapaAberto({ ...d, seta: l!.id }); return; } } // clicou numa seta entre mapas
      if (mao.current) { if (papel !== mao.current.id) mao.current.fechar(); return; } // clicou fora do mapa: terminou
      const ch = hObra?.object.userData.chave as string | undefined;
      const o = ch && lista.current.flatMap((sa) => sa.obras).find((x) => `${x.galeria}#${x.obra}` === ch);
      const relevo = RELEVOS.find((q) => q.chave === ch); if (o) setAberta(o); else if (relevo) setAberta({ chave: relevo.chave, galeria: `galerias/salas/relevo-${relevo.obra}`, obra: relevo.obra, pagina: 1, y: 0, texto: relevo.titulo, cor: "#8a6d3b", numeros: numerosRef.current?.[relevo.chave] ?? [] }); else if (ch === CHAVE_DO_POSTER) setAberta({ chave: CHAVE_DO_POSTER, galeria: "galerias/salas/poster-extincao", obra: "extincao", pagina: 1, y: 0, texto: "Resident Evil 3: A Extinção", cor: "#8a3b2a", numeros: numerosRef.current?.[CHAVE_DO_POSTER] ?? [] }); else if (ch === CHAVE_DO_AFRESCO) setAberta({ chave: CHAVE_DO_AFRESCO, galeria: "galerias/salas/afresco-justiniano", obra: "justiniano", pagina: 1, y: 0, texto: "Rafael · Justiniano entrega as Pandectas", cor: "#8a6d3b", numeros: numerosRef.current?.[CHAVE_DO_AFRESCO] ?? [] }); else if (ch === CHAVE_DA_ESTELA) setAberta({ chave: CHAVE_DA_ESTELA, galeria: "galerias/salas/estela-de-hammurabi", obra: "hammurabi", pagina: 1, y: 0, texto: "Estela de Hammurabi", cor: "#8a6d3b", numeros: numerosRef.current?.[CHAVE_DA_ESTELA] ?? [] }); // escultura é obra: abre no cenário, com holofote, como o quadro
    };
    r.domElement.addEventListener("pointerdown", pdown); r.domElement.addEventListener("pointermove", pmove); r.domElement.addEventListener("pointerup", pup);
    r.domElement.addEventListener("pointercancel", () => { if (pega) { const k = pega; pega = null; if (k.andou) esferaCb.current?.(chaveDaSala(lista.current[k.x.i]), k.x.d.id, k.x.d); } arr = ini = null; if (peguei?.abriu) mao.current?.fechar(); peguei = null; if (segura) { segura = null; mao.current?.solta(); } });
    r.domElement.addEventListener("wheel", (e) => { if (pega) { pega.dist = Math.min(16, Math.max(0.8, Math.min(pega.dist, pega.max + 0.3) - Math.sign(e.deltaY) * 0.2)); pega.andou = pega.mexeu = true; return; } if (!mao.current) return; desliza = null; const k = -Math.sign(e.deltaY) * 0.25, x = pos.x - Math.sin(yaw) * k, z = pos.z - Math.cos(yaw) * k; if (pode(x, pos.z)) pos.x = x; if (pode(pos.x, z)) pos.z = z; }, { passive: true }); // escrevendo na parede: a roda chega perto e afasta
    let solto: [number, number, number] | null = null;
    const narrasta = (e: PointerEvent) => {
      const a = arrasta.current; if (!a) return; if (!a.andou && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 4) return; a.andou = true;
      const gi = ondePrende(a.chave); if (!gi) return;
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      if (itemDaChave(a.chave)) { const o = gi.grupo.worldToLocal(ray.ray.origin.clone()), d = gi.grupo.worldToLocal(ray.ray.at(1, new THREE.Vector3())).sub(o), k = -o.z / d.z, lim = (v: number) => Math.min(0.5, Math.max(-0.5, v)); if (!(k > 0)) return; solto = [lim(o.x + d.x * k), lim(o.y + d.y * k), 0]; const nn = nums.current.find((x) => x.id === a.id) as { p: [number, number, number] } | undefined; if (nn) nn.p = solto; return; } // no item de mapa: anda dentro da caixa dele
      const hit = ray.intersectObject(gi.grupo, true)[0]; if (!hit) return;
      const l = gi.grupo.worldToLocal(hit.point.clone()); solto = [l.x, l.y, l.z];
      const nn = nums.current.find((x) => x.id === a.id) as { p: [number, number, number] } | undefined; if (nn) nn.p = solto;
    };
    const nsolta = () => { const a = arrasta.current; if (!a) return; arrasta.current = null; if (solto) moverCb.current?.(a.chave, a.n, solto, a.i); solto = null; }; // clique sem arrastar não faz nada: tirar é só com o botão direito ou na lixeira (pedido do usuário)
    window.addEventListener("pointermove", narrasta); window.addEventListener("pointerup", nsolta);

    const ajustar = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); };
    // mudar o tamanho apaga o desenho: espera o próximo quadro, que redesenha na hora (sem piscar ao arrastar a divisão da tela)
    let mudouTamanho = false; const ro = new ResizeObserver(() => { mudouTamanho = true; }); ro.observe(el); ajustar();
    let quadro = 0, antes = performance.now(), naSala = ate, pedida = ate;
    const abrirSeguinte = () => { abrirSala(salas.length); fazerMapas(); preparar(naSala).catch((e) => console.error("sala", e)); };
    /** Tributário: a parte de fora só aparece quando uma das portas de correr se abre. Lá fora, as salas somem (menos as portas); cá dentro, some o cânion. As luzes ficam: assim nada é recompilado no caminho. */
    const planoDaPorta = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1e6), some = (g: THREE.Object3D, ver: boolean) => { if (g.userData.some === !ver) return; g.userData.some = !ver; for (const o of g.children) if (!(o as THREE.Light).isLight && !o.name.startsWith("porta")) { if (ver) { if (o.userData.via !== undefined) o.visible = o.userData.via; delete o.userData.via; } else { o.userData.via = o.visible; o.visible = false; } } };
    const abrirPortas = (dt: number) => { for (const c of corredores) if (c.fora) { /* a porta fica aberta enquanto você OU o bicho estiver perto: só fecha depois que ele passar (usuário, 29/12) */ const quem = [{ x: pos.x, z: pos.z, y: pos.y - olho }, ...[amigo, dodo].filter((q): q is Companheiro => !!q && q.g.visible && q.passeio.vulto > 0.3).map((q) => ({ x: q.passeio.x, z: q.passeio.z, y: q.passeio.y }))], vai = (x: number, h: number) => (quem.some((q) => { tmp.set(q.x, 0, q.z); c.g.worldToLocal(tmp); return c.fora!.pronta && c.g.visible && Math.abs(q.y - alturaDe(c.g) - h) < 0.7 && (civil ? Math.hypot(tmp.x, tmp.z + (x ? PASSAGEM : 0)) : Math.hypot(tmp.x - x, tmp.z < -0.4 ? Math.min(0, tmp.z + 1.4) : tmp.z)) < 2.5; }) ? 1 : 0);
      for (const [k, alvo, nome, i] of [["a", vai(0, 0), "porta-saida", c.para - 1], ["b", vai(PORTA_DE_CIMA, c.fora.sobe ? caminho.y : 0), "porta-entrada", c.para]] as const) { const e = c.fora; e[k] += Math.max(-dt / 0.8, Math.min(dt / 0.8, alvo - e[k])); const f = salas[i]?.g.getObjectByName(nome); if (f) { const q = e[k] * e[k] * (3 - 2 * e[k]) * f.userData.passo; f.position.copy(f.userData.dono); f.translateX(-q); } } } };
    /** A sala que passa no teste. Mais de uma (uma embaixo da outra): a do piso mais perto dos pés. */
    const doAndar = (serve: (a: Sala) => boolean) => { let k = -1, perto = Infinity; salas.forEach((a, i) => { if (!serve(a)) return; const d = Math.abs(pos.y - olho - alturaDe(a.g)); if (d < perto - 0.01) { perto = d; k = i; } }); return k; };
    const soDoLado = () => { if (!fortaleza) return;
      let porta: (typeof corredores)[number] | null = null; const dentro = doAndar((a) => { tmp.copy(pos); a.g.worldToLocal(tmp); return dentroDaLargura(a.est, a.L, tmp.x, 0.6) && tmp.z > -a.C - 0.5 && tmp.z < 0.6 && tmp.y > 0 && tmp.y < 9; });
      salas.forEach((a, k) => some(a.g, dentro === k || corredores.some((c) => c.fora && ((c.para === k + 1 && c.fora.a > 0) || (c.para === k && c.fora.b > 0)))));
      // um cânion de cada vez: dois juntos se atravessam (rocha em cacos na frente da varanda)
      const longe = (c: (typeof corredores)[number]) => { tmp.copy(pos); c.g.worldToLocal(tmp); return pisoDoCaminho(tmp.x, tmp.z, tmp.y - olho, c.fora!.sobe) !== null ? -1 : tmp.length(); };
      const mais = corredores.filter((c) => c.fora).map((c) => ({ c, d: c.fora!.a > 0 || c.fora!.b > 0 ? -2 : longe(c) })).sort((a, b) => a.d - b.d)[0];
      for (const c of corredores) if (c.fora) { const ver = c === mais?.c && (mais.d < 0 || dentro < 0); c.g.userData.vendoFora = ver; for (const o of c.g.children) o.visible = ver; if (c.fora.a > 0) porta = c; }
      cam.far = civil || porta || dentro < 0 || corredores.some((c) => c.fora && c.fora.b > 0) ? 900 : 200; cam.updateProjectionMatrix();
      const k = salas.findIndex((x) => x.est === "fortaleza"), a = salas[k]; // Sala 1: o desfiladeiro das janelas fica só do lado das janelas (senão apareceria pela porta aberta)
      if (a) { if (porta?.para !== k + 1) planoDaPorta.set(tmp.set(0, 0, 1), 1e6); else { const q = a.g.localToWorld(new THREE.Vector3(-a.L / 2, 0, -a.C)), v = new THREE.Vector3(q.x - pos.x, 0, q.z - pos.z).normalize(), n = new THREE.Vector3(-v.z, 0, v.x); if (n.dot(a.g.localToWorld(new THREE.Vector3(0, 0, -a.C)).sub(q)) < 0) n.negate(); planoDaPorta.setFromNormalAndCoplanarPoint(n, q); }
        for (const o of a.g.children) if (o.name === "desfiladeiro") ((o as THREE.Mesh).material as THREE.Material).clippingPlanes = [planoDaPorta]; } };
    // ——— galeria no celular: a sala onde você está mudou? Fotografa por trás (entrada + frente de cada obra) e manda para o Drive ———
    let mexeu = Date.now(), mandando = false, esperaAte = Date.now() + 15_000;
    const tocou = () => { mexeu = Date.now(); }, GESTOS = ["pointerdown", "pointermove", "keydown", "wheel"] as const; GESTOS.forEach((g) => window.addEventListener(g, tocou, { capture: true, passive: true }));
    const parado = (ms: number) => Date.now() - mexeu > ms && !document.hidden && !pausada.current && !mao.current;
    const vezDaFoto = async () => { do { await new Promise((ok) => setTimeout(ok, 120)); if (!vivo) throw new Error("fechou"); } while (!parado(1500)); await quadroSeguinte(); };
    const marcasDaSala = (info: SalaDaGaleria) => { const ch = [...new Set(info.obras.map((o) => `${o.galeria}#${o.obra}`))].sort(), so = (m?: Record<string, unknown>) => ch.map((c) => m?.[c] ?? null);
      return { marca: marcaDe([VERSAO_DAS_FOTOS, ...(daObra.get(lista.current.indexOf(info)) ?? []), ...(esferasRef.current?.[chaveDaSala(info)] ?? []) /* esfera nova: fotografa de novo */, ...(setasRef.current?.[chaveDaSala(info)] ?? []), info.titulo, info.estilo, info.arvore, ch, so(titulosRef.current), so(adesivosRef.current), mapasRef.current?.[chaveDaSala(info)] ?? []]), marcaNums: marcaDe([info.aula, info.obras.map((o) => [o.chave, o.cor, o.numeros])]) }; };
    const meio = (chave: string) => new THREE.Box3().setFromObject(grupos.get(chave)!.grupo), V = () => new THREE.Vector3();
    /** De onde se fotografa: a entrada e a frente de cada obra, em chão livre da própria sala. */
    const pontosDeFoto = (sa: Sala, nomes: Map<string, string>, info: SalaDaGaleria) => {
      const andarAntes = andar, ondes: { chave?: string; nome: string; tipo: NonNullable<PontoDaSala["tipo"]>; olho: THREE.Vector3; yaw: number; pitch: number; larg?: number }[] = [];
      const [ex, ez] = [0, 0.5, -0.5, 1, -1, 2, -2, 3, -3].flatMap((x) => [-1.4, -2.2, -3, -4.2, -5.5].map((z) => [x, z])).find(([x, z]) => { andar = alturaDe(sa.g); const p = sa.g.localToWorld(V().set(x, 0, z)); return pode(p.x, p.z); }) ?? [0, -1.4];
      andar = alturaDe(sa.g); const e = sa.g.localToWorld(V().set(ex, 0, ez));
      ondes.push({ nome: "Entrada", tipo: "entrada", olho: V().set(e.x, OLHO + chao(e.x, e.z), e.z), yaw: +new THREE.Euler().setFromQuaternion(sa.g.getWorldQuaternion(new THREE.Quaternion()), "YXZ").y.toFixed(4), pitch: 0 });
      for (const chave of nomes.keys()) { const f = frentes.get(chave); if (!f || !grupos.has(chave)) continue;
        const bb = meio(chave), c = bb.getCenter(V()), t = bb.getSize(V()), dir = V().set(-f.lado, 0, 0).transformDirection(f.suporte.matrixWorld).setY(0).normalize();
        for (const [d, giro] of [0, 0.35, -0.35, 0.7, -0.7].flatMap((g) => distancias(Math.max(t.x, t.y, t.z)).map((d) => [d, g]))) {
          const v = dir.clone().applyAxisAngle(V().set(0, 1, 0), giro), x = c.x + v.x * d, z = c.z + v.z * d; andar = alturaDe(sa.g) + f.piso; sa.g.worldToLocal(tmp.set(x, 0, z));
          if (Math.abs(tmp.x) > sa.L / 2 || tmp.z > 0 || tmp.z < -sa.C || !pode(x, z)) continue;
          const olho = V().set(x, OLHO + chao(x, z), z), larg = +(2 * Math.atan(Math.hypot(t.x * v.z, t.z * v.x) / 2 / Math.max(0.6, d - Math.hypot(t.x * v.x, t.z * v.z) / 2))).toFixed(3);
          ondes.push({ chave, nome: nomes.get(chave)!, tipo: "obra", olho, ...olharPara(direcao(olho, c)), larg }); break; } }
      // mapas mentais: um ponto de frente para cada um (a 2,4 / 3,2 / 4,2 m dele, olhando para ele)
      for (const [k, mp] of (mapasRef.current?.[chaveDaSala(info)] ?? []).slice(0, 6).entries()) { const alvo = sa.g.localToWorld(V().set(mp.p[0], 0, mp.p[2])), n = sa.g.localToWorld(V().set(mp.p[0] + mp.n[0], 0, mp.p[2] + mp.n[2])).sub(alvo).setY(0), cen = sa.g.localToWorld(V().set(0, 0, -sa.C / 2)).sub(alvo).setY(0); if (n.lengthSq() < 0.09) n.copy(cen); if (n.lengthSq() < 1e-4) continue; n.normalize();
        for (const d of [3.2, 2.4, 4.2, 5.2]) { const x = alvo.x + n.x * d, z = alvo.z + n.z * d; andar = alturaDe(sa.g); sa.g.worldToLocal(tmp.set(x, 0, z)); if (Math.abs(tmp.x) > sa.L / 2 || tmp.z > 0 || tmp.z < -sa.C || !pode(x, z)) continue;
          const olho = V().set(x, OLHO + chao(x, z), z); ondes.push({ tipo: "mapa", nome: `Mapa mental ${k + 1}: ${(mp.raiz.t || "").replace(/\s+/g, " ").slice(0, 30)}`.trim(), olho, ...olharPara(direcao(olho, V().set(alvo.x, olho.y - 0.2, alvo.z))) }); break; } }
      // pontos livres, fora das obras: a sala toda coberta, a uns 4,5 m um do outro (no máximo 6)
      { const yaw = ondes[0].yaw, livres: THREE.Vector3[] = [], cand: [number, number][] = []; andar = alturaDe(sa.g);
        for (let z = -0.9; z > -sa.C + 0.9; z -= 1.5) for (let x = -sa.L / 2 + 1; x <= sa.L / 2 - 1 + 1e-6; x += 1.5) { const q = sa.g.localToWorld(V().set(x, 0, z)); if (pode(q.x, q.z)) cand.push([q.x, q.z]); }
        const dist = (x: number, z: number) => Math.min(9, ...ondes.map((o) => Math.hypot(o.olho.x - x, o.olho.z - z)), ...livres.map((o) => Math.hypot(o.x - x, o.z - z)));
        for (let k = 0; k < 6; k++) { let melhor: [number, number] | null = null, m = 4.5; for (const [x, z] of cand) { const d = dist(x, z); if (d > m) { m = d; melhor = [x, z]; } } if (!melhor) break; livres.push(V().set(melhor[0], 0, melhor[1])); const olho = V().set(melhor[0], OLHO + chao(melhor[0], melhor[1]), melhor[1]); ondes.push({ nome: `Sala, ponto ${k + 1}`, tipo: "livre", olho, yaw, pitch: 0 }); } }
      andar = andarAntes; return ondes;
    };
    const mandarAoCelular = async () => {
      const i = naSala, sa = salas[i], info = lista.current[i], cel = celularRef.current; if (!cel || !sa || !info || !aberta1 || !vista.sombras.has(i)) return; /* sala sem obra também vai (usuário, 29/12): tem pontos livres e mapas */
      const la = await cel.salas(); if (!la || !vivo) return void (esperaAte = Date.now() + 600_000);
      const id = nomeDaSala(chaveDaSala(info)), marcas = marcasDaSala(info), antiga = la.get(id), que = oQueMandar(marcas, antiga); if (!que) return "em dia" as const;
      await chegadas.get(i); await quadroSeguinte(); if (!vivo || naSala !== i) return;
      const nomes = new Map<string, string>(); for (const o of sa.ordem) { const c = `${o.galeria}#${o.obra}`; nomes.set(c, titulosRef.current?.[c] || (await nomeDaObra(c)) || o.texto.split("\n")[0]); }
      const ondes = pontosDeFoto(sa, nomes, info), fotos: SalaFotografada["fotos"] = [];
      const pontos = ondes.map((w, k): PontoDaSala => {
        const g = w.chave ? grupos.get(w.chave)!.grupo : null, obra = w.chave ? info.obras.find((o) => `${o.galeria}#${o.obra}` === w.chave) : undefined, para = (p: [number, number, number]): Dir => direcao(w.olho, g!.localToWorld(V().set(...p)));
        return { nome: w.nome, tipo: w.tipo, foto: `${id}-${k}`, yaw: w.yaw, pitch: w.pitch, larg: w.larg,
          saltos: ondes.flatMap((x, j) => (j === k ? [] : [{ j, o: Math.hypot(x.olho.x - w.olho.x, x.olho.z - w.olho.z), x }])).sort((p, q) => p.o - q.o).slice(0, 8).map(({ j, x }) => ({ i: j, d: direcao(w.olho, x.chave ? meio(x.chave).getCenter(V()) : x.olho.clone().setY(x.olho.y - OLHO + 0.3)) })),
          nums: (obra?.numeros ?? []).map((nn) => ({ n: nn.n, cor: tomDoNumero(obra!.cor, nn.n), texto: limparTextoNumero(nn.texto ?? ""), d: [nn.p, ...(nn.mais ?? [])].map(para), contornos: contornosDe(nn).map((l) => l.map(para)) })) };
      });
      if (que === "tudo") { const m = maquina(r, cena);
        try { for (const [k, w] of ondes.entries()) fotos.push({ nome: `${id}-${k}`, dados: await m.cubo(w.olho, async () => { do await vezDaFoto(); while (naSala === i && !vista.sombras.has(i)); if (naSala !== i) throw new Error("fechou"); }, (foto) => {
          const aqui = pos.clone(), viam = salas.map((x) => x.g.visible); pos.copy(w.olho); soDoLado(); for (const e of postas.values()) if (salas[e.i].g.visible) e.anda?.(0, pos); foto(); pos.copy(aqui); salas.forEach((x, j) => { x.g.visible = viam[j]; }); }) }); } finally { m.guardar(); } }
      await cel.mandar({ fotos, sala: { id, titulo: info.titulo, materia: info.aula ?? "" /* o Leitor põe a matéria na frente */, em: new Date().toISOString(), ...marcas, pontos } });
    };
    /** PASSEIO AUTOMÁTICO (usuário, 29/12: "tudo automático", "fotografar quando eu estiver parado depois de algum tempo, para não pesar"): parado há 90 s e a sala de agora já está no celular, leva a câmera até a próxima sala que falta, fotografa, e volta. Tocou em qualquer coisa: volta na hora. Não troca a apostila ao lado. */
    let passeio: { toque: number } | null = null; const feitas = new Set<number>();
    const entradaDe = (k: number) => { const sa = salas[k]; pos.copy(sa.g.localToWorld(new THREE.Vector3(sa.est === "bloco" ? 1.6 : sa.est === "arquivo" ? -3.4 : sa.est === "cubo" ? -5.3 : sa.est === "fortaleza" ? 0.6 : sa.est === "nascente" ? 0.9 : 0, OLHO, ehPropria(sa.est) ? -0.6 : sa.esc?.frente ? -ESCADA.RUN - (sa.est === "bloco" ? 0.4 : 0.8) : -1))); if (ehPropria(sa.est)) andar = alturaDe(sa.g); yaw = new THREE.Euler().setFromQuaternion(sa.g.getWorldQuaternion(new THREE.Quaternion()), "YXZ").y; pitch = 0; };
    const passear = async () => { const cel = celularRef.current; if (!cel || !aberta1) return; const la = await cel.salas(); if (!la || !vivo) return;
      for (let d = 1; d < salas.length; d++) { const k = (naSala + d) % salas.length, info = lista.current[k]; if (!info || !salas[k] || feitas.has(k)) continue; feitas.add(k); if (!oQueMandar(marcasDaSala(info), la.get(nomeDaSala(chaveDaSala(info))))) continue;
        const ant = { x: pos.x, y: pos.y, z: pos.z, yaw, pitch, olho, andar, sala: naSala }, tinha = mexeu; passeio = { toque: tinha };
        try { entradaDe(k); const t0 = Date.now(); while (vivo && !(naSala === k && vista.sombras.has(k)) && Date.now() - t0 < 90_000) { await new Promise((ok) => setTimeout(ok, 250)); if (mexeu !== tinha) throw new Error("fechou"); } if (naSala !== k || mexeu !== tinha) throw new Error("fechou"); await mandarAoCelular(); }
        finally { pos.set(ant.x, ant.y, ant.z); yaw = ant.yaw; pitch = ant.pitch; olho = ant.olho; andar = ant.andar; const t1 = Date.now(); while (vivo && naSala !== ant.sala && Date.now() - t1 < 8000) await new Promise((ok) => setTimeout(ok, 100)); passeio = null; }
        return; } };
    (window as unknown as { __passear?: () => Promise<void> }).__passear = passear; /* só para testes */
    const vigia = window.setInterval(() => { if (mandando || Date.now() < esperaAte || !parado(5000)) return; mandando = true;
      mandarAoCelular().then(async (r) => { if (r === "em dia" && parado(90_000)) await passear(); }).catch((e) => { if ((e as Error).message !== "fechou") { console.warn("celular", e); esperaAte = Date.now() + 600_000; } /* sem internet: tenta de novo em 10 min */ }).finally(() => { mandando = false; }); }, 4000);
    const pv = new THREE.Vector3();
    let contados = 0, lentos = 0, nitidez = Math.min(devicePixelRatio, 2); const MENOR_NITIDEZ = Math.min(nitidez, 1);
    const passo = () => {
      quadro = requestAnimationFrame(passo);
      if (mudouTamanho) { mudouTamanho = false; ajustar(); }
      if (espiar) { const f = espiar; espiar = null; f(); }
      if (pausada.current || !aberta1) { son.pausa(); antes = performance.now(); return; }
      conta++;
      const agora = performance.now(), dt = Math.min(0.05, (agora - antes) / 1000);
      // computador apertado: menos pontos na tela em vez de travar. Só desce com lentidão seguida (não por um tranco de carregamento) e nunca fica borrado
      if (agora - antes < 200) { contados++; if (agora - antes > 23) lentos++; if (contados >= 90) { if (lentos > 60 && nitidez > MENOR_NITIDEZ) { nitidez = Math.max(MENOR_NITIDEZ, nitidez * 0.85); r.setPixelRatio(nitidez); } contados = lentos = 0; } }
      antes = agora;
      const f = (teclas.has("w") ? 1 : 0) - (teclas.has("s") ? 1 : 0);
      const l = (teclas.has("d") ? 1 : 0) - (teclas.has("a") ? 1 : 0);
      yaw += ((teclas.has("arrowleft") ? 1 : 0) - (teclas.has("arrowright") ? 1 : 0)) * 1.6 * dt;
      pitch = Math.max(-1.2, Math.min(1.2, pitch + ((teclas.has("arrowup") ? 1 : 0) - (teclas.has("arrowdown") ? 1 : 0)) * 1.1 * dt)); // W A S D só andam; as setas só viram a cabeça
      if (f || l || teclas.size) desliza = null;
      if (desliza) { const k = 1 - Math.exp(-dt * 6), g = Math.atan2(Math.sin(desliza.yaw - yaw), Math.cos(desliza.yaw - yaw)); yaw += g * k; pitch += (desliza.pitch - pitch) * k; if (Math.abs(g) < 0.003 && Math.abs(desliza.pitch - pitch) < 0.003) desliza = null; }
      if (civ) civ.agua.tempo.value = civ.aguaNoite.tempo.value = (agora / 1000) % 3600; // a água corre
      VENTO.value = (agora / 1000) % 3600; for (const t of relogiosTrib) t.value = VENTO.value;
      for (const e of postas.values()) if (salas[e.i].g.visible) e.anda?.(agora / 1000, pos);
      for (const [k, l] of vivos) if (salas[k].g.visible) for (const f of l) f(dt, pos); for (const c of canionVivo) if (c.g.visible) c.f(dt, pos); // pássaros e borboletas
      const v = 2.2 * dt;
      const nx = pos.x + (-Math.sin(yaw) * f + Math.cos(yaw) * l) * v, nz = pos.z + (-Math.cos(yaw) * f - Math.sin(yaw) * l) * v;
      if (sentado) { // sentado: o corpo desce até o assento; andar levanta e volta para onde estava
        if (f || l) levantando = true; const k = 1 - Math.exp(-dt * 5), a = levantando ? sentado.de : sentado.em, alto = levantando ? OLHO : sentado.alto; pos.x += (a.x - pos.x) * k; pos.z += (a.z - pos.z) * k; olho += (alto - olho) * k; pos.y = olho + andar;
        if (levantando && Math.hypot(a.x - pos.x, a.z - pos.z) < 0.04 && Math.abs(olho - OLHO) < 0.03) { pos.x = a.x; pos.z = a.z; olho = OLHO; sentado = null; levantando = false; }
      } else { if (pode(nx, pos.z)) pos.x = nx; if (pode(pos.x, nz)) pos.z = nz; /* não atravessa parede; passa pela porta */ pos.y = olho + chao(pos.x, pos.z); /* desce e sobe as escadas */ }
      if (!pediuAmigo) chamarAmigo().catch((e) => console.error("companheiro", e)); procurar(); medirPoleiros(); amigo?.anda(dt, { x: pos.x, z: pos.z, y: pos.y - olho, yaw, sala: aquiE }, pos, luzDoAmigo); dodo?.anda(dt, { x: pos.x, z: pos.z, y: pos.y - olho, yaw, sala: aquiE }, pos, luzDoAmigo); { const l = PETS_NA_SALA.corpos; let k = 0; for (const c of [amigo, dodo]) if (c) { c.passeio.corpo((l[k] ??= [])); k++; } l.length = k; } /* borboletas e pássaros contornam os pets */ son.anda(dt, cenaDoSom());
      // entrou no vão da saída (o começo do corredor): só então a sala seguinte começa a carregar
      const ult = salas[salas.length - 1];
      if (ult && ult.pe !== null && salas.length < lista.current.length) {
        tmp.set(pos.x, 0, pos.z); ult.g.worldToLocal(tmp);
        if (Math.hypot(tmp.z - ult.pe, tmp.x - ((ehCivil(ult.est) ? saidaTributario(ult.est).x : undefined) ?? -ult.L / 2)) < (civil ? 9 : 5)) abrirSeguinte(); // a 5 m da porta já começa: quando você chega, está pronta
      }
      if (ult?.esc?.fundo && salas.length < lista.current.length) { // pisou na escada do fim: a sala seguinte começa a carregar
        tmp.set(pos.x, 0, pos.z); ult.g.worldToLocal(tmp);
        if (Math.abs(tmp.x) < ESCADA.W / 2 && tmp.z < -ult.C + ESCADA.RUN * 0.8) abrirSeguinte();
      }
      for (let k = sumindo.length - 1; k >= 0; k--) { // o escuro do vão se desfaz em ~0,8 s
        const e = sumindo[k]; let op = 0;
        e.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (m) { m.opacity = Math.max(0, m.opacity - dt / 0.8); op = m.opacity; } });
        if (op <= 0) { e.parent?.remove(e); sumindo.splice(k, 1); }
      }
      const aqui = doAndar(({ g, L, C, est }) => { tmp.set(pos.x, 0, pos.z); g.worldToLocal(tmp); return g.visible && dentroDaLargura(est, L, tmp.x, 0.5) && tmp.z < 0.5 && tmp.z > -C - 0.5; });
      if (aqui >= 0) { if (aquiE !== aqui || conta < 3) luzDoAmigo = luzDosBichos(materiaDe(salas[aqui].est), salas[aqui].est); aquiE = aqui; setSalaAd(chaveDaSala(lista.current[aqui])); /* igual ao de antes, o React não redesenha */ }
      if (aqui >= 0 && aqui !== naSala) { // entrou de vez noutra sala (já no piso dela, fora da escada): a apostila ao lado troca junto
        const sa = salas[aqui]; tmp.set(pos.x, 0, pos.z); sa.g.worldToLocal(tmp);
        if (tmp.z < (sa.esc?.frente ? -ESCADA.RUN - 0.4 : -1.2) && tmp.z > -sa.C + (sa.esc?.fundo ? ESCADA.RUN + 0.4 : 1.2)) {
          naSala = aqui; preparar(aqui).catch((e) => console.error("sala", e));
        }
      }
      if (!passeio && naSala !== nomeada && lista.current[naSala]) { nomeada = naSala; const s = lista.current[naSala]; const semAula = (t: string) => (s.aula && t.replace(/^aula\s*\d+\s*·\s*/i, "")) || t; /* o número da aula já está na linha de ouro */ setNome({ n: s.numero ?? naSala + 1, titulo: semAula(s.titulo), tema: s.tema && semAula(s.tema), aula: s.aula }); }
      if (!passeio && naSala !== pedida && lista.current[naSala]) { pedida = naSala; const sa = lista.current[naSala]; aCaminho.current.clear(); if (!sa.atual) { aCaminho.current.add(naSala); entrarCb.current?.(sa); } }
      cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, "YXZ");
      { const L = (window as unknown as { __camLivre?: number[] }).__camLivre; if (L) { cam.position.set(L[0], L[1], L[2]); cam.rotation.set(L[4], L[3], 0, "YXZ"); } } /* só para testes: câmera solta, sem mexer em quem visita */
      if (pega?.andou && (pega.mexeu || f || l)) { pega.mexeu = false; cam.updateMatrixWorld(); levar(); }
      { const d = painelEsfera.current, x = esferaAbertaRef.current && postas.get(esferaAbertaRef.current.id); if (d) { let ver = false; if (x) { const w = el.clientWidth, h = el.clientHeight; cam.updateMatrixWorld(); const v = salas[x.i].g.localToWorld(new THREE.Vector3(...x.d.p)); v.y -= x.d.r * 1.12 + (x.baixo ?? 0); /* embaixo das legendas */ v.project(cam); ver = v.z < 1 && Math.abs(v.x) < 1.2; d.style.transform = `translate(${Math.min(w - 205, Math.max(205, (v.x * 0.5 + 0.5) * w))}px, ${Math.min(h - 60 - 34 * (x.d.itens?.length ?? 0) - 74 * (x.d.b?.length ?? 0), Math.max(60, (0.5 - v.y * 0.5) * h + 6))}px)`; } d.style.visibility = ver ? "visible" : "hidden"; } }
      abrirPortas(dt); soDoLado();
      r.render(cena, cam);
      r.domElement.style.cursor = afixarRef.current || marcandoRef.current ? "crosshair" : mao.current ? cursor : pega ? "grabbing" : sobreEsfera ? "grab" : sobreBanco ? "pointer" : "";
      // números presos nas obras (só os da sala onde você está e perto): o número no ponto da peça, o quadro ao lado
      cam.updateMatrixWorld();
      const w = el.clientWidth, hh = el.clientHeight;
      const foco = ativo.current ?? el.closest<HTMLElement>("[data-foco]")?.dataset.foco; // mouse no número da obra, ou no mesmo número da apostila (Fios, no Leitor)
      const na = nums.current.find((x) => x.id === foco), da = na && rotulos.current.get(na.id);
      pintarDestaque(svg.current, da?.style.display === "block" && na ? na.contornos : [], (na && ondePrende(na.chave)?.grupo) ?? null, cam, w, hh, na?.cor ?? "#fff");
      const quadros: { c: HTMLElement; x: number; y: number }[] = [];
      for (const nn of nums.current) {
        const d = rotulos.current.get(nn.id); if (!d) continue;
        const gi = ondePrende(nn.chave);
        const editando = d.contains(document.activeElement);
        let ver = false;
        if (gi && gi.sala.visible && (aqui < 0 || salas[aqui]?.g === gi.sala || editando)) {
          const visto = (p: [number, number, number]) => { pv.set(p[0], p[1], p[2]); gi.grupo.localToWorld(pv); const dist = pv.distanceTo(cam.position); pv.project(cam); return pv.z < 1 && Math.abs(pv.x) < 1.05 && Math.abs(pv.y) < 1.05 && dist < 9; };
          ver = visto(nn.p); let em = 0;
          if (!ver && nn.mais) { em = nn.mais.findIndex(visto) + 1; ver = em > 0; } // o 1º ponto está fora da vista: o quadro vai para outro ponto do mesmo número
          if (!ver) visto(nn.p); d.dataset.em = String(em); ver = ver || editando;
          if (ver) {
            const x = (pv.x * 0.5 + 0.5) * w, y = (-pv.y * 0.5 + 0.5) * hh;
            d.style.transform = `translate(${x}px, ${y}px)`;
            const c = d.lastElementChild as HTMLElement | null;
            if (c && !nn.i) quadros.push({ c, x, y });
          }
        }
        d.style.display = ver ? "block" : "none";
      }
      arrumarQuadros(quadros, w, hh); // um para cada lado, sem um tapar o outro
    };
    preparar(ate).catch((e) => { console.error("galeria", e); acender(vista = { salas: new Set([ate - 1, ate]), sombras: new Set([ate]) }); aberta1 = true; setAbrindo(false); });
    passo();
    return () => { clearInterval(vigia); GESTOS.forEach((g) => window.removeEventListener(g, tocou, true)); window.removeEventListener("pointerdown", acordaSom); window.removeEventListener("keydown", acordaSom); son.fecha(); window.removeEventListener("keydown", lados, true); window.removeEventListener("keyup", solta); window.removeEventListener("blur", soltou); vivo = false; cartelas.current.clear(); colagens.current.clear(); porMapas.current = porEsferas.current = porSetas.current = () => {}; parede3D.current = null; longas.forEach((l) => descartarSeta(l.obj)); papeis.forEach((x) => x.papel.descartar()); saiuEm = Date.now(); cancelAnimationFrame(quadro); ro.disconnect(); alvoReflexo.dispose(); r.dispose(); r.forceContextLoss(); /* devolve a memória da placa de vídeo */ r.domElement.remove(); retomar = () => {}; window.removeEventListener("pointermove", narrasta); window.removeEventListener("pointerup", nsolta); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaves]);

  return (
    <div className="h-full w-full" data-galeria>
      <div ref={caixa} className="relative h-full w-full overflow-hidden rounded-lg">
        <div className={`pointer-events-none absolute inset-0 z-20 grid place-items-center bg-[#b9bbbd] text-[13px] text-black/50 transition-opacity duration-500 ${abrindo ? "opacity-100" : "opacity-0"}`}>
          <div ref={barra0} className="grid w-56 gap-2 text-center"><span>Abrindo a galeria… <span data-pct /></span><div className="h-1 overflow-hidden rounded-full bg-black/15"><div data-cheio className="h-full w-0 rounded-full bg-[#b08d57] transition-[width] duration-200" /></div></div>
        </div>
        {!abrindo && nome && !mapaAberto && <div className="pointer-events-none absolute inset-x-0 top-0 z-10 @container">{/* no meio, mas nunca por cima dos botões: na tela estreita, desce */}<div className="flex justify-center pt-2.5 pl-[318px] pr-[clamp(8px,calc(100%-800px),318px)] @max-2xl:px-2 @max-2xl:pt-12"><div key={nome.n} className="nome-da-sala text-center text-white">
          <div className="font-serif text-[19px] leading-tight tracking-[0.01em]"><span className="ouro-do-letreiro">Sala {nome.n}</span><span className="mx-2 text-[#d9b45f]/60">|</span>{nome.titulo}</div>
          {nome.aula && <div className="mt-1 flex items-center justify-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]"><i className="fio-do-letreiro" /><span className="ouro-do-letreiro">{nome.aula}</span><i className="fio-do-letreiro rotate-180" /></div>}
          {nome.tema && nome.tema !== nome.titulo && <div className="tema-da-sala overflow-hidden text-[12.5px] text-white/75">{nome.tema}</div>}</div></div></div>}
        <div ref={barra1} className="pointer-events-none absolute bottom-16 left-1/2 z-10 grid w-64 -translate-x-1/2 gap-2 rounded-md bg-black/60 px-4 py-3 text-center text-[13px] text-white opacity-0 transition-opacity duration-300"><span>Abrindo a próxima sala… <span data-pct /></span><div className="h-1.5 overflow-hidden rounded-full bg-white/25"><div data-cheio className="h-full w-0 rounded-full bg-[#d9b45f] transition-[width] duration-200" /></div></div>
        <div hidden={!!mapaAberto} className={`pointer-events-none absolute bottom-2 left-2 z-10 rounded bg-black/45 px-2 py-1 text-[11.5px] text-white/90 transition-opacity duration-700 ${dica || marcando || afixar || puxando || setaAberta ? "" : "opacity-0"}`}>
          {puxando ? erroSeta || (puxando.a ? "Agora clique onde a seta chega: balão, obra, categoria ou parede · Esc cancela" : "Clique de onde a seta sai: balão, obra ou categoria · Esc cancela") : setaAberta ? "Seta escolhida: troque a cor ou apague (Delete)" : marcando ? aviso || (marcando !== "novo" && marcando.a ? "Clique no ar: o balão flutua ali, de frente para você · Esc cancela" : `Clique na parede onde ${marcando !== "novo" && marcando.raiz.b === "chave" ? "a chave" : marcando !== "novo" && ehPlaca(marcando.raiz) ? "o balão" : "o mapa mental"} vai ficar · Esc cancela`) : afixar ? "Clique no ponto da obra onde o número fica, ou num número que já existe" : "W A S D para andar · setas ou arrastar para olhar · clique numa obra ou num mapa para abrir"}
        </div>
        {onMapa && !mapaAberto && <button onClick={() => setMarcando(marcando ? null : "novo")} aria-pressed={!!marcando} aria-label="Mapa mental" title="Mapa mental: fazer um na parede"
          className={`absolute left-2 top-2 z-10 flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[13px] ${marcando ? "bg-[#fffbf3] text-[#2b2520]" : "bg-black/45 text-white/90 hover:bg-black/65 hover:text-white"}`}><Network size={15} />{marcando && "Cancelar"}</button>}
        {onMapa && !mapaAberto && !marcando && <button onClick={() => setMarcando({ id: novoId(), p: [0, 0, 0], n: [0, 0, 1], m: ESCALA_INICIAL, raiz: novaChave() })} aria-label="Chave" title="Pôr uma chave { } solta na parede"
          className="absolute left-[48px] top-2 z-10 flex items-center gap-1.5 rounded bg-black/45 px-2.5 py-1.5 text-[13px] text-white/90 hover:bg-black/65 hover:text-white"><Braces size={15} /></button>}
        {onMapa && !mapaAberto && !marcando && <button onClick={() => setMarcando({ id: novoId(), p: [0, 0, 0], n: [0, 0, 1], m: ESCALA_INICIAL, raiz: novaPlaca() })} aria-label="Balão" title="Pôr um balão solto na parede: placa com entalhe na borda"
          className="absolute left-[88px] top-2 z-10 flex items-center gap-1.5 rounded bg-black/45 px-2.5 py-1.5 text-[13px] text-white/90 hover:bg-black/65 hover:text-white"><MessageCircle size={15} /></button>}
        {onMapa && !mapaAberto && !marcando && <button onClick={() => setMarcando({ id: novoId(), p: [0, 0, 0], n: [0, 0, 1], m: ESCALA_INICIAL, raiz: novaPlaca(), a: 1 })} aria-label="Balão no ar" title="Pôr um balão flutuando no ar: placa 3D com o mesmo escrito dos dois lados"
          className="absolute left-[128px] top-2 z-10 flex items-center gap-1.5 rounded bg-black/45 px-2.5 py-1.5 text-[13px] text-white/90 hover:bg-black/65 hover:text-white"><Cloud size={15} /></button>}
        {onEsfera && !mapaAberto && !marcando && <button onClick={() => { setEsferaAberta(null); setPetAberto(false); setEscolhendo(!escolhendo); }} aria-expanded={escolhendo} aria-label="Categorias" title="Pôr uma categoria na sala: prazo, sentido objetivo, interpretação…"
          className={`absolute left-[128px] top-2 z-10 grid h-[31px] w-[35px] place-items-center rounded hover:bg-black/65 ${escolhendo ? "bg-black/70" : "bg-black/45"}`}><Bolinha /></button>}
        {!mapaAberto && !marcando && !puxando && <button onClick={() => chamaBicho.current()} aria-label="Assobiar" title="Assobiar: seu bichinho vem até você (tecla F)" className="absolute left-[212px] top-2 z-10 flex items-center rounded-l bg-black/45 px-2.5 py-1.5 text-white/90 hover:bg-black/65 hover:text-white"><PawPrint size={15} /></button>}
        {!mapaAberto && !marcando && !puxando && <button onClick={() => { setEscolhendo(false); setPetAberto(!petAberto); }} aria-expanded={petAberto} aria-label="Escolher companheiro" title="Escolher quem vai com você" className={`absolute left-[248px] top-2 z-10 flex h-[27px] items-center rounded-r px-0.5 text-white/90 hover:bg-black/65 hover:text-white ${petAberto ? "bg-black/70" : "bg-black/45"}`}><ChevronDown size={13} /></button>}
        {petAberto && !mapaAberto && !marcando && !puxando && <div className="absolute left-[212px] top-12 z-20 flex flex-col rounded-lg border border-black/10 bg-[#fffbf3] p-1 text-[13px] text-[#2b2520] shadow-lg">
          {([[null, "O de cada matéria"], ...Object.entries(PETS).map(([q, x]) => [q, x[0]])] as [Pet | null, string][]).map(([q, nome]) => <button key={nome} aria-pressed={pet === q} onClick={() => { escolherPet(q); setPet(q); setPetAberto(false); trocaBicho.current(); }} className={`rounded px-3 py-1.5 text-left hover:bg-black/5 ${pet === q ? "bg-black/8 font-semibold" : ""}`}>{nome}</button>)}</div>}
        {!mapaAberto && !marcando && !puxando && <button onClick={() => { sons.current?.liga(!comSom); setComSom(!comSom); }} aria-pressed={comSom} aria-label={comSom ? "Desligar os sons" : "Ligar os sons"} title={comSom ? "Sons ligados: clique para silenciar" : "Sons desligados: clique para ligar"} className="absolute left-[272px] top-2 z-10 flex items-center rounded bg-black/45 px-2.5 py-1.5 text-white/90 hover:bg-black/65 hover:text-white">{comSom ? <Volume2 size={15} /> : <VolumeX size={15} />}</button>}
        {onEsfera && escolhendo && !mapaAberto && !marcando && <MenuDeCategorias onEscolher={(c) => { setEscolhendo(false); novaEsfera.current(c); }} />}
        {onSeta && onMapa && !mapaAberto && !marcando && <button onClick={() => { setEscolhendo(false); setEsferaAberta(null); setSetaAberta(null); setPuxando(puxando ? null : {}); }} aria-pressed={!!puxando} aria-label="Seta" title="Puxar uma seta: de um balão, obra ou categoria até outro"
          className={`absolute left-[170px] top-2 z-10 flex items-center rounded px-2.5 py-1.5 ${puxando ? "bg-[#fffbf3] text-[#2b2520]" : "bg-black/45 text-white/90 hover:bg-black/65 hover:text-white"}`}><MoveUpRight size={15} /></button>}
        {setaAberta && onSeta && !mapaAberto && (() => { const { sala, id } = setaAberta, s = setas?.[sala]?.find((x) => x.id === id); return s && <div className="absolute left-2 top-12 z-20 flex items-center rounded-lg border border-black/10 bg-[#fffbf3] px-2 py-1.5 text-[#2b2520] shadow-lg"><span className="pr-1 text-[12px] text-black/55">Cor da seta:</span>
          {CORES_DA_SETA.map(([q, nome]) => <button key={nome} onClick={() => { localStorage.setItem("mapa.corSeta", q); const { cor: _c, ...r } = s; onSeta(sala, id, q ? { ...r, cor: q } : r); }} title={`Seta ${nome}`} aria-label={`Seta ${nome}`} aria-pressed={(s.cor ?? "") === q} className={`mx-[3px] h-[18px] w-[18px] rounded-full border border-black/20 ${(s.cor ?? "") === q ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`} style={{ background: q || "#2b2520" }} />)}
          <button onClick={() => { onSeta(sala, id, null); setSetaAberta(null); }} title="Apagar esta seta" aria-label="Apagar esta seta" className="ml-1.5 rounded p-1 hover:bg-black/8 hover:text-[#a33]"><Trash2 size={15} /></button></div>; })()}
        <div ref={painelEsfera} className="pointer-events-none absolute left-0 top-0 z-30">{esferaAberta && onEsfera && (() => { const { sala, id } = esferaAberta, d = esferas?.[sala]?.find((x) => x.id === id) ?? acharEsfera.current(id); return d && !d.x && <PainelDaEsfera key={id} esfera={d} onFechar={() => setEsferaAberta(null)}
          onMudar={(e) => onEsfera(sala, id, { ...e, p: acharEsfera.current(id)?.p ?? e.p })} onTirar={async () => { const n = Object.entries(numerosDasEsferas ?? {}).reduce((s, [c, l]) => s + (baseDaChave(c) === chaveDaEsfera(id) ? l.length : 0), 0); if (await perguntar(n ? `Tirar esta esfera? ${n === 1 ? "O número preso nela também sai." : `Os ${n} números presos nela também saem.`}` : "Tirar esta esfera da sala?", "Tirar")) { setEsferaAberta(null); onEsfera(sala, id, null); } }} />; })()}</div>
        {voltar && !mapaAberto && !marcando && <button onClick={() => { onMapa?.(voltar.sala, voltar.mapa.id, voltar.mapa); setVoltar(null); }} title="Pôr o mapa mental de volta onde estava antes de arrastar"
          className="absolute left-2 top-12 z-10 flex items-center gap-1.5 rounded bg-black/55 px-2.5 py-1.5 text-[12.5px] text-white/95 hover:bg-black/75">↶ Desfazer: voltar o mapa ao lugar</button>}
        {mapaAberto && <EditorDoMapa key={mapaAberto.mapa.id} sala={mapaAberto.sala} mapa={mapaAberto.mapa} setaInicial={mapaAberto.seta} parede={parede3D} mao={mao}
          onSalvar={(m) => { if (mapaAberto.novo && vazio(m.raiz) && !mapas?.[mapaAberto.sala]?.some((x) => x.id === m.id)) return; onMapa?.(mapaAberto.sala, m.id, m); }}
          onFechar={() => setMapaAberto(null)} onApagar={() => { onMapa?.(mapaAberto.sala, mapaAberto.mapa.id, null); setMapaAberto(null); }}
          onMover={(m) => { setMapaAberto(null); setMarcando(vazio(m.raiz) && !ehPlaca(m.raiz) ? "novo" : m); }} />}
        <Destaque id="furo-galeria" ref={svg} />
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {numeros.map((nn) => (
            <div key={nn.id} ref={(d) => { if (d) rotulos.current.set(nn.id, d); else rotulos.current.delete(nn.id); }} className="group absolute left-0 top-0 hover:z-30 focus-within:z-30" style={{ display: "none" }}
              onPointerEnter={() => { ativo.current = nn.dono; if (nn.i) rotulos.current.get(nn.dono)?.dispatchEvent(new PointerEvent("pointerenter")); }} onPointerLeave={(e) => { if (nn.i) rotulos.current.get(nn.dono)?.dispatchEvent(new PointerEvent("pointerleave")); if (ativo.current === nn.dono && !e.currentTarget.contains(document.activeElement)) ativo.current = null; }}
              onFocus={() => { ativo.current = nn.id; }} onBlur={() => { if (ativo.current === nn.id) ativo.current = null; }}>
              <div data-fio-num={`${nn.dono}|${nn.i}`} title={afixar ? `Ligar o trecho ao número ${nn.n}` : nn.muitos ? "Arraste para mudar de lugar · botão direito para tirar só este ponto" : "Arraste para mudar o número de lugar na obra"}
                onContextMenu={async (e) => { e.preventDefault(); e.stopPropagation(); if (!nn.muitos) return; const i = nn.i || Number(rotulos.current.get(nn.id)?.dataset.em ?? 0); if (await perguntar(`Tirar só este ponto do número ${nn.n}? O número fica nos outros.`, "Tirar")) tirarPontoCb.current?.(nn.chave, nn.n, i); }}
                onPointerDown={(e) => { e.stopPropagation(); if (e.button) return; e.preventDefault(); if (afixarRef.current) { noNumeroCb.current?.(nn.chave, nn.n); return; }
                  const i = nn.i || Number(rotulos.current.get(nn.id)?.dataset.em ?? 0); arrasta.current = { id: i ? `${nn.dono}|${i}` : nn.dono, chave: nn.chave, n: nn.n, i, muitos: nn.muitos, x: e.clientX, y: e.clientY, andou: false }; }}
                className="pointer-events-auto absolute -left-[9px] -top-[9px] grid h-[18px] w-[18px] cursor-grab touch-none place-items-center rounded-full border border-white/90 text-[10.5px] font-bold text-white shadow active:cursor-grabbing" style={{ background: nn.cor }}>{nn.n}</div>
              {!nn.i && <QuadroDoNumero n={nn.n} cor={nn.cor} texto={nn.texto} tam={nn.tam}
                onSalvar={(t) => onMudarNumero?.(nn.chave, nn.n, { texto: t })} onTam={(t) => onMudarNumero?.(nn.chave, nn.n, { tam: t })} onTirar={onTirarNumero && (async () => { if (await perguntar(`Tirar o número ${nn.n} desta obra? O texto dele também sai.`, "Tirar")) onTirarNumero(nn.chave, nn.n); })} />}
            </div>
          ))}
        </div>
      </div>
      {onAdesivos && salaAd && !aberta && !mapaAberto && !marcando && !puxando && <AdesivosNaObra key={salaAd} caixa={caixa} cena={cenaDaSala} lista={adesivos?.[`parede:${salaAd}`] ?? []} onMudar={(l) => onAdesivos(`parede:${salaAd}`, l)} painel={colandoNaSala} setPainel={setColandoNaSala}
        lugar="left-[322px]" titulo="Colar adesivos em qualquer lugar da sala" dica="Clique num adesivo e depois onde quiser: parede, chão, banco (ou arraste até lá)." />}
      {aberta && <div className="pointer-events-auto"><ObraTelaCheia galeria={aberta.galeria} obra={aberta.obra} texto={aberta.texto.includes("\n") ? aberta.texto : undefined /* só o nome: sem painel */} cor={aberta.cor}
        numeros={lista.current.flatMap((sa) => sa.obras).find((o) => o.chave === aberta.chave)?.numeros ?? numerosDasEsferas?.[aberta.chave] ?? aberta.numeros /* sempre os atuais */} chave={aberta.chave}
        adesivos={adesivos?.[aberta.chave]} onAdesivos={onAdesivos && ((l) => onAdesivos(aberta.chave, l))}
        titulo={titulos?.[aberta.chave]} onTitulo={onTitulo && ((t) => onTitulo(aberta.chave, t))}
        onMudarNumero={onMudarNumero && ((n, muda) => onMudarNumero(aberta.chave, n, muda))} onTirarNumero={onTirarNumero && ((n) => onTirarNumero(aberta.chave, n))}
        onMoverNumero={onMoverNumero && ((n, p, i) => onMoverNumero(aberta.chave, n, p, i))} onTirarPonto={onTirarPonto && ((n, i) => onTirarPonto(aberta.chave, n, i))}
        onFechar={() => setAberta(null)} /></div>}
    </div>
  );
}

