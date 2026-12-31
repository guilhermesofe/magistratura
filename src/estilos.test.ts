import { expect, test } from "vitest";
import { acompanhar, estilizar, fonteCom, ITALICO, larguraCom, NEGRITO, pedacos, SUBLINHADO, temEstilo } from "./estilos";
import { arranjar, comEstilo, comTexto, novoNo } from "./mapaMental";

test("estilo liga no trecho, soma com outro e desliga ao repetir", () => {
  const a = estilizar("uma regra geral", undefined, 4, 9, NEGRITO); expect(a).toEqual([[4, 9, NEGRITO]]);
  const b = estilizar("uma regra geral", a, 4, 9, ITALICO); expect(b).toEqual([[4, 9, NEGRITO | ITALICO]]);
  expect(estilizar("uma regra geral", b, 4, 9, NEGRITO)).toEqual([[4, 9, ITALICO]]);
  expect(estilizar("uma regra", undefined, 3, 3, SUBLINHADO)).toEqual([[0, 9, SUBLINHADO]]); // sem trecho: o texto inteiro
  expect(temEstilo("uma regra", a, 4, 9, NEGRITO)).toBe(true);
});
test("o estilo acompanha as palavras quando o texto muda", () => {
  expect(acompanhar("uma regra", "uma boa regra", [[4, 9, 1]])).toEqual([[8, 13, 1]]);
  expect(acompanhar("uma regra", "uma", [[4, 9, 1]])).toEqual([]);
  const n = comEstilo(novoNo("uma regra"), 4, 9, NEGRITO); expect(comTexto(n, "é uma regra").e).toEqual([[6, 11, NEGRITO]]);
});
test("pedaços, fonte e largura com negrito", () => {
  expect(pedacos("uma regra", 0, [[4, 9, 1]])).toEqual([["uma ", 0], ["regra", 1]]);
  expect(fonteCom("600 19px X", NEGRITO | ITALICO)).toBe("italic 800 19px X");
  const mede = (t: string, f: string) => t.length * (f.includes("800") ? 2 : 1);
  expect(larguraCom("uma regra", 0, [[4, 9, 1]], "600 19px X", mede)).toBe(14);
});
test("o balão cresce para caber o negrito", () => {
  const mede = (t: string, f: string) => t.length * (f.includes("800") ? 12 : 9), n = novoNo("legalidade"), largura = (q: typeof n) => arranjar(q, mede)[0].w;
  expect(largura(comEstilo(n, 0, 0, NEGRITO))).toBeGreaterThan(largura(n));
});
