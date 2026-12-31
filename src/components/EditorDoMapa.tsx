// Escrever o mapa mental NA PRÓPRIA PAREDE (a apostila continua ao lado). Aqui ficam o texto, o teclado e os botões; quem desenha é a galeria.
import { perguntar } from "../perguntar";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Eraser, Highlighter, Network, Brackets, Spline, AArrowDown, AArrowUp, Check, MessageCircle, MoveUpRight, ListTree, Minus, Move, Plus, Sticker, Trash2, Undo2, Wand2, X } from "lucide-react";
import { chaveEsticada, ehPlaca, comAlvo, setasDe, type Alvo, type Abre, acharNo, adesivosDoMapa, arrumado, comFilho, arranjar, comSeta, comTamanho, contornoDoBalao, CORES_RAMO, fonteDe, fontesDoMapa, CORES_GRIFO, grifar, comCores, comTexto, palavraEm, comEstilo, ladosCertos, podeSair, type Lado, letraEm, medirNaTela, mudarNo, novaIdeia, puxado, comLugar, semMexer, TAMANHOS, paiDe, semNo, type Caixa, type Balao, type Foco, type MapaMental, type No, type Seta } from "../mapaMental";
import { METAIS } from "../placaDoBalao";
import { BOTOES_DE_ESTILO, estiloDaTecla, temEstilo } from "../estilos";
import { figurasDoMapa } from "../mapaNaParede";
import { PainelAdesivos } from "./PainelAdesivos";

const BALOES: [Balao | undefined, string][] = [[undefined, "Caixa"], ["redondo", "Redondo"], ["nuvem", "Nuvem"], ["fala", "Fala"], ["losango", "Losango"], ["livre", "Só o texto"]];
export const CORES_DA_SETA: [string, string][] = [["", "preta"], ["#c0392b", "vermelha"], ["#d35400", "laranja"], ["#a67c00", "dourada"], ["#1f7a4d", "verde"], ["#1f5fa8", "azul"], ["#7d3c98", "roxa"], ["#c2185b", "rosa"], ["#37474f", "cinza"], ["#ffffff", "branca"]];
/** O desenho de cada balão no botão (o mesmo traço da parede). */
function Miniatura({ b }: { b?: Balao }) {
  const pinta = (e: HTMLCanvasElement | null) => { const cx = e?.getContext("2d"); if (!cx) return; cx.setTransform(2, 0, 0, 2, 0, 0); cx.clearRect(0, 0, 44, 30);
    if (b === "livre") { cx.font = '600 15px "Newsreader Variable", serif'; cx.textAlign = "center"; cx.fillStyle = "#2b2520"; cx.fillText("Abc", 22, 19); return; }
    contornoDoBalao(cx, { x: 22, y: b === "fala" ? 11 : 15, w: 34, h: b === "fala" ? 15 : b === "losango" || b === "nuvem" ? 23 : 18, nivel: 2, no: { b } }); cx.strokeStyle = "#2b2520"; cx.lineWidth = 1.6; cx.stroke(); };
  return <canvas ref={pinta} width={88} height={60} style={{ width: 44, height: 30 }} />;
}

/** O que a galeria oferece: pintar o mapa na parede e manter a ideia à vista. */
export interface ParedeDoMapa { pintar: (sala: string, m: MapaMental, figs: Map<string, HTMLImageElement>, foco: Foco | null) => void; /** onde o mapa aparece agora (pode ter desviado de uma obra) */ lugarDe: (id: string) => Pick<MapaMental, "p" | "n" | "m"> | null; mostrar: (id: string, no: string) => void }
/** O que o editor oferece à galeria (o mouse acontece lá). */
export interface MaoDoMapa { id: string; /** ideia escolhida (a que mostra a bolinha de tamanho) */ sel: string; desce: (c: Caixa, x: number, y: number, vezes: number, shift: boolean, alca?: boolean, /** em cima das letras: puxar seleciona */ texto?: boolean) => void; seta: (id: string) => void; /** esperando o fim de uma seta? */ ligando: boolean; /** com o marca-texto na mão: o mouse grifa, não arrasta */ grifando: boolean; /** a seta termina num lugar qualquer: obra, parede, chão… */ apontar: (a: Alvo) => void; /** a seta termina numa ideia de outro mapa */ ligar: (mapa: string, no: string) => void; arrasta: (dx: number, dy: number) => void; lugar: (p: MapaMental["p"], n: MapaMental["n"]) => void; solta: () => void; focar: () => void; fechar: () => void; repintar: () => void; mapa: () => MapaMental }

