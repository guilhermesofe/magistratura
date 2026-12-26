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
  it("Intensivo II nunca cai no Intensivo I (nem em outro curso)", () => {
    const l = [{ curso: "Intensivo I", aula: 8 }, { curso: "Intensivo II", aula: 7 }, { curso: "Defesa do Patrimônio Público", aula: 7 }];
    expect(escolherCurso("Administrativo_Intensivo_II_Aula_08_Contratos_Apostila.pdf", 8, l)).toBeNull();
    expect(escolherCurso("Administrativo_Intensivo_I_Aula_08_Apostila.pdf", 8, l)).toBe("Intensivo I");
    expect(escolherCurso("Administrativo_Defesa_do_Patrimonio_Publico_Aula_07_Slide.pdf", 7, l)).toBe("Defesa do Patrimônio Público");
  });
  it("ambíguo: não liga", () => {
    expect(escolherCurso("Constitucional_Aula_14.pdf", 14, cursos)).toBeNull();
  });
});
