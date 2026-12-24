import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileText, Presentation, XCircle } from "lucide-react";
import { inventarioMateriais, type LinhaInventario } from "../db";

/** Quais aulas de cada curso já têm apostila e slide no Prumo e quais ainda estão sem. */
export default function InventarioMateriais({ onErro }: { onErro: (e: string) => void }) {
  const [linhas, setLinhas] = useState<LinhaInventario[] | null>(null);
  const [curso, setCurso] = useState("");
  const [ver, setVer] = useState<"faltando" | "tudo">("faltando");
  useEffect(() => { inventarioMateriais().then((l) => { setLinhas(l); setCurso((c) => c || l[0]?.curso || ""); }).catch((e) => onErro(String(e))); }, [onErro]);
  const cursos = useMemo(() => [...new Set((linhas ?? []).map((l) => l.curso))], [linhas]);
  const doCurso = (linhas ?? []).filter((l) => l.curso === curso);
  const porMateria = useMemo(() => {
    const m = new Map<string, LinhaInventario[]>();
    for (const l of doCurso) m.set(l.materia, [...(m.get(l.materia) ?? []), l]);
    return [...m.entries()];
  }, [doCurso]);
  const semApostila = doCurso.filter((l) => !l.apostilas).length, semSlide = doCurso.filter((l) => !l.slides).length;
  const marca = (n: number, Icone: typeof FileText, rotulo: string) => (
    <span title={n ? `${rotulo}: ${n}` : `Sem ${rotulo.toLowerCase()}`} className={`inline-flex items-center gap-1 text-[12px] ${n ? "text-q4" : "text-q1"}`}>
      {n ? <CheckCircle2 size={13} /> : <XCircle size={13} />}<Icone size={13} />{rotulo}
    </span>
  );
  if (!linhas) return <p className="text-[13px] text-ink-3">Conferindo os materiais…</p>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Curso" value={curso} onChange={(e) => setCurso(e.target.value)} className="rounded-md border border-line bg-surface px-3 py-2 text-[13.5px] outline-none focus:border-brass">
          {cursos.map((c) => { const f = (linhas ?? []).filter((l) => l.curso === c && (!l.apostilas || !l.slides)).length; return <option key={c} value={c}>{c}{f ? ` (${f})` : " ✓"}</option>; })}
        </select>
        <span className="ml-2 text-[13px] text-ink-2">{doCurso.length} aulas · <b className="text-q1">{semApostila}</b> sem apostila · <b className="text-q1">{semSlide}</b> sem slide</span>
        <span className="ml-auto flex gap-1">
          {(["faltando", "tudo"] as const).map((v) => (
            <button key={v} onClick={() => setVer(v)} className={`rounded-md px-2.5 py-1 text-[12.5px] ${ver === v ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken"}`}>{v === "faltando" ? "Só o que falta" : "Tudo"}</button>
          ))}
        </span>
      </div>
      {porMateria.map(([materia, ls]) => {
        const mostrar = ver === "tudo" ? ls : ls.filter((l) => !l.apostilas || !l.slides);
        const completas = ls.filter((l) => l.apostilas && l.slides).length;
        return (
          <div key={materia} className="rounded-md border border-line bg-surface">
            <div className="flex items-center gap-2 border-b border-line px-4 py-2">
              <span className="font-medium">{materia}</span>
              <span className="text-[12.5px] text-ink-3">{completas} de {ls.length} aulas com apostila e slide</span>
            </div>
            {mostrar.length ? (
              <ul className="divide-y divide-line">{mostrar.map((l) => (
                <li key={l.aula} className="flex items-center gap-3 px-4 py-1.5 text-[13px]">
                  <span className="min-w-0 flex-1 truncate">{l.titulo}</span>
                  {marca(l.apostilas, FileText, "Apostila")}
                  {marca(l.slides, Presentation, "Slide")}
                </li>
              ))}</ul>
            ) : <p className="px-4 py-2 text-[12.5px] text-q4">Tudo completo.</p>}
          </div>
        );
      })}
    </div>
  );
}
