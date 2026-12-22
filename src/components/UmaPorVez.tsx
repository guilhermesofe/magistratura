import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Questao } from "../db";
import { CartaoQuestao } from "./Questoes";

/**
 * Uma questão na tela por vez. A fila é a de quando abriu: responder não troca a questão de lugar
 * (trocou o filtro? use outra `key`). As já vistas ficam montadas, para voltar e reler o comentário.
 */
export default function UmaPorVez({ lista, onRespondida, onResposta }: {
  lista: Questao[]; onRespondida?: () => void; onResposta?: (q: Questao, certo: boolean) => void;
}) {
  const [fila] = useState(lista);
  const [i, setI] = useState(0);
  const [vistas, setVistas] = useState(1);
  if (!fila.length) return null;
  const ir = (n: number) => { setI(n); setVistas((v) => Math.max(v, n + 1)); };
  const botao = "flex items-center gap-1.5 rounded-md px-4 py-2.5 text-[13.5px] font-semibold disabled:opacity-35";
  return (
    <div>
      <div className="mb-2 text-[12.5px] font-semibold text-ink-3">Questão {i + 1} de {fila.length}</div>
      {fila.slice(0, vistas).map((q, n) => (
        <div key={q.id} hidden={n !== i}>
          <CartaoQuestao q={q} onRespondida={onRespondida} onResposta={(certo) => onResposta?.(q, certo)} />
        </div>
      ))}
      <div className="mt-4 flex justify-between">
        <button onClick={() => ir(i - 1)} disabled={i === 0} className={`${botao} border border-line text-ink-2`}><ArrowLeft size={15} /> Anterior</button>
        <button onClick={() => ir(i + 1)} disabled={i === fila.length - 1} className={`${botao} bg-brand text-brand-ink`}>Próxima <ArrowRight size={15} /></button>
      </div>
    </div>
  );
}
