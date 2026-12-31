// Mapa mental: a árvore de ideias, o arranjo automático e o desenho (o mesmo desenho serve ao editor e à parede). Sem 3D aqui.
import { aparar, rotaDaSeta, tamanhoDoFio, type Bloco, type Limite, type Ponto } from "./rotaDaSeta";
import { METAIS, placa, texturasDasPlacas } from "./placaDoBalao";
import { acompanhar, escrever, estilizar, fonteCom, larguraCom, type Estilo } from "./estilos";
export interface No { id: string; t: string; f: No[]; /** negrito, itálico e sublinhado (estilos.ts) */ e?: Estilo[]; /** cor do ramo */ cor?: string; /** só na placa (balão individual): "ouro", "prata", "bronze" ou uma cor */ p?: string; /** na ideia de fora: 1, é placa; 0, é mapa (sem nada: placa se não tiver ramo) */ u?: 0 | 1; /** adesivo */ s?: string; /** empurrão dado pelo usuário (o ramo inteiro vai junto) */ dx?: number; dy?: number; /** lado em que fica (sem nada: à direita do centro, ou o mesmo lado da ideia de fora) */ l?: Lado; /** balão (sem nada: caixa) */ b?: Balao; /** tamanho desta ideia: balão, letra e adesivo juntos (sem nada: 1) */ k?: number; /** só a largura e só a altura, por cima do tamanho (sem nada: 1). A letra não estica: o texto se arruma no novo formato */ kw?: number; kh?: number; /** as ideias de dentro ficam abraçadas por um colchete (sem nada: linhas curvas) */ c?: 1; /** marca-texto: trechos grifados (em ordem, sem se cruzar) */ g?: Grifo[]; /** só na chave solta: para onde ela abre e o comprimento */ v?: Abre; a?: number }
/** d: { · e: } · b: abre para baixo · c: abre para cima */
export type Abre = "d" | "e" | "b" | "c";
/** Balão individual, solto na parede: tem textura, entalhe na borda e cor à escolha. O mapa (e a chave) não. */
export const ehPlaca = (r: No) => r.b !== "chave" && r.u !== 0 && !r.f.length;
const larguraDoEntalhe = (c: { no: No }) => 7 * (c.no.k ?? 1);
/** Da letra a até antes da letra b, com a cor (número em CORES_GRIFO). */
export type Grifo = [a: number, b: number, cor: number];
/** As mesmas quatro do marca-texto da apostila. */
export const CORES_GRIFO = [["Amarelo", "#ffe04a"], ["Verde", "#93e6a0"], ["Rosa", "#ffa3d2"], ["Azul", "#9fd0ff"]] as const;
/** Para onde o ramo sai: e: esquerda · d: direita · b: baixo · c: cima. */
export type Lado = Abre;
const vert = (l: Lado) => l === "b" || l === "c", oposto = (l: Lado): Lado => (({ e: "d", d: "e", b: "c", c: "b" }) as const)[l];
export type Balao = "chave" | "redondo" | "nuvem" | "fala" | "losango" | "livre";
/** Seta que o usuário puxa de uma ideia a outra. */
export interface Seta { id: string; de: string; para: string; cor?: string; /** a ideia de chegada fica neste OUTRO mapa da mesma sala */ mapa?: string; /** aponta para um lugar da sala (parede, chão, coluna…) ou de uma obra */ alvo?: Alvo }
/** o: chave da obra (sem ela: a sala); p (ponto) e n (para onde a superfície olha) nas medidas da obra ou da sala. */
export interface Alvo { o?: string; p: [number, number, number]; n: [number, number, number] }
/** p: ponto na parede e n: para onde ela olha (medidas da sala); m: metros por ponto do desenho. */
export interface MapaMental { id: string; p: [number, number, number]; n: [number, number, number]; m: number; raiz: No; setas?: Seta[]; /** 1 = no ar: placa 3D flutuando (com espessura), sem parede; o mesmo escrito dos dois lados */ a?: 1; /** 1 = solto: fica onde o usuário pôs, do tamanho que ele quis, por cima de obra, canto, porta, chão e teto */ l?: 1 }
export type MapasPorSala = Record<string, MapaMental[]>;
export const ESCALA_INICIAL = 0.0055;
export const CORES_RAMO = ["#c0392b", "#1f5fa8", "#1f7a4d", "#d35400", "#7d3c98", "#a67c00", "#c2185b", "#37474f"];
/** Depois das oito: tons bem diferentes entre si e das oito, todos com boa leitura em letra branca. */
const MAIS_CORES = "#8a5f42 #753857 #5d7d12 #47511f #167e98 #761922 #382e60 #a85924 #aa4180 #0e625a #273186 #7b5893 #0e620e #60332e #620e5a #766319 #586a93 #aa4156 #93585e #62380e #594b36 #2a4630 #517538 #7d1247 #0e4162 #8f351e #80754d #4d8066 #1f5124 #4d7f80 #27863a #4f206f #51620e #986416 #5d4c9e #b63542 #602e60 #123d7d #935881 #593644".split(" ");
const COR_CENTRO = "#2b2520", FONTE = '"Newsreader Variable", Georgia, serif', LINHA = 1.25;
export const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const novoNo = (t = ""): No => ({ id: novoId(), t, f: [] });
/** Ideia criada pelo usuário: já nasce com colchete para o que vier dentro (padrão pedido em 22/12; linhas curvas são opção). */
export const novaIdeia = (): No => ({ ...novoNo(), c: 1 });
/** Balão individual (placa), para pôr onde quiser na parede. */
export const novaPlaca = (): No => ({ ...novoNo(), u: 1 });
/** Chave solta: um "mapa" que é só uma chave { }, para pôr onde quiser na parede (anda, salva, desvia de obra e apaga como os mapas). */
export const novaChave = (): No => ({ ...novoNo(), b: "chave", v: "d", a: 200 });
const emPe = (n: No) => n.v !== "b" && n.v !== "c";

