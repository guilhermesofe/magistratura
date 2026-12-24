import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Timer } from "lucide-react";
import type { Questao } from "../db";
import { PESO_ENAM } from "../agenda";
import UmaPorVez from "./UmaPorVez";

/**
 * Monta uma bateria nas proporções do ENAM (80 questões: Const 16, Civil/PC/Penal 12, Adm 10,
 * Empresarial/DH/Humanística 6). Prioriza questões nunca feitas e as que você errou.
 */
export function montarBateria(lista: Questao[], total: number): Questao[] {
  const soma = Object.values(PESO_ENAM).reduce((a, b) => a + b, 0);
  const sel: Questao[] = [];
  for (const [materia, peso] of Object.entries(PESO_ENAM)) {
    const n = Math.max(1, Math.round((peso / soma) * total));
    const pool = lista.filter((q) => q.materia === materia && q.gabarito && /^[A-E]$/.test(q.gabarito))
      .map((q) => ({ q, prio: q.respondidas === 0 ? 0 : q.acertos < q.respondidas ? 1 : 2, r: Math.random() }))
      .sort((a, b) => a.prio - b.prio || a.r - b.r);
    sel.push(...pool.slice(0, n).map((x) => x.q));
  }
  // intercala as matérias, como na prova
  return sel.map((q) => ({ q, r: Math.random() })).sort((a, b) => a.r - b.r).map((x) => x.q);
}

export default function BateriaEnam({ lista, onFim, onAtiva, iniciarCom }: { lista: Questao[]; onFim: () => void; onAtiva?: (ativa: boolean) => void; iniciarCom?: number }) {
  const [bateria, setBateria] = useState<Questao[] | null>(null);
  const [respostas, setRespostas] = useState<Record<number, boolean>>({});
  const [inicio, setInicio] = useState(0);
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => { if (!bateria) return; const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, [bateria]);

  useEffect(() => { onAtiva?.(!!bateria); }, [bateria]); // eslint-disable-line react-hooks/exhaustive-deps

  const feitas = Object.keys(respostas).length;
  const acertos = Object.values(respostas).filter(Boolean).length;
  const decorrido = bateria ? Math.round((agora - inicio) / 1000) : 0;
  const limite = bateria ? Math.round(bateria.length * 3.75 * 60) : 0;
  const porMateria = useMemo(() => {
    const m: Record<string, { a: number; t: number }> = {};
    for (const q of bateria ?? []) if (q.id in respostas) { m[q.materia ?? ""] ??= { a: 0, t: 0 }; m[q.materia ?? ""].t++; if (respostas[q.id]) m[q.materia ?? ""].a++; }
    return Object.entries(m);
  }, [bateria, respostas]);

  function iniciar(n: number) {
    setBateria(montarBateria(lista, n)); setRespostas({}); setInicio(Date.now()); setAgora(Date.now());
  }
  // Vindo do botão "Ir" da programação: a bateria já começa
  const jaIniciou = useRef(false);
  useEffect(() => { if (iniciarCom && !jaIniciou.current) { jaIniciou.current = true; iniciar(iniciarCom); } }, [iniciarCom]);

  if (!bateria) {
    return (
      <section className="mt-5 flex flex-wrap items-center gap-5" title="Questões de juiz de direito nas proporções do ENAM: primeiro as inéditas e as que você errou. 3min45 por questão.">
        <button onClick={() => iniciar(16)} className="rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Bateria de hoje · 16</button>
        <button onClick={() => iniciar(40)} className="text-[13px] text-ink-2 hover:text-ink">Simulado · 40</button>
        <button onClick={() => iniciar(80)} className="text-[13px] text-ink-2 hover:text-ink">Prova completa · 80</button>
      </section>
    );
  }

  const mm = (s: number) => `${String(Math.floor(Math.abs(s) / 60)).padStart(2, "0")}:${String(Math.abs(s) % 60).padStart(2, "0")}`;
  return (
    <section className="mt-6">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-4 rounded-md border border-line bg-paper/95 px-4 py-2.5 backdrop-blur">
        <span className="font-display text-[17px]">Bateria ENAM</span>
        <span className="num text-[13px]">{feitas}/{bateria.length} · {acertos} acertos{feitas ? ` (${Math.round((acertos / feitas) * 100)}%)` : ""}</span>
        <span className={`num flex items-center gap-1 text-[13px] ${decorrido > limite ? "text-q1" : "text-ink-3"}`}><Timer size={13} /> {mm(decorrido)} de {mm(limite)}</span>
        <span className="text-[12px] text-ink-3">Corte do ENAM: 70% (56 de 80)</span>
        <button onClick={() => { setBateria(null); onFim(); }} title="Voltar: as respondidas ficam salvas; as que faltaram voltam nas próximas baterias"
          className="ml-auto flex items-center gap-1 text-[12.5px] text-ink-3 hover:text-ink"><ArrowLeft size={13} /> Voltar</button>
      </div>
      {feitas === bateria.length && (
        <div className="surgir mt-4 rounded-md border border-line bg-surface p-4">
          <div className="font-display text-[20px]">Resultado: {acertos}/{bateria.length} ({Math.round((acertos / bateria.length) * 100)}%) {acertos / bateria.length >= 0.7 ? "· acima do corte" : "· abaixo do corte de 70%"}</div>
          <ul className="mt-2 grid gap-1 text-[13px] sm:grid-cols-2">
            {porMateria.map(([m, v]) => <li key={m}>{m}: {v.a}/{v.t}</li>)}
          </ul>
          <p className="mt-2 text-[12px] text-ink-3">As que você errou voltam primeiro nas próximas baterias. Anote o porquê de cada erro no caderno da aula.</p>
        </div>
      )}
      <div className="mt-4">
        <UmaPorVez key={inicio} lista={bateria} onResposta={(q, certo) => setRespostas((r) => ({ ...r, [q.id]: certo }))} />
      </div>
    </section>
  );
}
