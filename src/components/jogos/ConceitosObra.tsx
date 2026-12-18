import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Pencil, Play, Plus, Trash2, X } from "lucide-react";

export interface Conceito { id: string; numero: number; titulo: string; nota: string; ligacao?: string; ponto?: [number, number, number]; dist?: number; superficie?: boolean }

/** Tempo de leitura: 8 s + ~65 ms por letra (texto longo fica mais tempo). */
export const tempoDe = (c: Conceito) => Math.min(90000, 8000 + c.nota.length * 65);

/** Os conceitos de uma obra, um após o outro: passa sozinho no tempo de leitura; pausa, volta e avança (botões, ← → e espaço). */
export default function ConceitosObra({ onEditando, itens, sobre, todos, pedido, onFoco, onFechar, onSalvar, pedirPonto }: { onEditando?: (e: boolean) => void; itens: Conceito[]; sobre?: Conceito; todos: Conceito[]; pedido?: { n: number; t: number } | null; onFoco: (c: Conceito, i: number) => void; onFechar: () => void; onSalvar: (l: Conceito[]) => Promise<void>; pedirPonto: (cb: ((p: [number, number, number]) => void) | null) => void }) {
  const [editando, setEditando] = useState(false);
  useEffect(() => { onEditando?.(true); return () => onEditando?.(false); }, []);
  if (editando) return <EditarConceitos todos={todos} onVer={(c) => { const k = itens.findIndex((x) => x.id === c.id); if (k >= 0) onFoco(itens[k], k); }} pedirPonto={pedirPonto} onCancelar={() => { pedirPonto(null); setEditando(false); }} onSalvar={async (l) => { await onSalvar(l); setEditando(false); }} />;
  return <Mostrar itens={itens} sobre={sobre} pedido={pedido} onFoco={onFoco} onFechar={onFechar} onEditar={() => setEditando(true)}
    pedirPonto={pedirPonto} onSalvarUm={(c) => onSalvar(todos.map((x) => (x.id === c.id ? c : x)))} />;
}

