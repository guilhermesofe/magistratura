import { avisar } from "../perguntar";
import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { lacunas } from "../lacunas";

/** Modo de estudo ativo: a lei aparece com lacunas no que a FGV costuma trocar. */
const Ocultar = createContext(false);

/** Marca-texto e anotações da lei aberta; cada artigo lê as suas pela âncora. */
interface Anot {
  marcas: VmMarca[]; notas: VmNota[];
  removerMarca: (id: number) => void;
  salvarNota: (n: { id?: number; ancora: string; texto: string }) => Promise<void>;
  excluirNota: (id: number) => void;
  novaNota: string | null; setNovaNota: (a: string | null) => void;
}
const Anotacoes = createContext<Anot | null>(null);
const Artigo = createContext<string>("");
const COR_VM: Record<string, string> = { amarelo: "rgba(255,221,0,.45)", verde: "rgba(80,220,100,.40)", rosa: "rgba(255,105,180,.38)", azul: "rgba(80,170,255,.38)" };
import { invoke } from "@tauri-apps/api/core";
import { PanelLeftClose, PanelLeftOpen, BookOpen, ChevronDown, ChevronUp, Download, Eye, EyeOff, Pencil, Plus, RefreshCw, Search, X } from "lucide-react";
import { CATALOGO, buscarLei, type LeiCatalogo, numeroDaLei } from "../leis";
import { RE_NOTA, interpretarLei, type Bloco, type Trecho } from "../lei";
import { Simbolo } from "./Marca";
import { vmDesmarcar, vmExcluirNota, vmListar, vmMarcar, vmSalvarNota, type VmMarca, type VmNota } from "../db";

const CHAVE_EXTRAS = "vademecum.leis.extras";
const CHAVE_URLS = "vademecum.leis.urls";

function ler<T>(chave: string, padrao: T): T {
  try {
    return JSON.parse(localStorage.getItem(chave) ?? "") as T;
  } catch {
    return padrao;
  }
}
function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento: as preferências valem só nesta sessão */
  }
}

