import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, ChevronUp, Compass } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { lerPreferencia } from "../db";
import { comPendencias, EXPEDIENTE, ordemDoMomento, type Expediente, type Foco } from "../ordens";
import { cicloDeHoje } from "../cicloDb";
import { dataLocal } from "../sm2";
import { lerTrabalho } from "../vidaDb";
import { minutos } from "../vida";
import { BLOCOS } from "./BlocosAula";

/** Revisões de hoje guiadas: uma ordem só (o que fazer agora) e o cartão dela. O resto do dia fica recolhido. */
export type Passo = (proximo: () => void) => ReactNode;
export default function AgoraFaca({ passos, todos }: { passos: Partial<Record<Foco, Passo[]>>; todos: ReactNode }) {
  const agora = () => new Date().getHours() * 60 + new Date().getMinutes();
  const [min, setMin] = useState(agora());
  const [temAula, setTemAula] = useState<boolean | null>(null);
  const [tudo, setTudo] = useState(false);
  const [etapa, setEtapa] = useState<{ foco: Foco | null; i: number }>({ foco: null, i: 0 });
  useEffect(() => { const t = setInterval(() => setMin(agora()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    lerPreferencia("aula.semana").then((v) => setTemAula(!!(JSON.parse(v ?? "{}") as Record<string, string>)[String(new Date().getDay())] &&
      (JSON.parse(v ?? "{}") as Record<string, string>)[String(new Date().getDay())] !== "x")).catch(() => setTemAula(false));
  }, []);
  // Horário do trabalho: o mesmo de Vida → Horários
  const [trab, setTrab] = useState<Expediente | null>(EXPEDIENTE);
  useEffect(() => {
    lerTrabalho().then((t) => setTrab(t && { inicio: minutos(t.inicio), fim: minutos(t.fim), dias: t.dias })).catch(() => {});
  }, []);
  // Pendências: aula de hoje não terminada e revisões que faltam (relidas a cada 30 s, junto com o relógio)
  const [pend, setPend] = useState({ aula: false, revisao: false });
  useEffect(() => {
    if (temAula === null) return;
    Promise.all([
      lerPreferencia(`aula.leitura.${dataLocal()}`).then((v) => Number(v) || 0).catch(() => BLOCOS),
      cicloDeHoje().then((d) => d.vencidas.length + d.novas.length).catch(() => 0),
    ]).then(([blocos, revisoes]) => setPend({ aula: temAula && blocos < BLOCOS, revisao: revisoes > 0 }));
  }, [min, temAula]);
  if (temAula === null) return null;
  const o = comPendencias(ordemDoMomento(min, new Date().getDay(), temAula, trab), pend);
  const lista = passos[o.foco] ?? [];
  const i = etapa.foco === o.foco ? etapa.i : 0;
  const proximo = () => setEtapa({ foco: o.foco, i: i + 1 });
  const atual = lista[i];
  const acao = o.foco === "simulado" ? { rotulo: "Abrir o G7", fazer: () => openUrl("https://g7juridico.com.br").catch(() => {}) } : null;

  return (
    <>
      <section className="mb-6 rounded-xl bg-ink p-6 text-paper">
        <div className="flex items-center gap-2 text-[11.5px] uppercase tracking-[0.14em] text-paper/60"><Compass size={14} /> Agora{o.ate ? ` · até ${o.ate}` : ""}</div>
        <h1 className="mt-2 font-display text-[34px] leading-tight">{o.ordem}</h1>
        <p className="mt-1 text-[14.5px] text-paper/75">{o.detalhe}</p>
        {acao && <button onClick={acao.fazer} className="mt-4 flex items-center gap-1.5 rounded-md bg-brass px-4 py-2.5 text-[14px] font-semibold text-ink">{acao.rotulo} <ArrowRight size={15} /></button>}
      </section>
      {!tudo && (atual ? <div key={`${o.foco}-${i}`}>{atual(proximo)}</div> : lista.length > 0 && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-line bg-surface p-5 text-[15px]">
          <Check size={18} className="text-brass" /> Feito. {o.ate ? `A próxima ordem aparece às ${o.ate}.` : ""}
        </div>
      ))}
      <button onClick={() => setTudo(!tudo)} className="mt-10 flex items-center gap-1 text-[12px] text-ink-3/70 hover:text-ink">
        {tudo ? <><ChevronUp size={14} /> Mostrar só o agora</> : <><ChevronDown size={14} /> Ver o dia inteiro</>}
      </button>
      {tudo && todos}
    </>
  );
}
