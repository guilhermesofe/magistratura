// DIREITO CIVIL: o jardim murado das salas (pinheiro podado, árvore de folha miúda, samambaias, pedras e musgo), modelado aqui, sem arquivo pesado.
// A luz já vem pintada nos vértices (claro em cima e do lado do sol, escuro no miolo): nada a calcular na hora.
import * as THREE from "three";
import type { V3 } from "./pedreiro";
import { VENTO, plantarPes, type Especie, type Pe } from "./mudas";
import { dentroDe, naBorda, type P2 } from "./ilhasCivil";

const SOL = new THREE.Vector3(-0.35, 0.85, 0.4).normalize();
/** Sorteio com semente: o jardim é sempre o mesmo. */
export const sorteio = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const onda = (x: number, y: number, z: number) => Math.sin(x * 1.7 + 1.3 * Math.sin(y * 1.1 + z)) * 0.5 + Math.sin(y * 2.3 + z * 1.9 + x * 0.7) * 0.3 + Math.sin(z * 4.1 - x * 3.3 + y) * 0.2;

type P3 = [number, number, number];
/** Junta os pedaços do jardim numa peça por material. */
export class Jardineiro {
  planta = { p: [] as number[], u: [] as number[], c: [] as number[] }; pedra = { p: [] as number[], u: [] as number[], c: [] as number[], n: [] as number[] }; musgo = { p: [] as number[], u: [] as number[], c: [] as number[] };
  constructor(private sorte = sorteio(11), /** até onde as folhas vão (vidros e paredes): x0, x1, z0, z1 */ private cerca: [number, number, number, number] = [-1e3, 1e3, -1e3, 1e3], /** a cerca é o contrário: nada entra nela */ private deFora = false) {}
  /** a ilha em volta: o musgo não passa da borda dela */ ilha?: P2[];
  private r(a: number, b: number) { return a + (b - a) * this.sorte(); }
  /** Cartão com um dos desenhos do atlas (k: 0 agulhas, 1 folhas, 2 samambaia). */
  private cartao(c: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, k: number, claro: [number, number], tom: V3 = [1, 1, 1]) {
    const dobra = u.clone().cross(v).normalize().multiplyScalar(k === 2 ? 0 : -0.36 * u.length()); // dobrado na diagonal, como folha de verdade: visto de lado ainda tem forma, e não custa nenhum triângulo
    const q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => c.clone().addScaledVector(u, i).addScaledVector(v, j).addScaledVector(dobra, i * j)), [x0, x1, z0, z1] = this.cerca; if (this.deFora ? q.some((e) => e.x > x0 && e.x < x1 && e.z > z0 && e.z < z1) : q.some((e) => e.x < x0 || e.x > x1 || e.z < z0 || e.z > z1)) return;
    const du = k === 1 ? 0.5 : 0, dv = k === 2 ? 0 : 0.5, a = this.planta;
    for (const i of [0, 1, 2, 0, 2, 3]) { a.p.push(...q[i].toArray()); a.u.push(du + (i === 1 || i === 2 ? 0.497 : 0.003), dv + (i > 1 ? 0.497 : 0.003)); const l = claro[i > 1 ? 1 : 0]; a.c.push(l * tom[0], l * tom[1], l * tom[2]); }
  }
  /** Galho: tubo por pontos, afinando. */
  galho(pts: THREE.Vector3[], r0: number, r1: number, gomos = 7, /** quanto o pé alarga */ pe = 0) {
    const curva = new THREE.CatmullRomCurve3(pts), n = Math.max(3, pts.length * (r0 < 0.045 ? 2 : 3) - (r0 < 0.045 ? 2 : 0)) /* galho fino: poucos gomos bastam */, a = this.planta, volta = Math.max(1, Math.round(n / (curva.getLength() * 0.7))) /* anéis por desenho da casca */, espelho = (q: number) => 1 - Math.abs(1 - (q % 2)) /* vai e volta: a casca nunca tem emenda */, anel = (i: number) => { const t = i / n, p = curva.getPoint(t), d = curva.getTangent(t), s = new THREE.Vector3(0.31, 0.1, 0.95).cross(d).normalize(), w = d.clone().cross(s), R = (r0 + (r1 - r0) * Math.pow(t, 0.8)) * (1 + pe * Math.exp(-t * 11));
      return Array.from({ length: gomos + 1 }, (_, k) => { const b = (k / gomos) * Math.PI * 2, nn = s.clone().multiplyScalar(Math.cos(b)).addScaledVector(w, Math.sin(b)); return { p: p.clone().addScaledVector(nn, R * (1 + 0.12 * Math.sin(b * 3 + t * 9))), l: 0.42 + 0.5 * Math.max(0, nn.dot(SOL)), u: 0.505 + 0.49 * espelho((2 * k) / gomos), v: 0.005 + 0.49 * Math.min(1, curva.getLength() * 0.7) * espelho(i / volta) }; }); };
    for (let i = 0; i < n; i++) { const A = anel(i), B = anel(i + 1); for (let k = 0; k < gomos; k++) { const vb = B[k].v; for (const [e, v] of [[A[k], A[k].v], [B[k + 1], vb], [A[k + 1], A[k].v], [A[k], A[k].v], [B[k], vb], [B[k + 1], vb]] as const) { a.p.push(...e.p.toArray()); a.u.push(e.u, v); a.c.push(e.l, e.l * 0.97, e.l * 0.93); } } }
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
  /** Árvore de dentro da sala: troncos finos e altos, galhos abertos e a folhagem em camadas deitadas, com ar entre elas. */
  bordo([x, y, z]: V3, alto: number, troncos = 3, folhas = 420) {
    if (this.ilha) y = Math.max(this.nivel, this.musgoEm(x, z)) - 0.03; // nasce do musgo
    const camadas: { c: THREE.Vector3; R: number }[] = [], topo = new THREE.Vector3(x, y + 0.7 * alto, z);
    for (let k = 0; k < troncos; k++) { const b = (k / troncos) * 6.28 + this.r(0.2, 0.9), i = 0.1 + 0.05 * this.sorte(), H = alto * (1 - 0.13 * k), P = (h: number, e: number) => new THREE.Vector3(x + Math.cos(b) * e * H, y + h * H, z + Math.sin(b) * e * H);
      const t = this.galho([P(-0.03, 0.012), P(0.2, i * 0.3), P(0.42, i * 0.7 + this.r(-0.02, 0.02)), P(0.7, i * 1.15), P(0.93, i * 1.3)], 0.0145 * alto, 0.003 * alto, 12, 0.85); this.ocupa(x, z, 0.4);
      if (this.ilha) { const c = P(0.05, i * 0.08), R = 0.0125 * alto; for (let j = 0; j < 5; j++) { const a = b + (j - 2) * 0.62 + (j % 2) * 0.12, em = (d: number, h: number) => { const X = c.x + Math.cos(a) * d * R, Z = c.z + Math.sin(a) * d * R; return new THREE.Vector3(X, Math.max(this.nivel - 0.1, Math.min(y + 0.12, this.musgoEm(X, Z))) + h, Z); }, L = 3.4 + 1.1 * ((j * 7) % 3); this.galho([c.clone().add(new THREE.Vector3(Math.cos(a) * R * 0.25, 0, Math.sin(a) * R * 0.25)), em(1.3, 0.07), em(L * 0.62, 0.012), em(L, -0.05)], R * 0.62, R * 0.16, 6); } } // raízes que abraçam o chão
      for (let j = 0; j < 11; j++) { const h = 0.4 + 0.055 * j, p = t.getPoint(h), g = j * 2.4 + k * 1.3, L = alto * this.r(0.14, 0.23) * (1.25 - 0.75 * h), q = p.clone().add(new THREE.Vector3(Math.cos(g) * L, L * this.r(0.25, 0.6), Math.sin(g) * L)), m = p.clone().lerp(q, 0.55).add(new THREE.Vector3(0, L * 0.1, 0)); this.galho([p, m, q], 0.0042 * alto, 0.0012 * alto, 4); camadas.push({ c: q, R: alto * this.r(0.07, 0.115) }, { c: m, R: alto * this.r(0.05, 0.08) }); }
      camadas.push({ c: t.getPoint(1), R: alto * 0.1 }); }
    const peso = camadas.reduce((a, c) => a + c.R * c.R, 0);
    for (const { c, R } of camadas) { const n = Math.round((folhas * 1.2 * R * R) / peso), l0 = this.r(0.82, 1.1); for (let i = 0; i < n; i++) { const g = this.r(0, 6.28), e = Math.sqrt(this.sorte()) * R, p = new THREE.Vector3(c.x + Math.cos(g) * e, c.y + this.r(-0.16, 0.2) * R - (0.3 * e * e) / R, c.z + Math.sin(g) * e), s = alto * this.r(0.03, 0.048), fora = p.clone().sub(topo).divideScalar(0.4 * alto);
      const N = new THREE.Vector3(this.r(-0.75, 0.75), 1, this.r(-0.75, 0.75)).normalize(), u = new THREE.Vector3(Math.cos(g + 1), 0, Math.sin(g + 1)).cross(N).normalize(), v = N.clone().cross(u), l = l0 * (0.5 + 0.16 * Math.min(1, fora.length()) + 0.34 * Math.max(0, fora.dot(SOL)) + this.r(-0.07, 0.09)); this.cartao(p, u.multiplyScalar(s), v.multiplyScalar(s), 1, [l * 0.86, l * 1.08], [0.72, 0.8, 0.86]); } }
  }
  /** Folhagem numa superfície: cartões de folha miúda, claros no lado do sol. */
  private folha(p: THREE.Vector3, n: THREE.Vector3, s: number, k: number, tom: V3, base = 0.42) {
    const u = new THREE.Vector3(this.r(-1, 1), this.r(-1, 1), this.r(-1, 1)).cross(n).normalize(), v = n.clone().cross(u).addScaledVector(n, 0.55).normalize(), l = base + 0.55 * Math.max(0, n.dot(SOL)) + this.r(-0.1, 0.12); this.cartao(p, u.multiplyScalar(s), v.multiplyScalar(s), k, [l * 0.72, l * 1.1], tom);
  }
  /** Cipreste italiano: coluna estreita e densa, com a ponta fina. */
  cipreste([x, y, z]: V3, alto: number, raio: number) {
    const R = (t: number) => raio * Math.min(1, 0.45 + 3.4 * t) * Math.pow(1 - t, 0.62) * 1.12, n = Math.round(170 * alto * raio);
    for (let i = 0; i < n; i++) { const t = 0.015 + 0.975 * Math.pow(this.sorte(), 1.15), b = i * 2.39996, fora = new THREE.Vector3(Math.cos(b), 0.25, Math.sin(b)).normalize(), q = R(t) * this.r(0.72, 1.04), p = new THREE.Vector3(x + Math.cos(b) * q, y + t * alto, z + Math.sin(b) * q), s = this.r(0.13, 0.24) * (1.15 - 0.45 * t);
      const lado = new THREE.Vector3(-Math.sin(b), 0, Math.cos(b)).applyAxisAngle(fora, this.r(-0.35, 0.35)), v = new THREE.Vector3(0, 1, 0).addScaledVector(fora, this.r(0, 0.3)).normalize(), l = 0.3 + 0.62 * Math.max(0, fora.dot(SOL)) + this.r(-0.08, 0.12); this.cartao(p, lado.multiplyScalar(s), v.multiplyScalar(s * 1.9), 0, [l * 0.6, l * 1.1], [0.72, 0.86, 0.72]); }
    this.galho([new THREE.Vector3(x, y - 0.1, z), new THREE.Vector3(x, y + alto * 0.5, z), new THREE.Vector3(x, y + alto * 0.93, z)], raio * 0.5, 0.02, 6);
  }
  /** Buxo podado em bola. */
  buxo([x, y, z]: V3, r: number) { const n = Math.round(Math.min(900, 420 * r)), k = Math.min(0.42, 0.1 + 0.16 * r); for (let i = 0; i < n; i++) { const h = 1 - (2 * (i + 0.5)) / n, b = i * 2.39996, e = Math.sqrt(1 - h * h), f = new THREE.Vector3(Math.cos(b) * e, h, Math.sin(b) * e); this.folha(new THREE.Vector3(x, y + r, z).addScaledVector(f, r * this.r(0.86, 1)), f, k * this.r(0.8, 1.2), 1, [0.72, 0.84, 0.66]); } }
  /** Sebe podada reta: x0..x1, z0..z1, do chão (y) à altura h. */
  sebe(x0: number, x1: number, z0: number, z1: number, y: number, h: number) {
    const faces: [number, (a: number, b: number) => THREE.Vector3, THREE.Vector3][] = [[(z1 - z0) * h, (a, b) => new THREE.Vector3(x0, y + b * h, z0 + a * (z1 - z0)), new THREE.Vector3(-1, 0, 0)], [(z1 - z0) * (x1 - x0), (a, b) => new THREE.Vector3(x0 + b * (x1 - x0), y + h, z0 + a * (z1 - z0)), new THREE.Vector3(0, 1, 0)], [(x1 - x0) * h, (a, b) => new THREE.Vector3(x0 + a * (x1 - x0), y + b * h, z0), new THREE.Vector3(0, 0, -1)], [(x1 - x0) * h, (a, b) => new THREE.Vector3(x0 + a * (x1 - x0), y + b * h, z1), new THREE.Vector3(0, 0, 1)]];
    const s = h > 1.5 ? 0.14 : 0.1; for (const [area, em, n] of faces) for (let i = Math.round((area * 1.7) / (4 * s * s)); i > 0; i--) this.folha(em(this.sorte(), this.sorte()), n, s * this.r(0.8, 1.25), 1, [0.72, 0.84, 0.66]);
  }
  private terra: ((x: number, z: number) => number)[] = []; private nivel = 0;
  /** Altura do musgo neste ponto da ilha; sem musgo, -1e9. */
  musgoEm(x: number, z: number) { return Math.max(-1e9, ...this.terra.map((h) => h(x, z))); }
  /** Dentro de uma ilha a samambaia nasce sempre do musgo: na altura dele, ou num montinho só dela onde haveria água. */
  samambaia([x, y, z]: V3, R: number, n = 13) { this.ocupa(x, z, R * 0.42);
    if (this.ilha) { const e = naBorda(this.ilha, x, -z), r = Math.min(0.62, 0.2 + R * 0.24); if (this.musgoEm(x, z) < this.nivel + 0.07) this.monte([x, this.nivel, z], r, r * this.r(0.8, 1.1), 0.12 + R * 0.05, 18, 5); y = Math.max(this.nivel, Math.min(this.musgoEm(x, z), this.nivel + 0.02 + e.d * 0.9)) - 0.045; }
    this.frondes(x, y, z, R, n); }
  private frondes(x: number, y: number, z: number, R: number, n: number, m = 4) {
    for (let i = 0; i < n; i++) { const b = i * 2.4 + this.r(-0.3, 0.3), L = R * this.r(0.75, 1.1), up = this.r(0.55, 1.05), d = new THREE.Vector3(Math.cos(b), 0, Math.sin(b)), s = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(L * 0.161), l = this.r(0.72, 1.1), a = this.planta;
      const em = (t: number) => new THREE.Vector3(x, y, z).addScaledVector(d, L * t).add(new THREE.Vector3(0, L * (up * t * 1.25 - t * t * up * 1.05), 0)); // a folha se dobra em arco
      const [x0, x1, z0, z1] = this.cerca, fim = em(1); if (fim.x < x0 || fim.x > x1 || fim.z < z0 || fim.z > z1) continue;
      for (let k = 0; k < m; k++) { const A = em(k / m), B = em((k + 1) / m), q = [A.clone().sub(s), A.clone().add(s), B.clone().add(s), B.clone().sub(s)]; for (const j of [0, 1, 2, 0, 2, 3]) { const t = (k + (j > 1 ? 1 : 0)) / m; a.p.push(...q[j].toArray()); a.u.push(j === 1 || j === 2 ? 0.352 : 0.148, 0.003 + 0.494 * t); const c = l * (0.8 + 0.75 * t); a.c.push(c, c, c); } } }
  }
  pes: Pe[] = []; private cheio: P3[] = []; /** lugar tomado: ali não nasce moita */ ocupa(x: number, z: number, r: number) { this.cheio.push([x, z, r]); }
  private livre(x: number, z: number, r: number) { return this.cheio.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + r); }
  /** Planta ou flor dos modelos do usuário, com a raiz no musgo desta ilha: muda("costela", [x, y, z], tamanho, cores das pétalas). */
  muda(e: Especie, [x, y, z]: V3, t = 1, cores?: Pe["cores"]) { this.ocupa(x, z, e === "flor-lilas" || e === "capim-alto" || e === "lavanda" ? 0.34 : 0.42); if (this.ilha && this.musgoEm(x, z) < this.nivel + 0.07) this.monte([x, this.nivel, z], 0.42, 0.4, 0.15, 16, 5); this.pes.push({ e, p: [x, y, z], t, cores }); }
  private terraEm = (x: number, z: number) => { const h = this.musgoEm(x, z); if (h < this.nivel + 0.03) return null; const e = this.ilha ? naBorda(this.ilha, x, -z) : { d: 9 }; return Math.max(this.nivel, Math.min(h, this.nivel + 0.02 + e.d * 0.9)); };
  /** Pedra de rio, com musgo no lado de cima. */
  rocha([x, y, z]: V3, w: number, h: number, d: number, verde = 0.5) { this.ocupa(x, z, Math.max(w, d));
    const quente = this.ilha ? (w > 0.6 ? 1 : this.sorte() * 0.7) : 0, cor = [0.62 - 0.1 * quente, 0.6 - 0.16 * quente, 0.57 - 0.24 * quente].map((e) => e * (this.ilha ? 0.68 : 1)); // dentro da sala: pedra de rio cinza ou parda, menos clara
    const s = this.r(0, 50), g = new THREE.IcosahedronGeometry(1, w > 0.45 ? 4 : 3), pos = g.getAttribute("position"), n = pos.count, P: THREE.Vector3[] = [], a = this.pedra, giro = this.r(0, 6);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i), k = 0.84 + 0.2 * onda(v.x * 1.3 + s, v.y * 1.3, v.z * 1.3 + s) + 0.05 * onda(v.x * 5 + s, v.y * 5, v.z * 5); v.multiplyScalar(k); v.y = Math.sign(v.y) * Math.pow(Math.abs(v.y), 1.15); P.push(new THREE.Vector3(x + (v.x * Math.cos(giro) - v.z * Math.sin(giro)) * w, y + v.y * h, z + (v.x * Math.sin(giro) + v.z * Math.cos(giro)) * d)); }
    for (let i = 0; i < n; i += 3) { if (Math.max(P[i].y, P[i + 1].y, P[i + 2].y) < y - 0.45 * h) continue; /* debaixo da terra */ const nn = P[i + 1].clone().sub(P[i]).cross(P[i + 2].clone().sub(P[i])).normalize(); for (const q of [P[i], P[i + 1], P[i + 2]]) { const f = q.clone().sub(new THREE.Vector3(x, y, z)).divide(new THREE.Vector3(w, h, d)).normalize().lerp(nn, 0.5).normalize(), l = (0.34 + 0.62 * Math.max(0, f.dot(SOL)) + 0.12 * (this.ilha ? Math.max(0, f.y) : f.y)) * (0.6 + 0.4 * Math.min(1, Math.max(0, (q.y - y) / (0.4 * h) + 0.4))), m = THREE.MathUtils.smoothstep(f.y + 0.35 * onda(q.x * 6, q.y * 6, q.z * 6) + verde - 0.5, 0.55, 0.85), c = cor.map((e, j) => e * (1 - m) + [0.36, 0.44, 0.1][j] * (this.ilha ? 0.62 : 1) * m); a.p.push(...q.toArray()); a.n.push(f.x, f.y, f.z); a.u.push(q.x, q.z); a.c.push(c[0] * l * 1.5, c[1] * l * 1.5, c[2] * l * 1.5); } }
  }
  /** Cuba de pedra bruta da nascente: beira irregular, funda no meio. */
  cuba([x, y, z]: V3, R: number, h: number) {
    const N = 40, a = this.pedra, s = this.r(0, 40), perfil = [[0.98, -0.3], [1.02, 0.1], [0.98, 0.5], [0.93, 0.84], [0.8, 1], [0.64, 0.94], [0.52, 0.72], [0, 0.66]], em = (i: number, k: number) => { const b = (i / N) * Math.PI * 2, e = 1 + (k < 7 ? 0.2 * onda(Math.cos(b) * 1.15 + s, k * 0.16, Math.sin(b) * 1.15) : 0), bica = k > 1 && k < 6 ? 0.2 * Math.exp(-((b - Math.PI / 2) ** 2) / 0.09) : 0, [r, t] = perfil[k]; return new THREE.Vector3(x + Math.cos(b) * r * R * e * 1.15, y + t * h * (1 + (k < 6 ? 0.16 * onda(Math.cos(b) * 1.1, s, Math.sin(b) * 1.1) - bica : 0)), z + Math.sin(b) * r * R * e * 0.9); };
    for (let i = 0; i < N; i++) for (let k = 0; k + 1 < perfil.length; k++) { const q = [em(i, k), em(i + 1, k), em(i + 1, k + 1), em(i, k + 1)], nn = q[2].clone().sub(q[0]).cross(q[3].clone().sub(q[1])).normalize(); if (nn.lengthSq() < 0.5) nn.set(0, 1, 0); const vira = k > 4 ? nn.y < 0 : nn.dot(new THREE.Vector3(q[0].x - x, 0.05, q[0].z - z)) < 0; if (vira) nn.negate();
      for (const j of vira ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const l = (0.42 + 0.6 * Math.max(0, nn.dot(SOL))) * (k > 4 ? 0.62 : 1); a.p.push(...q[j].toArray()); a.n.push(nn.x, nn.y, nn.z); a.u.push(q[j].x, q[j].z); a.c.push(l * 0.78, l * 0.68, l * 0.56); } }
  }
  /** Montinho de musgo: raio (x, z) e altura; a beira é irregular e entra na água. */
  monte([x, y, z]: V3, rx: number, rz: number, h: number, N = 40, M = 12) {
    const prende = (v: THREE.Vector3) => { if (!this.ilha) return v; const e = naBorda(this.ilha, v.x, -v.z); if (dentroDe(this.ilha, v.x, -v.z)) { v.y = Math.min(v.y, y + 0.02 + e.d * 0.9); return v; } return new THREE.Vector3(e.x, y + 0.02, -e.s); };
    const s = this.r(0, 40), a = this.musgo, em = (i: number, j: number) => { const b = (i / N) * Math.PI * 2, t = j / M, e = 1 + 0.16 * onda(Math.cos(b) * 2 + s, Math.sin(b) * 2, s), X = Math.cos(b) * t * rx * e, Z = Math.sin(b) * t * rz * e; return new THREE.Vector3(x + X, y - 0.06 + (h + 0.06) * Math.pow(Math.cos((t * Math.PI) / 2), 0.7) * (1 + 0.22 * onda(X * 1.6 + s, Z * 1.6, 1)), z + Z); };
    this.nivel = y; this.terra.push((px, pz) => { const X = px - x, Z = pz - z, b = Math.atan2(Z / rz, X / rx), e = 1 + 0.16 * onda(Math.cos(b) * 2 + s, Math.sin(b) * 2, s), t = Math.hypot(X / rx, Z / rz) / e; return t >= 1 ? -1e9 : y - 0.06 + (h + 0.06) * Math.pow(Math.cos((t * Math.PI) / 2), 0.7) * (1 + 0.22 * onda(X * 1.6 + s, Z * 1.6, 1)); });
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = [em(i, j), em(i + 1, j), em(i + 1, j + 1), em(i, j + 1)].map(prende), nn = q[2].clone().sub(q[0]).cross(q[1].clone().sub(q[3])).normalize(); if (nn.y < 0) nn.negate(); for (const k of [0, 1, 2, 0, 2, 3]) { const l = (0.55 + 0.75 * Math.max(0, nn.dot(SOL))) * (this.ilha ? (0.72 + 0.12 * onda(q[k].x * 1.9, 3, q[k].z * 1.9)) * (0.5 + 0.5 * Math.min(1, naBorda(this.ilha, q[k].x, -q[k].z).d / 0.22)) : 1); a.p.push(...q[k].toArray()); a.u.push(q[k].x * 0.7, q[k].z * 0.7); a.c.push(l, l, l); } }
  }