/** Sites oficiais de onde o Vade Mecum baixa: Planalto, ALMG (Constituição mineira) e LegislaBahia (baiana). */
const SITE_OFICIAL = /^https:\/\/(www\.)?(planalto\.gov\.br|almg\.gov\.br|legislabahia\.ba\.gov\.br|al\.ba\.gov\.br)\//;
const fonte = (url: string) => (url.includes("almg.gov.br") ? "ALMG" : url.includes("legislabahia") ? "LegislaBahia" : url.includes("al.ba.gov.br") ? "ALBA" : "Planalto");

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Vade Mecum em janela própria: catálogo à esquerda, leitura em forma de livro à direita. */
/** `soNumero`: usado na prova escrita — a lista mostra só número e ano das leis, para decorar. */
export default function VadeMecum({ embutido = false, soNumero = false }: { embutido?: boolean; soNumero?: boolean } = {}) {
  const [extras, setExtras] = useState<LeiCatalogo[]>(() => ler(CHAVE_EXTRAS, []));
  const [urls, setUrls] = useState<Record<string, string>>(() => ler(CHAVE_URLS, {}));
  const [filtro, setFiltro] = useState("");
  const [atual, setAtual] = useState<LeiCatalogo | null>(null);
  const [incluindo, setIncluindo] = useState(false);
  const decorar = soNumero;

  const catalogo = useMemo(
    () => [...CATALOGO, ...extras].map((l) => ({ ...l, url: urls[l.id] ?? l.url })),
    [extras, urls],
  );
  const encontradas = buscarLei(catalogo, filtro);
  const grupos = useMemo(() => {
    const g = new Map<string, LeiCatalogo[]>();
    for (const l of encontradas) g.set(l.grupo, [...(g.get(l.grupo) ?? []), l]);
    return [...g.entries()];
  }, [encontradas]);

  function corrigirUrl(id: string, url: string) {
    const novo = { ...urls, [id]: url };
    setUrls(novo);
    gravar(CHAVE_URLS, novo);
    setAtual((a) => (a && a.id === id ? { ...a, url } : a));
  }

  function incluir(lei: LeiCatalogo) {
    const novo = [...extras, lei];
    setExtras(novo);
    gravar(CHAVE_EXTRAS, novo);
    setIncluindo(false);
    setAtual(lei);
  }

  // Barra lateral: arrastar a borda muda a largura; o botão recolhe/expande. Fica lembrado.
  const [largura, setLargura] = useState<number>(() => ler("vademecum.largura", 320));
  const [recolhida, setRecolhida] = useState<boolean>(() => ler("vademecum.recolhida", false));
  function arrastar(ev: React.PointerEvent) {
    ev.preventDefault();
    const mover = (e: PointerEvent) => setLargura(Math.min(560, Math.max(200, e.clientX)));
    const soltar = (e: PointerEvent) => {
      window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar);
      gravar("vademecum.largura", Math.min(560, Math.max(200, e.clientX)));
    };
    window.addEventListener("pointermove", mover); window.addEventListener("pointerup", soltar);
  }
  const alternar = () => setRecolhida((r) => { gravar("vademecum.recolhida", !r); return !r; });

  return (
    <div className={`flex ${embutido ? "h-full" : "h-screen"} bg-paper text-ink`}>
      {recolhida && !embutido && (
        <button onClick={alternar} title="Mostrar a lista de leis" aria-label="Expandir barra lateral"
          className="flex w-9 shrink-0 flex-col items-center gap-2 border-r border-line bg-surface pt-4 text-ink-3 hover:text-ink">
          <PanelLeftOpen size={16} />
          <span className="text-[11px] [writing-mode:vertical-rl]">Leis</span>
        </button>
      )}
      {/* Embutido (ao lado da apostila): uma coisa de cada vez — a lista de leis ocupa tudo; escolhida a lei, só o texto */}
      <aside style={{ width: embutido ? "100%" : largura }} className={`relative shrink-0 flex-col border-r border-line bg-surface ${(embutido ? !!atual : recolhida) ? "hidden" : "flex"}`}>
        <div onPointerDown={arrastar} title="Arraste para mudar a largura"
          className="absolute -right-1 top-0 z-10 h-full w-2 cursor-col-resize hover:bg-brass/30" />
        <button onClick={alternar} title="Recolher a lista de leis" aria-label="Recolher barra lateral"
          className="absolute right-2 top-3 grid h-7 w-7 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink">
          <PanelLeftClose size={15} />
        </button>
        <div className={`items-center gap-2.5 border-b border-line px-5 py-4 ${embutido ? "hidden" : "flex"}`}>
          <Simbolo size={28} className="text-brass" />
          <div className="leading-none">
            <div className="font-display text-[17px] uppercase tracking-[0.22em]">Vade Mecum</div>
            <div className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.28em] text-brass">Prumo · Estudo e vida</div>
          </div>
        </div>
        <label className="relative mx-4 mt-4">
          <Search size={14} className="absolute left-3 top-3 text-ink-3" />
          <input id="busca-lei" autoFocus={!embutido} value={filtro} onChange={(e) => setFiltro(e.target.value)}
            placeholder="Encontre a lei: nome, número ou apelido"
            className="w-full rounded-md border border-line bg-paper py-2.5 pl-9 pr-3 text-[13.5px] outline-none placeholder:text-ink-3 focus:border-brass" />
        </label>
        <nav className="mt-3 flex-1 overflow-y-auto px-2 pb-4">
          {grupos.map(([grupo, leis]) => (
            <div key={grupo} className="mb-3">
              <div className="eyebrow px-3 pb-1 pt-2">{grupo}</div>
              {leis.map((l) => (
                <button key={l.id} onClick={() => setAtual(l)}
                  className={`block w-full rounded-md px-3 py-2 text-left transition-colors ${atual?.id === l.id ? "bg-sunken" : "hover:bg-sunken/60"}`}>
                  {decorar ? (
                    <span className={`block font-display text-[15px] tabular-nums ${atual?.id === l.id ? "text-ink" : "text-ink-2"}`}>{numeroDaLei(l)}</span>
                  ) : (<>
                    <span className={`block text-[13px] font-medium ${atual?.id === l.id ? "text-ink" : "text-ink-2"}`}>{l.sigla}</span>
                    <span className="block truncate text-[11.5px] text-ink-3">{l.nome}</span>
                  </>)}
                </button>
              ))}
            </div>
          ))}
          {!encontradas.length && <p className="px-3 py-6 text-[13px] text-ink-3">Nenhuma lei com “{filtro}”. Você pode incluí-la abaixo.</p>}
        </nav>
        <div className="border-t border-line p-3">
          {incluindo ? (
            <FormularioLei onIncluir={incluir} onCancelar={() => setIncluindo(false)} />
          ) : (
            <button onClick={() => setIncluindo(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-line py-2 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
              <Plus size={14} /> Incluir outra lei (site oficial)
            </button>
          )}
        </div>
      </aside>

      <main className={`min-w-0 flex-1 ${embutido && !atual ? "hidden" : ""} ${embutido ? "flex flex-col" : ""}`}>
        {embutido && atual && (
          <button onClick={() => setAtual(null)} className="flex shrink-0 items-center gap-1 border-b border-line px-3 py-1.5 text-left text-[12.5px] text-ink-2 hover:text-ink">← Todas as leis</button>
        )}
        {atual ? <Leitura key={atual.id} lei={atual} decorar={decorar} onCorrigirUrl={corrigirUrl} /> : <Capa />}
      </main>
    </div>
  );
}

function Capa() {
  return (
    <div className="grid h-full place-items-center p-10 text-center">
      <div>
        <Simbolo size={72} className="mx-auto text-brass" />
        <h1 className="mt-6 font-display text-[40px] font-normal tracking-tight">Vade Mecum</h1>
        <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-relaxed text-ink-2">
          Escolha uma lei no índice. Na primeira abertura, o texto compilado é baixado do site oficial (Planalto, ALMG ou LegislaBahia) e fica guardado neste
          computador para leitura sem internet.
        </p>
      </div>
    </div>
  );
}

