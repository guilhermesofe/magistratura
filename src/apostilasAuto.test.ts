import { describe, expect, it } from "vitest";
import { escolherCurso } from "./apostilasAuto";

const cursos = [
  { curso: "Intensivo I", aula: 14 }, { curso: "Intensivo II", aula: 14 }, { curso: "Direito Eleitoral", aula: 1 },
];
describe("escolherCurso", () => {
  it("usa o curso escrito no nome do arquivo", () => {
    expect(escolherCurso("C:/x/Constitucional_Intensivo_II_Aula_14_Poder_Judiciario_Slide.pdf", 14, cursos)).toBe("Intensivo II");
  });
  it("sem curso no nome, usa o único curso que tem a aula", () => {
    expect(escolherCurso("Eleitoral_Complementares_Aula_01_Conceito_Apostila.pdf", 1, cursos)).toBe("Direito Eleitoral");
  });
  it("ambíguo: não liga", () => {
    expect(escolherCurso("Constitucional_Aula_14.pdf", 14, cursos)).toBeNull();
  });
});
