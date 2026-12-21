// Quadro (caixa) do número: aparece junto de cada número, na galeria e na obra aberta em tela cheia.
import { Eraser, Trash2 } from "lucide-react";
import { CORES_MARCA, limparTextoNumero } from "../obrasApostila";

/** Quadro do número (mais largo que alto, como o usuário pediu): texto em letra bonita, fundo um pouco transparente; escreve-se direto nele e dá para usar marca-texto nas palavras. */
export function QuadroDoNumero({ n, cor, texto, tam, onSalvar, onTam, onTirar }: { n: number; cor: string; texto: string; tam: number; onSalvar: (t: string) => void; onTam: (t: number) => void; onTirar?: () => void }) {
  const html = limparTextoNumero(texto);
  const marcar = (c: string | null) => { document.execCommand("styleWithCSS", false, "true"); document.execCommand("hiliteColor", false, c ?? "transparent"); };
  return (
    <div className="pointer-events-auto absolute w-[400px] rounded-lg border border-white/70 bg-[rgba(255,251,243,0.74)] px-3 pb-2 pt-1.5 text-[#2b2520] shadow-[0_8px_28px_rgba(0,0,0,0.22)] backdrop-blur-[3px]"
      style={{ left: 14, top: -12 }} onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <div className="mb-0.5 flex items-center gap-1.5 font-display text-[11px] italic tracking-wide text-[#7a6f64]">
        <span className="inline-block h-2 w-2 rounded-full" style={{ background: cor }} />nº {n}
        <span className="ml-auto hidden items-center gap-1 group-focus-within:flex">
          {Object.entries(CORES_MARCA).map(([nome, c]) => (
            <button key={nome} title={`Marca-texto ${nome}: selecione as palavras e clique`} onMouseDown={(e) => { e.preventDefault(); marcar(c); }}
              className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: c }} />
          ))}
          {([[-1, "A−", "Letra menor"], [1, "A+", "Letra maior"]] as const).map(([d, r, t]) => (
            <button key={r} title={t} onMouseDown={(e) => { e.preventDefault(); onTam(Math.min(26, Math.max(10, tam + d * 1.5))); }}
              className="px-0.5 font-sans text-[10.5px] font-semibold not-italic text-[#7a6f64] hover:text-[#2b2520]">{r}</button>
          ))}
          <button title="Tirar o marca-texto das palavras selecionadas" onMouseDown={(e) => { e.preventDefault(); marcar(null); }} className="text-[#7a6f64] hover:text-[#2b2520]"><Eraser size={11} /></button>
          {onTirar && <button title="Tirar este número" onMouseDown={(e) => e.preventDefault()} onClick={onTirar} className="text-[#7a6f64] hover:text-[#a33]"><Trash2 size={11} /></button>}
        </span>
      </div>
      <div contentEditable suppressContentEditableWarning spellCheck={false} data-ph="Escreva aqui o que este número lembra…"
        style={{ fontSize: tam }} className="max-h-[132px] overflow-auto font-display leading-[1.42] outline-none focus-visible:outline-none empty:before:italic empty:before:text-[#9a9087] empty:before:content-[attr(data-ph)]"
        onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") e.currentTarget.blur(); }}
        onBlur={(e) => { const t = limparTextoNumero(e.currentTarget.innerHTML); if (t !== html) onSalvar(t); }}
        dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
