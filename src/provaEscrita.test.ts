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
    expect(pareceAbordado("A comoriência é presunção relativa de mortes simultâneas", "Presunção relativa (iuris tantum)")).toBe(false);
    expect(pareceAbordado("A comoriência é presunção relativa, iuris tantum", "Presunção relativa (iuris tantum)")).toBe(true);
    expect(pareceAbordado("busca limitar o poder absoluto", "limitação do poder absoluto")).toBe(true);
    expect(pareceAbordado("Falei só de ausência", "Presunção relativa de simultaneidade")).toBe(false);
  });
  it("nota e estrelas", () => {
    expect(notaDe(3, 4)).toBe(7.5);
    expect(estrelasDe(7.5)).toBe(2);
    expect(contarPalavras("  um dois\n três ")).toBe(3);
  });
});

import { agendarVolta, vencidas } from "./provaEscrita";
describe("prova escrita espaçada", () => {
  const v = { materia: "Direito Civil", curso: "Intensivo I", aula: 1, topico: "Comoriência" };
  it("nota baixa volta em 7 dias; nota boa sai da lista", () => {
    const l = agendarVolta([], v, 4, "2026-12-05");
    expect(l).toEqual([{ ...v, data: "2026-12-12" }]);
    expect(vencidas(l, "2026-12-11")).toHaveLength(0);
    expect(vencidas(l, "2026-12-12")).toHaveLength(1);
    expect(agendarVolta(l, v, 8, "2026-12-12")).toEqual([]);
  });
});
