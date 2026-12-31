import { avisar, perguntar } from "../perguntar";
import { BarraDeDividir, BotoesPaineis, Quadro, alternar, grade, lugar, type IdPainel } from "./TelaDividida";
import { arrastarBarra, lerDivisoes, partesIguais, variaveis, type Barra, type Divisoes } from "../divisoes";
import { Fragment, useCallback, useEffect, useMemo, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ArrowLeft, Bookmark, Check, ChevronDown, Eraser, Eye, EyeOff, Library, Link2, Search, MoveUpRight, ExternalLink, Highlighter, Minus, Plus, StickyNote, Trash2, X } from "lucide-react";
import type { Arquivo, Marcacao, NotaPdf } from "../db";
import { anotacoesDoItem, citacoesDe, registrarJurisNaApostila, excluirMarcacao, excluirNotaPdf, mudarCorDaMarcacao, extrasDoItem, lerArquivo, listarMarcacoes, listarNotasPdf, listarPdfsDaBiblioteca, pdfPorId, salvarMarcacao, salvarNotaPdf, type PdfDaBiblioteca } from "../db";
import { apostilaDaAula, aulasDaMateria, aulasDoCurso, aulasEmpresarial, itemFilaPorId, lerPreferencia, salvarPreferencia } from "../db";
import { useCasaDoVade, VadeVivo, type CasaDoVade } from "./VadeVivo";
import { GaleriaViva, useCasaDaGaleria, type Casa, type PropsDaGaleria } from "./GaleriaViva";
import { SALAS_ADMINISTRATIVO, salaAdministrativo, salaNaGaleria, NOME_DA_SALA, TITULO_DA_SALA } from "../salasNogueira";
import type { ItemFila } from "../db";
import { nomeConstitucional } from "../nomesDasSalas";
import { salaCivil, SALAS_CIVIL, TITULO_CIVIL } from "../salasCivil";
import { rotuloDaAula, salasAntes } from "../rotuloDaAula";
import { SALAS_TRIBUTARIO, salaTributario, TITULO_TRIBUTARIO } from "../salasTributario";
import { ARVORES_CONSTITUCIONAL, escrevendo, galeriaContinua, mouseNaApostila, salaEmpresarial, temGaleria, type EstiloSala, type ObraNoCorredor } from "./GaleriaPorDentro";
import { mandarSala, salasNoDrive } from "../syncDb";
import type { NumeroNaObra } from "./ObraEm3D";
import { CHAVE_ADESIVOS, CHAVE_ESFERAS, CHAVE_SETAS, CHAVE_MAPAS, CHAVE_FIOS, CHAVE_TITULOS, limparTextoNumero, tomDoNumero, caminhoDoFio, chaveObra, baseDaChave, corDaObra, fiosComLugar, seguinteNumero, comPontos, comTrechos, pontosDoNumero, semItem, trechosDoNumero, trocar, type FioObra, type FiosPorObra, cabecalho, cartoesDasObras, pavilhoesDaAula, type NumeroObra, type PavilhaoNaApostila } from "../obrasApostila";
import { acharNo, type MapaMental, type MapasPorSala } from "../mapaMental";
import type { Adesivo, AdesivosPorObra } from "../adesivos";
import { chaveDaEsfera, comEsfera, type EsferaSolta, type EsferasPorSala } from "../esferasSoltas";
import { comSetaLivre, type SetaLivre, type SetasPorSala } from "../setasLivres";
import { citacao, partesDaNota, textoSimples, type Citacao } from "../citacao";
import { ancorar, type PaginaTexto } from "../ancoras";
import { MATERIAL } from "../materiais";

let filaAdesivos: Promise<unknown> = Promise.resolve();
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ZOOM = [0.6, 0.8, 1, 1.25, 1.5, 2];

/** Cores do marca-texto (com transparência, para o texto continuar legível por baixo), cada uma com uma função. */
const CORES: Record<string, { nome: string; fundo: string; funcao: string }> = {
  amarelo: { nome: "Amarelo", fundo: "rgba(255, 221, 0, 0.42)", funcao: "Conceito / ideia central" },
  verde: { nome: "Verde", fundo: "rgba(80, 220, 100, 0.38)", funcao: "Lei / artigo" },
  rosa: { nome: "Rosa", fundo: "rgba(255, 105, 180, 0.36)", funcao: "Jurisprudência / súmula" },
  azul: { nome: "Azul", fundo: "rgba(80, 170, 255, 0.36)", funcao: "Exceção, prazo ou pegadinha" },
};
type Ferramenta = { tipo: "nenhuma" } | { tipo: "marcar"; cor: string } | { tipo: "apagar" } | { tipo: "nota" } | { tipo: "seta"; cor: string } | { tipo: "numero" };
/**
 * Setas ficam na tabela de marcações com cor "seta" (vermelha, a original) ou "seta:<cor>":
 * (x, y) é a ponta de saída e (w, h) o deslocamento até a ponta da flecha.
 */
const SETA = "seta";
const CORES_SETA: Record<string, { nome: string; tinta: string }> = {
  vermelho: { nome: "Vermelha", tinta: "#c0392b" },
  azul: { nome: "Azul", tinta: "#1f6fd1" },
  verde: { nome: "Verde", tinta: "#1e8e4e" },
  laranja: { nome: "Laranja", tinta: "#e67e22" },
  preto: { nome: "Preta", tinta: "#222222" },
};
const ehSeta = (cor: string) => cor === SETA || cor.startsWith(`${SETA}:`);
const tintaDaSeta = (cor: string) => CORES_SETA[cor.slice(SETA.length + 1)]?.tinta ?? CORES_SETA.vermelho.tinta;
const corDeSeta = (c: string) => (c === "vermelho" ? SETA : `${SETA}:${c}`);

/** Preferências do leitor guardadas neste computador. */
function lerLocal<T>(chave: string, padrao: T): T {
  try { const v = localStorage.getItem(chave); return v ? (JSON.parse(v) as T) : padrao; } catch { return padrao; }
}
function gravarLocal(chave: string, valor: unknown) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ }
}

/** Banco ocupado (sincronizando, copiando) não pode apagar a galeria: tenta de novo por alguns segundos. */
async function insistir<T>(ler: () => Promise<T>, vezes = 8): Promise<T> {
  for (let k = 1; ; k++) try { return await ler(); } catch (e) { if (k >= vezes) throw e; await new Promise((f) => setTimeout(f, 200 * k)); }
}

/**
 * Leitor embutido: renderiza cada página só quando ela entra na tela.
 * Abre num portal no <body> para cobrir a janela inteira, mesmo quando chamado
 * de dentro de um elemento animado (que prenderia o position: fixed).
 */
export default function Leitor({ arquivo, titulo, carregar, onAbrirFora, onFechar, aoFim, paineisIniciais = [] }: {
  arquivo: Arquivo;
  paineisIniciais?: IdPainel[];
  titulo: string;
  carregar: () => Promise<ArrayBuffer>;
  onAbrirFora?: () => void;
  /** botão embaixo da última página (ex.: "Terminei a leitura") */ aoFim?: { rotulo: string; fazer: () => void };
  onFechar: () => void;
}) {
  // Apostilas abertas a partir desta (biblioteca ou citação): a última da pilha é a que aparece; "Voltar" desempilha
  const [pilha, setPilha] = useState<{ arquivo: Arquivo; titulo: string; pagina: number }[]>([]);
  const topo = pilha[pilha.length - 1];
  const [paginaBase, setPaginaBase] = useState(1);
  const carregarOutra = useCallback(() => lerArquivo(topo!.arquivo), [topo?.arquivo.arquivo]);
  async function abrir(arquivoId: number, pagina = 1) {
    if (arquivoId === (topo?.arquivo ?? arquivo).id) {
      if (topo) setPilha((l) => [...l.slice(0, -1), { ...topo, pagina }]); else setPaginaBase(pagina);
      return;
    }
    if (arquivoId === arquivo.id) { setPilha([]); setPaginaBase(pagina); return; }
    const a = await pdfPorId(arquivoId);
    if (!a) { avisar("Essa apostila não está mais na biblioteca."); return; }
    setPilha((l) => [...l, { arquivo: a, titulo: tituloDoPdf(a), pagina }]);
  }
  /** Andou para a sala de outra aula na galeria: a apostila troca no lugar (sem empilhar; "Voltar" volta à primeira). */
  async function trocar(arquivoId: number) {
    if (arquivoId === (topo?.arquivo ?? arquivo).id) return;
    if (arquivoId === arquivo.id) { setPilha([]); setPaginaBase(1); return; }
    const a = await pdfPorId(arquivoId);
    if (a) setPilha((l) => [...l.slice(0, -1), { arquivo: a, titulo: tituloDoPdf(a), pagina: 1 }]);
  }
  const anterior = pilha.length > 1 ? pilha[pilha.length - 2].titulo : pilha.length ? titulo : null;
  const casa = useCasaDaGaleria(), vade = useCasaDoVade();
  // os quadros abertos ao lado são da tela, não da apostila: andar para outra sala não os fecha
  const [paineis, setPaineis] = useState<IdPainel[]>(paineisIniciais);
  return <>
    {topo
    ? <LeitorPdf key={`${topo.arquivo.id}-${pilha.length}`} casa={casa} vade={vade} arquivo={topo.arquivo} titulo={topo.titulo} carregar={carregarOutra} paginaInicial={topo.pagina}
        paineis={paineis} setPaineis={setPaineis} onAbrirFora={onAbrirFora} onFechar={onFechar} onAbrir={abrir} onTrocar={trocar} voltarPara={anterior} onVoltar={() => setPilha((l) => l.slice(0, -1))} />
    : <LeitorPdf key={arquivo.id} casa={casa} vade={vade} arquivo={arquivo} titulo={titulo} carregar={carregar} paginaInicial={paginaBase} aoFim={aoFim}
        paineis={paineis} setPaineis={setPaineis} onAbrirFora={onAbrirFora} onFechar={onFechar} onAbrir={abrir} onTrocar={trocar} voltarPara={null} onVoltar={() => {}} />}
    <GaleriaViva casa={casa} />
    {paineis.includes("vademecum") && <VadeVivo casa={vade} />}
  </>;
}

const tituloDoPdf = (a: PdfDaBiblioteca) => [a.materia, a.curso, a.aula != null ? `Aula ${a.aula}` : null, a.titulo].filter(Boolean).join(" · ");

