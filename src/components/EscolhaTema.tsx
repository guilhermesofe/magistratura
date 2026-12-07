import { useState } from "react";
import { escolherTema, temaEscolhido, type Tema } from "../visual";

const OPCOES: [Tema, string][] = [["auto", "Dia e noite"], ["claro", "Claro"], ["escuro", "Escuro"]];
/** Menu: visual claro, escuro ou automático pelo horário. */
export default function EscolhaTema() {
  const [t, setT] = useState(temaEscolhido());
  return (
    <div className="mt-3 rounded-md border border-line p-3.5">
      <div className="eyebrow">Visual</div>
      <div className="mt-2 flex gap-1 rounded-md bg-sunken p-1">
        {OPCOES.map(([id, nome]) => (
          <button key={id} onClick={() => { escolherTema(id); setT(id); }}
            className={`flex-1 rounded px-1.5 py-1 text-[12px] ${t === id ? "bg-surface font-semibold text-ink shadow-sm" : "text-ink-3 hover:text-ink"}`}>{nome}</button>
        ))}
      </div>
    </div>
  );
}
