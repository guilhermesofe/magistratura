// Editor do mapa mental (tela cheia). Tab: ramo dentro; Enter: ramo ao lado; o mapa se arruma sozinho e salva sozinho.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CornerDownRight, ListTree, Minus, Move, Plus, Sticker, Trash2, Undo2, Wand2, X } from "lucide-react";
import { adesivosDoMapa, arranjar, arrumado, comFilho, CORES_RAMO, corDoTexto, desenhar, fonteDe, fontesDoMapa, limites, medirNaTela, mudarNo, novoNo, paiDe, semNo, type Caixa, type MapaMental, type No } from "../mapaMental";
import { figurasDoMapa } from "../mapaNaParede";
import { PainelAdesivos } from "./PainelAdesivos";

export function EditorDoMapa({ mapa, onSalvar, onFechar, onMover, onApagar }: { mapa: MapaMental; onSalvar: (m: MapaMental) => void; onFechar: () => void; onMover: () => void; onApagar: () => void }) {
  const [m, setM] = useState(mapa), [sel, setSel] = useState(mapa.raiz.id), [painel, setPainel] = useState(false), [figs, setFigs] = useState(new Map<string, HTMLImageElement>()), [pronta, setPronta] = useState(false);
  const [ver, setVer] = useState({ x: 0, y: 0, k: 1 }), [tam, setTam] = useState({ w: 0, h: 0 });
  const tela = useRef<HTMLCanvasElement>(null), campo = useRef<HTMLTextAreaElement>(null), fundo = useRef<HTMLDivElement>(null);
  // salvar sozinho: pouco depois de cada mudança e ao sair
  const salvo = useRef(mapa), atual = useRef(m), cb = useRef(onSalvar); atual.current = m; cb.current = onSalvar;
  const gravar = useCallback(() => { if (atual.current !== salvo.current) { salvo.current = atual.current; cb.current(atual.current); } }, []);
  useEffect(() => { const t = setTimeout(gravar, 500); return () => clearTimeout(t); }, [m, gravar]);
  useEffect(() => gravar, [gravar]);
  // desfazer (Ctrl+Z): letras seguidas na mesma ideia contam como uma mudança só
  const antes = useRef<{ raiz: No; sel: string; tipo: string }[]>([]);
  const mudar = (raiz: No, tipo = "", novoSel = sel) => { const u = antes.current[antes.current.length - 1]; if (!tipo || u?.tipo !== tipo) antes.current = [...antes.current.slice(-99), { raiz: m.raiz, sel, tipo }]; setM({ ...m, raiz }); setSel(novoSel); };
  const desfazer = () => { const u = antes.current.pop(); if (u) { setM((q) => ({ ...q, raiz: u.raiz })); setSel(u.sel); } };

  useEffect(() => { fontesDoMapa().then(() => setPronta(true)); }, []);
  const ids = adesivosDoMapa(m.raiz).join("|");
  useEffect(() => { let vivo = true; figurasDoMapa(ids ? ids.split("|") : []).then((f) => { if (vivo) setFigs(f); }).catch(() => {}); return () => { vivo = false; }; }, [ids]);
  const cs = useMemo(() => arranjar(m.raiz, medirNaTela), [m.raiz, pronta]); // eslint-disable-line react-hooks/exhaustive-deps
  const c = cs.find((q) => q.no.id === sel) ?? cs[0], no = c.no, centro = no.id === m.raiz.id;
  const enquadrar = useCallback((cx: Caixa[], w0: number, h: number, esq: number) => { const l = limites(cx, 60), w = w0 - esq, k = Math.min(1.4, w / l.w, (h - 140) / l.h); setVer({ k, x: esq + w / 2 - (l.x0 + l.w / 2) * k, y: h / 2 + 10 - (l.y0 + l.h / 2) * k }); }, []);
  useLayoutEffect(() => { const e = fundo.current!, o = new ResizeObserver(() => setTam({ w: e.clientWidth, h: e.clientHeight })); o.observe(e); return () => o.disconnect(); }, []);
  useEffect(() => { if (tam.w) enquadrar(cs, tam.w, tam.h, painel ? 330 : 0); }, [tam, pronta, painel, enquadrar]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // a ideia em que se escreve nunca fica fora da tela
    if (!tam.w || arrasto.current) return; const esq = painel ? 330 : 0, x0 = ver.x + (c.x - c.w / 2) * ver.k, x1 = ver.x + (c.x + c.w / 2) * ver.k, y0 = ver.y + (c.y - c.h / 2) * ver.k, y1 = ver.y + (c.y + c.h / 2) * ver.k;
    if (x0 < esq || x1 > tam.w || y0 < 70 || y1 > tam.h - 50) enquadrar(cs, tam.w, tam.h, esq);
  }, [cs, sel]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const t = tela.current!, q = Math.min(2, devicePixelRatio || 1); if (!tam.w) return; if (t.width !== Math.round(tam.w * q) || t.height !== Math.round(tam.h * q)) { t.width = Math.round(tam.w * q); t.height = Math.round(tam.h * q); }
    const x = t.getContext("2d")!; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, t.width, t.height); x.setTransform(q * ver.k, 0, 0, q * ver.k, q * ver.x, q * ver.y); desenhar(x, cs, figs, c.no.id);
    x.strokeStyle = "#b8975e"; x.lineWidth = 2.5; x.beginPath(); x.roundRect(c.x - c.w / 2 - 5, c.y - c.h / 2 - 5, c.w + 10, c.h + 10, 16); x.stroke(); // a ideia escolhida
  }, [cs, figs, ver, tam, c]);
  useEffect(() => { const e = campo.current; if (e) { e.focus({ preventScroll: true }); e.setSelectionRange(e.value.length, e.value.length); } }, [sel]);

  const ramo = () => { const n = novoNo(); mudar(comFilho(m.raiz, sel, n), "", n.id); };
  const irmao = () => { const p = paiDe(m.raiz, sel); if (!p) return ramo(); const n = novoNo(); mudar(comFilho(m.raiz, p.id, n, sel), "", n.id); };
  const apagar = () => { const p = paiDe(m.raiz, sel); if (!p) return; const i = p.f.findIndex((f) => f.id === sel); mudar(semNo(m.raiz, sel), "", (p.f[i - 1] ?? p.f[i + 1] ?? p).id); };
  const pintar = (cor: string) => mudar(mudarNo(m.raiz, sel, (n) => ({ ...n, cor })));
  const fechar = () => { gravar(); onFechar(); };
  useEffect(() => { // Esc fecha o painel ou o mapa, sem fechar a apostila
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); if (painel) setPainel(false); else fechar(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.stopImmediatePropagation(); desfazer(); } };
    window.addEventListener("keydown", t, true); return () => window.removeEventListener("keydown", t, true);
  });
  // mouse: clicar escolhe a ideia; arrastar a ideia leva o ramo inteiro; arrastar o fundo anda; a roda aproxima
  const arrasto = useRef<{ x: number; y: number; id: string | null; vx: number; vy: number; dx: number; dy: number; raiz: No; andou: boolean } | null>(null);
  const desce = (e: React.PointerEvent) => {
    e.preventDefault(); const b = tela.current!.getBoundingClientRect(), x = (e.clientX - b.left - ver.x) / ver.k, y = (e.clientY - b.top - ver.y) / ver.k, a = [...cs].reverse().find((q) => Math.abs(x - q.x) < q.w / 2 + 4 && Math.abs(y - q.y) < q.h / 2 + 4);
    if (a) { setSel(a.no.id); campo.current?.focus({ preventScroll: true }); } tela.current!.setPointerCapture(e.pointerId);
    arrasto.current = { x: e.clientX, y: e.clientY, id: a?.pai ? a.no.id : null, vx: ver.x, vy: ver.y, dx: a?.no.dx ?? 0, dy: a?.no.dy ?? 0, raiz: m.raiz, andou: false };
  };
  const move = (e: React.PointerEvent) => {
    const a = arrasto.current; if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; if (!a.andou && Math.hypot(dx, dy) < 5) return;
    if (!a.andou && a.id) antes.current = [...antes.current.slice(-99), { raiz: a.raiz, sel: a.id, tipo: "" }]; a.andou = true;
    if (a.id) setM((q) => ({ ...q, raiz: mudarNo(a.raiz, a.id!, (n) => ({ ...n, dx: Math.round(a.dx + dx / ver.k), dy: Math.round(a.dy + dy / ver.k) })) })); else setVer((v) => ({ ...v, x: a.vx + dx, y: a.vy + dy }));
  };
  const roda = (e: React.WheelEvent) => { e.stopPropagation(); const b = tela.current!.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; setVer((v) => { const k = Math.min(3, Math.max(0.2, v.k * Math.exp(-e.deltaY * 0.0012))); return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k }; }); };
  const naParede = (f: number) => setM((q) => ({ ...q, m: Math.min(0.02, Math.max(0.0015, q.m * f)) }));

  const bot = "flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] hover:bg-black/8 disabled:opacity-35", segura = (e: React.MouseEvent) => e.preventDefault(), k = ver.k;
  const risco = <span className="mx-1 h-5 w-px bg-black/15" />;
  return createPortal(
    <div ref={fundo} data-editor-mapa className="fixed inset-0 z-[80] overflow-hidden bg-[#ece8e0] text-[#2b2520]" onPointerDown={(e) => e.stopPropagation()}>
      <canvas ref={tela} className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing" onPointerDown={desce} onPointerMove={move} onPointerUp={() => { arrasto.current = null; }} onPointerCancel={() => { arrasto.current = null; }} onWheel={roda} />
      <textarea ref={campo} value={no.t} spellCheck={false} aria-label="Texto da ideia" placeholder={centro ? "Tema" : "Ideia"} rows={Math.max(1, c.linhas.length)}
        onChange={(e) => mudar(mudarNo(m.raiz, sel, (n) => ({ ...n, t: e.target.value })), `texto:${sel}`)}
        onKeyDown={(e) => { e.stopPropagation(); if (e.nativeEvent.isComposing) return;
          if (e.key === "Tab") { e.preventDefault(); if (!e.shiftKey) ramo(); else { const p = paiDe(m.raiz, sel); if (p) setSel(p.id); } } else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); irmao(); }
          else if (e.key === "Backspace" && !no.t && !centro) { e.preventDefault(); apagar(); } }}
        className="absolute left-0 top-0 resize-none overflow-hidden border-0 bg-transparent p-0 text-center outline-none focus-visible:outline-none placeholder:text-current placeholder:opacity-50"
        style={{ font: fonteDe(c.nivel).replace("px ", "px/1.25 "), outline: "none", color: corDoTexto(c), caretColor: corDoTexto(c), width: Math.max(c.larg, c.tam * 3) + 8, transformOrigin: "0 0", transform: `translate(${ver.x + (c.x + c.tx - Math.max(c.larg, c.tam * 3) / 2 - 4) * k}px, ${ver.y + (c.y - (Math.max(1, c.linhas.length) * c.tam * 1.25) / 2) * k}px) scale(${k})` }} />
      <div className="absolute left-1/2 top-3 z-40 flex w-max max-w-[calc(100vw-260px)] -translate-x-1/2 flex-wrap items-center justify-center gap-0.5 rounded-lg border border-black/10 bg-[#fffbf3] px-2 py-1 shadow-lg" onMouseDown={segura}>
        <button className={bot} onClick={ramo} title="Cria uma ideia dentro desta (Tab)"><CornerDownRight size={16} />Ramo</button>
        <button className={bot} onClick={irmao} disabled={centro} title="Cria uma ideia ao lado desta (Enter)"><ListTree size={16} />Ao lado</button>{risco}
        {CORES_RAMO.map((q) => <button key={q} onClick={() => pintar(q)} disabled={centro} title="Cor do ramo" className={`mx-0.5 h-[18px] w-[18px] rounded-full disabled:opacity-25 ${!centro && c.cor === q ? "ring-2 ring-[#2b2520] ring-offset-2" : ""}`} style={{ background: q }} />)}{risco}
        <button className={bot} onClick={() => setPainel(!painel)} aria-pressed={painel} title="Colocar um adesivo nesta ideia"><Sticker size={16} />Adesivo</button>
        {no.s && <button className={bot} onClick={() => mudar(mudarNo(m.raiz, sel, ({ s: _s, ...n }) => n))} title="Tirar o adesivo desta ideia"><X size={15} />tirar</button>}{risco}
        <button className={bot} onClick={apagar} disabled={centro} title="Apagar esta ideia e o que está dentro dela"><Trash2 size={16} /></button>
        <button className={bot} onClick={desfazer} title="Desfazer (Ctrl+Z)"><Undo2 size={16} /></button>
        <button className={bot} onClick={() => mudar(arrumado(m.raiz))} title="Arrumar: volta tudo ao lugar automático"><Wand2 size={16} /></button>
      </div>
      <button onClick={fechar} title="Fechar (Esc)" className="absolute right-3 top-3 z-40 flex items-center gap-1.5 rounded-lg bg-[#2b2520] px-3 py-2 text-[13px] text-white hover:bg-black"><X size={16} />Fechar</button>
      <div className="absolute bottom-3 right-3 z-40 flex items-center gap-0.5 rounded-lg border border-black/10 bg-[#fffbf3] px-2 py-1 text-[13px] shadow-lg" onMouseDown={segura}>
        <span className="px-1 text-[#7a6f64]">Na parede:</span>
        <button className={bot} onClick={() => naParede(1 / 1.2)} title="Menor na parede"><Minus size={15} /></button><button className={bot} onClick={() => naParede(1.2)} title="Maior na parede"><Plus size={15} /></button>
        <button className={bot} onClick={() => { gravar(); onMover(); }} title="Escolher outro lugar na parede"><Move size={15} />mudar de lugar</button>
        <button className={`${bot} hover:text-[#a33]`} onClick={() => { if (confirm("Apagar este mapa mental inteiro?")) { salvo.current = atual.current; onApagar(); } }} title="Apagar o mapa inteiro"><Trash2 size={15} />apagar mapa</button>
      </div>
      <p className="pointer-events-none absolute bottom-4 left-4 text-[12.5px] text-[#7a6f64]">{painel ? "" : "Tab: ramo dentro · Enter: ao lado · Shift+Enter: outra linha · arraste para mover"}</p>
      {painel && <PainelAdesivos dica="Clique num adesivo: ele entra na ideia escolhida." onFechar={() => setPainel(false)} onPegar={(x) => mudar(mudarNo(m.raiz, sel, (n) => ({ ...n, s: x.i })))} />}
    </div>, document.body);
}
