import { expect, it } from "vitest";
import { lerPassos, marcarFeito, mover, PADRAO, passoAtual, passosDeHoje, pular, VAZIO } from "./sequencia";
const ids = (l: { id: string }[]) => l.map((p) => p.id);
it("uma coisa de cada vez: terminou, aparece a próxima; no fim, nada", () => {
  const l = passosDeHoje(lerPassos(null), 3, true); let f = VAZIO; const vistos: string[] = [];
  for (let p = passoAtual(l, f); p; p = passoAtual(l, f)) { vistos.push(p.id); f = marcarFeito(f, p.id); }
  expect(vistos).toEqual(["remedio", "aula", "ideias", "prova", "jogo", "ciclo", "erros", "casa", "galeria", "telas"]);
});
it("pulado volta no fim, e pular de novo passa para o outro pulado", () => {
  const l = passosDeHoje(lerPassos(null), 3, true).slice(0, 3); let f = pular(VAZIO, "remedio"); expect(passoAtual(l, f)!.id).toBe("aula");
  f = pular(f, "aula"); f = marcarFeito(f, "ideias"); expect(passoAtual(l, f)!.id).toBe("remedio"); f = pular(f, "remedio"); expect(passoAtual(l, f)!.id).toBe("aula");
});
it("sem aula nova não pede aula nem ideias; simulado só no sábado", () => {
  expect(ids(passosDeHoje(lerPassos(null), 0, false))).not.toContain("aula"); expect(ids(passosDeHoje(lerPassos(null), 6, true))).toContain("simulado"); expect(ids(passosDeHoje(lerPassos(null), 5, true))).not.toContain("simulado");
});
it("a arrumação do usuário fica: ordem, desligados e passos próprios; lixo guardado não quebra", () => {
  const meu = [...mover(lerPassos(null), "aula", -1).map((p) => (p.id === "jogo" ? { ...p, on: false } : p)), { id: "meu:1", titulo: "Caminhar", on: true }], de = lerPassos(JSON.stringify(meu));
  expect(de).toEqual(meu); expect(ids(passosDeHoje(de, 3, true))).not.toContain("jogo"); expect(de[0].id).toBe("aula");
  expect(ids(lerPassos(JSON.stringify(meu.filter((p) => p.id !== "ciclo"))))).toContain("ciclo"); expect(lerPassos("{x").length).toBe(PADRAO.length); expect(lerPassos("5").length).toBe(PADRAO.length);
});
