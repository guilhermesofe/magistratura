import { describe, expect, it } from "vitest";
import { calcularRitmo, formatarHoras, horasEstimadas } from "./ritmo";

const base = { fim: "2027-05-25", base: "2026-12-02", horasBase: 343, horasRestantes: 343, velocidade: 1.5 };

describe("ritmo até o fim do G7", () => {
  it("no dia do levantamento: ~25 semanas, ~9h por semana em 1,5x", () => {
    const r = calcularRitmo(base, "2026-12-02");
    expect(r.semanas).toBe(25);
    expect(r.porSemana).toBeCloseTo(343 / 1.5 / 25, 5);
    expect(r.folga).toBeCloseTo(0, 5);
  });
  it("sem assistir nada por 4 semanas fica atrasado", () => {
    const r = calcularRitmo(base, "2026-12-30");
    expect(r.folga).toBeLessThan(0);
    expect(r.porSemana).toBeGreaterThan(343 / 1.5 / 25);
  });
  it("adiantado quando faltam menos horas que o esperado", () => {
    expect(calcularRitmo({ ...base, horasRestantes: 300 }, "2026-12-09").folga).toBeGreaterThan(0);
  });
  it("formata horas", () => {
    expect(formatarHoras(0.75)).toBe("45 min");
    expect(formatarHoras(9.15)).toBe("9h09");
    expect(formatarHoras(2)).toBe("2h");
  });
});

describe("prazo que estica até o limite", () => {
  const c = { fim: "2027-11-30", base: "2026-12-04", horasBase: 398, horasRestantes: 398, velocidade: 1, limite: "2028-03-22" };
  it("no ritmo: mira o fim planejado", () => {
    const r = calcularRitmo(c, "2026-12-06");
    expect(r.prazo).toBe("2027-11-30"); expect(r.ajustado).toBe(false);
  });
  it("atrasado: empurra o prazo e mantém a semana", () => {
    const r = calcularRitmo(c, "2027-03-01"); // 3 meses sem estudar
    expect(r.ajustado).toBe(true);
    expect(r.prazo > "2027-11-30" && r.prazo <= "2028-03-22").toBe(true);
    expect(r.porSemana).toBeLessThan(398 / 51 * 1.1);
  });
  it("muito atrasado: para no limite e a semana sobe", () => {
    const r = calcularRitmo(c, "2027-09-01");
    expect(r.prazo).toBe("2028-03-22");
  });
});

it("horas que faltam descontam as aulas concluídas", () => {
  expect(horasEstimadas(398, 152, 0)).toBe(398);
  expect(horasEstimadas(400, 150, 50)).toBe(300);
  expect(horasEstimadas(10, 0, 0)).toBe(10);
});
