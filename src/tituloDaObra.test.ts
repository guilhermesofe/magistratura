import { expect, it } from "vitest";
import { linhasDoTitulo } from "./components/TituloDaObra";
it("título da obra: quebra em linhas sem perder palavras", () => {
  const mede = (t: string) => t.length;
  expect(linhasDoTitulo("  Os Síndicos ", 20, mede)).toEqual(["Os Síndicos"]);
  const l = linhasDoTitulo("Os Síndicos da Guilda dos Tecelões", 14, mede);
  expect(l.join(" ")).toBe("Os Síndicos da Guilda dos Tecelões"); expect(l.every((x) => x.length <= 14)).toBe(true);
  expect(linhasDoTitulo("   ", 10, mede)).toEqual([]);
});
