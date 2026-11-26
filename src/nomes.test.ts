import { describe, expect, it } from "vitest";
import { anoPeloNome, formatoPeloNome, nomeDoCaminho, numeroPeloNome, separarVersoes, tipoPeloNome } from "./nomes";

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

describe("versões de apostila", () => {
  it("lê o ano no nome", () => {
    expect(anoPeloNome("Aula_8_2025.pdf")).toBe(2025);
    expect(anoPeloNome("Slide 3 - 2024.pdf")).toBe(2024);
    expect(anoPeloNome("Aula_8.pdf")).toBe(0);
  });
  it("mantém só a versão mais nova de cada aula e tipo", () => {
    const r = separarVersoes(["C:\\P\\Aula_8.pdf", "C:\\P\\Aula_8_2025.pdf", "C:\\P\\Aula_9.pdf", "C:\\P\\Slide_8.pdf", "conto.docx"]);
    expect(r.manter.sort()).toEqual(["C:\\P\\Aula_8_2025.pdf", "C:\\P\\Aula_9.pdf", "C:\\P\\Slide_8.pdf", "conto.docx"].sort());
    expect(r.antigos).toEqual([{ nome: "C:\\P\\Aula_8.pdf", por: "C:\\P\\Aula_8_2025.pdf" }]);
  });
  it("usa a data gravada no PDF quando o nome não traz o ano", () => {
    const r = separarVersoes(["velha/Aula_16.pdf", "nova/Aula_16.pdf"], { "velha/Aula_16.pdf": 2024, "nova/Aula_16.pdf": 2025 });
    expect(r.manter).toEqual(["nova/Aula_16.pdf"]);
    expect(r.antigos).toEqual([{ nome: "velha/Aula_16.pdf", por: "nova/Aula_16.pdf" }]);
  });
});
