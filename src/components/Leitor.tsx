import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { Eraser, ExternalLink, Highlighter, Minus, Plus, X } from "lucide-react";
import type { Arquivo, Marcacao } from "../db";
import { excluirMarcacao, listarMarcacoes, salvarMarcacao } from "../db";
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
type Ferramenta = { tipo: "nenhuma" } | { tipo: "marcar"; cor: string } | { tipo: "apagar" };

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
  const [pagina, setPagina] = useState(1);
  const rolagem = useRef<HTMLDivElement>(null);
  const [marcas, setMarcas] = useState<Marcacao[]>([]);
  const [ferramenta, setFerramenta] = useState<Ferramenta>({ tipo: "nenhuma" });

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
  const paginasMarcadas = [...new Set(marcas.map((m) => m.pagina))].sort((a, b) => a - b);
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
    function tecla(ev: KeyboardEvent) {
      if (ev.key === "Escape") onFechar();
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === "=" || ev.key === "+")) { ev.preventDefault(); setNivel((n) => Math.min(ZOOM.length - 1, n + 1)); }
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "-") { ev.preventDefault(); setNivel((n) => Math.max(0, n - 1)); }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onFechar]);

  const escala = ZOOM[nivel];

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-sunken" role="dialog" aria-modal="true" aria-label={`${MATERIAL[arquivo.tipo].rotulo}: ${titulo}`}>
      <div className="flex items-center gap-3 border-b border-line bg-paper px-5 py-3">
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
        </div>
        <button onClick={onAbrirFora} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
          <ExternalLink size={13} /> Abrir fora
        </button>
        <button onClick={onFechar} className="grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:bg-line/60 hover:text-ink" aria-label="Fechar leitor">
          <X size={17} />
        </button>
      </div>

      {paginasMarcadas.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-paper px-5 py-1.5 text-[12px] text-ink-3">
          <span>Marcado nas páginas:</span>
          {paginasMarcadas.map((n) => {
            const cor = marcas.find((m) => m.pagina === n)!.cor;
            return (
              <button key={n} onClick={() => irPara(n)} className="num rounded px-1.5 py-0.5 text-ink hover:outline hover:outline-1 hover:outline-brass"
                style={{ background: CORES[cor]?.fundo }}>{n}</button>
            );
          })}
        </div>
      )}
      <div ref={rolagem} className="flex-1 overflow-auto">
        {erro && <p className="p-8 text-center text-[13px] text-q1">Não foi possível abrir o PDF: {erro}</p>}
        {!doc && !erro && <p className="p-8 text-center text-[13px] text-ink-3">Abrindo…</p>}
        {doc && (
          <div className="flex flex-col items-center gap-4 px-4 py-6">
            {Array.from({ length: doc.numPages }, (_, i) => (
              <Pagina key={i} doc={doc} numero={i + 1} escala={escala} raiz={rolagem} onVisivel={setPagina}
                marcas={marcas.filter((m) => m.pagina === i + 1)} ferramenta={ferramenta} onMarcar={marcar} onApagar={apagar} />
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function Pagina({ doc, numero, escala, raiz, onVisivel, marcas, ferramenta, onMarcar, onApagar }: {
  doc: PDFDocumentProxy;
  numero: number;
  escala: number;
  raiz: React.RefObject<HTMLDivElement | null>;
  onVisivel: (n: number) => void;
  marcas: Marcacao[];
  ferramenta: Ferramenta;
  onMarcar: (m: Omit<Marcacao, "id" | "arquivo">) => void;
  onApagar: (id: number) => void;
}) {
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
      className={`relative max-w-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] ${ferramenta.tipo === "marcar" ? "cursor-text select-none" : ""}`}
      onPointerDown={(ev) => {
        if (ferramenta.tipo !== "marcar") return;
        ev.currentTarget.setPointerCapture(ev.pointerId);
        const p = relativo(ev); setArraste({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
      }}
      onPointerMove={(ev) => { if (arraste) { const p = relativo(ev); setArraste({ ...arraste, x1: p.x, y1: p.y }); } }}
      onPointerUp={() => {
        if (ret && ferramenta.tipo === "marcar" && ret.w > 0.005 && ret.h > 0.004) onMarcar({ pagina: numero, ...ret, cor: ferramenta.cor });
        setArraste(null);
      }}
      style={tamanho ? { width: tamanho.w, aspectRatio: `${tamanho.w} / ${tamanho.h}` } : { width: 600, height: 800 }}
    >
      {perto && <canvas ref={tela} className="block h-full w-full" />}
      {marcas.map((m) => (
        <div key={m.id} onClick={() => ferramenta.tipo === "apagar" && onApagar(m.id)}
          className={`absolute rounded-[2px] mix-blend-multiply ${ferramenta.tipo === "apagar" ? "cursor-pointer hover:outline hover:outline-2 hover:outline-q1" : "pointer-events-none"}`}
          style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%`, background: CORES[m.cor]?.fundo }} />
      ))}
      {ret && ferramenta.tipo === "marcar" && (
        <div className="pointer-events-none absolute mix-blend-multiply"
          style={{ left: `${ret.x * 100}%`, top: `${ret.y * 100}%`, width: `${ret.w * 100}%`, height: `${ret.h * 100}%`, background: CORES[ferramenta.cor].fundo }} />
      )}
    </div>
  );
}
