// PLACA: o balão individual, solto na parede (não é mapa). Cor sempre com textura, relevo, brilho e um ENTALHE bem fino na borda, na cor do próprio balão (pedido em 23/12).
// Tudo desenhado no papel do mapa, sem 3D: a textura é um quadrado cinza que clareia e escurece a cor de baixo. Leve.
// O entalhe é a faixa da tigela de prata enviada pelo usuário, desenrolada; ouro e prata usam a textura das barras enviadas.
export interface Metal { nome: string; /** do canto de cima ao de baixo */ tons: string[]; letra: string; luz: string; /** a letra solta (balão "só o texto") */ solta: string; /** a imagem já traz a cor (bronze com pátina, madeira) */ foto?: true; /** cor lisa e vidrada, como as canecas esmaltadas */ esmalte?: true }
/** O ouro segue a cor da barra de ouro das galerias (src/ouro.ts); a prata, a cor do anel polido e os risquinhos da barra de prata, enviados pelo usuário. */
export const METAIS: Record<string, Metal> = {
  ouro: { nome: "Ouro", tons: ["#f6d98c", "#dcae4c", "#fff0bd", "#e8c062", "#b98a34", "#f3d488"], letra: "#33200a", luz: "rgba(255,246,206,0.8)", solta: "#94660f" },
  prata: { nome: "Prata", tons: ["#f3f2ed", "#bab8b0", "#ffffff", "#d3d2ca", "#96948b", "#ecebe4"], letra: "#1f242a", luz: "rgba(255,255,255,0.8)", solta: "#666d75" },
  bronze: { nome: "Bronze", tons: ["#8a6a34", "#5d4524", "#6f7a55", "#7d5c2b", "#463320", "#6c7450"], letra: "#fff6e2", luz: "", solta: "#6b4a20", foto: true },
  couro: { nome: "Couro", tons: ["#5f3820", "#4b2a17", "#654026", "#4e2d19", "#361d0f", "#573320"], letra: "#fff1dc", luz: "", solta: "#4b2a17" },
  veludo: { nome: "Veludo", tons: ["#a01226", "#86091a", "#aa1a2e", "#8a0a1c", "#5e0410", "#940e21"], letra: "#fff3e6", luz: "", solta: "#86091a" },
  madeira: { nome: "Madeira", tons: ["#7c5846", "#5a3c2f", "#83604d", "#63443a", "#432b22", "#704e3f"], letra: "#fff3e2", luz: "", solta: "#5a3c2f", foto: true },
  creme: { nome: "Esmalte creme", tons: ["#e0d8b6", "#d3caa3"], letra: "#33291a", luz: "rgba(255,255,255,0.7)", solta: "#8a7d4e", esmalte: true },
  verde: { nome: "Esmalte verde-garrafa", tons: ["#326014", "#264d0b"], letra: "#ffffff", luz: "", solta: "#2c5a10", esmalte: true },
  vinho: { nome: "Esmalte vinho", tons: ["#5e2628", "#481b1d"], letra: "#ffffff", luz: "", solta: "#5a2022", esmalte: true },
};
const LADO = 256;
/** Grão fino de esmalte, que se repete sem emenda. */
function esmalte() {
  let s = 29; const sorte = () => (s = (s * 16807) % 2147483647) / 2147483647, h = new Float32Array(LADO * LADO), volta = (v: number) => ((v % LADO) + LADO) % LADO;
  const bater = (n: number, r0: number, r1: number, f: number) => { for (let k = 0; k < n; k++) { const x = sorte() * LADO, y = sorte() * LADO, r = r0 + sorte() * (r1 - r0), a = f * (0.5 + sorte() * 0.5); for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) { const d = (i * i + j * j) / (r * r); if (d < 1) h[volta(Math.round(y + j)) * LADO + volta(Math.round(x + i))] += a * r * (1 - d) * (1 - d); } } };
  bater(2600, 3, 6, 0.2); bater(5000, 1.2, 2.2, 0.35);
  const c = document.createElement("canvas"); c.width = c.height = LADO; const x = c.getContext("2d")!, im = x.createImageData(LADO, LADO);
  for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) { const p = h[j * LADO + i], luz = h[j * LADO + volta(i + 1)] - p + (h[volta(j + 1) * LADO + i] - p), v = Math.max(0, Math.min(255, 128 + luz * 85)), o = (j * LADO + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
let grao: HTMLCanvasElement | null = null;
const fotos: Record<string, HTMLImageElement> = {}; let chegando: Promise<unknown> | null = null;
/** Traz o entalhe e as texturas dos metais (uma vez só). Sem elas o balão aparece liso, e não some. */
export const texturasDasPlacas = () => (chegando ??= Promise.all(["entalhe", "ouro", "prata", "couro", "veludo", "bronze", "madeira", "esmalte"].map(async (n) => { const i = new Image(); i.src = `/galerias/placas/${n}.webp`; await i.decode(); fotos[n] = i; })).catch((e) => { chegando = null; console.error("placas", e); }));

/** Os pontos do contorno, de passo em passo: o mesmo desenho do balão, escutado em vez de pintado. */
export function pontosDoContorno(traca: (cx: CanvasRenderingContext2D) => void, passo: number): [number, number][] {
  const l: [number, number][] = [], de = () => l[l.length - 1], vai = (x: number, y: number) => { l.push([x, y]); }, curva = (f: (t: number) => [number, number], n = 14) => { for (let i = 1; i <= n; i++) vai(...f(i / n)); };
  const canto = (x1: number, y1: number, x2: number, y2: number, r: number) => { const [x0, y0] = de(), a = Math.hypot(x0 - x1, y0 - y1) || 1, b = Math.hypot(x2 - x1, y2 - y1) || 1, ax = (x0 - x1) / a, ay = (y0 - y1) / a, bx = (x2 - x1) / b, by = (y2 - y1) / b, cx = x1 + (ax + bx) * r, cy = y1 + (ay + by) * r; vai(x1 + ax * r, y1 + ay * r); curva((t) => { const g = (t * Math.PI) / 2; return [cx - r * (bx * Math.cos(g) + ax * Math.sin(g)), cy - r * (by * Math.cos(g) + ay * Math.sin(g))]; }); }; // cantos retos
  const c = { beginPath: () => { l.length = 0; }, moveTo: vai, lineTo: vai, closePath: () => { if (l.length) vai(...l[0]); }, arcTo: canto,
    quadraticCurveTo: (x1: number, y1: number, x2: number, y2: number) => { const [x0, y0] = de(); curva((t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2]); },
    roundRect: (x: number, y: number, w: number, h: number, r0: number) => { const r = Math.max(0, Math.min(r0, w / 2, h / 2)); vai(x + r, y); canto(x + w, y, x + w, y + h, r); canto(x + w, y + h, x, y + h, r); canto(x, y + h, x, y, r); canto(x, y, x + w, y, r); vai(x + r, y); } };
  traca(c as unknown as CanvasRenderingContext2D);
  const s: [number, number][] = []; let total = 0; for (let i = 1; i < l.length; i++) total += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
  const n = Math.max(8, Math.round(total / passo)), p = total / n; let falta = 0; // passos iguais
  for (let i = 1; i < l.length; i++) { const [x0, y0] = l[i - 1], [x1, y1] = l[i], d = Math.hypot(x1 - x0, y1 - y0); while (falta < d && s.length < n) { s.push([x0 + ((x1 - x0) * falta) / d, y0 + ((y1 - y0) * falta) / d]); falta += p; } falta -= d; }
  return s;
}
/** O entalhe: a faixa da tigela, em cinza, gravada ao longo da borda. O cinza clareia e escurece o balão: o entalhe sai na cor dele. */
function entalhar(cx: CanvasRenderingContext2D, c: { x: number; y: number; w: number; h: number }, T: number, traca: (cx: CanvasRenderingContext2D) => void) {
  const f = fotos.entalhe; if (!f) return; const k = Math.max(1, cx.getTransform().a), x0 = c.x - c.w / 2, y0 = c.y - c.h / 2, t = document.createElement("canvas"); t.width = Math.ceil(c.w * k); t.height = Math.ceil(c.h * k); const q = t.getContext("2d")!; q.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  const pts = pontosDoContorno(traca, Math.max(0.6, T / 8)), n = pts.length, passo = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), volta = f.width / 2 /* a imagem tem duas voltas de 4 desenhos: a fatia nunca passa do fim */, motivo = (T * volta) / f.height / 4, voltas = Math.max(1, Math.round((n * passo) / motivo)), px = (voltas * volta) / 4 / n; // número inteiro de desenhos: não há emenda
  for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], [x, y] = pts[i]; q.save(); q.translate(x, y); q.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); q.drawImage(f, (i * px) % volta, 0, px * 1.6, f.height, -passo * 0.6, -T / 2, 1.6 * passo, T); q.restore(); }
  cx.save(); cx.globalCompositeOperation = "hard-light"; cx.globalAlpha = 0.7; cx.drawImage(t, x0, y0, t.width / k, t.height / k); cx.restore();
}
/** Pinta a placa. traca: a forma dela, afastada da borda (para dentro: negativo); T: largura do entalhe. */
export function placa(cx: CanvasRenderingContext2D, c: { x: number; y: number; w: number; h: number }, cor: string, T: number, traca: (cx: CanvasRenderingContext2D, folga: number) => void) {
  const contorno = () => traca(cx, 0);
  const metal = METAIS[cor], x0 = c.x - c.w / 2, y0 = c.y - c.h / 2, folga = 14; // a nuvem e a fala passam um pouco da caixa
  const cheio = (estilo: string | CanvasGradient | CanvasPattern, modo: GlobalCompositeOperation = "source-over", a = 1) => { cx.globalCompositeOperation = modo; cx.globalAlpha = a; cx.fillStyle = estilo; cx.fillRect(x0 - folga, y0 - folga, c.w + 2 * folga, c.h + 2 * folga); };
  const faixa = (x1: number, y1: number, x2: number, y2: number, l: [number, string][]) => { const g = cx.createLinearGradient(x1, y1, x2, y2); for (const [p, q] of l) g.addColorStop(p, q); return g; };
  cx.save(); contorno(); cx.clip();
  if (metal) cheio(faixa(x0, y0, x0 + Math.min(c.w, c.h * 5), y0 + c.h * 1.4, metal.tons.map((t, i) => [i / (metal.tons.length - 1), t]))); else cheio(cor);
  const pele = (t: CanvasImageSource | undefined, k: number, modo: GlobalCompositeOperation, a: number) => { const p = t && cx.createPattern(t, "repeat"); if (p) { p.setTransform(new DOMMatrix().translate(x0, y0).scale(k)); cheio(p, modo, a); } }, vidrado = !metal || !!metal.esmalte;
  if (vidrado) { pele((grao ??= esmalte()), 0.5, "overlay", 0.16); pele(fotos.esmalte, 0.62, "hard-light", 1); } // ondinhas do vidro e as pintas da caneca
  else pele(fotos[cor], cor === "madeira" ? 0.3 : 0.4, metal.foto ? "source-over" : "overlay", metal.foto || cor === "couro" || cor === "veludo" ? 1 : 0.85);
  cheio(faixa(0, y0, 0, y0 + c.h, [[0, "rgba(255,255,255,0.3)"], [0.42, "rgba(255,255,255,0.03)"], [0.6, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.24)"]])); // luz de cima
  if (vidrado) { // o brilho do vidro: um reflexo nítido em cima e um clarão embaixo
    cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; const h = c.h * 0.4; cx.fillStyle = faixa(0, y0, 0, y0 + h, [[0, "rgba(255,255,255,0.42)"], [1, "rgba(255,255,255,0.1)"]]);
    cx.beginPath(); cx.moveTo(x0 - folga, y0 - folga); cx.lineTo(x0 + c.w + folga, y0 - folga); cx.lineTo(x0 + c.w + folga, y0 + h * 0.75); cx.quadraticCurveTo(c.x, y0 + h * 1.25, x0 - folga, y0 + h * 0.75); cx.fill();
    cheio(faixa(0, y0 + c.h * 0.7, 0, y0 + c.h, [[0, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0.2)"]]));
  }
  cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; contorno(); cx.lineWidth = Math.min(5, c.h * 0.13); // borda da chapa
  cx.strokeStyle = faixa(x0, y0, x0 + Math.min(c.w, c.h), y0 + c.h, [[0, "rgba(255,255,255,0.6)"], [0.5, "rgba(255,255,255,0.12)"], [0.62, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0.42)"]]); cx.stroke();
  cx.restore(); entalhar(cx, c, T, (q) => traca(q, -T * 0.95));
}
