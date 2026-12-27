// TETOS DE CAIXAS do Administrativo: cada sala tem o SEU desenho (usuário, 27/12: "eu gosto de caixas, mas tem que ser diferentes, senão confunde as salas").
// Uma casa é um polígono convexo qualquer, com o perfil da moldura entrando por igual; as casas se encostam e a viga é a borda delas.
import { tetoEm, type Mapa, type Marcenaria } from "./malhaDeMadeira";
type Pt = [number, number]; // (x, z) ou, no perfil, (recuo, descida): descida negativa sobe para o fundo da caixa
export type Ret = [number, number, number, number]; // x0, x1, z0, z1
export type Desenho = "octogonos" | "fundas" | "losangos" | "central" | "gavetas" | "sois";
const area = (p: Pt[]) => p.reduce((s, a, k) => { const b = p[(k + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
/** Corta o polígono no retângulo da sala. */
export function cortar(p: Pt[], [x0, x1, z0, z1]: Ret): Pt[] {
  for (const [e, lim, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]] as const) { const r: Pt[] = []; p.forEach((a, k) => { const b = p[(k + 1) % p.length], da = (a[e] - lim) * s, db = (b[e] - lim) * s; if (da >= -1e-9) r.push(a); if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) { const t = da / (da - db); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = r; }
  return p.filter((a, k) => { const b = p[(k + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6; });
}
const recuar = (p: Pt[], d: number): Pt[] => p.map((b, k) => { const n = p.length, a = p[(k + n - 1) % n], c = p[(k + 1) % n], u = (q: Pt, r: Pt): Pt => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[0] - q[0]) / l, (r[1] - q[1]) / l]; }, e = u(a, b), f = u(b, c), q = 1 + e[0] * f[0] + e[1] * f[1]; return [b[0] + (d * (-e[1] - f[1])) / q, b[1] + (d * (e[0] + f[0])) / q]; });
/** O quanto cabe: distância do centro à borda mais próxima. */
const folga = (p: Pt[]) => { const c = p.reduce((s, a) => [s[0] + a[0] / p.length, s[1] + a[1] / p.length] as Pt, [0, 0]); return Math.min(...p.map((a, k) => { const b = p[(k + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l; })); };
const VIGA = 1.05, LADO = 0.55, FUNDO = 1.05;
/** Uma caixa. tampa: "lisa", "raios" (sol) ou nenhuma. */
function casa(m: Marcenaria, y: number, p: Pt[], perfil: Pt[], tampa: "lisa" | "raios" | null = "lisa") {
  if (p.length < 3 || Math.abs(area(p)) < 0.01) return; if (area(p) < 0) p = [...p].reverse(); const M = tetoEm(y), ult = perfil[perfil.length - 1], k0 = Math.min(1, (folga(p) * 0.86) / ult[0]), an = perfil.map(([i, w]) => ({ q: recuar(p, i * k0), w: w * (k0 < 0.5 ? 0.55 : 1) })), n = p.length;
  for (let k = 0; k < n; k++) { const a = p[k], b = p[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.atan2(b[1] - a[1], b[0] - a[0]), lado = 1 + 0.08 * Math.sin(d + 0.7), N = Math.max(1, Math.ceil(l / 1.4));
    for (let s = 0; s < an.length - 1; s++) { const A = an[s], B = an[s + 1], P = (o: typeof A, t: number): [number, number, number] => { const f = o.q[k], g = o.q[(k + 1) % n]; return [f[0] + (g[0] - f[0]) * t, f[1] + (g[1] - f[1]) * t, o.w]; }, di = Math.abs(perfil[s + 1][0] - perfil[s][0]), dw = Math.abs(B.w - A.w), tom = (dw > di ? LADO + 0.25 * (s / an.length) : VIGA) * lado, u0 = (perfil[s][0] - perfil[s][1]) / 3.2, u1 = (perfil[s + 1][0] - perfil[s + 1][1]) / 3.2;
      for (let j = 0; j < N; j++) { const t0 = j / N, t1 = (j + 1) / N, v0 = (t0 * l + k * 0.9) / 2.7, v1 = (t1 * l + k * 0.9) / 2.7; m.q(M, [P(A, t0), P(A, t1), P(B, t1), P(B, t0)], { tom, uv: [[u0, v0], [u0, v1], [u1, v1], [u1, v0]] }); } } }
  if (!tampa) return; const f = an[an.length - 1], c = f.q.reduce((s, a) => [s[0] + a[0] / n, s[1] + a[1] / n] as Pt, [0, 0]);
  for (let k = 0; k < n; k++) { const a = f.q[k], b = f.q[(k + 1) % n], w = f.w; if (tampa === "lisa") m.q(M, [[...a, w], [...b, w], [...c, w], [...c, w]], { tom: FUNDO });
    else { const h: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = (q: Pt, t: number): Pt => [c[0] + (q[0] - c[0]) * t, c[1] + (q[1] - c[1]) * t];; const pico: [number, number, number] = [...h, w + 0.045]; m.q(M, [[...a, w], [...b, w], pico, pico], { tom: 0.6 }); m.q(M, [[...b, w], [...a, w], pico, pico], { tom: 0.6 }); /* cada raio é uma nervura: sobe no meio e desce nas beiras */ for (const [q, o, t] of [[a, h, 0.72], [h, b, 1.25]] as const) { const cr = [r(q, 0.02), r(q, 1), r(o, 1), r(o, 0.02)], alto = (z: Pt) => (z === cr[0] || z === cr[1] ? (q === h ? 0.045 : 0) : o === h ? 0.045 : 0); m.q(M, cr.map((z) => [...z, w + alto(z)]) as [number, number, number][], { tom: t }); } } }
}
/** Dentículos em volta da casa, por dentro da moldura. */
function dentes(m: Marcenaria, y: number, p: Pt[], recuo: number, fundo: number, passo: number, h0: number, h1: number, tom = 1.3) {
  if (area(p) < 0) p = [...p].reverse(); const q = recuar(p, recuo); q.forEach((a, k) => { const b = q[(k + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], M: Mapa = (u, v, w) => [a[0] + d[0] * u - d[1] * v, y - w, a[1] + d[1] * u + d[0] * v], N = Math.floor((l - 0.1) / passo); for (let i = 0; i < N; i++) { const u = l / 2 + (i - (N - 1) / 2) * passo; m.bloco(M, u - passo * 0.26, u + passo * 0.26, 0, fundo, h0, h1, { tom }); } });
}
const ret = (x0: number, x1: number, z0: number, z1: number): Pt[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const redondo = (x: number, z: number, a: number, b: number, n: number): Pt[] => Array.from({ length: n }, (_, k) => [x + a * Math.cos((k / n) * 6.28319), z + b * Math.sin((k / n) * 6.28319)]);
const RICO: Pt[] = [[0, 0], [0.1, 0], [0.11, -0.03], [0.14, -0.05], [0.14, -0.15], [0.18, -0.17], [0.18, -0.27], [0.22, -0.29], [0.29, -0.3], [0.32, -0.34], [0.36, -0.34], [0.39, -0.37]];
const MIUDO: Pt[] = [[0, 0], [0.07, 0], [0.08, -0.03], [0.12, -0.05], [0.12, -0.12], [0.16, -0.14]];
/** Flor entalhada (o miolo de cada caixa). */
type Flor = (x: number, y: number, z: number, r?: number) => void;
export function tetoDeCaixas(m: Marcenaria, y: number, d: Desenho, R: Ret, flor: Flor) {
  const [x0, x1, z0, z1] = R, L = x1 - x0, C = z1 - z0, grade = (t: number, u = t): [number, number, number, number] => { const nx = Math.max(1, Math.round(L / t)), nz = Math.max(1, Math.round(C / u)); return [nx, nz, L / nx, C / nz]; };
  if (d === "octogonos") { const [nx, nz, a, b] = grade(2.1), k = 0.293; // octógonos grandes; no encontro deles, um quadradinho virado
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) m.fila.push(() => { const x = x0 + i * a, z = z0 + j * b, p: Pt[] = [[x + a * k, z], [x + a - a * k, z], [x + a, z + b * k], [x + a, z + b - b * k], [x + a - a * k, z + b], [x + a * k, z + b], [x, z + b - b * k], [x, z + b * k]]; casa(m, y, p, RICO); dentes(m, y, p, 0.14, 0.05, 0.12, -0.13, -0.07); flor(x + a / 2, y + 0.37, z + b / 2, 2.1); });
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) m.fila.push(() => { const x = x0 + i * a, z = z0 + j * b, p = cortar([[x - a * k, z], [x, z - b * k], [x + a * k, z], [x, z + b * k]], R); casa(m, y, p, MIUDO); if (p.length === 4 && i && j && i < nx && j < nz) flor(x, y + 0.14, z, 1.1); }); }
  else if (d === "fundas") { const [nx, nz, a, b] = grade(1.4); // caixas miúdas, lisas e fundas, em três degraus
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) m.fila.push(() => casa(m, y, ret(x0 + i * a, x0 + (i + 1) * a, z0 + j * b, z0 + (j + 1) * b), [[0, 0], [0.09, 0], [0.1, -0.2], [0.21, -0.2], [0.22, -0.4], [0.33, -0.4], [0.34, -0.6]])); }
  else if (d === "losangos") { const [nx, nz, a, b] = grade(1.05, 1.4); // treliça de jardim
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if ((i + j) % 2 === 0) m.fila.push(() => { const x = x0 + i * a, z = z0 + j * b, p = cortar([[x - a, z], [x, z - b], [x + a, z], [x, z + b]], R); casa(m, y, p, RICO.map(([r, w]) => [r * 0.95, w * 0.8])); if (p.length === 4) flor(x, y + 0.296, z, 1.7); }); }
  else if (d === "central") { const [nx, nz, a, b] = grade(1.4), q = (i: number, j: number) => ret(x0 + i * a, x0 + (i + 1) * a, z0 + j * b, z0 + (j + 1) * b); // uma caixa enorme no meio, com oval e sol; em volta, um colar de caixinhas
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (!i || !j || i === nx - 1 || j === nz - 1) m.fila.push(() => { casa(m, y, q(i, j), RICO.map(([r, w]) => [r * 0.9, w * 0.7])); flor(x0 + (i + 0.5) * a, y + 0.259, z0 + (j + 0.5) * b, 1.7); });
    const X0 = x0 + a, X1 = x1 - a, Z0 = z0 + b, Z1 = z1 - b, G: Pt[] = [[0, 0], [0.24, 0], [0.26, -0.05], [0.32, -0.08], [0.32, -0.26], [0.38, -0.29], [0.38, -0.44], [0.46, -0.47], [0.72, -0.48], [0.76, -0.54], [0.84, -0.54], [0.9, -0.6]], cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, h = 0.6, A = (X1 - X0) / 2 - 1.25, Bz = (Z1 - Z0) / 2 - 1.25;
    m.fila.push(() => { const p = ret(X0, X1, Z0, Z1); casa(m, y, p, G, null); m.placa(tetoEm(y), X0 + 0.9, X1 - 0.9, Z0 + 0.9, Z1 - 0.9, -h, { tom: 1.05 }); dentes(m, y, p, 0.38, 0.16, 0.26, -0.41, -0.31, 1.35); dentes(m, y, p, 0.32, 0.05, 0.12, -0.22, -0.13, 1.15); });
    m.fila.push(() => { const o = redondo(cx, cz, A, Bz, 56); casa(m, y + h, o, [[0, 0], [0.02, 0.07], [0.08, 0.1], [0.14, 0.1], [0.2, 0.05], [0.24, 0.05], [0.26, 0]], null); casa(m, y + h, redondo(cx, cz, 1.0, 1.0, 24), [[0, 0], [0.02, 0.06], [0.08, 0.08], [0.13, 0.03]], "raios"); flor(cx, y + h - 0.03, cz, 2.6); }); }
  else if (d === "gavetas") { const linhas = Math.round(C / 0.933), b = C / linhas, t = 2.8, a = L / Math.max(1, Math.round(L / t)); // caixas compridas e desencontradas, como as gavetas de um arquivo
    for (let j = 0; j < linhas; j++) for (let i = -1; i <= Math.round(L / a); i++) m.fila.push(() => { const x = x0 + i * a + (j % 2 ? a / 2 : 0), p = cortar(ret(x, x + a, z0 + j * b, z0 + (j + 1) * b), R); if (p.length < 3 || Math.abs(area(p)) < 0.05) return; casa(m, y, p, [[0, 0], [0.07, 0], [0.08, -0.04], [0.11, -0.06], [0.11, -0.2], [0.15, -0.22], [0.2, -0.22], [0.2, -0.16], [0.24, -0.14]]); }); }
  else { const [nx, nz, a, b] = grade(2.8); // sóis: a caixa é redonda, com raios no fundo
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) m.fila.push(() => { const x = x0 + i * a, z = z0 + j * b, cx = x + a / 2, cz = z + b / 2, r = Math.min(a, b) / 2 - 0.13, N = 32, o = redondo(cx, cz, r, r, N), M = tetoEm(y);
      const borda = (k: number): Pt => { const g = (k / N) * 6.28319, s = Math.max(Math.abs(Math.cos(g)) / (a / 2), Math.abs(Math.sin(g)) / (b / 2)); return [cx + Math.cos(g) / s, cz + Math.sin(g) / s]; };
      for (let k = 0; k < N; k++) m.q(M, [[...borda(k), 0], [...borda(k + 1), 0], [...o[(k + 1) % N], 0], [...o[k], 0]], { tom: 1.05 }); casa(m, y, o, RICO.map(([p, w]) => [Math.max(0, p - 0.06) * 1.25, w]), "raios"); flor(cx, y + 0.35, cz, 2.4); if (i && j) flor(x, y, z); }); }
}
