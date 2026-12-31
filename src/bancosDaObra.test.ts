import { describe, expect, it } from "vitest";
import { bancosDasObras, distanciaDaObra } from "./bancos";

describe("um banco no meio de cada obra", () => {
  const sala = (x: number, z: number) => Math.abs(x) < 7 && z < 0 && z > -20;
  const obra = (z: number, larg = 1.2, alto = 1.5, x = -6.9) => ({ x, z, nx: x < 0 ? 1 : -1, nz: 0, y: 0, larg, alto, meio: 1.6 });
  it("fica exatamente no meio, virado para ela", () => {
    const [b] = bancosDasObras([obra(-5)], "moderno", sala);
    expect(b.z).toBe(-5); expect(b.olha).toEqual([-1, -0]); expect(b.w).toBeLessThan(b.d);
  });
  it("quanto maior a peça, mais longe", () => {
    expect(distanciaDaObra({ larg: 6, alto: 2 })).toBeGreaterThan(distanciaDaObra({ larg: 2.5, alto: 3.4 }));
    const [b] = bancosDasObras([obra(-5, 6, 2)], "moderno", sala);
    expect(b.x - -6.9).toBeCloseTo(5.1);
  });
  it("para caber muda só a distância; sem lugar, fica sem banco", () => {
    const [b] = bancosDasObras([obra(-5, 6, 2)], "moderno", (x, z) => x < -3 && sala(x, z));
    expect(b.z).toBe(-5); expect(b.x).toBeLessThan(-3);
    expect(bancosDasObras([obra(-5)], "moderno", () => false)).toEqual([]);
  });
});
