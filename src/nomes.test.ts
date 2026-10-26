import { describe, expect, it } from "vitest";
import { nomeDoCaminho, numeroPeloNome, tipoPeloNome } from "./nomes";

describe("leitura do nome dos PDFs", () => {
  it("reconhece o tipo", () => {
    expect(tipoPeloNome("Slide_7.pdf")).toBe("slide");
    expect(tipoPeloNome("Aula_7.pdf")).toBe("apostila");
    expect(tipoPeloNome("Apostila 3.pdf")).toBe("apostila");
    expect(tipoPeloNome("Resumo.pdf")).toBe("outro");
  });
  it("extrai o número da aula", () => {
    expect(numeroPeloNome("Aula_1.pdf")).toBe(1);
    expect(numeroPeloNome("Slide_16.pdf")).toBe(16);
    expect(numeroPeloNome("aula-07.pdf")).toBe(7);
    expect(numeroPeloNome("Slide 10.pdf")).toBe(10);
    expect(numeroPeloNome("Resumo.pdf")).toBeNull();
  });
  it("pega o nome do arquivo em caminhos Windows e Unix", () => {
    expect(nomeDoCaminho("C:\\Estudos\\Adm\\Aula_2.pdf")).toBe("Aula_2.pdf");
    expect(nomeDoCaminho("/home/g/Adm/Slide_2.pdf")).toBe("Slide_2.pdf");
  });
});