// ——— mudanças na árvore (sempre devolvem uma árvore nova) ———
export const acharNo = (r: No, id: string): No | null => { if (r.id === id) return r; for (const f of r.f) { const a = acharNo(f, id); if (a) return a; } return null; };
export const paiDe = (r: No, id: string): No | null => { for (const f of r.f) { if (f.id === id) return r; const a = paiDe(f, id); if (a) return a; } return null; };
export const mudarNo = (r: No, id: string, m: (n: No) => No): No => (r.id === id ? m(r) : { ...r, f: r.f.map((f) => mudarNo(f, id, m)) });
/** As cores que já estão no mapa (ideia sem cor própria no 1º nível conta a que ela mostra). */
function coresUsadas(r: No) { const u = new Set<string>(), v = (n: No, nivel: number) => n.f.forEach((f, i) => { if (f.cor) u.add(f.cor); else if (!nivel) u.add(CORES_RAMO[i % CORES_RAMO.length]); v(f, nivel + 1); }); v(r, 0); return u; }
/** A primeira cor ainda não usada (acabando a lista, inventa outra). */
function corNova(usadas: Set<string>, listas = [CORES_RAMO, MAIS_CORES]) { let c = listas.flat().find((q) => !usadas.has(q)); for (let i = 0; !c; i++) { const q = `hsl(${Math.round(i * 137.5) % 360} ${50 + (i % 5) * 9}% ${28 + (i % 4) * 3}%)`; if (!usadas.has(q)) c = q; } usadas.add(c); return c; }
/** Do balão branco (2º nível) para dentro: cada ideia tem a sua cor, sem repetir nenhuma do mapa. Aqui, as que ainda não têm (mapa antigo). */
function coresQueFaltam(r: No) { const m = new Map<string, string>(); let u: Set<string> | null = null; const v = (n: No, nivel: number) => { if (nivel > 2 && !n.cor) m.set(n.id, corNova((u ??= coresUsadas(r)))); n.f.forEach((f) => v(f, nivel + 1)); }; v(r, 0); return m; }
/** Guarda essas cores nas ideias: apagar ou criar outras não muda a cor de ninguém. */
export function comCores(r: No): No { const m = coresQueFaltam(r); if (!m.size) return r; const v = (n: No): No => ({ ...n, ...(m.has(n.id) ? { cor: m.get(n.id) } : {}), f: n.f.map(v) }); return v(r); }
/** Ramo novo dentro de um nó: vai para o lado pedido ou segue os que já estão lá. No centro, sem pedido: o lado (esquerda ou direita) com menos ramos, e uma cor ainda não usada. */
export function comFilho(r: No, pai: string, novo: No, depoisDe?: string, lado?: Lado): No {
  return comCores(mudarNo(r, pai, (n) => {
    let x = novo; const irmao = n.f.find((f) => f.id === depoisDe), ultimo = n.f[n.f.length - 1];
    if (n.id === r.id) { const e = n.f.filter((f) => f.l === "e").length, d = n.f.filter((f) => !f.l || f.l === "d").length;
      x = { ...novo, l: lado ? lado : irmao ? irmao.l ?? "d" : ultimo?.l && !e && !d ? ultimo.l : d <= e ? "d" : "e", cor: novo.cor ?? corNova(coresUsadas(r)) }; }
    else { const l = lado ?? (irmao ?? ultimo)?.l; if (l) x = { ...novo, l }; }
    const i = depoisDe ? n.f.findIndex((f) => f.id === depoisDe) + 1 : n.f.length; return { ...n, f: [...n.f.slice(0, i), x, ...n.f.slice(i)] };
  }));
}
/** Para onde sai esta ideia (o centro não sai para lado nenhum). */
export function ladoDe(r: No, id: string): Lado | null { const v = (n: No, l: Lado | null): Lado | null | undefined => { if (n.id === id) return l; for (const f of n.f) { const q = v(f, f.l ?? l ?? "d"); if (q !== undefined) return q; } return undefined; }; return v(r, null) ?? null; }
/** Uma ideia não cria ramo de volta para cima da ideia de fora. */
export const podeSair = (r: No, id: string, l: Lado) => { const q = ladoDe(r, id); return !q || l !== oposto(q); };
export const semNo = (r: No, id: string): No => ({ ...r, f: r.f.filter((f) => f.id !== id).map((f) => semNo(f, id)) });
export const arrumado = (r: No): No => { // tudo volta ao lugar automático; o ramo que o usuário fez sair para cima ou para baixo continua assim
  const limpo = (q: No, fora: Lado | null): No => { const { dx: _x, dy: _y, l, ...n } = q, fica = l && (!fora || ((vert(l) || vert(fora)) && l !== oposto(fora))) ? l : undefined, meu = fora ? fica ?? fora : fica ?? "d";
    return { ...n, ...(fica ? { l: fica } : {}), f: q.f.map((f) => limpo(f, meu)) }; };
  const { dx: _x, dy: _y, ...n } = r; return { ...n, f: r.f.map((f) => limpo(f, null)) }; };
