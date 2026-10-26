import { Brain } from "lucide-react";
import { metodoDaRevisao } from "../metodos";

/** Mostra o método de memorização desta revisão (muda a cada vez) e lembra que as questões são obrigatórias. */
export default function MetodoRevisao({ itemId, revisoesFeitas }: { itemId: number; revisoesFeitas: number }) {
  const m = metodoDaRevisao(revisoesFeitas, itemId);
  return (
    <section className="mt-10 rounded-md border border-brass/40 bg-surface p-5">
      <div className="eyebrow flex items-center gap-1.5"><Brain size={12} className="text-brass" /> Método desta revisão · {revisoesFeitas + 1}ª revisão</div>
      <h3 className="mt-1.5 font-display text-[20px]">{m.nome}</h3>
      <p className="text-[13px] text-ink-3">{m.resumo}</p>
      <ol className="mt-3 list-decimal pl-5 text-[14px] leading-relaxed text-ink-2">
        {m.passos.map((p) => <li key={p} className="mb-1">{p}</li>)}
        <li className="font-medium text-ink">Sempre: responda as questões da aula, logo abaixo, e leia o comentário de cada uma.</li>
      </ol>
      <p className="mt-2 text-[11.5px] text-ink-3">Na próxima revisão desta aula o método muda, para a memória não ficar presa a um só formato.</p>
    </section>
  );
}
