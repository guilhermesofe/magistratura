import { describe, expect, it } from "vitest";
import { casaDoDia, MENSAL, TRIMESTRAL } from "./casa";

describe("casaDoDia", () => {
  it("quinta comum: Jimmy + roupa de cama", () => {
    const l = casaDoDia("2026-12-03");
    expect(l[0]).toMatch(/Jimmy/);
    expect(l[1]).toBe("Trocar roupa de cama e toalhas");
  });
  it("quinzenal só em semanas alternadas", () => {
    const a = casaDoDia("2026-12-07").length, b = casaDoDia("2026-12-14").length;
    expect(Math.abs(a - b)).toBe(1);
  });
  it("1º sábado de janeiro traz mês, trimestre e ano", () => {
    const l = casaDoDia("2027-01-02");
    expect(l).toEqual(expect.arrayContaining([...MENSAL, ...TRIMESTRAL, "Jimmy: vacinas"]));
  });
  it("2º sábado não traz o mensal", () => {
    expect(casaDoDia("2026-12-12")).not.toContain(MENSAL[0]);
  });
});
