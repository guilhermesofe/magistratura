import { useState } from "react";
import { Brain } from "lucide-react";
import { METODOS, metodoDaRevisao } from "../metodos";
import Flashcards from "./Flashcards";
import FolhaEmBranco from "./FolhaEmBranco";

/**
 * Método desta revisão: vem do rodízio (muda a cada revisão), mas dá para trocar na hora.
 * Flashcards e folha em branco são feitos aqui mesmo; os demais ainda mostram o roteiro.
 */
export default function MetodoRevisao({ itemId, revisoesFeitas, onErro }: { itemId: number; revisoesFeitas: number; onErro: (e: string) => void }) {
  const sugerido = metodoDaRevisao(revisoesFeitas, itemId);
  const [id, setId] = useState(sugerido.id);
  const m = METODOS.find((x) => x.id === id) ?? sugerido;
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
        : (
          <ol className="mt-3 list-decimal pl-5 text-[14px] leading-relaxed text-ink-2">
            {m.passos.map((p) => <li key={p} className="mb-1">{p}</li>)}
          </ol>
        )}
      <p className="mt-4 text-[12.5px] font-medium text-ink">Depois: responda as questões da aula, logo abaixo, e avalie a revisão.</p>
    </section>
  );
}
