// Mapa mental: a árvore de ideias, o arranjo automático e o desenho (o mesmo desenho serve ao editor e à parede). Sem 3D aqui.
import { aparar, rotaDaSeta, tamanhoDoFio, type Bloco, type Limite, type Ponto } from "./rotaDaSeta";
export interface No { id: string; t: string; f: No[]; /** cor do ramo */ cor?: string; /** adesivo */ s?: string; /** empurrão dado pelo usuário (o ramo inteiro vai junto) */ dx?: number; dy?: number; /** lado em que fica (sem nada: à direita do centro, ou o mesmo lado da ideia de fora) */ l?: "e" | "d"; /** balão (sem nada: caixa) */ b?: Balao; /** tamanho desta ideia: balão, letra e adesivo juntos (sem nada: 1) */ k?: number; /** as ideias de dentro ficam abraçadas por um colchete (sem nada: linhas curvas) */ c?: 1; /** só na chave solta: para onde ela abre e o comprimento */ v?: Abre; a?: number }
/** d: { · e: } · b: abre para baixo · c: abre para cima */
export type Abre = "d" | "e" | "b" | "c";
export type Balao = "chave" | "redondo" | "nuvem" | "fala" | "losango" | "livre";
/** Seta que o usuário puxa de uma ideia a outra. */
export interface Seta { id: string; de: string; para: string; cor?: string; /** a ideia de chegada fica neste OUTRO mapa da mesma sala */ mapa?: string }
/** p: ponto na parede e n: para onde ela olha (medidas da sala); m: metros por ponto do desenho. */
export interface MapaMental { id: string; p: [number, number, number]; n: [number, number, number]; m: number; raiz: No; setas?: Seta[] }
export type MapasPorSala = Record<string, MapaMental[]>;
export const ESCALA_INICIAL = 0.0055;
export const CORES_RAMO = ["#c0392b", "#1f5fa8", "#1f7a4d", "#d35400", "#7d3c98", "#a67c00", "#c2185b", "#37474f"];
const COR_CENTRO = "#2b2520", FONTE = '"Newsreader Variable", Georgia, serif', LINHA = 1.25;
export const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const novoNo = (t = ""): No => ({ id: novoId(), t, f: [] });
/** Ideia criada pelo usuário: já nasce com colchete para o que vier dentro (padrão pedido em 22/12; linhas curvas são opção). */
export const novaIdeia = (): No => ({ ...novoNo(), c: 1 });
/** Chave solta: um "mapa" que é só uma chave { }, para pôr onde quiser na parede (anda, salva, desvia de obra e apaga como os mapas). */
export const novaChave = (): No => ({ ...novoNo(), b: "chave", v: "d", a: 200 });
const emPe = (n: No) => n.v !== "b" && n.v !== "c";

