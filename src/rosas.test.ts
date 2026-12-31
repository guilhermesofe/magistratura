import { describe, expect, it } from "vitest";
import { corDosBotoes } from "./bichos";
import { BOTAO_DE_CADA, VIZINHOS } from "./rosasDaUrna";
describe("rosas variadas no mesmo vaso", () => {
  it("cada botão tem uma cor só, e quase nunca a mesma do vizinho", () => {
    expect(atob(BOTAO_DE_CADA).length).toBe(10650);
    for (const nc of [2, 3, 4]) { const cor = corDosBotoes(nc); let iguais = 0, pares = 0; VIZINHOS.forEach((v, b) => v.forEach((o) => { pares++; if (cor[o] === cor[b]) iguais++; })); expect(cor.length).toBe(VIZINHOS.length); expect(new Set(cor).size).toBe(nc); expect(iguais / pares).toBeLessThan(nc === 2 ? 0.5 : nc === 3 ? 0.2 : 0.08); }
  });
});
