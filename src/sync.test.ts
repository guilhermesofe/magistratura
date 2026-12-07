import { describe, expect, it } from "vitest";
import { linkValido, novidadesDoCelular, semNumeroDaAula } from "./sync";

describe("sincronização com o celular", () => {
  it("recebe só o que é novo e lembra o que já recebeu", () => {
    const c = { entradas: [{ uid: "a", texto: "comprar ração", em: "" }, { uid: "b", texto: "ligar banco", em: "" }, { uid: "c", texto: "  ", em: "" }], feitas: [3, 3, 4] };
    const n = novidadesDoCelular(c, ["a"], [4]);
    expect(n.entradas.map((e) => e.uid)).toEqual(["b"]);
    expect(n.feitas).toEqual([3]);
    expect(n.recebidos).toEqual(["a", "b"]);
    expect(n.feitasRecebidas).toEqual([4, 3]);
    expect(novidadesDoCelular(undefined, [], []).entradas).toEqual([]);
  });
  it("aceita só o link da ponte do Google com senha", () => {
    expect(linkValido("https://script.google.com/macros/s/AKfy-cb_12/exec?k=minha frase")).toBe(true);
    expect(linkValido("https://script.google.com/macros/s/AKfy/exec")).toBe(false);
    expect(linkValido("https://exemplo.com/exec?k=x")).toBe(false);
  });
  it("ações do celular (bloco e revisão) chegam uma vez só", () => {
    const c = { acoes: [{ uid: "x", tipo: "bloco" as const, id: 7 }, { uid: "y", tipo: "revisao" as const, id: 9, lembrou: false }] };
    const n = novidadesDoCelular(c, ["x"], []);
    expect(n.acoes).toEqual([{ uid: "y", tipo: "revisao", id: 9, lembrou: false }]);
    expect(n.recebidos).toEqual(["x", "y"]);
  });
  it("tira o 'Aula 01 ·' do começo do título", () => {
    expect(semNumeroDaAula("Aula 01 · Constitucionalismo: definição")).toBe("Constitucionalismo: definição");
    expect(semNumeroDaAula("Teoria do crime")).toBe("Teoria do crime");
  });
});
