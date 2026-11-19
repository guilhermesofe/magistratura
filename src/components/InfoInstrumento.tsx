import { useState } from "react";
import { instrumentoDe } from "../instrumentos";
import type { Decisao } from "../juris";

/**
 * O "i" ao lado de cada decisão: passando o mouse (ou clicando), explica o instrumento —
 * o que é, base legal, cabimento e admissibilidade (lei + jurisprudência) e efeitos.
 */
export default function InfoInstrumento({ decisao, escuro = false, lado = "esquerda" }: {
  decisao: Pick<Decisao, "tipo" | "tribunal" | "processo" | "numero">; escuro?: boolean; lado?: "esquerda" | "direita";
}) {
  const [aberto, setAberto] = useState(false);
  const [fixo, setFixo] = useState(false);
  const i = instrumentoDe(decisao);
  const visivel = aberto || fixo;
  return (
    <span className="relative inline-block align-middle" onMouseEnter={() => setAberto(true)} onMouseLeave={() => setAberto(false)}>
      {/* span com papel de botão: o "i" também aparece dentro de cartões que já são botões */}
      <span role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); setFixo((f) => !f); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); setFixo((f) => !f); } }} aria-label={`O que é ${i.nome}`}
        className={`grid cursor-pointer h-[18px] w-[18px] place-items-center rounded-full border font-serif text-[11px] font-bold italic leading-none ${escuro ? "border-[#d4af37]/70 text-[#f3d77a] hover:bg-[#d4af37]/20" : "border-brass text-brass hover:bg-brass/15"}`}>
        i
      </span>
      {visivel && (
        <span onClick={(e) => e.stopPropagation()}
          className={`absolute top-6 z-[70] block w-[360px] rounded-lg border p-3 text-left text-[12px] font-normal not-italic normal-case leading-relaxed tracking-normal shadow-2xl ${lado === "direita" ? "left-0" : "right-0"} ${escuro ? "border-[#d4af37]/40 bg-[#0d1017] text-[#e6e6e6]" : "border-line bg-surface text-ink-2"}`}>
          <span className={`block text-[13px] font-semibold ${escuro ? "text-[#f3d77a]" : "text-ink"}`}>{i.nome}</span>
          <span className="mt-1 block">{i.oque}</span>
          <span className={`mt-1 block text-[11.5px] ${escuro ? "text-[#9aa4b2]" : "text-ink-3"}`}>{i.base}</span>
          <span className={`mt-2 block text-[10.5px] font-semibold uppercase tracking-wide ${escuro ? "text-[#9aa4b2]" : "text-ink-3"}`}>Cabimento e admissibilidade</span>
          {i.cabimento.map((c, k) => <span key={k} className="mt-0.5 block pl-3 -indent-3">• {c}</span>)}
          <span className={`mt-2 block text-[10.5px] font-semibold uppercase tracking-wide ${escuro ? "text-[#9aa4b2]" : "text-ink-3"}`}>Efeitos</span>
          <span className="block">{i.efeitos}</span>
          {fixo && <span className={`mt-2 block text-[11px] ${escuro ? "text-[#9aa4b2]" : "text-ink-3"}`}>Clique no i de novo para fechar.</span>}
        </span>
      )}
    </span>
  );
}