/** Obras do palácio de uma aula (um cartão por obra, ao lado do trecho do seu tema). */
async function obrasDaAula(item: { materia: string; curso?: string | null; aula?: number | null }) {
  const mapa = await fetch("/galerias/obras-apostila.json").then((r) => r.json() as Promise<PavilhaoNaApostila[]>).catch(() => []);
  const pavs = pavilhoesDaAula(mapa, { materia: item.materia, curso: item.curso ?? null, aula: item.aula ?? null });
  const out: { texto: string; trecho: string; galeria: string; obra: string }[] = [];
  for (const g of [...new Set(pavs.map((p) => p.galeria))]) {
    const [base, ed] = await Promise.all([fetch(`/${g}.obras.json`).then((r) => r.json() as Promise<NumeroObra[]>).catch(() => []), lerPreferencia(`galeria.conceitos.v2.${g}`).catch(() => null)]);
    const meus = JSON.parse(ed ?? "{}") as Record<string, NumeroObra[]>;
    // só a obra (nº 0): os conceitos numerados antigos não aparecem mais; os números agora são postos na leitura
    const numeros = [...base.filter((o) => !meus[o.id.split("-")[0]]), ...Object.values(meus).flat()].filter((o) => o.numero === 0);
    for (const p of pavs.filter((x) => x.galeria === g)) out.push(...cartoesDasObras(numeros, p));
  }
  return out;
}

