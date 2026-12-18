import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";

export interface Conceito { id: string; numero: number; titulo: string; nota: string; ligacao?: string; ponto?: [number, number, number]; dist?: number }

/** Tempo de leitura: 8 s + ~65 ms por letra (texto longo fica mais tempo). */
export const tempoDe = (c: Conceito) => Math.min(90000, 8000 + c.nota.length * 65);

/** Os conceitos de uma obra, um após o outro: passa sozinho no tempo de leitura; pausa, volta e avança (botões, ← → e espaço). */
export default function ConceitosObra({ itens, sobre, pedido, onFoco, onFechar }: { itens: Conceito[]; sobre?: Conceito; pedido?: { n: number; t: number } | null; onFoco: (c: Conceito, i: number) => void; onFechar: () => void }) {
  const [i, setI] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [ligacao, setLigacao] = useState(false);
  const [verSobre, setVerSobre] = useState(false);
  const [gasto, setGasto] = useState(0);
  const c = itens[i], total = tempoDe(c);
  const ir = (n: number) => { if (n < 0 || n >= itens.length) return; setI(n); setGasto(0); setLigacao(false); };
  const ref = useRef({ i, ir, onFechar, pausado }); ref.current = { i, ir, onFechar, pausado };
  useEffect(() => { onFoco(c, i); }, [i]);
  // clique num número preso na obra
  useEffect(() => { if (pedido) ir(pedido.n); }, [pedido?.t]);
  // relógio: parado enquanto pausado ou com a ligação aberta; no fim, vai para o próximo (no último, fica)
  useEffect(() => {
    if (pausado || ligacao || verSobre) return;
    const t = setInterval(() => setGasto((g) => g + 100), 100);
    return () => clearInterval(t);
  }, [pausado, ligacao, verSobre, i]);
  useEffect(() => { if (gasto >= total && i < itens.length - 1) ir(i + 1); }, [gasto]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const r = ref.current;
      if (e.key === "ArrowRight") r.ir(r.i + 1);
      else if (e.key === "ArrowLeft") r.ir(r.i - 1);
      else if (e.code === "Space") setPausado((p) => !p);
      else if (e.key === "Escape") r.onFechar();
      else return;
      e.preventDefault(); e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, []);
  const parado = pausado || ligacao || verSobre;
  return (
    <div className="absolute bottom-4 right-4 z-20 w-[420px] max-w-[calc(100%-2rem)] rounded-2xl bg-[#0f1f1a]/92 p-4 text-[#eef3ee] shadow-2xl">
      <div className="flex items-center gap-2 text-xs text-white/60">
        <span>{i + 1} de {itens.length}</span>
        <span className="flex-1" />
        <button onClick={onFechar} title="Fechar (Esc)" className="rounded p-1 hover:bg-white/10"><X size={16} /></button>
      </div>
      {/* fora dos conceitos: a obra e o porquê de ela estar aqui (abre com um clique) */}
      {sobre && (
        <div className="mb-2 border-b border-white/10 pb-2">
          <button onClick={() => setVerSobre(!verSobre)} className="text-[13px] font-semibold text-[#e2b553]">{verSobre ? "▾" : "▸"} {sobre.titulo}</button>
          {verSobre && <p className="mt-1 max-h-[30vh] overflow-auto whitespace-pre-line text-[13px] leading-relaxed text-white/85">{sobre.nota}</p>}
        </div>
      )}
      <h3 className="mt-1 font-display text-lg text-[#e2b553]">{c.titulo}</h3>
      <p className="mt-2 max-h-[38vh] overflow-auto whitespace-pre-line text-[14px] leading-relaxed">{c.nota}</p>
      {c.ligacao && (
        <div className="mt-3">
          <button onClick={() => setLigacao(!ligacao)} className="text-[13px] text-[#e2b553] underline-offset-2 hover:underline">
            {ligacao ? "▾" : "▸"} Como a obra se liga a este conceito
          </button>
          {ligacao && <p className="mt-1 rounded-lg bg-white/5 p-2 text-[13px] leading-relaxed text-white/85">{c.ligacao}</p>}
        </div>
      )}
      <div className="mt-3 h-1 overflow-hidden rounded bg-white/15"><div className="h-full bg-[#e2b553]" style={{ width: `${Math.min(100, (gasto / total) * 100)}%` }} /></div>
      <div className="mt-3 flex items-center justify-center gap-2">
        <button onClick={() => ir(i - 1)} disabled={i === 0} title="Anterior (←)" className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-30"><ChevronLeft size={18} /></button>
        <button onClick={() => setPausado(!pausado)} title={parado ? "Continuar (espaço)" : "Pausar (espaço)"} className="rounded-lg bg-[#e2b553] p-2 text-[#0f1f1a]">{parado ? <Play size={18} /> : <Pause size={18} />}</button>
        <button onClick={() => ir(i + 1)} disabled={i === itens.length - 1} title="Próximo (→)" className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-30"><ChevronRight size={18} /></button>
      </div>
    </div>
  );
}
