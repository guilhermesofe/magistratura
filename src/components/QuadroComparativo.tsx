import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { lerDocMetodo, salvarDocMetodo } from "../db";

interface Quadro { colunas: string[]; linhas: { criterio: string; celulas: string[] }[] }
const PADRAO: Quadro = {
  colunas: ["Instituto A", "Instituto B"],
  linhas: ["Conceito", "Requisitos", "Prazo", "Efeitos", "Previsão legal / súmulas"].map((criterio) => ({ criterio, celulas: ["", ""] })),
};

/** Quadro comparativo editável: institutos nas colunas, critérios nas linhas. Salva sozinho. */
export default function QuadroComparativo({ itemId, onErro }: { itemId: number; onErro: (e: string) => void }) {
  const [q, setQ] = useState<Quadro | null>(null);
  useEffect(() => { lerDocMetodo<Quadro>("quadros", itemId).then((d) => setQ(d ?? PADRAO)).catch((e) => onErro(String(e))); }, [itemId]);
  useEffect(() => {
    if (!q) return;
    const t = setTimeout(() => salvarDocMetodo("quadros", itemId, q).catch((e) => onErro(String(e))), 600);
    return () => clearTimeout(t);
  }, [q]);
  if (!q) return null;

  const celula = (i: number, j: number, v: string) => setQ({ ...q, linhas: q.linhas.map((l, a) => (a === i ? { ...l, celulas: l.celulas.map((c, b) => (b === j ? v : c)) } : l)) });
  const campo = "w-full resize-y bg-transparent p-2 text-[13.5px] leading-snug outline-none focus:bg-brass/10";
  const mini = "grid h-6 w-6 place-items-center rounded border border-line text-ink-3 hover:border-brass hover:text-ink disabled:opacity-30";
  return (
    <div className="mt-4">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
        Institutos <button className={mini} disabled={q.colunas.length >= 4} aria-label="Mais um instituto"
          onClick={() => setQ({ colunas: [...q.colunas, `Instituto ${String.fromCharCode(65 + q.colunas.length)}`], linhas: q.linhas.map((l) => ({ ...l, celulas: [...l.celulas, ""] })) })}><Plus size={12} /></button>
        <button className={mini} disabled={q.colunas.length <= 2} aria-label="Menos um instituto"
          onClick={() => setQ({ colunas: q.colunas.slice(0, -1), linhas: q.linhas.map((l) => ({ ...l, celulas: l.celulas.slice(0, -1) })) })}><Minus size={12} /></button>
        <span className="ml-3">Critérios</span>
        <button className={mini} aria-label="Mais um critério" onClick={() => setQ({ ...q, linhas: [...q.linhas, { criterio: "Novo critério", celulas: q.colunas.map(() => "") }] })}><Plus size={12} /></button>
      </div>
      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-sunken">
              <th className="w-[180px] border-b border-line p-2 text-[11.5px] font-semibold uppercase tracking-wide text-ink-3">Critério</th>
              {q.colunas.map((c, j) => (
                <th key={j} className="border-b border-l border-line p-0">
                  <input value={c} onChange={(e) => setQ({ ...q, colunas: q.colunas.map((x, b) => (b === j ? e.target.value : x)) })}
                    className="w-full bg-transparent p-2 font-display text-[15px] font-normal outline-none focus:bg-brass/10" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {q.linhas.map((l, i) => (
              <tr key={i} className="align-top">
                <td className="border-t border-line p-0">
                  <div className="flex items-start">
                    <textarea rows={2} value={l.criterio} onChange={(e) => setQ({ ...q, linhas: q.linhas.map((x, a) => (a === i ? { ...x, criterio: e.target.value } : x)) })}
                      className="w-full resize-none bg-transparent p-2 text-[13px] font-medium text-ink-2 outline-none focus:bg-brass/10" />
                    <button onClick={() => setQ({ ...q, linhas: q.linhas.filter((_, a) => a !== i) })} aria-label="Remover critério" className="p-2 text-ink-3 hover:text-q1"><Minus size={11} /></button>
                  </div>
                </td>
                {l.celulas.map((c, j) => (
                  <td key={j} className="border-l border-t border-line p-0">
                    <textarea rows={2} value={c} onChange={(e) => celula(i, j, e.target.value)} className={campo} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 text-[11.5px] text-ink-3">Preencha de memória; só depois confira na apostila. Ex.: prescrição × decadência, furto × roubo, nulidade × anulabilidade.</p>
    </div>
  );
}
