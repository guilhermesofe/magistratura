import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CircleCheck } from "lucide-react";
import { questoesParaSessao, type Questao } from "../db";
import { CartaoQuestao } from "./Questoes";

/** Questões depois da aula e em cada revisão: uma na tela por vez; os números em cima levam direto a cada uma. */
export default function QuestoesDaSessao({ itemId, materiaId, onPendentes, onErro }: {
  itemId: number; materiaId: number;
  onPendentes: (n: number) => void; onErro: (e: string) => void;
}) {
  const [lista, setLista] = useState<Questao[] | null>(null);
  const [daAula, setDaAula] = useState(true);
  const [feitas, setFeitas] = useState<Record<number, boolean>>({});
  const [i, setI] = useState(0), [vistas, setVistas] = useState<number[]>([0]);
  const ir = (n: number) => { setI(n); setVistas((v) => (v.includes(n) ? v : [...v, n])); };

  useEffect(() => {
    questoesParaSessao(itemId, materiaId)
      .then((r) => { setLista(r.lista); setDaAula(r.daAula); setFeitas({}); setI(0); setVistas([0]); })
      .catch((e) => onErro(String(e)));
  }, [itemId, materiaId, onErro]);

  const pendentes = lista ? lista.filter((q) => !(q.id in feitas)).length : 0;
  useEffect(() => onPendentes(pendentes), [pendentes, onPendentes]);

  if (!lista) return null;
  if (!lista.length) {
    return (
      <section className="mt-5 flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-3 text-[13px] text-ink-2">
        <CircleCheck size={16} className="text-q4" /> {daAula ? "Nenhuma questão pendente nesta aula: as que você já fez estão certas." : "Ainda não há questões cadastradas sobre o tema desta aula."}
      </section>
    );
  }

  const acertos = Object.values(feitas).filter(Boolean).length;
  return (
    <section className="mt-5 border-t border-line pt-4" title={daAula ? "Questões de juiz de direito sobre esta aula. Nas revisões voltam as que você errar." : "Esta aula ainda não tem questões ligadas; estas são da matéria e tratam do tema da aula."}>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {lista.map((q, n) => (
          <button key={q.id} onClick={() => ir(n)} aria-label={`Questão ${n + 1}`} aria-current={n === i}
            className={`num grid h-7 min-w-7 place-items-center rounded-full border px-1 text-[12px] ${n === i ? "font-bold ring-2 ring-brass/50" : ""} ${
              q.id in feitas ? (feitas[q.id] ? "border-q4 text-q4" : "border-q1 text-q1") : "border-line text-ink-2 hover:border-brass"}`}>{n + 1}</button>
        ))}
        <span className="num ml-auto text-[12.5px] text-ink-3">{lista.length - pendentes ? `${acertos} ${acertos === 1 ? "certa" : "certas"} de ${lista.length - pendentes}` : ""}</span>
      </div>
      {/* as já abertas ficam montadas, para voltar e reler o comentário */}
      {lista.map((q, n) => vistas.includes(n) && (
        <div key={q.id} hidden={n !== i}><CartaoQuestao q={q} onResposta={(certo) => setFeitas((f) => ({ ...f, [q.id]: certo }))} /></div>
      ))}
      <div className="mt-3 flex justify-between">
        <button onClick={() => ir(i - 1)} disabled={i === 0} className="flex items-center gap-1.5 px-2 py-2 text-[13px] text-ink-3 hover:text-ink disabled:invisible"><ArrowLeft size={15} /> Anterior</button>
        <button onClick={() => ir(i + 1)} disabled={i === lista.length - 1} className="flex items-center gap-1.5 rounded-md bg-brand px-4 py-2 text-[13px] font-semibold text-brand-ink disabled:invisible">Próxima <ArrowRight size={15} /></button>
      </div>
    </section>
  );
}