const comGrifos = ({ g: _g, ...n }: No, g: Grifo[]): No => { const l: Grifo[] = []; for (const q of g.filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0])) { const u = l[l.length - 1]; if (u && u[1] === q[0] && u[2] === q[2]) u[1] = q[1]; else l.push([...q]); } return l.length ? { ...n, g: l } : n; };
/** Grifa o trecho com a cor (null: apaga o grifo dele); o resto continua como estava. */
export const grifar = (n: No, a: number, b: number, cor: number | null): No => comGrifos(n, [...(n.g ?? []).flatMap(([x, y, c]): Grifo[] => [[x, Math.min(y, a), c], [Math.max(x, b), y, c]]), ...(cor === null ? [] : [[a, Math.min(b, n.t.length), cor] as Grifo])]);
/** Troca o texto; o grifo e o estilo acompanham as suas palavras. */
export function comTexto(n: No, t: string): No {
  const { e: _e, ...r } = n, e = n.e && acompanhar(n.t, t, n.e), novo: No = { ...r, t, ...(e?.length ? { e } : {}) };
  return n.g ? comGrifos(novo, acompanhar(n.t, t, n.g)) : novo;
}
/** Negrito, itálico ou sublinhado no trecho (a = b: na ideia inteira); repetir tira. */
export function comEstilo(n: No, a: number, b: number, s: number): No { const { e: _e, ...r } = n, e = estilizar(n.t, n.e, a, b, s); return e.length ? { ...r, e } : r; }
/** A palavra em volta da letra i. */
export function palavraEm(t: string, i: number): [number, number] { let a = i, b = i; while (a > 0 && !/\s/.test(t[a - 1])) a--; while (b < t.length && !/\s/.test(t[b])) b++; return [a, b]; }
/** Liga duas ideias; repetir a mesma seta tira. */
export const comSeta = (l: Seta[], de: string, para: string, mapa?: string): Seta[] => (de === para ? l : l.some((s) => s.de === de && s.para === para) ? l.filter((s) => s.de !== de || s.para !== para) : [...l, { id: novoId(), de, para, ...(mapa ? { mapa } : {}) }]);
/** Seta de uma ideia a um lugar qualquer (obra, parede, chão…). */
export const comAlvo = (l: Seta[], de: string, alvo: Alvo): Seta[] => [...l, { id: novoId(), de, para: "", alvo }];
/** As setas que continuam valendo nesta árvore (sai a que perdeu uma das ideias). */
export const setasDe = (r: No, l?: Seta[]) => l?.filter((s) => acharNo(r, s.de) && (s.mapa || s.alvo || acharNo(r, s.para)));
/** Aumenta (+1) ou diminui (-1) uma ideia, em degraus. */
export const TAMANHOS = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.85, 1, 1.2, 1.45, 1.7, 2, 2.4, 2.9, 3.5, 4.2, 5, 6, 7.2, 8.6, 10, 12, 14.5, 17, 20, 24, 29, 35, 42, 50]; // na prática, sem limite para cima
export const comTamanho = (r: No, id: string, passo: 1 | -1): No => mudarNo(r, id, ({ k = 1, ...n }) => { const i = TAMANHOS.reduce((m, v, j) => (Math.abs(v - k) < Math.abs(TAMANHOS[m] - k) ? j : m), 0), v = TAMANHOS[Math.min(TAMANHOS.length - 1, Math.max(0, i + passo))]; return v === 1 ? n : { ...n, k: v }; });
/** Bolinha no canto de fora do balão escolhido: puxar muda a largura, a altura ou tudo (ver `puxado`). */
const canto = (c: Caixa) => (c.no.b === "nuvem" ? 0.71 : c.no.b === "losango" ? 0.5 : 1); // na nuvem e no losango, a bolinha fica na borda de verdade
export const alcaDe = (c: Caixa) => ({ x: c.x + ((c.lado === "e" ? -1 : 1) * c.w * canto(c)) / 2, y: c.y + ((c.lado === "c" ? -1 : 1) * c.h * canto(c)) / 2, r: Math.max(Math.min(7, Math.max(3.5, c.h * 0.22)), c.h * 0.05) });
/** A chave tem uma bolinha em cada ponta: puxar estica. */
export const pontasDaChave = (c: Caixa) => [-1, 1].map((s) => (emPe(c.no) ? { x: c.x, y: c.y + (s * c.h) / 2 } : { x: c.x + (s * c.w) / 2, y: c.y }));
export const chaveEsticada = (c: Caixa, x: number, y: number, dx: number, dy: number) => { const d = emPe(c.no) ? dy * Math.sign(y - c.y || 1) : dx * Math.sign(x - c.x || 1); return Math.round(Math.min(30000, Math.max(50, (c.no.a ?? 200) + (2 * d) / (c.no.k ?? 1)))); };
export const naAlca = (c: Caixa, x: number, y: number) => { if (c.no.b === "chave") return pontasDaChave(c).some((p) => Math.abs(p.x - x) < 14 && Math.abs(p.y - y) < 14); const a = alcaDe(c), r = Math.max(Math.min(14, Math.max(5, Math.min(c.w, c.h) * 0.45)), a.r * 1.6); return Math.abs(x - a.x) < r && Math.abs(y - a.y) < r; };
/** A árvore depois de puxar a bolinha (dx, dy). Para o lado: só a largura; para cima ou para baixo: só a altura; na diagonal: tudo junto, com a letra.
 *  O canto acompanha o mouse. c: o balão como estava. Passa de um jeito para o outro sem pulo (a mão nunca anda bem reta). */
export function puxado(r: No, c: Caixa, dx: number, dy: number, medir: Medir): No {
  if (!dx && !dy) return r; const v = !!c.pai && vert(c.lado), q = canto(c), { k = 1, kw = 1, kh = 1 } = c.no, lim = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
  // o balão do ramo cresce para fora; o do tema, para os dois lados
  const u = (2 * (c.lado === "e" ? -dx : dx)) / (c.pai && !v ? 1 + q : q) / c.w, w = (2 * (c.lado === "c" ? -dy : dy)) / (v ? 1 + q : q) / c.h;
  const peso = (a: number, b: number) => { const x = lim((Math.abs(a) / (Math.abs(b) || 1e-9) - 0.25) / 0.3, 0, 1); return x * x * (3 - 2 * x); }, pw = peso(u, w), ph = peso(w, u), fw = Math.max(0.03, 1 + u * pw), fh = Math.max(0.03, 1 + w * ph);
  const s = +lim(k * (fw > 1 && fh > 1 ? Math.min(fw, fh) : fw < 1 && fh < 1 ? Math.max(fw, fh) : 1), TAMANHOS[0], TAMANHOS[TAMANHOS.length - 1]).toFixed(2) / k, [bx, by] = c.fixo ?? [0, 0];
  const com = (n: No, qual: "k" | "kw" | "kh", x: number): No => { const { [qual]: _, ...o } = n; return Math.abs(x - 1) < 0.004 ? (o as No) : { ...(o as No), [qual]: +x.toFixed(3) }; };
  const largo = mudarNo(r, c.no.id, (n) => com(com(n, "k", +(k * s).toFixed(2)), "kw", lim((kw * (c.w * fw - s * bx)) / (s * (c.w - bx)), 0.1, 60)));
  const a = arranjar(mudarNo(largo, c.no.id, (n) => com(n, "kh", 1)), medir).find((x) => x.no.id === c.no.id)!, alto = a.h - (a.fixo?.[1] ?? 0); // a altura que o texto pede sozinho
  const quer = (c.h * fh - s * by) / alto; // puxou só para o lado: a altura fica; só cresce se o texto, mais apertado, precisar de mais linhas
  return mudarNo(largo, c.no.id, (n) => com(n, "kh", lim(quer < 1 ? quer * ph + Math.max(quer, Math.min(1, kh)) * (1 - ph) : quer, 0.1, 60)));
}
export const vazio = (r: No) => r.b !== "chave" && !r.t.trim() && !r.s && !r.f.length;

// ——— arranjo ———
export type Medir = (texto: string, fonte: string) => number;
export interface Caixa { no: No; pai: Caixa | null; nivel: number; cor: string; lado: Lado; x: number; y: number; w: number; h: number; linhas: string[]; tam: number; /** tamanho da letra (igual ao da ideia; menor quando o balão ficou baixo ou estreito demais para ela) */ kl?: number; larg: number; /** centro do texto, a partir do centro da caixa */ tx: number; fig: number; /** parte da largura e da altura que não estica (entalhe, borda da nuvem) */ fixo?: [number, number] }
export const fonteDe = (nivel: number, k = 1) => `${nivel === 0 ? 600 : nivel === 1 ? 600 : 550} ${+((nivel === 0 ? 26 : nivel === 1 ? 19 : 16) * k).toFixed(2)}px ${FONTE}`;
/** mede(linha, o): o = letra do texto em que a linha começa (cada quebra gasta uma letra). */
const quebrar = (t: string, max: number, mede: (s: string, o: number) => number) => { let comeco = 0; return t.split("\n").flatMap((p) => { const l: string[] = []; let a = "", o = comeco; comeco += p.length + 1;
  for (const w of p.split(" ")) { const b = a ? `${a} ${w}` : w; if (a && mede(b, o) > max) { l.push(a); o += a.length + 1; a = w; } else a = b; } return [...l, a]; }); };
