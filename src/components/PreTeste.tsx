import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";
import { db, lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";
import { itensDaObra, lerRoteiro } from "../roteiros";

interface Proxima { materia: string; curso: string; aula: number }

/** Pré-teste (efeito de pré-teste): antes da aula nova, 3 perguntas sobre ela. Errar antes faz aprender mais na aula. */
export default function PreTeste({ curso }: { curso: string }) {
  const chave = `preteste.${dataLocal()}`;
  const [feito, setFeito] = useState<boolean | null>(null);
  const [aula, setAula] = useState<Proxima | null>(null);
  const [perguntas, setPerguntas] = useState<string[]>([]);
  const [respostas, setRespostas] = useState(["", "", ""]);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    lerPreferencia(chave).then((v) => setFeito(!!v)).catch(() => setFeito(false));
    const filtro = curso === "Intensivo II" ? "i.curso = 'Intensivo II'" : "i.curso NOT IN ('Intensivo I', 'Intensivo II')";
    db().then((d) => d.select<Proxima[]>(
      `SELECT m.nome AS materia, i.curso, i.aula FROM itens i JOIN materias m ON m.id = i.materia_id LEFT JOIN sm2_estado s ON s.item_id = i.id
        WHERE ${filtro} AND i.aula IS NOT NULL AND i.data_zero IS NULL AND COALESCE(s.status, '') <> 'revisao'
        ORDER BY i.aula, m.nome LIMIT 1`)).then(async ([p]) => {
      if (!p) return;
      setAula(p);
      const r = await lerRoteiro(p.materia, p.curso, p.aula);
      if (!r) return;
      const topicos = [...new Set(itensDaObra(r.texto).map((i) => i.topico.replace(/^\d+\.\s*/, "")))];
      setPerguntas(topicos.slice(0, 3));
    }).catch(() => {});
  }, [chave, curso]);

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
