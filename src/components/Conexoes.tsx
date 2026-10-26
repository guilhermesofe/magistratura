import { useEffect, useState } from "react";
import { ChevronDown, GitMerge, Languages, Lightbulb, ListChecks } from "lucide-react";
import { questoesDoItem, type Questao, curiosidadesDoItem, glossarioDoItem, paralelosDoItem, type Curiosidade, type Paralelo, type Verbete } from "../db";
import { CartaoCuriosidade } from "./Curiosidades";
import { CartaoQuestao } from "./Questoes";

/** Na revisão: paralelos com outras matérias e a origem dos termos da aula. */
export default function Conexoes({ itemId, materiaId, onErro }: { itemId: number; materiaId: number; onErro: (e: string) => void }) {
  const [paralelos, setParalelos] = useState<Paralelo[]>([]);
  const [verbetes, setVerbetes] = useState<Verbete[]>([]);
  const [curiosidades, setCuriosidades] = useState<Curiosidade[]>([]);
  const [questoes, setQuestoes] = useState<Questao[]>([]);

  useEffect(() => {
    paralelosDoItem(itemId).then(setParalelos).catch((e) => onErro(String(e)));
    glossarioDoItem(itemId).then(setVerbetes).catch((e) => onErro(String(e)));
    questoesDoItem(itemId).then(setQuestoes).catch((e) => onErro(String(e)));
    curiosidadesDoItem(itemId, materiaId).then(setCuriosidades).catch((e) => onErro(String(e)));
  }, [itemId, materiaId, onErro]);

  if (!paralelos.length && !verbetes.length && !curiosidades.length && !questoes.length) return null;

  return (
    <div className="mt-10 flex flex-col gap-8">
      {paralelos.length > 0 && (
        <section>
          <div className="eyebrow mb-3 flex items-center gap-1.5"><GitMerge size={12} className="text-brass" /> Paralelos com outras matérias</div>
          <div className="flex flex-col gap-3">
            {paralelos.map((p) => <CartaoParalelo key={p.id} p={p} />)}
          </div>
        </section>
      )}
      {questoes.length > 0 && (
        <section>
          <div className="eyebrow mb-3 flex items-center gap-1.5"><ListChecks size={12} className="text-brass" /> Questões FGV desta aula ({questoes.length})</div>
          <div className="flex flex-col gap-3">
            {questoes.slice(0, 3).map((q) => <CartaoQuestao key={q.id} q={q} />)}
          </div>
          {questoes.length > 3 && <p className="mt-2 text-[12px] text-ink-3">As outras ficam na aba Questões comentadas; as que você acertar dão lugar às próximas.</p>}
        </section>
      )}
      {curiosidades.length > 0 && (
        <section>
          <div className="eyebrow mb-3 flex items-center gap-1.5"><Lightbulb size={12} className="text-brass" /> Curiosidade jurídica</div>
          <div className="flex flex-col gap-3">
            {curiosidades.map((c) => <CartaoCuriosidade key={c.id} c={c} />)}
          </div>
        </section>
      )}
      {verbetes.length > 0 && (
        <section>
          <div className="eyebrow mb-3 flex items-center gap-1.5"><Languages size={12} className="text-brass" /> Por que tem esse nome</div>
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {verbetes.map((v) => (
              <div key={v.id}>
                <dt className="font-display text-[18px] leading-tight">{v.termo}</dt>
                <dd className="mt-1 text-[12.5px] italic leading-relaxed text-ink-3">{v.origem}</dd>
                <dd className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{v.sentido}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

function CartaoParalelo({ p }: { p: Paralelo }) {
  const [aberto, setAberto] = useState(false);
  const [resposta, setResposta] = useState(false);
  return (
    <article className="rounded-md border border-line bg-surface">
      <button onClick={() => setAberto((a) => !a)} className="flex w-full items-start gap-3 px-4 py-3.5 text-left" aria-expanded={aberto}>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-medium">{p.tema}</span>
          <span className="mt-1 flex flex-wrap gap-1.5">
            {p.outras.map((o) => (
              <span key={o.id} className="rounded-sm bg-sunken px-1.5 py-0.5 text-[11px] text-ink-3">
                {o.materia.replace("Direito ", "")} · {o.titulo.split(" · ")[0]}{o.curso && o.curso !== "Intensivo I" ? ` (${o.curso})` : ""}
              </span>
            ))}
          </span>
        </span>
        <ChevronDown size={16} className={`mt-0.5 shrink-0 text-ink-3 transition-transform ${aberto ? "rotate-180" : ""}`} />
      </button>
      {aberto && (
        <div className="surgir border-t border-line px-4 pb-4 pt-3">
          <div className="rounded-md bg-sunken/60 p-3.5">
            <div className="eyebrow mb-1.5">Pergunta cruzada</div>
            <p className="font-display text-[16px] leading-snug">{p.pergunta}</p>
            {!resposta && (
              <button onClick={() => setResposta(true)} className="mt-2.5 text-[12.5px] font-medium text-brass hover:underline">
                Responda mentalmente e veja a comparação
              </button>
            )}
          </div>
          {resposta && <p className="surgir mt-3 text-[14px] leading-relaxed text-ink-2">{p.comparacao}</p>}
        </div>
      )}
    </article>
  );
}
