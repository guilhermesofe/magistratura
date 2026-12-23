// Quadro (caixa) do número: aparece junto de cada número, na galeria e na obra aberta em tela cheia.
import { BARRA } from "../lugarDosQuadros";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Eraser, Lasso, Trash2, X } from "lucide-react";
import { CORES_MARCA, corDaMarca, limparTextoNumero } from "../obrasApostila";

const VAZIO = "\u200b"; // caractere invisível: segura o cursor FORA da palavra marcada (sai ao salvar)
const semVazio = (t: string) => t.split(VAZIO).join("");
/** Seleção guardada como posições no texto: vale mesmo depois de o quadro perder o foco ou ser redesenhado. */
function lerSelecao(ed: HTMLElement): [number, number] | null | undefined {
  const s = getSelection(); if (!s?.rangeCount) return undefined;
  const r = s.getRangeAt(0); if (!ed.contains(r.commonAncestorContainer)) return undefined; // seleção em outro lugar: não muda a guardada
  if (r.collapsed) return null;
  const a = r.cloneRange(); a.selectNodeContents(ed); a.setEnd(r.startContainer, r.startOffset);
  const ini = semVazio(a.toString()).length; return [ini, ini + semVazio(r.toString()).length];
}
function porSelecao(ed: HTMLElement, [ini, fim]: [number, number]) {
  const r = document.createRange(), w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n = 0, comeca = false;
  for (let t = w.nextNode() as Text | null; t; t = w.nextNode() as Text | null) for (let i = 0; i < t.data.length; i++) { if (t.data[i] === VAZIO) continue;
    if (n === ini) { r.setStart(t, i); comeca = true; } n++; if (n === fim && comeca) { r.setEnd(t, i + 1); const s = getSelection()!; s.removeAllRanges(); s.addRange(r); return true; } }
  return false;
}
/** Cursor no fim de uma palavra marcada: põe o cursor fora da marca, para o que se escreve em seguida sair normal. */
function sairDaMarca(ed: HTMLElement) {
  const s = getSelection(); if (!s?.rangeCount || !s.isCollapsed) return;
  const r = s.getRangeAt(0); let marca: HTMLElement | null = null;
  for (let e: Node | null = r.startContainer; e && e !== ed; e = e.parentNode) if (e instanceof HTMLElement && e.style.backgroundColor && e.style.backgroundColor !== "transparent") marca = e;
  if (!marca || !ed.contains(marca)) return;
  const resto = document.createRange(); resto.selectNodeContents(marca); resto.setStart(r.startContainer, r.startOffset); if (semVazio(resto.toString())) return; // no meio da marca: continua marcado
  const t = document.createTextNode(VAZIO); marca.after(t); s.collapse(t, 1);
}

let fecharOutra: (() => void) | null = null; // só um quadro com a barra aberta por vez

