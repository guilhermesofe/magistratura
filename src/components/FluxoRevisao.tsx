import { useEffect, useRef, useState } from "react";
import { BellRing, BookOpen, Brain, Pause, Play } from "lucide-react";

/** Etapas da revisão: 30 min relendo a apostila e 20 min no método do dia. Ao fim de cada uma, só avisa. */
const ETAPAS = [
  { id: "apostila", rotulo: "Releitura da apostila", minutos: 30, Icone: BookOpen, aviso: "30 min de apostila: hora de ir para o método do dia." },
  { id: "metodo", rotulo: "Método do dia", minutos: 20, Icone: Brain, aviso: "20 min de método: responda as questões e avalie a revisão." },
] as const;

function bipe() {
  try {
    const ctx = new AudioContext();
    [0, 0.35].forEach((t) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; g.gain.value = 0.15;
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2);
    });
  } catch { /* sem áudio: fica só o aviso na tela */ }
}

export default function FluxoRevisao() {
  const [etapa, setEtapa] = useState(0);
  const [segundos, setSegundos] = useState(0);
  const [rodando, setRodando] = useState(true);
  const avisado = useRef(-1);
  useEffect(() => {
    if (!rodando) return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [rodando]);

  const e = ETAPAS[etapa];
  const restante = e.minutos * 60 - segundos;
  const acabou = restante <= 0;
  useEffect(() => { if (acabou && avisado.current !== etapa) { avisado.current = etapa; bipe(); } }, [acabou, etapa]);
  const mm = (s: number) => `${s < 0 ? "+" : ""}${String(Math.floor(Math.abs(s) / 60)).padStart(2, "0")}:${String(Math.abs(s) % 60).padStart(2, "0")}`;

  function proxima() {
    setEtapa(1); setSegundos(0); setRodando(true);
    document.getElementById("metodo-do-dia")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className={`mt-8 flex flex-wrap items-center gap-3 rounded-md border px-4 py-3 ${acabou ? "border-brass bg-brass/15" : "border-line bg-surface"}`}>
      <e.Icone size={16} className="text-brass" />
      <span className="text-[13.5px] font-medium">{etapa + 1}/2 · {e.rotulo}</span>
      <span className={`num text-[15px] font-semibold ${acabou ? "text-brass" : "text-ink-2"}`}>{mm(restante)}</span>
      <button onClick={() => setRodando((r) => !r)} aria-label={rodando ? "Pausar" : "Continuar"} className="grid h-7 w-7 place-items-center rounded-md border border-line text-ink-3 hover:text-ink">
        {rodando ? <Pause size={13} /> : <Play size={13} />}
      </button>
      {acabou && <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink"><BellRing size={14} className="text-brass" /> {e.aviso}</span>}
      {etapa === 0 && (
        <button onClick={proxima} className={`ml-auto rounded-md px-3 py-1.5 text-[12.5px] font-semibold ${acabou ? "bg-brand text-brand-ink" : "border border-line text-ink-2 hover:border-brass"}`}>
          Ir para o método
        </button>
      )}
    </div>
  );
}
