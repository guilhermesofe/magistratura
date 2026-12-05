import { describe, expect, it } from "vitest";
import { contradiz, pareceAbordado } from "./provaEscrita";
import { parecerDaProva } from "./parecer";

describe("correção inteligente", () => {
  it("entende sinônimos", () => {
    expect(pareceAbordado("É presunção que admite prova em contrário", "Presunção relativa (iuris tantum)")).toBe(true);
    expect(pareceAbordado("Segundo o Superior Tribunal de Justiça, no recurso especial", "STJ: REsp")).toBe(true);
  });
  it("percebe quando você nega o que o espelho afirma", () => {
    expect(contradiz("A presunção não é relativa.", "Presunção relativa")).toBeTruthy();
    expect(contradiz("A presunção é relativa.", "Presunção relativa")).toBeNull();
  });
  it("monta o parecer com critérios de forma", () => {
    const q = { topico: "Comoriência", espelho: ["Presunção relativa de mortes simultâneas", "Efeito: um não herda do outro"] };
    const bom = "A comoriência consiste na presunção relativa de mortes simultâneas, prevista no art. 8º do CC.\n\nAdemais, segundo o STJ, um não herda do outro. Contudo, admite prova em contrário.\n\nPortanto, cada patrimônio vai aos próprios herdeiros, nesse sentido.";
    const p = parecerDaProva(bom, q, [true, true], []);
    expect(p.texto).toMatch(/completa/);
    expect(p.criterios.every((c) => c.ok)).toBe(true);
    const ruim = parecerDaProva("texto curto sem nada", q, [false, false], []);
    expect(ruim.criterios.find((c) => c.nome === "Fundamento legal")!.ok).toBe(false);
  });
});

describe("ajustes", () => {
  it("autores: dois citados bastam; contradição mostra o texto original", async () => {
    const { cobertura } = await import("./provaEscrita");
    expect(cobertura("como Tartuce e Pablo Stolze", "Autores: Francisco Amaral, Silmara Chinellato, Pablo Stolze, Tartuce").pct).toBe(1);
    expect(contradiz("Contudo, a proteção não alcança o natimorto.", "Enunciado 1: proteção alcança o natimorto")).toBe("não alcança");
  });
});

describe("número de processo", () => {
  it("não cobra o número do REsp", async () => {
    const { cobertura } = await import("./provaEscrita");
    const c = cobertura("O STJ reconheceu direitos da personalidade do nascituro em REsp, com indenização pela morte do pai.", "STJ: direitos da personalidade do nascituro — REsp 931.556/RS (indenização pela morte do pai)");
    expect(c.faltam).toEqual([]);
  });
});
