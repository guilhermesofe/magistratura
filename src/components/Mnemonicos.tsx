import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { mnemonicosDoItem, type Mnemonico } from "../db";

export function CartaoMnemonico({ m }: { m: Mnemonico }) {
  return (
    <div className="rounded-md border border-line bg-surface p-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[12.5px] text-ink-3">{m.tema}</span>
        <span className="text-[10.5px] uppercase tracking-wide text-ink-3">{m.origem === "C" ? "consagrado" : "sugestão do VerLex"}</span>
      </div>
      <div className="mt-1 font-display text-[22px] leading-tight text-brass">{m.sigla}</div>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{m.significado}</p>
      {m.dispositivo && <p className="mt-1 text-[11.5px] italic text-ink-3">{m.dispositivo}</p>}
    </div>
  );
}

/** Dicas de memorização da aula (e da matéria, quando o método da revisão é mnemônicos). */
export default function MnemonicosDaAula({ itemId, daMateria, onErro }: { itemId: number; daMateria: boolean; onErro: (e: string) => void }) {
  const [lista, setLista] = useState<Mnemonico[]>([]);
  useEffect(() => { mnemonicosDoItem(itemId, daMateria).then(setLista).catch((e) => onErro(String(e))); }, [itemId, daMateria, onErro]);
  if (!lista.length) return null;
  return (
    <section className="mt-8">
      <div className="eyebrow mb-3 flex items-center gap-1.5"><Sparkles size={12} className="text-brass" /> Dicas de memorização</div>
      <div className="grid gap-3 sm:grid-cols-2">{lista.map((m) => <CartaoMnemonico key={m.id} m={m} />)}</div>
    </section>
  );
}
