// Peças de marcenaria (painéis, molduras, pilastras, cornijas, caixotões…) somadas numa malha só por material, com a LUZ JÁ PINTADA
// em cada vértice: a sala fica rica e custa pouquíssimos desenhos por quadro, sem luz calculada na hora.
import * as THREE from "three";

export type V3 = [number, number, number];
/** Leva (u ao longo, v para cima, w para fora) ao mundo. Sempre "mão direita": u × v = w (w aponta para quem olha). */
export type Mapa = (u: number, v: number, w: number) => V3;
export type Luz = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => V3;
export type Tom = number | ((u: number, v: number, w: number) => number);
export type NomeMaterial = "madeira" | "friso" | "capitel" | "piso" | "luz" | "pedra" | "folhas" | "entalhe";
interface Balde { pos: number[]; nor: number[]; uv: number[]; cor: number[] }
interface Op { tom?: Tom; deitado?: boolean; mat?: NomeMaterial; uv?: [number, number][]; n?: number; nv?: number }

/** Parede reta: começa em (x, z) e segue na direção (dx, dz), que é a DIREITA de quem a olha de frente. */
export const paredeReta = (x: number, z: number, dx: number, dz: number): Mapa => (u, v, w) => [x + dx * u - dz * w, v, z + dz * u + dx * w];
/** Parede curva (por dentro de um círculo): u é o arco, a partir do ângulo a0. */
export const paredeCurva = (cx: number, cz: number, R: number, a0: number): Mapa => (u, v, w) => { const a = a0 + u / R, r = R - w; return [cx + r * Math.cos(a), v, cz + r * Math.sin(a)]; };
/** Teto visto de baixo: u = x, v = z, w = para baixo. */
export const tetoEm = (y: number): Mapa => (u, v, w) => [u, y - w, v];
/** Piso visto de cima: u = z, v = x. */
export const pisoEm = (y: number): Mapa => (u, v, w) => [v, y + w, u];

export class Marcenaria {
  baldes = new Map<NomeMaterial, Balde>();
  /** peças à espera da vez (a sala é montada aos pedacinhos, sem travar a tela) */
  fila: (() => void)[] = [];
  constructor(public luz: Luz) {}
  private balde(m: NomeMaterial) { let b = this.baldes.get(m); if (!b) this.baldes.set(m, (b = { pos: [], nor: [], uv: [], cor: [] })); return b; }

