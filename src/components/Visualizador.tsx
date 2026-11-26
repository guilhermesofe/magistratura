import BotaoVadeMecum from "./BotaoVadeMecum";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { convertToHtml } from "mammoth/mammoth.browser";
import { ExternalLink, Repeat, X } from "lucide-react";
import type { Arquivo } from "../db";
import { MATERIAL } from "../materiais";
import { MIME, extensao, formatoPeloNome } from "../nomes";
import Leitor from "./Leitor";

interface Props {
  arquivo: Arquivo;
  titulo: string;
  carregar: () => Promise<ArrayBuffer>;
  onAbrirFora: () => void;
  onFechar: () => void;
}

/** Abre qualquer material da biblioteca no próprio VerLex, conforme o formato. */
export default function Visualizador(props: Props) {
  const formato = formatoPeloNome(props.arquivo.arquivo);
  if (formato === "pdf") return <Leitor {...props} />;
  return <Moldura {...props} formato={formato} />;
}

function Moldura({ arquivo, titulo, carregar, onAbrirFora, onFechar, formato }: Props & { formato: "docx" | "audio" | "imagem" }) {
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { rotulo, Icone } = MATERIAL[arquivo.tipo];

  useEffect(() => {
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = antes; };
  }, []);
  useEffect(() => {
    let vivo = true;
    carregar().then((b) => vivo && setBytes(b)).catch((e) => vivo && setErro(String(e)));
    return () => { vivo = false; };
  }, [carregar]);

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && onFechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onFechar]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-sunken" role="dialog" aria-modal="true" aria-label={`${rotulo}: ${arquivo.nome_original}`}>
      <div className="flex items-center gap-3 border-b border-line bg-paper px-5 py-3">
        <span className="eyebrow text-brass">{rotulo}</span>
        <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{titulo}</span>
        <BotaoVadeMecum />
        <button onClick={onAbrirFora} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
          <ExternalLink size={13} /> Abrir fora
        </button>
        <button onClick={onFechar} className="grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:bg-line/60 hover:text-ink" aria-label="Fechar">
          <X size={17} />
        </button>
      </div>
      <div className="flex-1 overflow-auto">
        {erro && <p className="p-8 text-center text-[13px] text-q1">Não foi possível abrir o arquivo: {erro}</p>}
        {!bytes && !erro && <p className="p-8 text-center text-[13px] text-ink-3">Abrindo…</p>}
        {bytes && formato === "docx" && <Documento bytes={bytes} />}
        {bytes && formato === "imagem" && <Imagem bytes={bytes} ext={extensao(arquivo.arquivo)} nome={arquivo.nome_original} />}
        {bytes && formato === "audio" && <Audio bytes={bytes} ext={extensao(arquivo.arquivo)} nome={arquivo.nome_original} Icone={Icone} />}
      </div>
    </div>,
    document.body,
  );
}

/** Conto ou resumo em .docx, convertido para texto com a tipografia do VerLex. */
function Documento({ bytes }: { bytes: ArrayBuffer }) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    convertToHtml({ arrayBuffer: bytes }).then((r) => setHtml(r.value));
  }, [bytes]);
  if (html === null) return <p className="p-8 text-center text-[13px] text-ink-3">Convertendo…</p>;
  return (
    <article className="documento mx-auto my-8 max-w-[680px] rounded-md border border-line bg-surface px-10 py-12 shadow-sm" dangerouslySetInnerHTML={{ __html: html }} />
  );
}

function useUrl(bytes: ArrayBuffer, ext: string) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(new Blob([bytes], { type: MIME[ext] ?? "application/octet-stream" }));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [bytes, ext]);
  return url;
}

/** Ilustração ou mapa mental: cabe na tela; clique para ver no tamanho real. */
function Imagem({ bytes, ext, nome }: { bytes: ArrayBuffer; ext: string; nome: string }) {
  const url = useUrl(bytes, ext);
  const [real, setReal] = useState(false);
  if (!url) return null;
  return (
    <div className={`flex min-h-full p-6 ${real ? "items-start justify-start" : "items-center justify-center"}`}>
      <img
        src={url}
        alt={nome}
        onClick={() => setReal((r) => !r)}
        className={`rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.15)] ${real ? "max-w-none cursor-zoom-out" : "max-h-[calc(100vh-110px)] max-w-full cursor-zoom-in object-contain"}`}
      />
    </div>
  );
}

/** Música mnemônica: player com repetição, para ouvir em ciclo durante a revisão. */
function Audio({ bytes, ext, nome, Icone }: { bytes: ArrayBuffer; ext: string; nome: string; Icone: typeof Repeat }) {
  const url = useUrl(bytes, ext);
  const [repetir, setRepetir] = useState(true);
  if (!url) return null;
  return (
    <div className="grid min-h-full place-items-center p-6">
      <div className="w-full max-w-md rounded-md border border-line bg-surface p-8 text-center shadow-sm">
        <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full border border-brass/50 text-brass">
          <Icone size={26} strokeWidth={1.5} />
        </span>
        <div className="font-display text-[22px] leading-snug">{nome.replace(/\.[^.]+$/, "").replace(/_/g, " ")}</div>
        <audio src={url} controls autoPlay loop={repetir} className="mt-6 w-full" />
        <button
          onClick={() => setRepetir((r) => !r)}
          aria-pressed={repetir}
          className={`mt-4 inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] ${repetir ? "border-brass text-ink" : "border-line text-ink-3"}`}
        >
          <Repeat size={13} /> {repetir ? "Repetindo" : "Tocar uma vez"}
        </button>
      </div>
    </div>
  );
}
