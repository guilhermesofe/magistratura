// Escrever o mapa mental NA PRÓPRIA PAREDE (a apostila continua ao lado). Aqui ficam o texto, o teclado e os botões; quem desenha é a galeria.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import { Check, CornerDownRight, ListTree, Minus, Move, Plus, Sticker, Trash2, Undo2, Wand2, X } from "lucide-react";
import { acharNo, adesivosDoMapa, arrumado, comFilho, CORES_RAMO, fonteDe, fontesDoMapa, letraEm, medirNaTela, mudarNo, novoNo, paiDe, semNo, type Caixa, type Foco, type MapaMental, type No } from "../mapaMental";
import { figurasDoMapa } from "../mapaNaParede";
import { PainelAdesivos } from "./PainelAdesivos";

/** O que a galeria oferece: pintar o mapa na parede e manter a ideia à vista. */
export interface ParedeDoMapa { pintar: (sala: string, m: MapaMental, figs: Map<string, HTMLImageElement>, foco: Foco | null) => void; mostrar: (id: string, no: string, inteiro?: boolean) => void }
/** O que o editor oferece à galeria (o mouse acontece lá). */
export interface MaoDoMapa { id: string; desce: (c: Caixa, x: number, y: number, vezes: number, shift: boolean) => void; arrasta: (dx: number, dy: number) => void; lugar: (p: MapaMental["p"], n: MapaMental["n"]) => void; solta: () => void; focar: () => void; fechar: () => void; repintar: () => void; mapa: () => MapaMental }

