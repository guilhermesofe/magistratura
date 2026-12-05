import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, ChevronUp, Compass } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { lerPreferencia } from "../db";
import { ordemDoMomento, type Foco } from "../ordens";

/** Revisões de hoje guiadas: uma ordem só (o que fazer agora) e o cartão dela. O resto do dia fica recolhido. */
export default function AgoraFaca({ cartoes, todos, onDiaADia }: { cartoes: Partial<Record<Foco, ReactNode>>; todos: ReactNode; onDiaADia: () => void }) {
  const agora = () => new Date().getHours() * 60 + new Date().getMinutes();
  const [min, setMin] = useState(agora());
  const [temAula, setTemAula] = useState<boolean | null>(null);
  const [tudo, setTudo] = useState(false);
  useEffect(() => { const t = setInterval(() => setMin(agora()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    lerPreferencia("aula.semana").then((v) => setTemAula(!!(JSON.parse(v ?? "{}") as Record<string, string>)[String(new Date().getDay())] &&
      (JSON.parse(v ?? "{}") as Record<string, string>)[String(new Date().getDay())] !== "x")).catch(() => setTemAula(false));
  }, []);
  if (temAula === null) return null;
  const o = ordemDoMomento(min, new Date().getDay(), temAula);
  const cartao = cartoes[o.foco];
  const acao = o.foco === "casa" ? { rotulo: "Abrir a tarefa de hoje", fazer: onDiaADia }
    : o.foco === "simulado" ? { rotulo: "Abrir o G7", fazer: () => openUrl("https://g7juridico.com.br").catch(() => {}) } : null;

  return (
    <>
      <section className="mb-6 rounded-xl bg-ink p-6 text-paper">
        <div className="flex items-center gap-2 text-[11.5px] uppercase tracking-[0.14em] text-paper/60"><Compass size={14} /> Agora{o.ate ? ` · até ${o.ate}` : ""}</div>
        <h1 className="mt-2 font-display text-[34px] leading-tight">{o.ordem}</h1>
        <p className="mt-1 text-[14.5px] text-paper/75">{o.detalhe}</p>
        {acao && <button onClick={acao.fazer} className="mt-4 flex items-center gap-1.5 rounded-md bg-brass px-4 py-2.5 text-[14px] font-semibold text-ink">{acao.rotulo} <ArrowRight size={15} /></button>}
      </section>
      {!tudo && cartao}
      <button onClick={() => setTudo(!tudo)} className="mb-6 flex items-center gap-1 text-[13px] text-ink-3 hover:text-ink">
        {tudo ? <><ChevronUp size={14} /> Mostrar só o agora</> : <><ChevronDown size={14} /> Ver o dia inteiro</>}
      </button>
      {tudo && todos}
    </>
  );
}