export function EditorDoMapa({ sala, mapa, setaInicial, parede, mao, onSalvar, onFechar, onMover, onApagar }: { sala: string; mapa: MapaMental; setaInicial?: string; parede: MutableRefObject<ParedeDoMapa | null>; mao: MutableRefObject<MaoDoMapa | null>;
  onSalvar: (m: MapaMental) => void; onFechar: () => void; onMover: (m: MapaMental) => void; onApagar: () => void }) {
  const [m, setM] = useState(() => { const raiz = mapa.raiz.b === "chave" ? mapa.raiz : comCores(ladosCertos(mapa.raiz, medirNaTela)); return raiz === mapa.raiz ? mapa : { ...mapa, raiz }; }), [sel, setSel] = useState(mapa.raiz.id), [painel, setPainel] = useState(false), [figs, setFigs] = useState(new Map<string, HTMLImageElement>());
  const [baloes, setBaloes] = useState(false), [ligando, setLigando] = useState(false), [setaSel, setSetaSel] = useState<string | null>(setaInicial ?? null), setas = m.setas ?? [];
  const [ponta, setPonta] = useState({ a: 0, b: 0, cursor: true }), campo = useRef<HTMLTextAreaElement>(null);
  // salvar sozinho: pouco depois de cada mudança e ao sair
  const salvo = useRef(mapa), atual = useRef(m), cb = useRef(onSalvar); atual.current = m; cb.current = onSalvar;
  const gravar = useCallback(() => { if (atual.current !== salvo.current) { salvo.current = atual.current; cb.current(atual.current); } }, []);
  useEffect(() => { const t = setTimeout(gravar, 600); return () => clearTimeout(t); }, [m, gravar]);
  useEffect(() => gravar, [gravar]);
  // desfazer (Ctrl+Z): letras seguidas na mesma ideia contam como uma mudança só
  const antes = useRef<{ raiz: No; setas?: Seta[]; sel: string; tipo: string; /** antes de mudar de lugar na parede */ p?: MapaMental["p"]; n?: MapaMental["n"] }[]>([]);
  const mudar = (raiz: No, tipo = "", novoSel = sel) => { const u = antes.current[antes.current.length - 1]; if (!tipo || u?.tipo !== tipo) antes.current = [...antes.current.slice(-99), { raiz: m.raiz, setas: m.setas, sel, tipo }]; setM({ ...m, raiz, setas: tipo ? m.setas : setasDe(raiz, m.setas) }); setSel(novoSel); setSetaSel(null); };
  // mexeu no lugar ou no tamanho: o mapa fica solto (passa por cima de tudo), a partir de onde está aparecendo
  const solto = (q: MapaMental): MapaMental => (q.l ? q : { ...q, ...parede.current?.lugarDe(q.id), l: 1 });
  const mudarSetas = (l: Seta[]) => { antes.current = [...antes.current.slice(-99), { raiz: m.raiz, setas: m.setas, sel, tipo: "" }]; setM({ ...m, setas: l }); };
  // seta nova: sai na última cor usada e já fica escolhida, com as cores à mostra
  const [corSeta, setCorSeta] = useState(() => localStorage.getItem("mapa.corSeta") ?? "");
  const setaNova = (l: Seta[]) => { const n = l.length > setas.length ? l[l.length - 1] : null; mudarSetas(n && corSeta ? [...l.slice(0, -1), { ...n, cor: corSeta }] : l); setSetaSel(n?.id ?? null); };
  const pintarSeta = (cor: string) => { setCorSeta(cor); localStorage.setItem("mapa.corSeta", cor); if (setaSel) mudarSetas(setas.map(({ cor: c, ...s }) => (s.id !== setaSel ? { ...s, ...(c ? { cor: c } : {}) } : { ...s, ...(cor ? { cor } : {}) }))); };
  const desfazer = () => { const u = antes.current.pop(); if (u) { setM((q) => ({ ...q, raiz: u.raiz, setas: u.setas, p: u.p ?? q.p, n: u.n ?? q.n })); setSel(u.sel); setSetaSel(null); } };

  const no = acharNo(m.raiz, sel) ?? m.raiz, centro = no.id === m.raiz.id, nivel = centro ? 0 : m.raiz.f.some((f) => f.id === no.id) ? 1 : 2;
  const ids = adesivosDoMapa(m.raiz).join("|");
  useEffect(() => { let vivo = true; figurasDoMapa(ids ? ids.split("|") : []).then((f) => { if (vivo) setFigs(f); }).catch(() => {}); return () => { vivo = false; }; }, [ids]);
  const pintar = () => parede.current?.pintar(sala, m, figs, { id: setaSel ? "" : no.id, ...ponta, seta: setaSel }), pinta = useRef(pintar); pinta.current = pintar;
  useLayoutEffect(() => { pinta.current(); }, [m, figs, no.id, ponta, setaSel]);
  useEffect(() => { let vivo = true; fontesDoMapa().then(() => { if (vivo) pinta.current(); }); return () => { vivo = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const segurando = useRef<{ id: string; dx: number; dy: number; raiz: No; andou: boolean; /** puxando a bolinha: o balão como estava */ alca?: Caixa; /** de onde puxou */ px?: number; py?: number } | null>(null);
  const abriu = useRef(false);
  useEffect(() => { if (!abriu.current) { abriu.current = true; return; } /* ao abrir, a câmera não se mexe */ if (!segurando.current) parede.current?.mostrar(m.id, no.id); }, [m, no.id, parede]); // a ideia em que se escreve nunca sai da vista
  // o campo de texto é invisível: o texto e o cursor aparecem na parede
  const lerPonta = () => { const e = campo.current; if (!e) return; const n = { a: e.selectionStart, b: e.selectionEnd, cursor: document.activeElement === e }; setPonta((p) => (p.a === n.a && p.b === n.b && p.cursor === n.cursor ? p : n)); };
  const pedido = useRef<[number, number] | null>(null);
  useLayoutEffect(() => { const e = campo.current; if (!e) return; e.focus({ preventScroll: true }); const [a, b] = pedido.current ?? [e.value.length, e.value.length]; pedido.current = null; e.setSelectionRange(a, b); lerPonta(); }, [sel]);
  useEffect(() => { document.addEventListener("selectionchange", lerPonta); return () => document.removeEventListener("selectionchange", lerPonta); }, []);

  const ramo = (lado?: Lado) => { const n = novaIdeia(); mudar(comLugar(m.raiz, comFilho(m.raiz, sel, n, undefined, lado), n.id, medirNaTela), "", n.id); };
  const irmao = () => { const p = paiDe(m.raiz, sel); if (!p) return ramo(); const n = novaIdeia(); mudar(comLugar(m.raiz, comFilho(m.raiz, p.id, n, sel), n.id, medirNaTela), "", n.id); };
 // marca-texto: com um trecho escolhido, a cor grifa na hora; sem trecho, o marca-texto fica na mão e o mouse grifa (null: borracha)
  const [grifo, setGrifo] = useState<{ cor: number | null } | null>(null), [cores, setCores] = useState(false), passando = useRef<{ c: Caixa; x: number; y: number; i: number; a: number; b: number } | null>(null);
  const pegarCor = (cor: number | null) => { if (ponta.a !== ponta.b && !grifo) { mudar(mudarNo(m.raiz, no.id, (n) => grifar(n, ponta.a, ponta.b, cor))); const e = campo.current; e?.setSelectionRange(ponta.b, ponta.b); lerPonta(); setCores(false); } else setGrifo(grifo && grifo.cor === cor ? null : { cor }); };
  const largarGrifo = () => { setGrifo(null); setCores(false); };
  // negrito, itálico e sublinhado: no trecho escolhido ou, sem trecho, na ideia inteira
  const estilo = (s: number) => mudar(mudarNo(m.raiz, no.id, (n) => comEstilo(n, ponta.a, ponta.b, s)));
  const placa = ehPlaca(m.raiz), chave = m.raiz.b === "chave", apagarChave = () => { salvo.current = atual.current; onApagar(); };
  const apagar = () => { if (chave && !setaSel) return apagarChave(); if (setaSel) { mudarSetas(setas.filter((s) => s.id !== setaSel)); setSetaSel(null); return; } const p = paiDe(m.raiz, sel); if (!p) return; const i = p.f.findIndex((f) => f.id === sel); mudar(semMexer(m.raiz, semNo(m.raiz, sel), medirNaTela) /* as outras não saem do lugar */, "", (p.f[i - 1] ?? p.f[i + 1] ?? p).id); };
  const fechar = () => { gravar(); onFechar(); };
  // o mouse na parede: clicar põe o cursor na letra; dois cliques marcam o texto; arrastar leva o ramo (ou o mapa inteiro, pelo tema)
  mao.current = {
    id: m.id, sel: setaSel ? "" : no.id, mapa: () => atual.current, fechar: () => (grifo ? largarGrifo() : ligando ? setLigando(false) : fechar()), repintar: () => pinta.current(), focar: () => campo.current?.focus({ preventScroll: true }),
    ligando, grifando: !!grifo, apontar: (a) => { setLigando(false); setaNova(comAlvo(setas, no.id, a)); }, ligar: (outro, id) => { setLigando(false); setaNova(comSeta(setas, no.id, id, outro)); },
    seta: (id) => { setSetaSel(id); setLigando(false); setBaloes(false); campo.current?.focus({ preventScroll: true }); },
    desce: (c, x, y, vezes, shift, alca, texto) => {
      if (grifo) { const i = letraEm(c, x, y, medirNaTela); passando.current = { c, x, y, i, a: i, b: i }; setSetaSel(null); if (c.no.id === no.id) { campo.current?.setSelectionRange(i, i); lerPonta(); } else { pedido.current = [i, i]; setSel(c.no.id); } return; }
      if (alca) { setBaloes(false); segurando.current = { id: c.no.id, dx: 0, dy: 0, raiz: m.raiz, andou: false, alca: c, px: x, py: y }; return; }
      setSetaSel(null); setBaloes(false); if (ligando) { setLigando(false); if (c.no.id !== no.id) setaNova(comSeta(setas, no.id, c.no.id)); return; }
      const i = letraEm(c, x, y, medirNaTela), t: [number, number] = vezes > 1 ? [0, c.no.t.length] : shift && c.no.id === sel ? [Math.min(ponta.a, i), Math.max(ponta.b, i)] : [i, i];
      if (c.no.id === sel) { campo.current?.focus({ preventScroll: true }); campo.current?.setSelectionRange(...t); lerPonta(); } else { pedido.current = t; setSel(c.no.id); }
      if (texto) { const o = shift ? (i < ponta.a ? ponta.b : ponta.a) : i; passando.current = { c, x, y, i: o, a: o, b: o }; return; } // nas letras: seleciona, o balão não sai do lugar
      segurando.current = { id: c.no.id, dx: c.no.dx ?? 0, dy: c.no.dy ?? 0, raiz: m.raiz, andou: false };
    },
    arrasta: (dx, dy) => { const g = passando.current; if (g) { const i = letraEm(g.c, g.x + dx, g.y + dy, medirNaTela); g.a = Math.min(g.i, i); g.b = Math.max(g.i, i); campo.current?.setSelectionRange(g.a, g.b); lerPonta(); return; }
      const a = segurando.current; if (!a) return; if (!a.andou) { a.andou = true; antes.current = [...antes.current.slice(-99), { raiz: a.raiz, setas: atual.current.setas, sel: a.id, tipo: "" }]; }
      if (a.alca?.no.b === "chave") { const l = chaveEsticada(a.alca, a.px!, a.py!, dx, dy); setM((q) => ({ ...solto(q), raiz: { ...a.raiz, a: l } })); return; }
      if (a.alca) { const raiz = puxado(a.raiz, a.alca, dx, dy, medirNaTela); setM((q) => ({ ...solto(q), raiz })); return; }
      setM((q) => ({ ...solto(q), raiz: ladosCertos(mudarNo(a.raiz, a.id, (n) => ({ ...n, dx: Math.round(a.dx + dx), dy: Math.round(a.dy + dy) })), medirNaTela, true, a.id) /* passou para outro lado: vira daquele lado */ })); },
    lugar: (p, n) => { const a = segurando.current, q = atual.current; if (a && !a.andou) { a.andou = true; antes.current = [...antes.current.slice(-99), { raiz: q.raiz, setas: q.setas, sel: a.id, tipo: "", p: q.p, n: q.n }]; } setM((x) => ({ ...solto(x), p, n })); },
    solta: () => { const g = passando.current; if (g && grifo) { passando.current = null; const [a, b] = g.a === g.b ? palavraEm(g.c.no.t, g.i) : [g.a, g.b]; // só um clique: a palavra inteira
        if (b > a) mudar(mudarNo(atual.current.raiz, g.c.no.id, (n) => grifar(n, a, b, grifo.cor)), "", g.c.no.id); campo.current?.setSelectionRange(b, b); lerPonta(); }
      else if (g) { passando.current = null; if (g.b > g.a) setCores(true); } // escolheu um trecho: as cores já aparecem
      segurando.current = null; },
  };
  useEffect(() => () => { mao.current = null; }, [mao]);
  useEffect(() => { // Esc fecha o painel ou termina o mapa, sem fechar a apostila
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); if (ligando || baloes || grifo || cores) { setLigando(false); setBaloes(false); largarGrifo(); } else if (painel) { setPainel(false); campo.current?.focus({ preventScroll: true }); } else fechar(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && document.activeElement === campo.current) { e.preventDefault(); e.stopImmediatePropagation(); desfazer(); } };
    window.addEventListener("keydown", t, true); return () => window.removeEventListener("keydown", t, true);
  });
  const tamanho = (f: number) => setM((q) => { const s = solto(q); return { ...s, m: Math.min(0.3, Math.max(0.0015, s.m * f)) }; });

  const dela = no.kw || no.kh ? arranjar(m.raiz, medirNaTela).find((c) => c.no.id === no.id) : undefined; // largura própria: o cursor sobe e desce pelas mesmas linhas
  const bot = "flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-1 text-[12.5px] hover:bg-black/8 disabled:opacity-35", barra = "pointer-events-auto flex flex-wrap items-center rounded-lg border border-black/10 bg-[#fffbf3] px-1.5 py-1 text-[#2b2520] shadow-lg", segura = (e: React.MouseEvent) => e.preventDefault();
  const risco = <span className="mx-1 h-4 w-px bg-black/15" />;
  return (
    <div data-editor-mapa className="pointer-events-none absolute inset-0 z-30" onPointerDown={(e) => e.stopPropagation()}>
      <textarea ref={campo} readOnly={chave} value={no.t} spellCheck={false} aria-label="Texto da ideia" tabIndex={-1} onFocus={lerPonta} onBlur={lerPonta} onSelect={lerPonta}
        onChange={(e) => { if (!grifo) setCores(false); mudar(mudarNo(m.raiz, no.id, (n) => comTexto(n, e.target.value)), `texto:${no.id}`); }}
        onKeyDown={(e) => { e.stopPropagation(); if (e.nativeEvent.isComposing) return;
          const s = (e.ctrlKey || e.metaKey) && !e.altKey ? estiloDaTecla(e.key) : undefined; if (s) { e.preventDefault(); if (!chave && !setaSel) estilo(s); return; }
          if (chave && !setaSel) { if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); apagarChave(); } else if (e.key === "Tab" || e.key === "Enter") e.preventDefault(); return; }
          if (placa && !setaSel && e.key === "Tab") { e.preventDefault(); return; } if (placa && !setaSel && e.key === "Enter") return; // na placa, Enter pula de linha
          if (setaSel && (e.key === "Tab" || e.key === "Enter")) { e.preventDefault(); setSetaSel(null); return; } // com a seta escolhida, só larga a seta
          if (e.key === "Tab") { e.preventDefault(); if (!e.shiftKey) ramo(); else { const p = paiDe(m.raiz, sel); if (p) setSel(p.id); } } else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); irmao(); }
          else if (setaSel && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); apagar(); }
          else if (e.key === "Backspace" && !no.t && !centro) { e.preventDefault(); apagar(); } }}
        className="absolute left-1/2 top-1/2 h-24 resize-none overflow-hidden opacity-0" style={{ font: fonteDe(nivel, dela?.kl ?? no.k), width: (dela ? dela.larg : (nivel ? 230 : 300) * (no.k ?? 1)) + 8, padding: 0, border: 0 }} />
      <div className={`${barra} absolute left-2 right-2 top-2 mx-auto w-fit justify-center`} onMouseDown={segura}>
        {chave ? <>{([["d", "{", "Abre para a direita"], ["e", "}", "Abre para a esquerda"], ["b", "{", "Abre para baixo"], ["c", "}", "Abre para cima"]] as [Abre, string, string][]).map(([v, t, nome]) => <button key={v} onClick={() => mudar({ ...m.raiz, v })} title={nome} aria-label={nome} aria-pressed={m.raiz.v === v} className={`${bot} h-7 w-7 justify-center text-[17px] ${m.raiz.v === v ? "bg-black/10 font-semibold" : ""}`}><span className={v === "b" || v === "c" ? "rotate-90" : ""}>{t}</span></button>)}{risco}</> : placa && (ligando || setaSel) ? null : placa ? <>
        {[...Object.entries(METAIS).map(([p, q]) => [p, q.nome, `linear-gradient(135deg, ${q.tons.join(", ")})`]), ...CORES_RAMO.map((q) => [q, "Esmalte desta cor", q]), ["", "Preto", "#2b2520"]].map(([p, nome, fundo]) => <button key={nome + p} disabled={!!setaSel} onClick={() => mudar(mudarNo(m.raiz, no.id, ({ p: _p, ...n }) => (p ? { ...n, p } : n)))} title={nome} aria-label={METAIS[p] || !p ? `Balão de ${nome.toLowerCase()}` : `Balão na cor ${p}`} className={`mx-[3px] h-[18px] w-[18px] rounded-full border border-black/20 disabled:opacity-25 ${(no.p ?? "") === p ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`} style={{ background: fundo }} />)}{risco}</> : <>
        {([["e", ArrowLeft, "à esquerda"], ["c", ArrowUp, "para cima"], null, ["b", ArrowDown, "para baixo"], ["d", ArrowRight, "à direita"]] as ([Lado, typeof ArrowUp, string] | null)[]).map((q) => { if (!q) return <button key="ramo" className={bot} onClick={() => ramo()} title="Cria uma ideia dentro desta (Tab)">Ramo</button>;
          const [l, Icone, onde] = q; return <button key={l} className={bot} disabled={!podeSair(m.raiz, no.id, l)} onClick={() => ramo(l)} title={`Cria um ramo ${onde}`} aria-label={`Ramo ${onde}`}><Icone size={15} /></button>; })}
        <button className={bot} onClick={irmao} disabled={centro} title="Cria uma ideia ao lado desta (Enter)"><ListTree size={15} />Ao lado</button>{risco}</>}
        {ligando || setaSel ? <><span className="px-1 text-[12px] text-black/55">Cor da seta:</span>{CORES_DA_SETA.map(([q, nome]) => { const atualCor = setaSel ? setas.find((s) => s.id === setaSel)?.cor ?? "" : corSeta; return <button key={nome} onClick={() => pintarSeta(q)} title={`Seta ${nome}`} aria-label={`Seta ${nome}`} aria-pressed={atualCor === q} className={`mx-[3px] h-[18px] w-[18px] rounded-full border border-black/20 ${atualCor === q ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`} style={{ background: q || "#2b2520" }} />; })}{risco}</>
          : chave && <>{CORES_RAMO.map((q) => <button key={q} onClick={() => mudar(mudarNo(m.raiz, no.id, (n) => ({ ...n, cor: q })))} title="Cor da chave" className={`mx-[3px] h-4 w-4 rounded-full ${no.cor === q ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`} style={{ background: q }} />)}{risco}</>}
        {!chave && <>
        <div className="relative"><button className={bot} onClick={() => { setBaloes(!baloes); setLigando(false); largarGrifo(); }} aria-pressed={baloes} title="Formato do balão"><MessageCircle size={15} />Balão</button>
          {baloes && <div className="absolute left-0 top-full z-10 mt-2 grid w-[212px] grid-cols-3 gap-1 rounded-lg border border-black/10 bg-[#fffbf3] p-1.5 shadow-lg">{BALOES.map(([b, nome]) => <button key={nome} onClick={() => { mudar(mudarNo(m.raiz, no.id, ({ b: _b, ...n }) => (b ? { ...n, b } : n))); setBaloes(false); }} className={`flex flex-col items-center rounded px-1 py-1 text-[11px] hover:bg-black/8 ${no.b === b ? "bg-black/8 font-semibold" : ""}`}><Miniatura b={b} />{nome}</button>)}</div>}</div>
        {BOTOES_DE_ESTILO.map(([s, letra, nome, tecla]) => <button key={s} className={`${bot} min-w-[26px] justify-center font-display text-[15px] ${s === 1 ? "font-extrabold" : s === 2 ? "italic" : "underline"} ${!setaSel && temEstilo(no.t, no.e, ponta.a, ponta.b, s) ? "bg-black/12" : ""}`}
          disabled={!!setaSel || !no.t} aria-pressed={temEstilo(no.t, no.e, ponta.a, ponta.b, s)} aria-label={nome} title={`${nome} (Ctrl+${tecla.toUpperCase()}): no trecho escolhido ou no balão inteiro`} onClick={() => estilo(s)}>{letra}</button>)}
        <div className={`flex items-center rounded ${cores ? "bg-black/5" : ""}`}><button className={`${bot} ${grifo ? "bg-black/10" : ""}`} disabled={!!setaSel} aria-pressed={cores} onClick={() => { if (cores) largarGrifo(); else { setCores(true); setBaloes(false); setLigando(false); } }} title="Marca-texto: grifar palavras dentro do balão"><Highlighter size={15} />Grifar</button>
          {cores && <div className="flex items-center gap-1.5 px-1.5">{CORES_GRIFO.map(([nome, cor], i) => <button key={nome} onClick={() => pegarCor(i)} aria-pressed={grifo?.cor === i} title={`Grifar de ${nome.toLowerCase()}`} aria-label={`Grifar de ${nome.toLowerCase()}`} className={`h-5 w-5 rounded-full border border-black/15 ${grifo?.cor === i ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`} style={{ background: cor }} />)}
            <button onClick={() => pegarCor(null)} aria-pressed={!!grifo && grifo.cor === null} title="Apagar o grifo" aria-label="Apagar o grifo" className={`grid h-6 w-6 place-items-center rounded-full hover:bg-black/8 ${grifo && grifo.cor === null ? "ring-2 ring-[#2b2520] ring-offset-1" : ""}`}><Eraser size={15} /></button></div>}</div>
        {!placa && <button className={bot} disabled={!!setaSel} title={no.c ? "Trocar o colchete desta ideia por linhas curvas" : "Trocar as linhas desta ideia por um colchete"}
          onClick={() => { const novo = !no.c && !no.f.length ? novaIdeia() : null; mudar(mudarNo(novo ? comLugar(m.raiz, comFilho(m.raiz, no.id, novo), novo.id, medirNaTela) : m.raiz, no.id, ({ c, ...n }) => (c ? n : { ...n, c: 1 })), "", novo?.id); }}>{no.c ? <><Spline size={15} />Linhas</> : <><Brackets size={15} />Colchete</>}</button>}</>}
        <button className={bot} onClick={() => { mudar(comTamanho(m.raiz, no.id, -1)); setM(solto); }} disabled={!!setaSel || (no.k ?? 1) <= TAMANHOS[0]} title={chave ? "Diminuir a chave" : "Diminuir este balão (a letra acompanha)"}><AArrowDown size={17} />Menor</button>
        <button className={bot} onClick={() => { mudar(comTamanho(m.raiz, no.id, 1)); setM(solto); }} disabled={!!setaSel || (no.k ?? 1) >= TAMANHOS[TAMANHOS.length - 1]} title={chave ? "Aumentar a chave" : "Aumentar este balão (a letra acompanha)"}><AArrowUp size={17} />Maior</button>
        <button className={`${bot} ${ligando ? "bg-[#2b2520] text-white hover:bg-[#2b2520]" : ""}`} onClick={() => { setLigando(!ligando); setBaloes(false); setSetaSel(null); largarGrifo(); }} aria-pressed={ligando} title="Puxar uma seta daqui até qualquer coisa: outro balão, uma obra, a parede, o chão…"><MoveUpRight size={15} />Seta</button>
        {!chave && <>
        <button className={bot} onClick={() => setPainel(!painel)} aria-pressed={painel} title="Colocar um adesivo nesta ideia"><Sticker size={15} />Adesivo</button>
        {no.s && <button className={bot} onClick={() => mudar(mudarNo(m.raiz, no.id, ({ s: _s, ...n }) => n))} title="Tirar o adesivo desta ideia"><X size={14} />tirar</button>}</>}{risco}
        <button className={bot} onClick={apagar} disabled={centro && !setaSel && !chave} title={setaSel ? "Apagar esta seta" : chave ? "Apagar esta chave (Delete)" : "Apagar esta ideia e o que está dentro dela"}><Trash2 size={15} /></button>
        <button className={bot} onClick={desfazer} title="Desfazer (Ctrl+Z)"><Undo2 size={15} /></button>
        {!chave && !placa && <button className={bot} onClick={() => mudar(arrumado(m.raiz))} title="Arrumar: volta tudo ao lugar automático"><Wand2 size={15} /></button>}
        <button onClick={fechar} title="Terminar (Esc)" className="ml-1.5 flex items-center gap-1 rounded bg-[#2b2520] px-2 py-1 text-[12.5px] text-white hover:bg-black"><Check size={14} />Pronto</button>
      </div>
      <div className="absolute bottom-2 left-2 right-2 flex flex-wrap items-center justify-between gap-1">
        <p className="rounded bg-black/45 px-2 py-1 text-[11.5px] text-white/90">{grifo ? `${grifo.cor === null ? "Borracha" : "Marca-texto"} na mão: passe o mouse apertado sobre as palavras (um clique pega a palavra) · Esc solta` : cores ? ponta.a !== ponta.b ? "Trecho escolhido: clique na cor para grifar" : "Escolha a cor e depois passe sobre as palavras do balão" : ligando ? "Agora clique onde a seta termina: outro balão, uma obra, a parede, o chão… · arraste para olhar · Esc cancela" : setaSel ? "Seta escolhida: troque a cor ou apague (Delete)" : chave ? "Puxe uma das bolinhas para esticar · arraste a chave para mover · Delete apaga · Esc: terminar" : placa ? "Escreva · Enter pula de linha · nas letras, o mouse seleciona; pela borda, move · puxe a bolinha: para o lado muda a largura, para cima ou para baixo a altura, na diagonal tudo · Esc: terminar" : "Tab: dentro · Enter: ao lado · nas letras, o mouse seleciona; pela borda, move · puxe a bolinha: para o lado muda a largura, para cima ou para baixo a altura, na diagonal tudo · Esc: terminar"}{setas.length > 0 && !setaSel && !ligando && !grifo && !cores ? " · clique numa seta para trocar a cor" : ""}</p>
        <div className={barra} onMouseDown={segura}>
          {!chave && <><span className="px-1 text-[12px] text-black/55">{placa ? "Balão:" : "Mapa todo:"}</span><button className={bot} onClick={() => tamanho(1 / 1.2)} title="Mapa menor"><Minus size={14} /></button><button className={bot} onClick={() => tamanho(1.2)} title="Mapa maior"><Plus size={14} /></button></>}
          {placa && <button className={bot} onClick={() => mudar({ ...m.raiz, u: 0, c: 1 })} title="Trocar a placa por um mapa mental, que pode ter ramos"><Network size={14} />virar mapa</button>}
          <button className={bot} onClick={() => { gravar(); onMover(m); }} title="Levar para outra parede"><Move size={14} />mudar de lugar</button>
          {!chave && <button className={`${bot} hover:text-[#a33]`} onClick={async () => { if (await perguntar(placa ? "Apagar este balão?" : "Apagar este mapa mental inteiro?")) { salvo.current = atual.current; onApagar(); } }} title={placa ? "Apagar o balão" : "Apagar o mapa inteiro"}><Trash2 size={14} />{placa ? "apagar balão" : "apagar mapa"}</button>}
        </div>
      </div>
      {painel && <div className="pointer-events-auto"><PainelAdesivos dica="Clique num adesivo: ele entra na ideia escolhida." onFechar={() => setPainel(false)} onPegar={(x) => { mudar(mudarNo(m.raiz, no.id, (n) => ({ ...n, s: x.i }))); setPainel(false); campo.current?.focus({ preventScroll: true }); }} /></div>}
    </div>
  );
}