function LeitorPdf({ aoFim, casa, vade, arquivo, titulo, carregar, paginaInicial, paineis, setPaineis, onAbrirFora, onFechar, onAbrir, onTrocar, voltarPara, onVoltar }: {
  aoFim?: { rotulo: string; fazer: () => void };
  casa: Casa;
  vade: CasaDoVade;
  onTrocar: (arquivoId: number) => void;
  arquivo: Arquivo;
  titulo: string;
  carregar: () => Promise<ArrayBuffer>;
  paginaInicial: number;
  paineis: IdPainel[];
  setPaineis: React.Dispatch<React.SetStateAction<IdPainel[]>>;
  onAbrirFora?: () => void;
  onFechar: () => void;
  onAbrir: (arquivoId: number, pagina?: number) => void;
  voltarPara: string | null;
  onVoltar: () => void;
}) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [nivel, setNivel] = useState(2);

  // Função de cada cor do marca-texto (a legenda para renomear saiu, a pedido do usuário; nomes já salvos continuam)
  const [funcoes] = useState<Record<string, string>>(() => lerLocal("leitor.funcoes", {}));
  const funcao = (cor: string) => funcoes[cor]?.trim() || CORES[cor]?.funcao || "";
  const [corSeta, setCorSeta] = useState<string>(() => lerLocal("leitor.corSeta", "vermelho"));
  // Anotações: sempre abertas sobre a página, ou só o ícone (preferência lembrada)
  const [verMarcas, setVerMarcas] = useState<boolean>(() => lerLocal("leitor.verMarcas", false)), [mais, setMais] = useState(false);
  const [notasVisiveis, setNotasVisiveis] = useState<boolean>(() => lerLocal("leitor.notasVisiveis", true));
  // Biblioteca dentro da apostila: abrir outra (ou escolher a página a citar numa anotação)
  const [escolhendo, setEscolhendo] = useState<null | { modo: "abrir" } | { modo: "citar"; inserir: (t: string) => void }>(null);
  const [citadaEm, setCitadaEm] = useState<(NotaPdf & { arquivo_id: number })[]>([]);
  const [nomes, setNomes] = useState<Record<number, string>>({});
  useEffect(() => {
    citacoesDe(arquivo.id).then(async (l) => {
      setCitadaEm(l);
      const n: Record<number, string> = {};
      for (const id of new Set(l.map((c) => c.arquivo_id))) { const a = await pdfPorId(id); if (a) n[id] = tituloDoPdf(a); }
      setNomes(n);
    }).catch(() => setCitadaEm([]));
  }, [arquivo.id]);
  const [pagina, setPagina] = useState(paginaInicial);
  const rolagem = useRef<HTMLDivElement>(null);
  const [marcas, setMarcas] = useState<Marcacao[]>([]);
  const [ferramenta, setFerramenta] = useState<Ferramenta>({ tipo: "nenhuma" });
  // Tela dividida: Vade Mecum, G7, Dizer o Direito e Qconcursos ao lado da apostila (até 4 quadros)
  const alternarPainel = (p: IdPainel) => setPaineis((l) => alternar(l, p));

  // Marcações salvas deste arquivo (reaparecem toda vez que ele for aberto)
  useEffect(() => {
    listarMarcacoes(arquivo.arquivo).then(setMarcas).catch(() => setMarcas([]));
  }, [arquivo.arquivo]);

  // seta escolhida com um clique: as cores da barra pintam ela
  const [setaEscolhida, setSetaEscolhida] = useState<number | null>(null);
  const escolherSeta = (id: number | null) => { setSetaEscolhida(id); const m = marcas.find((x) => x.id === id); if (m) { const c = m.cor.slice(SETA.length + 1) || "vermelho"; setCorSeta(c); setFerramenta({ tipo: "seta", cor: c }); } };
  const pintarSeta = (c: string) => { if (setaEscolhida === null) return; const cor = corDeSeta(c); setMarcas((l) => l.map((x) => (x.id === setaEscolhida ? { ...x, cor } : x))); mudarCorDaMarcacao(setaEscolhida, cor).catch(() => {}); };
  async function marcar(m: Omit<Marcacao, "id" | "arquivo">) {
    const nova = { ...m, arquivo: arquivo.arquivo };
    const id = await salvarMarcacao(nova);
    setMarcas((l) => [...l, { ...nova, id }]);
  }
  async function apagar(id: number) {
    await excluirMarcacao(id);
    setMarcas((l) => l.filter((x) => x.id !== id));
  }
  const [notas, setNotas] = useState<NotaPdf[]>([]);
  const [materia, setMateria] = useState<string | null>(null);
  const [aulaAtual, setAulaAtual] = useState<number | null>(null); // número da aula (a sala de Empresarial depende dele)
  const [curso, setCurso] = useState<string | null>(null); // a galeria ao lado só aparece nas disciplinas que têm a sua
  const [salasCurso, setSalasCurso] = useState<{ id?: number; ids?: number[]; chave?: string; numero?: number; titulo: string; tema?: string; aula?: string; arvore?: string; estilo?: EstiloSala; obras: ObraNoCorredor[] }[] | null>(null); // null: ainda não leu
  const [obras3d, setObras3d] = useState<Record<string, { galeria: string; obra: string }>>({});
  // Números das obras ligados por fio a trechos da apostila
  const [fios, setFios] = useState<FiosPorObra>({}), [fiosLidos, setFiosLidos] = useState(false), [notasLidas, setNotasLidas] = useState(false);
  useEffect(() => {
    insistir(() => lerPreferencia(CHAVE_FIOS)).then(async (v) => { // sem isto a galeria não aparece: se o banco estiver ocupado (sincronizando), tenta de novo
      let f = JSON.parse(v ?? "{}") as FiosPorObra;
      // uma vez só (pedido do usuário, 21/12): as obras de Constitucional ficam sem os números antigos (os do jeito antigo
      // não têm quadro de texto); os números novos, feitos na leitura com o quadro, ficam
      if (!(await lerPreferencia("obra.fios.limpos.v1").catch(() => null))) {
        f = Object.fromEntries(Object.entries(f).map(([ch, l]) => [ch, ch.startsWith("galerias/constitucional-1#") ? l.filter((x) => "texto" in x) : l]));
        await salvarPreferencia(CHAVE_FIOS, JSON.stringify(f)).catch(() => {});
        await salvarPreferencia("obra.fios.limpos.v1", "1").catch(() => {});
      }
      // uma vez só (pedido do usuário, 27/12): saiu "A Condição Humana", de Magritte, com os números dela; cópia em "obra.fios.magritte"
      const saiu = "galerias/tributario-2#100", { [saiu]: dela, ...resto } = f;
      if (dela?.length) { const copiou = await salvarPreferencia("obra.fios.magritte", JSON.stringify(dela)).then(() => true, () => false); if (copiou) { f = resto; await salvarPreferencia(CHAVE_FIOS, JSON.stringify(f)).catch(() => {}); } }
      setFios(f); setFiosLidos(true);
    }).catch(() => {});
  }, []);
  // títulos escritos pelo usuário nas obras (null até ler do banco: não grava por cima do que ainda não leu)
  const [titulos, setTitulos] = useState<Record<string, string> | null>(null);
  useEffect(() => { let vivo = true; insistir(() => lerPreferencia(CHAVE_TITULOS)).then((v) => { if (vivo) setTitulos(v ? JSON.parse(v) : {}); }).catch(() => {}); return () => { vivo = false; }; }, []);
  const mudarTitulo = (chave: string, t: string) => { // relê antes de gravar: a tela pode já ter sido trocada
    setTitulos((m) => ({ ...m, [chave]: t }));
    lerPreferencia(CHAVE_TITULOS).then((v) => { const m = { ...(v ? JSON.parse(v) : {}), [chave]: t.trim() }; if (!t.trim()) delete m[chave]; return salvarPreferencia(CHAVE_TITULOS, JSON.stringify(m)); })
      .catch((e) => avisar(`O título não foi salvo: ${e}`));
  };
  // adesivos colados nas obras: grava um de cada vez, na ordem (cliques rápidos não se atropelam)
  const [adesivos, setAdesivos] = useState<AdesivosPorObra | null>(null);
  useEffect(() => { let vivo = true; filaAdesivos.then(() => lerPreferencia(CHAVE_ADESIVOS)).then((v) => { if (vivo) setAdesivos(v ? JSON.parse(v) : {}); }).catch(() => {}); return () => { vivo = false; }; }, []);
  const mudarAdesivos = (chave: string, l: Adesivo[]) => {
    setAdesivos((m) => ({ ...m, [chave]: l }));
    filaAdesivos = filaAdesivos.then(async () => { const v = await lerPreferencia(CHAVE_ADESIVOS), m = { ...(v ? JSON.parse(v) : {}), [chave]: l }; if (!l.length) delete m[chave]; await salvarPreferencia(CHAVE_ADESIVOS, JSON.stringify(m)); })
      .catch((e) => { avisar(`O adesivo não foi salvo: ${e}`); });
  };
  // mapas mentais nas paredes de cada sala (mesma fila: um de cada vez)
  const [mapas, setMapas] = useState<MapasPorSala | null>(null);
  useEffect(() => { let vivo = true; filaAdesivos.then(() => lerPreferencia(CHAVE_MAPAS)).then((v) => { if (vivo) setMapas(v ? JSON.parse(v) : {}); }).catch(() => {}); return () => { vivo = false; }; }, []);
  const mudarMapa = (sala: string, id: string, mapa: MapaMental | null) => { // null: apaga
    const troca = (m: MapasPorSala) => { const r = Object.fromEntries(Object.entries(m).map(([s, l]) => [s, s === sala && mapa ? l.map((q) => (q.id === id ? mapa : q)) : l.filter((q) => q.id !== id)])); // só existe num lugar
      if (mapa && !r[sala]?.some((q) => q.id === id)) r[sala] = [...(r[sala] ?? []), mapa]; for (const s of Object.keys(r)) if (!r[s].length) delete r[s]; return r; };
    setMapas((m) => troca(m ?? {}));
    filaAdesivos = filaAdesivos.then(async () => { const v = await lerPreferencia(CHAVE_MAPAS); await salvarPreferencia(CHAVE_MAPAS, JSON.stringify(troca(v ? JSON.parse(v) : {}))); }).catch((e) => { avisar(`O mapa mental não foi salvo: ${e}`); });
  };
  const fiosVistos = useMemo(() => { if (!mapas) return fios; const m = new Map(Object.values(mapas).flat().map((x) => [x.id, x])); return fiosComLugar(fios, (id, no) => { const x = m.get(id); return !!x && !!acharNo(x.raiz, no); }); }, [fios, mapas]);
  // esferas das categorias (mesma fila); tirar uma esfera tira também os números presos nela
  const [esferas, setEsferas] = useState<EsferasPorSala | null>(null);
  useEffect(() => { let vivo = true; filaAdesivos.then(() => lerPreferencia(CHAVE_ESFERAS)).then((v) => { if (vivo) setEsferas(v ? JSON.parse(v) : {}); }).catch(() => {}); return () => { vivo = false; }; }, []);
  const mudarEsfera = (sala: string, id: string, e: EsferaSolta | null) => {
    setEsferas((m) => comEsfera(m ?? {}, sala, id, e)); const ch = chaveDaEsfera(id); if (!e) mudarFios((f) => Object.fromEntries(Object.entries(f).filter(([c]) => baseDaChave(c) !== ch)));
    filaAdesivos = filaAdesivos.then(async () => { const v = await lerPreferencia(CHAVE_ESFERAS); await salvarPreferencia(CHAVE_ESFERAS, JSON.stringify(comEsfera(v ? JSON.parse(v) : {}, sala, id, e))); }).catch((x) => { avisar(`A esfera não foi salva: ${x}`); });
  };
  // setas que saem de uma obra ou de uma esfera (mesma fila)
  const [setasLivres, setSetasLivres] = useState<SetasPorSala | null>(null);
  useEffect(() => { let vivo = true; filaAdesivos.then(() => lerPreferencia(CHAVE_SETAS)).then((v) => { if (vivo) setSetasLivres(v ? JSON.parse(v) : {}); }).catch(() => {}); return () => { vivo = false; }; }, []);
  const mudarSeta = (sala: string, id: string, s: SetaLivre | null) => {
    setSetasLivres((m) => comSetaLivre(m ?? {}, sala, id, s));
    filaAdesivos = filaAdesivos.then(async () => { const v = await lerPreferencia(CHAVE_SETAS); await salvarPreferencia(CHAVE_SETAS, JSON.stringify(comSetaLivre(v ? JSON.parse(v) : {}, sala, id, s))); }).catch((x) => { avisar(`A seta não foi salva: ${x}`); });
  };
  // números mudados de lugar (na apostila: página/x/y; na obra: o ponto p) — salvam sozinhos
  const noNumero = (chave: string, n: number, muda: (v: FioObra) => FioObra) => mudarFios((f) => ({ ...f, [chave]: (f[chave] ?? []).map((v) => (v.n === n ? muda(v) : v)) }));
  const moverFio = (chave: string, n: number, i: number, x: number, y: number) => noNumero(chave, n, (v) => { const l = trechosDoNumero(v); return l[i] ? comTrechos(v, trocar(l, i, { ...l[i], x, y })) : v; });
  const moverNumero = (chave: string, n: number, p: [number, number, number], i: number) => noNumero(chave, n, (v) => comPontos(v, trocar(pontosDoNumero(v), i, p)));
  const tirarPonto = (chave: string, n: number, i: number) => noNumero(chave, n, (v) => comPontos(v, semItem(pontosDoNumero(v), i)));
  const tirarTrecho = (chave: string, n: number, i: number) => noNumero(chave, n, (v) => comTrechos(v, semItem(trechosDoNumero(v), i)));
  const tirarFio = (chave: string, n: number) => mudarFios((f) => ({ ...f, [chave]: (f[chave] ?? []).filter((x) => x.n !== n) }));
  // Número durante a leitura: clique no trecho da apostila e depois no ponto da obra, na galeria ao lado (fica preso na hora)
  const [afixando, setAfixando] = useState<{ pagina: number; x: number; y: number; /** número já existente, escolhido na apostila: o clique na obra dá mais um ponto a ele */ de?: { chave: string; n: number }; aviso?: string } | null>(null);
  const [focarNumero, setFocarNumero] = useState<string | null>(null);
  const mudarFios = (muda: (f: FiosPorObra) => FiosPorObra) => setFios((f) => { const novo = muda(f); salvarPreferencia(CHAVE_FIOS, JSON.stringify(novo)).catch(() => {}); return novo; });
  const afixar = (chave: string, p: [number, number, number]) => {
    if (!afixando) return;
    const { de } = afixando;
    if (de) { // mais um ponto para o mesmo número; continua escolhido, para marcar outros em seguida
      if (de.chave !== chave) { setAfixando({ ...afixando, aviso: `O número ${de.n} é de outro lugar. Clique na obra, na categoria ou no balão dele.` }); return; }
      noNumero(chave, de.n, (v) => comPontos(v, [...pontosDoNumero(v), p])); setAfixando({ ...afixando, aviso: `Pronto. Clique em mais um ponto para o número ${de.n}, ou escolha outro trecho da apostila.` }); return;
    }
    const n = seguinteNumero(fios, chave);
    mudarFios((f) => ({ ...f, [chave]: [...(f[chave] ?? []), { n, p, arquivo: arquivo.arquivo, pagina: afixando.pagina, x: afixando.x, y: afixando.y, texto: "" }] }));
    setAfixando(null); setFocarNumero(`${chave}|${n}`);
  };
  const afixarNoNumero = (chave: string, n: number) => { // o trecho clicado na apostila passa a ser mais um conceito deste número
    if (!afixando) return; if (afixando.de) { setAfixando({ ...afixando, aviso: "Clique num ponto livre." }); return; }
    const t = { arquivo: arquivo.arquivo, pagina: afixando.pagina, x: afixando.x, y: afixando.y };
    noNumero(chave, n, (v) => comTrechos(v, [...trechosDoNumero(v), t])); setAfixando(null);
  };
  const mudarNumero = (chave: string, n: number, muda: { texto?: string; tam?: number; contorno?: [number, number, number][]; contornos?: [number, number, number][][] }) =>
    mudarFios((f) => ({ ...f, [chave]: (f[chave] ?? []).map((x) => (x.n === n ? { ...x, ...muda, ...(muda.texto !== undefined ? { texto: limparTextoNumero(muda.texto) } : {}) } : x)) }));
  const modoNumero = useRef(false); modoNumero.current = ferramenta.tipo === "numero";
  const conteudo = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null); // apostila + galeria (os fios ligam as duas)
  // Obras desta apostila no corredor ao lado (a nota "🖼" guarda onde cada obra fica)
  const corredor = notas.flatMap((n) => {
    const o = obras3d[cabecalho(n.texto)]; if (!o) return [];
    const chave = chaveObra(o.galeria, o.obra);
    return [{ chave, galeria: o.galeria, obra: o.obra, pagina: n.pagina, y: n.y, texto: n.texto, cor: corDaObra(chave), numeros: fios[chave] ?? [] }];
  });
  useEffect(() => {
    listarNotasPdf(arquivo.arquivo).then(setNotas).catch(() => setNotas([])).finally(() => setNotasLidas(true));
  }, [arquivo.arquivo]);
  async function gravarNota(n: { id?: number; pagina: number; x: number; y: number; texto: string }) {
    const id = await salvarNotaPdf({ ...n, arquivo: arquivo.arquivo });
    const agora = new Date().toISOString().slice(0, 19).replace("T", " ");
    setNotas((l) => (n.id ? l.map((x) => (x.id === n.id ? { ...x, pagina: n.pagina, x: n.x, y: n.y, texto: n.texto, alterado_em: agora } : x)) : [...l, { ...n, id, arquivo: arquivo.arquivo, alterado_em: agora }]));
  }
  async function apagarNota(id: number) {
    await excluirNotaPdf(id);
    setNotas((l) => l.filter((x) => x.id !== id));
  }

  // Curiosidades, mnemônicos e termos da aula, presos ao trecho da página que fala deles
  useEffect(() => {
    if (!doc) return;
    let vivo = true;
    (async () => {
      // a aula vem primeiro e não depende de mais nada: é ela que diz se há galeria ao lado
      const item = await insistir(() => itemFilaPorId(arquivo.item_id)).catch(() => null);
      if (vivo) { setMateria(item?.materia ?? ""); setCurso(item?.curso ?? null); setAulaAtual(item?.aula ?? null); }
      const extras = await extrasDoItem(arquivo.item_id).catch((e) => { console.error("extras da aula", e); return []; });
      const doutrina = (await anotacoesDoItem(arquivo.item_id).catch(() => [])).filter((a) => a.texto.startsWith("📖") && a.texto.includes("🔎"));
      // Obras do palácio desta aula: cada uma vira cartão na margem, ao lado do trecho do seu tema
      const obras = item ? await obrasDaAula(item).catch(() => []) : [];
      // galeria: cada aula do curso é uma sala, na ordem (a desta apostila usa as posições das notas)
      // Empresarial: Intensivo I (1 a 8) e depois Intensivo II, numa galeria só
      const empresarial = !!item && /empresarial/i.test(item.materia);
      // Administrativo: 8 salas de nogueira, uma por TEMA (cada sala reúne as aulas do tema; salasNogueira.ts)
      // Tributário: Sala 1 · A Fortaleza das Limitações, para as aulas de poder de tributar e limitações (salasTributario.ts)
      const porTema = (estilos: EstiloSala[], sala: (a: ItemFila) => EstiloSala | undefined, titulo: (e: EstiloSala) => string, prefixo: string, tema?: (e: EstiloSala) => string) => insistir(() => aulasDaMateria(item!.id)).then(async (todas) => {
        const lidas = await Promise.all(todas.map(async (a) => ({ id: a.id, titulo: a.titulo, curso: a.curso, aula: a.aula, sala: sala(a), obras: await obrasDaAula(a).catch(() => []) })));
        if (!todas.some((a) => a.id === item!.id)) lidas.push({ id: item!.id, titulo: item!.titulo, curso: item!.curso, aula: item!.aula, sala: sala(item!), obras });
        if (vivo) setSalasCurso(estilos.map((estilo) => { const l = lidas.filter((a) => a.sala === estilo);
          return { id: l[0]?.id, ids: l.map((a) => a.id), chave: `sala:${prefixo}-${estilo}`, titulo: titulo(estilo), tema: tema?.(estilo) ?? l[0]?.titulo, aula: rotuloDaAula(l), estilo,
            obras: l.flatMap((a) => a.obras).map((o, i) => { const chave = chaveObra(o.galeria, o.obra); return { chave, galeria: o.galeria, obra: o.obra, pagina: 0, y: i, texto: o.texto, cor: corDaObra(chave), numeros: [] as NumeroNaObra[] }; }) }; }).filter((x) => prefixo !== "adm" || x.ids.length)); // Administrativo: sala sem aula deste curso sai do caminho
      }).catch(() => { if (vivo) setSalasCurso([]); });
      if (item && /direito administrativo/i.test(item.materia)) porTema(SALAS_ADMINISTRATIVO, (a) => salaNaGaleria(a, item), (e) => NOME_DA_SALA[e as keyof typeof NOME_DA_SALA], "adm", (e) => TITULO_DA_SALA[e as keyof typeof TITULO_DA_SALA]);
      else if (item && /direito tribut/i.test(item.materia)) porTema(SALAS_TRIBUTARIO.filter(() => !!salaTributario(item.curso, item.aula)), (a) => salaTributario(a.curso, a.aula), (e) => TITULO_TRIBUTARIO[e as keyof typeof TITULO_TRIBUTARIO], "trib");
      else if (item && /direito civil/i.test(item.materia) && salaCivil(item.curso, item.aula)) porTema(SALAS_CIVIL, (a) => salaCivil(a.curso, a.aula), (e) => TITULO_CIVIL[e as keyof typeof TITULO_CIVIL], "civil");
      else if (item) (empresarial ? aulasEmpresarial(item.id) : aulasDoCurso(item.id)).then(async (todas) => {
        // uma sala por NÚMERO de aula de cada curso (se a aula estiver repetida no banco, vale a desta apostila ou a primeira)
        const chaveAula = (a: (typeof todas)[number]) => `${(a.curso ?? "").trim().toLowerCase()}#${a.aula ?? -1}`;
        const porNumero = new Map<string, (typeof todas)[number]>();
        for (const a of todas) { const n = chaveAula(a); if (!porNumero.has(n) || a.id === item.id) porNumero.set(n, a); }
        const aulas = [...porNumero.values()].sort((a, b) => (a.curso ?? "").trim().toLowerCase().localeCompare((b.curso ?? "").trim().toLowerCase()) || (a.aula ?? 0) - (b.aula ?? 0));
        // a contagem segue de um Intensivo para o outro: a 1ª sala do II vem depois da última do I (pedido do usuário)
        const antes = empresarial ? 0 : salasAntes(await aulasDaMateria(item.id).catch(() => []), item.curso);
        const salas = await Promise.all(aulas.map(async (a, k) => ({ id: a.id, numero: antes + k + 1, titulo: (/constitucional/i.test(a.materia) && nomeConstitucional(a.curso, a.aula)) || a.titulo, tema: a.titulo, aula: rotuloDaAula([a]),
          arvore: /constitucional/i.test(a.materia) ? ARVORES_CONSTITUCIONAL[k] : undefined, // uma árvore diferente no meio de cada sala
          estilo: /empresarial/i.test(a.materia) ? salaEmpresarial(a.curso, a.aula) : undefined, // Empresarial: a sala de cada aula, na ordem do curso
          obras: (await obrasDaAula(a).catch(() => [])).map((o, i) => {
            const chave = chaveObra(o.galeria, o.obra);
            return { chave, galeria: o.galeria, obra: o.obra, pagina: 0, y: i, texto: o.texto, cor: corDaObra(chave), numeros: [] as NumeroNaObra[] };
          }) })));
        // Empresarial: só as aulas que já têm sala (as outras ganham sala quando o usuário mandar o modelo)
        if (vivo) setSalasCurso(/empresarial/i.test(item.materia) ? salas.filter((x) => x.estilo) : salas);
      }).catch(() => { if (vivo) setSalasCurso([]); });
      if (vivo) setObras3d(Object.fromEntries(obras.map((o) => [cabecalho(o.texto), { galeria: o.galeria, obra: o.obra }])));
      if (!extras.length && !doutrina.length && !obras.length) return;
      const paginas: PaginaTexto[] = [];
      for (let n = 1; n <= doc.numPages && vivo; n++) {
        const p = await doc.getPage(n);
        const altura = p.getViewport({ scale: 1 }).height;
        const conteudo = await p.getTextContent();
        const porY = new Map<number, string[]>();
        for (const it of conteudo.items) {
          if (!("str" in it) || !it.str.trim()) continue;
          const y = Math.round(it.transform[5] / 3) * 3;
          porY.set(y, [...(porY.get(y) ?? []), it.str]);
        }
        const linhas = [...porY.entries()].sort((a, b) => b[0] - a[0]).map(([y, t]) => ({ y: Math.min(0.97, Math.max(0, 1 - y / altura - 0.012)), texto: t.join(" ") }));
        paginas.push({ pagina: n, linhas });
      }
      if (!vivo) return;
      // Doutrina das fotos dos livros: vira nota na página da apostila onde está o trecho "🔎 …" (uma vez só)
      if (doutrina.length) {
        const sem = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
        const ja = await listarNotasPdf(arquivo.arquivo).catch(() => [] as NotaPdf[]);
        for (const a of doutrina) {
          const [corpo, busca] = a.texto.split("🔎");
          const texto = corpo.trim();
          const existente = ja.find((n) => n.texto.slice(0, 60) === texto.slice(0, 60));
          const alvo = sem(busca.trim());
          // Último lugar onde o trecho aparece (o 1º costuma ser o sumário): a nota fica ao lado desse texto
          let lugar: { pagina: number; y: number } | null = null;
          for (const p of paginas) for (const l of p.linhas) if (sem(l.texto).includes(alvo)) lugar = { pagina: p.pagina, y: l.y };
          if (!lugar || !vivo) continue;
          if (existente && existente.pagina === lugar.pagina && Math.abs(existente.y - lugar.y) < 0.01) continue;
          await gravarNota({ id: existente?.id, pagina: lugar.pagina, x: 0.01, y: lugar.y, texto });
        }
      }
      if (obras.length) {
        const sem = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
        const ja = await listarNotasPdf(arquivo.arquivo).catch(() => [] as NotaPdf[]);
        let semLugar = 0;
        for (const o of obras) {
          const existente = ja.find((n) => n.texto.split("\n")[0] === o.texto.split("\n")[0]);
          const alvo = sem(o.trecho);
          let lugar: { pagina: number; y: number } | null = null;
          for (const p of paginas) for (const l of p.linhas) if (sem(l.texto).includes(alvo)) lugar = { pagina: p.pagina, y: l.y };
          // trecho não achado: a obra fica no alto da 1ª página
          if (!lugar) lugar = { pagina: 1, y: Math.min(0.9, 0.04 + 0.06 * semLugar++) };
          if (!vivo) return;
          if (existente && existente.texto === o.texto && existente.pagina === lugar.pagina && Math.abs(existente.y - lugar.y) < 0.01) continue;
          await gravarNota({ id: existente?.id, pagina: lugar.pagina, x: 0.01, y: lugar.y, texto: o.texto });
        }
      }
      if (!extras.length) return;
      const achadas = ancorar(paginas, extras);
      // Guarda onde cada decisão aparece, para o grafo de jurisprudência levar até esta página
      registrarJurisNaApostila(arquivo.id, achadas.flatMap((a) => (a.extra.decisao ? [{ jurisId: a.extra.decisao.id, pagina: a.pagina }] : []))).catch(() => {});
    })().catch(() => {});
    return () => { vivo = false; };
  }, [doc, arquivo.item_id]);

  // Aberta por uma citação: vai direto à página citada
  useEffect(() => {
    if (!doc) return;
    const t = window.setTimeout(() => rolagem.current?.querySelector(`[data-pagina="${paginaInicial}"]`)?.scrollIntoView({ block: "start" }), 150);
    return () => window.clearTimeout(t);
  }, [doc, paginaInicial]);

  const paginaAtual = useRef(1);
  paginaAtual.current = pagina;
  const paginasMarcadas = [...new Set([...marcas.map((m) => m.pagina), ...notas.map((n) => n.pagina)])].sort((a, b) => a - b);
  function irPara(n: number) {
    rolagem.current?.querySelector(`[data-pagina="${n}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    let vivo = true;
    let carregado: PDFDocumentProxy | null = null;
    carregar()
      .then((bytes) => pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise)
      .then((d) => {
        carregado = d;
        if (vivo) setDoc(d);
      })
      .catch((e) => vivo && setErro(String(e)));
    return () => {
      vivo = false;
      carregado?.destroy();
    };
  }, [arquivo.arquivo, carregar]);

  useEffect(() => {
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = antes; };
  }, []);
  useEffect(() => {
    function tecla(ev: KeyboardEvent) {
      if (ev.key === "Escape") { if (modoNumero.current) { setAfixando(null); setFerramenta({ tipo: "nenhuma" }); return; } onFechar(); }
      if (ev.key === "F2") { ev.preventDefault(); alternarPainel("vademecum"); }
      // Setas ← → trocam de página (fora de campos de texto)
      const alvo = ev.target as HTMLElement;
      if (!/INPUT|TEXTAREA/.test(alvo.tagName) && !alvo.isContentEditable && !alvo.closest?.("[data-quadro]") && !alvo.closest?.("[data-galeria]") && (ev.key === "ArrowRight" || ev.key === "ArrowLeft")) {
        ev.preventDefault();
        irPara(paginaAtual.current + (ev.key === "ArrowRight" ? 1 : -1));
      }
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === "=" || ev.key === "+")) { ev.preventDefault(); setNivel((n) => Math.min(ZOOM.length - 1, n + 1)); }
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "-") { ev.preventDefault(); setNivel((n) => Math.max(0, n - 1)); }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onFechar]);

  useEffect(() => {
    const el = rolagem.current; if (!el) return;
    let ultimo = 0;
    const roda = (ev: WheelEvent) => {
      if (!ev.ctrlKey && !ev.metaKey) return;
      ev.preventDefault();
      if (Date.now() - ultimo < 120) return; ultimo = Date.now();
      setNivel((n) => Math.min(ZOOM.length - 1, Math.max(0, n + (ev.deltaY < 0 ? 1 : -1))));
    };
    el.addEventListener("wheel", roda, { passive: false });
    return () => el.removeEventListener("wheel", roda);
  }, []);

  const escala = ZOOM[nivel];

  // a galeria (a mesma, viva) ocupa a vaga ao lado da apostila; enquanto a apostila nova abre, ela continua com as salas que já tinha
  const temVaga = (materia === null ? !!casa.props : temGaleria(materia, curso, aulaAtual)) && (!!doc || !!casa.props), vaga = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (vaga.current && casa.no.parentElement !== vaga.current) { vaga.current.appendChild(casa.no); galeriaContinua(); } }, [temVaga, casa]);
  useLayoutEffect(() => {
    if (!temVaga) { casa.por(null); return; }
    const a = casa.props, comNumeros = (l: ObraNoCorredor[]) => l.map((o) => ({ ...o, numeros: fios[o.chave] ?? [] })), igual = <T,>(novo: T | null, velho: T | undefined) => (novo === null || JSON.stringify(novo) === JSON.stringify(velho) ? velho : novo);
    if (!fiosLidos) return;
    let salas: PropsDaGaleria["salas"];
    if (doc && salasCurso && notasLidas) salas = salasCurso.length
      ? salasCurso.map((x) => { const atual = x.ids ? x.ids.includes(arquivo.item_id ?? -1) : x.id === arquivo.item_id; return { id: atual ? arquivo.item_id ?? x.id : x.id, chave: x.chave, numero: x.numero, titulo: x.titulo, tema: x.tema, aula: x.aula, obras: atual && !x.ids && corredor.length >= x.obras.length ? corredor : comNumeros(x.obras), atual, arvore: x.arvore, estilo: x.estilo }; })
      : [{ id: arquivo.item_id ?? undefined, titulo, aula: rotuloDaAula([{ curso, aula: aulaAtual }]), obras: corredor, atual: true, estilo: /empresarial/i.test(materia ?? "") ? salaEmpresarial(curso, aulaAtual) : /direito administrativo/i.test(materia ?? "") ? salaAdministrativo(curso, titulo) : /direito tribut/i.test(materia ?? "") ? salaTributario(curso, aulaAtual) : /direito civil/i.test(materia ?? "") ? salaCivil(curso, aulaAtual) : undefined }];
    else if (a) salas = a.salas.map((x) => ({ ...x, obras: comNumeros(x.obras) })); else return;
    casa.por({ salas, afixar: ferramenta.tipo === "numero" && !!afixando, onAfixar: afixar, onMudarNumero: mudarNumero, onTirarNumero: tirarFio, onMoverNumero: moverNumero, onTirarPonto: tirarPonto, onAfixarNoNumero: afixarNoNumero, focar: focarNumero,
      esferas: igual(esferas, a?.esferas), onEsfera: esferas ? mudarEsfera : undefined, setas: igual(setasLivres, a?.setas), onSeta: setasLivres ? mudarSeta : undefined, numerosDasEsferas: igual(Object.fromEntries(Object.entries(fiosVistos).filter(([ch, l]) => (ch.startsWith(chaveDaEsfera("")) || ch.startsWith("mapa#") || ch.startsWith("estela#") || ch.startsWith("afresco#") || ch.startsWith("poster#")) && l.length)), a?.numerosDasEsferas),
      mapas: igual(mapas, a?.mapas), onMapa: mapas ? mudarMapa : undefined, adesivos: igual(adesivos, a?.adesivos), onAdesivos: adesivos ? mudarAdesivos : undefined, titulos: igual(titulos, a?.titulos), onTitulo: titulos ? mudarTitulo : undefined,
      celular: { salas: salasNoDrive, mandar: (s) => mandarSala({ ...s, sala: { ...s.sala, materia: [materia, s.sala.materia].filter(Boolean).join(" · ") } }) },
      onEntrarSala: (sa) => { if (sa.id != null) apostilaDaAula(sa.id).then((id) => { if (id != null) onTrocar(id); }).catch(() => {}); } });
  });

  // Divisões da tela: durante o arraste só mudam as variáveis de CSS; ao soltar, guarda (e reabre igual)
  const telaToda = useRef<HTMLDivElement>(null), ladoDaApostila = useRef<HTMLDivElement>(null);
  const [divisoes, setDivisoes] = useState<Divisoes>(() => lerDivisoes(lerLocal("leitor.divisoes", null))), arrastando = useRef(divisoes);
  const tem = { galeria: temVaga, quadros: paineis.length > 0 }, partes = paineis.length + 1;
  const por = (d: Divisoes) => { arrastando.current = d; for (const [k, v] of Object.entries(variaveis(d, tem))) telaToda.current?.style.setProperty(k, v); };
  const guardarDivisoes = () => { setDivisoes(arrastando.current); gravarLocal("leitor.divisoes", arrastando.current); };
  const daBarra = (b: Barra) => ({
    onArrastar: (x: number, y: number) => { const r = (b === "galeria" ? ladoDaApostila : telaToda).current?.getBoundingClientRect(); if (r) por(arrastarBarra(arrastando.current, b, b === "linha" ? y - r.top : x - r.left, b === "linha" ? r.height : r.width, tem)); },
    onSoltar: guardarDivisoes, onIguais: () => { por(partesIguais(arrastando.current, b, tem)); guardarDivisoes(); },
  });

  return createPortal(
    <div data-leitor className="fixed inset-0 z-50 flex flex-col bg-sunken" role="dialog" aria-modal="true" aria-label={`${MATERIAL[arquivo.tipo].rotulo}: ${titulo}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-paper px-5 py-3">
        {voltarPara && (
          <button onClick={onVoltar} title={`Voltar para ${voltarPara}`}
            className="flex max-w-[220px] items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
            <ArrowLeft size={13} /> <span className="truncate">Voltar</span>
          </button>
        )}
        <span className="eyebrow text-brass">{MATERIAL[arquivo.tipo].rotulo}</span>
        <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{titulo}</span>
        {doc && (
          <span className="num text-[12.5px] text-ink-3">
            {pagina} / {doc.numPages}
          </span>
        )}
        <div className="flex items-center rounded-md border border-line">
          <button onClick={() => setNivel((n) => Math.max(0, n - 1))} className="grid h-8 w-8 place-items-center text-ink-2 hover:text-ink" aria-label="Diminuir zoom">
            <Minus size={14} />
          </button>
          <span className="num w-12 text-center text-[12px] text-ink-2">{Math.round(escala * 100)}%</span>
          <button onClick={() => setNivel((n) => Math.min(ZOOM.length - 1, n + 1))} className="grid h-8 w-8 place-items-center text-ink-2 hover:text-ink" aria-label="Aumentar zoom">
            <Plus size={14} />
          </button>
        </div>
        <div className="flex items-center gap-1 rounded-md border border-line px-1.5 py-1" title="Marca-texto: escolha a cor e arraste sobre o trecho">
          <Highlighter size={14} className="mx-1 text-ink-3" />
          {Object.entries(CORES).map(([id, c]) => {
            const ativa = ferramenta.tipo === "marcar" && ferramenta.cor === id;
            return (
              <button key={id} onClick={() => setFerramenta(ativa ? { tipo: "nenhuma" } : { tipo: "marcar", cor: id })}
                aria-label={`Marca-texto ${c.nome}: ${funcao(id)}`} title={`${c.nome}: ${funcao(id)}`}
                className={`h-6 w-6 rounded-full border-2 ${ativa ? "border-ink" : "border-transparent"}`}
                style={{ background: c.fundo.replace(/[\d.]+\)$/, "0.9)") }} />
            );
          })}
          <button onClick={() => setFerramenta(ferramenta.tipo === "apagar" ? { tipo: "nenhuma" } : { tipo: "apagar" })}
            aria-label="Apagar marcação" title="Borracha: clique numa marcação para apagar"
            className={`grid h-6 w-6 place-items-center rounded ${ferramenta.tipo === "apagar" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>
            <Eraser size={13} />
          </button>
          <button onClick={() => { setSetaEscolhida(null); setFerramenta(ferramenta.tipo === "seta" ? { tipo: "nenhuma" } : { tipo: "seta", cor: corSeta }); }}
            aria-label="Desenhar seta" title="Seta: arraste do ponto de saída até onde a flecha deve apontar · clique numa seta já feita para trocar a cor"
            className={`grid h-6 w-6 place-items-center rounded ${ferramenta.tipo === "seta" ? "bg-ink text-paper" : "hover:opacity-70"}`}
            style={ferramenta.tipo === "seta" ? undefined : { color: CORES_SETA[corSeta].tinta }}>
            <MoveUpRight size={13} />
          </button>
          {ferramenta.tipo === "seta" && Object.entries(CORES_SETA).map(([id, c]) => (
            <button key={id} onClick={() => { pintarSeta(id); setCorSeta(id); gravarLocal("leitor.corSeta", id); setFerramenta({ tipo: "seta", cor: id }); }}
              aria-label={`Seta ${c.nome}`} title={setaEscolhida === null ? `Seta ${c.nome.toLowerCase()}` : `Pintar esta seta: ${c.nome.toLowerCase()}`}
              className={`h-4 w-4 rounded-full border-2 ${corSeta === id ? "border-ink" : "border-transparent"}`} style={{ background: c.tinta }} />
          ))}
          <button onClick={() => setFerramenta(ferramenta.tipo === "nota" ? { tipo: "nenhuma" } : { tipo: "nota" })}
            aria-label="Anotar na página" title="Anotação: clique no ponto da página onde quer escrever"
            className={`grid h-6 w-6 place-items-center rounded ${ferramenta.tipo === "nota" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>
            <StickyNote size={13} />
          </button>
          {temGaleria(materia, curso, aulaAtual) && <button onClick={() => { setAfixando(null); setFerramenta(ferramenta.tipo === "numero" ? { tipo: "nenhuma" } : { tipo: "numero" }); }}
            aria-label="Número na obra" title="Número na obra: clique no trecho da apostila e depois no ponto da obra, na galeria ao lado"
            className={`grid h-6 w-6 place-items-center rounded ${ferramenta.tipo === "numero" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>
            <span className="grid h-[15px] w-[15px] place-items-center rounded-full border border-current text-[9px] font-bold leading-none">1</span>
          </button>}
          <button onClick={() => setNotasVisiveis((v) => { gravarLocal("leitor.notasVisiveis", !v); return !v; })}
            aria-label={notasVisiveis ? "Mostrar só o ícone das anotações" : "Deixar as anotações abertas na página"}
            title={notasVisiveis ? "Anotações abertas na página (clique para mostrar só o ícone)" : "Anotações só no ícone (clique para deixá-las abertas na página)"}
            className={`grid h-6 w-6 place-items-center rounded ${notasVisiveis ? "bg-brass/20 text-ink" : "text-ink-3 hover:text-ink"}`}>
            {notasVisiveis ? <Eye size={13} /> : <EyeOff size={13} />}
          </button>
        </div>
        {paginasMarcadas.length > 0 && (
          <button onClick={() => setVerMarcas((v) => { gravarLocal("leitor.verMarcas", !v); return !v; })} aria-pressed={verMarcas} title="Páginas com marcações e anotações"
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12.5px] hover:border-brass hover:text-ink ${verMarcas ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}><Bookmark size={13} /> {paginasMarcadas.length}</button>
        )}
        <BotoesPaineis abertos={paineis} onAlternar={alternarPainel} so={["vademecum"]} />
        <div className="relative">
          <button onClick={() => setMais(!mais)} aria-expanded={mais} className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[12.5px] hover:border-brass hover:text-ink ${paineis.some((p) => p !== "vademecum") ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}>Mais <ChevronDown size={13} /></button>
          {mais && <>
            <div className="fixed inset-0 z-40" onPointerDown={() => setMais(false)} />
            <div className="absolute right-0 top-full z-50 mt-1 grid w-52 gap-1 rounded-lg border border-line bg-paper p-1.5 shadow-xl [&>button]:w-full" onClick={() => setMais(false)}>
              <button onClick={() => setEscolhendo({ modo: "abrir" })} title="Abrir outra apostila aqui (Voltar retorna a esta)" className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink"><Library size={13} /> Biblioteca</button>
              <BotoesPaineis abertos={paineis} onAlternar={alternarPainel} so={["g7", "dizer", "qconcursos"]} />
              {onAbrirFora && <button onClick={onAbrirFora} className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink"><ExternalLink size={13} /> Abrir fora</button>}
            </div>
          </>}
        </div>
        <button onClick={onFechar} className="grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:bg-line/60 hover:text-ink" aria-label="Fechar leitor">
          <X size={17} />
        </button>
      </div>

      {citadaEm.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-paper px-5 py-1.5 text-[12px] text-ink-3">
          <Link2 size={13} /> <span>Citada em:</span>
          {citadaEm.map((c) => {
            const alvo = partesDaNota(c.texto).find((p): p is Citacao => typeof p !== "string" && p.arquivoId === arquivo.id);
            return (
              <button key={c.id} onClick={() => onAbrir(c.arquivo_id, c.pagina)} title={textoSimples(c.texto)}
                className="max-w-[320px] truncate rounded border border-line px-1.5 py-0.5 text-ink-2 hover:border-brass hover:text-ink">
                {nomes[c.arquivo_id] ?? "Outra apostila"}, p. {c.pagina}{alvo ? ` → p. ${alvo.pagina} daqui` : ""}
              </button>
            );
          })}
        </div>
      )}
      {escolhendo && (
        <SeletorApostila atual={arquivo.id} citar={escolhendo.modo === "citar"} onFechar={() => setEscolhendo(null)}
          onEscolher={(a, pag) => {
            if (escolhendo.modo === "citar") escolhendo.inserir(citacao(a.id, pag, tituloDoPdf(a)));
            else onAbrir(a.id, pag);
            setEscolhendo(null);
          }} />
      )}

      <div ref={telaToda} className="grid min-h-0 flex-1 bg-line" style={{ ...grade(partes), ...variaveis(divisoes, tem) } as React.CSSProperties}>
      <div ref={ladoDaApostila} className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-sunken" style={lugar(0, partes)}>
      {verMarcas && paginasMarcadas.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-paper px-5 py-1.5 text-[12px] text-ink-3">
          <span>Marcações e anotações nas páginas:</span>
          {paginasMarcadas.map((n) => {
            const cor = marcas.find((m) => m.pagina === n)?.cor ?? "";
            return (
              <button key={n} onClick={() => irPara(n)} className="num rounded px-1.5 py-0.5 text-ink hover:outline hover:outline-1 hover:outline-brass"
                style={{ background: CORES[cor]?.fundo }}>{n}{notas.some((x) => x.pagina === n) ? " ✎" : ""}</button>
            );
          })}
        </div>
      )}
      {ferramenta.tipo === "numero" && (
        <div className="flex items-center gap-3 border-b border-line bg-[#fff8dc] px-4 py-2 text-[13px] text-[#2b2520]">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-[#2b2520] text-[11px] font-bold text-white">{afixando?.de?.n ?? 1}</span>
          {afixando?.aviso ?? (afixando?.de ? `Agora clique em outro ponto: ele também será o número ${afixando.de.n}.` : afixando ? "Agora clique onde o número fica: obra, categoria, balão ou item de mapa. Ou num número que já existe, para ligar este trecho a ele." : "Clique no trecho que o número vai explicar, ou num número da apostila para dar a ele mais um ponto na obra.")}
          <button onClick={() => { setAfixando(null); setFerramenta({ tipo: "nenhuma" }); }} className="ml-auto shrink-0 text-[#2b2520]/70 hover:text-[#2b2520]">Fechar (Esc)</button>
        </div>
      )}
      <div ref={area} className="relative flex min-h-0 flex-1 overflow-hidden">
      <div ref={rolagem} tabIndex={-1} className="min-w-0 flex-1 overflow-auto outline-none"
        onPointerEnter={(e) => { if (e.buttons) return; /* arrastando a partir da galeria */ mouseNaApostila(); if (!escrevendo()) e.currentTarget.focus({ preventScroll: true }); }}>
        {erro && <p className="p-8 text-center text-[13px] text-q1">Não foi possível abrir o PDF: {erro}</p>}
        {!doc && !erro && <p className="p-8 text-center text-[13px] text-ink-3">Abrindo…</p>}
        {doc && (
          <div ref={conteudo} className="relative mx-auto flex w-max flex-col items-center gap-4 px-4 py-6">
            {Array.from({ length: doc.numPages }, (_, i) => (
              <Pagina key={i} doc={doc} numero={i + 1} escala={escala} raiz={rolagem} onVisivel={setPagina}
                marcas={marcas.filter((m) => m.pagina === i + 1)} ferramenta={ferramenta} onMarcar={marcar} onApagar={apagar} setaEscolhida={setaEscolhida} onEscolherSeta={escolherSeta}
                notas={notas.filter((n) => n.pagina === i + 1)} onNota={gravarNota} onApagarNota={apagarNota}
                obras3d={obras3d} fios={fiosVistos} arquivoNome={arquivo.arquivo} onTirarFio={(ch, n, i) => (i === null ? tirarFio(ch, n) : tirarTrecho(ch, n, i))} onMoverFio={moverFio} numeroEscolhido={afixando?.de} onEscolherNumero={(chave, n, x, y) => setAfixando({ pagina: i + 1, x, y, de: { chave, n } })}
                pontoNumero={afixando?.pagina === i + 1 ? afixando : null} onPontoNumero={(x, y) => setAfixando({ pagina: i + 1, x, y })}
                notasVisiveis={notasVisiveis} onCitar={(inserir) => setEscolhendo({ modo: "citar", inserir })} onAbrirCitacao={onAbrir} />
            ))}
            {aoFim && <button onClick={aoFim.fazer} className="mb-6 flex items-center gap-2 rounded-lg bg-brand px-6 py-3.5 text-[15px] font-semibold text-brand-ink shadow hover:opacity-90"><Check size={17} /> {aoFim.rotulo}</button>}
          </div>
        )}
      </div>
      {/* A galeria fica fora da rolagem: o zoom aumenta só a apostila, e a maquete continua do mesmo tamanho, sempre à vista. */}
      {temVaga && <BarraDeDividir {...daBarra("galeria")} className="hidden w-2 lg:grid" />}
      {temVaga && <div ref={vaga} className="relative hidden shrink-0 lg:block" style={{ width: "calc((100% - 8px) * var(--galeria))" }} />}
      {doc && <Fios raiz={area} fios={fiosVistos} arquivo={arquivo.arquivo} />}
      </div>
      </div>
      {partes > 2 && <BarraDeDividir deitada {...daBarra("linha")} style={{ gridRow: 2, gridColumn: partes === 3 ? 3 : "1 / -1" }} />}
      {partes > 1 && <BarraDeDividir {...daBarra("lado")} style={{ gridColumn: 2, gridRow: "1 / -1" }} />}
      {paineis.map((p, i) => <Quadro key={p} id={p} vade={vade} itemId={arquivo.item_id} style={lugar(i + 1, partes)} onFechar={() => alternarPainel(p)} />)}
      </div>
    </div>,
    document.body,
  );
}

function Pagina({ doc, numero, escala, raiz, onVisivel, marcas, ferramenta, onMarcar, onApagar, setaEscolhida, onEscolherSeta, notas, onNota, onApagarNota, obras3d, fios, arquivoNome, onTirarFio, onMoverFio, notasVisiveis, onCitar, onAbrirCitacao, pontoNumero, onPontoNumero, numeroEscolhido, onEscolherNumero }: {
  numeroEscolhido?: { chave: string; n: number }; onEscolherNumero: (chave: string, n: number, x: number, y: number) => void;
  pontoNumero: { x: number; y: number } | null; onPontoNumero: (x: number, y: number) => void;
  obras3d: Record<string, { galeria: string; obra: string }>;
  fios: FiosPorObra; arquivoNome: string; /** i: qual dos trechos; null: o número inteiro */ onTirarFio: (chave: string, n: number, i: number | null) => void; onMoverFio: (chave: string, n: number, i: number, x: number, y: number) => void;
  doc: PDFDocumentProxy;
  numero: number;
  escala: number;
  raiz: React.RefObject<HTMLDivElement | null>;
  onVisivel: (n: number) => void;
  marcas: Marcacao[];
  ferramenta: Ferramenta;
  onMarcar: (m: Omit<Marcacao, "id" | "arquivo">) => void;
  setaEscolhida: number | null; onEscolherSeta: (id: number | null) => void;
  onApagar: (id: number) => void;
  notas: NotaPdf[];
  onNota: (n: { id?: number; pagina: number; x: number; y: number; texto: string }) => Promise<void>;
  onApagarNota: (id: number) => void;
  notasVisiveis: boolean;
  onCitar: (inserir: (t: string) => void) => void;
  onAbrirCitacao: (arquivoId: number, pagina: number) => void;
}) {
  const pedirParaTirar = async (ch: string, n: number, i: number | null) => { if (await perguntar(i === null ? `Tirar o número ${n} desta obra? O texto dele também sai.` : `Tirar só esta ligação do número ${n}? Os outros trechos ficam.`, "Tirar")) onTirarFio(ch, n, i); };
  const [rascunho, setRascunho] = useState<{ x: number; y: number } | null>(null);
  const [editandoNota, setEditandoNota] = useState<number | null>(null);
  const [arraste, setArraste] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const relativo = (ev: React.PointerEvent) => {
    const r = caixa.current!.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)) };
  };
  const ret = arraste && { x: Math.min(arraste.x0, arraste.x1), y: Math.min(arraste.y0, arraste.y1), w: Math.abs(arraste.x1 - arraste.x0), h: Math.abs(arraste.y1 - arraste.y0) };
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [tamanho, setTamanho] = useState<{ w: number; h: number } | null>(null);
  const [perto, setPerto] = useState(false);

  // Tamanho real da página (barato) para reservar o espaço antes de desenhar
  useEffect(() => {
    let vivo = true;
    doc.getPage(numero).then((p) => {
      const v = p.getViewport({ scale: escala });
      if (vivo) setTamanho({ w: v.width, h: v.height });
    });
    return () => { vivo = false; };
  }, [doc, numero, escala]);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    // Um observador com folga decide quando desenhar; outro, sem folga, qual página está à vista
    const desenhar = new IntersectionObserver(([e]) => setPerto(e.isIntersecting), {
      root: raiz.current,
      rootMargin: "800px 0px",
    });
    const vista = new IntersectionObserver(([e]) => e.isIntersecting && onVisivel(numero), {
      root: raiz.current,
      rootMargin: "-45% 0px -45% 0px",
    });
    desenhar.observe(el);
    vista.observe(el);
    return () => {
      desenhar.disconnect();
      vista.disconnect();
    };
  }, [numero, raiz, onVisivel]);

  useEffect(() => {
    if (!perto || !tamanho) return;
    let tarefa: ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]> | null = null;
    let vivo = true;
    doc.getPage(numero).then((p) => {
      const canvas = tela.current;
      if (!vivo || !canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const v = p.getViewport({ scale: escala * dpr });
      canvas.width = v.width;
      canvas.height = v.height;
      tarefa = p.render({ canvasContext: canvas.getContext("2d")!, viewport: v });
      tarefa.promise.catch(() => {});
    });
    return () => {
      vivo = false;
      tarefa?.cancel();
    };
  }, [doc, numero, escala, perto, tamanho]);

  return (
    <div
      ref={caixa}
      data-pagina={numero}
      className={`relative shrink-0 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] ${ferramenta.tipo === "numero" ? "cursor-crosshair " : ""}${ferramenta.tipo === "marcar" || ferramenta.tipo === "seta" ? "cursor-crosshair select-none" : ferramenta.tipo === "nota" ? "cursor-copy" : ""}`}
      onPointerDown={(ev) => {
        if (ferramenta.tipo === "numero") { const p = relativo(ev); onPontoNumero(p.x, p.y); return; }
        if (ferramenta.tipo === "nota" && ev.target === ev.currentTarget || (ferramenta.tipo === "nota" && (ev.target as HTMLElement).tagName === "CANVAS")) {
          const p = relativo(ev); setRascunho({ x: p.x, y: p.y }); return;
        }
        if (ferramenta.tipo !== "marcar" && ferramenta.tipo !== "seta") return;
        onEscolherSeta(null); ev.currentTarget.setPointerCapture(ev.pointerId);
        const p = relativo(ev); setArraste({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
      }}
      onPointerMove={(ev) => { if (arraste) { const p = relativo(ev); setArraste({ ...arraste, x1: p.x, y1: p.y }); } }}
      onPointerUp={() => {
        if (ret && ferramenta.tipo === "marcar" && ret.w > 0.005 && ret.h > 0.004) onMarcar({ pagina: numero, ...ret, cor: ferramenta.cor });
        if (arraste && ferramenta.tipo === "seta" && Math.hypot(arraste.x1 - arraste.x0, arraste.y1 - arraste.y0) > 0.015)
          onMarcar({ pagina: numero, x: arraste.x0, y: arraste.y0, w: arraste.x1 - arraste.x0, h: arraste.y1 - arraste.y0, cor: corDeSeta(ferramenta.cor) });
        setArraste(null);
      }}
      style={tamanho ? { width: tamanho.w, aspectRatio: `${tamanho.w} / ${tamanho.h}` } : { width: 600, height: 800 }}
    >
      {perto && <canvas ref={tela} className="block h-full w-full" />}
      <Setas setas={[...marcas.filter((m) => ehSeta(m.cor)), ...(arraste && ferramenta.tipo === "seta" ? [{ id: -1, arquivo: "", pagina: numero, x: arraste.x0, y: arraste.y0, w: arraste.x1 - arraste.x0, h: arraste.y1 - arraste.y0, cor: corDeSeta(ferramenta.cor) }] : [])]}
        apagando={ferramenta.tipo === "apagar"} onApagar={onApagar} escolhida={ferramenta.tipo === "seta" ? setaEscolhida : null} onEscolher={ferramenta.tipo === "nenhuma" || ferramenta.tipo === "seta" ? onEscolherSeta : undefined} />
      {marcas.filter((m) => !ehSeta(m.cor)).map((m) => (
        <div key={m.id} onClick={() => ferramenta.tipo === "apagar" && onApagar(m.id)}
          className={`absolute rounded-[2px] mix-blend-multiply ${ferramenta.tipo === "apagar" ? "cursor-pointer hover:outline hover:outline-2 hover:outline-q1" : "pointer-events-none"}`}
          style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%`, background: CORES[m.cor]?.fundo }} />
      ))}
      {notas.filter((n) => !obras3d[cabecalho(n.texto)]).map((n) => <NotaNaPagina key={n.id} nota={n} visivel={notasVisiveis} editar={editandoNota === n.id} onEditado={() => setEditandoNota(null)} onCitar={onCitar} onAbrirCitacao={onAbrirCitacao}
        onSalvar={(texto) => onNota({ ...n, texto })} onApagar={() => onApagarNota(n.id)} />)}
      {/* comentários: só o ícone sobre o trecho; o texto abre no clique (a margem direita é da galeria) */}
{Object.entries(fios).flatMap(([ch, l]) => l.flatMap((q) => { const ts = trechosDoNumero(q); return ts.map((t, i) => ({ ...t, n: q.n, i, varios: ts.length > 1 })); }).filter((f) => f.arquivo === arquivoNome && f.pagina === numero).map((f) => (
        <button key={`${ch}|${f.n}|${f.i}`} data-fio-alvo={`${ch}|${f.n}|${f.i}`} title={ferramenta.tipo === "numero" ? `Dar mais um ponto da obra ao número ${f.n}` : "Número da obra: arraste para mudar de lugar · botão direito para tirar"}
          onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); void pedirParaTirar(ch, f.n, f.varios ? f.i : null); }}
          // arrastar muda o número de lugar na página (salva sozinho ao soltar); clique simples NÃO tira (pedido do usuário): só o botão direito ou a borracha, e sempre com pergunta
          onPointerDown={(e) => { e.stopPropagation(); if (e.button) return; e.preventDefault(); const bt = e.currentTarget, pg = bt.offsetParent as HTMLElement | null; if (!pg) return;
            bt.setPointerCapture(e.pointerId); const x0 = e.clientX, y0 = e.clientY; let andou = false;
            const pos = (ev: PointerEvent) => { const r = pg.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)) }; };
            const mexe = (ev: PointerEvent) => { if (!andou && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return; andou = true; const p = pos(ev); bt.style.left = `${p.x * 100}%`; bt.style.top = `${p.y * 100}%`; };
            const solta = (ev: PointerEvent) => { bt.removeEventListener("pointermove", mexe); bt.removeEventListener("pointerup", solta);
              if (andou) { const p = pos(ev); onMoverFio(ch, f.n, f.i, p.x, p.y); } else if (ferramenta.tipo === "numero") onEscolherNumero(ch, f.n, f.x, f.y); else if (ferramenta.tipo === "apagar") void pedirParaTirar(ch, f.n, f.varios ? f.i : null); };
            bt.addEventListener("pointermove", mexe); bt.addEventListener("pointerup", solta); }}
          className={`absolute z-20 grid h-[16px] w-[16px] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full border border-white text-[9.5px] font-bold text-white shadow active:cursor-grabbing ${numeroEscolhido?.chave === ch && numeroEscolhido.n === f.n ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`}
          style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%`, background: tomDoNumero(corDaObra(ch), f.n) }}>{f.n}</button>
      )))}
      {pontoNumero && !numeroEscolhido && (
        <span className="pointer-events-none absolute z-20 h-[16px] w-[16px] -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full border-2 border-white bg-ink shadow"
          style={{ left: `${pontoNumero.x * 100}%`, top: `${pontoNumero.y * 100}%` }} />
      )}
      {rascunho && (
        <NotaNaPagina nota={{ id: 0, arquivo: "", pagina: numero, x: rascunho.x, y: rascunho.y, texto: "", alterado_em: "" }} novo
          visivel={notasVisiveis} onCitar={onCitar} onAbrirCitacao={onAbrirCitacao}
          onSalvar={async (texto) => { await onNota({ pagina: numero, x: rascunho.x, y: rascunho.y, texto }); setRascunho(null); }}
          onApagar={() => setRascunho(null)} />
      )}
      {/* Margem só para as obras e as notas: jurisprudência e curiosidades saíram daqui (pedido do usuário) */}
      {ret && ferramenta.tipo === "marcar" && (
        <div className="pointer-events-none absolute mix-blend-multiply"
          style={{ left: `${ret.x * 100}%`, top: `${ret.y * 100}%`, width: `${ret.w * 100}%`, height: `${ret.h * 100}%`, background: CORES[ferramenta.cor].fundo }} />
      )}
    </div>
  );
}

/** Setas desenhadas sobre a página (em %, acompanham o zoom). Com a borracha, clique numa seta para apagar; sem ela, para trocar a cor. */
function Setas({ setas, apagando, onApagar, escolhida, onEscolher }: { setas: Marcacao[]; apagando: boolean; onApagar: (id: number) => void; escolhida: number | null; /** clique numa seta, para trocar a cor */ onEscolher?: (id: number) => void }) {
  if (!setas.length) return null;
  const pct = (v: number) => `${v * 100}%`;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <defs>
        {Object.entries(CORES_SETA).map(([id, c]) => (
          <marker key={id} id={`ponta-seta-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={c.tinta} />
          </marker>
        ))}
      </defs>
      {setas.map((m) => { const l = { x1: pct(m.x), y1: pct(m.y), x2: pct(m.x + m.w), y2: pct(m.y + m.h), strokeLinecap: "round" as const }; return (
        <g key={m.id}>
          {escolhida === m.id && <line {...l} stroke="#b8975e" strokeWidth={11} opacity={0.4} />}
          <line {...l} stroke={tintaDaSeta(m.cor)} strokeWidth={3} markerEnd={`url(#ponta-seta-${m.cor === SETA ? "vermelho" : m.cor.slice(SETA.length + 1)})`} opacity={m.id < 0 ? 0.6 : 0.9}
            className={apagando && m.id > 0 ? "pointer-events-auto cursor-pointer hover:opacity-50" : ""}
            onClick={() => apagando && m.id > 0 && onApagar(m.id)} />
          {onEscolher && m.id > 0 && <line {...l} data-seta={m.id} stroke="transparent" strokeWidth={12} className="cursor-pointer" style={{ pointerEvents: "stroke" }} onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); onEscolher(m.id); }}><title>Clique para trocar a cor</title></line>}
        </g>); })}
    </svg>
  );
}

