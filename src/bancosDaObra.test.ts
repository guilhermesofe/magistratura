import { describe, expect, it } from "vitest";
import { bancosDasObras } from "./bancos";

describe("um banco de frente para cada obra", () => {
  const sala = (x: number, z: number) => Math.abs(x) < 3.5 && z < 0 && z > -20;
  it("fica diante da obra, virado para ela", () => {
    const [b] = bancosDasObras([{ x: -3.4, z: -5, nx: 1, nz: 0, y: 0 }], "moderno", sala);
    expect(b.x).toBeCloseTo(-1.1); expect(b.z).toBe(-5); expect(b.olha).toEqual([-1, -0]); expect(b.w).toBeLessThan(b.d);
  });
  it("sem lugar, a obra fica sem banco; dois bancos não se encostam", () => {
    expect(bancosDasObras([{ x: -3.4, z: -5, nx: 1, nz: 0, y: 0 }], "moderno", () => false)).toEqual([]);
    const l = bancosDasObras([{ x: -3.4, z: -5, nx: 1, nz: 0, y: 0 }, { x: 3.4, z: -5, nx: -1, nz: 0, y: 0 }], "moderno", sala);
    for (const a of l) for (const c of l) if (a !== c) expect(Math.abs(a.x - c.x)).toBeGreaterThanOrEqual((a.w + c.w) / 2 + 0.9);
  });
});