// ——— mudanças na árvore (sempre devolvem uma árvore nova) ———
export const acharNo = (r: No, id: string): No | null => { if (r.id === id) return r; for (const f of r.f) { const a = acharNo(f, id); if (a) return a; } return null; };
export const paiDe = (r: No, id: string): No | null => { for (const f of r.f) { if (f.id === id) return r; const a = paiDe(f, id); if (a) return a; } return null; };
export const mudarNo = (r: No, id: string, m: (n: No) => No): No => (r.id === id ? m(r) : { ...r, f: r.f.map((f) => mudarNo(f, id, m)) });
/** Ramo novo dentro de um nó. No centro: vai para o lado com menos ramos e ganha uma cor ainda não usada. */
export function comFilho(r: No, pai: string, novo: No, depoisDe?: string, lado?: "e" | "d"): No {
  return mudarNo(r, pai, (n) => {
    let x = novo;
    if (n.id === r.id) { const irmao = n.f.find((f) => f.id === depoisDe), d = n.f.filter((f) => f.l !== "e").length;
      x = { ...novo, l: lado ? lado : irmao ? irmao.l ?? "d" : d <= n.f.length - d ? "d" : "e", cor: novo.cor ?? CORES_RAMO.find((c) => !n.f.some((f) => f.cor === c)) ?? CORES_RAMO[n.f.length % CORES_RAMO.length] }; }
    const i = depoisDe ? n.f.findIndex((f) => f.id === depoisDe) + 1 : n.f.length; return { ...n, f: [...n.f.slice(0, i), x, ...n.f.slice(i)] };
  });
}
export const semNo = (r: No, id: string): No => ({ ...r, f: r.f.filter((f) => f.id !== id).map((f) => semNo(f, id)) });
export const arrumado = (r: No): No => { const { dx: _x, dy: _y, ...n } = r; return { ...n, f: r.f.map((f) => { const semLado = (q: No): No => { const { l: _l, ...z } = q; return { ...z, f: q.f.map(semLado) }; }, a = arrumado(f); return { ...a, f: a.f.map(semLado) }; }) }; };
/** Liga duas ideias; repetir a mesma seta tira. */
export const comSeta = (l: Seta[], de: string, para: string, mapa?: string): Seta[] => (de === para ? l : l.some((s) => s.de === de && s.para === para) ? l.filter((s) => s.de !== de || s.para !== para) : [...l, { id: novoId(), de, para, ...(mapa ? { mapa } : {}) }]);
/** Aumenta (+1) ou diminui (-1) uma ideia, em degraus. */
export const TAMANHOS = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.85, 1, 1.2, 1.45, 1.7, 2];
export const comTamanho = (r: No, id: string, passo: 1 | -1): No => mudarNo(r, id, ({ k = 1, ...n }) => { const i = TAMANHOS.reduce((m, v, j) => (Math.abs(v - k) < Math.abs(TAMANHOS[m] - k) ? j : m), 0), v = TAMANHOS[Math.min(TAMANHOS.length - 1, Math.max(0, i + passo))]; return v === 1 ? n : { ...n, k: v }; });
/** Bolinha no canto de fora do balão escolhido: puxar muda o tamanho dele (balão, letra e adesivo juntos). */
const canto = (c: Caixa) => (c.no.b === "nuvem" ? 0.71 : c.no.b === "losango" ? 0.5 : 1); // na nuvem e no losango, a bolinha fica na borda de verdade
export const alcaDe = (c: Caixa) => ({ x: c.x + ((c.lado === "e" ? -1 : 1) * c.w * canto(c)) / 2, y: c.y + (c.h * canto(c)) / 2, r: Math.min(7, Math.max(3.5, c.h * 0.22)) });
/** A chave tem uma bolinha em cada ponta: puxar estica. */
export const pontasDaChave = (c: Caixa) => [-1, 1].map((s) => (emPe(c.no) ? { x: c.x, y: c.y + (s * c.h) / 2 } : { x: c.x + (s * c.w) / 2, y: c.y }));
export const chaveEsticada = (c: Caixa, x: number, y: number, dx: number, dy: number) => { const d = emPe(c.no) ? dy * Math.sign(y - c.y || 1) : dx * Math.sign(x - c.x || 1); return Math.round(Math.min(1500, Math.max(50, (c.no.a ?? 200) + (2 * d) / (c.no.k ?? 1)))); };
export const naAlca = (c: Caixa, x: number, y: number) => { if (c.no.b === "chave") return pontasDaChave(c).some((p) => Math.abs(p.x - x) < 14 && Math.abs(p.y - y) < 14); const a = alcaDe(c), r = Math.min(14, Math.max(5, Math.min(c.w, c.h) * 0.45)); return Math.abs(x - a.x) < r && Math.abs(y - a.y) < r; };
/** Tamanho da ideia depois de puxar a bolinha (dx, dy): o canto acompanha o mouse. */
export function tamanhoPuxado(c: Caixa, dx: number, dy: number) {
  const gx = (c.lado === "e" ? -dx : dx) * (c.pai ? 1 : 2), f = 1 + (gx * c.w + 2 * dy * c.h) / (c.w * c.w + c.h * c.h) / (c.pai ? (1 + canto(c)) / 2 : canto(c)); // o balão do ramo cresce para fora; o do tema, para os dois lados
  return +Math.min(TAMANHOS[TAMANHOS.length - 1], Math.max(TAMANHOS[0], (c.no.k ?? 1) * f)).toFixed(2);
}
export const vazio = (r: No) => r.b !== "chave" && !r.t.trim() && !r.s && !r.f.length;

