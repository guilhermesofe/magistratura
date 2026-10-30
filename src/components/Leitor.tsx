import { BotoesPaineis, Quadro, alternar, grade, type IdPainel } from "./TelaDividida";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { BookA, Eraser, PanelRightClose, PanelRightOpen, MoveUpRight, ExternalLink, Highlighter, Lightbulb, Minus, Plus, Sparkles, StickyNote, Trash2, X } from "lucide-react";
import type { Arquivo, Marcacao, NotaPdf } from "../db";
import { excluirMarcacao, excluirNotaPdf, extrasDoItem, listarMarcacoes, listarNotasPdf, salvarMarcacao, salvarNotaPdf } from "../db";
import { ancorar, type Ancora, type PaginaTexto } from "../ancoras";
import { MATERIAL } from "../materiais";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ZOOM = [0.6, 0.8, 1, 1.25, 1.5, 2];

/** Cores do marca-texto (com transparência, para o texto continuar legível por baixo). */
const CORES: Record<string, { nome: string; fundo: string }> = {
  amarelo: { nome: "Amarelo", fundo: "rgba(255, 221, 0, 0.42)" },
  verde: { nome: "Verde", fundo: "rgba(80, 220, 100, 0.38)" },
  rosa: { nome: "Rosa", fundo: "rgba(255, 105, 180, 0.36)" },
  azul: { nome: "Azul", fundo: "rgba(80, 170, 255, 0.36)" },
};
type Ferramenta = { tipo: "nenhuma" } | { tipo: "marcar"; cor: string } | { tipo: "apagar" } | { tipo: "nota" } | { tipo: "seta" };
/** Setas ficam na tabela de marcações com cor "seta": (x, y) é a ponta de saída e (w, h) o deslocamento até a ponta da flecha. */
const SETA = "seta";

const ESTILO_EXTRA = {
  curiosidade: { rotulo: "Curiosidade", Icone: Lightbulb, cor: "border-brass bg-brass/10" },
  mnemonico: { rotulo: "Mnemônico", Icone: Sparkles, cor: "border-q4 bg-q4/10" },
  termo: { rotulo: "Termo", Icone: BookA, cor: "border-ink-3 bg-sunken" },
} as const;

/**
 * Leitor embutido: renderiza cada página só quando ela entra na tela.
 * Abre num portal no <body> para cobrir a janela inteira, mesmo quando chamado
 * de dentro de um elemento animado (que prenderia o position: fixed).
 */
