import { describe, expect, it } from "vitest";
import { galeriaPronta, separar } from "./palacio";

describe("palácio pronto", () => {
  it("aula começada mas não terminada continua na fila", () => {
    expect(separar([{ materia: "Direito Constitucional", curso: "Intensivo I", aula: 1 }]).construir).toHaveLength(1);
  });
  it("separa: nada completo ainda", () => {
    const r = separar([
      { materia: "Direito Constitucional", curso: "Intensivo I", aula: 1 },
      { materia: "Direito Penal", curso: "Intensivo II", aula: 2 },
    ]);
    expect(r.prontas).toHaveLength(0);
    expect(r.construir).toHaveLength(2);
  });
  it("só a galeria constitucional pode ser visitada por enquanto", () => {
    expect(galeriaPronta("galerias/constitucional-1")).toBe(true);
    expect(galeriaPronta("penal")).toBe(false);
  });
});
