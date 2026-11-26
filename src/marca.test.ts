import { describe, expect, it } from "vitest";
import { faixasDaMarca } from "./components/VadeMecum";

describe("marca-texto do Vade Mecum", () => {
  it("acha o trecho dentro da linha", () => {
    expect(faixasDaMarca("O contrato de depósito é gratuito, exceto se", "gratuito, exceto")).toEqual([[25, 41]]);
  });
  it("seleção que atravessa linhas pinta o fim de uma e o começo da outra", () => {
    const sel = "convenção em\n contrário, se resultante";
    expect(faixasDaMarca("exceto se houver convenção em", sel)).toEqual([[17, 29]]);
    expect(faixasDaMarca("contrário, se resultante de atividade", sel)).toEqual([[0, 24]]);
  });
  it("linha inteira no meio da seleção", () => {
    expect(faixasDaMarca("profissão.", "praticar por profissão. Parágrafo único")).toEqual([[0, 10]]);
  });
});