function FormularioLei({ onIncluir, onCancelar }: { onIncluir: (l: LeiCatalogo) => void; onCancelar: () => void }) {
  const [sigla, setSigla] = useState("");
  const [nome, setNome] = useState("");
  const [url, setUrl] = useState("");
  const campo = "w-full rounded-md border border-line bg-paper px-2.5 py-1.5 text-[12.5px] outline-none focus:border-brass";
  return (
    <form className="flex flex-col gap-1.5" onSubmit={(e) => {
      e.preventDefault();
      if (!sigla || !SITE_OFICIAL.test(url)) return;
      onIncluir({ id: `extra-${Date.now()}`, sigla, nome: nome || sigla, grupo: "Minhas leis", url });
    }}>
      <input id="nova-sigla" className={campo} placeholder="Sigla (ex.: Lei 13.140)" value={sigla} onChange={(e) => setSigla(e.target.value)} />
      <input id="novo-nome" className={campo} placeholder="Nome (ex.: Lei de Mediação)" value={nome} onChange={(e) => setNome(e.target.value)} />
      <input id="nova-url" className={campo} placeholder="https://www.planalto.gov.br/ccivil_03/... " value={url} onChange={(e) => setUrl(e.target.value)} />
      <div className="flex gap-1.5">
        <button type="submit" className="flex-1 rounded-md bg-brand py-1.5 text-[12px] font-semibold text-brand-ink">Incluir</button>
        <button type="button" onClick={onCancelar} className="rounded-md border border-line px-3 text-[12px] text-ink-3">Cancelar</button>
      </div>
    </form>
  );
}

type Estado = { fase: "carregando" } | { fase: "vazio" } | { fase: "erro"; msg: string } | { fase: "pronto"; blocos: Bloco[]; quando: number };

