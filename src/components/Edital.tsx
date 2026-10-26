import { useEffect, useMemo, useState } from "react";
import { coberturaEdital, type BlocoEdital } from "../db";

const STATUS = {
  visto: { rotulo: "Visto", cor: "bg-q4/15 text-q4" },
  parcial: { rotulo: "Em andamento", cor: "bg-brass/15 text-brass" },
  cadastrado: { rotulo: "Tem aula, não vista", cor: "bg-sunken text-ink-2" },
  falta: { rotulo: "Sem aula ainda", cor: "bg-q1/10 text-q1" },
} as const;

function status(b: BlocoEdital): keyof typeof STATUS {
  if (!b.aulas) return "falta";
  if (b.vistas === b.aulas) return "visto";
  return b.vistas ? "parcial" : "cadastrado";
}

/** Mapa dos editais (TJMG e TJBA): o que as aulas cobrem e o que ainda falta. */
export default function Edital({ onErro }: { onErro: (e: string) => void }) {
  const [edital, setEdital] = useState<"TJMG" | "TJBA">("TJMG");
  const [blocos, setBlocos] = useState<BlocoEdital[]>([]);
  const [aberto, setAberto] = useState<number | null>(null);
  useEffect(() => { coberturaEdital(edital).then(setBlocos).catch((e) => onErro(String(e))); }, [edital, onErro]);

  const porMateria = useMemo(() => {
    const m = new Map<string, BlocoEdital[]>();
    for (const b of blocos) m.set(b.materia, [...(m.get(b.materia) ?? []), b]);
    return [...m.entries()];
  }, [blocos]);
  const conta = (s: keyof typeof STATUS) => blocos.filter((b) => status(b) === s).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow">{edital === "TJMG" ? "TJMG · Edital 1/2026, Anexo II · Consulplan" : "TJBA · Edital de jan/2026, Anexo I · FGV"}</div>
          <h1 className="mt-1 font-display text-[30px] font-normal tracking-tight">Cobertura do edital</h1>
        </div>
        <div className="flex rounded-md border border-line p-0.5">
          {(["TJMG", "TJBA"] as const).map((e) => (
            <button key={e} onClick={() => setEdital(e)}
              className={`rounded px-3 py-1 text-[13px] font-medium ${edital === e ? "bg-sunken text-ink" : "text-ink-3"}`}>{e}</button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-[13.5px] text-ink-3">
        {conta("visto")} blocos vistos · {conta("parcial") + conta("cadastrado")} com aula por ver · {conta("falta")} sem aula ainda
      </p>
      <div className="mt-6 flex flex-col gap-7">
        {porMateria.map(([materia, lista]) => (
          <section key={materia}>
            <h2 className="mb-2 font-display text-[20px] font-normal">{materia}</h2>
            <ul className="overflow-hidden rounded-md border border-line bg-surface">
              {lista.map((b) => {
                const s = STATUS[status(b)];
                return (
                  <li key={b.id} className="flex flex-wrap items-start gap-3 px-4 py-3 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-line">
                    <span className="min-w-0 flex-1">
                      <button onClick={() => setAberto(aberto === b.id ? null : b.id)} className="block text-left text-[14px] hover:text-brass">{b.bloco}</button>
                      {edital === "TJBA" && aberto === b.id && b.observacao && <span className="surgir mt-1 block text-[12.5px] leading-relaxed text-ink-2">{b.observacao}</span>}
                      {b.rotulos && <span className="mt-0.5 block text-[11.5px] text-ink-3">{b.rotulos.replace(/Intensivo /g, "Int. ").replace(/Defesa do Patrimônio Público/g, "Patrimônio Público")}</span>}
                      {edital === "TJMG" && b.observacao && status(b) !== "visto" && <span className="mt-0.5 block text-[11.5px] italic text-ink-3">{b.observacao}</span>}
                    </span>
                    <span className={`shrink-0 rounded-sm px-2 py-0.5 text-[11.5px] font-medium ${s.cor}`}>
                      {s.rotulo}{b.aulas ? ` · ${b.vistas}/${b.aulas}` : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
