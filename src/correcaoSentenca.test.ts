import { describe, expect, it } from "vitest";
import pacote from "../pacotes/verlex-sentencas.json";
import { corrigirSentenca, itensDoCaso, itensDoEspelho, referencias } from "./correcaoSentenca";

const casos = (pacote as { casos: { id: string; enunciado: string; espelho?: string; tipo: "civel" | "penal" }[] }).casos;

describe("correção da sentença", () => {
  it("tira itens do espelho oficial e dos casos sem espelho", () => {
    const comEspelho = casos.find((c) => c.espelho)!;
    expect(itensDoEspelho(comEspelho.espelho!).length).toBeGreaterThanOrEqual(3);
    for (const c of casos) expect(itensDoCaso(c.enunciado, c.tipo).length, c.id).toBeGreaterThan(0);
  });
  it("é sensível: copiar o espelho dá nota alta, texto vazio de conteúdo dá nota baixa", () => {
    const c = casos.find((x) => x.espelho)!;
    const caso = { enunciado: c.enunciado, espelho: c.espelho!, tipo: c.tipo };
    const boa = corrigirSentenca(caso, `Vistos etc. Dispensado o relatório. É o relatório. Fundamento e decido.\n\n${c.espelho}\n\nAnte o exposto, julgo procedente. Custas. Publique-se. Intimem-se.\n\nJuiz de Direito Substituto`);
    const fraca = corrigirSentenca(caso, "Vistos etc. Julgo procedente o pedido. Publique-se.");
    expect(boa.nota).toBeGreaterThan(6);
    expect(fraca.nota).toBeLessThan(3);
    expect(boa.baseadoEmEspelho).toBe(true);
  });
  it("lê referências a artigos, súmulas e temas", () => {
    expect(referencias("nos termos do art. 157 do CPP e da Súmula 231 do STJ, Tema 1.068")).toEqual(["art. 157 CPP", "Súmula 231", "Tema 1068"]);
  });
});
