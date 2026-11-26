import { describe, expect, it } from "vitest";
import { htmlDeLinhasPdf, interpretarLei, linhasDoHtml } from "./lei";

const cab = "CONSTITUIÇÃO DO ESTADO DA BAHIA";
const paginas = [
  [cab, "TÍTULO I", "DOS PRINCÍPIOS FUNDAMENTAIS", "Art. 1º - O Estado da Bahia, integrante da República Federativa do", "Brasil, rege-se por esta Constituição e pelas leis que adotar.", "1"],
  [cab, "Art. 2º - São Poderes do Estado, independentes e harmô-", "nicos entre si:", "I - o Legislativo;", "II - o Executivo;", "Parágrafo único - É vedado a qualquer dos Poderes", "delegar atribuições.", "2"],
  [cab, "Art. 3º - Texto.", "3"],
  [cab, "Art. 4º - Texto.", "4"],
];

describe("lei em PDF", () => {
  it("junta as linhas do parágrafo e tira cabeçalho e número de página", () => {
    expect(linhasDoHtml(htmlDeLinhasPdf(paginas))).toEqual([
      "TÍTULO I", "DOS PRINCÍPIOS FUNDAMENTAIS",
      "Art. 1º - O Estado da Bahia, integrante da República Federativa do Brasil, rege-se por esta Constituição e pelas leis que adotar.",
      "Art. 2º - São Poderes do Estado, independentes e harmônicos entre si:", "I - o Legislativo;", "II - o Executivo;",
      "Parágrafo único - É vedado a qualquer dos Poderes delegar atribuições.", "Art. 3º - Texto.", "Art. 4º - Texto.",
    ]);
  });
  it("vira artigos e títulos no leitor", () => {
    const b = interpretarLei(htmlDeLinhasPdf(paginas));
    expect(b.filter((x) => x.tipo === "artigo").map((x) => x.tipo === "artigo" && x.numero)).toEqual(["1", "2", "3", "4"]);
    expect(b.find((x) => x.tipo === "divisao")).toMatchObject({ rotulo: "TÍTULO I", nome: "DOS PRINCÍPIOS FUNDAMENTAIS" });
  });
});
