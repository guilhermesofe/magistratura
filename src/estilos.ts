// Negrito, itálico e sublinhado nos balões e mapas (usuário, 31/12). Como o marca-texto: trechos [de, até, estilo] do texto, que continua puro.
export type Estilo = [a: number, b: number, s: number];
export const NEGRITO = 1, ITALICO = 2, SUBLINHADO = 4;
/** Os botões, na ordem, e a tecla de cada um (com Ctrl). */
export const BOTOES_DE_ESTILO = [[NEGRITO, "N", "Negrito", "b"], [ITALICO, "I", "Itálico", "i"], [SUBLINHADO, "S", "Sublinhado", "u"]] as const;
export const estiloDaTecla = (k: string) => BOTOES_DE_ESTILO.find((q) => q[3] === k.toLowerCase())?.[0];

/** O estilo de cada letra (soma de NEGRITO, ITALICO e SUBLINHADO). */
function porLetra(n: number, e: Estilo[] = []) { const m = new Array<number>(n).fill(0); for (const [a, b, s] of e) for (let i = Math.max(0, a); i < Math.min(n, b); i++) m[i] |= s; return m; }
function emTrechos(m: number[]) { const r: Estilo[] = []; m.forEach((s, i) => { if (!s) return; const u = r[r.length - 1]; if (u && u[1] === i && u[2] === s) u[1] = i + 1; else r.push([i, i + 1, s]); }); return r; }
/** Sem trecho escolhido (a = b), vale o texto inteiro. */
const alvo = (t: string, a: number, b: number): [number, number] => (a < b ? [a, Math.min(b, t.length)] : [0, t.length]);
export function temEstilo(t: string, e: Estilo[] | undefined, a: number, b: number, s: number) {
  const [x, y] = alvo(t, a, b), m = porLetra(t.length, e); return y > x && m.slice(x, y).every((q, i) => q & s || /\s/.test(t[x + i]));
}
/** Liga o estilo no trecho; se o trecho inteiro já o tem, desliga. */
export function estilizar(t: string, e: Estilo[] | undefined, a: number, b: number, s: number): Estilo[] {
  const [x, y] = alvo(t, a, b), tira = temEstilo(t, e, a, b, s), m = porLetra(t.length, e); for (let i = x; i < y; i++) m[i] = tira ? m[i] & ~s : m[i] | s; return emTrechos(m);
}
/** O texto mudou de v para t: cada trecho acompanha as suas letras. */
export function acompanhar<T extends [number, number, number]>(v: string, t: string, l: T[]): T[] {
  let i = 0; while (i < v.length && i < t.length && v[i] === t[i]) i++; let f = 0; while (f < v.length - i && f < t.length - i && v[v.length - 1 - f] === t[t.length - 1 - f]) f++;
  const fim = v.length - f, d = t.length - v.length; // mudou de i até fim
  return l.map(([a, b, c]) => [a < i ? a : a >= fim ? a + d : fim + d, b <= i ? b : b >= fim ? b + d : i, c] as T).filter(([a, b]) => b > a);
}

/** Os pedaços de s (que começa na letra o do texto), cada um de um estilo só. */
export function pedacos(s: string, o: number, e: Estilo[] | undefined): [string, number][] {
  const r: [string, number][] = [];
  for (let i = 0; i < s.length; i++) { const q = e?.reduce((m, [a, b, v]) => (o + i >= a && o + i < b ? m | v : m), 0) ?? 0, u = r[r.length - 1]; if (u && u[1] === q) u[0] += s[i]; else r.push([s[i], q]); }
  return r;
}
/** A fonte ("600 19px …") com o negrito e o itálico do pedaço. */
export const fonteCom = (fonte: string, s: number) => `${s & ITALICO ? "italic " : ""}${s & NEGRITO ? fonte.replace(/\b\d00\b/, "800") : fonte}`;
export type MedirTexto = (texto: string, fonte: string) => number;
export const larguraCom = (s: string, o: number, e: Estilo[] | undefined, fonte: string, medir: MedirTexto) =>
  (e?.length ? pedacos(s, o, e).reduce((soma, [p, q]) => soma + medir(p, fonteCom(fonte, q)), 0) : medir(s, fonte));
/** Escreve a linha com o meio em x, pedaço por pedaço. cx já vem com a fonte, a cor e textAlign "center". tam: tamanho da letra. */
export function escrever(cx: CanvasRenderingContext2D, s: string, o: number, e: Estilo[] | undefined, x: number, y: number, tam: number) {
  const l = e?.length ? pedacos(s, o, e) : [];
  if (!l.some((q) => q[1])) { cx.fillText(s, x, y); return; }
  const fonte = cx.font, larguras = l.map(([p, q]) => { cx.font = fonteCom(fonte, q); return cx.measureText(p).width; });
  let ate = x - larguras.reduce((a, b) => a + b, 0) / 2; cx.textAlign = "left";
  l.forEach(([p, q], i) => { cx.font = fonteCom(fonte, q); cx.fillText(p, ate, y); if (q & SUBLINHADO) cx.fillRect(ate, y + tam * 0.4, larguras[i], Math.max(1, tam * 0.07)); ate += larguras[i]; });
  cx.font = fonte; cx.textAlign = "center";
}
