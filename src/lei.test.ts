import { describe, expect, it } from "vitest";
import { decodificarEntidades, interpretarLei, linhasDoHtml } from "./lei";

const HTML = `<html><head><title>L8429</title></head><body>
<p align="center"><b>LEI Nº 8.429, DE 2 DE JUNHO DE 1992</b></p>
<p>Dispõe sobre as sanções aplicáveis em virtude da prática de atos de improbidade administrativa.</p>
<p align="center">CAPÍTULO I</p><p align="center">Das Disposições Gerais</p>
<p><a name="art1"></a>Art. 1&ordm; O sistema de responsabiliza&ccedil;&atilde;o por atos de improbidade tutelar&aacute; a probidade. (Reda&ccedil;&atilde;o dada pela Lei n&ordm; 14.230, de 2021)</p>
<p><strike>Par&aacute;grafo &uacute;nico. Texto antigo.</strike></p>
<p>&sect; 1&ordm; Consideram-se atos de improbidade...</p>
<p>Art. 17-B. O Minist&eacute;rio P&uacute;blico poder&aacute; celebrar acordo.</p>
<p>Art. 1.022. Teste de numera&ccedil;&atilde;o com ponto.</p>
</body></html>`;

describe("interpretação de lei do Planalto", () => {
  it("decodifica entidades nomeadas e numéricas", () => {
    expect(decodificarEntidades("Art. 5&ordm; &sect; 1&#186; S&atilde;o &#x2013;")).toBe("Art. 5º § 1º São –");
  });

  it("separa cabeçalho, divisões e artigos", () => {
    const b = interpretarLei(HTML);
    expect(b[0].tipo).toBe("cabecalho");
    const div = b.find((x) => x.tipo === "divisao");
    expect(div).toMatchObject({ rotulo: "CAPÍTULO I", nome: "Das Disposições Gerais", nivel: 3 });
    const arts = b.filter((x) => x.tipo === "artigo").map((x) => (x.tipo === "artigo" ? x.numero : ""));
    expect(arts).toEqual(["1", "17-B", "1022"]);
  });

  it("marca o texto riscado como revogado e mantém parágrafos no artigo", () => {
    const art1 = interpretarLei(HTML).find((x) => x.tipo === "artigo" && x.numero === "1");
    if (art1?.tipo !== "artigo") throw new Error("artigo 1 não encontrado");
    expect(art1.linhas).toHaveLength(3);
    expect(art1.linhas[1][0]).toEqual({ texto: "Parágrafo único. Texto antigo.", revogado: true });
    expect(art1.linhas[2][0].revogado).toBe(false);
  });

  it("ignora cabeçalho e scripts do HTML", () => {
    expect(linhasDoHtml("<head><title>x</title></head><script>var a</script><p>Art. 1º Ok.</p>")).toEqual(["Art. 1º Ok."]);
  });
  it("junta parágrafo quebrado no código-fonte (Art. 3º do CC)", () => {
    const html = `<p>Art. 3<sup>o</sup>\r\n  S&atilde;o absolutamente\r\nincapazes de exercer os atos (Reda&ccedil;&atilde;o\r\ndada pela Lei n&ordm; 13.146, de\r\n2015)</p>`;
    expect(linhasDoHtml(html)).toEqual(["Art. 3o São absolutamente incapazes de exercer os atos (Redação dada pela Lei nº 13.146, de 2015)"]);
    const [b] = interpretarLei(html);
    expect(b).toMatchObject({ tipo: "artigo", numero: "3" });
  });
  it("página da ALMG: só o conteúdo principal, a partir do preâmbulo, e nota antes do nome da seção", () => {
    const html = `<nav>Deputados</nav><main><p>Compartilhar</p><p>PREÂMBULO</p><p>Nós, representantes do povo…</p>
      <p>Subseção III</p><p>(Subseção acrescentada pela EC nº 40.)</p><p>Dos Servidores Policiais Civis</p><p>Art. 39 - Texto.</p></main><footer>Ouvidoria</footer>`;
    const b = interpretarLei(html);
    expect(b[0]).toMatchObject({ tipo: "cabecalho" });
    expect(JSON.stringify(b)).not.toContain("Compartilhar");
    expect(b.find((x) => x.tipo === "divisao")).toMatchObject({ rotulo: "Subseção III", nome: "Dos Servidores Policiais Civis" });
    expect(b.find((x) => x.tipo === "artigo")).toMatchObject({ numero: "39" });
  });
});

describe("acentos trocados (UTF-8 lido como Windows-1252)", () => {
  it("conserta o texto da ALMG e não mexe no que já está certo", async () => {
    const { consertarAcentos } = await import("./lei");
    const certo = "Art. 1º – O Estado de Minas Gerais integra, com autonomia político-administrativa, a República; Constituição; não; Preâmbulo “aspas”";
    const bytes = new TextEncoder().encode(certo);
    const errado = new TextDecoder("windows-1252").decode(bytes);
    expect(errado).toContain("Ã");
    expect(consertarAcentos(errado)).toBe(certo);
    expect(consertarAcentos(certo)).toBe(certo);
  });
});
