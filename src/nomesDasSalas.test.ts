import { describe, expect, it } from "vitest";
import { nomeConstitucional } from "./nomesDasSalas";
import { NOME_DA_SALA, SALAS_ADMINISTRATIVO } from "./salasNogueira";
import { TITULO_TRIBUTARIO } from "./salasTributario";

describe("nomes das salas", () => {
  it("cada aula de Constitucional tem o seu nome", () => {
    const n = [...Array.from({ length: 14 }, (_, i) => nomeConstitucional("Intensivo I", i + 1)), ...Array.from({ length: 15 }, (_, i) => nomeConstitucional("Intensivo II", i + 1))];
    expect(n.every(Boolean)).toBe(true); expect(nomeConstitucional("Intensivo I", 15)).toBeUndefined(); expect(nomeConstitucional(null, null)).toBeUndefined();
    const todos = [...n, ...SALAS_ADMINISTRATIVO.map((s) => NOME_DA_SALA[s as keyof typeof NOME_DA_SALA]), ...Object.values(TITULO_TRIBUTARIO)]; expect(todos.every(Boolean)).toBe(true); expect(new Set(todos).size).toBe(todos.length); // nenhum repetido entre as matérias
  });
});
