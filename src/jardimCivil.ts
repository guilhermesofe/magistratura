// DIREITO CIVIL: o jardim murado das salas (pinheiro podado, árvore de folha miúda, samambaias, pedras e musgo), modelado aqui, sem arquivo pesado.
// A luz já vem pintada nos vértices (claro em cima e do lado do sol, escuro no miolo): nada a calcular na hora.
import * as THREE from "three";
import type { V3 } from "./pedreiro";

const SOL = new THREE.Vector3(-0.35, 0.85, 0.4).normalize();
/** Sorteio com semente: o jardim é sempre o mesmo. */
export const sorteio = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const onda = (x: number, y: number, z: number) => Math.sin(x * 1.7 + 1.3 * Math.sin(y * 1.1 + z)) * 0.5 + Math.sin(y * 2.3 + z * 1.9 + x * 0.7) * 0.3 + Math.sin(z * 4.1 - x * 3.3 + y) * 0.2;

/** Junta os pedaços do jardim numa peça por material. */
export class Jardineiro {
  planta = { p: [] as number[], u: [] as number[], c: [] as number[] }; pedra = { p: [] as number[], u: [] as number[], c: [] as number[] }; musgo = { p: [] as number[], u: [] as number[], c: [] as number[] };
  constructor(private sorte = sorteio(11), /** até onde as folhas vão (vidros e paredes): x0, x1, z0, z1 */ private cerca: [number, number, number, number] = [-1e3, 1e3, -1e3, 1e3], /** a cerca é o contrário: nada entra nela */ private deFora = false) {}
  private r(a: number, b: number) { return a + (b - a) * this.sorte(); }
  /** Cartão com um dos desenhos do atlas (k: 0 agulhas, 1 folhas, 2 samambaia). */
  private cartao(c: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, k: number, claro: [number, number], tom: V3 = [1, 1, 1]) {
    const q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => c.clone().addScaledVector(u, i).addScaledVector(v, j)), [x0, x1, z0, z1] = this.cerca; if (this.deFora ? q.some((e) => e.x > x0 && e.x < x1 && e.z > z0 && e.z < z1) : q.some((e) => e.x < x0 || e.x > x1 || e.z < z0 || e.z > z1)) return;
    const du = k === 1 ? 0.5 : 0, dv = k === 2 ? 0 : 0.5, a = this.planta;
    for (const i of [0, 1, 2, 0, 2, 3]) { a.p.push(...q[i].toArray()); a.u.push(du + (i === 1 || i === 2 ? 0.497 : 0.003), dv + (i > 1 ? 0.497 : 0.003)); const l = claro[i > 1 ? 1 : 0]; a.c.push(l * tom[0], l * tom[1], l * tom[2]); }
  }
  /** Galho: tubo por pontos, afinando. */
  galho(pts: THREE.Vector3[], r0: number, r1: number, gomos = 7) {
    const curva = new THREE.CatmullRomCurve3(pts), n = Math.max(3, pts.length * 3), a = this.planta, anel = (i: number) => { const t = i / n, p = curva.getPoint(t), d = curva.getTangent(t), s = new THREE.Vector3(0.31, 0.1, 0.95).cross(d).normalize(), w = d.clone().cross(s), R = r0 + (r1 - r0) * Math.pow(t, 0.8);
      return Array.from({ length: gomos + 1 }, (_, k) => { const b = (k / gomos) * Math.PI * 2, nn = s.clone().multiplyScalar(Math.cos(b)).addScaledVector(w, Math.sin(b)); return { p: p.clone().addScaledVector(nn, R * (1 + 0.12 * Math.sin(b * 3 + t * 9))), l: 0.42 + 0.5 * Math.max(0, nn.dot(SOL)), u: 0.505 + 0.49 * (k / gomos), v: 0.005 + 0.49 * ((t * curva.getLength() * 0.7) % 1) }; }); };
    for (let i = 0; i < n; i++) { const A = anel(i), B = anel(i + 1); for (let k = 0; k < gomos; k++) { const vb = B[k].v < A[k].v ? 0.495 : B[k].v; for (const [e, v] of [[A[k], A[k].v], [B[k + 1], vb], [A[k + 1], A[k].v], [A[k], A[k].v], [B[k], vb], [B[k + 1], vb]] as const) { a.p.push(...e.p.toArray()); a.u.push(e.u, v); a.c.push(e.l, e.l * 0.97, e.l * 0.93); } } }
    return curva;
  }
  /** Almofada de agulhas do pinheiro podado: chata embaixo, redonda em cima. */
  private almofada(c: THREE.Vector3, R: number, n: number) {
    for (let i = 0; i < n; i++) { const b = i * 2.39996, q = Math.sqrt((i + 0.5) / n), h = Math.sqrt(1 - q * q) * 0.42 * R * this.r(0.55, 1), p = c.clone().add(new THREE.Vector3(Math.cos(b) * q * R, h, Math.sin(b) * q * R)), t = R * this.r(0.26, 0.4);
      const fora = new THREE.Vector3(Math.cos(b) * q, 0.75, Math.sin(b) * q).normalize(), u = new THREE.Vector3(this.r(-1, 1), this.r(-0.25, 0.25), this.r(-1, 1)).normalize(), v = fora.clone().addScaledVector(u, -fora.dot(u)).normalize(), l = 0.62 + 0.5 * Math.max(0, fora.dot(SOL)) + 0.25 * (h / (0.42 * R));
      this.cartao(p, u.multiplyScalar(t), v.multiplyScalar(t), 0, [l * 0.6, l * 1.1]); }
  }
  /** Pinheiro podado à japonesa: tronco torto e almofadas em andares. */
  pinheiro([x, y, z]: V3, alto: number, vira = 0) {
    const V = (a: number, b: number, c: number) => new THREE.Vector3(x + (Math.cos(vira) * a - Math.sin(vira) * c) * alto, y + b * alto, z + (Math.sin(vira) * a + Math.cos(vira) * c) * alto);
    const t = this.galho([V(0, -0.03, 0), V(0.03, 0.13, 0.01), V(-0.05, 0.28, 0.02), V(0.07, 0.43, -0.02), V(0.02, 0.62, 0), V(0.06, 0.8, 0.01)], 0.05 * alto, 0.014 * alto, 9);
    const andares: [number, number, number, number, number][] = [[0.3, -0.42, 0.44, 0.1, 0.2], [0.36, 0.44, 0.5, -0.06, 0.21], [0.42, -0.1, 0.55, 0.36, 0.18], [0.45, 0.12, 0.56, -0.36, 0.18], [0.55, -0.34, 0.65, -0.12, 0.2], [0.6, 0.36, 0.71, 0.14, 0.19], [0.7, -0.17, 0.79, 0.14, 0.17], [0.78, 0.2, 0.84, -0.12, 0.17], [0.95, 0.03, 0.89, 0.02, 0.2]];
    for (const [k, a, b, c, R] of andares) { const p0 = t.getPoint(Math.min(1, k)), p1 = V(a, b, c); this.galho([p0, p0.clone().lerp(p1, 0.5).add(new THREE.Vector3(0, -0.035 * alto, 0)), p1], 0.017 * alto, 0.006 * alto, 5);
      this.almofada(p1, R * alto, 74); for (let j = 0; j < 3; j++) { const g = j * 2.1 + a * 7; this.almofada(p1.clone().add(new THREE.Vector3(Math.cos(g), -0.12, Math.sin(g)).multiplyScalar(R * alto * 0.62)), R * alto * 0.55, 26); } }
  }
  /** Árvore de vários troncos e folha miúda; a copa é arejada. */
  arvore([x, y, z]: V3, alto: number, troncos = 3, folhas = 420, tom: V3 = [1, 1, 1], perto = 1) {
    const pontas: THREE.Vector3[] = []; for (let k = 0; k < troncos; k++) { const b = (k / troncos) * 6.28 + 0.6, i = troncos > 1 ? 0.13 : 0.02, P = (h: number, e: number) => new THREE.Vector3(x + Math.cos(b) * e * alto, y + h * alto, z + Math.sin(b) * e * alto);
      const t = this.galho([P(-0.03, 0.01), P(0.18, i * 0.35), P(0.4, i * 0.8 + this.r(-0.02, 0.03)), P(0.68, i * 1.2), P(0.9, i * 1.45)], 0.021 * alto, 0.004 * alto, 7);
      for (let j = 0; j < 7 * perto; j++) { const h = 0.34 + (0.6 * j) / (7 * perto), p = t.getPoint(h), g = j * 2.4 + k, L = alto * this.r(0.13, 0.22) * (1.15 - h * 0.6), q = p.clone().add(new THREE.Vector3(Math.cos(g) * L, L * this.r(0.35, 0.8), Math.sin(g) * L)); this.galho([p, p.clone().lerp(q, 0.5).add(new THREE.Vector3(0, -L * 0.08, 0)), q], 0.007 * alto, 0.002 * alto, 4); pontas.push(q, p.clone().lerp(q, 0.6)); } pontas.push(t.getPoint(1)); }
    if (!this.deFora) { const [x0, x1, z0, z1] = this.cerca, f = 0.12 * alto, dentro = pontas.filter((q) => q.x > x0 + f && q.x < x1 - f && q.z > z0 + f && q.z < z1 - f); if (dentro.length > 4) pontas.splice(0, pontas.length, ...dentro); }
    const meio = new THREE.Vector3(x, y + 0.68 * alto, z);
    for (let i = 0; i < folhas; i++) { const g = pontas[Math.floor(this.sorte() * pontas.length)], e = 0.085 * alto, p = g.clone().add(new THREE.Vector3(this.r(-e, e), this.r(-e * 0.6, e), this.r(-e, e))), s = alto * this.r(0.055, 0.095), fora = p.clone().sub(meio).divideScalar(0.42 * alto), l = 0.55 + 0.3 * Math.min(1, fora.length()) + 0.38 * Math.max(0, fora.dot(SOL)) + this.r(-0.08, 0.1);
      const u = new THREE.Vector3(this.r(-1, 1), this.r(-0.35, 0.35), this.r(-1, 1)).normalize(), v = new THREE.Vector3(this.r(-0.7, 0.7), 1, this.r(-0.7, 0.7)).cross(u).cross(u).negate().normalize(); this.cartao(p, u.multiplyScalar(s), v.multiplyScalar(s), 1, [l * 0.8, l * 1.12], tom); }
  }
  samambaia([x, y, z]: V3, R: number, n = 13) {
    for (let i = 0; i < n; i++) { const b = i * 2.4 + this.r(-0.3, 0.3), L = R * this.r(0.75, 1.1), up = this.r(0.55, 1.05), d = new THREE.Vector3(Math.cos(b), 0, Math.sin(b)), s = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(L * 0.3), l = this.r(0.72, 1.1), a = this.planta;
      const em = (t: number) => new THREE.Vector3(x, y, z).addScaledVector(d, L * t).add(new THREE.Vector3(0, L * (up * t * 1.25 - t * t * up * 1.05), 0)), m = 4; // a folha se dobra em arco
      const [x0, x1, z0, z1] = this.cerca, fim = em(1); if (fim.x < x0 || fim.x > x1 || fim.z < z0 || fim.z > z1) continue;
      for (let k = 0; k < m; k++) { const A = em(k / m), B = em((k + 1) / m), q = [A.clone().sub(s), A.clone().add(s), B.clone().add(s), B.clone().sub(s)]; for (const j of [0, 1, 2, 0, 2, 3]) { const t = (k + (j > 1 ? 1 : 0)) / m; a.p.push(...q[j].toArray()); a.u.push(j === 1 || j === 2 ? 0.44 : 0.06, 0.003 + 0.494 * t); const c = l * (0.8 + 0.75 * t); a.c.push(c, c, c); } } }
  }
  /** Pedra de rio, com musgo no lado de cima. */
  rocha([x, y, z]: V3, w: number, h: number, d: number, verde = 0.5) {
    const s = this.r(0, 50), g = new THREE.IcosahedronGeometry(1, 4), pos = g.getAttribute("position"), n = pos.count, P: THREE.Vector3[] = [], a = this.pedra, giro = this.r(0, 6);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i), k = 0.84 + 0.2 * onda(v.x * 1.3 + s, v.y * 1.3, v.z * 1.3 + s) + 0.05 * onda(v.x * 5 + s, v.y * 5, v.z * 5); v.multiplyScalar(k); v.y = Math.sign(v.y) * Math.pow(Math.abs(v.y), 1.15); P.push(new THREE.Vector3(x + (v.x * Math.cos(giro) - v.z * Math.sin(giro)) * w, y + v.y * h, z + (v.x * Math.sin(giro) + v.z * Math.cos(giro)) * d)); }
    for (let i = 0; i < n; i += 3) { const nn = P[i + 1].clone().sub(P[i]).cross(P[i + 2].clone().sub(P[i])).normalize(); for (const q of [P[i], P[i + 1], P[i + 2]]) { const f = q.clone().sub(new THREE.Vector3(x, y, z)).divide(new THREE.Vector3(w, h, d)).normalize().lerp(nn, 0.5).normalize(), l = (0.34 + 0.62 * Math.max(0, f.dot(SOL)) + 0.12 * f.y) * (0.6 + 0.4 * Math.min(1, Math.max(0, (q.y - y) / (0.4 * h) + 0.4))), m = THREE.MathUtils.smoothstep(f.y + 0.35 * onda(q.x * 6, q.y * 6, q.z * 6) + verde - 0.5, 0.55, 0.85), c = [0.62, 0.6, 0.57].map((e, j) => e * (1 - m) + [0.36, 0.44, 0.1][j] * m); a.p.push(...q.toArray()); a.u.push((q.x + q.y * 0.6) * 0.55, (q.z + q.y * 0.7) * 0.55); a.c.push(c[0] * l * 1.5, c[1] * l * 1.5, c[2] * l * 1.5); } }
  }
  /** Montinho de musgo: raio (x, z) e altura; a beira é irregular e entra na água. */
  monte([x, y, z]: V3, rx: number, rz: number, h: number) {
    const N = 40, M = 12, s = this.r(0, 40), a = this.musgo, em = (i: number, j: number) => { const b = (i / N) * Math.PI * 2, t = j / M, e = 1 + 0.16 * onda(Math.cos(b) * 2 + s, Math.sin(b) * 2, s), X = Math.cos(b) * t * rx * e, Z = Math.sin(b) * t * rz * e; return new THREE.Vector3(x + X, y - 0.06 + (h + 0.06) * Math.pow(Math.cos((t * Math.PI) / 2), 0.7) * (1 + 0.22 * onda(X * 1.6 + s, Z * 1.6, 1)), z + Z); };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = [em(i, j), em(i + 1, j), em(i + 1, j + 1), em(i, j + 1)], nn = q[2].clone().sub(q[0]).cross(q[1].clone().sub(q[3])).normalize(); if (nn.y < 0) nn.negate(); for (const k of [0, 1, 2, 0, 2, 3]) { const l = 0.55 + 0.75 * Math.max(0, nn.dot(SOL)); a.p.push(...q[k].toArray()); a.u.push(q[k].x * 0.7, q[k].z * 0.7); a.c.push(l, l, l); } }
  }
  montar(g: THREE.Object3D, mats: Record<string, unknown>) {
    for (const [nome, a] of [["planta", this.planta], ["pedraDoJardim", this.pedra], ["musgo", this.musgo]] as const) { if (!a.p.length) continue; const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(a.p, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(a.u, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(a.c, 3)); const m = new THREE.Mesh(geo, mats[nome] as THREE.Material); m.name = `jardim-${nome}`; g.add(m); }
  }
}
