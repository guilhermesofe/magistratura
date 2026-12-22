import { describe, expect, it } from "vitest";
import { dependeDaOrdem, misturar } from "./alternativas";

const q = { enunciado: "A ocupação temporária:", alternativas: { A: "um", B: "dois", C: "três", D: "quatro", E: "cinco" }, comentario: "Art. 170-A e art. 36. Ambas as partes." };
describe("alternativas misturadas", () => {
  it("mostra A a E em ordem, com os mesmos textos e a letra original guardada", () => {
    const l = misturar(q);
    expect(l.map((x) => x.letra).join("")).toBe("ABCDE");
    expect(Object.fromEntries(l.map((x) => [x.original, x.texto]))).toEqual(q.alternativas);
  });
  it("a certa cai em todas as letras por igual", () => {
    const n: Record<string, number> = {};
    for (let i = 0; i < 5000; i++) { const c = misturar(q).find((x) => x.original === "B")!.letra; n[c] = (n[c] ?? 0) + 1; }
    for (const l of "ABCDE") { expect(n[l]).toBeGreaterThan(850); expect(n[l]).toBeLessThan(1150); }
  });
  it("não mistura quando o texto cita a letra ou a ordem", () => {
    const fixa = (x: object) => dependeDaOrdem({ ...q, ...x });
    for (const comentario of ["A letra C erra ao...", "Gabarito: B.", "FGV 2025: gabarito D (overriding)", "A) errada, porque"]) expect(fixa({ comentario })).toBe(true);
    expect(fixa({ gabarito_preliminar: "A" })).toBe(true);
    expect(fixa({ alternativas: { A: "x", B: "Todas as alternativas anteriores" } })).toBe(true);
    expect(fixa({ alternativas: { A: "x", B: "Nenhuma das anteriores." } })).toBe(true);
    for (const comentario of ["Art. 1.240-A: 2 anos.", "mediação (171-B), e nenhuma delas", "A nulidade atinge atos anteriores"]) expect(fixa({ comentario })).toBe(false);
  });
});
