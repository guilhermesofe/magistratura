import { expect, it } from "vitest";
import { letraQueCabe, linhasDoTitulo } from "./components/TituloDaObra";
it("título da obra: quebra em linhas sem perder palavras", () => {
  const mede = (t: string) => t.length;
  expect(linhasDoTitulo("  Os Síndicos ", 20, mede)).toEqual(["Os Síndicos"]);
  const l = linhasDoTitulo("Os Síndicos da Guilda dos Tecelões", 14, mede);
  expect(l.join(" ")).toBe("Os Síndicos da Guilda dos Tecelões"); expect(l.every((x) => x.length <= 14)).toBe(true);
  expect(linhasDoTitulo("   ", 10, mede)).toEqual([]);
  expect(linhasDoTitulo("Rafael\nJustiniano", 40, mede)).toEqual(["Rafael", "Justiniano"]);
});
it("título da obra: a letra diminui só o necessário para caber embaixo do quadro", () => {
  const mede = (t: string) => t.length * 0.5; // letra de 1 m: 0,5 m por caractere
  expect(letraQueCabe("Os Síndicos", 2.6, 0.2, mede)).toBeCloseTo(0.1);
  const t = "Os Síndicos da Guilda dos Tecelões de Amsterdã, de Rembrandt: SOCIEDADE", l = letraQueCabe(t, 2.6, 0.2, mede);
  expect(l).toBeLessThan(0.1); expect(linhasDoTitulo(t, 2.6 / l, mede).length * l * 1.25 + 0.0585).toBeLessThanOrEqual(0.2);
});
