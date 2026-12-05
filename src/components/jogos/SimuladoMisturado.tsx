import { useState } from "react";
import ProvaEscrita from "./ProvaEscrita";

const RODADAS = 5;

/** Simulado misturado (intercalação): 5 mini-discursivas, cada uma de uma matéria diferente, 5 min cada. */
export default function SimuladoMisturado({ onFim }: { onFim?: (estrelas: number, xp: number) => void }) {
  const [rodada, setRodada] = useState(0);
  const [usadas, setUsadas] = useState<string[]>([]);
  const [estrelas, setEstrelas] = useState<number[]>([]);
  const [atual, setAtual] = useState<string | null>(null);

  if (rodada >= RODADAS) {
    const media = estrelas.reduce((a, b) => a + b, 0) / Math.max(1, estrelas.length);
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="font-display text-[24px]">Simulado misturado concluído</p>
        <p className="mt-1 text-[14px] text-ink-3">{usadas.length} matérias diferentes · média {"★".repeat(Math.round(media))}</p>
        <button onClick={() => onFim?.(Math.max(1, Math.round(media)), estrelas.length * 15)} className="mt-4 rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Concluir</button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5 text-[12.5px]">
        {Array.from({ length: RODADAS }, (_, i) => (
          <span key={i} className={`rounded-full px-3 py-1 ${i === rodada ? "bg-ink text-paper" : i < rodada ? "bg-brass/20" : "bg-sunken text-ink-3"}`}>
            {i + 1}. {i < usadas.length ? usadas[i].replace(/^Direito (do |da |de )?/, "") : i === rodada && atual ? atual.replace(/^Direito (do |da |de )?/, "") : "?"}
          </span>
        ))}
      </div>
      <ProvaEscrita key={rodada} rotulo={`Simulado misturado · ${rodada + 1} de ${RODADAS}`} minPalavras={40} minutosPadrao={5} evitar={usadas}
        onQuestao={setAtual}
        onFim={(e) => { setEstrelas([...estrelas, e]); setUsadas(atual ? [...usadas, atual] : usadas); setAtual(null); setRodada(rodada + 1); }} />
    </div>
  );
}
