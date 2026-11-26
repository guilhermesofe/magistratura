import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Target, Timer } from "lucide-react";
import type { Questao } from "../db";
import { PESO_ENAM } from "../agenda";
import { CartaoQuestao } from "./Questoes";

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

export default function BateriaEnam({ lista, onFim, iniciarCom }: { lista: Questao[]; onFim: () => void; iniciarCom?: number }) {
  const [bateria, setBateria] = useState<Questao[] | null>(null);
  const [respostas, setRespostas] = useState<Record<number, boolean>>({});
  const [inicio, setInicio] = useState(0);
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => { if (!bateria) return; const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, [bateria]);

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
      <section className="mt-6 rounded-md border border-brass/50 bg-brass/5 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Target size={18} className="text-brass" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-[19px]">Modo ENAM</div>
            <p className="text-[12.5px] text-ink-3">Questões de juiz de direito (TJs) nas proporções do ENAM, intercaladas, priorizando as inéditas e as que você errou. Tempo de prova: 3min45 por questão.</p>
          </div>
          <button onClick={() => iniciar(16)} className="rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink">Bateria diária (16)</button>
          <button onClick={() => iniciar(40)} className="rounded-md border border-brass px-3 py-2 text-[13px] font-semibold text-ink">Simulado de sábado (40)</button>
          <button onClick={() => iniciar(80)} className="rounded-md border border-line px-3 py-2 text-[13px] text-ink-2">Prova completa (80 · 5h)</button>
        </div>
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
      <div className="mt-4 flex flex-col gap-4">
        {bateria.map((q, i) => (
          <div key={q.id}>
            <div className="mb-1 text-[12px] font-semibold text-ink-3">Questão {i + 1} de {bateria.length}</div>
            <CartaoQuestao q={q} onResposta={(certo) => setRespostas((r) => ({ ...r, [q.id]: certo }))} />
          </div>
        ))}
      </div>
    </section>
  );
}
