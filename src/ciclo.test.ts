import { describe, expect, it } from "vitest";
import { aposRevisao, cotaDoDia, tipoDeRevisao } from "./ciclo";

describe("ciclo fixo", () => {
  it("lembrou bem: 7, 30, 60, 90, 180, 180", () => {
    let e = 0; const datas: string[] = [];
    for (let i = 0; i < 6; i++) { const r = aposRevisao(e, true, "2026-12-08"); e = r.etapa; datas.push(r.proxima); }
    expect(datas).toEqual(["2026-12-15", "2027-01-07", "2027-02-06", "2027-03-08", "2027-06-06", "2027-06-06"]);
  });
  it("lembrou pouco na 1ª: volta em 3 dias", () => {
    expect(aposRevisao(0, false, "2026-12-08")).toEqual({ etapa: 1, proxima: "2026-12-11" });
  });
  it("lembrou pouco depois: repete o intervalo anterior", () => {
    expect(aposRevisao(3, false, "2026-12-08")).toEqual({ etapa: 3, proxima: "2027-02-06" }); // repete os 60 dias
  });
  it("tipos e cota", () => {
    expect(tipoDeRevisao(0).minutos).toBe(30);
    expect(tipoDeRevisao(4).folha).toBe(false);
    expect(cotaDoDia("2026-12-08", { "2": 6 })).toBe(6); // terça
  });
});
