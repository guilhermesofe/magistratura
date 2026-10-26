import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ExternalLink, Minus, Plus, X } from "lucide-react";
import type { Arquivo } from "../db";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ROTULO = { apostila: "Apostila", slide: "Slide", outro: "PDF" } as const;
const ZOOM = [0.6, 0.8, 1, 1.25, 1.5, 2];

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
    <div className="fixed inset-0 z-50 flex flex-col bg-sunken" role="dialog" aria-modal="true" aria-label={`${ROTULO[arquivo.tipo]}: ${titulo}`}>
      <div className="flex items-center gap-3 border-b border-line bg-paper px-5 py-3">
        <span className="eyebrow text-brass">{ROTULO[arquivo.tipo]}</span>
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
        <button onClick={onAbrirFora} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
          <ExternalLink size={13} /> Abrir fora
        </button>
        <button onClick={onFechar} className="grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:bg-line/60 hover:text-ink" aria-label="Fechar leitor">
          <X size={17} />
        </button>
      </div>

      <div ref={rolagem} className="flex-1 overflow-auto">
        {erro && <p className="p-8 text-center text-[13px] text-q1">Não foi possível abrir o PDF: {erro}</p>}
        {!doc && !erro && <p className="p-8 text-center text-[13px] text-ink-3">Abrindo…</p>}
        {doc && (
          <div className="flex flex-col items-center gap-4 px-4 py-6">
            {Array.from({ length: doc.numPages }, (_, i) => (
              <Pagina key={i} doc={doc} numero={i + 1} escala={escala} raiz={rolagem} onVisivel={setPagina} />
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function Pagina({ doc, numero, escala, raiz, onVisivel }: {
  doc: PDFDocumentProxy;
  numero: number;
  escala: number;
  raiz: React.RefObject<HTMLDivElement | null>;
  onVisivel: (n: number) => void;
}) {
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
      className="max-w-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
      style={tamanho ? { width: tamanho.w, aspectRatio: `${tamanho.w} / ${tamanho.h}` } : { width: 600, height: 800 }}
    >
      {perto && <canvas ref={tela} className="block h-full w-full" />}
    </div>
  );
}
