import { describe, expect, it } from "vitest";
import { avisoSessao } from "./sessao";

describe("avisoSessao", () => {
  const seg = [{ hora: "18:00", duracao_min: 180 }];
  it("durante", () => expect(avisoSessao(seg, 19 * 60)).toEqual({ tipo: "agora", inicio: "18h00", fim: "21h00", faltam: 0 }));
  it("30 min antes", () => expect(avisoSessao(seg, 17 * 60 + 45)?.tipo).toBe("logo"));
  it("fora", () => { expect(avisoSessao(seg, 21 * 60)).toBeNull(); expect(avisoSessao(seg, 17 * 60)).toBeNull(); });
});

import { datasDasSessoes, SESSOES_PADRAO } from "./sessao";
describe("datasDasSessoes", () => {
  it("gera as sessões da semana a partir de segunda 07/12/2026", () => {
    const l = datasDasSessoes(SESSOES_PADRAO, "2026-12-07", 1);
    expect(l.map((x) => `${x.data} ${x.hora}`)).toEqual(["2026-12-07 18:00", "2026-12-10 19:00", "2026-12-11 09:30", "2026-12-12 09:00"]);
  });
});

describe("quinzenal", () => {
  it("de 15 em 15 dias a partir da 1ª sessão", () => {
    const l = datasDasSessoes([{ dia: 3, hora: "10:00", duracao: 60, quinzenal: true, inicio: "2026-12-16" }], "2026-12-07", 5);
    expect(l.map((x) => x.data)).toEqual(["2026-12-16", "2026-12-30"]);
  });
});
