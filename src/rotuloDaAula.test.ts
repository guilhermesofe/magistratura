import { expect, it } from "vitest";
import { rotuloDaAula, salasAntes } from "./rotuloDaAula";
it("letreiro da sala: curso e aula", () => {
  expect(rotuloDaAula([{ curso: "Intensivo II", aula: 1 }])).toBe("Intensivo II · Aula 1");
  expect(rotuloDaAula([{ curso: "Intensivo II", aula: 2 }, { curso: "Intensivo I", aula: 4 }, { curso: "Intensivo I", aula: 3 }, { curso: "Intensivo I", aula: 4 }])).toBe("Intensivo I · Aulas 3 e 4  |  Intensivo II · Aula 2");
  expect(rotuloDaAula([5, 1, 2, 3].map((aula) => ({ curso: "Intensivo I", aula })))).toBe("Intensivo I · Aulas 1 a 3 e 5");
  expect(rotuloDaAula([{ curso: null, aula: 3 }])).toBe("Aula 3"); expect(rotuloDaAula([{ curso: null, aula: null }])).toBe(""); expect(rotuloDaAula([])).toBe("");
});
it("a contagem das salas segue do Intensivo I para o II", () => {
  const l = [1, 2, 2, 3].map((aula) => ({ curso: "Intensivo I", aula })).concat([{ curso: "Intensivo II", aula: 1 }]);
  expect(salasAntes(l, "Intensivo II")).toBe(3); expect(salasAntes(l, "Intensivo I")).toBe(0); expect(salasAntes(l, null)).toBe(0);
});
