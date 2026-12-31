// Onde dá para sentar (usuário, 31/12: "permitir que eu sente nos bancos das galerias, onde tiver bancos"). Clique no banco: senta; W A S D: levanta.
import { BANCOS_CREP, bancosDoJardim } from "./salasNogueira";
import { BANCO as BANCO_TRIB } from "./salasTributario";
import { BANCOS as BANCOS_CIVIL1 } from "./salaCivil1";
import { BANCO as BANCO_CIVIL2 } from "./salaCivil2";
/** x, z: o meio; w, d: largura (x) e comprimento (z); y: o piso; h: altura do assento; olha: para onde vira quem senta (sem isto, para o lado de onde veio). */
export type Assento = { x: number; z: number; w: number; d: number; y: number; h: number; olha?: [number, number]; /** o meio da peça que se olha sentado (altura, no sistema da sala) e a distância */ mira?: number; longe?: number };
export function assentosDe(est: string, L: number, C: number): Assento[] {
  if (est === "crepusculo") return BANCOS_CREP.map(([x, z]) => ({ x, z, w: 2.04, d: 0.48, y: 0, h: 0.48 }));
  if (est === "jardim") return bancosDoJardim().map(([x, z]) => ({ x, z, w: 0.77, d: 1.8, y: -0.05, h: 0.42, olha: [-1, 0] })); // encosto na balaustrada: quem senta olha a casa
  if (est === "fortaleza") return [{ ...BANCO_TRIB, y: 0 }];
  if (est === "nascimento") return BANCOS_CIVIL1.map((b) => ({ ...b, y: 0, h: 0.46 }));
  if (est === "capacidade") return [{ ...BANCO_CIVIL2, h: 0.46 }];
  if (est === "vidro") { const l: Assento[] = []; for (let z = -4; z > -C + 3; z -= 8) l.push({ x: L / 2 - 0.65, z, w: 0.5, d: 1.8, y: 0, h: 0.42, olha: [-1, 0] }); return l; }
  return [];
}
/** Os bancos de frente para as obras (usuário, 31/12): o modelo segue o estilo da sala. comp x fundo x h: medidas (m) do .glb de scripts/bancos-da-obra.py. */
export const DA_OBRA = { granito: { comp: 1.5, fundo: 0.53, h: 0.45 }, concreto: { comp: 1.6, fundo: 0.56, h: 0.45 }, classico: { comp: 1.1, fundo: 0.64, h: 0.5 }, moderno: { comp: 1.5, fundo: 0.64, h: 0.45 } };
/** O do jardim (ferro e madeira, com encosto) fica em jardimClassico.ts. */
export type ModeloDeBanco = keyof typeof DA_OBRA;
/** O meio de uma obra (ou de um mapa inteiro): onde está (x, z), para onde olha (n), o piso diante dela, a largura, a altura e a altura do meio. */
export type ObraDeFrente = { x: number; z: number; nx: number; nz: number; y: number; larg: number; alto: number; meio: number };
/** A que distância se vê a peça inteira sentado (olhando para o meio dela): quanto maior, mais longe. */
export const distanciaDaObra = (o: Pick<ObraDeFrente, "larg" | "alto">) => Math.min(7, Math.max(1.8, o.larg * 0.85, o.alto * 0.95));
/** Três ou mais peças juntas na mesma parede não pedem um banco cada (usuário, 31/12: "não precisa colocar 3, pode colocar 2"): viram metade de grupos vizinhos, o mais parelhos que der, e cada grupo conta como uma peça só. */
export function juntarVizinhas(obras: ObraDeFrente[]): ObraDeFrente[] {
  const ao = (o: ObraDeFrente) => o.z * o.nx - o.x * o.nz /* ao longo da parede */, fundo = (o: ObraDeFrente) => o.x * o.nx + o.z * o.nz, parede = (o: ObraDeFrente) => `${Math.round(o.nx * 4)},${Math.round(o.nz * 4)}`;
  const um = (g: ObraDeFrente[]): ObraDeFrente => { if (g.length === 1) return g[0]; const [{ nx, nz, y }] = g, a = Math.min(...g.map((o) => ao(o) - o.larg / 2)), b = Math.max(...g.map((o) => ao(o) + o.larg / 2)), t = (a + b) / 2, f = g.reduce((s, o) => s + fundo(o), 0) / g.length;
    return { x: f * nx - t * nz, z: f * nz + t * nx, nx, nz, y, larg: b - a, alto: Math.max(...g.map((o) => o.alto)), meio: g.reduce((s, o) => s + o.meio, 0) / g.length }; };
  const filas: ObraDeFrente[][] = [];
  for (const o of [...obras].sort((a, b) => parede(a).localeCompare(parede(b)) || ao(a) - ao(b))) { const f = filas[filas.length - 1], u = f?.[f.length - 1];
    if (u && parede(u) === parede(o) && Math.abs(fundo(u) - fundo(o)) < 1.5 && Math.abs(u.y - o.y) < 0.05 && ao(o) - o.larg / 2 - (ao(u) + u.larg / 2) < 1.2) f.push(o); else filas.push([o]); }
  return filas.flatMap((f) => { if (f.length < 3) return f; const n = Math.ceil(f.length / 2);
    const parte = (de: number, k: number): { pior: number; grupos: ObraDeFrente[][] } => { if (k === 1) { const g = f.slice(de); return { pior: um(g).larg, grupos: [g] }; } let m = { pior: Infinity, grupos: [] as ObraDeFrente[][] };
      for (let ate = de + 1; ate <= f.length - k + 1; ate++) { const g = f.slice(de, ate), r = parte(ate, k - 1), pior = Math.max(um(g).larg, r.pior); if (pior < m.pior) m = { pior, grupos: [g, ...r.grupos] }; } return m; };
    return parte(0, n).grupos.map(um); });
}
/** Um banco exatamente no meio de cada peça (usuário, 31/12), na distância que mostra ela toda; só muda a distância para caber, nunca vai para o lado. As maiores escolhem primeiro. */
export function bancosDasObras(obras: ObraDeFrente[], m: ModeloDeBanco, cabe: (x: number, z: number, meiaL: number, meioF: number, y: number) => boolean, jaHa: Assento[] = []) {
  const { comp, fundo, h } = DA_OBRA[m], postos: (Assento & { giro: number })[] = [];
  for (const o of juntarVizinhas(obras).sort((a, b) => b.larg * b.alto - a.larg * a.alto)) {
    const ideal = distanciaDaObra(o), tentar = [ideal];
    for (let k = 1; k <= 12; k++) tentar.push(ideal + 0.25 * k); // primeiro mais para trás (passa do pedestal), que continua mostrando tudo
    for (let k = 1; ideal - 0.25 * k >= 1.4; k++) tentar.push(ideal - 0.25 * k);
    for (const d of tentar) {
      const x = o.x + o.nx * d, z = o.z + o.nz * d, emX = Math.abs(o.nz) >= Math.abs(o.nx), w = emX ? comp : fundo, p = emX ? fundo : comp;
      if ([...jaHa, ...postos].some((q) => Math.abs(q.x - x) < (q.w + w) / 2 + 0.55 && Math.abs(q.z - z) < (q.d + p) / 2 + 0.55) || !cabe(x, z, w / 2, p / 2, o.y)) continue;
      postos.push({ x, z, w, d: p, y: o.y, h, olha: [-o.nx, -o.nz], giro: Math.atan2(o.nx, o.nz), mira: o.meio, longe: d }); break;
    }
  }
  return postos;
}
/** O banco que o raio encontra primeiro (contas no sistema da sala) e a que distância. */
export function bancoNoRaio(l: Assento[], o: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }): { a: Assento; t: number } | null {
  let m: { a: Assento; t: number } | null = null;
  for (const a of l) { let t0 = 0, t1 = 1e9; for (const [p, v, lo, hi] of [[o.x, d.x, a.x - a.w / 2, a.x + a.w / 2], [o.y, d.y, a.y, a.y + a.h + 0.03], [o.z, d.z, a.z - a.d / 2, a.z + a.d / 2]]) { if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) t1 = -1; continue; } const x = (lo - p) / v, y = (hi - p) / v; t0 = Math.max(t0, Math.min(x, y)); t1 = Math.min(t1, Math.max(x, y)); } if (t0 <= t1 && t0 < (m?.t ?? 1e9)) m = { a, t: t0 }; }
  return m;
}
/** Quem senta vira para o lado aberto do banco: o que está escrito nele, ou de onde a pessoa veio. */
export function ladoDeSentar(a: Assento, x: number, z: number): [number, number] { return a.olha ?? (a.w < a.d ? [x < a.x ? -1 : 1, 0] : [0, z < a.z ? -1 : 1]); }
