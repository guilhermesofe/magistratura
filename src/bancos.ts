// Onde dá para sentar (usuário, 31/12: "permitir que eu sente nos bancos das galerias, onde tiver bancos"). Clique no banco: senta; W A S D: levanta.
import { BANCOS_CREP, bancosDoJardim } from "./salasNogueira";
import { BANCO as BANCO_TRIB } from "./salasTributario";
import { BANCOS as BANCOS_CIVIL1 } from "./salaCivil1";
import { BANCO as BANCO_CIVIL2 } from "./salaCivil2";
/** x, z: o meio; w, d: largura (x) e comprimento (z); y: o piso; h: altura do assento; olha: para onde vira quem senta (sem isto, para o lado de onde veio). */
export type Assento = { x: number; z: number; w: number; d: number; y: number; h: number; olha?: [number, number] };
export function assentosDe(est: string, L: number, C: number): Assento[] {
  if (est === "crepusculo") return BANCOS_CREP.map(([x, z]) => ({ x, z, w: 2.04, d: 0.48, y: 0, h: 0.48 }));
  if (est === "jardim") return bancosDoJardim().map(([x, z]) => ({ x, z, w: 0.5, d: 1.7, y: -0.05, h: 0.49, olha: [1, 0] })); // de frente para o jardim, por cima da balaustrada
  if (est === "fortaleza") return [{ ...BANCO_TRIB, y: 0 }];
  if (est === "nascimento") return BANCOS_CIVIL1.map((b) => ({ ...b, y: 0, h: 0.46 }));
  if (est === "capacidade") return [{ ...BANCO_CIVIL2, h: 0.46 }];
  if (est === "vidro") { const l: Assento[] = []; for (let z = -4; z > -C + 3; z -= 8) l.push({ x: L / 2 - 0.65, z, w: 0.5, d: 1.8, y: 0, h: 0.42, olha: [-1, 0] }); return l; }
  return [];
}
/** O banco que o raio encontra primeiro (contas no sistema da sala) e a que distância. */
export function bancoNoRaio(l: Assento[], o: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }): { a: Assento; t: number } | null {
  let m: { a: Assento; t: number } | null = null;
  for (const a of l) { let t0 = 0, t1 = 1e9; for (const [p, v, lo, hi] of [[o.x, d.x, a.x - a.w / 2, a.x + a.w / 2], [o.y, d.y, a.y, a.y + a.h + 0.03], [o.z, d.z, a.z - a.d / 2, a.z + a.d / 2]]) { if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) t1 = -1; continue; } const x = (lo - p) / v, y = (hi - p) / v; t0 = Math.max(t0, Math.min(x, y)); t1 = Math.min(t1, Math.max(x, y)); } if (t0 <= t1 && t0 < (m?.t ?? 1e9)) m = { a, t: t0 }; }
  return m;
}
/** Quem senta vira para o lado aberto do banco: o que está escrito nele, ou de onde a pessoa veio. */
export function ladoDeSentar(a: Assento, x: number, z: number): [number, number] { return a.olha ?? (a.w < a.d ? [x < a.x ? -1 : 1, 0] : [0, z < a.z ? -1 : 1]); }
