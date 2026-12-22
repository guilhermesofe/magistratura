// Mapa mental: a árvore de ideias, o arranjo automático e o desenho (o mesmo desenho serve ao editor e à parede). Sem 3D aqui.
export interface No { id: string; t: string; f: No[]; /** cor do ramo */ cor?: string; /** adesivo */ s?: string; /** empurrão dado pelo usuário (o ramo inteiro vai junto) */ dx?: number; dy?: number; /** lado (só nos ramos do centro) */ l?: "e" | "d" }
/** p: ponto na parede e n: para onde ela olha (medidas da sala); m: metros por ponto do desenho. */
export interface MapaMental { id: string; p: [number, number, number]; n: [number, number, number]; m: number; raiz: No }
export type MapasPorSala = Record<string, MapaMental[]>;
export const ESCALA_INICIAL = 0.0055;
export const CORES_RAMO = ["#c0392b", "#1f5fa8", "#1f7a4d", "#d35400", "#7d3c98", "#a67c00", "#c2185b", "#37474f"];
const COR_CENTRO = "#2b2520", FONTE = '"Newsreader Variable", Georgia, serif', LINHA = 1.25;
export const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const novoNo = (t = ""): No => ({ id: novoId(), t, f: [] });

// ——— mudanças na árvore (sempre devolvem uma árvore nova) ———
export const acharNo = (r: No, id: string): No | null => { if (r.id === id) return r; for (const f of r.f) { const a = acharNo(f, id); if (a) return a; } return null; };
export const paiDe = (r: No, id: string): No | null => { for (const f of r.f) { if (f.id === id) return r; const a = paiDe(f, id); if (a) return a; } return null; };
export const mudarNo = (r: No, id: string, m: (n: No) => No): No => (r.id === id ? m(r) : { ...r, f: r.f.map((f) => mudarNo(f, id, m)) });
/** Ramo novo dentro de um nó. No centro: vai para o lado com menos ramos e ganha uma cor ainda não usada. */
export function comFilho(r: No, pai: string, novo: No, depoisDe?: string): No {
  return mudarNo(r, pai, (n) => {
    let x = novo;
    if (n.id === r.id) { const irmao = n.f.find((f) => f.id === depoisDe), d = n.f.filter((f) => f.l !== "e").length;
      x = { ...novo, l: irmao ? irmao.l ?? "d" : d <= n.f.length - d ? "d" : "e", cor: novo.cor ?? CORES_RAMO.find((c) => !n.f.some((f) => f.cor === c)) ?? CORES_RAMO[n.f.length % CORES_RAMO.length] }; }
    const i = depoisDe ? n.f.findIndex((f) => f.id === depoisDe) + 1 : n.f.length; return { ...n, f: [...n.f.slice(0, i), x, ...n.f.slice(i)] };
  });
}
export const semNo = (r: No, id: string): No => ({ ...r, f: r.f.filter((f) => f.id !== id).map((f) => semNo(f, id)) });
export const arrumado = (r: No): No => { const { dx: _x, dy: _y, ...n } = r; return { ...n, f: r.f.map(arrumado) }; };
export const vazio = (r: No) => !r.t.trim() && !r.s && !r.f.length;

// ——— arranjo ———
export type Medir = (texto: string, fonte: string) => number;
export interface Caixa { no: No; pai: Caixa | null; nivel: number; cor: string; lado: "e" | "d"; x: number; y: number; w: number; h: number; linhas: string[]; tam: number; larg: number; /** centro do texto, a partir do centro da caixa */ tx: number; fig: number }
export const fonteDe = (nivel: number) => `${nivel === 0 ? 600 : nivel === 1 ? 600 : 550} ${nivel === 0 ? 26 : nivel === 1 ? 19 : 16}px ${FONTE}`;
const quebrar = (t: string, max: number, mede: (s: string) => number) => t.split("\n").flatMap((p) => { const l: string[] = []; let a = "";
  for (const w of p.split(" ")) { const b = a ? `${a} ${w}` : w; if (a && mede(b) > max) { l.push(a); a = w; } else a = b; } return [...l, a]; });
