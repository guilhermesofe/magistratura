import { describe, expect, it } from "vitest";
import { formatoPeloNome, nomeDoCaminho, numeroPeloNome, tipoPeloNome } from "./nomes";

describe("leitura do nome dos arquivos", () => {
  it("reconhece o tipo dos PDFs", () => {
    expect(tipoPeloNome("Slide_7.pdf")).toBe("slide");
    expect(tipoPeloNome("Aula_7.pdf")).toBe("apostila");
    expect(tipoPeloNome("Apostila 3.pdf")).toBe("apostila");
    expect(tipoPeloNome("Resumo.pdf")).toBe("resumo");
    expect(tipoPeloNome("Lei 8112.pdf")).toBe("outro");
  });
  it("reconhece contos, músicas, imagens e mapas mentais", () => {
    expect(tipoPeloNome("conto_da_solidariedade_ativa.docx")).toBe("conto");
    expect(tipoPeloNome("esquema obrigações.docx")).toBe("resumo");
    expect(tipoPeloNome("Samba_da_Ação_Pauliana.mp3")).toBe("musica");
    expect(tipoPeloNome("Mapa mental - bens.png")).toBe("mapa_mental");
    expect(tipoPeloNome("ilustracao.jpg")).toBe("imagem");
    expect(formatoPeloNome("x.JPEG")).toBe("imagem");
  });
  it("extrai o número da aula", () => {
    expect(numeroPeloNome("Aula_1.pdf")).toBe(1);
    expect(numeroPeloNome("Slide_16.pdf")).toBe(16);
    expect(numeroPeloNome("aula-07.pdf")).toBe(7);
    expect(numeroPeloNome("Slide 10.pdf")).toBe(10);
    expect(numeroPeloNome("conto_da_solidariedade.docx")).toBeNull();
  });
  it("pega o nome do arquivo em caminhos Windows e Unix", () => {
    expect(nomeDoCaminho("C:\\Estudos\\Adm\\Aula_2.pdf")).toBe("Aula_2.pdf");
    expect(nomeDoCaminho("/home/g/Adm/Slide_2.pdf")).toBe("Slide_2.pdf");
  });
});
