import { describe, expect, it } from "vitest";
import { ordemDoMomento } from "./ordens";
const m = (hh: number, mm = 0) => hh * 60 + mm;
describe("ordemDoMomento", () => {
  it("manhã: aula ou revisão do Intensivo I", () => {
    expect(ordemDoMomento(m(9, 10), 1, true).foco).toBe("aula");
    expect(ordemDoMomento(m(9, 10), 2, false).foco).toBe("ciclo");
  });
  it("dia útil", () => {
    expect(ordemDoMomento(m(13), 3, true).foco).toBe("trabalho");
    expect(ordemDoMomento(m(17, 40), 3, true).foco).toBe("prova");
    expect(ordemDoMomento(m(18, 30), 3, true).foco).toBe("revisoes");
    expect(ordemDoMomento(m(20, 45), 3, true).foco).toBe("obra");
  });
  it("sábado tem simulado; madrugada é dormir", () => {
    expect(ordemDoMomento(m(15), 6, true).foco).toBe("simulado");
    expect(ordemDoMomento(m(15), 0, true).foco).toBe("folga");
    expect(ordemDoMomento(m(1), 3, true).foco).toBe("dormir");
    expect(ordemDoMomento(m(23), 3, true).foco).toBe("telas");
  });
});