/** Posição de cada ideia: centro no meio, ramos dos dois lados, cada ramo com o seu espaço (nada se encosta). */
export function arranjar(raiz: No, medir: Medir): Caixa[] {
  const todas: Caixa[] = [], alt = new Map<Caixa, number>(), filhos = new Map<Caixa, Caixa[]>();
  const fazer = (no: No, pai: Caixa | null, nivel: number, cor: string, lado: "e" | "d"): Caixa => {
    const tam = nivel === 0 ? 26 : nivel === 1 ? 19 : 16, [px, py] = nivel === 0 ? [22, 14] : nivel === 1 ? [14, 8] : [11, 6], mede = (s: string) => medir(s, fonteDe(nivel));
    const linhas = no.t ? quebrar(no.t, nivel === 0 ? 300 : 230, mede) : [], larg = linhas.length ? Math.max(...linhas.map(mede)) : no.s ? 0 : tam * 3;
    const fig = no.s ? (linhas.length ? tam * 2 : tam * 3) : 0, vao = fig && larg ? 8 : 0;
    const c: Caixa = { no, pai, nivel, cor, lado, x: 0, y: 0, w: larg + fig + vao + 2 * px, h: Math.max(fig, Math.max(1, linhas.length) * tam * LINHA) + 2 * py, linhas, tam, larg, tx: (fig + vao) / 2, fig };
    todas.push(c); const fs = no.f.map((f, i) => fazer(f, c, nivel + 1, f.cor ?? (nivel ? cor : CORES_RAMO[i % CORES_RAMO.length]), nivel ? lado : f.l ?? "d"));
    filhos.set(c, fs); alt.set(c, Math.max(c.h, soma(fs, nivel))); return c;
  };
  const vaoDe = (nivel: number) => (nivel === 0 ? 26 : 12), soma = (fs: Caixa[], nivel: number) => fs.reduce((s, f) => s + alt.get(f)!, 0) + Math.max(0, fs.length - 1) * vaoDe(nivel);
  const por = (c: Caixa, ox: number, oy: number) => { // ox, oy: empurrões somados até aqui
    for (const l of ["d", "e"] as const) { const fs = filhos.get(c)!.filter((f) => f.lado === l); let y = c.y - oy - soma(fs, c.nivel) / 2;
      for (const f of fs) { const a = alt.get(f)!, fx = ox + (f.no.dx ?? 0), fy = oy + (f.no.dy ?? 0), base = c.x - ox;
        f.x = base + (l === "d" ? 1 : -1) * (c.w / 2 + (c.nivel ? 44 : 70) + f.w / 2) + fx; f.y = y + a / 2 + fy; y += a + vaoDe(c.nivel); por(f, fx, fy); } } };
  por(fazer(raiz, null, 0, COR_CENTRO, "d"), 0, 0); return todas;
}
export function limites(cs: Caixa[], folga = 14) {
  const x0 = Math.min(...cs.map((c) => c.x - c.w / 2)) - folga, y0 = Math.min(...cs.map((c) => c.y - c.h / 2)) - folga;
  return { x0, y0, w: Math.max(...cs.map((c) => c.x + c.w / 2)) + folga - x0, h: Math.max(...cs.map((c) => c.y + c.h / 2)) + folga - y0 };
}

/** A folha do mapa na parede: cresce em degraus de 64 pontos, para não refazer o papel a cada letra. */
export function folha(cs: Caixa[]) { const l = limites(cs), g = 64, x0 = Math.floor(l.x0 / g) * g, y0 = Math.floor(l.y0 / g) * g; return { x0, y0, w: Math.ceil((l.x0 + l.w) / g) * g - x0, h: Math.ceil((l.y0 + l.h) / g) * g - y0 }; }
/** A ideia sob o ponto (x, y) do desenho. */
export const ideiaEm = (cs: Caixa[], x: number, y: number, folga = 5) => [...cs].reverse().find((q) => Math.abs(x - q.x) < q.w / 2 + folga && Math.abs(y - q.y) < q.h / 2 + folga) ?? null;
// cursor: cada quebra de linha (espaço ou Enter) gasta uma letra do texto
const inicioDaLinha = (c: Caixa, i: number) => c.linhas.slice(0, i).reduce((s, l) => s + l.length + 1, 0);
const topoDaLinha = (c: Caixa, i: number) => c.y + (i - Math.max(1, c.linhas.length) / 2) * c.tam * LINHA;
/** Letra do texto mais perto do ponto clicado. */
export function letraEm(c: Caixa, x: number, y: number, medir: Medir) {
  if (!c.linhas.length) return 0; const f = fonteDe(c.nivel), i = Math.min(c.linhas.length - 1, Math.max(0, Math.floor((y - topoDaLinha(c, 0)) / (c.tam * LINHA)))), l = c.linhas[i], e = c.x + c.tx - medir(l, f) / 2;
  let melhor = 0; for (let k = 1; k <= l.length; k++) if (Math.abs(e + medir(l.slice(0, k), f) - x) < Math.abs(e + medir(l.slice(0, melhor), f) - x)) melhor = k; return inicioDaLinha(c, i) + melhor;
}
/** Traços do cursor (a = b) ou do trecho selecionado, por linha. */
export function marcasDoTexto(c: Caixa, a: number, b: number, medir: Medir) {
  const f = fonteDe(c.nivel), h = c.tam * LINHA; if (!c.linhas.length) return [{ x: c.x + c.tx, y: topoDaLinha(c, 0), w: 0, h }];
  const r: { x: number; y: number; w: number; h: number }[] = [];
  c.linhas.forEach((l, i) => { const o = inicioDaLinha(c, i), e = c.x + c.tx - medir(l, f) / 2, p = Math.max(a, o), q = Math.min(b, o + l.length); if (p > q || (a !== b && p === q) || (a === b && r.length)) return; const x = e + medir(l.slice(0, p - o), f); r.push({ x, y: topoDaLinha(c, i), w: e + medir(l.slice(0, q - o), f) - x, h }); }); return r;
}

