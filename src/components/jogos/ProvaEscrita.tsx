import { useEffect, useMemo, useState } from "react";
import { CheckSquare, FileSignature, Shuffle, Square } from "lucide-react";
import { db, lerPreferencia, salvarPreferencia } from "../../db";
import { dataLocal } from "../../sm2";
import { itensDaObra, lerRoteiro } from "../../roteiros";
import { descontoPortugues, revisarPortugues, type Aviso } from "../../portugues";
import { revisarOrtografia } from "../../ortografia";
import VadeMecum from "../VadeMecum";
import { parecerDaProva } from "../../parecer";
import { agendarVolta, cobertura, contarPalavras, contradiz, estrelasDe, notaDe, pareceAbordado, questoesDoRoteiro, vencidas, type Questao, type Volta } from "../../provaEscrita";
import { anotarErro } from "../../errosDb";
import { embaralhar } from "../../conteudo";

interface Aula { materia: string; curso: string; aula: number }
type Sorteada = Questao & Aula & { volta?: boolean };
const VOLTA = "prova.volta";
const lerVoltas = () => lerPreferencia(VOLTA).then((v) => JSON.parse(v ?? "[]") as Volta[]).catch(() => [] as Volta[]);

/** Aulas já vistas: todo o Intensivo I + as que já têm data zero ou estão em revisão. */
const aulasVistas = () => db().then((d) => d.select<Aula[]>(
  `SELECT m.nome AS materia, i.curso, i.aula FROM itens i JOIN materias m ON m.id = i.materia_id LEFT JOIN sm2_estado s ON s.item_id = i.id
    WHERE i.aula IS NOT NULL AND (i.curso = 'Intensivo I' OR i.data_zero IS NOT NULL OR s.status = 'revisao')`));

async function sortear(evitar: string[] = []): Promise<Sorteada | null> {
  // 1º: tema que foi mal e já venceu (volta em 7 dias)
  for (const v of vencidas(await lerVoltas(), dataLocal())) {
    if (evitar.includes(v.materia)) continue;
    const r = await lerRoteiro(v.materia, v.curso, v.aula);
    const q = r && questoesDoRoteiro(itensDaObra(r.texto)).find((x) => x.topico === v.topico);
    if (q) return { ...q, materia: v.materia, curso: v.curso, aula: v.aula, volta: true };
  }
  for (const a of embaralhar((await aulasVistas()).filter((a) => !evitar.includes(a.materia))).slice(0, 25)) {
    const r = await lerRoteiro(a.materia, a.curso, a.aula);
    if (!r) continue;
    const qs = questoesDoRoteiro(itensDaObra(r.texto));
    if (qs.length) return { ...embaralhar(qs)[0], ...a };
  }
  return null;
}