/** Quadro do número (mais largo que alto, como o usuário pediu): texto em letra bonita, fundo um pouco transparente; escreve-se direto nele e dá para usar marca-texto nas palavras. */
export function QuadroDoNumero({ n, cor, texto, tam, onSalvar, onTam, onTirar, onContornar, contornos = 0, onTirarContorno }: { n: number; cor: string; texto: string; tam: number; onSalvar: (t: string) => void; onTam: (t: number) => void; onTirar?: () => void;
  /** desenhar em volta da parte da obra que este número explica; quantos já tem; tirar o último (só quando já existe) */
  onContornar?: () => void; contornos?: number; onTirarContorno?: () => void }) {
  const html = limparTextoNumero(texto);
  const ed = useRef<HTMLDivElement>(null), sel = useRef<[number, number] | null>(null);
  const [emUso, setEmUso] = useState<string | null>(null); // cor em uso (ou "borracha"): a da palavra marcada onde está o cursor, ou a última clicada
  const salvar = useRef((_: HTMLElement) => {}); salvar.current = (e) => { const t = limparTextoNumero(semVazio(e.innerHTML)); if (t !== html) onSalvar(t); };
  useEffect(() => {
    const e = ed.current!, guarda = () => { const s = lerSelecao(e); if (s === undefined) return; sel.current = s;
      const g = getSelection()!, r = g.getRangeAt(0), no = r.startContainer.nodeType === 3 && r.startOffset === (r.startContainer as Text).length && !r.collapsed ? r.startContainer.parentNode?.nextSibling ?? r.startContainer : r.startContainer;
      const m = (no instanceof HTMLElement ? no : no.parentElement)?.closest<HTMLElement>("mark, span"), c = m && e.contains(m) ? corDaMarca(m.style.backgroundColor) : null; if (c) setEmUso(c); };
    document.addEventListener("selectionchange", guarda);
    return () => { document.removeEventListener("selectionchange", guarda); salvar.current(e); }; // fechou sem sair do texto: salva também
  }, []);
  // o quadro "acorda" (barra aberta e clicável) com o mouse no NÚMERO ou escrevendo. Dormindo, deixa o clique passar para a obra e os adesivos.
  // Escrevendo ou com palavra selecionada, continua acordado quando o mouse sai; senão dorme pouco depois. Também dorme ao clicar fora ou ao abrir outro.
  const caixa = useRef<HTMLDivElement>(null), [barra, setBarra] = useState(false);
  const aberta = useRef(false); aberta.current = barra;
  const abrir = useRef(() => { if (aberta.current) return; fecharOutra?.(); fecharOutra = () => setBarra(false); setBarra(true); }).current;
  useEffect(() => {
    const etiqueta = caixa.current!.parentElement!; let t = 0;
    const entra = () => { clearTimeout(t); abrir(); }, sai = () => { clearTimeout(t); t = window.setTimeout(() => { if (!caixa.current?.contains(document.activeElement)) setBarra(false); }, 700); }; // tempo para o mouse ir do número até o quadro
    etiqueta.addEventListener("pointerenter", entra); etiqueta.addEventListener("pointerleave", sai);
    return () => { clearTimeout(t); etiqueta.removeEventListener("pointerenter", entra); etiqueta.removeEventListener("pointerleave", sai); };
  }, [abrir]);
  useEffect(() => {
    if (!barra) return;
    const fora = (e: PointerEvent) => { if (!caixa.current?.contains(e.target as Node)) setBarra(false); };
    window.addEventListener("pointerdown", fora, true); return () => window.removeEventListener("pointerdown", fora, true);
  }, [barra]);
  // o quadro tem o tamanho do TEXTO: até 400 px de largura, encolhido até a linha mais comprida, e a altura das linhas
  const medir = useRef(() => {
    const c = caixa.current, e = ed.current; if (!c || !e || !c.offsetParent) return;
    const max = c.style.maxWidth; c.style.maxWidth = ""; c.style.width = "max-content"; // mede sem o aperto da tela
    try { if (!semVazio(e.textContent ?? "").trim()) return;
    const g = document.createRange(); g.selectNodeContents(e); const rs = [...g.getClientRects()].filter((q) => q.width > 0); if (!rs.length) return;
    c.style.width = `${Math.ceil(Math.max(...rs.map((q) => q.right)) - Math.min(...rs.map((q) => q.left))) + 24 + 2 + 2 + (e.offsetWidth - e.clientWidth)}px`; /* margens, borda e folga do cursor */ } finally { c.style.maxWidth = max; }
  }).current;
  useLayoutEffect(medir, [html, tam, medir]);
  useEffect(() => { // nasce escondido (display: none): mede quando aparece e quando a letra termina de carregar
    let visto = false; const o = new ResizeObserver(() => { const v = !!caixa.current?.offsetParent; if (v && !visto) medir(); visto = v; });
    o.observe(caixa.current!); document.fonts.ready.then(medir); return () => o.disconnect();
  }, [medir]);
  // marca SÓ as palavras selecionadas (as últimas, se o mouse já saiu do quadro); sem seleção não faz nada
  const marcar = (c: string | null, nome: string) => {
    setEmUso(nome);
    const e = ed.current; if (!e) return;
    const viva = lerSelecao(e); let s = viva === undefined ? sel.current : viva; // a seleção de agora; se o foco saiu do quadro, a última
    if (!s && c === null) { // borracha só com o cursor dentro de uma palavra marcada: apaga a marca inteira
      const g = getSelection(), n = g?.rangeCount ? g.anchorNode : null, m = n && e.contains(n) ? (n instanceof Element ? n : n.parentElement)?.closest<HTMLElement>("mark, span") : null;
      if (m && e.contains(m)) { const r = document.createRange(); r.selectNodeContents(m); g!.removeAllRanges(); g!.addRange(r); s = lerSelecao(e) ?? null; }
    }
    if (!s) return;
    // as marcas já salvas são <mark>, que o navegador não sabe apagar nem trocar de cor: viram <span> antes
    e.querySelectorAll("mark").forEach((m) => { const x = document.createElement("span"); x.style.backgroundColor = m.style.backgroundColor; x.append(...m.childNodes); m.replaceWith(x); });
    e.focus({ preventScroll: true }); if (!porSelecao(e, s)) return;
    document.execCommand("styleWithCSS", false, "true"); document.execCommand("hiliteColor", false, c ?? "transparent"); };
  return (
    <div ref={caixa} data-quadro-numero /* só aparece com o mouse no número (ou no quadro) ou escrevendo; senão fica escondido, para a obra aparecer */
      className={`${barra ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"} transition-opacity duration-150 absolute w-max max-w-[400px] rounded-lg border px-3 pb-2 pt-1.5 text-[#2b2520] shadow-[0_8px_28px_rgba(0,0,0,0.22)]`}
      style={{ borderColor: cor, background: `color-mix(in srgb, ${cor} 20%, #fffbf3)` /* a cor do número e do fio, em tom claro */ }}
      onFocus={abrir} onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <div className="mb-0.5 flex items-center gap-1.5 font-display text-[11px] italic tracking-wide text-[#5d544b]">
        <span className="inline-block h-2 w-2 rounded-full" style={{ background: cor }} />nº {n}
      </div>
      <div ref={ed} contentEditable suppressContentEditableWarning spellCheck={false} data-ph="Escreva aqui o que este número lembra…"
        style={{ fontSize: tam }} className="max-h-[46vh] overflow-auto [overflow-wrap:anywhere] font-display leading-[1.42] outline-none focus-visible:outline-none empty:before:italic empty:before:text-[#9a9087] empty:before:content-[attr(data-ph)]"
        onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") e.currentTarget.blur();
          else if (!e.ctrlKey && !e.metaKey && (e.key.length === 1 || e.key === "Dead" || e.key === "Process")) sairDaMarca(e.currentTarget); }}
        onInput={medir} onBlur={(e) => salvar.current(e.currentTarget)}
        dangerouslySetInnerHTML={{ __html: html }} />
      {barra && <div data-barra className="absolute top-full z-10 pt-1" style={{ width: BARRA }}>
        <div className="flex h-[28px] items-center gap-1.5 rounded-md border bg-[#fffbf3] px-2 text-[11px] shadow-md" style={{ borderColor: cor }}>
          {Object.entries(CORES_MARCA).map(([nome, c]) => (
            <button key={nome} title={`Marca-texto ${nome}: selecione as palavras e clique`} onMouseDown={(e) => { e.preventDefault(); marcar(c, nome); }}
              aria-pressed={emUso === nome} className={`rounded-full border ${emUso === nome ? "h-4 w-4 border-[#2b2520] ring-2 ring-[#2b2520]/70 ring-offset-1" : "h-3.5 w-3.5 border-black/10"}`} style={{ background: c }} />
          ))}
          {([[-1, "A−", "Letra menor"], [1, "A+", "Letra maior"]] as const).map(([d, r, t]) => (
            <button key={r} title={t} onMouseDown={(e) => { e.preventDefault(); onTam(Math.min(26, Math.max(10, tam + d * 1.5))); }}
              className="px-0.5 font-sans text-[10.5px] font-semibold not-italic text-[#7a6f64] hover:text-[#2b2520]">{r}</button>
          ))}
          <button title="Borracha: tira o marca-texto das palavras selecionadas" onMouseDown={(e) => { e.preventDefault(); marcar(null, "borracha"); }} aria-pressed={emUso === "borracha"} className={`rounded p-px hover:text-[#2b2520] ${emUso === "borracha" ? "bg-[#2b2520] text-white hover:text-white" : "text-[#7a6f64]"}`}><Eraser size={11} /></button>
          {onTirar && <button title="Tirar este número" onMouseDown={(e) => e.preventDefault()} onClick={onTirar} className="text-[#7a6f64] hover:text-[#a33]"><Trash2 size={11} /></button>}
        {onContornar && <button title={contornos ? "Contornar mais uma parte da obra para este número" : "Contornar a parte da obra que este número explica"} onMouseDown={(e) => e.preventDefault()} onClick={onContornar}
          className="ml-1 flex items-center gap-1 whitespace-nowrap rounded px-1 font-sans not-italic text-[#7a6f64] hover:bg-black/5 hover:text-[#2b2520]"><Lasso size={12} />{contornos ? "+ contorno" : "contornar"}</button>}
        {onTirarContorno && <button title={contornos > 1 ? "Tirar o último contorno" : "Tirar o contorno"} onMouseDown={(e) => e.preventDefault()} onClick={onTirarContorno} className="text-[#7a6f64] hover:text-[#a33]"><X size={12} /></button>}
        </div>
      </div>}
    </div>
  );
}
