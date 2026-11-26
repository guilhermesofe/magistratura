import { useState } from "react";
import { BookOpen, ExternalLink } from "lucide-react";
import { COMECOS, CONECTIVOS, ERROS, ESTRUTURA, MATERIAIS, TEMPO } from "../guiaSentenca";
import type { TipoSentenca } from "../sentenca";

type Parte = "estrutura" | "comecos" | "conectivos" | "erros" | "tempo" | "materiais";
const PARTES: { id: Parte; rotulo: string }[] = [
  { id: "estrutura", rotulo: "Estrutura" }, { id: "comecos", rotulo: "Começos de parágrafo" }, { id: "conectivos", rotulo: "Conectivos" },
  { id: "erros", rotulo: "Erros que tiram ponto" }, { id: "tempo", rotulo: "Tempo" }, { id: "materiais", rotulo: "Materiais para estudar" },
];

/**
 * Guia da sentença cível e penal. Com `onInserir`, os começos de parágrafo e os conectivos
 * entram no texto onde está o cursor (para as primeiras vezes).
 */
export default function GuiaSentenca({ tipo, onInserir, compacto = false }: { tipo: TipoSentenca; onInserir?: (t: string) => void; compacto?: boolean }) {
  const [parte, setParte] = useState<Parte>(onInserir ? "comecos" : "estrutura");
  const [qual, setQual] = useState<TipoSentenca>(tipo);
  const chip = "rounded border border-line bg-paper px-2 py-0.5 text-left text-[12px] hover:border-brass hover:bg-brass/10";
  return (
    <div className={`rounded-md border border-line bg-surface ${compacto ? "p-3" : "p-4"}`}>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <BookOpen size={14} className="text-brass" />
        <span className="mr-2 text-[13px] font-semibold">Guia da sentença</span>
        {(["civel", "penal"] as const).map((t) => (
          <button key={t} onClick={() => setQual(t)} className={`rounded px-2 py-0.5 text-[12px] ${qual === t ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken"}`}>{t === "civel" ? "Cível" : "Penal"}</button>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap gap-1">
        {PARTES.map((p) => (
          <button key={p.id} onClick={() => setParte(p.id)} className={`rounded-md border px-2 py-1 text-[12px] ${parte === p.id ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}>{p.rotulo}</button>
        ))}
      </div>
      <div className={`${compacto ? "max-h-[40vh]" : ""} overflow-y-auto text-[13px] leading-relaxed`}>
        {parte === "estrutura" && ESTRUTURA[qual].map((s) => (
          <div key={s.parte} className="mb-2">
            <div className="font-semibold">{s.parte}</div>
            <ul className="list-disc pl-5 text-ink-2">{s.itens.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
        {parte === "comecos" && [...COMECOS.comum, ...COMECOS[qual]].map((s) => (
          <div key={s.secao} className="mb-2">
            <div className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide text-ink-3">{s.secao}</div>
            <div className="flex flex-wrap gap-1.5">
              {s.trechos.map((t) => onInserir
                ? <button key={t.rotulo} onClick={() => onInserir(t.texto)} title={t.texto} className={chip}>{t.rotulo}</button>
                : <span key={t.rotulo} title={t.texto} className={chip}>{t.rotulo}</span>)}
            </div>
          </div>
        ))}
        {parte === "comecos" && <p className="mt-1 text-[11.5px] text-ink-3">{onInserir ? "Clique para inserir onde está o cursor; troque o que estiver entre colchetes." : "Abra um caso para inserir com um clique. Passe o mouse para ver o texto."}</p>}
        {parte === "conectivos" && CONECTIVOS.map((c) => (
          <div key={c.funcao} className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span className="w-44 shrink-0 text-[12px] text-ink-3">{c.funcao}</span>
            {c.exemplos.map((e) => onInserir
              ? <button key={e} onClick={() => onInserir(`${e} `)} className={chip}>{e}</button>
              : <span key={e} className={chip}>{e}</span>)}
          </div>
        ))}
        {parte === "erros" && (
          <ul className="list-disc space-y-1 pl-5 text-ink-2">{[...ERROS.comum, ...ERROS[qual]].map((e) => <li key={e}>{e}</li>)}</ul>
        )}
        {parte === "tempo" && (
          <table className="w-full text-[12.5px]">
            <thead><tr className="text-left text-ink-3"><th className="pb-1">Etapa</th><th className="pb-1">Prova (4 h)</th><th className="pb-1">Treino (90 min)</th></tr></thead>
            <tbody>{TEMPO.map((t) => <tr key={t.fase} className="border-t border-line"><td className="py-1 pr-2">{t.fase}</td><td>{t.prova}</td><td>{t.treino}</td></tr>)}</tbody>
          </table>
        )}
        {parte === "materiais" && (
          <ul className="space-y-1.5">{MATERIAIS.map((m) => (
            <li key={m.url}>
              <a href={m.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-ink hover:text-brass hover:underline"><ExternalLink size={12} />{m.titulo}</a>
              <span className="text-ink-3"> · {m.autor}</span>
              <div className="text-[12px] text-ink-2">{m.nota}</div>
            </li>
          ))}</ul>
        )}
      </div>
    </div>
  );
}
