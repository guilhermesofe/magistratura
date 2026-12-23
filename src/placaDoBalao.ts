// O balão como PLACA: cor sempre com textura, relevo na borda e brilho (pedido em 23/12). Tudo desenhado no papel do mapa, sem 3D nem arquivo:
// a textura é um quadradinho cinza feito uma vez só, que clareia e escurece a cor de baixo. Leve: não pesa ao escrever nem ao andar.
export interface Metal { nome: string; /** do canto de cima ao de baixo */ tons: string[]; letra: string; luz: string; /** a letra solta (balão "só o texto") */ solta: string }
/** O ouro segue a cor da barra de ouro das galerias (src/ouro.ts). */
export const METAIS: Record<string, Metal> = {
  ouro: { nome: "Ouro", tons: ["#f3d27c", "#e2b550", "#f8e09a", "#e6bb58", "#cf9a34", "#eac566"], letra: "#33200a", luz: "rgba(255,246,206,0.8)", solta: "#94660f" },
  prata: { nome: "Prata", tons: ["#e6e9ec", "#c6cbd0", "#f1f3f4", "#c9ced3", "#aab0b7", "#d6dade"], letra: "#1f242a", luz: "rgba(255,255,255,0.8)", solta: "#666d75" },
  bronze: { nome: "Bronze", tons: ["#b9794a", "#9c6036", "#c08152", "#94582f", "#7a4522", "#a56b40"], letra: "#ffffff", luz: "", solta: "#8a4f27" },
};
const LADO = 256;
/** Quadradinho que se repete sem emenda. martelado: placa de metal batida; senão, grão fino (esmalte). */
function relevo(martelado: boolean) {
  let s = martelado ? 11 : 29; const sorte = () => (s = (s * 16807) % 2147483647) / 2147483647, h = new Float32Array(LADO * LADO), volta = (v: number) => ((v % LADO) + LADO) % LADO;
  const bater = (n: number, r0: number, r1: number, f: number) => { for (let k = 0; k < n; k++) { const x = sorte() * LADO, y = sorte() * LADO, r = r0 + sorte() * (r1 - r0), a = f * (0.5 + sorte() * 0.5); for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) { const d = (i * i + j * j) / (r * r); if (d < 1) h[volta(Math.round(y + j)) * LADO + volta(Math.round(x + i))] += a * r * (1 - d) * (1 - d); } } };
  if (martelado) { bater(420, 9, 15, -0.13); bater(4200, 1, 1.8, 0.1); } else { bater(2600, 3, 6, 0.2); bater(5000, 1.2, 2.2, 0.35); }
  const c = document.createElement("canvas"); c.width = c.height = LADO; const x = c.getContext("2d")!, im = x.createImageData(LADO, LADO);
  for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) { const p = h[j * LADO + i], luz = h[j * LADO + volta(i + 1)] - p + (h[volta(j + 1) * LADO + i] - p), v = Math.max(0, Math.min(255, 128 + luz * (martelado ? 105 : 85))), o = (j * LADO + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
const feitos: { m?: HTMLCanvasElement; g?: HTMLCanvasElement } = {};
/** Pinta o balão. contorno: traça a forma dele (o caminho fica aberto no pincel). */
export function placa(cx: CanvasRenderingContext2D, c: { x: number; y: number; w: number; h: number }, cor: string, contorno: () => void) {
  const metal = METAIS[cor], k = cx.getTransform().a, x0 = c.x - c.w / 2, y0 = c.y - c.h / 2, folga = 14; // a nuvem e a fala passam um pouco da caixa
  const cheio = (estilo: string | CanvasGradient | CanvasPattern, modo: GlobalCompositeOperation = "source-over", a = 1) => { cx.globalCompositeOperation = modo; cx.globalAlpha = a; cx.fillStyle = estilo; cx.fillRect(x0 - folga, y0 - folga, c.w + 2 * folga, c.h + 2 * folga); };
  const faixa = (x1: number, y1: number, x2: number, y2: number, l: [number, string][]) => { const g = cx.createLinearGradient(x1, y1, x2, y2); for (const [p, q] of l) g.addColorStop(p, q); return g; };
  cx.save(); contorno(); cx.shadowColor = "rgba(20,14,6,0.4)"; cx.shadowBlur = 4 * k; cx.shadowOffsetY = 1.8 * k; cx.fillStyle = metal?.tons[1] ?? cor; cx.fill(); cx.restore(); // sombra: a placa sai da parede
  cx.save(); contorno(); cx.clip();
  if (metal) cheio(faixa(x0, y0, x0 + Math.min(c.w, c.h * 5), y0 + c.h * 1.4, metal.tons.map((t, i) => [i / (metal.tons.length - 1), t]))); else cheio(cor);
  const t = metal ? (feitos.m ??= relevo(true)) : (feitos.g ??= relevo(false)), p = cx.createPattern(t, "repeat"); if (p) { p.setTransform(new DOMMatrix().translate(x0, y0).scale(metal ? 0.42 : 0.5)); cheio(p, "overlay", metal ? 0.7 : 0.5); }
  cheio(faixa(0, y0, 0, y0 + c.h, [[0, "rgba(255,255,255,0.3)"], [0.42, "rgba(255,255,255,0.03)"], [0.6, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.24)"]])); // luz de cima
  cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; contorno(); cx.lineWidth = Math.min(5, c.h * 0.13); // borda chanfrada
  cx.strokeStyle = faixa(x0, y0, x0 + Math.min(c.w, c.h), y0 + c.h, [[0, "rgba(255,255,255,0.6)"], [0.5, "rgba(255,255,255,0.12)"], [0.62, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0.42)"]]); cx.stroke();
  cx.restore();
}
