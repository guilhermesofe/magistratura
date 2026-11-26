import { describe, expect, it } from "vitest";
import { ancorar } from "./ancoras";

const pag = (n: number, linhas: string[]) => ({ pagina: n, linhas: linhas.map((texto, i) => ({ y: i / linhas.length, texto })) });

describe("âncoras na apostila", () => {
  const paginas = [
    pag(1, ["Introdução ao processo penal", "Princípios gerais do processo", "Sistema acusatório e inquisitivo"]),
    pag(5, ["Imparcialidade do juiz e poderes instrutórios", "O juiz que produz prova de ofício perde a imparcialidade", "Quadros mentais paranoicos segundo Cordero"]),
    pag(7, ["Prisão preventiva: requisitos", "Fumus comissi delicti e periculum libertatis"]),
  ];
  it("leva a curiosidade para a página e a linha do assunto", () => {
    const r = ancorar(paginas, [{ tipo: "curiosidade", titulo: "O que se entende por quadros mentais paranoicos?", texto: "…", chave: "O que se entende por quadros mentais paranoicos (Síndrome de Dom Casmurro)?" }]);
    expect(r).toHaveLength(1);
    expect(r[0].pagina).toBe(5);
  });
  it("acha o termo do glossário pela expressão", () => {
    const r = ancorar(paginas, [{ tipo: "termo", titulo: "Fumus comissi delicti", texto: "…", chave: "Fumus comissi delicti" }]);
    expect(r[0]).toMatchObject({ pagina: 7 });
  });
  it("não inventa lugar quando o assunto não está na apostila", () => {
    const r = ancorar(paginas, [{ tipo: "curiosidade", titulo: "x", texto: "…", chave: "Usucapião extraordinária de bem imóvel rural" }]);
    expect(r).toHaveLength(0);
  });
});
