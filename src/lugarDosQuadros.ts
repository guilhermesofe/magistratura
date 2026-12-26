// Onde fica o quadro de cada número: um para cada lado (os números da esquerda abrem para a esquerda, os da direita para a direita),
// e os do mesmo lado um embaixo do outro. Contas puras, em pixels da tela.
export interface PedidoQuadro { x: number; y: number; larg: number; antes?: "e" | "d"; /** aberto (sendo lido): fica no lado em que está enquanto couber */ preso?: boolean }
export const BARRA = 292, ALT_BARRA = 40; // barra de ferramentas (embaixo do quadro em uso)
const FOLGA = 14, BORDA = 6, MIN = 150; // MIN: largura mínima do quadro quando falta espaço

/** Lado, largura máxima e posição horizontal de cada quadro. `antes`: o lado em que já estava (não fica trocando à toa). */
export function ladosDosQuadros(q: PedidoQuadro[], w: number): { lado: "e" | "d"; esq: number; larg: number }[] {
  const xs = q.map((p) => Math.min(w, Math.max(0, p.x))), sala = (i: number, l: "e" | "d") => (l === "e" ? xs[i] : w - xs[i]) - FOLGA - BORDA;
  const cabe = (i: number, l: "e" | "d") => sala(i, l) >= Math.min(q[i].larg, MIN), peso = (i: number) => xs[i] - (q[i].antes === "e" ? 30 : 0);
  const passouDoMeio = (i: number) => xs[i] + (q[i].antes === "e" ? 30 : 0) > w / 2; // passou do meio → abre para a ESQUERDA; quem já está nela só sai se voltar bem (o sinal trocado fazia o quadro piscar de lado)
  const lado: ("e" | "d")[] = q.map(() => "d");
  if (q.length === 1) lado[0] = sala(0, "d") >= q[0].larg ? "d" : sala(0, "e") >= q[0].larg || passouDoMeio(0) ? "e" : "d";
  else {
    const ordem = q.map((_, i) => i).sort((a, b) => peso(a) - peso(b) || a - b), meio = ordem[Math.floor(q.length / 2)];
    const k = q.length % 2 && q.length && passouDoMeio(meio) ? Math.ceil(q.length / 2) : Math.floor(q.length / 2);
    ordem.forEach((i, o) => { const l = o < k ? "e" : "d", outro = l === "e" ? "d" : "e"; lado[i] = cabe(i, l) || !cabe(i, outro) ? l : outro; });
  }
  q.forEach((p, i) => { if (p.preso && p.antes && cabe(i, p.antes)) lado[i] = p.antes; });
  // os do mesmo lado alinham pelo número mais de fora (se estiver perto), para um quadro não tapar o número do outro
  const fora = { e: Math.min(...xs.filter((_, i) => lado[i] === "e")), d: Math.max(...xs.filter((_, i) => lado[i] === "d")) };
  return q.map((p, i) => {
    const l = lado[i], f = fora[l], livre = (l === "e" ? f : w - f) - FOLGA - BORDA, x = Math.abs(f - xs[i]) <= 120 && livre >= Math.min(p.larg, 260) ? f : xs[i];
    const larg = Math.min(p.larg, Math.max(Math.min(MIN, w - 2 * BORDA), (l === "e" ? x : w - x) - FOLGA - BORDA));
    return { lado: l, larg, esq: Math.max(BORDA, Math.min(w - BORDA - larg, l === "e" ? x - FOLGA - larg : x + FOLGA)) };
  });
}

/** Altura de cada quadro: perto do seu número, sem encostar nos outros; se passar do fim da tela, os de cima sobem. */
export function empilhar(q: { y: number; esq: number; larg: number; alt: number }[], h: number): number[] {
  const topo: number[] = [], ordem = q.map((_, i) => i).sort((a, b) => q[a].y - q[b].y || a - b), vizinho = (a: number, b: number) => q[a].esq < q[b].esq + q[b].larg + 4 && q[b].esq < q[a].esq + q[a].larg + 4;
  ordem.forEach((i, o) => { let t = Math.max(BORDA, q[i].y - 12); for (const j of ordem.slice(0, o)) if (vizinho(i, j)) t = Math.max(t, topo[j] + q[j].alt + 8); topo[i] = t; });
  for (let o = ordem.length - 1; o >= 0; o--) { const i = ordem[o]; let t = Math.min(topo[i], h - ALT_BARRA - q[i].alt); for (const j of ordem.slice(o + 1)) if (vizinho(i, j)) t = Math.min(t, topo[j] - 8 - q[i].alt); topo[i] = Math.max(BORDA, t); }
  return topo;
}

const antes = new WeakMap<HTMLElement, "e" | "d">();
const poe = (e: HTMLElement, k: "left" | "top" | "maxWidth", v: number) => { const s = `${Math.round(v)}px`; if (e.style[k] !== s) e.style[k] = s; }; // só mexe na página quando muda
/** Aplica nos quadros da tela (c: o quadro, dentro da etiqueta do número que está em x, y). */
export function arrumarQuadros(q: { c: HTMLElement; x: number; y: number }[], w: number, h: number) {
  if (!q.length) return;
  const l = ladosDosQuadros(q.map(({ c, x, y }) => ({ x, y, larg: parseFloat(c.style.width) || 340, antes: antes.get(c), preso: !!c.querySelector("[data-barra]") })), w);
  q.forEach(({ c, x }, i) => { antes.set(c, l[i].lado); poe(c, "maxWidth", l[i].larg); poe(c, "left", l[i].esq - x); });
  const t = q.map(({ c, y }, i) => empilhar([{ y, esq: l[i].esq, larg: l[i].larg, alt: c.offsetHeight }], h)[0]); // só um aparece por vez: cada quadro fica na altura do SEU número
  q.forEach(({ c, y }, i) => { poe(c, "top", t[i] - y); const b = c.querySelector<HTMLElement>("[data-barra]"); if (b) poe(b, "left", Math.max(BORDA, Math.min(l[i].esq, w - BARRA - BORDA)) - l[i].esq); });
}
