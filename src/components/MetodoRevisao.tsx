import { useState } from "react";
import { Brain } from "lucide-react";
import { METODOS, metodoDaRevisao } from "../metodos";
import Flashcards from "./Flashcards";
import FolhaEmBranco from "./FolhaEmBranco";
import MapaMental from "./MapaMental";
import RepeticaoAudio from "./RepeticaoAudio";
import Feynman from "./Feynman";
import CriadorMnemonicos from "./CriadorMnemonicos";
import QuadroComparativo from "./QuadroComparativo";
import { temaDaAula } from "../sites";

/**
 * Método desta revisão: vem do rodízio (muda a cada revisão), mas dá para trocar na hora.
 * Flashcards, folha em branco, mapa mental, quadro comparativo, repetição em áudio, Feynman e mnemônicos são feitos aqui mesmo; a bateria intercalada mostra o roteiro.
 */
export default function MetodoRevisao({ itemId, titulo, revisoesFeitas, onErro }: { itemId: number; titulo: string; revisoesFeitas: number; onErro: (e: string) => void }) {
  const sugerido = metodoDaRevisao(revisoesFeitas, itemId);
  const [id, setId] = useState(sugerido.id);
  const m = METODOS.find((x) => x.id === id) ?? sugerido;
  const [aba, setAba] = useState<"mapa" | "quadro">("mapa");
  return (
    <section id="metodo-do-dia" className="mt-10 scroll-mt-20 rounded-md border border-brass/40 bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="eyebrow flex items-center gap-1.5"><Brain size={12} className="text-brass" /> Método desta revisão · {revisoesFeitas + 1}ª revisão · 20 min</div>
        <select value={id} onChange={(e) => setId(e.target.value)} aria-label="Trocar o método"
          className="rounded-md border border-line bg-paper px-2 py-1 text-[12.5px] outline-none focus:border-brass">
          {METODOS.map((x) => <option key={x.id} value={x.id}>{x.nome}{x.id === sugerido.id ? " (rodízio)" : ""}</option>)}
        </select>
      </div>
      <h3 className="mt-1.5 font-display text-[20px]">{m.nome}</h3>
      <p className="text-[13px] text-ink-3">{m.resumo}</p>
      {m.id === "flashcards" ? <Flashcards itemId={itemId} onErro={onErro} />
        : m.id === "folha-em-branco" ? <FolhaEmBranco itemId={itemId} onErro={onErro} />
        : m.id === "mnemonicos" ? <CriadorMnemonicos itemId={itemId} onErro={onErro} />
        : m.id === "audio" ? <RepeticaoAudio itemId={itemId} onErro={onErro} />
        : m.id === "feynman" ? <Feynman itemId={itemId} tema={temaDaAula(titulo)} onErro={onErro} />
        : m.id === "mapa" ? (
          <>
            <span className="mt-3 inline-flex overflow-hidden rounded-md border border-line text-[12.5px]">
              {(["mapa", "quadro"] as const).map((a) => (
                <button key={a} onClick={() => setAba(a)} className={`px-3 py-1 ${aba === a ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>{a === "mapa" ? "Mapa mental" : "Quadro comparativo"}</button>
              ))}
            </span>
            {aba === "mapa" ? <MapaMental itemId={itemId} tema={temaDaAula(titulo)} onErro={onErro} /> : <QuadroComparativo itemId={itemId} onErro={onErro} />}
          </>
        )
        : (
          <ol className="mt-3 list-decimal pl-5 text-[14px] leading-relaxed text-ink-2">
            {m.passos.map((p) => <li key={p} className="mb-1">{p}</li>)}
          </ol>
        )}
      <p className="mt-4 text-[12.5px] font-medium text-ink">Depois: responda as questões da aula, logo abaixo, e avalie a revisão.</p>
    </section>
  );
}
