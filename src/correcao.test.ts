import { describe, expect, it } from "vitest";
import { avaliar, radicais, type Espelho } from "./correcao";

const t = (frase: string) => [...radicais(frase)];

const e: Espelho = {
  modo: "oral",
  espelho: "",
  refs: ["art. 29", "STF"],
  pontos: [
    { rotulo: "Conceito", termos: t("concurso pessoas"), peso: 2 },
    { rotulo: "Liame subjetivo", termos: t("liame subjetivo vontade"), peso: 2 },
    { rotulo: "Relevância causal", termos: t("relevância causal"), peso: 1.5 },
  ],
};

describe("correção automática", () => {
  it("aceita variações e sinônimos", () => {
    expect(radicais("A antijuridicidade da conduta").has("ilicitude")).toBe(true);
  });
  it("resposta completa tira nota alta; vazia, baixa", () => {
    const boa = "Em primeiro lugar, o concurso de pessoas, previsto no art. 29 do Código Penal, exige liame subjetivo, isto é, vontade comum. " +
      "Nesse sentido, a relevância causal de cada conduta é indispensável, segundo o STF. Portanto, sem esses requisitos não há concurso. ".repeat(4);
    const a = avaliar(e, boa, 240);
    expect(a.atingidos.length).toBe(3);
    expect(a.nota).toBeGreaterThan(7);
    const ruim = avaliar(e, "né, aí tipo é quando várias pessoas fazem um crime", 40);
    expect(ruim.nota).toBeLessThan(5);
    expect(ruim.ausentes.length).toBeGreaterThan(0);
  });
});

describe("vícios de linguagem", async () => {
  const { contarMuletas } = await import("./correcao");
  it("conta muletas e hesitações", () => {
    const r = contarMuletas("Então, né, tipo, a prescrição, ééé, ocorre, né, em cinco anos. Ahn, basicamente isso.");
    expect(r.total).toBe(6);
    expect(r.por["né"]).toBe(2);
  });
  it("não confunde palavras normais", () => {
    expect(contarMuletas("O tipo penal exige dolo; a hipótese é de tentativa.").total).toBe(0);
    expect(contarMuletas("Ainda assim, há prazo.").total).toBe(0);
  });
});