// ——— desenho ———
/** A ideia em que se escreve: contorno, cursor e trecho selecionado, desenhados na própria parede. */
export interface Foco { id: string; a: number; b: number; cursor: boolean }
export const corDoTexto = (c: Caixa) => (c.nivel < 2 ? "#ffffff" : "#2b2520");
export function desenhar(cx: CanvasRenderingContext2D, cs: Caixa[], figuras: Map<string, CanvasImageSource>, foco?: Foco | null) {
  cx.lineCap = "round"; cx.textBaseline = "middle"; cx.textAlign = "center";
  for (const c of cs) if (c.pai) { const p = c.pai, s = c.x >= p.x ? 1 : -1, x0 = p.x + (s * p.w) / 2 - s * 4, x1 = c.x - (s * c.w) / 2, k = Math.max(24, Math.abs(x1 - x0) * 0.5);
    cx.strokeStyle = c.cor; cx.lineWidth = c.nivel === 1 ? 5 : 3; cx.beginPath(); cx.moveTo(x0, p.y); cx.bezierCurveTo(x0 + s * k, p.y, x1 - s * k, c.y, x1, c.y); cx.stroke(); }
  for (const c of cs) {
    const x = c.x - c.w / 2, y = c.y - c.h / 2; cx.beginPath(); cx.roundRect(x, y, c.w, c.h, c.nivel === 0 ? 20 : c.nivel === 1 ? 12 : 9);
    if (c.nivel < 2) { cx.fillStyle = c.cor; cx.fill(); } else { cx.fillStyle = "#fffdf8"; cx.fill(); cx.strokeStyle = c.cor; cx.lineWidth = 1.8; cx.stroke(); }
    const g = c.no.s && figuras.get(c.no.s); if (g) { const w = (g as HTMLImageElement).width || 1, h = (g as HTMLImageElement).height || 1, k = c.fig / Math.max(w, h), meio = c.larg ? c.x - c.larg / 2 - 4 : c.x; cx.drawImage(g, meio - (w * k) / 2, c.y - (h * k) / 2, w * k, h * k); }
    const f = foco?.id === c.no.id ? foco : null, cor = corDoTexto(c);
    if (f) { cx.strokeStyle = "#b8975e"; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(x - 5, y - 5, c.w + 10, c.h + 10, c.nivel === 0 ? 24 : 15); cx.stroke();
      if (f.a !== f.b) { cx.fillStyle = c.nivel < 2 ? "rgba(255,255,255,0.35)" : "rgba(31,95,168,0.25)"; for (const q of marcasDoTexto(c, f.a, f.b, medirNaTela)) cx.fillRect(q.x, q.y, q.w, q.h); } }
    cx.font = fonteDe(c.nivel); cx.fillStyle = cor;
    if (f && !c.linhas.length && !c.no.s) { cx.globalAlpha = 0.45; cx.fillText(c.nivel ? "Ideia" : "Tema", c.x, c.y + 1); cx.globalAlpha = 1; }
    if (f?.cursor && f.a === f.b) for (const q of marcasDoTexto(c, f.a, f.b, medirNaTela)) cx.fillRect(q.x - 1, q.y + 1, 2, q.h - 2); const a = c.tam * LINHA; c.linhas.forEach((l, i) => cx.fillText(l, c.x + c.tx, c.y + (i - (c.linhas.length - 1) / 2) * a + 1));
  }
}
let regua: CanvasRenderingContext2D | null = null;
export const medirNaTela: Medir = (t, f) => { regua ??= document.createElement("canvas").getContext("2d")!; if (regua.font !== f) regua.font = f; return regua.measureText(t).width; };
export const fontesDoMapa = () => Promise.all([0, 1, 2].map((n) => document.fonts.load(fonteDe(n)))).catch(() => {});
export const adesivosDoMapa = (r: No): string[] => [...new Set([...(r.s ? [r.s] : []), ...r.f.flatMap(adesivosDoMapa)])];
