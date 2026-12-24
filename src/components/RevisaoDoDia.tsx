import type { ReactNode } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { ItemFila } from "../db";

/** Passo "Faça a revisão": primeiro as revisões das aulas novas que vencem hoje, uma por vez; depois o rodízio do Intensivo I (children). */
export default function RevisaoDoDia({ itens, onIniciar, children }: { itens: ItemFila[]; onIniciar: (i: ItemFila) => void; children: ReactNode }) {
  const i = itens[0];
  if (!i) return <>{children}</>;
  return (
    <section className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-5">
      <RotateCcw size={24} className="shrink-0 text-brass" />
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-[22px]">{i.materia}{i.aula != null && ` · Aula ${i.aula}`}</h2>
        <p className="mt-0.5 text-[13px] text-ink-3">{i.titulo.replace(/^Aula \d+ · /, "")}{itens.length > 1 && ` · depois desta, mais ${itens.length - 1}`}</p>
      </div>
      <button onClick={() => onIniciar(i)} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink"><Play size={14} /> Começar</button>
    </section>
  );
}
