import { useEffect, useState } from "react";
import { Building2, Timer } from "lucide-react";
import type { ItemFila } from "../db";

const MINUTOS = 30;

/** Revisões de hoje: 30 min no palácio da memória com as mesmas aulas que estão em revisão no dia. */
export default function PalacioDoDia({ fila, onAbrir }: { fila: ItemFila[]; onAbrir: (ids: number[]) => void }) {
  const aulas = fila.filter((i) => i.aula != null || i.curso);
  const porMateria = new Map<string, ItemFila[]>();
  for (const i of aulas) porMateria.set(i.materia, [...(porMateria.get(i.materia) ?? []), i]);
  const [hora, setHora] = useState(new Date().getHours() * 60 + new Date().getMinutes());
  useEffect(() => { const t = setInterval(() => setHora(new Date().getHours() * 60 + new Date().getMinutes()), 60000); return () => clearInterval(t); }, []);
  const naHora = hora >= 11 * 60 && hora < 11 * 60 + 30;

  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Building2 size={26} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Palácio da memória · 11h00–11h30</div>
          <h2 className="mt-1 font-display text-[22px]">
            {aulas.length ? <>Hoje: percorrer <span className="text-brass">{aulas.length}</span> {aulas.length === 1 ? "aula" : "aulas"} da revisão</> : "Sem aulas em revisão hoje"}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            {aulas.length
              ? "As mesmas aulas que você revisou: construir (máx. 7 lugares novos), percorrer e consertar o que esqueceu."
              : "Dia livre no palácio: faça só um passeio curto (5 min) pela cidade."}
          </p>
        </div>
        <button onClick={() => onAbrir(aulas.map((i) => i.id))}
          className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold ${naHora ? "bg-brand text-brand-ink" : "border border-line text-ink-2 hover:border-brass"}`}>
          <Timer size={14} /> Abrir palácio ({MINUTOS} min)
        </button>
      </div>
      {porMateria.size > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {[...porMateria].map(([materia, itens]) => (
            <span key={materia} className="rounded-full border border-line px-3 py-1 text-[12.5px]">
              {materia} <span className="text-ink-3">· {itens.map((i) => (i.aula != null ? `aula ${i.aula}` : i.titulo)).join(", ")}</span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