/** Posição de cada ideia: centro no meio, ramos para os quatro lados, cada ramo com o seu espaço (nada se encosta). */
interface Espaco { /** quanto o ramo inteiro ocupa a partir do meio da ideia */ e: number; d: number; c: number; b: number; /** tem ramo para cima ou para baixo? */ v: boolean; /** onde vai cada ideia de dentro */ lugar: Map<Caixa, [number, number]> }
export function arranjar(raiz: No, medir: Medir): Caixa[] {
  const cores = coresQueFaltam(raiz);
  const todas: Caixa[] = [], esp = new Map<Caixa, Espaco>(), filhos = new Map<Caixa, Caixa[]>();
  const fazer = (no: No, pai: Caixa | null, nivel: number, cor: string, lado: Lado): Caixa => {
    const k = no.k ?? 1, { kw = 1, kh = 1 } = no, [px, py] = (nivel === 0 ? [22, 14] : nivel === 1 ? [14, 8] : [11, 6]).map((v) => v * k);
    /** O texto e o adesivo com a letra do tamanho kl, quebrando as linhas em max. */
    const miolo = (kl: number | undefined, max: number) => { const tam = (nivel === 0 ? 26 : nivel === 1 ? 19 : 16) * (kl ?? 1), mede = (q: string, o: number) => larguraCom(q, o, no.e, fonteDe(nivel, kl), medir), linhas = no.t ? quebrar(no.t, max, mede) : [], larg = linhas.length ? Math.max(...linhas.map((l, i) => mede(l, linhas.slice(0, i).reduce((s, q) => s + q.length + 1, 0)))) : no.s ? 0 : tam * 3;
      const fig = no.s ? (linhas.length ? tam * 2 : tam * 3) : 0, vao = fig && larg ? 8 * (kl ?? 1) : 0; return { kl, tam, linhas, larg, fig, vao, w: larg + fig + vao, h: Math.max(fig, Math.max(1, linhas.length) * tam * LINHA) }; };
    let q = miolo(no.k, (nivel === 0 ? 300 : 230) * k), w = q.w + 2 * px, h = q.h + 2 * py;
    if (kw !== 1 || kh !== 1) { // largura e altura escolhidas: o texto se arruma em novas linhas; a letra só diminui se não couber
      const auto = q, ew = (w *= kw) - 2 * px * Math.min(1, kw); let l = k, eh = Infinity; const arruma = () => { for (let i = 0; i < 60; i++, l *= 0.94) { const f = auto.fig ? (l / k) * (auto.fig + auto.vao) : 0; q = miolo(l === k ? no.k : +l.toFixed(3), Math.max(1, ew - f) + 0.5); if (q.w <= ew + 1 && q.h <= eh + 0.5) return; } };
      arruma(); h = (q.h + 2 * py) * kh; if (kh < 1) { eh = h - 2 * py * kh; arruma(); }
    }
    const { tam, linhas, larg, fig, vao } = q, c: Caixa = { no, pai, nivel, cor, lado, x: 0, y: 0, w, h, linhas, tam, larg, tx: (fig + vao) / 2, fig, ...(q.kl === no.k ? {} : { kl: q.kl }) };
    if (no.b === "nuvem") { c.w = c.w * 1.22 + 14 * k; c.h = c.h * 1.35 + 14 * k; } else if (no.b === "losango") { c.w *= 1.5; c.h *= 1.9; } else if (no.b === "redondo") c.w += (c.h / Math.max(1, kh)) * 0.4;
    if (!pai && ehPlaca(no) && no.b !== "livre") { const T = larguraDoEntalhe(c); c.w += 2 * T; c.h += 2 * T; }
    c.fixo = [c.w - w * (no.b === "nuvem" ? 1.22 : no.b === "losango" ? 1.5 : 1), c.h - h * (no.b === "nuvem" ? 1.35 : no.b === "losango" ? 1.9 : 1)];
    if (no.b === "chave") { const l = (no.a ?? 200) * k, g = 30 * k; c.cor = no.cor ?? COR_CENTRO; c.linhas = []; c.w = emPe(no) ? g : l; c.h = emPe(no) ? l : g; }
    todas.push(c); const fs = no.f.map((f, i) => fazer(f, c, nivel + 1, f.cor ?? cores.get(f.id) ?? (nivel ? cor : CORES_RAMO[i % CORES_RAMO.length]), f.l ?? (nivel ? lado : "d")));
    filhos.set(c, fs); esp.set(c, espaco(c, fs)); return c;
  };
  const vaoDe = (nivel: number) => (nivel === 0 ? 26 : 12), alt = (f: Caixa) => esp.get(f)!.c + esp.get(f)!.b, soma = (fs: Caixa[], nivel: number) => fs.reduce((s, f) => s + alt(f), 0) + Math.max(0, fs.length - 1) * vaoDe(nivel);
  const espaco = (c: Caixa, fs: Caixa[]): Espaco => {
    const lugar: Espaco["lugar"] = new Map(), v = fs.some((f) => vert(f.lado) || esp.get(f)!.v), vao = c.nivel ? 44 : 70, coluna = { d: 0, e: 0 };
    for (const l of ["d", "e"] as const) { const g = fs.filter((f) => f.lado === l), s = soma(g, c.nivel); let y = -s / 2; coluna[l] = s / 2; // em coluna, ao lado
      for (const f of g) { const q = esp.get(f)!; lugar.set(f, [(l === "d" ? 1 : -1) * (c.w / 2 + vao + (q.v ? (l === "d" ? q.e : q.d) : f.w / 2)), y + q.c]); y += alt(f) + vaoDe(c.nivel); } }
    for (const l of ["b", "c"] as const) { const g = fs.filter((f) => f.lado === l); if (!g.length) continue; const folga = c.nivel ? 18 : 28, larg = g.reduce((s, f) => s + esp.get(f)!.e + esp.get(f)!.d, 0) + (g.length - 1) * folga; let x = -larg / 2; // em fila, abaixo ou acima
      const longe = (larg / 2 > c.w / 2 + vao - 12 ? Math.max(c.h / 2, coluna.d, coluna.e) : c.h / 2) + (c.nivel ? 44 : 60); // a fila larga passa por fora das colunas dos lados
      for (const f of g) { const q = esp.get(f)!; lugar.set(f, [x + q.e, l === "b" ? longe + q.c : -longe - q.b]); x += q.e + q.d + folga; } }
    const pts = [...lugar].map(([f, [x, y]]) => ({ x, y, q: esp.get(f)! })), h = Math.max(c.h, soma(fs, c.nivel)) / 2;
    return { v, lugar, e: Math.max(c.w / 2, ...pts.map((p) => p.q.e - p.x)), d: Math.max(c.w / 2, ...pts.map((p) => p.x + p.q.d)), c: v ? Math.max(c.h / 2, ...pts.map((p) => p.q.c - p.y)) : h, b: v ? Math.max(c.h / 2, ...pts.map((p) => p.y + p.q.b)) : h };
  };
  const por = (c: Caixa, ox: number, oy: number) => { // ox, oy: empurrões somados até aqui
    for (const f of filhos.get(c)!) { const [x, y] = esp.get(c)!.lugar.get(f)!, fx = ox + (f.no.dx ?? 0), fy = oy + (f.no.dy ?? 0); f.x = c.x - ox + x + fx; f.y = c.y - oy + y + fy; por(f, fx, fy); } };
  por(fazer(raiz, null, 0, COR_CENTRO, "d"), 0, 0); return todas;
}
/** Mudou a árvore (apagou ou criou uma ideia): as que já estavam lá ficam exatamente onde estavam. */
export function semMexer(antes: No, depois: No, medir: Medir, /** estas acompanham a ideia de fora */ livres?: Set<string>): No {
  const a = new Map(arranjar(antes, medir).filter((c) => !livres?.has(c.no.id)).map((c) => [c.no.id, c])), d = new Map(arranjar(depois, medir).map((c) => [c.no.id, c])), um = (v: number) => Math.round(v * 10) / 10;
  const andar = (n: No, px: number, py: number): No => { const o = a.get(n.id), q = d.get(n.id)!, x = o ? um(o.x - q.x) : px, y = o ? um(o.y - q.y) : py, dx = um((n.dx ?? 0) + x - px), dy = um((n.dy ?? 0) + y - py), { dx: _x, dy: _y, ...r } = n;
    return { ...r, ...(dx ? { dx } : {}), ...(dy ? { dy } : {}), f: n.f.map((f) => andar(f, x, y)) }; };
  return andar(depois, 0, 0);
}
/** Ideia arrastada para o outro lado da de fora passa a ser DAQUELE lado (colchete, linhas e próximos ramos certos), sem sair do lugar.
 *  espelhar: as ideias de dentro dela viram junto; sem isso (mapa já salvo), ninguém se mexe.
 *  arrastada: só esta pode virar de lado para baixo/cima (ou o contrário), e as de dentro dela ficam como estão. */
