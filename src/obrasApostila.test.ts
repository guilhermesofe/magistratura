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
