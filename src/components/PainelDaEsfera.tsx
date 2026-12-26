// Esfera clicada: o nome dela, o tamanho, os balões presos a ela e a lixeira. Salva sozinho.
import { MessageCirclePlus, Minus, Plus, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { BalaoDaEsfera } from "../esferas";
import { RAIOS, type EsferaSolta } from "../esferasSoltas";
import { CORES_RAMO } from "../mapaMental";
import { METAIS } from "../placaDoBalao";

const BOTAO = "grid h-7 w-7 place-items-center rounded hover:bg-white/15 disabled:opacity-30";
export function PainelDaEsfera({ esfera, onMudar, onTirar, onFechar }: { esfera: EsferaSolta; onMudar: (e: EsferaSolta) => void; onTirar: () => void; onFechar: () => void }) {
  const [t, setT] = useState(esfera.t), [b, setB] = useState<BalaoDaEsfera[]>(esfera.b ?? []), agora = useRef({ t, b, esfera, onMudar }); agora.current = { t, b, esfera, onMudar };
  const comTudo = (): EsferaSolta => { const { t, b, esfera } = agora.current, { b: _b, ...e } = esfera; return { ...e, t: t.trim() || esfera.t, ...(b.length ? { b } : {}) }; };
  const guardar = () => { const { esfera, onMudar } = agora.current, novo = comTudo(); if (JSON.stringify(novo) !== JSON.stringify(esfera)) onMudar(novo); };
  useEffect(() => { const k = setTimeout(guardar, 600); return () => clearTimeout(k); }, [t, b]);
  const saiu = useRef(false); useEffect(() => { saiu.current = false; return () => { saiu.current = true; queueMicrotask(() => { if (saiu.current) guardar(); }); }; }, []); // fechou antes de salvar: salva agora
  const i = RAIOS.reduce((m, r, j) => (Math.abs(r - esfera.r) < Math.abs(RAIOS[m] - esfera.r) ? j : m), 0), tam = (k: number) => onMudar({ ...comTudo(), r: RAIOS[k] }), mudaB = (k: number, m: Partial<BalaoDaEsfera>) => setB((l) => l.map((q, j) => (j === k ? { ...q, ...m } : q)));
  return <div role="dialog" aria-label="Esfera" className="pointer-events-auto max-h-[60vh] -translate-x-1/2 overflow-y-auto rounded-md border border-[#d9b45f]/60 bg-[#2b2118]/90 p-1.5 text-white shadow-lg"
    onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape" || (e.key === "Enter" && !(e.target as HTMLElement).closest("textarea,button"))) { e.preventDefault(); onFechar(); } }}>
    <div className="flex items-center gap-1">
    <input autoFocus value={t} onChange={(e) => setT(e.target.value)} onFocus={(e) => e.target.select()} aria-label="Nome da esfera" placeholder="Nome" maxLength={60} className="w-44 rounded bg-white/10 px-2 py-1 text-[13px] text-white outline-none focus:bg-white/20" />
    <button className={BOTAO} disabled={!i} onClick={() => tam(i - 1)} title="Diminuir" aria-label="Diminuir"><Minus size={14} /></button>
    <button className={BOTAO} disabled={i === RAIOS.length - 1} onClick={() => tam(i + 1)} title="Aumentar" aria-label="Aumentar"><Plus size={14} /></button>
    <button className={BOTAO} disabled={b.length >= 6} onClick={() => setB([...b, { t: "", p: b[b.length - 1]?.p ?? "ouro" }])} title="Pôr um balão nesta esfera" aria-label="Pôr um balão"><MessageCirclePlus size={15} /></button>
    <button className={BOTAO} onClick={onTirar} title="Tirar da sala" aria-label="Tirar da sala"><Trash2 size={14} /></button>
    <button className={BOTAO} onClick={onFechar} title="Fechar" aria-label="Fechar"><X size={14} /></button></div>
    {b.map((q, k) => <div key={k} className="mt-1.5 border-t border-white/15 pt-1.5">
      <div className="flex items-start gap-1"><textarea autoFocus={!q.t} value={q.t} rows={Math.min(4, 1 + q.t.split("\n").length)} onChange={(e) => mudaB(k, { t: e.target.value })} aria-label={`Texto do balão ${k + 1}`} placeholder="Escreva no balão…" maxLength={400} className="min-w-0 flex-1 resize-none rounded bg-white/10 px-2 py-1 text-[13px] text-white outline-none focus:bg-white/20" />
        <button className={BOTAO} onClick={() => setB(b.filter((_, j) => j !== k))} title="Tirar este balão" aria-label={`Tirar o balão ${k + 1}`}><Trash2 size={14} /></button></div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">{[...Object.entries(METAIS).map(([p, m]) => [p, m.nome, `linear-gradient(135deg, ${m.tons.join(", ")})`]), ...CORES_RAMO.map((c) => [c, "Esmalte desta cor", c])].map(([p, nome, fundo]) => <button key={p} onClick={() => mudaB(k, { p })} title={nome} aria-label={METAIS[p] ? nome : `Cor ${p}`} className={`h-[15px] w-[15px] rounded-full border border-white/30 ${q.p === p ? "ring-2 ring-white" : ""}`} style={{ background: fundo }} />)}</div>
    </div>)}
  </div>;
}