export function ladosCertos(r: No, medir: Medir, espelhar = false, arrastada?: string): No {
  const espelho = (n: No, emY: boolean, dentro: Set<string>): No => { dentro.add(n.id); const { dx, dy } = n;
    return { ...n, ...(espelhar && !emY && dx ? { dx: -dx } : {}), ...(espelhar && emY && dy ? { dy: -dy } : {}), ...(espelhar && n.l && vert(n.l) === emY ? { l: oposto(n.l) } : {}), f: n.f.map((f) => espelho(f, emY, dentro)) }; };
  for (let v = 0; v < 200; v++) {
    const cs = arranjar(r, medir), c = cs.find((q) => q.pai && (vert(q.lado) ? (q.lado === "b" ? q.pai.y - q.y : q.y - q.pai.y) > (q.h + q.pai.h) / 2 : (q.lado === "d" ? q.pai.x - q.x : q.x - q.pai.x) > (q.w + q.pai.w) / 2));
    const a = arrastada ? cs.find((q) => q.no.id === arrastada && q.pai) : undefined;
    if (a) { const p = a.pai!, x = a.x - p.x, y = a.y - p.y, foraX = Math.abs(x) > (a.w + p.w) / 2, foraY = Math.abs(y) > (a.h + p.h) / 2, novo: Lado | null = vert(a.lado) ? (foraX && !foraY ? (x > 0 ? "d" : "e") : null) : foraY && !foraX ? (y > 0 ? "b" : "c") : null;
      if (novo) { const dentro = new Set<string>(); r = semMexer(r, mudarNo(r, a.no.id, (n) => ({ ...n, l: novo, f: n.f.map((f) => { const q = { ...f, l: f.l ?? a.lado }; return q.l === oposto(novo) ? espelho(q, vert(novo), dentro) : q; }) })), medir, dentro); continue; } }
    if (!c) return r;
    const dentro = new Set<string>(); r = semMexer(r, mudarNo(r, c.no.id, (n) => ({ ...n, l: oposto(c.lado), f: n.f.map((f) => espelho(f, vert(c.lado), dentro)) })), medir, espelhar ? dentro : undefined);
  }
  return r;
}
const mexido = (r: No): boolean => !!r.dx || !!r.dy || r.f.some(mexido);
/** Ideia nova: no mapa arrumado sozinho, tudo se ajeita; se já há ideias fora do lugar automático, ninguém sai e a nova vai para o vazio mais perto. */
export function comLugar(antes: No, depois: No, id: string, medir: Medir): No {
  if (!mexido(antes)) return depois; const r = semMexer(antes, depois, medir), cs = arranjar(r, medir), n = cs.find((c) => c.no.id === id); if (!n) return r;
  const v = vert(n.lado), livre = (k: number) => cs.every((c) => c === n || Math.abs(c.x - n.x - (v ? k : 0)) >= (c.w + n.w) / 2 + (v ? 10 : 6) || Math.abs(c.y - n.y - (v ? 0 : k)) >= (c.h + n.h) / 2 + (v ? 6 : 10));
  for (let k = 0; k < 400; k++) for (const s of [1, -1]) if (livre(k * 6 * s)) return mudarNo(r, id, (q) => (v ? { ...q, dx: (q.dx ?? 0) + k * 6 * s } : { ...q, dy: (q.dy ?? 0) + k * 6 * s }));
  return r;
}
export function limites(cs0: Caixa[], folga = 14, setas: Seta[] = []) {
  const cs: Pick<Caixa, "x" | "y" | "w" | "h">[] = [...cs0, ...setas.flatMap((s) => { const q = curvaDaSeta(cs0, s); return q ? q.pts.map(([x, y]) => ({ x, y, w: 0, h: 0 })) : []; })];
  const x0 = Math.min(...cs.map((c) => c.x - c.w / 2)) - folga, y0 = Math.min(...cs.map((c) => c.y - c.h / 2)) - folga;
  return { x0, y0, w: Math.max(...cs.map((c) => c.x + c.w / 2)) + folga - x0, h: Math.max(...cs.map((c) => c.y + c.h / 2)) + folga - y0 };
}