// ——— arranjo ———
export type Medir = (texto: string, fonte: string) => number;
export interface Caixa { no: No; pai: Caixa | null; nivel: number; cor: string; lado: "e" | "d"; x: number; y: number; w: number; h: number; linhas: string[]; tam: number; larg: number; /** centro do texto, a partir do centro da caixa */ tx: number; fig: number }
export const fonteDe = (nivel: number, k = 1) => `${nivel === 0 ? 600 : nivel === 1 ? 600 : 550} ${+((nivel === 0 ? 26 : nivel === 1 ? 19 : 16) * k).toFixed(2)}px ${FONTE}`;
const quebrar = (t: string, max: number, mede: (s: string) => number) => t.split("\n").flatMap((p) => { const l: string[] = []; let a = "";
  for (const w of p.split(" ")) { const b = a ? `${a} ${w}` : w; if (a && mede(b) > max) { l.push(a); a = w; } else a = b; } return [...l, a]; });
/** Posição de cada ideia: centro no meio, ramos dos dois lados, cada ramo com o seu espaço (nada se encosta). */
export function arranjar(raiz: No, medir: Medir): Caixa[] {
  const todas: Caixa[] = [], alt = new Map<Caixa, number>(), filhos = new Map<Caixa, Caixa[]>();
  const fazer = (no: No, pai: Caixa | null, nivel: number, cor: string, lado: "e" | "d"): Caixa => {
    const k = no.k ?? 1, tam = (nivel === 0 ? 26 : nivel === 1 ? 19 : 16) * k, [px, py] = (nivel === 0 ? [22, 14] : nivel === 1 ? [14, 8] : [11, 6]).map((v) => v * k), mede = (s: string) => medir(s, fonteDe(nivel, no.k));
    const linhas = no.t ? quebrar(no.t, (nivel === 0 ? 300 : 230) * k, mede) : [], larg = linhas.length ? Math.max(...linhas.map(mede)) : no.s ? 0 : tam * 3;
    const fig = no.s ? (linhas.length ? tam * 2 : tam * 3) : 0, vao = fig && larg ? 8 * k : 0;
    const c: Caixa = { no, pai, nivel, cor, lado, x: 0, y: 0, w: larg + fig + vao + 2 * px, h: Math.max(fig, Math.max(1, linhas.length) * tam * LINHA) + 2 * py, linhas, tam, larg, tx: (fig + vao) / 2, fig };
    if (no.b === "nuvem") { c.w = c.w * 1.22 + 14 * k; c.h = c.h * 1.35 + 14 * k; } else if (no.b === "losango") { c.w *= 1.5; c.h *= 1.9; } else if (no.b === "redondo") c.w += c.h * 0.4;
    if (no.b === "chave") { const l = (no.a ?? 200) * k, g = 30 * k; c.cor = no.cor ?? COR_CENTRO; c.linhas = []; c.w = emPe(no) ? g : l; c.h = emPe(no) ? l : g; }
    todas.push(c); const fs = no.f.map((f, i) => fazer(f, c, nivel + 1, f.cor ?? (nivel ? cor : CORES_RAMO[i % CORES_RAMO.length]), f.l ?? (nivel ? lado : "d")));
    filhos.set(c, fs); alt.set(c, Math.max(c.h, soma(fs, nivel))); return c;
  };
  const vaoDe = (nivel: number) => (nivel === 0 ? 26 : 12), soma = (fs: Caixa[], nivel: number) => fs.reduce((s, f) => s + alt.get(f)!, 0) + Math.max(0, fs.length - 1) * vaoDe(nivel);
  const por = (c: Caixa, ox: number, oy: number) => { // ox, oy: empurrões somados até aqui
    for (const l of ["d", "e"] as const) { const fs = filhos.get(c)!.filter((f) => f.lado === l); let y = c.y - oy - soma(fs, c.nivel) / 2;
      for (const f of fs) { const a = alt.get(f)!, fx = ox + (f.no.dx ?? 0), fy = oy + (f.no.dy ?? 0), base = c.x - ox;
        f.x = base + (l === "d" ? 1 : -1) * (c.w / 2 + (c.nivel ? 44 : 70) + f.w / 2) + fx; f.y = y + a / 2 + fy; y += a + vaoDe(c.nivel); por(f, fx, fy); } } };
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
 *  espelhar: as ideias de dentro dela viram junto; sem isso (mapa já salvo), ninguém se mexe. */
export function ladosCertos(r: No, medir: Medir, espelhar = false): No {
  for (let v = 0; v < 200; v++) {
    const c = arranjar(r, medir).find((q) => q.pai && (q.lado === "d" ? q.pai.x - q.x : q.x - q.pai.x) > (q.w + q.pai.w) / 2); if (!c) return r;
    const dentro = new Set<string>(), vira = (n: No): No => { dentro.add(n.id); return { ...n, ...(espelhar && n.dx ? { dx: -n.dx } : {}), ...(espelhar && n.l ? { l: n.l === "e" ? "d" : "e" } : {}), f: n.f.map(vira) }; };
    r = semMexer(r, mudarNo(r, c.no.id, (n) => ({ ...n, l: c.lado === "d" ? "e" : "d", f: n.f.map(vira) })), medir, espelhar ? dentro : undefined);
  }
  return r;
}
const mexido = (r: No): boolean => !!r.dx || !!r.dy || r.f.some(mexido);
/** Ideia nova: no mapa arrumado sozinho, tudo se ajeita; se já há ideias fora do lugar automático, ninguém sai e a nova vai para o vazio mais perto. */
export function comLugar(antes: No, depois: No, id: string, medir: Medir): No {
  if (!mexido(antes)) return depois; const r = semMexer(antes, depois, medir), cs = arranjar(r, medir), n = cs.find((c) => c.no.id === id); if (!n) return r;
  const livre = (dy: number) => cs.every((c) => c === n || Math.abs(c.x - n.x) >= (c.w + n.w) / 2 + 6 || Math.abs(c.y - n.y - dy) >= (c.h + n.h) / 2 + 10);
  for (let k = 0; k < 400; k++) for (const s of [1, -1]) if (livre(k * 6 * s)) return mudarNo(r, id, (q) => ({ ...q, dy: (q.dy ?? 0) + k * 6 * s }));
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
  if (!c.linhas.length) return 0; const f = fonteDe(c.nivel, c.no.k), i = Math.min(c.linhas.length - 1, Math.max(0, Math.floor((y - topoDaLinha(c, 0)) / (c.tam * LINHA)))), l = c.linhas[i], e = c.x + c.tx - medir(l, f) / 2;
  let melhor = 0; for (let k = 1; k <= l.length; k++) if (Math.abs(e + medir(l.slice(0, k), f) - x) < Math.abs(e + medir(l.slice(0, melhor), f) - x)) melhor = k; return inicioDaLinha(c, i) + melhor;
}
/** Traços do cursor (a = b) ou do trecho selecionado, por linha. */
export function marcasDoTexto(c: Caixa, a: number, b: number, medir: Medir) {
  const f = fonteDe(c.nivel, c.no.k), h = c.tam * LINHA; if (!c.linhas.length) return [{ x: c.x + c.tx, y: topoDaLinha(c, 0), w: 0, h }];
  const r: { x: number; y: number; w: number; h: number }[] = [];
  c.linhas.forEach((l, i) => { const o = inicioDaLinha(c, i), e = c.x + c.tx - medir(l, f) / 2, p = Math.max(a, o), q = Math.min(b, o + l.length); if (p > q || (a !== b && p === q) || (a === b && r.length)) return; const x = e + medir(l.slice(0, p - o), f); r.push({ x, y: topoDaLinha(c, i), w: e + medir(l.slice(0, q - o), f) - x, h }); }); return r;
}

// ——— desenho ———
/** A ideia em que se escreve: contorno, cursor e trecho selecionado, desenhados na própria parede. */
export interface Foco { id: string; a: number; b: number; cursor: boolean; /** seta escolhida */ seta?: string | null }
export const corDoTexto = (c: Caixa) => (c.no.b === "livre" ? (c.nivel ? c.cor : COR_CENTRO) : c.nivel < 2 ? "#ffffff" : "#2b2520");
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
/** Colchetes: um por lado de cada ideia marcada, do alto da primeira ideia de dentro ao pé da última. */
export function colchetes(cs: Caixa[]) {
  return cs.filter((p) => p.no.c).flatMap((p) => (["d", "e"] as const).flatMap((lado) => {
    const f = cs.filter((c) => c.pai === p && c.lado === lado); if (!f.length) return []; const s = lado === "d" ? 1 : -1, perto = Math.min(...f.map((c) => s * c.x - c.w / 2)), sai = s * p.x + p.w / 2;
    const x = s * Math.max(perto - 20, Math.min(sai + 8, perto - 8)), y0 = Math.min(...f.map((c) => c.y - c.h / 2)), y1 = Math.max(...f.map((c) => c.y + c.h / 2)); return [{ p, s, x, y0, y1, aba: x + s * Math.max(5, Math.min(12, perto - s * x - 4)), y: p.y > y0 && p.y < y1 ? p.y : (y0 + y1) / 2 }]; }));
}
export function desenhar(cx: CanvasRenderingContext2D, cs: Caixa[], figuras: Map<string, CanvasImageSource>, foco?: Foco | null, setas: Seta[] = []) {
  cx.lineCap = "round"; cx.textBaseline = "middle"; cx.textAlign = "center";
  for (const q of colchetes(cs)) { const x0 = q.p.x + (q.s * q.p.w) / 2 - q.s * 4, k = (q.x - x0) / 2; cx.strokeStyle = q.p.cor; cx.lineWidth = q.p.nivel ? 3.5 : 5; cx.lineJoin = "round";
    cx.beginPath(); cx.moveTo(q.aba, q.y0); cx.lineTo(q.x, q.y0); cx.lineTo(q.x, q.y1); cx.lineTo(q.aba, q.y1); cx.moveTo(x0, q.p.y); cx.bezierCurveTo(x0 + k, q.p.y, q.x - k, q.y, q.x, q.y); cx.stroke(); }
  for (const c of cs) if (c.pai && !c.pai.no.c) { const p = c.pai, s = c.x >= p.x ? 1 : -1, x0 = p.x + (s * p.w) / 2 - s * 4, x1 = c.x - (s * c.w) / 2, k = Math.max(24, Math.abs(x1 - x0) * 0.5);
    cx.strokeStyle = c.cor; cx.lineWidth = c.nivel === 1 ? 5 : 3; cx.beginPath(); cx.moveTo(x0, p.y); cx.bezierCurveTo(x0 + s * k, p.y, x1 - s * k, c.y, x1, c.y); cx.stroke(); }
  for (const c of cs) {
    if (c.no.b === "chave") { const t = tracoDaChave(c); cx.lineJoin = "round"; cx.lineWidth = 5 * (c.no.k ?? 1);
      if (foco?.id === c.no.id) { cx.strokeStyle = "rgba(184,151,94,0.55)"; cx.lineWidth += 8; }
      for (let i = foco?.id === c.no.id ? 0 : 1; i < 2; i++) { if (i) { cx.strokeStyle = c.cor; cx.lineWidth = 5 * (c.no.k ?? 1); } cx.beginPath(); cx.moveTo(...t[0]); cx.quadraticCurveTo(...t[1], ...t[2]); cx.lineTo(...t[3]); cx.quadraticCurveTo(...t[4], ...t[5]); cx.quadraticCurveTo(...t[6], ...t[7]); cx.lineTo(...t[8]); cx.quadraticCurveTo(...t[9], ...t[10]); cx.stroke(); }
      if (foco?.id === c.no.id) for (const a of pontasDaChave(c)) { cx.beginPath(); cx.arc(a.x, a.y, 7, 0, Math.PI * 2); cx.fillStyle = "#fffdf8"; cx.fill(); cx.strokeStyle = "#b8975e"; cx.lineWidth = 3; cx.stroke(); }
      continue; }
    contornoDoBalao(cx, c);
    if (c.no.b === "livre") { /* só o texto */ } else if (c.nivel < 2) { cx.fillStyle = c.cor; cx.fill(); } else { cx.fillStyle = "#fffdf8"; cx.fill(); cx.strokeStyle = c.cor; cx.lineWidth = 1.8; cx.stroke(); }
    const g = c.no.s && figuras.get(c.no.s); if (g) { const w = (g as HTMLImageElement).width || 1, h = (g as HTMLImageElement).height || 1, k = c.fig / Math.max(w, h), meio = c.larg ? c.x - c.larg / 2 - 4 : c.x; cx.drawImage(g, meio - (w * k) / 2, c.y - (h * k) / 2, w * k, h * k); }
    const f = foco?.id === c.no.id ? foco : null, cor = corDoTexto(c);
    if (f) { cx.strokeStyle = "#b8975e"; cx.lineWidth = 3; contornoDoBalao(cx, c, 5); cx.stroke();
      if (f.a !== f.b) { cx.fillStyle = c.nivel < 2 && c.no.b !== "livre" ? "rgba(255,255,255,0.35)" : "rgba(31,95,168,0.25)"; for (const q of marcasDoTexto(c, f.a, f.b, medirNaTela)) cx.fillRect(q.x, q.y, q.w, q.h); } }
    cx.font = fonteDe(c.nivel, c.no.k); cx.fillStyle = cor;
    if (f && !c.linhas.length && !c.no.s) { cx.globalAlpha = 0.45; cx.fillText(c.nivel ? "Ideia" : "Tema", c.x, c.y + 1); cx.globalAlpha = 1; }
    if (f) { const a = alcaDe(c); cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, Math.PI * 2); cx.fillStyle = "#fffdf8"; cx.fill(); cx.strokeStyle = "#b8975e"; cx.lineWidth = 3; cx.stroke(); cx.fillStyle = cor; }
    if (f?.cursor && f.a === f.b) for (const q of marcasDoTexto(c, f.a, f.b, medirNaTela)) cx.fillRect(q.x - 1, q.y + 1, 2, q.h - 2); const a = c.tam * LINHA; c.linhas.forEach((l, i) => cx.fillText(l, c.x + c.tx, c.y + (i - (c.linhas.length - 1) / 2) * a + 1));
  }
  for (const s of setas) { const q = curvaDaSeta(cs, s); if (!q) continue; const ang = q.ang, cor = s.cor ?? COR_CENTRO, P = Math.min(13, tamanhoDoFio(q.pts) * 0.6), fio = aparar(q.pts, P * 0.7);
    const linha = () => { cx.beginPath(); cx.lineJoin = "round"; fio.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.stroke(); };
    if (foco?.seta === s.id) { cx.strokeStyle = "rgba(184,151,94,0.75)"; cx.lineWidth = 11; linha(); }
    cx.strokeStyle = cor; cx.lineWidth = 3; linha(); cx.fillStyle = cor; cx.beginPath(); cx.moveTo(q.x1, q.y1); for (const l of [-0.45, 0.45]) cx.lineTo(q.x1 - Math.cos(ang + l) * P, q.y1 - Math.sin(ang + l) * P); cx.closePath(); cx.fill(); }
}
let regua: CanvasRenderingContext2D | null = null;
export const medirNaTela: Medir = (t, f) => { regua ??= document.createElement("canvas").getContext("2d")!; if (regua.font !== f) regua.font = f; return regua.measureText(t).width; };
export const fontesDoMapa = () => Promise.all([0, 1, 2].map((n) => document.fonts.load(fonteDe(n)))).catch(() => {});
export const adesivosDoMapa = (r: No): string[] => [...new Set([...(r.s ? [r.s] : []), ...r.f.flatMap(adesivosDoMapa)])];
