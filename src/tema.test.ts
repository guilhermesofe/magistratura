import { describe, expect, it } from "vitest";
import { filtrarPorTema, radicaisDoTema } from "./tema";

describe("aderência ao tema da aula", () => {
  it("tira prefixo e palavras vazias", () => {
    expect(radicaisDoTema("Aula 25 · Mútuo, depósito, mandato, fiança e assunção de dívida")).toEqual(["mutuo", "deposi", "mandat", "fianca", "assunc", "divida"]);
  });
  it("fica só com o que fala do tema", () => {
    const l = ["O depositário responde pela guarda da coisa.", "A usucapião extraordinária exige 15 anos.", "O fiador pode exigir o benefício de ordem; a fiança é acessória e o depósito gratuito."];
    expect(filtrarPorTema(l, "Aula 25 · Mútuo, depósito, mandato, fiança", (x) => x)).toEqual([l[2], l[0]]);
  });
});
