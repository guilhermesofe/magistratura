import { describe, expect, it } from "vitest";
import { citacao, partesDaNota, textoSimples } from "./citacao";

describe("citação entre apostilas", () => {
  it("monta e lê de volta, com texto em volta", () => {
    const t = `Ver também ${citacao(12, 7, "Civil · Aula 3 [mútuo]")} e comparar.`;
    expect(partesDaNota(t)).toEqual(["Ver também ", { arquivoId: 12, pagina: 7, rotulo: "Civil · Aula 3  mútuo" }, " e comparar."]);
    expect(textoSimples(t)).toBe("Ver também → Civil · Aula 3  mútuo, p. 7 e comparar.");
  });
  it("texto sem citação fica como está", () => {
    expect(partesDaNota("só texto")).toEqual(["só texto"]);
  });
});