/** A forração (REGRAS.md, 27/12): terra úmida com casca e folha seca, seixos na beirada, hera que passa da borda e as moitas em três alturas. A terra nunca fica pelada como um tapete. */
  /** a altura do piso em volta (m de onde a sala começa); sem ela, nada passa da borda */ piso?: (s: number) => number;
  private forrar() { const c = this.ilha; if (!c) return; let k = 0; const chao = (x: number, z: number) => (dentroDe(c, x, -z) ? this.terraEm(x, z) : null);
    for (let i = 0; i < c.length; i++) { const [ax, as] = c[i], [bx, bs] = c[(i + 1) % c.length], L = Math.hypot(bx - ax, bs - as); if (L < 1e-3) continue; const n = [-(bs - as) / L, (bx - ax) / L], lado = dentroDe(c, (ax + bx) / 2 + n[0] * 0.02, (as + bs) / 2 + n[1] * 0.02) ? 1 : -1, em = (q: number, d: number): [number, number] => [ax + ((bx - ax) * q) / L + n[0] * lado * d, -(as + ((bs - as) * q) / L + n[1] * lado * d)];
      for (let q = this.r(0, 0.3); q < L; q += this.r(0.2, 0.46)) { k++; const [x, z] = em(q, this.r(0.1, 0.62)), y = chao(x, z); if (y === null) continue; this.rasteira(x, z, k); if (k % 5 === 0 && this.livre(x, z, 0.1)) this.moita(x, y, z, k / 5, 0.38, 0.62); }
      for (let q = this.r(0, 0.2); q < L; q += this.r(0.1, 0.5)) { const [x, z] = em(q, this.r(0.05, 0.3)), y = chao(x, z); if (y !== null) this.seixo(x, y, z, this.r(0.022, 0.07)); }
      for (let q = this.r(0, 1.4); q < L; q += this.r(0.9, 2.2)) this.hera((d, w) => em(q + w, d), chao, -as); }
    // o miolo: moitas onde ainda não há planta, folhas caídas e pedrinhas espalhadas
    const X = c.map((e) => e[0]), Z = c.map((e) => -e[1]), [x0, x1, z0, z1] = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], area = (x1 - x0) * (z1 - z0);
    for (let i = 0; i < area * 13; i++) { const x = this.r(x0, x1), z = this.r(z0, z1), y = chao(x, z); if (y === null) continue; if (i % 3 === 0) this.seca(x, z, chao); if (i % 11 === 0) this.seixo(x, y, z, this.r(0.02, 0.05)); if (i % 4 === 1) this.rasteira(x, z, i); if (this.livre(x, z, 0.16)) { this.moita(x, y, z, i, 0.5, 0.95); this.ocupa(x, z, 0.24); } }
    // umas poucas folhas que o vento levou para o piso
    if (this.piso) for (let i = 0; i < c.length; i += 3) { const e = c[i], x = e[0] + this.r(-0.5, 0.5), z = -e[1] + this.r(-0.5, 0.5), b = naBorda(c, x, -z); if (!dentroDe(c, x, -z) && b.d > 0.14 && b.d < 0.6) { const y = this.piso(-z) + 0.006; this.seca(x, z, () => y, 0.04, 0.062); } }
  }
  /** Moita baixa do miolo: folhagens, capim e samambaia que se revezam. */
  private moita(x: number, y: number, z: number, i: number, a: number, b: number) { const e = ([null, "folhagem-azul", "capim-alto", null, "lavanda", "folhagem-clara", null, "capim-alto", null, "samambaia-larga", "capim-alto"] as const)[Math.floor(i) % 11], t = this.r(a, b); if (e) this.pes.push({ e, p: [x, y, z], t }); else this.frondes(x, y - 0.03, z, 0.62 * t + 0.08, 10, 3); }
  /** Folhinhas rasteiras. */
  private rasteira(x: number, z: number, k: number) { const t = this.r(0.82, 1.1), tom: V3 = [[0.66, 0.78, 0.5], [0.8, 0.86, 0.56], [0.56, 0.7, 0.5]][k % 3].map((e) => e * t) as V3, R = this.r(0.07, 0.2);
    for (let j = 0; j < 6; j++) { const a = j * 2.4, e = R * Math.sqrt((j + 0.4) / 6), X = x + Math.cos(a) * e, Z = z + Math.sin(a) * e, h = this.terraEm(X, Z); if (h !== null) this.folha(new THREE.Vector3(X, h + 0.015 + 0.03 * this.sorte(), Z), new THREE.Vector3(Math.cos(a) * 0.55, 1, Math.sin(a) * 0.55).normalize(), this.r(0.045, 0.085), 1, tom, 0.36); } }
  /** Quadradinho da folha de desenhos: os quatro cantos, o pedaço do desenho e a luz. */
  private retalho(q: THREE.Vector3[], [u0, v0, u1, v1]: [number, number, number, number], l: number) { const [x0, x1, z0, z1] = this.cerca; if (q.some((e) => e.x < x0 || e.x > x1 || e.z < z0 || e.z > z1)) return; for (const i of [0, 1, 2, 0, 2, 3]) { this.planta.p.push(...q[i].toArray()); this.planta.u.push(i === 1 || i === 2 ? u1 : u0, i > 1 ? v1 : v0); this.planta.c.push(l, l, l); } }
  /** Folha seca deitada, meio levantada numa ponta. */
  private seca(x: number, z: number, chao: (x: number, z: number) => number | null, a = 0.035, b = 0.062) { const g = this.r(0, 6.28), s = this.r(a, b), k = Math.floor(this.sorte() * 4), C = Math.cos(g), D = Math.sin(g), q: THREE.Vector3[] = []; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = x + (C * i - D * j) * s, Z = z + (D * i + C * j) * s, h = chao(X, Z); if (h === null) return; q.push(new THREE.Vector3(X, h + 0.008 + (j > 0 ? s * 0.22 : 0), Z)); } this.retalho(q, [0.002, 0.5 - (k + 1) / 8 + 0.002, 0.14, 0.5 - k / 8 - 0.002], this.r(0.95, 1.5)); }
  /** Pedrinha de rio meio enterrada. */
  private seixo(x: number, y: number, z: number, r: number) { const g = new THREE.IcosahedronGeometry(1, 1), P = g.getAttribute("position"), a = this.pedra, e = [r * this.r(0.9, 1.5), r * this.r(0.5, 0.75), r], gi = this.r(0, 6.28), C = Math.cos(gi), D = Math.sin(gi), t = this.r(0.34, 0.72), q = this.r(0, 0.16);
    for (let i = 0; i < P.count; i++) { const f = i - (i % 3); if (P.getY(f) + P.getY(f + 1) + P.getY(f + 2) < -0.9) continue; /* o que está enterrado não se desenha */ const v = new THREE.Vector3().fromBufferAttribute(P, i), l = (0.4 + 0.75 * Math.max(0, v.dot(SOL))) * (v.y < 0 ? 0.6 : 1) * t; a.p.push(x + (v.x * e[0] * C - v.z * e[2] * D), y + v.y * e[1], z + (v.x * e[0] * D + v.z * e[2] * C)); a.n.push(v.x, v.y, v.z); a.u.push(v.x, v.z); a.c.push(l * 1.5, l * (1.5 - q), l * (1.5 - q * 2)); } }
  /** Hera: sai da terra, passa por cima da borda e descansa a ponta no piso. ponto(d, w): d para dentro, w ao longo da borda. */
  private hera(ponto: (d: number, w: number) => [number, number], chao: (x: number, z: number) => number | null, _z: number) { const raiz = ponto(0.12, 0); if (!this.piso || chao(...raiz) === null) return; const n = 3 + Math.floor(this.r(0, 4));
    for (let i = 0; i < n; i++) { const w0 = this.r(-0.3, 0.3), abre = this.r(-0.28, 0.28), sai = this.r(0.1, 0.34), L = 0.34 + sai, larg = L * 0.2, l = this.r(0.72, 1.05), pts: THREE.Vector3[] = []; let falta = false;
      for (let k = 0; k <= 6; k++) { const t = k / 6, d = 0.34 - L * t, [x, z] = ponto(d, w0 + abre * t), p = this.piso(-z), h = d > 0.03 ? chao(x, z) : p; if (h === null) { falta = true; break; } pts.push(new THREE.Vector3(x, Math.max(h, d > 0.03 && d < 0.14 ? p : -1e9) + (k === 0 ? 0 : k === 6 ? 0.012 : d > 0.03 ? 0.05 : 0.02 + 0.055 * Math.max(0, 1 + d / 0.12)), z)); }
      if (falta) continue; const lado = pts[6].clone().sub(pts[0]).setY(0).normalize(), s = new THREE.Vector3(-lado.z, 0, lado.x).multiplyScalar(larg);
      for (let k = 0; k < 6; k++) { const A = pts[k], B = pts[k + 1]; this.retalho([A.clone().sub(s), A.clone().add(s), B.clone().add(s), B.clone().sub(s)], [0.357, 0.497 - (0.494 * k) / 6, 0.499, 0.497 - (0.494 * (k + 1)) / 6], l * (k ? 1 : 0.7)); } } }
  montar(g: THREE.Object3D, mats: Record<string, unknown>) { this.forrar();
    if (this.pes.length) { const m = new THREE.Group(); void plantarPes(m, this.pes, sorteio(this.pes.length * 7 + 3), this.terraEm).then(() => g.add(m)); g.userData.mudas = m.userData.mudas; }
    for (const [nome, a] of [["planta", this.planta], ["pedraDoJardim", this.pedra], ["musgo", this.musgo]] as const) { if (!a.p.length) continue; const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(a.p, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(a.u, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(a.c, 3)); if ("n" in a) geo.setAttribute("lado", new THREE.Float32BufferAttribute(a.n, 3)); const m = new THREE.Mesh(geo, mats[nome] as THREE.Material); m.name = `jardim-${nome}`; g.add(m); }
  }
}
/** O cartão de folhas visto quase de lado vira uma risca de pontinhos soltos: ali ele se desfaz (só as folhas da árvore, canto de cima, à direita, do desenho). E a brisa: folha e ramo se mexem de leve; tronco e folha caída, não. */
export function folhaDeLado(m: THREE.MeshBasicMaterial) {
  m.onBeforeCompile = (s) => { s.uniforms.vento = VENTO; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float vento; varying vec3 vDaVista;").replace("#include <begin_vertex>", "#include <begin_vertex>\nif (!(uv.x > 0.5 && uv.y < 0.5) && !(uv.x < 0.145 && uv.y < 0.5)) { float q = uv.y < 0.5 ? (uv.x > 0.353 ? 0.2 : uv.y * 2.0) : 1.0; transformed += q * vec3(0.014, 0.006, 0.011) * sin(vento * vec3(1.3, 1.9, 1.1) + position.zxy * vec3(1.7, 2.3, 1.9)); }").replace("#include <project_vertex>", "#include <project_vertex>\nvDaVista = mvPosition.xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vDaVista;").replace("#include <alphatest_fragment>", "if (vMapUv.x > 0.5 && vMapUv.y > 0.5) diffuseColor.a *= smoothstep(0.1, 0.32, abs(dot(normalize(cross(dFdx(vDaVista), dFdy(vDaVista))), normalize(vDaVista))));\n#include <alphatest_fragment>"); }; m.customProgramCacheKey = () => "folhaDeLado2"; return m;
}
/** O chão do jardim: terra úmida com casca e gravetos, e o musgo em manchas de beirada irregular por cima. */
export function terraComMusgo(m: THREE.MeshBasicMaterial, terra: THREE.Texture) {
  (m as unknown as { terra: THREE.Texture }).terra = terra; // à vista de quem baixa as fotos antes de abrir a sala
  m.onBeforeCompile = (s) => { s.uniforms.terra = { value: terra }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOnde;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOnde = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D terra; varying vec3 vOnde;").replace("#include <map_fragment>", `vec2 q = vOnde.xz; vec3 musgo = texture2D(map, vMapUv).rgb, chao = texture2D(terra, q * 0.62).rgb, longe = texture2D(terra, q.yx * 0.17 + 0.3).rgb;
      float n = sin(q.x * 1.9 + 1.4 * sin(q.y * 1.3)) * 0.5 + sin(q.y * 2.7 + q.x * 1.1) * 0.3 + sin(q.x * 6.1 - q.y * 5.3) * 0.12, g = dot(musgo, vec3(0.333));
      float onde = smoothstep(0.28, 0.5, n * 0.5 + 0.34 + (g - 0.25) * 1.3); chao *= 0.72 + 1.5 * dot(longe, vec3(0.333)); diffuseColor.rgb *= mix(chao * vec3(1.0, 0.92, 0.84), musgo, onde);`); };
  m.customProgramCacheKey = () => "terra-com-musgo"; return m;
}
/** A foto da pedra envolve pelos três lados (nunca estica), com o mesmo grão repetido miúdo para quem chega perto. */
export function pedraInteira(m: THREE.MeshBasicMaterial) {
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 lado; varying vec3 vLado, vOnde;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLado = lado; vOnde = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLado, vOnde;").replace("#include <map_pars_fragment>", "#include <map_pars_fragment>\nvec3 tresLados(vec3 p, vec3 w) { return texture2D(map, p.zy).rgb * w.x + texture2D(map, p.xz).rgb * w.y + texture2D(map, p.xy).rgb * w.z; }")
      .replace("#include <map_fragment>", "vec3 w = pow(abs(normalize(vLado)), vec3(5.0)); w /= w.x + w.y + w.z; vec3 grao = tresLados(vOnde * 0.95, w), miudo = tresLados(vOnde.zxy * 3.1 + 0.37, w.zxy); float g = dot(miudo, vec3(0.333)); diffuseColor.rgb *= grao * mix(1.0, 0.45 + 1.9 * g, 0.7) * 1.12;"); };
  m.customProgramCacheKey = () => "pedra-inteira"; return m;
}
/** O canteiro quadrado em volta de uma árvore, com o mesmo chão, seixos, hera e moitas dos jardins do Civil. meio: metade do vão de terra; topo: a altura da borda de pedra. */
export async function canteiroDaArvore(g: THREE.Object3D, meio: number, terra: number, topo: number, plantas: readonly [Especie, number, number, number, Pe["cores"]?][], semente: number) {
  const foto = async (url: string) => { const t = await new THREE.TextureLoader().loadAsync(url); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const [folhas, pedra, musgo, chao] = await Promise.all(["civil/jardim.webp", "civil/rocha-liquen.jpg", "civil/musgo.jpg", "civil/terra.jpg"].map((f) => foto(`/galerias/salas/${f}`))), o = { vertexColors: true, fog: false };
  const j = new Jardineiro(sorteio(semente)); j.ilha = [[-meio, -meio], [meio, -meio], [meio, meio], [-meio, meio]]; j.piso = () => topo; j.ocupa(0, 0, 0.3); j.monte([0, terra - 0.03, 0], meio * 1.7, meio * 1.7, 0.13, 32, 10); for (const [e, x, z, t, cores] of plantas) j.muda(e, [x, terra, z], t, cores);
  j.montar(g, { planta: folhaDeLado(new THREE.MeshBasicMaterial({ ...o, map: folhas, alphaTest: 0.42, side: THREE.DoubleSide })), pedraDoJardim: pedraInteira(new THREE.MeshBasicMaterial({ ...o, map: pedra })), musgo: terraComMusgo(new THREE.MeshBasicMaterial({ ...o, map: musgo }), chao) });
}