/** Prova escrita: questão discursiva de aula já vista, escrita sem colar, contra o relógio; depois, correção pelo espelho. */
export default function ProvaEscrita({ onFim, minPalavras: MIN_PALAVRAS = 120, minutosPadrao = 15, evitar = [], rotulo = "Prova escrita", onQuestao }: {
  onFim?: (estrelas: number, xp: number) => void; minPalavras?: number; minutosPadrao?: number; evitar?: string[]; rotulo?: string; onQuestao?: (materia: string) => void;
}) {
  const [q, setQ] = useState<Sorteada | null | undefined>(undefined);
  const [minutos, setMinutos] = useState(minutosPadrao);
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const [texto, setTexto] = useState("");
  const [entregue, setEntregue] = useState(false);
  const [marcados, setMarcados] = useState<boolean[]>([]);
  const [aviso, setAviso] = useState("");
  const [lei, setLei] = useState(false);
  const [consultas, setConsultas] = useState(0);
  const novo = () => { setQ(undefined); setInicio(null); setTexto(""); setEntregue(false); setAviso(""); sortear(evitar).then((x) => { setQ(x); if (x) onQuestao?.(x.materia); }).catch(() => setQ(null)); };
  useEffect(novo, []);
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const n = contarPalavras(texto);
  const resto = inicio ? minutos * 60 - Math.floor((agora - inicio) / 1000) : minutos * 60;
  const relogio = `${resto < 0 ? "+" : ""}${String(Math.floor(Math.abs(resto) / 60)).padStart(2, "0")}:${String(Math.abs(resto) % 60).padStart(2, "0")}`;
  const [ortografia, setOrtografia] = useState<Aviso[]>([]);
  useEffect(() => { if (entregue) revisarOrtografia(texto).then(setOrtografia); else setOrtografia([]); }, [entregue, texto]);
  const avisos = useMemo(() => {
    if (!entregue) return [];
    const gramatica = revisarPortugues(texto);
    // Ortografia do dicionário substitui o aviso simples de acento da mesma palavra
    const viu = new Set(ortografia.map((a) => a.trecho.toLowerCase()));
    return [...ortografia, ...gramatica.filter((a) => !(a.dica.startsWith("Falta acento") && viu.has(a.trecho.toLowerCase())))]
      .sort((a, b) => texto.indexOf(a.trecho) - texto.indexOf(b.trecho));
  }, [entregue, texto, ortografia]);
  const desconto = descontoPortugues(avisos.length);
  const nota = useMemo(() => notaDe(marcados.filter(Boolean).length, q?.espelho.length ?? 0, desconto), [marcados, q, desconto]);

  if (q === undefined) return <div className="grid h-60 place-items-center text-ink-3">Sorteando a questão…</div>;
  if (q === null) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Ainda não há roteiro das aulas vistas para montar questões.</p>;

  const entregar = () => {
    if (n < MIN_PALAVRAS) return setAviso(`Escreva pelo menos ${MIN_PALAVRAS} palavras (faltam ${MIN_PALAVRAS - n}). Na prova, folha em branco é zero.`);
    setMarcados(q.espelho.map((p) => pareceAbordado(texto, p) && !contradiz(texto, p)));
    setEntregue(true);
  };
  const concluir = async () => {
    const faltou = q.espelho.filter((_, i) => !marcados[i]).slice(0, 3);
    for (const p of faltou) await anotarErro({ disciplina: q.materia, pergunta: `Prova escrita · ${q.topico}: o que faltou?`, regra: p, motivo: "regra", origem: `Prova escrita · ${q.curso} · aula ${q.aula}` }).catch(() => {});
    const voltas = agendarVolta(await lerVoltas(), { materia: q.materia, curso: q.curso, aula: q.aula, topico: q.topico }, nota, dataLocal());
    await salvarPreferencia(VOLTA, JSON.stringify(voltas)).catch(() => {});
    onFim?.(estrelasDe(nota), Math.round(nota * 5));
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start gap-3">
        <FileSignature size={26} className="text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">{rotulo}{q.volta ? " · tema que volta (nota baixa há 7 dias)" : ""} · questão discursiva · {q.materia} · {q.curso} · aula {q.aula}</div>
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
                {[...new Set([minutosPadrao, 10, 15, 20, 30])].sort((a, b) => a - b).map((m) => <button key={m} onClick={() => setMinutos(m)} className={`rounded-full px-3 py-1 ${minutos === m ? "bg-ink text-paper" : "bg-sunken"}`}>{m} min</button>)}
              </>
            ) : <span className={`font-display text-[26px] tabular-nums ${resto < 0 ? "text-brass" : ""}`}>{relogio}</span>}
            <span className="ml-auto text-ink-3">{n} palavras {n < MIN_PALAVRAS ? `· mínimo ${MIN_PALAVRAS}` : "✓"}</span>
          </div>
          <textarea value={texto} onChange={(e) => { if (!inicio) setInicio(Date.now()); setTexto(e.target.value); }}
            onPaste={(e) => { e.preventDefault(); setAviso("Na prova não dá para colar: escreva com as suas palavras."); }} onDrop={(e) => e.preventDefault()}
            placeholder="Comece a escrever: o relógio começa no primeiro caractere." spellCheck={false}
            className="min-h-[320px] w-full rounded-md border border-line bg-paper p-4 font-serif text-[16px] leading-[1.9] outline-none focus:border-brass" />
          {aviso && <p className="text-[13px] text-brass">{aviso}</p>}
          <div className="flex items-center gap-3 text-[13px]">
            <button onClick={() => { if (!lei) setConsultas((c) => c + 1); setLei(!lei); }} className="rounded-md border border-line px-3 py-2 text-ink-2 hover:border-brass">
              {lei ? "Fechar a lei seca" : "Consultar lei seca"}
            </button>
            <span className="text-ink-3">Como na prova: só a lei, sem anotação. As leis aparecem pelo número e ano, para você decorar.{consultas ? ` Consultas: ${consultas}.` : ""}</span>
          </div>
          {lei && <div className="h-[560px] overflow-hidden rounded-md border border-line"><VadeMecum embutido soNumero /></div>}
          <button onClick={entregar} className="self-end rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Entregar a prova</button>
        </>
      ) : (
        <>
          {(() => { const par = parecerDaProva(texto, q, marcados, avisos); return (
            <div className="rounded-md border border-brass/40 bg-paper p-4">
              <div className="eyebrow">Parecer do examinador</div>
              <p className="mt-1 font-serif text-[16px] leading-relaxed">{par.texto}</p>
              <ul className="mt-3 grid gap-1 text-[13.5px] sm:grid-cols-2">
                {par.criterios.map((c) => <li key={c.nome} className="flex gap-1.5"><span className={c.ok ? "text-brass" : "text-ink-3"}>{c.ok ? "✓" : "✗"}</span><span>{c.nome}{!c.ok && <span className="block text-[12.5px] text-ink-3">{c.dica}</span>}</span></li>)}
              </ul>
            </div>); })()}
          <div className="text-[15px]">Espelho de correção: marque o que você <b>realmente</b> abordou (pré-marquei o que parece estar no texto; confira).</div>
          <ul className="grid gap-1.5">
            {q.espelho.map((p, i) => (
              <li key={i}>
                <button onClick={() => setMarcados(marcados.map((x, j) => (j === i ? !x : x)))} className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[14px] hover:bg-sunken">
                  {marcados[i] ? <CheckSquare size={17} className="mt-0.5 shrink-0 text-brass" /> : <Square size={17} className="mt-0.5 shrink-0 text-ink-3" />}
                  <span className={marcados[i] ? "" : "text-ink-2"}>{p}
                    {(() => { const n = contradiz(texto, p); return n && <span className="mt-0.5 block text-[12.5px] font-semibold text-red-700">⚠ Você escreveu "{n}", mas o espelho afirma o contrário.</span>; })()}
                    {(() => { const c = cobertura(texto, p); return c.faltam.length > 0 && <span className="mt-0.5 block text-[12.5px] text-brass">{Math.round(c.pct * 100)}% · faltou dizer: {c.faltam.join(", ")}</span>; })()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="rounded-md border border-line bg-paper p-3">
            <div className="text-[14px] font-semibold">Português {avisos.length ? `· ${avisos.length} ${avisos.length === 1 ? "aviso" : "avisos"} · −${desconto.toFixed(1).replace(".", ",")} na nota` : "· nada encontrado ✓"}</div>
            {avisos.length > 0 && <ul className="mt-2 grid gap-1 text-[13.5px]">{avisos.map((a, i) => <li key={i}><span className="rounded bg-sunken px-1 font-serif">{a.trecho}</span> <span className="text-ink-2">{a.dica}</span></li>)}</ul>}
          </div>
          <details className="text-[13px] text-ink-3"><summary className="cursor-pointer">Ver o que eu escrevi</summary><p className="mt-2 whitespace-pre-wrap font-serif text-[14.5px] text-ink">{texto}</p></details>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-[28px]">Nota {nota.toFixed(1).replace(".", ",")}</span>
            <span className="text-[13px] text-ink-3">Os pontos que faltaram (até 3) viram cartões no Caderno de erros.{nota < 6 ? " Nota abaixo de 6: este tema volta em 7 dias." : ""}</span>
            <button onClick={concluir} className="ml-auto rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Concluir</button>
          </div>
        </>
      )}
    </div>
  );
}
