import { useEffect, useMemo, useState } from "react";
import { CheckSquare, FileSignature, Shuffle, Square } from "lucide-react";
import { db } from "../../db";
import { itensDaObra, lerRoteiro } from "../../roteiros";
import { contarPalavras, estrelasDe, notaDe, pareceAbordado, questoesDoRoteiro, type Questao } from "../../provaEscrita";
import { anotarErro } from "../../errosDb";
import { embaralhar } from "../../conteudo";

interface Aula { materia: string; curso: string; aula: number }
type Sorteada = Questao & Aula;
const MIN_PALAVRAS = 120;

/** Aulas já vistas: todo o Intensivo I + as que já têm data zero ou estão em revisão. */
const aulasVistas = () => db().then((d) => d.select<Aula[]>(
  `SELECT m.nome AS materia, i.curso, i.aula FROM itens i JOIN materias m ON m.id = i.materia_id LEFT JOIN sm2_estado s ON s.item_id = i.id
    WHERE i.aula IS NOT NULL AND (i.curso = 'Intensivo I' OR i.data_zero IS NOT NULL OR s.status = 'revisao')`));

async function sortear(): Promise<Sorteada | null> {
  for (const a of embaralhar(await aulasVistas()).slice(0, 25)) {
    const r = await lerRoteiro(a.materia, a.curso, a.aula);
    if (!r) continue;
    const qs = questoesDoRoteiro(itensDaObra(r.texto));
    if (qs.length) return { ...embaralhar(qs)[0], ...a };
  }
  return null;
}

/** Prova escrita: questão discursiva de aula já vista, escrita sem colar, contra o relógio; depois, correção pelo espelho. */
export default function ProvaEscrita({ onFim }: { onFim?: (estrelas: number, xp: number) => void }) {
  const [q, setQ] = useState<Sorteada | null | undefined>(undefined);
  const [minutos, setMinutos] = useState(15);
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const [texto, setTexto] = useState("");
  const [entregue, setEntregue] = useState(false);
  const [marcados, setMarcados] = useState<boolean[]>([]);
  const [aviso, setAviso] = useState("");
  const novo = () => { setQ(undefined); setInicio(null); setTexto(""); setEntregue(false); setAviso(""); sortear().then(setQ).catch(() => setQ(null)); };
  useEffect(novo, []);
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const n = contarPalavras(texto);
  const resto = inicio ? minutos * 60 - Math.floor((agora - inicio) / 1000) : minutos * 60;
  const relogio = `${resto < 0 ? "+" : ""}${String(Math.floor(Math.abs(resto) / 60)).padStart(2, "0")}:${String(Math.abs(resto) % 60).padStart(2, "0")}`;
  const nota = useMemo(() => notaDe(marcados.filter(Boolean).length, q?.espelho.length ?? 0), [marcados, q]);

  if (q === undefined) return <div className="grid h-60 place-items-center text-ink-3">Sorteando a questão…</div>;
  if (q === null) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Ainda não há roteiro das aulas vistas para montar questões.</p>;

  const entregar = () => {
    if (n < MIN_PALAVRAS) return setAviso(`Escreva pelo menos ${MIN_PALAVRAS} palavras (faltam ${MIN_PALAVRAS - n}). Na prova, folha em branco é zero.`);
    setMarcados(q.espelho.map((p) => pareceAbordado(texto, p)));
    setEntregue(true);
  };
  const concluir = async () => {
    const faltou = q.espelho.filter((_, i) => !marcados[i]).slice(0, 3);
    for (const p of faltou) await anotarErro({ disciplina: q.materia, pergunta: `Prova escrita · ${q.topico}: o que faltou?`, regra: p, motivo: "regra", origem: `Prova escrita · ${q.curso} · aula ${q.aula}` }).catch(() => {});
    onFim?.(estrelasDe(nota), Math.round(nota * 5));
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start gap-3">
        <FileSignature size={26} className="text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Prova escrita · questão discursiva · {q.materia} · {q.curso} · aula {q.aula}</div>
          <h2 className="mt-1 font-display text-[24px] leading-tight">Disserte sobre: {q.topico}.</h2>
          <p className="mt-1 text-[13px] text-ink-3">Aborde todos os pontos essenciais, com fundamento legal e jurisprudência quando houver. Mínimo de {MIN_PALAVRAS} palavras. Não dá para colar texto.</p>
        </div>
        {!entregue && <button onClick={novo} title="Outra questão" className="flex items-center gap-1 rounded-md border border-line px-3 py-2 text-[13px] text-ink-2"><Shuffle size={14} /> Outra</button>}
      </div>

      {!entregue ? (
        <>
          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            {!inicio ? (
              <>
                <span className="text-ink-3">Tempo:</span>
                {[10, 15, 20, 30].map((m) => <button key={m} onClick={() => setMinutos(m)} className={`rounded-full px-3 py-1 ${minutos === m ? "bg-ink text-paper" : "bg-sunken"}`}>{m} min</button>)}
              </>
            ) : <span className={`font-display text-[26px] tabular-nums ${resto < 0 ? "text-brass" : ""}`}>{relogio}</span>}
            <span className="ml-auto text-ink-3">{n} palavras {n < MIN_PALAVRAS ? `· mínimo ${MIN_PALAVRAS}` : "✓"}</span>
          </div>
          <textarea value={texto} onChange={(e) => { if (!inicio) setInicio(Date.now()); setTexto(e.target.value); }}
            onPaste={(e) => { e.preventDefault(); setAviso("Na prova não dá para colar: escreva com as suas palavras."); }} onDrop={(e) => e.preventDefault()}
            placeholder="Comece a escrever: o relógio começa no primeiro caractere." spellCheck={false}
            className="min-h-[320px] w-full rounded-md border border-line bg-paper p-4 font-serif text-[16px] leading-[1.9] outline-none focus:border-brass" />
          {aviso && <p className="text-[13px] text-brass">{aviso}</p>}
          <button onClick={entregar} className="self-end rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Entregar a prova</button>
        </>
      ) : (
        <>
          <div className="text-[15px]">Espelho de correção: marque o que você <b>realmente</b> abordou (pré-marquei o que parece estar no texto; confira).</div>
          <ul className="grid gap-1.5">
            {q.espelho.map((p, i) => (
              <li key={i}>
                <button onClick={() => setMarcados(marcados.map((x, j) => (j === i ? !x : x)))} className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[14px] hover:bg-sunken">
                  {marcados[i] ? <CheckSquare size={17} className="mt-0.5 shrink-0 text-brass" /> : <Square size={17} className="mt-0.5 shrink-0 text-ink-3" />}
                  <span className={marcados[i] ? "" : "text-ink-2"}>{p}</span>
                </button>
              </li>
            ))}
          </ul>
          <details className="text-[13px] text-ink-3"><summary className="cursor-pointer">Ver o que eu escrevi</summary><p className="mt-2 whitespace-pre-wrap font-serif text-[14.5px] text-ink">{texto}</p></details>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-[28px]">Nota {nota.toFixed(1).replace(".", ",")}</span>
            <span className="text-[13px] text-ink-3">Os pontos que faltaram (até 3) viram cartões no Caderno de erros.</span>
            <button onClick={concluir} className="ml-auto rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Concluir</button>
          </div>
        </>
      )}
    </div>
  );
}
