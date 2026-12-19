import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Pencil, Play, Plus, Trash2, X } from "lucide-react";

export interface Conceito { id: string; numero: number; titulo: string; nota: string; ligacao?: string; ponto?: [number, number, number]; dist?: number; superficie?: boolean }

/** Tempo de leitura: 8 s + ~65 ms por letra (texto longo fica mais tempo). */
export const tempoDe = (c: Conceito) => Math.min(90000, 8000 + c.nota.length * 65);

/** Os conceitos de uma obra, um após o outro: passa sozinho no tempo de leitura; pausa, volta e avança (botões, ← → e espaço). */
export default function ConceitosObra({ onEditando, itens, sobre, todos, pedido, onFoco, onFechar, onSalvar, pedirPonto }: { onEditando?: (e: boolean) => void; itens: Conceito[]; sobre?: Conceito; todos: Conceito[]; pedido?: { n: number; t: number } | null; onFoco: (c: Conceito, i: number) => void; onFechar: () => void; onSalvar: (l: Conceito[]) => Promise<void>; pedirPonto: (cb: ((p: [number, number, number]) => void) | null) => void }) {
  useEffect(() => { onEditando?.(true); return () => onEditando?.(false); }, []);
  // ao salvar, os números seguem a ordem da lista (o 0, "A obra", continua 0)
  const renumerar = (l: Conceito[]) => { let n = 0; return l.map((x) => ({ ...x, numero: x.numero === 0 ? 0 : ++n })); };
  return <Mostrar itens={itens} sobre={sobre} pedido={pedido} onFoco={onFoco} onFechar={onFechar} pedirPonto={pedirPonto}
    onSalvarUm={(c, depoisDe) => {
      if (!depoisDe) return onSalvar(todos.map((x) => (x.id === c.id ? c : x)));
      const k = todos.findIndex((x) => x.id === depoisDe.id); const l = [...todos]; l.splice(k + 1, 0, c); return onSalvar(renumerar(l));
    }}
    onRetirar={(c) => onSalvar(renumerar(todos.filter((x) => x.id !== c.id)))} />;
}