function Leitura({ lei, decorar = false, onCorrigirUrl }: { lei: LeiCatalogo; decorar?: boolean; onCorrigirUrl: (id: string, url: string) => void }) {
  const [estado, setEstado] = useState<Estado>({ fase: "carregando" });
  const [mostrarRevogados, setMostrarRevogados] = useState(false);
  const [ocultar, setOcultar] = useState(false);
  const [rodada, setRodada] = useState(0);
  const [busca, setBusca] = useState("");
  const [posicao, setPosicao] = useState(0);
  const [irPara, setIrPara] = useState("");
  const [editandoUrl, setEditandoUrl] = useState(false);
  const corpo = useRef<HTMLDivElement>(null);
  const [marcas, setMarcas] = useState<VmMarca[]>([]);
  const [notas, setNotas] = useState<VmNota[]>([]);
  const [novaNota, setNovaNota] = useState<string | null>(null);
  const [selecao, setSelecao] = useState<{ x: number; y: number; ancora: string; trecho: string } | null>(null);
  useEffect(() => { vmListar(lei.id).then((r) => { setMarcas(r.marcas); setNotas(r.notas); }).catch(() => {}); }, [lei.id]);
  const anot: Anot = {
    marcas, notas, novaNota, setNovaNota,
    removerMarca: async (id) => { await vmDesmarcar(id); setMarcas((l) => l.filter((m) => m.id !== id)); },
    salvarNota: async (n) => {
      const id = await vmSalvarNota({ ...n, lei: lei.id });
      const agora = new Date().toISOString().slice(0, 19).replace("T", " ");
      setNotas((l) => (n.id ? l.map((x) => (x.id === n.id ? { ...x, texto: n.texto, alterado_em: agora } : x)) : [...l, { id, lei: lei.id, ancora: n.ancora, texto: n.texto, alterado_em: agora }]));
    },
    excluirNota: async (id) => { await vmExcluirNota(id); setNotas((l) => l.filter((x) => x.id !== id)); },
  };
  // Ao selecionar um trecho de um artigo, aparece a barrinha de cores e "Anotar"
  function aoSelecionar() {
    const sel = window.getSelection();
    const trecho = sel?.toString().trim() ?? "";
    if (!sel || sel.rangeCount === 0 || trecho.length < 2) return setSelecao(null);
    const no = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
    const sec = no?.closest("section[id]");
    if (!sec) return setSelecao(null);
    const r = sel.getRangeAt(0).getBoundingClientRect();
    setSelecao({ x: r.left + r.width / 2, y: r.top, ancora: sec.id, trecho: trecho.replace(/\s+/g, " ").slice(0, 600) });
  }
  async function marcarSelecao(cor: string) {
    if (!selecao) return;
    try {
      const id = await vmMarcar({ lei: lei.id, ancora: selecao.ancora, trecho: selecao.trecho, cor });
      setMarcas((l) => [...l, { id, lei: lei.id, ancora: selecao.ancora, trecho: selecao.trecho, cor }]);
    } catch (e) {
      avisar(`Não foi possível salvar a marcação: ${e}`);
    }
    window.getSelection()?.removeAllRanges(); setSelecao(null);
  }

  const baixar = useCallback(async () => {
    setEstado({ fase: "carregando" });
    try {
      let html: string;
      if (/\.pdf($|\?)/i.test(lei.url)) {
        // lei publicada só em PDF (ex.: Constituição da Bahia na ALBA): extrai o texto aqui e guarda a cópia
        const { htmlDoPdf } = await import("../leiPdf");
        html = await htmlDoPdf(await invoke<ArrayBuffer>("baixar_pdf_lei", { url: lei.url }));
        await invoke("guardar_lei", { id: lei.id, html });
      } else {
        html = await invoke<string>("baixar_lei", { id: lei.id, url: lei.url });
      }
      const blocos = interpretarLei(html);
      if (!blocos.some((b) => b.tipo === "artigo") && (await usarCopiaDoPrumo())) return;
      setEstado({ fase: "pronto", blocos, quando: Date.now() / 1000 });
    } catch (e) {
      if (!(await usarCopiaDoPrumo())) setEstado({ fase: "erro", msg: String(e) });
    }
  }, [lei.id, lei.url]);

  /** Site oficial fora do ar ou que monta o texto só no navegador: usa a cópia que vem com o Prumo, se houver. */
  async function usarCopiaDoPrumo(): Promise<boolean> {
    try {
      const r = await fetch(`/leis/${lei.id}.html`);
      if (!r.ok) return false;
      const html = await r.text();
      const blocos = interpretarLei(html);
      if (!blocos.some((b) => b.tipo === "artigo")) return false;
      await invoke("guardar_lei", { id: lei.id, html });
      setEstado({ fase: "pronto", blocos, quando: Date.now() / 1000 });
      return true;
    } catch {
      return false;
    }
  }

  useEffect(() => {
    invoke<[string, number] | null>("lei_em_cache", { id: lei.id })
      .then((c) => {
        const blocos = c ? interpretarLei(c[0]) : [];
        // cópia guardada sem nenhum artigo (página do site salva sem o texto da lei) não serve: baixa de novo
        if (c && blocos.some((b) => b.tipo === "artigo")) setEstado({ fase: "pronto", blocos, quando: c[1] });
        else baixar();
      })
      .catch((e) => setEstado({ fase: "erro", msg: String(e) }));
  }, [lei.id, baixar]);

  const termo = semAcento(busca.trim());
  const achados = useMemo(() => {
    if (estado.fase !== "pronto" || termo.length < 3) return [];
    return estado.blocos.flatMap((b) =>
      b.tipo === "artigo" && b.linhas.some((l) => l.some((t) => (mostrarRevogados || !t.revogado) && semAcento(t.texto).includes(termo))) ? [b.ancora] : [],
    );
  }, [estado, termo, mostrarRevogados]);

  useEffect(() => setPosicao(0), [termo]);
  useEffect(() => {
    if (achados.length) document.getElementById(achados[posicao])?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [achados, posicao]);

  function irParaArtigo(e: React.FormEvent) {
    e.preventDefault();
    const n = irPara.trim().replace(/[ºo°.\s]/g, "").toUpperCase();
    if (!n) return;
    document.getElementById(`art${n}`)?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  const sumario = estado.fase === "pronto" ? estado.blocos.filter((b) => b.tipo === "divisao" && b.nivel <= 3) : [];
  // Sumário da lei: arrastar a borda muda a largura; o botão recolhe. Fica lembrado.
  const [larguraSum, setLarguraSum] = useState<number>(() => ler("vademecum.sumario.largura", 240));
  const [sumRecolhido, setSumRecolhido] = useState<boolean>(() => ler("vademecum.sumario.recolhido", false));
  const navSum = useRef<HTMLElement>(null);
  function arrastarSumario(ev: React.PointerEvent) {
    ev.preventDefault();
    const inicio = navSum.current?.getBoundingClientRect().left ?? 0;
    const medir = (e: PointerEvent) => Math.min(480, Math.max(140, e.clientX - inicio));
    const mover = (e: PointerEvent) => setLarguraSum(medir(e));
    const soltar = (e: PointerEvent) => {
      window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar);
      gravar("vademecum.sumario.largura", medir(e));
    };
    window.addEventListener("pointermove", mover); window.addEventListener("pointerup", soltar);
  }
  const alternarSumario = () => setSumRecolhido((r) => { gravar("vademecum.sumario.recolhido", !r); return !r; });

  return (
    <div className="flex h-full flex-col">
      {/* @container: quem manda é a largura do quadro, não a da janela. Estreito: botões só com o ícone, e o nome da lei cabe. Só no cabeçalho: o menu de seleção (fixed) fica fora */}
      <div className="@container shrink-0">
      <header className="border-b border-line bg-paper/95 px-8 py-3.5 backdrop-blur @max-[700px]:px-4 @max-[700px]:py-2.5">
        <div className="flex items-center gap-3 @max-[700px]:gap-1.5">
          <div className="min-w-0 flex-1">
            <div title={decorar ? undefined : lei.nome} className="truncate font-display text-[20px] @max-[700px]:text-[18px]">{decorar ? numeroDaLei(lei) : lei.nome}</div>
            <div className="truncate text-[11.5px] text-ink-3">
              {estado.fase === "pronto"
                ? `Texto compilado do ${fonte(lei.url)} · cópia local de ${new Date(estado.quando * 1000).toLocaleDateString("pt-BR")}`
                : lei.url}
            </div>
          </div>
          <button onClick={() => setMostrarRevogados((m) => !m)} title={mostrarRevogados ? "Esconder o texto revogado (riscado)" : "Mostrar o texto revogado (riscado)"}
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-line px-2.5 text-[12px] text-ink-2 hover:border-brass">
            {mostrarRevogados ? <EyeOff size={13} /> : <Eye size={13} />} <span className="@max-[700px]:sr-only">{mostrarRevogados ? "Esconder revogados" : "Mostrar revogados"}</span>
          </button>
          <button onClick={baixar} title={`Atualizar do ${fonte(lei.url)}: baixar de novo o texto`}
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-line px-2.5 text-[12px] text-ink-2 hover:border-brass">
            <RefreshCw size={13} /> <span className="@max-[700px]:sr-only">Atualizar do {fonte(lei.url)}</span>
          </button>
          <button onClick={() => setEditandoUrl((v) => !v)} title="Corrigir o endereço da lei"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line text-ink-3 hover:border-brass hover:text-ink">
            <Pencil size={13} />
          </button>
        </div>
        {editandoUrl && (
          <form className="mt-2.5 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget).get("url") as string;
            if (SITE_OFICIAL.test(v)) { onCorrigirUrl(lei.id, v); setEditandoUrl(false); }
          }}>
            <input name="url" id="corrigir-url" defaultValue={lei.url} className="flex-1 rounded-md border border-line bg-surface px-3 py-1.5 text-[12.5px] outline-none focus:border-brass" />
            <button className="rounded-md bg-brand px-3 text-[12px] font-semibold text-brand-ink">Salvar e baixar</button>
          </form>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 @max-[700px]:mt-2">
          <label className="relative min-w-[260px] flex-1 @max-[700px]:min-w-[150px]">
            <Search size={13} className="absolute left-2.5 top-2.5 text-ink-3" />
            <input id="busca-texto" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar nesta lei (3 letras ou mais)"
              className="w-full rounded-md border border-line bg-surface py-2 pl-8 pr-8 text-[13px] outline-none focus:border-brass" />
            {busca && <button onClick={() => setBusca("")} className="absolute right-2 top-2 text-ink-3" aria-label="Limpar busca"><X size={14} /></button>}
          </label>
          {termo.length >= 3 && (
            <span className="flex items-center gap-1 text-[12px] text-ink-3">
              <span className="num">{achados.length ? `${posicao + 1} de ${achados.length} artigos` : "Nenhum artigo"}</span>
              <button disabled={!achados.length} onClick={() => setPosicao((p) => (p - 1 + achados.length) % achados.length)} className="grid h-7 w-7 place-items-center rounded-md border border-line disabled:opacity-40" aria-label="Anterior"><ChevronUp size={14} /></button>
              <button disabled={!achados.length} onClick={() => setPosicao((p) => (p + 1) % achados.length)} className="grid h-7 w-7 place-items-center rounded-md border border-line disabled:opacity-40" aria-label="Próximo"><ChevronDown size={14} /></button>
            </span>
          )}
          <button onClick={() => { setOcultar((o) => !o); setRodada((r) => r + 1); }}
            title="Esconde prazos, quóruns, frações, penas e palavras de exceção. Clique na lacuna para conferir."
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12.5px] ${ocultar ? "border-brass bg-brass/15 font-semibold text-ink" : "border-line text-ink-2 hover:border-brass"}`}>
            <EyeOff size={13} /> <span className="@max-[700px]:sr-only">Ocultação FGV</span>
          </button>
          {ocultar && <button onClick={() => setRodada((r) => r + 1)} className="text-[12px] text-ink-3 hover:text-ink">esconder de novo</button>}
          <form onSubmit={irParaArtigo} className="flex items-center gap-1.5">
            <span className="text-[12px] text-ink-3"><span className="@max-[700px]:hidden">Ir para o </span>art.</span>
            <input id="ir-artigo" value={irPara} onChange={(e) => setIrPara(e.target.value)} placeholder="5, 28-A"
              className="w-20 rounded-md border border-line bg-surface px-2 py-1.5 text-[12.5px] outline-none focus:border-brass" />
          </form>
        </div>
      </header>
      </div>

      <div className="flex min-h-0 flex-1">
        {sumario.length > 0 && sumRecolhido && (
          <button onClick={alternarSumario} title="Mostrar o sumário" aria-label="Expandir sumário"
            className="flex w-8 shrink-0 flex-col items-center gap-2 border-r border-line pt-4 text-ink-3 hover:text-ink">
            <PanelLeftOpen size={15} />
            <span className="text-[11px] [writing-mode:vertical-rl]">Sumário</span>
          </button>
        )}
        {sumario.length > 0 && !sumRecolhido && (
          <nav ref={navSum} style={{ width: larguraSum }} className="relative shrink-0 overflow-y-auto border-r border-line px-4 py-6">
            <div onPointerDown={arrastarSumario} title="Arraste para mudar a largura"
              className="absolute right-0 top-0 z-10 h-full w-1.5 cursor-col-resize hover:bg-brass/30" />
            <div className="mb-2 flex items-center">
              <span className="eyebrow flex-1">Sumário</span>
              <button onClick={alternarSumario} title="Recolher o sumário" aria-label="Recolher sumário"
                className="grid h-6 w-6 place-items-center rounded text-ink-3 hover:bg-sunken hover:text-ink"><PanelLeftClose size={14} /></button>
            </div>
            {sumario.map((d) => d.tipo === "divisao" && (
              <button key={d.ancora} onClick={() => document.getElementById(d.ancora)?.scrollIntoView({ block: "start" })}
                className={`block w-full py-1 text-left text-[12px] leading-snug text-ink-2 hover:text-ink ${d.nivel === 3 ? "pl-3 text-ink-3" : "font-medium"}`}>
                {d.rotulo}{d.nome ? ` · ${d.nome}` : ""}
              </button>
            ))}
          </nav>
        )}
        <div ref={corpo} className="min-w-0 flex-1 overflow-y-auto">
          {selecao && (
            <div className="fixed z-50 flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-md border border-line bg-surface px-1.5 py-1 shadow-lg"
              style={{ left: selecao.x, top: selecao.y - 6 }} onMouseDown={(e) => e.preventDefault()}>
              {Object.entries(COR_VM).map(([c, fundo]) => (
                <button key={c} onClick={() => marcarSelecao(c)} title={`Marcar em ${c}`} className="h-5 w-5 rounded-full border border-line" style={{ background: fundo.replace(/[\d.]+\)$/, "0.9)") }} />
              ))}
              <button onClick={() => { setNovaNota(selecao.ancora); setSelecao(null); }} className="ml-1 rounded px-1.5 text-[12px] text-ink-2 hover:bg-sunken">✎ Anotar</button>
            </div>
          )}
          {estado.fase === "carregando" && <Aviso icone={<Download size={18} />} texto={`Baixando o texto compilado do ${fonte(lei.url)}…`} />}
          {estado.fase === "erro" && (
            <Aviso icone={<BookOpen size={18} />} texto={`Não foi possível abrir esta lei: ${estado.msg}. Confira o endereço no lápis acima e tente de novo.`} />
          )}
          {estado.fase === "pronto" && (
            <Anotacoes.Provider value={anot}>
            <Ocultar.Provider value={ocultar}>
              <article key={rodada} onMouseUp={aoSelecionar} className="mx-auto max-w-[760px] px-[clamp(20px,5%,40px)] pb-24 pt-8 font-display text-[17.5px] leading-[1.75] text-ink">
                {estado.blocos.map((b, i) => <BlocoLei key={i} b={b} mostrarRevogados={mostrarRevogados} termo={termo} />)}
              </article>
            </Ocultar.Provider>
            </Anotacoes.Provider>
          )}
        </div>
      </div>
    </div>
  );
}

function Aviso({ icone, texto }: { icone: React.ReactNode; texto: string }) {
  return <div className="flex items-center justify-center gap-2.5 p-16 text-[14px] text-ink-2"><span className="text-brass">{icone}</span>{texto}</div>;
}

function BlocoLei({ b, mostrarRevogados, termo }: { b: Bloco; mostrarRevogados: boolean; termo: string }) {
  if (b.tipo === "divisao") {
    const grande = b.nivel <= 2;
    return (
      <div id={b.ancora} className={`scroll-mt-4 text-center ${grande ? "mb-6 mt-14" : "mb-4 mt-10"}`}>
        <div className={`font-sans font-semibold uppercase tracking-[0.18em] text-brass ${grande ? "text-[12.5px]" : "text-[11px]"}`}>{b.rotulo}</div>
        {b.nome && <div className={`mt-1 ${grande ? "text-[22px]" : "text-[18px] italic"}`}>{b.nome}</div>}
      </div>
    );
  }
  const linhas = b.linhas
    .map((l) => l.filter((t) => mostrarRevogados || !t.revogado))
    .filter((l) => l.length);
  if (!linhas.length) return null;
  if (b.tipo === "cabecalho") {
    return <div className="mb-8 text-center text-[15px] text-ink-2">{linhas.map((l, i) => <p key={i} className="mb-1.5">{l.map((t, j) => <TrechoLei key={j} t={t} termo={termo} />)}</p>)}</div>;
  }
  return (
    <Artigo.Provider value={b.ancora}>
    <section id={b.ancora} className="mb-5 scroll-mt-4" style={{ contentVisibility: "auto", containIntrinsicSize: "auto 140px" }}>
      {linhas.map((l, i) => (
        <p key={i} className={i === 0 ? "" : `mt-1.5 ${/^[IVXLC]+\s*[-–]/.test(l[0]?.texto ?? "") ? "pl-6" : /^[a-z]\)/.test(l[0]?.texto ?? "") ? "pl-12" : "pl-0"}`}>
          {l.map((t, j) => <TrechoLei key={j} t={t} termo={termo} destacarArtigo={i === 0 && j === 0} />)}
        </p>
      ))}
      <NotasDoArtigo ancora={b.ancora} />
    </section>
    </Artigo.Provider>
  );
}

/** Texto com notas de alteração discretas, revogados riscados e o termo buscado marcado. */
function TrechoLei({ t, termo, destacarArtigo = false }: { t: Trecho; termo: string; destacarArtigo?: boolean }) {
  const ocultar = useContext(Ocultar) && !t.revogado;
  const anot = useContext(Anotacoes);
  const ancora = useContext(Artigo);
  const doArtigo = anot?.marcas.filter((m) => m.ancora === ancora) ?? [];
  const partes: { s: string; nota: boolean }[] = [];
  let ultimo = 0;
  for (const m of t.texto.matchAll(RE_NOTA)) {
    if (m.index! > ultimo) partes.push({ s: t.texto.slice(ultimo, m.index), nota: false });
    partes.push({ s: m[0], nota: true });
    ultimo = m.index! + m[0].length;
  }
  if (ultimo < t.texto.length) partes.push({ s: t.texto.slice(ultimo), nota: false });
  return (
    <span className={t.revogado ? "text-ink-3 line-through decoration-ink-3/60" : ""}>
      {partes.map((p, i) =>
        p.nota ? (
          <span key={i} className="font-sans text-[11.5px] not-italic text-ink-3"> {p.s} </span>
        ) : (
          <Fragment key={i}>{doArtigo.length
            ? <Realce s={p.s} marcas={doArtigo} onRemover={anot!.removerMarca} simples={(x) => (ocultar ? <ComLacunas s={x} /> : x)} />
            : ocultar ? <ComLacunas s={p.s} /> : marcar(p.s, termo, destacarArtigo && i === 0)}</Fragment>
        ),
      )}
    </span>
  );
}

function marcar(s: string, termo: string, destacarArtigo: boolean): React.ReactNode {
  let conteudo: React.ReactNode = s;
  if (termo.length >= 3) {
    const base = semAcento(s);
    const pedacos: React.ReactNode[] = [];
    let i = 0;
    let k = base.indexOf(termo);
    while (k !== -1) {
      pedacos.push(s.slice(i, k), <mark key={k} className="rounded-sm bg-brass/25 px-0.5 text-ink">{s.slice(k, k + termo.length)}</mark>);
      i = k + termo.length;
      k = base.indexOf(termo, i);
    }
    pedacos.push(s.slice(i));
    conteudo = pedacos;
  }
  if (destacarArtigo) {
    const m = typeof conteudo === "string" ? conteudo.match(/^(Art\.\s*[\d.]+\s*[º°o]?(?:-[A-Z]+)?\.?)/) : null;
    if (m) return <><strong className="font-semibold">{m[1]}</strong>{(conteudo as string).slice(m[1].length)}</>;
  }
  return conteudo;
}

function ComLacunas({ s }: { s: string }) {
  return <>{lacunas(s).map((p, i) => (p.oculto ? <Lacuna key={i} s={p.s} /> : <Fragment key={i}>{p.s}</Fragment>))}</>;
}

/** Lacuna: mostra só o espaço; um clique revela (evocar antes de conferir). */
function Lacuna({ s }: { s: string }) {
  const [visto, setVisto] = useState(false);
  return visto
    ? <span className="rounded-sm bg-q4/15 px-0.5 font-medium text-ink">{s}</span>
    : <button onClick={() => setVisto(true)} title="Clique para revelar"
        className="mx-0.5 inline-block translate-y-[3px] rounded-sm border-b-2 border-brass bg-brass/15 align-baseline"
        style={{ width: `${Math.max(2.5, Math.min(14, s.length * 0.55))}em`, height: "1.05em" }} aria-label="Lacuna: clique para revelar" />;
}

/** Pinta os trechos marcados (pelo texto selecionado). Clique numa marcação para removê-la. */
function Realce({ s, marcas, onRemover, simples = (x) => x }: { s: string; marcas: VmMarca[]; onRemover: (id: number) => void; simples?: (x: string) => React.ReactNode }) {
  const faixas: { a: number; b: number; m: VmMarca }[] = [];
  for (const m of marcas) {
    for (const [a, b] of faixasDaMarca(s, m.trecho))
      if (!faixas.some((f) => a < f.b && b > f.a)) faixas.push({ a, b, m });
  }
  if (!faixas.length) return <>{simples(s)}</>;
  faixas.sort((x, y) => x.a - y.a);
  const out: React.ReactNode[] = [];
  let i = 0;
  for (const f of faixas) {
    out.push(<Fragment key={`t${i}`}>{simples(s.slice(i, f.a))}</Fragment>);
    out.push(<mark key={f.a} title="Clique para remover a marcação" onClick={() => onRemover(f.m.id)}
      className="cursor-pointer rounded-sm px-0.5 text-ink" style={{ background: COR_VM[f.m.cor] }}>{s.slice(f.a, f.b)}</mark>);
    i = f.b;
  }
  out.push(<Fragment key="fim">{simples(s.slice(i))}</Fragment>);
  return <>{out}</>;
}

/**
 * Onde o trecho marcado cai neste pedaço de texto. A seleção pode atravessar linhas, incisos e
 * notas do Planalto, então vale também o pedaço inteiro dentro dela, o começo ou o fim.
 */
export function faixasDaMarca(s: string, trechoBruto: string): [number, number][] {
  const t = trechoBruto.replace(/\s+/g, " ").trim();
  if (t.length < 2) return [];
  const out: [number, number][] = [];
  for (let k = s.indexOf(t); k !== -1; k = s.indexOf(t, k + t.length)) out.push([k, k + t.length]);
  if (out.length) return out;
  const nucleo = s.trim();
  if (nucleo.length >= 2 && t.includes(nucleo)) { const k = s.indexOf(nucleo); return [[k, k + nucleo.length]]; }
  // fim deste pedaço = começo da seleção
  for (let n = Math.min(s.length, t.length - 1); n >= 3; n--) if (s.endsWith(t.slice(0, n))) return [[s.length - n, s.length]];
  // começo deste pedaço = fim da seleção
  for (let n = Math.min(s.length, t.length - 1); n >= 3; n--) if (s.startsWith(t.slice(t.length - n))) return [[0, n]];
  return [];
}

/** Anotações do artigo, logo abaixo dele: criar, editar e excluir. */
function NotasDoArtigo({ ancora }: { ancora: string }) {
  const anot = useContext(Anotacoes);
  if (!anot) return null;
  const minhas = anot.notas.filter((n) => n.ancora === ancora);
  const criando = anot.novaNota === ancora;
  if (!minhas.length && !criando) return null;
  return (
    <div className="mt-2 flex flex-col gap-2 font-sans">
      {minhas.map((n) => <NotaVm key={n.id} nota={n} onSalvar={(texto) => anot.salvarNota({ id: n.id, ancora, texto })} onExcluir={() => anot.excluirNota(n.id)} />)}
      {criando && <NotaVm nota={null} onSalvar={async (texto) => { await anot.salvarNota({ ancora, texto }); anot.setNovaNota(null); }} onExcluir={() => anot.setNovaNota(null)} />}
    </div>
  );
}

function NotaVm({ nota, onSalvar, onExcluir }: { nota: VmNota | null; onSalvar: (t: string) => Promise<void> | void; onExcluir: () => void }) {
  const [editando, setEditando] = useState(!nota);
  const [texto, setTexto] = useState(nota?.texto ?? "");
  const [confirmar, setConfirmar] = useState(false);
  return (
    <div className="rounded-md border-l-2 border-brass bg-brass/10 px-3 py-2 text-[13.5px]">
      {editando ? (
        <>
          <textarea autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} placeholder="Sua anotação sobre este artigo…"
            className="w-full resize-y rounded border border-line bg-paper p-2 leading-relaxed outline-none focus:border-brass" />
          <div className="mt-1.5 flex justify-end gap-2 text-[12px]">
            <button onClick={() => (nota ? (setTexto(nota.texto), setEditando(false)) : onExcluir())} className="text-ink-3 hover:text-ink">Cancelar</button>
            <button disabled={!texto.trim()} onClick={async () => { await onSalvar(texto.trim()); setEditando(false); }}
              className="rounded bg-brand px-2.5 py-1 font-semibold text-brand-ink disabled:opacity-40">Salvar</button>
          </div>
        </>
      ) : (
        <>
          <p className="whitespace-pre-wrap leading-relaxed">{nota!.texto}</p>
          <div className="mt-1 flex items-center gap-3 text-[11.5px] text-ink-3">
            <span>{nota!.alterado_em.slice(0, 10).split("-").reverse().join("/")}</span>
            <button onClick={() => setEditando(true)} className="hover:text-ink">Editar</button>
            {confirmar ? <button onClick={onExcluir} className="text-q1">Confirmar exclusão</button>
              : <button onClick={() => setConfirmar(true)} className="hover:text-q1">Excluir</button>}
          </div>
        </>
      )}
    </div>
  );
}
