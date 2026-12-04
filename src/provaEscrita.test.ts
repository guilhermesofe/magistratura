import { describe, expect, it } from "vitest";
import { contarPalavras, estrelasDe, notaDe, pareceAbordado, questoesDoRoteiro } from "./provaEscrita";

describe("prova escrita", () => {
  it("questões só de tópicos com 2+ subtópicos", () => {
    const q = questoesDoRoteiro([
      { topico: "3. Teoria natalista", item: "Nascimento com vida" }, { topico: "3. Teoria natalista", item: "Registro declaratório" },
      { topico: "Morte", item: "Morte" }, { topico: "Comoriência", item: "Presunção relativa" }]);
    expect(q).toEqual([{ topico: "Teoria natalista", espelho: ["Nascimento com vida", "Registro declaratório"] }]);
  });
  it("sugere o que foi abordado", () => {
    expect(pareceAbordado("A comoriência é presunção relativa de mortes simultâneas", "Presunção relativa (iuris tantum)")).toBe(true);
    expect(pareceAbordado("Falei só de ausência", "Presunção relativa de simultaneidade")).toBe(false);
  });
  it("nota e estrelas", () => {
    expect(notaDe(3, 4)).toBe(7.5);
    expect(estrelasDe(7.5)).toBe(2);
    expect(contarPalavras("  um dois\n três ")).toBe(3);
  });
});
