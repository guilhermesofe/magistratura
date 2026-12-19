import { describe, expect, it } from "vitest";
import { cartoesDasObras, pavilhoesDaAula, MARCA_OBRA } from "./obrasApostila";

const pav = { galeria: "galerias/civil-1", pavilhao: "Pavilhão I · RC", materia: "Direito Civil", curso: "Intensivo II", aula: 1, trecho: "responsabilidade civil" };

describe("obras na apostila", () => {
  it("acha os pavilhões da aula", () => {
    expect(pavilhoesDaAula([pav], { materia: "Direito Civil", curso: "Intensivo II", aula: 1 })).toHaveLength(1);
    expect(pavilhoesDaAula([pav], { materia: "Direito Civil", curso: "Intensivo II", aula: 2 })).toHaveLength(0);
  });
  it("monta um cartão por obra, com os números em ordem", () => {
    const c = cartoesDasObras([
      { id: "100-2", numero: 2, pavilhao: pav.pavilhao, nota: "Nexo" },
      { id: "100-0", numero: 0, pavilhao: pav.pavilhao, titulo: "A obra: Apolo e Dafne", nota: "Por que esta obra" },
      { id: "100-1", numero: 1, pavilhao: pav.pavilhao, nota: "Conduta" },
      { id: "200-0", numero: 0, pavilhao: pav.pavilhao, titulo: "", nota: "" },
    ], pav);
    expect(c).toHaveLength(1);
    expect(c[0].texto.startsWith(`${MARCA_OBRA} Apolo e Dafne`)).toBe(true);
    expect(c[0].texto.indexOf("1. Conduta")).toBeLessThan(c[0].texto.indexOf("2. Nexo"));
    expect(c[0].trecho).toBe("responsabilidade civil");
  });
});

import { caminhoDoFio, corDaObra, proximoNumero } from "./obrasApostila";
describe("fios das obras", () => {
  it("cor fixa por obra", () => { expect(corDaObra("g#100")).toBe(corDaObra("g#100")); expect(corDaObra("g#100")).toMatch(/^#/); });
  it("próximo número", () => { expect(proximoNumero()).toBe(1); expect(proximoNumero([{ n: 2, p: [0, 0, 0], arquivo: "", pagina: 1, x: 0, y: 0 }])).toBe(3); });
  it("caminho curvo", () => { expect(caminhoDoFio({ x: 0, y: 0 }, { x: 100, y: 50 })).toMatch(/^M 0 0 C/); });
});
