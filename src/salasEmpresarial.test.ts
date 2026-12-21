import { describe, expect, it } from "vitest";
import { salaEmpresarial, SALAS_EMPRESARIAL, temGaleria } from "./components/GaleriaPorDentro";

describe("galeria de Empresarial: ordem das salas", () => {
  it("Intensivo I (aulas 1 a 8) vem antes; a onda é o Intensivo II, aula 1", () => {
    expect(salaEmpresarial("Intensivo I", 1)).toBe(SALAS_EMPRESARIAL[0]);
    expect(salaEmpresarial("Intensivo I", 8)).toBe("trevo");
    expect(salaEmpresarial("Intensivo II", 1)).toBe("onda");
    expect(salaEmpresarial("Intensivo II", 2)).toBe("triangulo");
    expect(salaEmpresarial("Direito Econômico", 1)).toBeUndefined();
    expect(new Set(SALAS_EMPRESARIAL).size).toBe(SALAS_EMPRESARIAL.length); // nenhuma sala se repete
  });
  it("galeria só em Empresarial Intensivo I e II (não no Direito Econômico)", () => {
    expect(temGaleria("Direito Empresarial", "Intensivo I")).toBe(true);
    expect(temGaleria("Direito Empresarial", "Intensivo II")).toBe(true);
    expect(temGaleria("Direito Empresarial", "Direito Econômico")).toBe(false);
  });
});
