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

describe("aula e revisão antes de tudo", () => {
  it("aula pendente vira a ordem a qualquer hora, menos sono, telas, manhã e trabalho", async () => {
    const { comPendencias, ordemDoMomento } = await import("./ordens");
    const p = { aula: true, revisao: true };
    expect(comPendencias(ordemDoMomento(19 * 60 + 40, 1, true), p).foco).toBe("aula"); // hora da casa
    expect(comPendencias(ordemDoMomento(13 * 60, 1, true), p).foco).toBe("trabalho");
    expect(comPendencias(ordemDoMomento(23 * 60, 1, true), p).foco).toBe("telas");
  });
  it("sem aula pendente, revisão pendente vem antes do resto", async () => {
    const { comPendencias, ordemDoMomento } = await import("./ordens");
    expect(comPendencias(ordemDoMomento(20 * 60 + 40, 1, true), { aula: false, revisao: true }).foco).toBe("revisoes");
    expect(comPendencias(ordemDoMomento(20 * 60 + 40, 1, true), { aula: false, revisao: false }).foco).toBe("obra");
  });
});