/** Anotação presa a um ponto da página: ícone que abre para ler, editar ou excluir. Salva no banco. */
function NotaNaPagina({ nota, novo = false, editar = false, onEditado, onCitar, onAbrirCitacao, onSalvar, onApagar }: {
  nota: NotaPdf; novo?: boolean; visivel: boolean; editar?: boolean; onEditado?: () => void;
  onCitar: (inserir: (t: string) => void) => void;
  onAbrirCitacao: (arquivoId: number, pagina: number) => void;
  onSalvar: (t: string) => Promise<void> | void; onApagar: () => void;
}) {
  const [aberta, setAberta] = useState(novo);
  useEffect(() => { if (editar) { setAberta(true); onEditado?.(); } }, [editar]);
  const [texto, setTexto] = useState(nota.texto);
  const [confirmar, setConfirmar] = useState(false);
  return (
    <div className={`absolute ${aberta ? "z-50" : "z-20"}`} style={{ left: `${nota.x * 100}%`, top: `${nota.y * 100}%` }} onPointerDown={(e) => e.stopPropagation()}>
      {/* O ícone sempre abre: com a tela estreita (apostila ao lado do G7) o cartão da margem fica escondido */}
      <button onClick={() => setAberta((a) => !a)} title={textoSimples(nota.texto) || "Nova anotação"} aria-label="Anotação"
        className="-translate-x-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full border border-brass bg-brass text-white shadow">
        <StickyNote size={15} />
      </button>
      {aberta && (
        <div className={`surgir absolute top-3 w-[min(460px,45vw)] ${nota.x > 0.45 ? "right-3" : "left-3"} rounded-md border border-line bg-surface p-3 text-left shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)]`}>
          <textarea autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} rows={Math.min(18, Math.max(5, texto.split("\n").length + 2))} placeholder="Escreva sua anotação sobre este trecho…"
            className="w-full resize-y rounded border border-line bg-paper p-2.5 text-[14.5px] leading-relaxed outline-none focus:border-brass" />
          {partesDaNota(texto).some((p) => typeof p !== "string") && (
            <div className="mt-1.5 text-[12px] text-ink-2"><TextoDaNota texto={texto} onAbrirCitacao={onAbrirCitacao} /></div>
          )}
          <button onClick={() => onCitar((t) => setTexto((x) => `${x}${x && !x.endsWith(" ") ? " " : ""}${t} `))}
            className="mt-1.5 flex items-center gap-1 text-[12px] text-ink-2 hover:text-ink">
            <Link2 size={12} /> Citar outra apostila
          </button>
          <div className="mt-2 flex items-center gap-2 text-[12px]">
            {!novo && nota.alterado_em && <span className="text-ink-3">{nota.alterado_em.slice(0, 10).split("-").reverse().join("/")}</span>}
            {!novo && (confirmar
              ? <button onClick={onApagar} className="text-q1">Confirmar exclusão</button>
              : <button onClick={() => setConfirmar(true)} className="flex items-center gap-1 text-ink-3 hover:text-q1"><Trash2 size={12} /> Excluir</button>)}
            <button onClick={() => (novo ? onApagar() : (setTexto(nota.texto), setAberta(false)))} className="ml-auto text-ink-3 hover:text-ink">{novo ? "Cancelar" : "Fechar"}</button>
            <button disabled={!texto.trim()} onClick={async () => { await onSalvar(texto.trim()); setAberta(false); }}
              className="rounded bg-brand px-2.5 py-1 font-semibold text-brand-ink disabled:opacity-40">Salvar</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Texto da anotação com as citações viradas em links que abrem a outra apostila na página citada. */
function TextoDaNota({ texto, onAbrirCitacao }: { texto: string; onAbrirCitacao: (arquivoId: number, pagina: number) => void }) {
  return (
    <span className="whitespace-pre-wrap">
      {partesDaNota(texto).map((p, i) => typeof p === "string" ? <Fragment key={i}>{p}</Fragment> : (
        <button key={i} onClick={() => onAbrirCitacao(p.arquivoId, p.pagina)} title="Abrir a apostila citada nesta página"
          className="inline-flex items-center gap-0.5 rounded bg-brass/15 px-1 font-medium text-ink underline decoration-brass underline-offset-2 hover:bg-brass/30">
          <Link2 size={11} /> {p.rotulo}, p. {p.pagina}
        </button>
      ))}
    </span>
  );
}

/** Biblioteca dentro da apostila: busca pelas apostilas guardadas e escolhe a página (para abrir ou citar). */
function SeletorApostila({ atual, citar, onEscolher, onFechar }: {
  atual: number; citar: boolean;
  onEscolher: (a: PdfDaBiblioteca, pagina: number) => void; onFechar: () => void;
}) {
  const [lista, setLista] = useState<PdfDaBiblioteca[] | null>(null);
  const [filtro, setFiltro] = useState("");
  const [escolhida, setEscolhida] = useState<PdfDaBiblioteca | null>(null);
  const [pagina, setPagina] = useState("1");
  useEffect(() => { listarPdfsDaBiblioteca().then(setLista).catch(() => setLista([])); }, []);
  const sem = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const termos = sem(filtro).split(/\s+/).filter(Boolean);
  const achadas = (lista ?? []).filter((a) => (citar || a.id !== atual) && termos.every((t) => sem(`${tituloDoPdf(a)} ${a.nome_original}`).includes(t)));
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/30 p-4" onClick={onFechar}>
      <div className="surgir flex max-h-[80vh] w-full max-w-[620px] flex-col rounded-lg border border-line bg-surface shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <Library size={16} className="text-brass" />
          <span className="flex-1 font-medium">{citar ? "Citar outra apostila" : "Abrir outra apostila"}</span>
          <button onClick={onFechar} aria-label="Fechar" className="grid h-7 w-7 place-items-center rounded text-ink-3 hover:bg-sunken hover:text-ink"><X size={15} /></button>
        </div>
        <label className="relative mx-4 mt-3">
          <Search size={14} className="absolute left-3 top-2.5 text-ink-3" />
          <input autoFocus value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Matéria, curso, aula ou tema"
            className="w-full rounded-md border border-line bg-paper py-2 pl-9 pr-3 text-[13px] outline-none focus:border-brass" />
        </label>
        <ul className="mt-2 min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {lista === null && <li className="px-3 py-4 text-[13px] text-ink-3">Carregando a biblioteca…</li>}
          {lista && !achadas.length && <li className="px-3 py-4 text-[13px] text-ink-3">Nenhuma apostila encontrada.</li>}
          {achadas.slice(0, 200).map((a) => (
            <li key={a.id}>
              <button onClick={() => { setEscolhida(a); setPagina("1"); }}
                className={`block w-full rounded-md px-3 py-2 text-left ${escolhida?.id === a.id ? "bg-brass/15" : "hover:bg-sunken"}`}>
                <span className="block text-[13px] font-medium">{tituloDoPdf(a)}{a.id === atual ? " (esta)" : ""}</span>
                <span className="block truncate text-[11.5px] text-ink-3">{MATERIAL[a.tipo]?.rotulo ?? a.tipo} · {a.nome_original}</span>
              </button>
            </li>
          ))}
        </ul>
        <form className="flex items-center gap-2 border-t border-line px-4 py-3 text-[13px]"
          onSubmit={(e) => { e.preventDefault(); if (escolhida) onEscolher(escolhida, Math.max(1, Number(pagina) || 1)); }}>
          <span className="text-ink-3">Página</span>
          <input value={pagina} onChange={(e) => setPagina(e.target.value.replace(/\D/g, ""))} inputMode="numeric"
            className="w-16 rounded border border-line bg-paper px-2 py-1 outline-none focus:border-brass" />
          <span className="min-w-0 flex-1 truncate text-ink-3">{escolhida ? tituloDoPdf(escolhida) : "Escolha uma apostila na lista"}</span>
          <button disabled={!escolhida} className="rounded bg-brand px-3 py-1.5 font-semibold text-brand-ink disabled:opacity-40">{citar ? "Inserir citação" : "Abrir"}</button>
        </form>
      </div>
    </div>
  );
}

/** Um fio de cada ponto da obra a cada trecho desta apostila. */
const fiosNaTela = (fios: FiosPorObra, arquivo: string) => Object.entries(fios).flatMap(([ch, l]) => l.flatMap((f) => trechosDoNumero(f).flatMap((t, j) => (t.arquivo !== arquivo ? [] : pontosDoNumero(f).map((_, i) => ({ id: `${ch}|${f.n}|${i}|${j}`, num: `${ch}|${f.n}|${i}`, alvo: `${ch}|${f.n}|${j}`, cor: tomDoNumero(corDaObra(ch), f.n) }))))));
/** Fios finos e curvos: de cada número na obra (margem) ao trecho da apostila. Redesenha a cada quadro (rolagem, giro da obra). */
function Fios({ raiz, fios, arquivo }: { raiz: React.RefObject<HTMLDivElement | null>; fios: FiosPorObra; arquivo: string }) {
  const svg = useRef<SVGSVGElement>(null);
  // mouse num número (na obra ou na apostila): os fios DELE ficam cheios e mais grossos; os outros fios e números, bem transparentes
  const [foco, setFoco] = useState<string | null>(null); // "obra|número|"
  useEffect(() => {
    const r = raiz.current; if (!r) return;
    const ve = (e: PointerEvent) => { const d = (e.target as HTMLElement).closest?.<HTMLElement>("[data-fio-num],[data-fio-alvo]")?.dataset, k = d?.fioNum ?? d?.fioAlvo; setFoco(k ? k.slice(0, k.lastIndexOf("|") + 1) : null); }, sai = () => setFoco(null);
    r.addEventListener("pointerover", ve); r.addEventListener("pointerleave", sai);
    return () => { r.removeEventListener("pointerover", ve); r.removeEventListener("pointerleave", sai); };
  }, [raiz]);
  useEffect(() => { const r = raiz.current; if (!r) return; if (foco) r.dataset.foco = foco.slice(0, -1); else delete r.dataset.foco; }, [foco, raiz]); // a galeria acende o contorno deste número
  useEffect(() => {
    let q = 0;
    const lista = fiosNaTela(fios, arquivo);
    const passo = () => {
      q = requestAnimationFrame(passo);
      const r = raiz.current, s = svg.current; if (!r || !s) return;
      const b = r.getBoundingClientRect();
      for (const f of lista) {
        const path = s.querySelector<SVGPathElement>(`path[data-id="${CSS.escape(f.id)}"]`); if (!path) continue;
        const a = r.querySelector(`[data-fio-num="${CSS.escape(f.num)}"]`) as HTMLElement | null, z = r.querySelector(`[data-fio-alvo="${CSS.escape(f.alvo)}"]`) as HTMLElement | null;
        if (!a?.offsetParent || !z?.offsetParent) { /* número fora da vista (escondido): sem fio, para ele não ir para o canto da tela */ path.setAttribute("d", ""); continue; }
        const ra = a.getBoundingClientRect(), rz = z.getBoundingClientRect();
        path.setAttribute("d", caminhoDoFio({ x: ra.left + ra.width / 2 - b.left, y: ra.top + ra.height / 2 - b.top }, { x: rz.left + rz.width / 2 - b.left, y: rz.top + rz.height / 2 - b.top }));
      }
    };
    passo();
    return () => cancelAnimationFrame(q);
  }, [fios, arquivo, raiz]);
  const lista = fiosNaTela(fios, arquivo);
  return (
    <svg ref={svg} className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible">
      {foco && <style>{["num", "alvo"].map((x) => `[data-fio-${x}]:not([data-fio-${x}^=${JSON.stringify(foco)}])`).join() + `{opacity:.25}[data-fio-num]:not([data-fio-num^=${JSON.stringify(foco)}])~[data-quadro-numero]{opacity:0}[data-fio-num^=${JSON.stringify(foco)}]~[data-quadro-numero]{opacity:1}` /* a caixa: só a deste número */}</style>}
      {lista.map((f) => { const dele = !!foco && f.id.startsWith(foco); return <path key={f.id} data-id={f.id} fill="none" stroke={f.cor} strokeWidth={dele ? 2.8 : 1.3} strokeOpacity={dele ? 1 : foco ? 0.12 : 0.85} strokeLinecap="round" />; })}
    </svg>
  );
}
