import { describe, expect, it } from "vitest";
import { caminhoRoteiro } from "./roteiros";

const C = [
  "../docs/palacio/constitucional-intensivo-i-aula-01.md",
  "../docs/palacio/rascunhos/Direito Constitucional/Constitucional_Intensivo_I_Aula_01_Constitucionalismo.md",
  "../docs/palacio/rascunhos/Direito Civil/Civil_Intensivo_I_Aula_01_Pessoa_natural.md",
  "../docs/palacio/rascunhos/Direito Administrativo/Administrativo_Defesa_do_Patrimonio_Publico_Aula_01_Corrupcao.md",
  "../docs/palacio/rascunhos/Direito Tributario/Tributario_Intensivo_I_Aula_10_X.md",
  "../docs/palacio/rascunhos/Direito Tributario/Tributario_Intensivo_I_Aula_01_Y.md",
];
describe("caminhoRoteiro", () => {
  it("prefere o revisado à mão", () => expect(caminhoRoteiro(C, "Direito Constitucional", "Intensivo I", 1)).toEqual({ caminho: C[0], revisado: true }));
  it("cai no rascunho", () => expect(caminhoRoteiro(C, "Direito Civil", "Intensivo I", 1)?.caminho).toBe(C[2]));
  it("complementar com acento", () => expect(caminhoRoteiro(C, "Direito Administrativo", "Defesa do Patrimônio Público", 1)?.caminho).toBe(C[3]));
  it("aula 1 não pega aula 10", () => expect(caminhoRoteiro(C, "Direito Tributário", "Intensivo I", 1)?.caminho).toBe(C[5]));
  it("sem arquivo", () => expect(caminhoRoteiro(C, "Direito Penal", "Intensivo I", 1)).toBeNull());
});

import { itensDaObra } from "./roteiros";
describe("itensDaObra", () => {
  it("revisado: um item por subtópico, na ordem", () => {
    const md = "# T\n\n## Tema 1\n\n### 1. Sentido\n1. Amplo\n2. Estrito\n\n### 2. Antigo\n1. Hebreu\n";
    expect(itensDaObra(md)).toEqual([
      { topico: "1. Sentido", item: "Amplo" }, { topico: "1. Sentido", item: "Estrito" }, { topico: "2. Antigo", item: "Hebreu" }]);
  });
  it("rascunho: títulos com filhos viram tópico; soltos viram item", () => {
    const md = "## Roteiro da apostila\n- X\n\n## Na ordem do texto\n\n### Bloco 1\n- **Morte**\n- **Teorias:**\n  - 1) Natalista\n  - 2) Concepcionista\n";
    expect(itensDaObra(md)).toEqual([
      { topico: "Morte", item: "Morte" }, { topico: "Teorias", item: "1) Natalista" }, { topico: "Teorias", item: "2) Concepcionista" }]);
  });
});
