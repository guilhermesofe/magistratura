import { describe, expect, it } from "vitest";
import { lacunas } from "./lacunas";

const ocultos = (t: string) => lacunas(t).filter((p) => p.oculto).map((p) => p.s);

describe("ocultação FGV", () => {
  it("esconde prazos, quóruns, penas e exceções", () => {
    expect(ocultos("Prescreve em 5 (cinco) anos a pretensão, salvo disposição em contrário.")).toEqual(["5 (cinco) anos", "salvo"]);
    expect(ocultos("aprovada por maioria absoluta dos membros")).toEqual(["maioria absoluta"]);
    expect(ocultos("Pena - reclusão, de 2 (dois) a 8 (oito) anos, e multa.")).toEqual(["reclusão", "de 2 (dois) a 8 (oito) anos"]);
    expect(ocultos("votação em dois turnos, por três quintos dos votos")).toEqual(["três quintos"]);
  });
  it("mantém o texto inteiro quando reunido", () => {
    const t = "No prazo de quinze dias úteis, exceto se houver recurso.";
    expect(lacunas(t).map((p) => p.s).join("")).toBe(t);
  });
});
