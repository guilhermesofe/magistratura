import { describe, expect, it } from "vitest";
import { aguaLivre, Nado, PASSO, temAgua } from "./patos";
const sorte = (s = 7) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
/** um lago em L, com uma ilhota no meio e uma poça separada */
const casas: [number, number][] = []; for (let i = 0; i < 22; i++) for (let j = 0; j < 14; j++) if ((i < 9 || j < 8) && !(i > 3 && i < 6 && j > 3 && j < 6)) casas.push([i, j]); casas.push([40, 40], [41, 40], [40, 41]);
describe("patos", () => {
  it("o lago é um pedaço só, com folga das beiras; poça pequena não tem pato", () => { const l = aguaLivre(-0.13, casas)!; expect(temAgua(l, 40 * PASSO, 40 * PASSO)).toBe(false); expect(temAgua(l, 0, 0)).toBe(false); expect(temAgua(l, 2 * PASSO, 2 * PASSO)).toBe(true); expect(aguaLivre(0, casas.slice(-3))).toBeNull(); });
  it("nadam pelo lago todo, comem, nunca saem da água nem batem um no outro", () => { const l = aguaLivre(0, casas)!, ac = sorte(), b: Nado[] = []; for (let k = 0; k < 3; k++) new Nado(l, ac, b); let come = 0, perto = 9, muda = 0; const visto = new Set<string>();
    for (let t = 0; t < 400; t += 1 / 30) for (const p of b) { const a = [p.x, p.z]; p.anda(1 / 30, { x: 50, z: 50 }); muda = Math.max(muda, Math.hypot(p.x - a[0], p.z - a[1])); expect(temAgua(l, p.x, p.z)).toBe(true); if (p.mergulho > 0.9) come++; visto.add(`${Math.round(p.x)},${Math.round(p.z)}`); for (const o of b) if (o !== p) perto = Math.min(perto, Math.hypot(o.x - p.x, o.z - p.z)); }
    expect(come).toBeGreaterThan(200); expect(visto.size).toBeGreaterThan(9); expect(perto).toBeGreaterThan(0.4); expect(muda).toBeLessThan(0.012); });
  it("vêm para perto de quem chega à beira", () => { const l = aguaLivre(0, casas)!, media = (olho: { x: number; z: number }) => { const ac = sorte(3), b: Nado[] = []; new Nado(l, ac, b); let s = 0, n = 0; for (let t = 0; t < 300; t += 1 / 30) { b[0].anda(1 / 30, olho); if (t > 40) { s += Math.hypot(b[0].x - 6, b[0].z - 1); n++; } } return s / n; }; expect(media({ x: 6.6, z: 1 })).toBeLessThan(media({ x: 99, z: 99 }) - 0.5); });
});