function Mostrar({ itens, sobre, pedido, onFoco, onFechar, onEditar, pedirPonto, onSalvarUm }: { itens: Conceito[]; sobre?: Conceito; pedido?: { n: number; t: number } | null; onFoco: (c: Conceito, i: number) => void; onFechar: () => void; onEditar: () => void;
  pedirPonto: (cb: ((p: [number, number, number]) => void) | null) => void; onSalvarUm: (c: Conceito) => Promise<void> }) {
  // editar só o conceito deste número, ali mesmo
  const [rascunho, setRascunho] = useState<Conceito | null>(null);
  const [escolhendo, setEscolhendo] = useState(false);
  const [i, setI] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [ligacao, setLigacao] = useState(false);
  const [verSobre, setVerSobre] = useState(false);
  const [gasto, setGasto] = useState(0);
  const c = itens[i], total = tempoDe(c);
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
    <div className="absolute bottom-3 right-3 top-16 z-20 overflow-y-auto w-[340px] max-w-[calc(100%-2rem)] rounded-md bg-[#0f1f1a]/55 px-4 py-2.5 text-[#eef3ee] shadow-2xl backdrop-blur-sm [text-shadow:0_1px_2px_rgba(0,0,0,.6)]">
      <div className="flex items-center gap-2 text-xs text-white/60">
        <span>{i + 1} de {itens.length}</span>
        <span className="flex-1" />
        <button onClick={onEditar} title="Escrever, acrescentar ou retirar conceitos" className="flex items-center gap-1 rounded px-1.5 py-1 hover:bg-white/10"><Pencil size={13} /> Acrescentar ou retirar</button>
        <button onClick={onFechar} title="Fechar (Esc)" className="rounded p-1 hover:bg-white/10"><X size={16} /></button>
      </div>
      {/* fora dos conceitos: a obra e o porquê de ela estar aqui (abre com um clique) */}
      {sobre && (
        <div className="mb-2 border-b border-white/10 pb-2">
          <button onClick={() => setVerSobre(!verSobre)} className="text-[13px] font-semibold text-[#e2b553]">{verSobre ? "▾" : "▸"} {sobre.titulo}</button>
          {verSobre && <p className="mt-1 max-h-[30vh] overflow-auto whitespace-pre-line text-[13px] leading-relaxed text-white/85">{sobre.nota}</p>}
        </div>
      )}
      {rascunho ? (
        <div className="space-y-1">
          <input value={rascunho.titulo} onChange={(e) => setRascunho({ ...rascunho, titulo: e.target.value })} className="w-full rounded border border-white/20 bg-black/40 px-2 py-0.5 text-[13px]" />
          <textarea value={rascunho.nota} onChange={(e) => setRascunho({ ...rascunho, nota: e.target.value })} rows={4} className="w-full rounded border border-white/20 bg-black/40 px-2 py-1 text-[12px]" />
          <textarea value={rascunho.ligacao ?? ""} onChange={(e) => setRascunho({ ...rascunho, ligacao: e.target.value })} rows={2} placeholder="Como a obra se liga a este conceito" className="w-full rounded border border-white/20 bg-black/40 px-2 py-1 text-[12px]" />
          <div className="flex flex-wrap items-center gap-1 text-[11.5px]">
            <button onClick={() => { if (escolhendo) { setEscolhendo(false); pedirPonto(null); return; } setEscolhendo(true); pedirPonto((p) => { setRascunho((r) => r && { ...r, ponto: p, superficie: true }); setEscolhendo(false); }); }}
              className={`rounded px-2 py-0.5 ${escolhendo ? "bg-[#e2b553] text-[#0f1f1a]" : "border border-white/20"}`}>{escolhendo ? "Clique na obra…" : "📍 Lugar do número"}</button>
            {[["Perto", 1], ["Médio", 1.8], ["Obra inteira", 3.4]].map(([r, d]) => (
              <button key={r} onClick={() => setRascunho({ ...rascunho, dist: d as number })} className={`rounded px-2 py-0.5 ${Math.abs((rascunho.dist ?? 1.8) - (d as number)) < 0.3 ? "bg-[#e2b553] text-[#0f1f1a]" : "border border-white/20"}`}>{r}</button>
            ))}
            <span className="flex-1" />
            <button onClick={() => { setRascunho(null); setEscolhendo(false); pedirPonto(null); }} className="rounded px-2 py-0.5 hover:bg-white/10">Cancelar</button>
            <button onClick={async () => { await onSalvarUm(rascunho); setRascunho(null); setEscolhendo(false); pedirPonto(null); }} className="rounded bg-[#e2b553] px-2 py-0.5 font-semibold text-[#0f1f1a]">Salvar</button>
          </div>
        </div>
      ) : <>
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
      <div className="mt-2 h-0.5 overflow-hidden rounded bg-white/15"><div className="h-full bg-[#e2b553]" style={{ width: `${Math.min(100, (gasto / total) * 100)}%` }} /></div>
      <div className="mt-1.5 flex items-center justify-center gap-2">
        <button onClick={() => ir(i - 1)} disabled={i === 0} title="Anterior (←)" className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-30"><ChevronLeft size={18} /></button>
        <button onClick={() => setPausado(!pausado)} title={parado ? "Continuar (espaço)" : "Pausar (espaço)"} className="rounded-lg bg-[#e2b553] p-2 text-[#0f1f1a]">{parado ? <Play size={18} /> : <Pause size={18} />}</button>
        <button onClick={() => ir(i + 1)} disabled={i === itens.length - 1} title="Próximo (→)" className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-30"><ChevronRight size={18} /></button>
      </div>
    </div>
  );
}

const DIST = [{ r: "Perto", d: 1 }, { r: "Médio", d: 1.8 }, { r: "Obra inteira", d: 3.4 }];

