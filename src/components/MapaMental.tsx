import { useEffect, useRef, useState } from "react";
import { Crosshair, Download, Link2, Plus, Trash2 } from "lucide-react";
import { lerDocMetodo, salvarDocMetodo } from "../db";
import { CORES_MAPA, adicionarFilho, alternarLigacao, atualizar, novoMapa, remover, type Mapa, type No } from "../mapa";

const LARG = (n: No) => Math.min(240, Math.max(90, n.texto.split("\n").reduce((a, l) => Math.max(a, l.length), 0) * 7.4 + 28));
const ALT = (n: No) => 22 + n.texto.split("\n").length * 19;

/**
 * Editor de mapa mental da aula. Clique seleciona; arrastar move; duplo clique edita;
 * Tab cria galho, Delete apaga. Arrastar o fundo desloca a vista e a roda do mouse dá zoom.
 * Salva sozinho.
 */
export default function MapaMental({ itemId, tema, onErro }: { itemId: number; tema: string; onErro: (e: string) => void }) {
  const [mapa, setMapa] = useState<Mapa | null>(null);
  const [sel, setSel] = useState<number | null>(1);
  const [editando, setEditando] = useState<number | null>(null);
  const [ligando, setLigando] = useState(false);
  const [vista, setVista] = useState({ x: 0, y: 0, z: 1 });
  const svg = useRef<SVGSVGElement>(null);
  const quadro = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState({ w: 800, h: 520 });
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const obs = new ResizeObserver(() => setTam({ w: el.clientWidth, h: el.clientHeight }));
    obs.observe(el);
    return () => obs.disconnect();
  }, [mapa === null]);
  const arraste = useRef<{ tipo: "no" | "fundo"; id?: number; x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    lerDocMetodo<Mapa>("mapas", itemId).then((m) => setMapa(m ?? novoMapa(tema))).catch((e) => onErro(String(e)));
  }, [itemId]);
  // salva 600 ms depois da última mudança
  useEffect(() => {
    if (!mapa) return;
    const t = setTimeout(() => salvarDocMetodo("mapas", itemId, mapa).catch((e) => onErro(String(e))), 600);
    return () => clearTimeout(t);
  }, [mapa]);

  if (!mapa) return null;
  const porId = new Map(mapa.nos.map((n) => [n.id, n]));
  const selecionado = sel !== null ? porId.get(sel) : undefined;

  function novoGalho() {
    if (sel === null) return;
    const r = adicionarFilho(mapa!, sel);
    setMapa(r.mapa); setSel(r.id); setEditando(r.id);
  }
  function apagar() {
    if (!selecionado || selecionado.pai === null) return;
    setMapa(remover(mapa!, selecionado.id)); setSel(selecionado.pai);
  }
  function teclas(ev: React.KeyboardEvent) {
    if (editando !== null) return;
    if (ev.key === "Tab") { ev.preventDefault(); novoGalho(); }
    if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); apagar(); }
    if (ev.key === "Enter" && sel !== null) { ev.preventDefault(); setEditando(sel); }
  }

  function aoPressionar(ev: React.PointerEvent, id?: number) {
    ev.stopPropagation();
    quadro.current?.focus();
    if (id !== undefined) {
      if (ligando && sel !== null) { setMapa(alternarLigacao(mapa!, sel, id)); setLigando(false); return; }
      setSel(id);
      const n = porId.get(id)!;
      arraste.current = { tipo: "no", id, x: ev.clientX, y: ev.clientY, ox: n.x, oy: n.y };
    } else {
      setSel(null); setEditando(null);
      arraste.current = { tipo: "fundo", x: ev.clientX, y: ev.clientY, ox: vista.x, oy: vista.y };
    }
    svg.current?.setPointerCapture(ev.pointerId);
  }
  function aoMover(ev: React.PointerEvent) {
    const a = arraste.current;
    if (!a) return;
    const dx = ev.clientX - a.x, dy = ev.clientY - a.y;
    if (a.tipo === "no") setMapa((m) => atualizar(m!, a.id!, { x: Math.round(a.ox + dx / vista.z), y: Math.round(a.oy + dy / vista.z) }));
    else setVista((v) => ({ ...v, x: a.ox + dx, y: a.oy + dy }));
  }

  function exportar() {
    const xs = mapa!.nos.flatMap((n) => [n.x - LARG(n) / 2, n.x + LARG(n) / 2]), ys = mapa!.nos.flatMap((n) => [n.y - ALT(n) / 2, n.y + ALT(n) / 2]);
    const x0 = Math.min(...xs) - 30, y0 = Math.min(...ys) - 30, w = Math.max(...xs) - x0 + 30, h = Math.max(...ys) - y0 + 30;
    const c = document.createElement("canvas");
    c.width = w * 2; c.height = h * 2;
    const g = c.getContext("2d")!;
    g.scale(2, 2); g.translate(-x0, -y0);
    g.fillStyle = "#fff"; g.fillRect(x0, y0, w, h);
    for (const n of mapa!.nos) if (n.pai !== null) { const p = porId.get(n.pai)!; g.strokeStyle = n.cor; g.lineWidth = 2.5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(n.x, n.y); g.stroke(); }
    g.setLineDash([6, 5]);
    for (const l of mapa!.ligacoes) { const a = porId.get(l.de)!, b = porId.get(l.para)!; g.strokeStyle = "#888"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    g.setLineDash([]);
    for (const n of mapa!.nos) {
      const lw = LARG(n), lh = ALT(n);
      g.fillStyle = n.pai === null ? n.cor : "#fff"; g.strokeStyle = n.cor; g.lineWidth = 2;
      g.beginPath(); g.roundRect(n.x - lw / 2, n.y - lh / 2, lw, lh, 8); g.fill(); g.stroke();
      g.fillStyle = n.pai === null ? "#fff" : "#222"; g.font = `${n.pai === null ? "600 " : ""}13px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      n.texto.split("\n").forEach((l, i, ls) => g.fillText(l, n.x, n.y + (i - (ls.length - 1) / 2) * 19, lw - 12));
    }
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png"); a.download = `Mapa mental - ${tema}.png`; a.click();
  }

  const botao = "flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[12px] text-ink-2 hover:border-brass hover:text-ink disabled:opacity-40";
  return (
    <div className="mt-4">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <button onClick={novoGalho} disabled={sel === null} className={botao} title="Tab"><Plus size={12} /> Galho</button>
        <button onClick={() => setLigando((l) => !l)} disabled={sel === null} className={`${botao} ${ligando ? "border-brass bg-brass/15 text-ink" : ""}`} title="Clique depois no outro tópico"><Link2 size={12} /> {ligando ? "Clique no outro tópico" : "Ligar"}</button>
        <button onClick={apagar} disabled={!selecionado || selecionado.pai === null} className={botao} title="Delete"><Trash2 size={12} /> Apagar</button>
        {selecionado && <span className="flex items-center gap-1 pl-1">{CORES_MAPA.map((c) => (
          <button key={c} onClick={() => setMapa(atualizar(mapa, selecionado.id, { cor: c }))} aria-label={`Cor ${c}`}
            className={`h-5 w-5 rounded-full border-2 ${selecionado.cor === c ? "border-ink" : "border-transparent"}`} style={{ background: c }} />
        ))}</span>}
        <button onClick={() => setVista({ x: 0, y: 0, z: 1 })} className={`${botao} ml-auto`}><Crosshair size={12} /> Centralizar</button>
        <button onClick={exportar} className={botao}><Download size={12} /> PNG</button>
      </div>
      <div ref={quadro} tabIndex={0} onKeyDown={teclas} className="relative h-[520px] overflow-hidden rounded-md border border-line bg-paper outline-none focus:border-brass">
        <svg ref={svg} className="h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
          onPointerDown={(e) => aoPressionar(e)} onPointerMove={aoMover} onPointerUp={() => (arraste.current = null)}
          onWheel={(e) => setVista((v) => ({ ...v, z: Math.min(2.5, Math.max(0.3, v.z * (e.deltaY < 0 ? 1.1 : 0.9))) }))}>
          <g transform={`translate(${tam.w / 2 + vista.x} ${tam.h / 2 + vista.y}) scale(${vista.z})`}>
            {mapa.nos.filter((n) => n.pai !== null).map((n) => { const p = porId.get(n.pai!)!; return <line key={`l${n.id}`} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke={n.cor} strokeWidth={2.5} />; })}
            {mapa.ligacoes.map((l) => { const a = porId.get(l.de), b = porId.get(l.para); return a && b && <line key={`g${l.de}-${l.para}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#888" strokeWidth={1.5} strokeDasharray="6 5" />; })}
            {mapa.nos.map((n) => {
              const w = LARG(n), h = ALT(n), centro = n.pai === null;
              return (
                <g key={n.id} onPointerDown={(e) => aoPressionar(e, n.id)} onDoubleClick={() => setEditando(n.id)} className="cursor-pointer">
                  <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={8} fill={centro ? n.cor : "var(--color-surface, #fff)"} stroke={n.cor} strokeWidth={sel === n.id ? 3.5 : 2} />
                  {editando === n.id ? (
                    <foreignObject x={n.x - w / 2} y={n.y - h / 2} width={Math.max(w, 200)} height={Math.max(h, 60)}>
                      <textarea autoFocus defaultValue={n.texto} onPointerDown={(e) => e.stopPropagation()}
                        onFocus={(e) => e.currentTarget.select()}
                        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur(); } if (e.key === "Escape") setEditando(null); }}
                        onBlur={(e) => { const t = e.currentTarget.value.trim(); if (t) setMapa(atualizar(mapa, n.id, { texto: t })); setEditando(null); quadro.current?.focus(); }}
                        className="h-full w-full resize-none rounded-md border-2 border-brass bg-paper p-1.5 text-[13px] text-ink outline-none" />
                    </foreignObject>
                  ) : n.texto.split("\n").map((l, i, ls) => (
                    <text key={i} x={n.x} y={n.y + (i - (ls.length - 1) / 2) * 19} textAnchor="middle" dominantBaseline="middle"
                      className={`text-[13px] ${centro ? "fill-white font-semibold" : "fill-ink"}`}>{l}</text>
                  ))}
                </g>
              );
            })}
          </g>
        </svg>
        <p className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-ink-3">Duplo clique edita (Shift+Enter quebra linha) · Tab cria galho · Delete apaga · arraste o fundo para mover · roda do mouse: zoom</p>
      </div>
    </div>
  );
}
