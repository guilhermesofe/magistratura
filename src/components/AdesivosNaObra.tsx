// Colar, mover, aumentar, girar e tirar adesivos na obra aberta. Tudo salva sozinho.
import { useEffect, useRef, useState, type RefObject } from "react";
import { BringToFront, SendToBack, Minus, Plus, RotateCcw, RotateCw, Sticker, Trash2 } from "lucide-react";
import { bancoDeAdesivos, figura, mudarCamada, propDoAdesivo, type Adesivo, type ItemAdesivo } from "../adesivos";
import type { P3 } from "../contorno";
import { PainelAdesivos } from "./PainelAdesivos";

/** O que a cena 3D oferece: colar sob um ponto da tela, achar o adesivo sob ele e dizer onde um adesivo está na tela. */
export interface CenaAdesivos { colar: (x: number, y: number, t: number | null, prop: number, /** figurinha do usuário: nasce maior, para ler */ minha?: boolean) => { p: P3; n: P3; t: number } | null; achar: (x: number, y: number) => string | null; meio: (id: string) => { x: number; y: number; prop: number } | null; tela: (id: string) => { x: number; y: number } | null }

export function AdesivosNaObra({ caixa, cena, lista, onMudar, painel, setPainel, lugar = "left-3", titulo = "Colar adesivos na obra", dica }: { /** onde fica o botão, o que ele diz e a dica do painel (na sala: em qualquer lugar) */ lugar?: string; titulo?: string; dica?: string; painel: boolean; setPainel: (v: boolean) => void; caixa: RefObject<HTMLDivElement>; cena: RefObject<CenaAdesivos | null>; lista: Adesivo[]; onMudar: (l: Adesivo[]) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const [mao, setMao] = useState<{ x: ItemAdesivo; id?: string; ini: [number, number]; solto: boolean } | null>(null); // adesivo na mão (seguindo o mouse); solto: pego com um clique
  const atual = useRef(lista); atual.current = lista;
  const mudar = (l: Adesivo[]) => { atual.current = l; onMudar(l); };
  const fantasma = useRef<HTMLImageElement>(null), barra = useRef<HTMLDivElement>(null), onde = useRef<[number, number]>([0, 0]), maoRef = useRef(mao); maoRef.current = mao;
  const segue = () => { if (fantasma.current) fantasma.current.style.transform = `translate(${onde.current[0]}px, ${onde.current[1]}px) translate(-50%, -50%)`; };
  const pegar = (x: ItemAdesivo, e: { clientX: number; clientY: number }, id?: string) => { onde.current = [e.clientX, e.clientY]; setMao({ x, id, ini: [e.clientX, e.clientY], solto: false }); };
  useEffect(segue, [mao]);

  // clicar num adesivo já colado: seleciona; arrastar: muda de lugar (antes do giro da câmera)
  useEffect(() => {
    const el = caixa.current; if (!el) return;
    const desce = (e: PointerEvent) => {
      if ((e.target as HTMLElement).tagName !== "CANVAS" || maoRef.current) return;
      const id = cena.current?.achar(e.clientX, e.clientY) ?? null; setSel(id); if (!id) return;
      e.stopPropagation(); e.preventDefault(); const a = atual.current.find((q) => q.id === id);
      const p = { clientX: e.clientX, clientY: e.clientY }; bancoDeAdesivos().then((l) => { const x = l.find((q) => q.i === a?.s); if (x && !soltou) pegar(x, p, id); }).catch(() => {});
      let soltou = false; window.addEventListener("pointerup", () => { soltou = true; }, { once: true });
    };
    const passa = (e: PointerEvent) => { const c = e.target as HTMLElement; if (c.tagName === "CANVAS" && !e.buttons) c.style.cursor = cena.current?.achar(e.clientX, e.clientY) ? "grab" : ""; }; // mãozinha: dá para pegar
    el.addEventListener("pointerdown", desce, true); el.addEventListener("pointermove", passa); return () => { el.removeEventListener("pointerdown", desce, true); el.removeEventListener("pointermove", passa); };
  }, [caixa, cena]);
  useEffect(() => {
    if (!mao) return;
    const move = (e: PointerEvent) => { onde.current = [e.clientX, e.clientY]; segue(); };
    const solta = (e: PointerEvent) => {
      const andou = Math.hypot(e.clientX - mao.ini[0], e.clientY - mao.ini[1]) > 6, noPainel = !!(e.target as HTMLElement).closest?.("[data-painel-adesivos]") || !!document.elementsFromPoint(e.clientX, e.clientY).find((q) => q.hasAttribute("data-painel-adesivos"));
      if (mao.id) { setMao(null); if (!andou) return; } // só um clique no adesivo colado: fica selecionado
      else if (!andou && !mao.solto) { setMao({ ...mao, solto: true }); return; } // clicou na figura: ela fica na mão até o próximo clique
      else if (noPainel) { setMao(null); return; }
      const velho = atual.current.find((a) => a.id === mao.id), r = cena.current?.colar(e.clientX, e.clientY, velho?.t ?? null, propDoAdesivo(mao.x), !!mao.x.u);
      if (!r) { if (!mao.id) setMao({ ...mao, solto: true }); return; } // fora da obra: continua na mão (ou volta para onde estava)
      if (velho) mudar(mudarCamada(atual.current.map((a) => (a.id === velho.id ? { ...a, ...r } : a)), velho.id, true)); // o que se move fica por cima
      else { const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; mudar([...atual.current, { id, s: mao.x.i, ...r, g: 0 }]); setSel(id); setMao(null); }
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", solta);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", solta); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mao]);
  const tirar = () => { mudar(atual.current.filter((a) => a.id !== sel)); setSel(null); };
  useEffect(() => { // Esc: larga o adesivo, tira a seleção ou fecha o painel (sem fechar a apostila); Delete: tira o adesivo
    if (!mao && !sel && !painel) return;
    const t = (e: KeyboardEvent) => {
      const a = document.activeElement as HTMLElement | null, escreve = !!a && (/^(INPUT|TEXTAREA)$/.test(a.tagName) || a.isContentEditable);
      if (e.key === "Escape" && (!escreve || mao || a?.closest("[data-painel-adesivos]"))) { e.preventDefault(); e.stopImmediatePropagation(); if (mao) setMao(null); else if (sel) setSel(null); else setPainel(false); }
      else if (e.key === "Delete" && sel && !escreve) { e.preventDefault(); tirar(); }
    };
    window.addEventListener("keydown", t, true); return () => window.removeEventListener("keydown", t, true);
  });
  useEffect(() => { // a barrinha acompanha o adesivo selecionado
    if (!sel) return; let q = 0;
    const anda = () => { q = requestAnimationFrame(anda); const b = barra.current, p = cena.current?.tela(sel), c = caixa.current; if (!b || !c) return; b.style.visibility = p ? "visible" : "hidden";
      if (p) b.style.transform = `translate(${Math.min(c.clientWidth - 236, Math.max(6, p.x - 113))}px, ${Math.min(c.clientHeight - 44, Math.max(6, p.y + 10))}px)`; };
    anda(); return () => cancelAnimationFrame(q);
  }, [sel, caixa, cena]);
  const ajusta = (f: (a: Adesivo) => Partial<Adesivo>) => mudar(atual.current.map((a) => (a.id === sel ? { ...a, ...f(a) } : a)));
  // maior: confere de novo a superfície em volta, para a figura não entrar na moldura nem na peça
  const tamanho = (f: number) => ajusta((a) => { const t = Math.min(5, Math.max(0.02, a.t * f)), m = f > 1 ? cena.current?.meio(a.id) : null, r = m && cena.current?.colar(m.x, m.y, t, m.prop); return r ? { ...r, t } : { t }; });
  const bot = "grid h-7 w-7 place-items-center rounded hover:bg-black/10";
  return (
    <>
      <button onClick={(e) => { e.stopPropagation(); setPainel(!painel); }} aria-pressed={painel} title={titulo} aria-label="Adesivos"
        className={`absolute ${lugar} top-2 z-30 flex items-center gap-1.5 rounded bg-black/60 px-2.5 py-1.5 text-[13px] text-white/90 hover:text-white`}><Sticker size={15} />Adesivos</button>
      {painel && <PainelAdesivos dica={dica} onPegar={pegar} onFechar={() => setPainel(false)} />}
      {sel && !mao && <div ref={barra} data-barra-adesivo className="absolute left-0 top-0 z-20 flex gap-0.5 rounded-md border border-[#b8975e] bg-[#fffbf3] p-0.5 text-[#2b2520] shadow-lg" style={{ visibility: "hidden" }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <button className={bot} title="Menor" onClick={() => tamanho(1 / 1.2)}><Minus size={15} /></button>
        <button className={bot} title="Maior" onClick={() => tamanho(1.2)}><Plus size={15} /></button>
        <button className={bot} title="Girar para a esquerda" onClick={() => ajusta((a) => ({ g: a.g + Math.PI / 12 }))}><RotateCcw size={15} /></button>
        <button className={bot} title="Girar para a direita" onClick={() => ajusta((a) => ({ g: a.g - Math.PI / 12 }))}><RotateCw size={15} /></button>
        <button className={bot} title="Trazer para a frente dos outros" onClick={() => mudar(mudarCamada(atual.current, sel, true))}><BringToFront size={15} /></button>
        <button className={bot} title="Mandar para trás dos outros" onClick={() => mudar(mudarCamada(atual.current, sel, false))}><SendToBack size={15} /></button>
        <button className={`${bot} hover:text-[#a33]`} title="Tirar o adesivo (Delete)" onClick={tirar}><Trash2 size={15} /></button>
      </div>}
      {mao && <div className="fixed inset-0 z-[90] cursor-grabbing touch-none" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <img ref={fantasma} src={figura(mao.x, 64)} alt="" className="pointer-events-none absolute left-0 top-0 h-16 max-w-none drop-shadow-lg" /></div>}
    </>
  );
}