  /** Quadrilátero pelos cantos (u, v, w), na ordem anti-horária de quem olha. */
  q(M: Mapa, c: V3[], op: Op = {}) {
    const p = c.map((k) => M(...k)), d = (a: V3, b: V3): V3 => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e = d(p[0], p[2]), f = d(p[1], p[3]); let n: V3 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const l = Math.hypot(...n); if (l < 1e-9) return; n = [n[0] / l, n[1] / l, n[2] / l];
    const b = this.balde(op.mat ?? "madeira"), cores = p.map((x, i) => { const t = typeof op.tom === "function" ? op.tom(...c[i]) : op.tom ?? 1, k = this.luz(...x, ...n); return [k[0] * t, k[1] * t, k[2] * t]; });
    const uvs = op.uv ?? c.map(([u, v, w]) => { const s = u + w, t = v + w; return op.deitado ? [t / 3.2 + 0.37, s / 2.7] : [s / 3.2, t / 2.7]; });
    for (const i of [0, 1, 2, 0, 2, 3]) { b.pos.push(...p[i]); b.nor.push(...n); b.uv.push(uvs[i][0], uvs[i][1]); b.cor.push(...cores[i]); }
  }
  /** Quadrilátero solto, em metros do mundo; vira sozinho para o lado n. */
  qm(p: V3[], n: V3, op: Op = {}) {
    const e = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]], f = [p[3][0] - p[1][0], p[3][1] - p[1][1], p[3][2] - p[1][2]];
    const s = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2];
    this.q((u, v, w) => [u, v, w], s < 0 ? [p[0], p[3], p[2], p[1]] : p, s < 0 && op.uv ? { ...op, uv: [op.uv[0], op.uv[3], op.uv[2], op.uv[1]] } : op);
  }
  placa(M: Mapa, u0: number, u1: number, v0: number, v1: number, w = 0, op: Op & { uvm?: (u: number, v: number) => [number, number] } = {}) {
    if (u1 - u0 < 1e-4 || v1 - v0 < 1e-4) return;
    const nu = op.n ?? Math.max(1, Math.ceil((u1 - u0) / 0.7)), nv = op.nv ?? Math.max(1, Math.ceil((v1 - v0) / 0.6));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = u0 + ((u1 - u0) * i) / nu, b = u0 + ((u1 - u0) * (i + 1)) / nu, c = v0 + ((v1 - v0) * j) / nv, d = v0 + ((v1 - v0) * (j + 1)) / nv;
      this.q(M, [[a, c, w], [b, c, w], [b, d, w], [a, d, w]], op.uvm ? { ...op, uv: [op.uvm(a, c), op.uvm(b, c), op.uvm(b, d), op.uvm(a, d)] } : op); }
  }
  /** Caixa encostada na superfície (sem o fundo). */
  bloco(M: Mapa, u0: number, u1: number, v0: number, v1: number, w0: number, w1: number, op: Op = {}) {
    const n = op.n ?? Math.max(1, Math.ceil((u1 - u0) / 1.2)), nv = op.nv ?? Math.max(1, Math.ceil((v1 - v0) / 0.8)); this.placa(M, u0, u1, v0, v1, w1, { ...op, n, nv });
    for (let j = 0; j < nv; j++) { const a = v0 + ((v1 - v0) * j) / nv, b = v0 + ((v1 - v0) * (j + 1)) / nv; this.q(M, [[u0, a, w0], [u0, a, w1], [u0, b, w1], [u0, b, w0]], op); this.q(M, [[u1, a, w1], [u1, a, w0], [u1, b, w0], [u1, b, w1]], op); }
    for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n, b = u0 + ((u1 - u0) * (i + 1)) / n; this.q(M, [[a, v1, w1], [b, v1, w1], [b, v1, w0], [a, v1, w0]], op); this.q(M, [[a, v0, w0], [b, v0, w0], [b, v0, w1], [a, v0, w1]], op); }
  }
  /** Moldura corrida ao longo de u; perfil de baixo para cima em (w, v). e0/e1 = 1: quina que sai (emenda em meia-esquadria). */
  faixa(M: Mapa, u0: number, u1: number, perfil: [number, number][], op: Op & { e0?: number; e1?: number; passo?: number } = {}) {
    const n = Math.max(1, Math.ceil((u1 - u0) / (op.passo ?? 1.4))), U = (i: number, w: number) => { const a = u0 - (op.e0 ?? 0) * w, b = u1 + (op.e1 ?? 0) * w; return a + ((b - a) * i) / n; };
    for (let k = 0; k < perfil.length - 1; k++) { const [w0, v0] = perfil[k], [w1, v1] = perfil[k + 1];
      for (let i = 0; i < n; i++) this.q(M, [[U(i, w0), v0, w0], [U(i + 1, w0), v0, w0], [U(i + 1, w1), v1, w1], [U(i, w1), v1, w1]], { deitado: true, ...op }); }
  }
  /** Moldura em volta de um retângulo, de fora para dentro; perfil em (recuo para dentro, w). */
  laco(M: Mapa, u0: number, u1: number, v0: number, v1: number, perfil: [number, number][], op: Op & { passo?: number } = {}) {
    const canto = (k: number, i: number): [number, number] => [[u0 + i, v0 + i], [u1 - i, v0 + i], [u1 - i, v1 - i], [u0 + i, v1 - i]][k % 4] as [number, number], lado = [1.0, 0.86, 0.95, 1.06];
    for (let k = 0; k < 4; k++) { const n = k % 2 ? 1 : Math.max(1, Math.ceil((u1 - u0) / (op.passo ?? 9)));
      for (let s = 0; s < perfil.length - 1; s++) { const [i0, w0] = perfil[s], [i1, w1] = perfil[s + 1], a = canto(k, i0), b = canto(k + 1, i0), c = canto(k + 1, i1), d = canto(k, i1), t = op.tom, L = lado[k];
        for (let j = 0; j < n; j++) { const m = (p: [number, number], q: [number, number], f: number): [number, number] => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], x0 = m(a, b, j / n), x1 = m(a, b, (j + 1) / n), y1 = m(d, c, (j + 1) / n), y0 = m(d, c, j / n);
          this.q(M, [[...x0, w0], [...x1, w0], [...y1, w1], [...y0, w1]], { ...op, deitado: k % 2 === 0, tom: typeof t === "function" ? (u, v, w) => t(u, v, w) * L : (t ?? 1) * L }); } } }
  }
  /** Peça torneada em pé (perfil de baixo para cima em (raio, y)); estrias > 0: canelada. */
  torno(cx: number, cz: number, perfil: [number, number][], n = 16, op: Op & { estrias?: number } = {}) {
    const N = op.estrias ? op.estrias * 2 : n, raio = (r: number, k: number) => (op.estrias && k % 2 ? r * 0.93 : r), P = (r: number, y: number, k: number): V3 => { const a = (-k / N) * Math.PI * 2; return [cx + raio(r, k) * Math.cos(a), y, cz + raio(r, k) * Math.sin(a)]; };
    for (let s = 0; s < perfil.length - 1; s++) for (let k = 0; k < N; k++) { const [r0, y0] = perfil[s], [r1, y1] = perfil[s + 1], u0 = (k / N) * 1.2, u1 = ((k + 1) / N) * 1.2;
      this.q((a, b, c) => [a, b, c], [P(r0, y0, k), P(r0, y0, k + 1), P(r1, y1, k + 1), P(r1, y1, k)], { ...op, uv: [[u0, y0 / 2.7], [u1, y0 / 2.7], [u1, y1 / 2.7], [u0, y1 / 2.7]], tom: op.estrias ? ((op.tom as number) ?? 1) * (k % 2 ? 0.86 : 1.06) : op.tom }); }
  }
  /** Seção (lado, altura) varrida por uma linha no espaço: corrimãos, réguas, longarinas. */
  linha(pts: V3[], secao: [number, number][], op: Op = {}) {
    const lados = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; let k = 1;
      if (i && i < pts.length - 1) { const p = pts[i], u: [number, number] = [p[0] - a[0], p[2] - a[2]], v: [number, number] = [b[0] - p[0], b[2] - p[2]], c = (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) || 1) * (Math.hypot(...v) || 1)); k = 1 / Math.sqrt(Math.max(0.3, (1 + c) / 2)); }
      return [(-(b[2] - a[2]) / l) * k, ((b[0] - a[0]) / l) * k]; });
    const P = (i: number, s: [number, number]): V3 => [pts[i][0] + lados[i][0] * s[0], pts[i][1] + s[1], pts[i][2] + lados[i][1] * s[0]], cy = secao.reduce((q, x) => q + x[1], 0) / secao.length; let d = 0;
    for (let i = 0; i < pts.length - 1; i++) { const passo = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      secao.forEach((a, k) => { const b = secao[(k + 1) % secao.length], ms = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - cy, t = k * 0.03;
        this.qm([P(i, a), P(i + 1, a), P(i + 1, b), P(i, b)], [lados[i][0] * ms, my, lados[i][1] * ms], { ...op, uv: [[t, d / 2.7], [t, (d + passo) / 2.7], [t + 0.03, (d + passo) / 2.7], [t + 0.03, d / 2.7]] }); }); d += passo; }
  }
  geometria(m: NomeMaterial) {
    const b = this.baldes.get(m); if (!b) return null; const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.cor, 3)); return g;
  }
}
/** Seção redonda para corrimão. */
export const redonda = (r: number, n = 8, y = 0): [number, number][] => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return [r * Math.cos(a), y + r * Math.sin(a)]; });
export const caixinha = (l: number, y0: number, y1: number): [number, number][] => [[-l / 2, y0], [l / 2, y0], [l / 2, y1], [-l / 2, y1]];
