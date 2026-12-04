import { useEffect, useRef, useState } from "react";
import { Pause, Play, Timer, X } from "lucide-react";

const fmtHora = (d: Date) => d.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function bipe() {
  try {
    const c = new AudioContext();
    [0, 0.35, 0.7].forEach((t) => {
      const o = c.createOscillator(); const g = c.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(c.destination);
      g.gain.setValueAtTime(0.2, c.currentTime + t); o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.2);
    });
  } catch { /* sem som */ }
}

/** Cabeçalho: hora de Brasília + cronômetro de quantos minutos você quiser. */
export default function RelogioTimer() {
  const [agora, setAgora] = useState(new Date());
  const [fim, setFim] = useState<number | null>(null);
  const [resto, setResto] = useState<number | null>(null); // pausado: segundos restantes
  const [min, setMin] = useState("25");
  const [aberto, setAberto] = useState(false);
  const [acabou, setAcabou] = useState(false);
  const tocou = useRef(false);
  useEffect(() => { const t = setInterval(() => setAgora(new Date()), 1000); return () => clearInterval(t); }, []);

  const seg = resto ?? (fim ? Math.max(0, Math.round((fim - agora.getTime()) / 1000)) : null);
  useEffect(() => {
    if (fim && resto == null && seg === 0 && !tocou.current) { tocou.current = true; setAcabou(true); setFim(null); bipe(); }
  }, [seg]);

  const iniciar = () => { const m = Math.max(1, Math.min(600, Number(min) || 0)); tocou.current = false; setAcabou(false); setResto(null); setFim(Date.now() + m * 60000); setAberto(false); };
  const pausar = () => { if (resto == null && seg != null) { setResto(seg); } else if (resto != null) { setFim(Date.now() + resto * 1000); setResto(null); } };
  const cancelar = () => { setFim(null); setResto(null); setAcabou(false); };
  const ativo = fim != null || resto != null;

  return (
    <div className="relative flex items-center gap-2">
      <div className="text-right">
        <div className="num font-display text-[20px] leading-none tabular-nums">{fmtHora(agora)}</div>
        <div className="text-[10.5px] text-ink-3">Brasília</div>
      </div>
      {ativo ? (
        <div className="flex items-center gap-1 rounded-md border border-brass/60 px-2 py-1">
          <span className="num tabular-nums text-[15px] font-semibold">{mmss(seg ?? 0)}</span>
          <button onClick={pausar} title={resto == null ? "Pausar" : "Continuar"} className="p-1 text-ink-2">{resto == null ? <Pause size={13} /> : <Play size={13} />}</button>
          <button onClick={cancelar} title="Cancelar" className="p-1 text-ink-3"><X size={13} /></button>
        </div>
      ) : acabou ? (
        <button onClick={() => setAcabou(false)} className="animate-pulse rounded-md bg-brand px-2.5 py-1.5 text-[13px] font-semibold text-brand-ink">Tempo! ok</button>
      ) : (
        <button onClick={() => setAberto(!aberto)} title="Cronômetro" className="rounded-md border border-line p-2 text-ink-2 hover:border-brass"><Timer size={15} /></button>
      )}
      {aberto && !ativo && (
        <div className="absolute right-0 top-full z-30 mt-2 flex items-center gap-2 rounded-lg border border-line bg-surface p-3 shadow-lg">
          <input type="number" min={1} max={600} value={min} onChange={(e) => setMin(e.target.value)} onKeyDown={(e) => e.key === "Enter" && iniciar()}
            className="w-16 rounded-md border border-line bg-paper px-2 py-1.5 text-[14px] outline-none focus:border-brass" autoFocus />
          <span className="text-[13px] text-ink-3">min</span>
          <button onClick={iniciar} className="flex items-center gap-1 rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink"><Play size={13} /> Iniciar</button>
        </div>
      )}
    </div>
  );
}
