import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlarmClock, FileText, Hammer, X } from "lucide-react";
import { separar } from "../palacio";
import { aulasDoPalacio, type AulaVista } from "../palacioDb";
import { lerRoteiro } from "../roteiros";

const INICIO = 20 * 60 + 30, AVISO = 21 * 60 + 20, FIM = 21 * 60 + 30;
export function fase(min: number) {
  if (min < INICIO) return "antes";
  if (min < AVISO) return "obra";
  if (min < FIM) return "aviso";
  if (min < FIM + 30) return "parar";
  return "depois";
}

/** Obra da noite (20h30–21h30): a 1ª aula da fila de construção, com o roteiro; avisa às 21h20 e às 21h30. */
export default function ObraDaNoite() {
  const [obra, setObra] = useState<AulaVista | null>(null);
  const [roteiro, setRoteiro] = useState<{ texto: string; revisado: boolean } | null>(null);
  const [aberto, setAberto] = useState(false);
  const agoraMin = () => new Date().getHours() * 60 + new Date().getMinutes();
  const [min, setMin] = useState(agoraMin());
  useEffect(() => { const t = setInterval(() => setMin(agoraMin()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    aulasDoPalacio().then((a) => {
      const o = separar(a).construir[0] ?? null;
      setObra(o);
      if (o?.aula != null) lerRoteiro(o.materia, o.curso, o.aula).then(setRoteiro).catch(() => {});
    }).catch(() => {});
  }, []);
  if (!obra) return null;
  const f = fase(min);
  const aviso = f === "aviso" ? "Faltam 10 min: feche a sala em que está e anote onde parou." : f === "parar" ? "21h30: hora de parar. Amanhã você continua daqui." : null;

  return (
    <section className={`mb-8 rounded-lg border p-5 ${aviso ? "border-brass bg-brass/10" : "border-line bg-surface"}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Hammer size={24} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Obra da noite · 20h30–21h30 · avisos às 21h20 e 21h30</div>
          <h2 className="mt-1 font-display text-[22px]">{obra.materia} <span className="text-ink-3">· {obra.curso} · aula {obra.aula}</span></h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">{obra.titulo.replace(/^Aula \d+ · /, "")}</p>
          {aviso && <p className="mt-2 flex items-center gap-1.5 text-[14px] font-semibold"><AlarmClock size={15} className="text-brass" /> {aviso}</p>}
        </div>
        <button onClick={() => setAberto(true)} disabled={!roteiro}
          className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold ${f === "obra" ? "bg-brand text-brand-ink" : "border border-line text-ink-2 hover:border-brass"} disabled:opacity-50`}>
          <FileText size={14} /> {roteiro ? "Ver roteiro" : "Roteiro em preparo"}
        </button>
      </div>
      {aberto && roteiro && createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => setAberto(false)}>
          <div className="max-h-[85vh] w-[min(760px,100%)] overflow-auto rounded-xl border border-line bg-surface p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1 eyebrow">{roteiro.revisado ? "Roteiro revisado" : "Roteiro automático (rascunho)"}</div>
              <button onClick={() => setAberto(false)} title="Fechar" className="text-ink-3 hover:text-ink"><X size={18} /></button>
            </div>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-[14px] leading-relaxed">{roteiro.texto}</pre>
          </div>
        </div>, document.body)}
    </section>
  );
}
