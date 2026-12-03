import { describe, expect, it } from "vitest";
import { galeriaPronta, separar } from "./palacio";

describe("palácio pronto", () => {
  it("separa prontas e a construir", () => {
    const r = separar([
      { materia: "Direito Constitucional", curso: "Intensivo I", aula: 1 },
      { materia: "Direito Penal", curso: "Intensivo II", aula: 2 },
    ]);
    expect(r.prontas).toHaveLength(1);
    expect(r.construir[0].materia).toBe("Direito Penal");
  });
  it("só a galeria constitucional pode ser visitada por enquanto", () => {
    expect(galeriaPronta("galerias/constitucional-1")).toBe(true);
    expect(galeriaPronta("penal")).toBe(false);
  });
});