export default function Leitor({ arquivo, titulo, carregar, onAbrirFora, onFechar }: {
  arquivo: Arquivo;
  titulo: string;
  carregar: () => Promise<ArrayBuffer>;
  onAbrirFora: () => void;
  onFechar: () => void;
}) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [nivel, setNivel] = useState(2);
  // Termos e curiosidades ao lado da página: em cartões ou recolhidos em ícones (preferência lembrada)
  const [recolhidos, setRecolhidos] = useState(() => { try { return localStorage.getItem("leitor.extras") === "recolhidos"; } catch { return false; } });
  function alternarExtras() {
    setRecolhidos((r) => { try { localStorage.setItem("leitor.extras", r ? "abertos" : "recolhidos"); } catch { /* sem armazenamento */ } return !r; });
  }
  const [pagina, setPagina] = useState(1);
  const rolagem = useRef<HTMLDivElement>(null);
  const [marcas, setMarcas] = useState<Marcacao[]>([]);
  const [ferramenta, setFerramenta] = useState<Ferramenta>({ tipo: "nenhuma" });
  // Tela dividida: Vade Mecum, G7, Dizer o Direito e Qconcursos ao lado da apostila (até 4 quadros)
  const [paineis, setPaineis] = useState<IdPainel[]>([]);
  const alternarPainel = (p: IdPainel) => setPaineis((l) => alternar(l, p));

  // Marcações salvas deste arquivo (reaparecem toda vez que ele for aberto)
  useEffect(() => {
    listarMarcacoes(arquivo.arquivo).then(setMarcas).catch(() => setMarcas([]));
  }, [arquivo.arquivo]);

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
  const [ancoras, setAncoras] = useState<Ancora[]>([]);
  useEffect(() => {
    listarNotasPdf(arquivo.arquivo).then(setNotas).catch(() => setNotas([]));
  }, [arquivo.arquivo]);
  async function gravarNota(n: { id?: number; pagina: number; x: number; y: number; texto: string }) {
    const id = await salvarNotaPdf({ ...n, arquivo: arquivo.arquivo });
    const agora = new Date().toISOString().slice(0, 19).replace("T", " ");
    setNotas((l) => (n.id ? l.map((x) => (x.id === n.id ? { ...x, texto: n.texto, alterado_em: agora } : x)) : [...l, { ...n, id, arquivo: arquivo.arquivo, alterado_em: agora }]));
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
      const extras = await extrasDoItem(arquivo.item_id);
      if (!extras.length) return;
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
      if (vivo) setAncoras(ancorar(paginas, extras));
    })().catch(() => {});
    return () => { vivo = false; };
  }, [doc, arquivo.item_id]);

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
      if (ev.key === "Escape") onFechar();
      if (ev.key === "F2") { ev.preventDefault(); alternarPainel("vademecum"); }
      // Setas ← → trocam de página (fora de campos de texto)
      const alvo = ev.target as HTMLElement;
      if (!/INPUT|TEXTAREA/.test(alvo.tagName) && !alvo.isContentEditable && !alvo.closest?.("[data-quadro]") && (ev.key === "ArrowRight" || ev.key === "ArrowLeft")) {
        ev.preventDefault();
        irPara(paginaAtual.current + (ev.key === "ArrowRight" ? 1 : -1));
      }
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === "=" || ev.key === "+")) { ev.preventDefault(); setNivel((n) => Math.min(ZOOM.length - 1, n + 1)); }
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "-") { ev.preventDefault(); setNivel((n) => Math.max(0, n - 1)); }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onFechar]);

  const escala = ZOOM[nivel];

  return createPortal(
    <div data-leitor className="fixed inset-0 z-50 flex flex-col bg-sunken" role="dialog" aria-modal="true" aria-label={`${MATERIAL[arquivo.tipo].rotulo}: ${titulo}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-paper px-5 py-3">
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
                aria-label={`Marca-texto ${c.nome}`} title={c.nome}
                className={`h-6 w-6 rounded-full border-2 ${ativa ? "border-ink" : "border-transparent"}`}
                style={{ background: c.fundo.replace(/[\d.]+\)$/, "0.9)") }} />
            );
          })}
          <button onClick={() => setFerramenta(ferramenta.tipo === "apagar" ? { tipo: "nenhuma" } : { tipo: "apagar" })}
            aria-label="Apagar marcação" title="Borracha: clique numa marcação para apagar"
            className={`grid h-6 w-6 place-items-center rounded ${ferramenta.tipo === "apagar" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>
            <Eraser size={13} />
          </button>
          <button onClick={() => setFerramenta(ferramenta.tipo === "seta" ? { tipo: "nenhuma" } : { tipo: "seta" })}
            aria-label="Desenhar seta" title="Seta: arraste do ponto de saída até onde a flecha deve apontar"
            className={`grid h-6 w-6 place-items-center rounded ${ferramenta.tipo === "seta" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>
            <MoveUpRight size={13} />
          </button>
          <button onClick={() => setFerramenta(ferramenta.tipo === "nota" ? { tipo: "nenhuma" } : { tipo: "nota" })}
            aria-label="Anotar na página" title="Anotação: clique no ponto da página onde quer escrever"
            className={`grid h-6 w-6 place-items-center rounded ${ferramenta.tipo === "nota" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>
            <StickyNote size={13} />
          </button>
        </div>
        {ancoras.length > 0 && (
          <button onClick={alternarExtras} title={recolhidos ? "Mostrar termos e curiosidades em cartões" : "Recolher termos e curiosidades em ícones"}
            className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
            {recolhidos ? <PanelRightOpen size={13} /> : <PanelRightClose size={13} />} Termos
          </button>
        )}
        <BotoesPaineis abertos={paineis} onAlternar={alternarPainel} />
        <button onClick={onAbrirFora} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
          <ExternalLink size={13} /> Abrir fora
        </button>
        <button onClick={onFechar} className="grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:bg-line/60 hover:text-ink" aria-label="Fechar leitor">
          <X size={17} />
        </button>
      </div>

      <div className="grid min-h-0 flex-1 gap-px bg-line" style={grade(paineis.length + 1)}>
      <div className="flex min-h-0 min-w-0 flex-col bg-sunken" style={paineis.length === 2 ? { gridRow: "1 / span 2" } : undefined}>
      {paginasMarcadas.length > 0 && (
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
      <div ref={rolagem} className="flex-1 overflow-auto">
        {erro && <p className="p-8 text-center text-[13px] text-q1">Não foi possível abrir o PDF: {erro}</p>}
        {!doc && !erro && <p className="p-8 text-center text-[13px] text-ink-3">Abrindo…</p>}
        {doc && (
          <div className={`flex w-max min-w-full flex-col items-center gap-4 px-4 py-6 ${ancoras.length ? (recolhidos ? "lg:pr-[52px]" : "lg:pr-[300px]") : ""}`}>
            {Array.from({ length: doc.numPages }, (_, i) => (
              <Pagina key={i} doc={doc} numero={i + 1} escala={escala} raiz={rolagem} onVisivel={setPagina}
                marcas={marcas.filter((m) => m.pagina === i + 1)} ferramenta={ferramenta} onMarcar={marcar} onApagar={apagar}
                notas={notas.filter((n) => n.pagina === i + 1)} onNota={gravarNota} onApagarNota={apagarNota}
                ancoras={ancoras.filter((a) => a.pagina === i + 1)} recolhidos={recolhidos} />
            ))}
          </div>
        )}
      </div>
      </div>
      {paineis.map((p) => <Quadro key={p} id={p} itemId={arquivo.item_id} onFechar={() => alternarPainel(p)} />)}
      </div>
    </div>,
    document.body,
  );
}

function Pagina({ doc, numero, escala, raiz, onVisivel, marcas, ferramenta, onMarcar, onApagar, notas, onNota, onApagarNota, ancoras, recolhidos }: {
  doc: PDFDocumentProxy;
  numero: number;
  escala: number;
  raiz: React.RefObject<HTMLDivElement | null>;
  onVisivel: (n: number) => void;
  marcas: Marcacao[];
  ferramenta: Ferramenta;
  onMarcar: (m: Omit<Marcacao, "id" | "arquivo">) => void;
  onApagar: (id: number) => void;
  notas: NotaPdf[];
  onNota: (n: { id?: number; pagina: number; x: number; y: number; texto: string }) => Promise<void>;
  onApagarNota: (id: number) => void;
  ancoras: Ancora[];
  recolhidos: boolean;
}) {
  const [rascunho, setRascunho] = useState<{ x: number; y: number } | null>(null);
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
      className={`relative shrink-0 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] ${ferramenta.tipo === "marcar" || ferramenta.tipo === "seta" ? "cursor-crosshair select-none" : ferramenta.tipo === "nota" ? "cursor-copy" : ""}`}
      onPointerDown={(ev) => {
        if (ferramenta.tipo === "nota" && ev.target === ev.currentTarget || (ferramenta.tipo === "nota" && (ev.target as HTMLElement).tagName === "CANVAS")) {
          const p = relativo(ev); setRascunho({ x: p.x, y: p.y }); return;
        }
        if (ferramenta.tipo !== "marcar" && ferramenta.tipo !== "seta") return;
        ev.currentTarget.setPointerCapture(ev.pointerId);
        const p = relativo(ev); setArraste({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
      }}
      onPointerMove={(ev) => { if (arraste) { const p = relativo(ev); setArraste({ ...arraste, x1: p.x, y1: p.y }); } }}
      onPointerUp={() => {
        if (ret && ferramenta.tipo === "marcar" && ret.w > 0.005 && ret.h > 0.004) onMarcar({ pagina: numero, ...ret, cor: ferramenta.cor });
        if (arraste && ferramenta.tipo === "seta" && Math.hypot(arraste.x1 - arraste.x0, arraste.y1 - arraste.y0) > 0.015)
          onMarcar({ pagina: numero, x: arraste.x0, y: arraste.y0, w: arraste.x1 - arraste.x0, h: arraste.y1 - arraste.y0, cor: SETA });
        setArraste(null);
      }}
      style={tamanho ? { width: tamanho.w, aspectRatio: `${tamanho.w} / ${tamanho.h}` } : { width: 600, height: 800 }}
    >
      {perto && <canvas ref={tela} className="block h-full w-full" />}
      <Setas setas={[...marcas.filter((m) => m.cor === SETA), ...(arraste && ferramenta.tipo === "seta" ? [{ id: -1, arquivo: "", pagina: numero, x: arraste.x0, y: arraste.y0, w: arraste.x1 - arraste.x0, h: arraste.y1 - arraste.y0, cor: SETA }] : [])]}
        apagando={ferramenta.tipo === "apagar"} onApagar={onApagar} />
      {marcas.filter((m) => m.cor !== SETA).map((m) => (
        <div key={m.id} onClick={() => ferramenta.tipo === "apagar" && onApagar(m.id)}
          className={`absolute rounded-[2px] mix-blend-multiply ${ferramenta.tipo === "apagar" ? "cursor-pointer hover:outline hover:outline-2 hover:outline-q1" : "pointer-events-none"}`}
          style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%`, background: CORES[m.cor]?.fundo }} />
      ))}
      {notas.map((n) => <NotaNaPagina key={n.id} nota={n} onSalvar={(texto) => onNota({ ...n, texto })} onApagar={() => onApagarNota(n.id)} />)}
      {rascunho && (
        <NotaNaPagina nota={{ id: 0, arquivo: "", pagina: numero, x: rascunho.x, y: rascunho.y, texto: "", alterado_em: "" }} novo
          onSalvar={async (texto) => { await onNota({ pagina: numero, x: rascunho.x, y: rascunho.y, texto }); setRascunho(null); }}
          onApagar={() => setRascunho(null)} />
      )}
      {espalhar(ancoras, tamanho ? 74 / tamanho.h : 0.08).map((a, k) => <CaixaExtra key={k} ancora={a} recolhida={recolhidos} />)}
      {ret && ferramenta.tipo === "marcar" && (
        <div className="pointer-events-none absolute mix-blend-multiply"
          style={{ left: `${ret.x * 100}%`, top: `${ret.y * 100}%`, width: `${ret.w * 100}%`, height: `${ret.h * 100}%`, background: CORES[ferramenta.cor].fundo }} />
      )}
    </div>
  );
}

/** Setas desenhadas sobre a página (em %, acompanham o zoom). Com a borracha, clique numa seta para apagar. */
function Setas({ setas, apagando, onApagar }: { setas: Marcacao[]; apagando: boolean; onApagar: (id: number) => void }) {
  if (!setas.length) return null;
  const pct = (v: number) => `${v * 100}%`;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <marker id="ponta-seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#c0392b" />
        </marker>
      </defs>
      {setas.map((m) => (
        <line key={m.id} x1={pct(m.x)} y1={pct(m.y)} x2={pct(m.x + m.w)} y2={pct(m.y + m.h)}
          stroke="#c0392b" strokeWidth={3} strokeLinecap="round" markerEnd="url(#ponta-seta)" opacity={m.id < 0 ? 0.6 : 0.9}
          className={apagando && m.id > 0 ? "pointer-events-auto cursor-pointer hover:opacity-50" : ""}
          onClick={() => apagando && m.id > 0 && onApagar(m.id)} />
      ))}
    </svg>
  );
}

/** Anotação presa a um ponto da página: ícone que abre para ler, editar ou excluir. Salva no banco. */
function NotaNaPagina({ nota, novo = false, onSalvar, onApagar }: { nota: NotaPdf; novo?: boolean; onSalvar: (t: string) => Promise<void> | void; onApagar: () => void }) {
  const [aberta, setAberta] = useState(novo);
  const [texto, setTexto] = useState(nota.texto);
  const [confirmar, setConfirmar] = useState(false);
  return (
    <div className="absolute z-20" style={{ left: `${nota.x * 100}%`, top: `${nota.y * 100}%` }} onPointerDown={(e) => e.stopPropagation()}>
      <button onClick={() => setAberta((a) => !a)} title={nota.texto || "Nova anotação"} aria-label="Anotação"
        className="-translate-x-1/2 -translate-y-1/2 grid h-6 w-6 place-items-center rounded-full border border-brass bg-brass text-white shadow">
        <StickyNote size={12} />
      </button>
      {aberta && (
        <div className="surgir absolute left-3 top-3 w-[280px] rounded-md border border-line bg-surface p-3 text-left shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)]">
          <textarea autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} rows={4} placeholder="Escreva sua anotação sobre este trecho…"
            className="w-full resize-y rounded border border-line bg-paper p-2 text-[13.5px] leading-relaxed outline-none focus:border-brass" />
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

/** Caixas muito próximas na mesma página descem um pouco, para não ficarem uma sobre a outra. */
function espalhar(ancoras: Ancora[], passo: number): Ancora[] {
  let ultimo = -1;
  return [...ancoras].sort((a, b) => a.y - b.y).map((a) => {
    const y = Math.max(a.y, ultimo + passo);
    ultimo = y;
    return { ...a, y };
  });
}

/** Caixa de curiosidade, mnemônico ou termo ao lado do trecho da página que fala dele. */
function CaixaExtra({ ancora, recolhida }: { ancora: Ancora; recolhida: boolean }) {
  const [aberta, setAberta] = useState(false);
  const e = ESTILO_EXTRA[ancora.extra.tipo];
  // Recolhida: só o ícone ao lado da página; o clique abre o cartão por cima, sem ocupar espaço fixo
  if (recolhida) return (
    <div className={`absolute left-full ml-2 hidden lg:block ${aberta ? "z-30" : "z-10"}`} style={{ top: `${ancora.y * 100}%` }} onPointerDown={(ev) => ev.stopPropagation()}>
      <button onClick={() => setAberta((a) => !a)} title={`${e.rotulo}: ${ancora.extra.titulo}`} aria-label={`${e.rotulo}: ${ancora.extra.titulo}`}
        className={`grid h-7 w-7 place-items-center rounded-md border-l-2 bg-surface text-ink-3 shadow-sm hover:text-ink ${e.cor}`}>
        <e.Icone size={13} />
      </button>
      {aberta && (
        <button onClick={() => setAberta(false)} className="absolute right-0 top-8 block w-[270px] overflow-hidden rounded-md bg-surface text-left text-[12.5px] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)]">
          <span className={`block border-l-2 px-3 py-2 ${e.cor}`}>
            <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-ink-3"><e.Icone size={12} /> {e.rotulo}</span>
            <span className="mt-0.5 block font-medium text-ink">{ancora.extra.titulo}</span>
            <span className="mt-1.5 block whitespace-pre-wrap leading-relaxed text-ink-2">{ancora.extra.texto.slice(0, 1600)}</span>
          </span>
        </button>
      )}
    </div>
  );
  return (
    <div className={`absolute left-full ml-3 hidden w-[270px] lg:block ${aberta ? "z-30" : "z-10"}`} style={{ top: `${ancora.y * 100}%` }} onPointerDown={(ev) => ev.stopPropagation()}>
      <button onClick={() => setAberta((a) => !a)} className={`block w-full overflow-hidden rounded-md bg-surface text-left text-[12.5px] ${aberta ? "shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)]" : "shadow-sm"}`}>
        <span className={`block border-l-2 px-3 py-2 ${e.cor}`}>
        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-ink-3"><e.Icone size={12} /> {e.rotulo}</span>
        <span className={`mt-0.5 block font-medium text-ink ${aberta ? "" : "line-clamp-2"}`}>{ancora.extra.titulo}</span>
        {aberta && <span className="mt-1.5 block whitespace-pre-wrap leading-relaxed text-ink-2">{ancora.extra.texto.slice(0, 1600)}</span>}
        </span>
      </button>
    </div>
  );
}
