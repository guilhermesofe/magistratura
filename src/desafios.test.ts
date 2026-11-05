import { describe, expect, it } from "vitest";
import { DESAFIOS } from "./desafios";
import { radical, radicais } from "./correcao";

const conferir = (pal: string[], txt: string) => { const r = radicais(txt); return pal.filter((p) => [...radicais(p)].every((x) => r.has(x)) || r.has(radical(p))).length / pal.length; };

describe("desafios", () => {
  it("recitar a própria frase e as aplicações cumpre quase todos os pontos", () => {
    for (const d of DESAFIOS) {
      const ok = d.pontos.filter((p) => conferir(p.palavras, d.frase + " " + d.aplicacoes.join(" ")) >= 0.6).length;
      expect(ok / d.pontos.length, d.id).toBeGreaterThanOrEqual(0.75);
    }
  });
});
