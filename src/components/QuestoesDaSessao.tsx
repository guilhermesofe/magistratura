import { useEffect, useState } from "react";
import { CircleCheck, ListChecks } from "lucide-react";
import { questoesParaSessao, type Questao } from "../db";
import { CartaoQuestao } from "./Questoes";

/** Lista de questões a responder depois da aula e em cada revisão, com o progresso. */
export default function QuestoesDaSessao({ itemId, materiaId, inedita, onPendentes, onErro }: {
  itemId: number; materiaId: number; inedita: boolean;
  onPendentes: (n: number) => void; onErro: (e: string) => void;
}) {
  const [lista, setLista] = useState<Questao[] | null>(null);
  const [daAula, setDaAula] = useState(true);
  const [feitas, setFeitas] = useState<Record<number, boolean>>({});

  useEffect(() => {
    questoesParaSessao(itemId, materiaId)
      .then((r) => { setLista(r.lista); setDaAula(r.daAula); setFeitas({}); })
      .catch((e) => onErro(String(e)));
  }, [itemId, materiaId, onErro]);

  const pendentes = lista ? lista.filter((q) => !(q.id in feitas)).length : 0;
  useEffect(() => onPendentes(pendentes), [pendentes, onPendentes]);

  if (!lista) return null;
  if (!lista.length) {
    return (
      <section className="mt-10 flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-3 text-[13px] text-ink-2">
        <CircleCheck size={16} className="text-q4" /> {daAula ? "Nenhuma questão pendente nesta aula: as que você já fez estão certas." : "Ainda não há questões cadastradas sobre o tema desta aula."}
      </section>
    );
  }

  const acertos = Object.values(feitas).filter(Boolean).length;
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="eyebrow flex items-center gap-1.5">
          <ListChecks size={12} className="text-brass" />
          {inedita ? "Questões para responder agora" : "Questões desta revisão"}
        </div>
        <span className="num text-[12.5px] text-ink-3">
          {lista.length - pendentes} de {lista.length} respondidas{lista.length - pendentes ? ` · ${acertos} certas` : ""}
        </span>
      </div>
      <p className="mt-1 text-[12.5px] text-ink-3">
        {daAula
          ? "Questões de juiz de direito sobre o conteúdo desta aula. Nas revisões voltam as que você errar."
          : "Esta aula ainda não tem questões ligadas; estas são da matéria e tratam do tema da aula."}
      </p>
      <ol className="mt-3 flex flex-wrap gap-1.5">
        {lista.map((q, i) => (
          <li key={q.id}>
            <a href={`#questao-${q.id}`}
              className={`num inline-block rounded-sm border px-2 py-1 text-[12px] ${
                q.id in feitas ? (feitas[q.id] ? "border-q4 text-q4" : "border-q1 text-q1") : "border-line text-ink-2 hover:border-brass"}`}>
              {i + 1}. {q.prova} nº {q.numero}
            </a>
          </li>
        ))}
      </ol>
      <div className="mt-4 h-1 overflow-hidden rounded-full bg-sunken">
        <div className="h-full bg-brass transition-all" style={{ width: `${((lista.length - pendentes) / lista.length) * 100}%` }} />
      </div>
      <div className="mt-5 flex flex-col gap-4">
        {lista.map((q, i) => (
          <div key={q.id} id={`questao-${q.id}`} className="scroll-mt-6">
            <div className="mb-1.5 text-[12px] font-semibold text-ink-3">Questão {i + 1} de {lista.length}</div>
            <CartaoQuestao q={q} onResposta={(certo) => setFeitas((f) => ({ ...f, [q.id]: certo }))} />
          </div>
        ))}
      </div>
    </section>
  );
}
