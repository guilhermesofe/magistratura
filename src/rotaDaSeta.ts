// O caminho da seta do mapa mental: sai reto do meio de um lado do balão, chega reto no outro e contorna o que houver no meio.
export interface Bloco { x: number; y: number; w: number; h: number }
export interface Limite { x0: number; x1: number; y0: number; y1: number }
export type Ponto = [number, number];
type R = Limite;
const LADOS: Ponto[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const ret = (b: Bloco, f: number): R => ({ x0: b.x - b.w / 2 - f, x1: b.x + b.w / 2 + f, y0: b.y - b.h / 2 - f, y1: b.y + b.h / 2 + f });
const dentro = (r: R, [x, y]: Ponto) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;
/** O traço de p a q passa por dentro do retângulo? (encostar na borda não conta) */
export function corta(r: R, p: Ponto, q: Ponto) {
  let a = 0, b = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [d, e0, e1] of [[dx, r.x0 - p[0], r.x1 - p[0]], [dy, r.y0 - p[1], r.y1 - p[1]]]) {
    if (Math.abs(d) < 1e-12) { if (e0 >= 0 || e1 <= 0) return false; continue; }
    const t0 = Math.min(e0 / d, e1 / d), t1 = Math.max(e0 / d, e1 / d); a = Math.max(a, t0); b = Math.min(b, t1); if (a >= b) return false;
  }
  return true;
}
export const tamanhoDoFio = (l: Ponto[]) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
/** Tira o fim do fio (é onde fica a ponta da seta). */
export function aparar(l: Ponto[], corte: number): Ponto[] {
  const r = [...l]; let c = Math.min(corte, tamanhoDoFio(l) * 0.7);
  while (r.length > 1) { const a = r[r.length - 2], b = r[r.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > c) { const k = 1 - c / d; r[r.length - 1] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; break; } c -= d; r.pop(); }
  return r;
}
/** Arredonda as quinas do caminho. */
function redondo(l: Ponto[], raio: number): Ponto[] {
  const s: Ponto[] = [l[0]];
  for (let i = 1; i + 1 < l.length; i++) { const p = l[i], a = l[i - 1], b = l[i + 1], da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, c = Math.min(raio, da / 2, db / 2);
    const e: Ponto = [p[0] + ((a[0] - p[0]) * c) / da, p[1] + ((a[1] - p[1]) * c) / da], f: Ponto = [p[0] + ((b[0] - p[0]) * c) / db, p[1] + ((b[1] - p[1]) * c) / db];
    for (let k = 0; k <= 8; k++) { const t = k / 8, o = 1 - t; s.push([o * o * e[0] + 2 * o * t * p[0] + t * t * f[0], o * o * e[1] + 2 * o * t * p[1] + t * t * f[1]]); } }
  return [...s, l[l.length - 1]];
}
/** u: quanto vale um ponto do desenho nestas medidas. blocos: o que não pode ser cortado (sem as duas pontas). */
export function rotaDaSeta(a: Bloco, b: Bloco, blocos: Bloco[], u = 1, limite?: Limite): Ponto[] {
  // ida e volta entre os mesmos balões não ficam uma em cima da outra: cada uma sai um tico para o seu lado
  const porta = (c: Bloco, [nx, ny]: Ponto, folga: number, s: number) => { const t = Math.min(5 * u, (nx ? c.h : c.w) * 0.15) * s; return { p: [c.x + nx * (c.w / 2 + folga) - ny * t, c.y + ny * (c.h / 2 + folga) + nx * t] as Ponto, n: [nx, ny] as Ponto }; };
  const de = LADOS.map((n) => porta(a, n, 0, 1)), para = LADOS.map((n) => porta(b, n, 4 * u, -1)), reto = Math.hypot(b.x - a.x, b.y - a.y), cabe = (p: Ponto) => !limite || dentro(limite, p);
  // 1) uma curva simples, se houver uma que não corte nada
  const perto = blocos.map((c) => ret(c, 6 * u)), donos = [ret(a, -u), ret(b, -u)]; let melhor: Ponto[] | null = null, custo = Infinity, livre: Ponto[] | null = null, custoLivre = Infinity;
  for (const o of de) for (const f of para) {
    const d = Math.hypot(f.p[0] - o.p[0], f.p[1] - o.p[1]), k = d * 0.42, c0 = [o.p[0] + o.n[0] * k, o.p[1] + o.n[1] * k], c1 = [f.p[0] + f.n[0] * k, f.p[1] + f.n[1] * k], l: Ponto[] = [];
    for (let i = 0; i <= 32; i++) { const t = i / 32, q = 1 - t, w = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t]; l.push([w[0] * o.p[0] + w[1] * c0[0] + w[2] * c1[0] + w[3] * f.p[0], w[0] * o.p[1] + w[1] * c0[1] + w[2] * c1[1] + w[3] * f.p[1]]); }
    let volta = 0; for (let i = 1; i < 32; i++) { const x = Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]), y = Math.atan2(l[i + 1][1] - l[i][1], l[i + 1][0] - l[i][0]); volta += Math.abs(Math.atan2(Math.sin(y - x), Math.cos(y - x))); }
    const g = tamanhoDoFio(l) + volta * 35 * u + (d < 26 * u ? 400 * u : 0), bate = (r: R[]) => r.some((q) => l.some((p, i) => i > 0 && corta(q, l[i - 1], p)));
    if (g >= custoLivre && g >= custo) continue; if (bate(donos)) continue; if (g < custoLivre) { custoLivre = g; livre = l; }
    if (g < custo && volta < 3.6 && l.every(cabe) && !bate(perto)) { custo = g; melhor = l; }
  }
  if (melhor && custo < reto * 1.5 + 160 * u) return melhor;
  // 2) contorna: o caminho mais curto pelas quinas dos balões, com folga
  let volta: Ponto[] | null = null, menor = Infinity; // folga menor (passar apertado) só se encurtar bem
  for (const [f0, chega, peso] of [[14, 34, 1], [14, 15, 1.1], [8, 15, 1.25], [4, 15, 1.4]]) { if (menor < reto * 1.6 + 60 * u) break; const folga = f0 * u;
    const rs = [a, b, ...blocos].map((c) => ret(c, folga)), e = 0.01 * u, sai = folga + 2 * e, nos: Ponto[] = [];
    const de2 = de.map((o) => ({ ...o, q: [o.p[0] + o.n[0] * sai, o.p[1] + o.n[1] * sai] as Ponto })), para2 = para.map((o) => ({ ...o, q: [o.p[0] + o.n[0] * Math.max(sai - 4 * u, chega * u), o.p[1] + o.n[1] * Math.max(sai - 4 * u, chega * u)] as Ponto }));
    const vale = (o: { p: Ponto; q: Ponto }) => cabe(o.q) && !rs.some((r) => dentro(r, o.q)) && !rs.slice(2).some((r) => corta(r, o.p, o.q));
    const I = de2.filter(vale), F = para2.filter(vale); if (!I.length || !F.length) continue;
    for (const o of [...I, ...F]) nos.push(o.q);
    for (const r of rs) for (const x of [r.x0 - e, r.x1 + e]) for (const y of [r.y0 - e, r.y1 + e]) { const p: Ponto = [x, y]; if (cabe(p) && !rs.some((q) => dentro(q, p))) nos.push(p); }
    const N = nos.length, g = new Float64Array(N).fill(Infinity), feito = new Uint8Array(N), pai = new Int32Array(N).fill(-1); I.forEach((_, i) => { g[i] = 0; });
    const h = nos.map((p) => Math.min(...F.map((f) => Math.hypot(f.q[0] - p[0], f.q[1] - p[1])))); let fim = -1;
    for (;;) { let i = -1; for (let j = 0; j < N; j++) if (!feito[j] && g[j] < Infinity && (i < 0 || g[j] + h[j] < g[i] + h[i])) i = j; if (i < 0) break; feito[i] = 1; if (i >= I.length && i < I.length + F.length) { fim = i; break; }
      for (let j = I.length; j < N; j++) { if (feito[j]) continue; const c = g[i] + Math.hypot(nos[j][0] - nos[i][0], nos[j][1] - nos[i][1]) + 25 * u; if (c < g[j] && !rs.some((r) => corta(r, nos[i], nos[j]))) { g[j] = c; pai[j] = i; } } }
    if (fim < 0) continue;
    const l: Ponto[] = []; let i = fim; for (; i >= 0; i = pai[i]) { l.unshift(nos[i]); if (pai[i] < 0) break; }
    if (g[fim] * peso < menor) { menor = g[fim] * peso; volta = redondo([I[i].p, ...l, F[fim - I.length].p], folga * 2); }
  }
  return volta ?? melhor ?? livre ?? [de[0].p, para[1].p]; // sem passagem nenhuma: a curva simples
}