/** Editor: você escreve os números e conceitos da obra, acrescenta e retira. O nº 0 é "A obra" (fica fora da sequência). */
function EditarConceitos({ todos, onVer, pedirPonto, onCancelar, onSalvar }: { todos: Conceito[]; onVer: (c: Conceito) => void; pedirPonto: (cb: ((p: [number, number, number]) => void) | null) => void; onCancelar: () => void; onSalvar: (l: Conceito[]) => Promise<void> }) {
  const [escolhendo, setEscolhendo] = useState<number | null>(null);
  const escolher = (k: number) => {
    if (escolhendo === k) { setEscolhendo(null); pedirPonto(null); return; }
    setEscolhendo(k);
    pedirPonto((p) => { mudar(k, { ponto: p, superficie: true }); setEscolhendo(null); });
  };
  const [lista, setLista] = useState<Conceito[]>(() => todos.map((c) => ({ ...c })));
  const [salvando, setSalvando] = useState(false);
  // um número por vez; a câmera vai até ele
  const [atual, setAtual] = useState(() => Math.min(1, todos.length - 1));
  useEffect(() => { const c = lista[atual]; if (c) onVer(c); }, [atual]);
  const mudar = (k: number, m: Partial<Conceito>) => setLista((l) => l.map((c, j) => (j === k ? { ...c, ...m } : c)));
  const acrescentar = () => setLista((l) => {
    const ult = l[l.length - 1];
    setAtual(l.length);
    return [...l, { id: "", numero: Math.max(0, ...l.map((c) => c.numero)) + 1, titulo: "", nota: "", ligacao: "", ponto: ult?.ponto, dist: 1.8 }];
  });
  // ao salvar, os números seguem a ordem da lista (o 0, "A obra", continua 0)
  const salvar = async () => {
    setSalvando(true);
    let n = 0; const pronta = lista.filter((c) => c.titulo.trim() || c.nota.trim()).map((c) => ({ ...c, numero: c.numero === 0 ? 0 : ++n }));
    try { await onSalvar(pronta); } finally { setSalvando(false); }
  };
  // as teclas de andar não valem enquanto você escreve
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onCancelar(); e.stopImmediatePropagation(); };
    window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true);
  }, []);
  const campo = "w-full rounded-md border border-white/15 bg-black/20 px-2 py-1 text-[12px] text-white outline-none focus:border-[#e2b553]";
  return (
    <div className="absolute bottom-3 right-3 top-16 z-20 flex w-[340px] max-w-[calc(100%-2rem)] flex-col rounded-md bg-[#0f1f1a]/55 backdrop-blur-sm px-4 py-2.5 text-[12px] [text-shadow:0_1px_2px_rgba(0,0,0,.6)] text-[#eef3ee] shadow-2xl">
      <div className="flex items-center gap-2">
        <h3 className="font-display text-[15px] text-[#e2b553]">Conceitos da obra</h3><span className="flex-1" />
        <button onClick={onCancelar} className="rounded px-2 py-1 text-sm hover:bg-white/10">Cancelar</button>
        <button onClick={salvar} disabled={salvando} className="rounded-lg bg-[#e2b553] px-3 py-1 text-sm font-semibold text-[#0f1f1a]">{salvando ? "Salvando…" : "Salvar"}</button>
      </div>
      <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-auto pr-1">
        <div className="flex items-center justify-between text-xs text-white/70">
          <button disabled={atual <= 0} onClick={() => { pedirPonto(null); setEscolhendo(null); setAtual(atual - 1); }} className="rounded p-1 hover:bg-white/10 disabled:opacity-30">◀</button>
          <span>{atual + 1} de {lista.length}</span>
          <button disabled={atual >= lista.length - 1} onClick={() => { pedirPonto(null); setEscolhendo(null); setAtual(atual + 1); }} className="rounded p-1 hover:bg-white/10 disabled:opacity-30">▶</button>
        </div>
        {lista.map((c, k) => k !== atual ? null : (
          <div key={k} className="rounded-lg border border-white/10 p-2">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#e2b553] text-xs font-bold text-[#0f1f1a]">{c.numero === 0 ? "★" : lista.slice(0, k + 1).filter((x) => x.numero !== 0).length}</span>
              <input value={c.titulo} onChange={(e) => mudar(k, { titulo: e.target.value })} placeholder={c.numero === 0 ? "A obra" : "Título do conceito"} className={campo} />
              <button onClick={() => { setLista((l) => l.filter((_, j) => j !== k)); setAtual(Math.max(0, k - 1)); }} title="Retirar" className="rounded p-1 text-white/60 hover:bg-white/10 hover:text-red-300"><Trash2 size={15} /></button>
            </div>
            <textarea value={c.nota} onChange={(e) => mudar(k, { nota: e.target.value })} rows={4} placeholder="O conceito" className={`${campo} mt-1`} />
            {c.numero !== 0 && <>
              <textarea value={c.ligacao ?? ""} onChange={(e) => mudar(k, { ligacao: e.target.value })} rows={2} placeholder="Como a obra se liga a este conceito" className={`${campo} mt-1`} />
              <button onClick={() => escolher(k)} className={`mt-1 w-full rounded-md px-2 py-1 text-left text-xs ${escolhendo === k ? "bg-[#e2b553] text-[#0f1f1a]" : "border border-white/15 hover:border-[#e2b553]"}`}>
                {escolhendo === k ? "Agora clique na obra, no lugar do número… (clique aqui para cancelar)" : c.superficie ? "📍 Número no lugar escolhido · mudar lugar" : "📍 Escolher o lugar do número na obra"}
              </button>
              <div className="mt-1 flex items-center gap-1 text-xs text-white/70">Zoom:
                {DIST.map((o) => <button key={o.r} onClick={() => mudar(k, { dist: o.d })} className={`rounded px-2 py-0.5 ${Math.abs((c.dist ?? 1.8) - o.d) < 0.3 ? "bg-[#e2b553] text-[#0f1f1a]" : "hover:bg-white/10"}`}>{o.r}</button>)}
              </div>
            </>}
          </div>
        ))}
        <button onClick={acrescentar} className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-white/25 py-2 text-sm hover:border-[#e2b553]"><Plus size={15} /> Acrescentar conceito</button>
      </div>
    </div>
  );
}
