// Esfera clicada: o nome dela, o tamanho, as legendas penduradas embaixo, os balões presos a ela e a lixeira. Salva sozinho.
import { MessageCirclePlus, Minus, Plus, Tag, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { BalaoDaEsfera } from "../esferas";
import { comRaio, LETRAS, RAIOS, type EsferaSolta } from "../esferasSoltas";
import { CORES_RAMO } from "../mapaMental";
import { METAIS } from "../placaDoBalao";
import { acompanhar, BOTOES_DE_ESTILO, estiloDaTecla, estilizar } from "../estilos";

const BOTAO = "grid h-7 w-7 place-items-center rounded hover:bg-white/15 disabled:opacity-30";
/** Enter abre uma linha nova no nome e nas legendas (usuário, 31/12); Esc fecha. */
const linhas = (s: string) => Math.min(4, s.split("\n").length);
export function PainelDaEsfera({ esfera, onMudar, onTirar, onFechar }: { esfera: EsferaSolta; onMudar: (e: EsferaSolta) => void; onTirar: () => void; onFechar: () => void }) {
  const [t, setT] = useState(esfera.t), [b, setB] = useState<BalaoDaEsfera[]>(esfera.b ?? []), [it, setIt] = useState<string[]>(esfera.itens ?? []), agora = useRef({ t, b, it, esfera, onMudar }); agora.current = { t, b, it, esfera, onMudar };
  const comTudo = (): EsferaSolta => { const { t, b, it, esfera } = agora.current, { b: _b, itens: _i, ...e } = esfera, itens = it.map((q) => q.trim()).filter(Boolean); return { ...e, t: t.trim() || esfera.t, ...(itens.length ? { itens } : {}), ...(b.length ? { b } : {}) }; };
  const guardar = () => { const { esfera, onMudar } = agora.current, novo = comTudo(); if (JSON.stringify(novo) !== JSON.stringify(esfera)) onMudar(novo); };
  useEffect(() => { const k = setTimeout(guardar, 600); return () => clearTimeout(k); }, [t, b, it]);
  const saiu = useRef(false); useEffect(() => { saiu.current = false; return () => { saiu.current = true; queueMicrotask(() => { if (saiu.current) guardar(); }); }; }, []); // fechou antes de salvar: salva agora
  const i = RAIOS.reduce((m, r, j) => (Math.abs(r - esfera.r) < Math.abs(RAIOS[m] - esfera.r) ? j : m), 0), tam = (k: number) => onMudar(comRaio(comTudo(), RAIOS[k])), j = LETRAS.reduce((m, v, q) => (Math.abs(v - (esfera.le ?? 1)) < Math.abs(LETRAS[m] - (esfera.le ?? 1)) ? q : m), 0), letra = (k: number) => onMudar({ ...comTudo(), le: LETRAS[k] }), mudaB = (k: number, m: Partial<BalaoDaEsfera>) => setB((l) => l.map((q, j) => (j === k ? { ...q, ...m } : q)));
  /** Negrito, itálico ou sublinhado no que está escolhido no campo do balão k (sem escolha: no balão inteiro). */
  const campos = useRef<(HTMLTextAreaElement | null)[]>([]), estilo = (k: number, s: number) => { const c = campos.current[k], q = b[k]; if (c && q) mudaB(k, { e: estilizar(q.t, q.e, c.selectionStart, c.selectionEnd, s) }); };
  return <div role="dialog" aria-label="Esfera" className="pointer-events-auto max-h-[60vh] -translate-x-1/2 overflow-y-auto rounded-md border border-[#d9b45f]/60 bg-[#2b2118]/90 p-1.5 text-white shadow-lg"
    onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape" || (e.key === "Enter" && !(e.target as HTMLElement).closest("textarea,button"))) { e.preventDefault(); onFechar(); } }}>
    <div className="flex items-center gap-1">
    <textarea autoFocus value={t} rows={linhas(t)} onChange={(e) => setT(e.target.value)} onFocus={(e) => e.target.select()} aria-label="Nome da esfera" placeholder="Nome" maxLength={120} className="w-44 resize-none rounded bg-white/10 px-2 py-1 text-[13px] text-white outline-none focus:bg-white/20" />
    <button className={BOTAO} disabled={it.length >= 6} onClick={() => setIt([...it, ""])} title="Pendurar uma legenda embaixo" aria-label="Pôr uma legenda"><Tag size={14} /></button>
    <button className={BOTAO} disabled={b.length >= 6} onClick={() => setB([...b, { t: "", p: b[b.length - 1]?.p ?? "ouro" }])} title="Pôr um balão nesta esfera" aria-label="Pôr um balão"><MessageCirclePlus size={15} /></button>
    <button className={BOTAO} onClick={onTirar} title="Tirar da sala" aria-label="Tirar da sala"><Trash2 size={14} /></button>
    <button className={BOTAO} onClick={onFechar} title="Fechar" aria-label="Fechar"><X size={14} /></button></div>
    <div className="mt-1 flex items-center justify-center gap-4 text-[12px]">{([["Esfera", "a esfera", i, RAIOS.length, tam], ["Letra", "a letra", j, LETRAS.length, letra]] as const).map(([nome, qual, k, n, muda]) => <div key={nome} className="flex items-center gap-0.5"><span className="mr-1 opacity-80">{nome}</span>
      <button className={BOTAO} disabled={!k} onClick={() => muda(k - 1)} title={`Diminuir ${qual}`} aria-label={`Diminuir ${qual}`}><Minus size={14} /></button>
      <button className={BOTAO} disabled={k === n - 1} onClick={() => muda(k + 1)} title={`Aumentar ${qual}`} aria-label={`Aumentar ${qual}`}><Plus size={14} /></button></div>)}</div>
    {!!it.length && <div className="mt-1.5 grid gap-1 border-t border-white/15 pt-1.5">{it.map((q, k) => <div key={k} className="flex items-center gap-1"><textarea autoFocus={!q} value={q} rows={linhas(q)} onChange={(e) => setIt(it.map((x, j) => (j === k ? e.target.value : x)))} aria-label={`Legenda ${k + 1}`} placeholder="Legenda" maxLength={120} className="min-w-0 flex-1 resize-none rounded bg-white/10 px-2 py-1 text-[13px] text-white outline-none focus:bg-white/20" />
      <button className={BOTAO} onClick={() => setIt(it.filter((_, j) => j !== k))} title="Tirar esta legenda" aria-label={`Tirar a legenda ${k + 1}`}><Trash2 size={14} /></button></div>)}</div>}
    {b.map((q, k) => <div key={k} className="mt-1.5 border-t border-white/15 pt-1.5">
      <div className="flex items-start gap-1"><textarea ref={(c) => { campos.current[k] = c; }} autoFocus={!q.t} value={q.t} rows={Math.min(4, 1 + q.t.split("\n").length)} onChange={(e) => mudaB(k, { t: e.target.value, ...(q.e ? { e: acompanhar(q.t, e.target.value, q.e) } : {}) })}
        onKeyDown={(e) => { const s = (e.ctrlKey || e.metaKey) && !e.altKey ? estiloDaTecla(e.key) : undefined; if (s) { e.preventDefault(); estilo(k, s); } }} aria-label={`Texto do balão ${k + 1}`} placeholder="Escreva no balão…" maxLength={400} className="min-w-0 flex-1 resize-none rounded bg-white/10 px-2 py-1 text-[13px] text-white outline-none focus:bg-white/20" />
        <button className={BOTAO} onClick={() => setB(b.filter((_, j) => j !== k))} title="Tirar este balão" aria-label={`Tirar o balão ${k + 1}`}><Trash2 size={14} /></button></div>
      <div className="mt-1 flex gap-1">{BOTOES_DE_ESTILO.map(([s, letra, nome, tecla]) => <button key={s} className={`${BOTAO} font-display text-[15px] ${s === 1 ? "font-extrabold" : s === 2 ? "italic" : "underline"}`} title={`${nome} (Ctrl+${tecla.toUpperCase()}): no trecho escolhido ou no balão inteiro`} aria-label={`${nome} no balão ${k + 1}`} onMouseDown={(e) => e.preventDefault()} onClick={() => estilo(k, s)}>{letra}</button>)}</div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">{[...Object.entries(METAIS).map(([p, m]) => [p, m.nome, `linear-gradient(135deg, ${m.tons.join(", ")})`]), ...CORES_RAMO.map((c) => [c, "Esmalte desta cor", c])].map(([p, nome, fundo]) => <button key={p} onClick={() => mudaB(k, { p })} title={nome} aria-label={METAIS[p] ? nome : `Cor ${p}`} className={`h-[15px] w-[15px] rounded-full border border-white/30 ${q.p === p ? "ring-2 ring-white" : ""}`} style={{ background: fundo }} />)}</div>
    </div>)}
  </div>;
}
