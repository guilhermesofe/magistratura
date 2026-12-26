import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { SIMBOLOS } from "./esferas";
import { CATEGORIAS, comEsfera, esferasDaSala, type EsferaSolta } from "./esferasSoltas";
const minha: EsferaSolta = { id: "a1", s: "motor", t: "Sentido objetivo", p: [1, 1.6, -3], r: 0.36 }, daObra: EsferaSolta = { id: "galerias/x#100/0", s: "ampulheta", t: "30 dias", p: [0, 1.5, -2], r: 0.36, alt: 1.5 };
it("põe, muda e tira uma esfera do usuário", () => {
  let m = comEsfera({}, "sala:1", "a1", minha); expect(m).toEqual({ "sala:1": [minha] });
  m = comEsfera(m, "sala:1", "a1", { ...minha, t: "Outro" }); expect(m["sala:1"]).toHaveLength(1); expect(m["sala:1"][0].t).toBe("Outro");
  expect(comEsfera(m, "sala:1", "a1", null)).toEqual({});
});
it("a que veio com a obra: arrastada fica onde foi posta; tirada não volta", () => {
  const mexida = comEsfera({}, "s", daObra.id, { ...daObra, p: [3, 2, -4] }); expect(esferasDaSala([daObra], mexida.s)).toEqual([{ ...daObra, p: [3, 2, -4] }]);
  expect(esferasDaSala([daObra], comEsfera(mexida, "s", daObra.id, null).s)).toEqual([]);
  expect(esferasDaSala([], mexida.s)).toEqual([]); // a obra ainda não chegou
  expect(esferasDaSala([daObra], [minha])).toEqual([daObra, minha]);
});
it("cada categoria tem símbolo e figura", () => { for (const c of CATEGORIAS) { expect(SIMBOLOS).toContain(c.s); expect(existsSync(`public/galerias/esferas/${c.s}.webp`), c.s).toBe(true); } });
