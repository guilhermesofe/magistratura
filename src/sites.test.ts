import { describe, expect, it } from "vitest";
import { aplicarModelo, destino, temaDaAula } from "./sites";
import type { ItemFila } from "./db";

const item = (extra: Partial<ItemFila> = {}) =>
  ({ titulo: "Aula 03 · Improbidade: atos contra princípios (Landolfo)", link_qconcursos: null, link_dizer: null, ...extra }) as ItemFila;

describe("atalhos dos sites", () => {
  it("tira o prefixo da aula e o professor do tema", () => {
    expect(temaDaAula("Aula 03 · Improbidade: atos contra princípios (Landolfo)")).toBe("Improbidade: atos contra princípios");
  });
  it("codifica o termo no modelo de busca", () => {
    expect(aplicarModelo("https://x.com/busca?q={termo}", "juiz das garantias")).toBe("https://x.com/busca?q=juiz%20das%20garantias");
  });
  it("prefere o filtro guardado na matéria", () => {
    expect(destino("qconcursos", item({ link_qconcursos: "https://www.qconcursos.com/q?d=1" }), "https://m/{termo}")).toBe("https://www.qconcursos.com/q?d=1");
  });
  it("usa o modelo quando não há filtro, e a página inicial quando não há nenhum dos dois", () => {
    expect(destino("dizer", item(), "https://b/?q={termo}")).toBe("https://b/?q=Improbidade%3A%20atos%20contra%20princ%C3%ADpios");
    expect(destino("dizer", item(), null)).toBe("https://www.buscadordizerodireito.com.br/");
  });
});
