import { describe, expect, it } from "vitest";
import { apagarObra, criarObra, lerMontagem, moverItem, naoUsados, obrasDaGaleria, semearObras } from "./montagem";

describe("montar obras", () => {
  it("cria as obras da galeria sem duplicar", () => {
    const nomes = obrasDaGaleria([{ titulo: "Moisés · A" }, { titulo: "Moisés · B" }, { titulo: "Guernica · C" }]);
    expect(nomes).toEqual(["Moisés", "Guernica"]);
    const m = semearObras(semearObras(lerMontagem(null), nomes), nomes);
    expect(m.obras.map((o) => o.nome)).toEqual(["Moisés", "Guernica"]);
  });
  it("move itens entre apostila e obras", () => {
    let m = criarObra({ obras: [] }, "A Justiça");
    const id = m.obras[0].id;
    m = moverItem(m, "x", id); m = moverItem(m, "y", id); m = moverItem(m, "z", id, "x");
    expect(m.obras[0].itens).toEqual(["z", "x", "y"]);
    expect(naoUsados(m, ["x", "w"])).toEqual(["w"]);
    m = moverItem(m, "x", null);
    expect(m.obras[0].itens).toEqual(["z", "y"]);
    expect(naoUsados(apagarObra(m, id), ["z"])).toEqual(["z"]);
  });
});

describe("roteiro para o Gemini", () => {
  it("leva os conceitos, as respostas e as instruções da foto", async () => {
    const { pedidoParaGemini } = await import("./montagem");
    const t = pedidoParaGemini({ id: "1", nome: "A Justiça", descricao: "", itens: ["Força normativa"], guia: { cena: "Em frente ao STF" } }, "Constitucional · aula 1");
    expect(t).toMatch(/1\. Força normativa/);
    expect(t).toMatch(/Em frente ao STF/);
    expect(t).toMatch(/Meshy/);
    expect(t).toMatch(/EXISTEM de verdade/);
  });
});
