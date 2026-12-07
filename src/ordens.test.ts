import { describe, expect, it } from "vitest";
import { comPendencias, ordemDoMomento } from "./ordens";
const m = (hh: number, mm = 0) => hh * 60 + mm;
describe("ordemDoMomento", () => {
  it("dia de aula: 3 blocos de manhã, prova escrita, trabalho, 2 blocos à noite", () => {
    expect(ordemDoMomento(m(9, 40), 1, true).foco).toBe("aula");
    expect(ordemDoMomento(m(10, 45), 1, true).foco).toBe("ideias");
    expect(ordemDoMomento(m(11), 1, true).foco).toBe("prova");
    expect(ordemDoMomento(m(13), 3, true).foco).toBe("trabalho");
    expect(ordemDoMomento(m(18, 30), 3, true).foco).toBe("aula");
    expect(ordemDoMomento(m(19, 30), 3, true).foco).toBe("revisoes");
    expect(ordemDoMomento(m(21, 30), 3, true).foco).toBe("palacio");
  });
  it("sábado: simulado à tarde e blocos à noite; domingo recupera", () => {
    expect(ordemDoMomento(m(15), 6, true).foco).toBe("simulado");
    expect(ordemDoMomento(m(18, 30), 6, true).foco).toBe("aula");
    expect(ordemDoMomento(m(10), 0, false).foco).toBe("ciclo");
    expect(ordemDoMomento(m(15), 0, true).foco).toBe("folga");
    expect(ordemDoMomento(m(15), 0, false).foco).toBe("folga");
    expect(ordemDoMomento(m(18, 10), 0, false).foco).toBe("prova");
    expect(ordemDoMomento(m(1), 3, true).foco).toBe("dormir");
    expect(ordemDoMomento(m(23), 3, true).foco).toBe("telas");
  });
});
describe("aula e revisão antes de tudo", () => {
  it("aula pendente vira a ordem, menos sono, telas, manhã, trabalho e simulado", () => {
    const p = { aula: true, revisao: true };
    expect(comPendencias(ordemDoMomento(m(20, 10), 1, true), p).foco).toBe("aula");
    expect(comPendencias(ordemDoMomento(m(13), 1, true), p).foco).toBe("trabalho");
    expect(comPendencias(ordemDoMomento(m(23), 1, true), p).foco).toBe("telas");
  });
  it("sem aula pendente, revisão pendente vem antes do resto", () => {
    expect(comPendencias(ordemDoMomento(m(21, 30), 1, true), { aula: false, revisao: true }).foco).toBe("revisoes");
    expect(comPendencias(ordemDoMomento(m(21, 30), 1, true), { aula: false, revisao: false }).foco).toBe("palacio");
  });
});
