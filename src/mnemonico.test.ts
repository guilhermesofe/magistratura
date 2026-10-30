import { describe, expect, it } from "vitest";
import { conferirFrase, corrigirLista, sugerirSigla } from "./mnemonico";

const LIMPE = ["Legalidade", "Impessoalidade", "Moralidade", "Publicidade", "Eficiência"];

describe("mnemônicos próprios", () => {
  it("sugere a sigla pelas iniciais", () => {
    expect(sugerirSigla(LIMPE)).toBe("LIMPE");
    expect(sugerirSigla(["da Soberania", "Cidadania"], 2)).toBe("So-Ci");
  });
  it("confere se a frase tem as iniciais na ordem", () => {
    expect(conferirFrase("Lula Ia Montar Pão Escuro", LIMPE).ok).toBe(true);
    expect(conferirFrase("Lula Montou", LIMPE).ok).toBe(false);
  });
  it("corrige a lista sem exigir a ordem nem a palavra exata", () => {
    const r = corrigirLista(["eficiencia", "moral", "legal"], LIMPE);
    expect(r.achados.sort()).toEqual([0, 2, 4]);
    expect(r.faltaram).toEqual([1, 3]);
  });
});