/** A folha do mapa na parede: cresce em degraus de 64 pontos, para não refazer o papel a cada letra. */
export function folha(cs: Caixa[], setas: Seta[] = []) { const l = limites(cs, 14, setas), g = 64, x0 = Math.floor(l.x0 / g) * g, y0 = Math.floor(l.y0 / g) * g; return { x0, y0, w: Math.ceil((l.x0 + l.w) / g) * g - x0, h: Math.ceil((l.y0 + l.h) / g) * g - y0 }; }
/** A ideia sob o ponto (x, y) do desenho. */
export const ideiaEm = (cs: Caixa[], x: number, y: number, folga = 5) => [...cs].reverse().find((q) => Math.abs(x - q.x) < q.w / 2 + folga && Math.abs(y - q.y) < q.h / 2 + folga) ?? null;
const gomos = (w: number, h: number) => Math.max(8, Math.min(16, Math.round((w + h) / 34)));
/** O balão como bloco para a seta: na nuvem, a borda de verdade fica entre os gomos (a seta nasce colada nela). u: quanto vale um ponto do desenho. */
export function blocoDe(c: Pick<Caixa, "x" | "y" | "w" | "h"> & { no: Pick<No, "b"> }, u = 1): Bloco {
  if (c.no.b !== "nuvem") return { x: c.x, y: c.y, w: c.w, h: c.h }; const r = gomos(c.w / u, c.h / u) % 4; return { x: c.x, y: c.y, w: c.w * 0.9, h: c.h * (r === 0 ? 0.9 : r === 2 ? 1 : 0.94) };
}
const rotas = new Map<string, Ponto[]>();
/** O caminho entre dois balões, contornando os outros (guarda os últimos: escrever e olhar não refazem a conta). */
export function curvaEntre(a: Bloco, b: Bloco, blocos: Bloco[] = [], u = 1, limite?: Limite) {
  const v = (n: number) => Math.round((n / u) * 2), chave = [a, b, ...blocos].map((c) => `${v(c.x)},${v(c.y)},${v(c.w)},${v(c.h)}`).join("|") + `;${u}${limite ? [limite.x0, limite.x1, limite.y0, limite.y1].map(v) : ""}`;
  let pts = rotas.get(chave); if (!pts) { if (rotas.size > 200) rotas.clear(); rotas.set(chave, (pts = rotaDaSeta(a, b, blocos, u, limite))); }
  const m = pts[Math.floor(pts.length / 2)], f = pts[pts.length - 1], q = aparar(pts, 13 * u).slice(-1)[0]; return { pts, x0: pts[0][0], y0: pts[0][1], x1: f[0], y1: f[1], mx: m[0], my: m[1], ang: Math.atan2(f[1] - q[1], f[0] - q[0]) };
}
/** Caminho da seta entre duas ideias do mesmo mapa. */
export function curvaDaSeta(cs: Caixa[], s: Seta) {
  const a = cs.find((c) => c.no.id === s.de), b = cs.find((c) => c.no.id === s.para); return a && b ? curvaEntre(blocoDe(a), blocoDe(b), cs.filter((c) => c !== a && c !== b)) : null;
}
/** A seta sob o ponto (x, y). */
export const setaEm = (cs: Caixa[], setas: Seta[], x: number, y: number, folga = 9) => setas.find((s) => { const q = curvaDaSeta(cs, s); if (!q) return false;
  return q.pts.some((p, i) => { if (!i) return false; const o = q.pts[i - 1], dx = p[0] - o[0], dy = p[1] - o[1], k = Math.min(1, Math.max(0, ((x - o[0]) * dx + (y - o[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(o[0] + dx * k - x, o[1] + dy * k - y) < folga; }); }) ?? null;
// cursor: cada quebra de linha (espaço ou Enter) gasta uma letra do texto
const inicioDaLinha = (c: Caixa, i: number) => c.linhas.slice(0, i).reduce((s, l) => s + l.length + 1, 0);
const topoDaLinha = (c: Caixa, i: number) => c.y + (i - Math.max(1, c.linhas.length) / 2) * c.tam * LINHA;
/** Letra do texto mais perto do ponto clicado. */
export function letraEm(c: Caixa, x: number, y: number, medir: Medir) {
  if (!c.linhas.length) return 0; const f = fonteDe(c.nivel, c.kl ?? c.no.k), i = Math.min(c.linhas.length - 1, Math.max(0, Math.floor((y - topoDaLinha(c, 0)) / (c.tam * LINHA)))), l = c.linhas[i], o = inicioDaLinha(c, i), mede = (s: string) => larguraCom(s, o, c.no.e, f, medir), e = c.x + c.tx - mede(l) / 2;
  let melhor = 0; for (let k = 1; k <= l.length; k++) if (Math.abs(e + mede(l.slice(0, k)) - x) < Math.abs(e + mede(l.slice(0, melhor)) - x)) melhor = k; return o + melhor;
}
/** O ponto está em cima das letras? (no balão escolhido, puxar aí seleciona o texto; na borda, move o balão) */
export const noTexto = (c: Caixa, x: number, y: number, medir: Medir) => !!c.no.t && marcasDoTexto(c, 0, c.no.t.length, medir).some((q) => { const f = Math.min(c.tam * 0.6, Math.max(0, (c.w - q.w) / 4)); return x > q.x - f && x < q.x + q.w + f && y >= q.y && y <= q.y + q.h; });
/** Traços do cursor (a = b) ou do trecho selecionado, por linha. */
export function marcasDoTexto(c: Caixa, a: number, b: number, medir: Medir) {
  const f = fonteDe(c.nivel, c.kl ?? c.no.k), h = c.tam * LINHA; if (!c.linhas.length) return [{ x: c.x + c.tx, y: topoDaLinha(c, 0), w: 0, h }];
  const r: { x: number; y: number; w: number; h: number }[] = [];
  c.linhas.forEach((l, i) => { const o = inicioDaLinha(c, i), mede = (s: string) => larguraCom(s, o, c.no.e, f, medir), e = c.x + c.tx - mede(l) / 2, p = Math.max(a, o), q = Math.min(b, o + l.length); if (p > q || (a !== b && p === q) || (a === b && r.length)) return; const x = e + mede(l.slice(0, p - o)); r.push({ x, y: topoDaLinha(c, i), w: e + mede(l.slice(0, q - o)) - x, h }); }); return r;
}

// ——— desenho ———
/** A ideia em que se escreve: contorno, cursor e trecho selecionado, desenhados na própria parede. */
export interface Foco { id: string; a: number; b: number; cursor: boolean; /** seta escolhida */ seta?: string | null }
/** Balão pintado de cor; só o 2º nível (o subitem) é branco. */
const cheio = (c: Caixa) => c.nivel !== 2, soPlaca = (c: Caixa) => !c.pai && ehPlaca(c.no);
export const corDoTexto = (c: Caixa) => (c.no.b === "livre" ? (soPlaca(c) && (METAIS[c.no.p ?? ""]?.solta ?? c.no.p)) || (c.nivel ? c.cor : COR_CENTRO) : cheio(c) ? (soPlaca(c) && METAIS[c.no.p ?? ""]?.letra) || "#ffffff" : "#2b2520");
/** O contorno do balão (folga: afasta a linha para fora, para o destaque). */
export function contornoDoBalao(cx: CanvasRenderingContext2D, c: Pick<Caixa, "x" | "y" | "w" | "h" | "nivel"> & { no: Pick<No, "b"> }, folga = 0) {
  const w = c.w + 2 * folga, h = c.h + 2 * folga, x = c.x - w / 2, y = c.y - h / 2, canto = c.nivel === 0 ? 20 : c.nivel === 1 ? 12 : 9; cx.beginPath();
  if (c.no.b === "losango") { cx.moveTo(c.x, y); cx.lineTo(x + w, c.y); cx.lineTo(c.x, y + h); cx.lineTo(x, c.y); cx.closePath(); }
  else if (c.no.b === "nuvem") { const n = gomos(w, h), p = (i: number, k: number) => [c.x + (Math.cos((i / n) * Math.PI * 2) * w * k) / 2, c.y + (Math.sin((i / n) * Math.PI * 2) * h * k) / 2]; // gomos em volta
    cx.moveTo(...(p(0, 0.9) as [number, number])); for (let i = 0; i < n; i++) cx.quadraticCurveTo(...(p(i + 0.5, 1.16) as [number, number]), ...(p(i + 1, 0.9) as [number, number])); cx.closePath(); }
  else if (c.no.b === "fala") { const r = Math.min(canto, h / 2), q = x + Math.min(w * 0.3, 40); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.lineTo(q + 9, y + h); cx.lineTo(q - 8, y + h + 12); cx.lineTo(q - 7, y + h); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  else cx.roundRect(x, y, w, h, c.no.b === "redondo" ? h / 2 : Math.min(canto, c.h * 0.3) + folga);
}
/** O traço da chave: duas curvas que se encontram na ponta do meio. */
export function tracoDaChave(c: Caixa) {
  const v = c.no.v ?? "d", pe = emPe(c.no), L = pe ? c.h : c.w, g = pe ? c.w : c.h, r = Math.min(g * 0.6, L / 5), s = v === "d" || v === "b" ? 1 : -1, P = (ao: number, de: number): [number, number] => (pe ? [c.x + s * de, c.y + ao] : [c.x + ao, c.y + s * de]); // ao: ao longo; de: para o lado que abre
  return [P(-L / 2, g / 2), P(-L / 2, 0), P(-L / 2 + r, 0), P(-r, 0), P(0, 0), P(0, -g / 2), P(0, 0), P(r, 0), P(L / 2 - r, 0), P(L / 2, 0), P(L / 2, g / 2)];
}
/** Colchetes: um por lado de cada ideia marcada, do começo da primeira ideia de dentro ao fim da última. Ramos para baixo ou para cima (v): o mesmo colchete deitado (x e y trocados). */
export function colchetes(cs: Caixa[]) {
  return cs.filter((p) => p.no.c).flatMap((p) => (["d", "e", "b", "c"] as const).flatMap((lado) => {
    const v = vert(lado), em = (c: Caixa) => (v ? { x: c.y, y: c.x, w: c.h, h: c.w } : c), f = cs.filter((c) => c.pai === p && c.lado === lado).map(em), o = em(p); if (!f.length) return []; const s = lado === "d" || lado === "b" ? 1 : -1, perto = Math.min(...f.map((c) => s * c.x - c.w / 2)), sai = s * o.x + o.w / 2;
    const x = s * Math.max(perto - 20, Math.min(sai + 8, perto - 8)), y0 = Math.min(...f.map((c) => c.y - c.h / 2)), y1 = Math.max(...f.map((c) => c.y + c.h / 2)); return [{ p, v, s, x, y0, y1, aba: x + s * Math.max(5, Math.min(12, perto - s * x - 4)), y: o.y > y0 && o.y < y1 ? o.y : (y0 + y1) / 2 }]; }));
}
export function desenhar(cx: CanvasRenderingContext2D, cs: Caixa[], figuras: Map<string, CanvasImageSource>, foco?: Foco | null, setas: Seta[] = []) {
  cx.lineCap = "round"; cx.textBaseline = "middle"; cx.textAlign = "center";
  // traço em pé ou deitado: nos ramos para baixo e para cima, x e y trocam
  const caneta = (v: boolean) => { const P = (x: number, y: number): [number, number] => (v ? [y, x] : [x, y]); return { vai: (x: number, y: number) => cx.moveTo(...P(x, y)), reta: (x: number, y: number) => cx.lineTo(...P(x, y)), curva: (a: number, b: number, c: number, d: number, e: number, f: number) => cx.bezierCurveTo(...P(a, b), ...P(c, d), ...P(e, f)) }; };
  for (const q of colchetes(cs)) { const o = q.v ? { x: q.p.y, y: q.p.x, w: q.p.h } : q.p, t = caneta(q.v), x0 = o.x + (q.s * o.w) / 2 - q.s * 4, k = (q.x - x0) / 2; cx.strokeStyle = q.p.cor; cx.lineWidth = q.p.nivel ? 3.5 : 5; cx.lineJoin = "round";
    cx.beginPath(); t.vai(q.aba, q.y0); t.reta(q.x, q.y0); t.reta(q.x, q.y1); t.reta(q.aba, q.y1); t.vai(x0, o.y); t.curva(x0 + k, o.y, q.x - k, q.y, q.x, q.y); cx.stroke(); }
  for (const c of cs) if (c.pai && !c.pai.no.c) { const v = vert(c.lado), em = (q: Caixa) => (v ? { x: q.y, y: q.x, w: q.h } : q), t = caneta(v), p = em(c.pai), f = em(c), s = f.x >= p.x ? 1 : -1, x0 = p.x + (s * p.w) / 2 - s * 4, x1 = f.x - (s * f.w) / 2, k = Math.max(24, Math.abs(x1 - x0) * 0.5);
    cx.strokeStyle = c.cor; cx.lineWidth = c.nivel === 1 ? 5 : 3; cx.beginPath(); t.vai(x0, p.y); t.curva(x0 + s * k, p.y, x1 - s * k, f.y, x1, f.y); cx.stroke(); }
  for (const c of cs) {
    if (c.no.b === "chave") { const t = tracoDaChave(c); cx.lineJoin = "round"; cx.lineWidth = 5 * (c.no.k ?? 1);
      if (foco?.id === c.no.id) { cx.strokeStyle = "rgba(184,151,94,0.55)"; cx.lineWidth += 8; }
      for (let i = foco?.id === c.no.id ? 0 : 1; i < 2; i++) { if (i) { cx.strokeStyle = c.cor; cx.lineWidth = 5 * (c.no.k ?? 1); } cx.beginPath(); cx.moveTo(...t[0]); cx.quadraticCurveTo(...t[1], ...t[2]); cx.lineTo(...t[3]); cx.quadraticCurveTo(...t[4], ...t[5]); cx.quadraticCurveTo(...t[6], ...t[7]); cx.lineTo(...t[8]); cx.quadraticCurveTo(...t[9], ...t[10]); cx.stroke(); }
      if (foco?.id === c.no.id) for (const a of pontasDaChave(c)) { cx.beginPath(); cx.arc(a.x, a.y, 7, 0, Math.PI * 2); cx.fillStyle = "#fffdf8"; cx.fill(); cx.strokeStyle = "#b8975e"; cx.lineWidth = 3; cx.stroke(); }
      continue; }
    contornoDoBalao(cx, c);
    if (c.no.b === "livre") { /* só o texto */ } else if (soPlaca(c)) placa(cx, c, c.no.p ?? c.cor, larguraDoEntalhe(c), (q, folga) => contornoDoBalao(q, folga && c.no.b === "fala" ? { ...c, no: {} } : c, folga));
    else if (cheio(c)) { cx.fillStyle = c.cor; cx.fill(); } else { cx.fillStyle = "#fffdf8"; cx.fill(); cx.strokeStyle = c.cor; cx.lineWidth = 1.8; cx.stroke(); }
    const g = c.no.s && figuras.get(c.no.s); if (g) { const w = (g as HTMLImageElement).width || 1, h = (g as HTMLImageElement).height || 1, k = c.fig / Math.max(w, h), meio = c.larg ? c.x - c.larg / 2 - 4 : c.x; cx.drawImage(g, meio - (w * k) / 2, c.y - (h * k) / 2, w * k, h * k); }
    const f = foco?.id === c.no.id ? foco : null, cor = corDoTexto(c);
    if (f) { cx.strokeStyle = "#b8975e"; cx.lineWidth = 3; contornoDoBalao(cx, c, 5); cx.stroke();
      if (f.a !== f.b) { cx.fillStyle = cheio(c) && c.no.b !== "livre" ? "rgba(255,255,255,0.35)" : "rgba(31,95,168,0.25)"; for (const q of marcasDoTexto(c, f.a, f.b, medirNaTela)) cx.fillRect(q.x, q.y, q.w, q.h); } }
    cx.font = fonteDe(c.nivel, c.kl ?? c.no.k); cx.fillStyle = cor;
    if (f && !c.linhas.length && !c.no.s) { cx.globalAlpha = 0.45; cx.fillText(c.nivel ? "Ideia" : "Tema", c.x, c.y + 1); cx.globalAlpha = 1; }
    if (f) { const a = alcaDe(c); cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, Math.PI * 2); cx.fillStyle = "#fffdf8"; cx.fill(); cx.strokeStyle = "#b8975e"; cx.lineWidth = 3; cx.stroke(); cx.fillStyle = cor; }
    if (f?.cursor && f.a === f.b) for (const q of marcasDoTexto(c, f.a, f.b, medirNaTela)) cx.fillRect(q.x - 1, q.y + 1, 2, q.h - 2); const a = c.tam * LINHA, texto = () => c.linhas.forEach((l, i) => escrever(cx, l, inicioDaLinha(c, i), c.no.e, c.x + c.tx, c.y + (i - (c.linhas.length - 1) / 2) * a + 1, c.tam));
    if (soPlaca(c) && c.no.b !== "livre") { const d = c.tam * 0.05, luz = METAIS[c.no.p ?? ""]?.luz; cx.save(); cx.translate(0, d); cx.fillStyle = luz || "rgba(0,0,0,0.45)"; texto(); cx.restore(); } // letra gravada na placa
    texto();
    if (c.no.g && c.linhas.length) for (const [de, ate, k] of c.no.g) for (const q of marcasDoTexto(c, de, ate, medirNaTela)) { // grifo: fundo da cor e a letra escura por cima (lê bem até no balão colorido)
      cx.save(); cx.beginPath(); cx.roundRect(q.x - 2, q.y + q.h * 0.06, q.w + 4, q.h * 0.9, 3); cx.fillStyle = CORES_GRIFO[k]?.[1] ?? CORES_GRIFO[0][1]; cx.fill(); cx.clip(); cx.fillStyle = COR_CENTRO; texto(); cx.restore(); }
    if (f && f.a !== f.b && c.no.g) { cx.fillStyle = "rgba(31,95,168,0.3)"; for (const q of marcasDoTexto(c, f.a, f.b, medirNaTela)) cx.fillRect(q.x, q.y, q.w, q.h); } // o trecho escolhido aparece por cima do grifo
  }
  for (const s of setas) { const q = curvaDaSeta(cs, s); if (!q) continue; const ang = q.ang, cor = s.cor ?? COR_CENTRO, P = Math.min(13, tamanhoDoFio(q.pts) * 0.6), fio = aparar(q.pts, P * 0.7);
    const linha = () => { cx.beginPath(); cx.lineJoin = "round"; fio.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.stroke(); };
    if (foco?.seta === s.id) { cx.strokeStyle = "rgba(184,151,94,0.75)"; cx.lineWidth = 11; linha(); }
    cx.strokeStyle = cor; cx.lineWidth = 3; linha(); cx.fillStyle = cor; cx.beginPath(); cx.moveTo(q.x1, q.y1); for (const l of [-0.45, 0.45]) cx.lineTo(q.x1 - Math.cos(ang + l) * P, q.y1 - Math.sin(ang + l) * P); cx.closePath(); cx.fill(); }
}
let regua: CanvasRenderingContext2D | null = null;
export const medirNaTela: Medir = (t, f) => { regua ??= document.createElement("canvas").getContext("2d")!; if (regua.font !== f) regua.font = f; return regua.measureText(t).width; };
export const fontesDoMapa = () => Promise.all([...[0, 1, 2].flatMap((n) => [0, 1, 2].map((s) => document.fonts.load(fonteCom(fonteDe(n), s)))), texturasDasPlacas()]).catch(() => {});
export const adesivosDoMapa = (r: No): string[] => [...new Set([...(r.s ? [r.s] : []), ...r.f.flatMap(adesivosDoMapa)])];
