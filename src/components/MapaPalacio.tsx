import { useEffect, useState } from "react";
import { CheckCircle2, Hammer } from "lucide-react";
import { db } from "../db";
import { PRONTOS, separar } from "../palacio";

interface AulaVista { materia: string; curso: string | null; aula: number | null; titulo: string; proxima_revisao: string | null }

/** Topo da aba Palácio: o que já dá para percorrer e a fila de construção, desde a aula 1 (mesma ordem do rodízio do Intensivo I). */
export default function MapaPalacio() {
  const [aulas, setAulas] = useState<AulaVista[]>([]);
  useEffect(() => {
    db().then((d) => d.select<AulaVista[]>(
      `SELECT m.nome AS materia, i.curso, i.aula, i.titulo, s.proxima_revisao
         FROM itens i JOIN materias m ON m.id = i.materia_id LEFT JOIN sm2_estado s ON s.item_id = i.id
          LEFT JOIN ciclo_fixo f ON f.item_id = i.id
        WHERE i.aula IS NOT NULL AND s.item_id IS NOT NULL
          AND (i.data_zero IS NOT NULL OR s.status = 'revisao' OR i.curso NOT IN ('Intensivo I', 'Intensivo II'))
        ORDER BY i.curso = 'Intensivo II', COALESCE(f.ordem, i.aula * 100 + 60), m.nome, i.curso`)).then(setAulas).catch(() => setAulas([]));
  }, []);
  const { construir } = separar(aulas);

  return (
    <section className="mb-6 grid gap-4 rounded-lg border border-line bg-surface p-5 lg:grid-cols-2">
      <div>
        <div className="flex items-center gap-1.5 font-display text-[18px]"><CheckCircle2 size={17} className="text-brass" /> Já construído</div>
        {PRONTOS.map((p) => (
          <div key={p.galeria} className="mt-2 text-[13.5px]">
            <b>{p.materia}</b> <span className="text-ink-3">· {p.curso} · aula {p.aula} · {p.completa ? "pronta" : "em construção"}</span>
            <ul className="mt-1 list-disc pl-5 text-[13px] text-ink-2">{p.pavilhoes.map((v) => <li key={v}>{v}</li>)}</ul>
          </div>
        ))}
      </div>
      <div>
        <div className="flex items-center gap-1.5 font-display text-[18px]"><Hammer size={16} className="text-ink-3" /> Fila de construção <span className="text-[12px] text-ink-3">{construir.length} aulas</span></div>
        <p className="mt-1 text-[12px] text-ink-3">Desde o início, em rodízio: aula 1 de cada matéria do Intensivo I e das Complementares, depois aula 2…; o Intensivo II vem em seguida. A primeira é a próxima que vamos montar.</p>
        <ol className="mt-2 grid gap-1 text-[13px]">
          {construir.slice(0, 8).map((a, i) => (
            <li key={`${a.materia}${a.curso}${a.aula}`} className={i === 0 ? "font-semibold text-ink" : "text-ink-2"}>
              {i + 1}. {a.materia} <span className="text-ink-3">· {a.curso} · aula {a.aula}{a.proxima_revisao ? ` · revisão ${a.proxima_revisao.split("-").reverse().slice(0, 2).join("/")}` : ""}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
