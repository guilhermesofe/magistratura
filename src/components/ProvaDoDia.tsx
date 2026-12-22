import { useEffect, useState } from "react";
import { Check, FileSignature, Play } from "lucide-react";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";
import ProvaEscrita from "./jogos/ProvaEscrita";

/** Revisões de hoje: a prova escrita do dia (10h55–11h25; domingo, 18h–18h30), sem precisar procurar nos jogos. */
export default function ProvaDoDia({ direto }: { direto?: boolean }) {
  const chave = `prova.feita.${dataLocal()}`;
  const [nota, setNota] = useState<string | null>(null);
  const [aberta, setAberta] = useState(false);
  useEffect(() => { lerPreferencia(chave).then((v) => { setNota(v); if (direto && !v) setAberta(true); }).catch(() => {}); }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  const hora = new Date().getHours() * 60 + new Date().getMinutes();
  const inicio = new Date().getDay() === 0 ? 18 * 60 : 10 * 60 + 55;
  const naHora = hora >= inicio && hora < inicio + 30;

  if (aberta) return (
    <section className="mb-8">
      {!direto && <button onClick={() => setAberta(false)} className="mb-2 text-[13px] text-ink-3 underline">← Fechar a prova</button>}
      <ProvaEscrita onFim={(estrelas) => {
        const v = "★".repeat(estrelas);
        setNota(v); setAberta(false);
        salvarPreferencia(chave, v).catch(() => {});
      }} />
    </section>
  );
  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <FileSignature size={24} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Prova escrita · {inicio === 18 * 60 ? "18h–18h30" : "10h55–11h25"}</div>
          <h2 className="mt-1 font-display text-[22px]">{nota ? <>Prova de hoje: feita <span className="text-brass">{nota}</span></> : "Uma questão discursiva de aula já vista"}</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">Escreva sem colar, contra o relógio, e corrija pelo espelho. O que faltar vira cartão de erro.</p>
        </div>
        <button onClick={() => setAberta(true)}
          className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold ${naHora && !nota ? "bg-brand text-brand-ink" : "border border-line text-ink-2 hover:border-brass"}`}>
          {nota ? <><Check size={14} /> Fazer outra</> : <><Play size={14} /> Começar</>}
        </button>
      </div>
    </section>
  );
}