export function EditorDoMapa({ sala, mapa, parede, mao, onSalvar, onFechar, onMover, onApagar }: { sala: string; mapa: MapaMental; parede: MutableRefObject<ParedeDoMapa | null>; mao: MutableRefObject<MaoDoMapa | null>;
  onSalvar: (m: MapaMental) => void; onFechar: () => void; onMover: (m: MapaMental) => void; onApagar: () => void }) {
  const [m, setM] = useState(mapa), [sel, setSel] = useState(mapa.raiz.id), [painel, setPainel] = useState(false), [figs, setFigs] = useState(new Map<string, HTMLImageElement>());
  const [ponta, setPonta] = useState({ a: 0, b: 0, cursor: true }), campo = useRef<HTMLTextAreaElement>(null);
  // salvar sozinho: pouco depois de cada mudança e ao sair
  const salvo = useRef(mapa), atual = useRef(m), cb = useRef(onSalvar); atual.current = m; cb.current = onSalvar;
  const gravar = useCallback(() => { if (atual.current !== salvo.current) { salvo.current = atual.current; cb.current(atual.current); } }, []);
  useEffect(() => { const t = setTimeout(gravar, 600); return () => clearTimeout(t); }, [m, gravar]);
  useEffect(() => gravar, [gravar]);
  // desfazer (Ctrl+Z): letras seguidas na mesma ideia contam como uma mudança só
  const antes = useRef<{ raiz: No; sel: string; tipo: string }[]>([]);
  const mudar = (raiz: No, tipo = "", novoSel = sel) => { const u = antes.current[antes.current.length - 1]; if (!tipo || u?.tipo !== tipo) antes.current = [...antes.current.slice(-99), { raiz: m.raiz, sel, tipo }]; setM({ ...m, raiz }); setSel(novoSel); };
  const desfazer = () => { const u = antes.current.pop(); if (u) { setM((q) => ({ ...q, raiz: u.raiz })); setSel(u.sel); } };

  const no = acharNo(m.raiz, sel) ?? m.raiz, centro = no.id === m.raiz.id, nivel = centro ? 0 : m.raiz.f.some((f) => f.id === no.id) ? 1 : 2;
  const corAtual = (() => { for (const f of m.raiz.f) { let c: string | undefined; const v = (n: No, cor?: string) => { const k = n.cor ?? cor; if (n.id === no.id) c = k; n.f.forEach((q) => v(q, k)); }; v(f); if (c) return c; } })();
  const ids = adesivosDoMapa(m.raiz).join("|");
  useEffect(() => { let vivo = true; figurasDoMapa(ids ? ids.split("|") : []).then((f) => { if (vivo) setFigs(f); }).catch(() => {}); return () => { vivo = false; }; }, [ids]);
  const pintar = () => parede.current?.pintar(sala, m, figs, { id: no.id, ...ponta }), pinta = useRef(pintar); pinta.current = pintar;
  useLayoutEffect(() => { pinta.current(); }, [m, figs, no.id, ponta]);
  useEffect(() => { let vivo = true; fontesDoMapa().then(() => { if (vivo) pinta.current(); }); parede.current?.mostrar(mapa.id, mapa.raiz.id, true); return () => { vivo = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const segurando = useRef<{ id: string; dx: number; dy: number; raiz: No; andou: boolean } | null>(null);
  useEffect(() => { if (!segurando.current) parede.current?.mostrar(m.id, no.id); }, [m, no.id, parede]); // a ideia em que se escreve nunca sai da vista
  // o campo de texto é invisível: o texto e o cursor aparecem na parede
  const lerPonta = () => { const e = campo.current; if (!e) return; const n = { a: e.selectionStart, b: e.selectionEnd, cursor: document.activeElement === e }; setPonta((p) => (p.a === n.a && p.b === n.b && p.cursor === n.cursor ? p : n)); };
  const pedido = useRef<[number, number] | null>(null);
  useLayoutEffect(() => { const e = campo.current; if (!e) return; e.focus({ preventScroll: true }); const [a, b] = pedido.current ?? [e.value.length, e.value.length]; pedido.current = null; e.setSelectionRange(a, b); lerPonta(); }, [sel]);
  useEffect(() => { document.addEventListener("selectionchange", lerPonta); return () => document.removeEventListener("selectionchange", lerPonta); }, []);

  const ramo = () => { const n = novoNo(); mudar(comFilho(m.raiz, sel, n), "", n.id); };
  const irmao = () => { const p = paiDe(m.raiz, sel); if (!p) return ramo(); const n = novoNo(); mudar(comFilho(m.raiz, p.id, n, sel), "", n.id); };
  const apagar = () => { const p = paiDe(m.raiz, sel); if (!p) return; const i = p.f.findIndex((f) => f.id === sel); mudar(semNo(m.raiz, sel), "", (p.f[i - 1] ?? p.f[i + 1] ?? p).id); };
  const fechar = () => { gravar(); onFechar(); };
  // o mouse na parede: clicar põe o cursor na letra; dois cliques marcam o texto; arrastar leva o ramo (ou o mapa inteiro, pelo tema)
  mao.current = {
    id: m.id, mapa: () => atual.current, fechar, repintar: () => pinta.current(), focar: () => campo.current?.focus({ preventScroll: true }),
    desce: (c, x, y, vezes, shift) => {
      const i = letraEm(c, x, y, medirNaTela), t: [number, number] = vezes > 1 ? [0, c.no.t.length] : shift && c.no.id === sel ? [Math.min(ponta.a, i), Math.max(ponta.b, i)] : [i, i];
      if (c.no.id === sel) { campo.current?.focus({ preventScroll: true }); campo.current?.setSelectionRange(...t); lerPonta(); } else { pedido.current = t; setSel(c.no.id); }
      segurando.current = { id: c.no.id, dx: c.no.dx ?? 0, dy: c.no.dy ?? 0, raiz: m.raiz, andou: false };
    },
    arrasta: (dx, dy) => { const a = segurando.current; if (!a) return; if (!a.andou) { a.andou = true; antes.current = [...antes.current.slice(-99), { raiz: a.raiz, sel: a.id, tipo: "" }]; } setM((q) => ({ ...q, raiz: mudarNo(a.raiz, a.id, (n) => ({ ...n, dx: Math.round(a.dx + dx), dy: Math.round(a.dy + dy) })) })); },
    lugar: (p, n) => setM((q) => ({ ...q, p, n })), solta: () => { segurando.current = null; },
  };
  useEffect(() => () => { mao.current = null; }, [mao]);
  useEffect(() => { // Esc fecha o painel ou termina o mapa, sem fechar a apostila
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); if (painel) { setPainel(false); campo.current?.focus({ preventScroll: true }); } else fechar(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && document.activeElement === campo.current) { e.preventDefault(); e.stopImmediatePropagation(); desfazer(); } };
    window.addEventListener("keydown", t, true); return () => window.removeEventListener("keydown", t, true);
  });
  const tamanho = (f: number) => setM((q) => ({ ...q, m: Math.min(0.02, Math.max(0.0015, q.m * f)) }));

  const bot = "flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-1 text-[12.5px] hover:bg-black/8 disabled:opacity-35", barra = "pointer-events-auto flex flex-wrap items-center rounded-lg border border-black/10 bg-[#fffbf3] px-1.5 py-1 text-[#2b2520] shadow-lg", segura = (e: React.MouseEvent) => e.preventDefault();
  const risco = <span className="mx-1 h-4 w-px bg-black/15" />;
  return (
    <div data-editor-mapa className="pointer-events-none absolute inset-0 z-30" onPointerDown={(e) => e.stopPropagation()}>
      <textarea ref={campo} value={no.t} spellCheck={false} aria-label="Texto da ideia" tabIndex={-1} onFocus={lerPonta} onBlur={lerPonta} onSelect={lerPonta}
        onChange={(e) => mudar(mudarNo(m.raiz, no.id, (n) => ({ ...n, t: e.target.value })), `texto:${no.id}`)}
        onKeyDown={(e) => { e.stopPropagation(); if (e.nativeEvent.isComposing) return;
          if (e.key === "Tab") { e.preventDefault(); if (!e.shiftKey) ramo(); else { const p = paiDe(m.raiz, sel); if (p) setSel(p.id); } } else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); irmao(); }
          else if (e.key === "Backspace" && !no.t && !centro) { e.preventDefault(); apagar(); } }}
        className="absolute left-1/2 top-1/2 h-24 resize-none overflow-hidden opacity-0" style={{ font: fonteDe(nivel), width: nivel ? 238 : 308, padding: 0, border: 0 }} />
      <div className={`${barra} absolute left-2 right-2 top-2 mx-auto w-fit justify-center`} onMouseDown={segura}>
        <button className={bot} onClick={ramo} title="Cria uma ideia dentro desta (Tab)"><CornerDownRight size={15} />Ramo</button>
        <button className={bot} onClick={irmao} disabled={centro} title="Cria uma ideia ao lado desta (Enter)"><ListTree size={15} />Ao lado</button>{risco}
        {CORES_RAMO.map((q) => <button key={q} onClick={() => mudar(mudarNo(m.raiz, no.id, (n) => ({ ...n, cor: q })))} disabled={centro} title="Cor do ramo" className={`mx-[3px] h-4 w-4 rounded-full disabled:opacity-25 ${!centro && corAtual === q ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`} style={{ background: q }} />)}{risco}
        <button className={bot} onClick={() => setPainel(!painel)} aria-pressed={painel} title="Colocar um adesivo nesta ideia"><Sticker size={15} />Adesivo</button>
        {no.s && <button className={bot} onClick={() => mudar(mudarNo(m.raiz, no.id, ({ s: _s, ...n }) => n))} title="Tirar o adesivo desta ideia"><X size={14} />tirar</button>}{risco}
        <button className={bot} onClick={apagar} disabled={centro} title="Apagar esta ideia e o que está dentro dela"><Trash2 size={15} /></button>
        <button className={bot} onClick={desfazer} title="Desfazer (Ctrl+Z)"><Undo2 size={15} /></button>
        <button className={bot} onClick={() => mudar(arrumado(m.raiz))} title="Arrumar: volta tudo ao lugar automático"><Wand2 size={15} /></button>
        <button onClick={fechar} title="Terminar (Esc)" className="ml-1.5 flex items-center gap-1 rounded bg-[#2b2520] px-2 py-1 text-[12.5px] text-white hover:bg-black"><Check size={14} />Pronto</button>
      </div>
      <div className="absolute bottom-2 left-2 right-2 flex flex-wrap items-center justify-between gap-1">
        <p className="rounded bg-black/45 px-2 py-1 text-[11.5px] text-white/90">Tab: dentro · Enter: ao lado · Esc: terminar · roda do mouse: chegar perto</p>
        <div className={barra} onMouseDown={segura}>
          <button className={bot} onClick={() => tamanho(1 / 1.2)} title="Mapa menor"><Minus size={14} /></button><button className={bot} onClick={() => tamanho(1.2)} title="Mapa maior"><Plus size={14} /></button>
          <button className={bot} onClick={() => { gravar(); onMover(m); }} title="Levar o mapa para outra parede"><Move size={14} />mudar de lugar</button>
          <button className={`${bot} hover:text-[#a33]`} onClick={() => { if (confirm("Apagar este mapa mental inteiro?")) { salvo.current = atual.current; onApagar(); } }} title="Apagar o mapa inteiro"><Trash2 size={14} />apagar mapa</button>
        </div>
      </div>
      {painel && <div className="pointer-events-auto"><PainelAdesivos dica="Clique num adesivo: ele entra na ideia escolhida." onFechar={() => setPainel(false)} onPegar={(x) => { mudar(mudarNo(m.raiz, no.id, (n) => ({ ...n, s: x.i }))); setPainel(false); campo.current?.focus({ preventScroll: true }); }} /></div>}
    </div>
  );
}
