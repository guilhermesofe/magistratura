import { describe, expect, it } from "vitest";
import { cenario, confereDias, fmt, partes } from "./dosimetria";

describe("dosimetria", () => {
  it("formata meses em anos, meses e dias", () => {
    expect(fmt(63)).toBe("5 anos, 3 meses");
    expect(partes(10.5)).toEqual({ anos: 0, meses: 10, dias: 15 });
  });
  it("atenuante não leva abaixo do mínimo e fases ficam coerentes", () => {
    for (let k = 0; k < 200; k++) {
      const c = cenario(6);
      expect(c.base).toBeGreaterThanOrEqual(c.crime.min);
      if (c.atenuante && !c.agravante) expect(c.intermediaria).toBeGreaterThanOrEqual(c.crime.min);
      expect(c.definitiva).toBeGreaterThan(0);
    }
  });
  it("roubo, 2 negativas, reincidente, arma de fogo", () => {
    // base = 48 + 2*72/8 = 66 meses; +1/6 = 77; +2/3 = 128,33 meses = 10 anos, 8 meses e 10 dias
    expect(confereDias(10, 8, 10, (48 + 18) * (7 / 6) * (5 / 3))).toBe(true);
  });
});
