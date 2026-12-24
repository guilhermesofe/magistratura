import { describe, expect, it } from "vitest";
import { faseDoAno, focoEnam, mesDoAno, pesos, primeiroSabado, ritmoNecessario } from "./cronograma";

describe("cronograma do sucesso", () => {
  it("meses e fases", () => {
    expect(mesDoAno("2026-12-19")).toBe(1);
    expect(mesDoAno("2027-04-18")).toBe(4);
    expect(mesDoAno("2027-04-19")).toBe(5);
    expect(faseDoAno("2027-01-01").id).toBe("base");
    expect(faseDoAno("2027-06-01").id).toBe("cobertura");
    expect(faseDoAno("2027-10-01").id).toBe("consolidacao");
    expect(faseDoAno("2027-12-01").id).toBe("reta");
  });
  it("1º sábado do mês", () => {
    expect(primeiroSabado("2026-12-05")).toBe(true);
    expect(primeiroSabado("2026-12-12")).toBe(false);
  });
  it("foco ENAM 6 semanas antes", () => {
    expect(focoEnam("2027-04-01", ["2027-05-01"])).toBe(true);
    expect(focoEnam("2027-02-01", ["2027-05-01"])).toBe(false);
  });
  it("pesos pelo desempenho", () => {
    expect(pesos([{ materia: "Penal", feitas: 10, acertos: 4 }, { materia: "Civil", feitas: 10, acertos: 9 }])).toEqual({ Penal: 2, Civil: 0.75 });
  });
  it("ritmo: por semana e saldo desde o recomeço", () => {
    const r = ritmoNecessario(152, "2026-12-24", 0); // 5 de 243 dias: 3 aulas já deveriam estar feitas
    expect(r.fimCobertura).toBe("2027-08-19");
    expect(r.porSemana).toBeCloseTo(4.47, 1);
    expect(r.saldo).toBe(-3);
    expect(ritmoNecessario(145, "2026-12-24", 7).saldo).toBe(4);
    expect(ritmoNecessario(152, "2026-12-19", 0).saldo).toBe(0);
  });
});
