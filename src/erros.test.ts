import { describe, expect, it } from "vitest";
import { aposRever, novosRestantes, primeiraRevisao, viraCartao } from "./erros";

describe("caderno de erros", () => {
  it("primeira revisão no dia seguinte", () => {
    expect(primeiraRevisao("2026-12-03")).toBe("2026-12-04");
  });
  it("lembrou: 1 → 7 → 30 dias → fixado", () => {
    expect(aposRever(0, true, "2026-12-04")).toEqual({ etapa: 1, proxima: "2026-12-11" });
    expect(aposRever(1, true, "2026-12-11")).toEqual({ etapa: 2, proxima: "2027-01-10" });
    expect(aposRever(2, true, "2027-01-10")).toEqual({ etapa: 3, proxima: null });
  });
  it("esqueceu: volta ao começo, revê amanhã", () => {
    expect(aposRever(2, false, "2026-12-31")).toEqual({ etapa: 0, proxima: "2027-01-01" });
  });
  it("limite de 5 novos por dia", () => {
    expect(novosRestantes(0)).toBe(5);
    expect(novosRestantes(5)).toBe(0);
    expect(novosRestantes(7)).toBe(0);
  });
  it("só erro de regra vira cartão", () => {
    expect(viraCartao("regra")).toBe(true);
    expect(viraCartao("atencao")).toBe(false);
  });
});
