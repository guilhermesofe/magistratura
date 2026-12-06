import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";
import { lerPreferencia, salvarPreferencia, type ProximaAula } from "../db";
import { dataLocal } from "../sm2";
import { itensDaObra, lerRoteiro } from "../roteiros";


/** Pré-teste (efeito de pré-teste): antes da aula nova, 3 perguntas sobre ela. Errar antes faz aprender mais na aula. */
export default function PreTeste({ proxima }: { proxima: ProximaAula | null }) {
  const chave = `preteste.${dataLocal()}`;
  const [feito, setFeito] = useState<boolean | null>(null);
  const [aula, setAula] = useState<ProximaAula | null>(null);
  const [perguntas, setPerguntas] = useState<string[]>([]);
  const [respostas, setRespostas] = useState(["", "", ""]);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    lerPreferencia(chave).then((v) => setFeito(!!v)).catch(() => setFeito(false));
    const p = proxima;
    if (!p) return;
    setAula(p);
    lerRoteiro(p.materia, p.curso, p.aula).then((r) => {
      if (!r) return;
      // Tópico que é só número ("1.1", "3.1)") não diz nada: usa o primeiro item escrito embaixo dele
      const limpar = (t: string) => t.replace(/^[\d.)\s-]+/, "").replace(/[:;.]+$/, "").trim();
      const topicos = [...new Set(itensDaObra(r.texto).map((i) => limpar(i.topico) || limpar(i.item)).filter((t) => t.length > 3))];
      setPerguntas(topicos.slice(0, 3));
    }).catch(() => {});
  }, [chave, proxima]);

  if (feito === null || !aula || perguntas.length === 0) return null;
  if (feito) return <p className="mt-3 text-[12.5px] text-ink-3">Pré-teste de hoje feito. Na aula, preste atenção nesses 3 pontos.</p>;
  if (!aberto) return (
    <button onClick={() => setAberto(true)} className="mt-3 flex items-center gap-1.5 rounded-md border border-dashed border-brass px-3 py-2 text-[13px]">
      <Lightbulb size={14} className="text-brass" /> Antes do bloco 1: pré-teste (3 perguntas, 5 min) · {aula.materia.replace(/^Direito (do |da |de )?/, "")} · aula {aula.aula}
    </button>
  );
  return (
    <div className="mt-3 rounded-md border border-line bg-paper p-4">
      <p className="text-[14px]">Responda <b>sem olhar nada</b>, com o que você acha. Errar aqui é bom: o cérebro fica atento à resposta na aula.</p>
      <div className="mt-3 grid gap-3">
        {perguntas.map((p, i) => (
          <label key={i} className="grid gap-1 text-[13.5px]">
            <span><b>{i + 1}.</b> O que você sabe sobre: <i>{p}</i>?</span>
            <textarea rows={2} value={respostas[i]} onChange={(e) => setRespostas(respostas.map((x, j) => (j === i ? e.target.value : x)))}
              className="rounded-md border border-line bg-surface px-3 py-2 outline-none focus:border-brass" placeholder="Seu palpite…" />
          </label>
        ))}
      </div>
      <button onClick={() => { setFeito(true); salvarPreferencia(chave, JSON.stringify({ aula, perguntas, respostas })).catch(() => {}); }}
        disabled={respostas.filter((r) => r.trim()).length < perguntas.length}
        className="mt-3 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">Pronto, vou para a aula</button>
    </div>
  );
}
