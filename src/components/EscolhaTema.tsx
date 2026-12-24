import { useState } from "react";
import { escolherTema, temaEscolhido, type Tema } from "../visual";

const OPCOES: [Tema, string][] = [["auto", "Dia e noite"], ["claro", "Claro"], ["escuro", "Escuro"]];
/** Configurações: visual claro, escuro ou automático pelo horário. */
export default function EscolhaTema() {
  const [t, setT] = useState(temaEscolhido());
  return (
    <div className="mb-3 flex items-center rounded-lg border border-line bg-surface px-5 py-3">
      <div className="font-display text-[20px]">Visual</div>
      <div className="ml-auto flex gap-1 rounded-md bg-sunken p-1">
        {OPCOES.map(([id, nome]) => (
          <button key={id} onClick={() => { escolherTema(id); setT(id); }}
            className={`rounded px-3 py-1 text-[12px] ${t === id ? "bg-surface font-semibold text-ink shadow-sm" : "text-ink-3 hover:text-ink"}`}>{nome}</button>
        ))}
      </div>
    </div>
  );
}