function Mostrar({ itens, sobre, pedido, onFoco, onFechar, pedirPonto, onSalvarUm, onRetirar }: { itens: Conceito[]; sobre?: Conceito; pedido?: { n: number; t: number } | null; onFoco: (c: Conceito, i: number) => void; onFechar: () => void;
  pedirPonto: (cb: ((p: [number, number, number]) => void) | null) => void; onSalvarUm: (c: Conceito, depoisDe?: Conceito) => Promise<void>; onRetirar: (c: Conceito) => Promise<void> }) {
  const [novo, setNovo] = useState(false);
  // editar só o conceito deste número, ali mesmo
  const [rascunho, setRascunho] = useState<Conceito | null>(null);
  const [escolhendo, setEscolhendo] = useState(false);
  const [i, setI] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [ligacao, setLigacao] = useState(false);
  const [verSobre, setVerSobre] = useState(false);
  const [gasto, setGasto] = useState(0);
  const vazia = itens.length === 0;
  // obra sem números: um conceito "vazio" só para a câmera mostrar a obra inteira e o "+ Acrescentar" criar o nº 1
  const c: Conceito = itens[i] ?? { id: "", numero: 0, titulo: "", nota: "", ponto: sobre?.ponto, dist: 3.4 }, total = tempoDe(c);
  const ir = (n: number) => { if (n < 0 || n >= itens.length) return; setI(n); setGasto(0); setLigacao(false); };
  const ref = useRef({ i, ir, onFechar, pausado, editandoUm: false }); ref.current = { i, ir, onFechar, pausado, editandoUm: !!rascunho };
  useEffect(() => { onFoco(c, i); }, [i]);
  // clique num número preso na obra
  useEffect(() => { if (pedido) ir(pedido.n); }, [pedido?.t]);
  // relógio: parado enquanto pausado ou com a ligação aberta; no fim, vai para o próximo (no último, fica)
  useEffect(() => {
    if (pausado || ligacao || verSobre || rascunho) return;
    const t = setInterval(() => setGasto((g) => g + 100), 100);
    return () => clearInterval(t);
  }, [pausado, ligacao, verSobre, rascunho, i]);
  useEffect(() => { if (gasto >= total && i < itens.length - 1) ir(i + 1); }, [gasto]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const r = ref.current;
      if (r.editandoUm) { e.stopImmediatePropagation(); return; }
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
  const parado = pausado || ligacao || verSobre || !!rascunho;
  return (
    <div className="absolute right-3 top-16 z-20 max-h-[calc(100%-5rem)] overflow-y-auto w-[340px] max-w-[calc(100%-2rem)] rounded-md bg-[#0f1f1a]/55 px-4 py-2.5 text-[#eef3ee] shadow-2xl backdrop-blur-sm [text-shadow:0_1px_2px_rgba(0,0,0,.6)]">
      <div className="flex items-center gap-2 text-xs text-white/60">
        {!vazia && <span>{i + 1} de {itens.length}</span>}
        <span className="flex-1" />
        <button onClick={() => { setNovo(true); setRascunho({ id: `c${Date.now()}`, numero: c.numero + 1, titulo: "", nota: "", ligacao: "", ponto: c.ponto, superficie: c.superficie, dist: 1.8 }); }} title="Acrescentar um conceito depois deste" className="flex items-center gap-1 rounded px-1.5 py-1 hover:bg-white/10"><Plus size={13} /> Acrescentar</button>
        {!vazia && <button onClick={async () => { if (!confirm(`Retirar o conceito ${c.numero}?`)) return; await onRetirar(c); setI((k) => Math.max(0, Math.min(k, itens.length - 2))); }} title="Retirar este conceito" className="rounded p-1 hover:bg-white/10 hover:text-red-300"><Trash2 size={13} /></button>}
        <button onClick={onFechar} title="Fechar (Esc)" className="rounded p-1 hover:bg-white/10"><X size={16} /></button>
      </div>
      {/* fora dos conceitos: a obra e o porquê de ela estar aqui (abre com um clique) */}
      {sobre?.titulo && (
        <div className="mb-2 border-b border-white/10 pb-2">
          <button onClick={() => setVerSobre(!verSobre)} className="text-[13px] font-semibold text-[#e2b553]">{verSobre ? "▾" : "▸"} {sobre.titulo}</button>
          {verSobre && <p className="mt-1 max-h-[30vh] overflow-auto whitespace-pre-line text-[13px] leading-relaxed text-white/85">{sobre.nota}</p>}
        </div>
      )}
      {rascunho ? (
        <div className="space-y-1">
          <input value={rascunho.titulo} placeholder="Título do conceito" autoFocus onChange={(e) => setRascunho({ ...rascunho, titulo: e.target.value })} className="w-full rounded border border-white/20 bg-black/40 px-2 py-0.5 text-[13px]" />
          <textarea value={rascunho.nota} onChange={(e) => setRascunho({ ...rascunho, nota: e.target.value })} rows={4} placeholder="O conceito" className="w-full rounded border border-white/20 bg-black/40 px-2 py-1 text-[12px]" />
          <textarea value={rascunho.ligacao ?? ""} onChange={(e) => setRascunho({ ...rascunho, ligacao: e.target.value })} rows={2} placeholder="Como a obra se liga a este conceito" className="w-full rounded border border-white/20 bg-black/40 px-2 py-1 text-[12px]" />
          <div className="flex flex-wrap items-center gap-1 text-[11.5px]">
            <button onClick={() => { if (escolhendo) { setEscolhendo(false); pedirPonto(null); return; } setEscolhendo(true); pedirPonto((p) => { setRascunho((r) => r && { ...r, ponto: p, superficie: true }); setEscolhendo(false); }); }}
              className={`rounded px-2 py-0.5 ${escolhendo ? "bg-[#e2b553] text-[#0f1f1a]" : "border border-white/20"}`}>{escolhendo ? "Clique na obra…" : "📍 Lugar do número"}</button>
            {[["Perto", 1], ["Médio", 1.8], ["Obra inteira", 3.4]].map(([r, d]) => (
              <button key={r} onClick={() => setRascunho({ ...rascunho, dist: d as number })} className={`rounded px-2 py-0.5 ${Math.abs((rascunho.dist ?? 1.8) - (d as number)) < 0.3 ? "bg-[#e2b553] text-[#0f1f1a]" : "border border-white/20"}`}>{r}</button>
            ))}
            <span className="flex-1" />
            <button onClick={() => { setRascunho(null); setNovo(false); setEscolhendo(false); pedirPonto(null); }} className="rounded px-2 py-0.5 hover:bg-white/10">Cancelar</button>
            <button onClick={async () => { await onSalvarUm(rascunho, novo ? c : undefined); if (novo) ir(i + 1); setRascunho(null); setNovo(false); setEscolhendo(false); pedirPonto(null); }} className="rounded bg-[#e2b553] px-2 py-0.5 font-semibold text-[#0f1f1a]">Salvar</button>
          </div>
        </div>
      ) : vazia ? null : <>
      <div className="flex items-center gap-2"><h3 className="font-display text-[15px] text-[#e2b553]">{c.numero}. {c.titulo}</h3>
        <button onClick={() => setRascunho({ ...c })} title="Editar este conceito" className="rounded p-0.5 text-white/60 hover:bg-white/10 hover:text-white"><Pencil size={12} /></button></div>
      <p className="mt-1 max-h-[22vh] overflow-auto whitespace-pre-line text-[12px] leading-snug">{c.nota}</p>
      {c.ligacao && (
        <div className="mt-3">
          <button onClick={() => setLigacao(!ligacao)} className="text-[12px] text-[#e2b553] underline-offset-2 hover:underline">
            {ligacao ? "▾" : "▸"} Como a obra se liga a este conceito
          </button>
          {ligacao && <p className="mt-1 rounded bg-white/5 p-2 text-[12px] leading-snug text-white/85">{c.ligacao}</p>}
        </div>
      )}
      </>}
      {!vazia && <>
      <div className="mt-2 h-0.5 overflow-hidden rounded bg-white/15"><div className="h-full bg-[#e2b553]" style={{ width: `${Math.min(100, (gasto / total) * 100)}%` }} /></div>
      <div className="mt-1.5 flex items-center justify-center gap-2">
        <button onClick={() => ir(i - 1)} disabled={i === 0} title="Anterior (←)" className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-30"><ChevronLeft size={18} /></button>
        <button onClick={() => setPausado(!pausado)} title={parado ? "Continuar (espaço)" : "Pausar (espaço)"} className="rounded-lg bg-[#e2b553] p-2 text-[#0f1f1a]">{parado ? <Play size={18} /> : <Pause size={18} />}</button>
        <button onClick={() => ir(i + 1)} disabled={i === itens.length - 1} title="Próximo (→)" className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-30"><ChevronRight size={18} /></button>
      </div>
      </>}
    </div>
  );
}

