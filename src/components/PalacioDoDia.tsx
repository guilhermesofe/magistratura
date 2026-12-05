import { useEffect, useState } from "react";
import { Building2, Hammer, Timer } from "lucide-react";
import type { ItemFila } from "../db";
import { PRONTOS, separar } from "../palacio";

const MINUTOS = 30;
const rotulo = (i: ItemFila) => (i.aula != null ? `${i.curso ? `${i.curso} · ` : ""}aula ${i.aula}` : i.titulo);

/** Revisões de hoje (19h): percorrer no palácio as aulas da revisão que já têm pavilhão; o resto entra na fila de construção. */
export default function PalacioDoDia({ fila, onAbrir }: { fila: ItemFila[]; onAbrir: (ids: number[]) => void }) {
  const aulas = fila.filter((i) => i.aula != null || i.curso);
  const { prontas, construir } = separar(aulas);
  const [hora, setHora] = useState(new Date().getHours() * 60 + new Date().getMinutes());
  useEffect(() => { const t = setInterval(() => setHora(new Date().getHours() * 60 + new Date().getMinutes()), 60000); return () => clearInterval(t); }, []);
  const naHora = hora >= 19 * 60 && hora < 19 * 60 + 30;
  const totalPavilhoes = PRONTOS.reduce((s, p) => s + p.pavilhoes.length, 0);

  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Building2 size={26} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Palácio da memória · 19h00–19h30</div>
          <h2 className="mt-1 font-display text-[22px]">
            {prontas.length
              ? <>Hoje: percorrer <span className="text-brass">{prontas.length}</span> {prontas.length === 1 ? "aula" : "aulas"} da revisão</>
              : "Hoje: nenhuma aula da revisão tem palácio pronto"}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            {prontas.length
              ? "Percorra, faça a prova do pavilhão e conserte as imagens que esqueceu."
              : `Use os 30 min para percorrer o que já está pronto (${totalPavilhoes} pavilhões) e manter as imagens vivas.`}
          </p>
        </div>
        <button onClick={() => onAbrir(prontas.map((i) => i.id))}
          className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold ${naHora ? "bg-brand text-brand-ink" : "border border-line text-ink-2 hover:border-brass"}`}>
          <Timer size={14} /> {prontas.length ? `Abrir palácio (${MINUTOS} min)` : "Percorrer o que está pronto"}
        </button>
      </div>

      {prontas.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {prontas.map((i) => <span key={i.id} className="rounded-full border border-brass px-3 py-1 text-[12.5px]">{i.materia} <span className="text-ink-3">· {rotulo(i)}</span></span>)}
        </div>
      )}
      {construir.length > 0 && (
        <details className="mt-3 text-[12.5px] text-ink-3">
          <summary className="cursor-pointer"><Hammer size={12} className="mr-1 inline" />{construir.length} aulas ainda sem palácio (entram na Obra da noite, uma de cada vez)</summary>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {construir.map((i) => <span key={i.id} className="rounded-full border border-dashed border-line px-2.5 py-0.5">{i.materia} · {rotulo(i)}</span>)}
          </div>
        </details>
      )}
    </section>
  );
}
