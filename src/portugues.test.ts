import { describe, expect, it } from "vitest";
import { descontoPortugues, revisarPortugues } from "./portugues";

const dicas = (t: string) => revisarPortugues(t).map((a) => a.dica).join(" | ");

describe("revisão de português", () => {
  it("acha os erros clássicos", () => {
    expect(dicas("Haviam muitos casos.")).toMatch(/Haver/);
    expect(dicas("A nível de doutrina, a teoria onde se aplica.")).toMatch(/em nível de/);
    expect(dicas("A teoria onde se aplica.")).toMatch(/Onde/);
    expect(dicas("Começa à partir do nascimento.")).toMatch(/crase/);
    expect(dicas("Segundo a constituicao, ok.")).toMatch(/Constituição/);
    expect(dicas("O juiz decidiu. o réu recorreu.")).toMatch(/maiúscula/);
    expect(dicas("Conforme o art 5, ok.")).toMatch(/art\./);
    expect(dicas("Isso implica em nulidade.")).toMatch(/Implicar/);
    expect(dicas("Sem ponto final")).toMatch(/ponto final/);
    expect(dicas("Eu acho que cabe.")).toMatch(/informal/);
    expect(dicas("O constitucionalismo e muito importante.")).toMatch(/"é"/);
    expect(dicas("Foi estudado e aplicado.")).not.toMatch(/"é"/);
    expect(dicas("Existe muitos casos.")).toMatch(/Existir/);
    expect(dicas("O autor cujo o livro.")).toMatch(/cujo/);
    expect(dicas("Ocorreu há dez anos atrás.")).toMatch(/Redundância/);
  });
  it("não reclama de texto correto", () => {
    expect(revisarPortugues("A comoriência é presunção relativa de mortes simultâneas, conforme o art. 8º do Código Civil.")).toEqual([]);
  });
  it("desconto limitado a 1 ponto", () => {
    expect(descontoPortugues(3)).toBe(0.3);
    expect(descontoPortugues(40)).toBe(1);
  });
});
