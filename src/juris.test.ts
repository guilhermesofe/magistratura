import { describe, expect, it } from "vitest";
import { arvore, formasDeCitar, nomeCurto, prepararParaCitacao, type Decisao } from "./juris";

const d = (x: Partial<Decisao>): Decisao => ({
  id: 1, chave: "k", tribunal: "STF", tipo: "sumula", numero: "1", processo: null, materia: "Direito Civil", assunto: "Geral",
  enunciado: "", situacao: "vigente", nota: null, efeito: null, julgado_em: null, url: null, ...x,
});
const cita = (dec: Decisao, texto: string) => formasDeCitar(dec).some((r) => r.test(prepararParaCitacao(texto)));

describe("citações de jurisprudência no texto da apostila", () => {
  it("súmula com tribunal, em várias grafias", () => {
    const s = d({ tribunal: "STJ", tipo: "sumula", numero: "377" });
    expect(cita(s, "Conforme a Súmula nº 377 do STJ, o portador")).toBe(true);
    expect(cita(s, "Súmula 377/STJ")).toBe(true);
    expect(cita(s, "Súmula 377 do STF")).toBe(false);
    expect(cita(s, "Súmula 3770 do STJ")).toBe(false);
  });
  it("súmula vinculante, tema de repercussão geral e repetitivo", () => {
    expect(cita(d({ tipo: "sumula_vinculante", numero: "14" }), "a SV 14 garante")).toBe(true);
    expect(cita(d({ tipo: "sumula_vinculante", numero: "14" }), "Súmula Vinculante nº 14")).toBe(true);
    expect(cita(d({ tipo: "tema_rg", numero: "1068" }), "STF, Tema 1.068 (RE 1.235.340)")).toBe(true);
    expect(cita(d({ tipo: "tema_rg", numero: "1068" }), "Tema 1068 do STJ")).toBe(false);
    expect(cita(d({ tribunal: "STJ", tipo: "repetitivo", numero: "1000" }), "Tema 1.000/STJ")).toBe(true);
  });
  it("controle concentrado pelo processo", () => {
    const adi = d({ tipo: "controle_concentrado", numero: "ADI 2553", processo: "ADI 2.553" });
    expect(cita(adi, "na ADI nº 2.553, o STF")).toBe(true);
    expect(cita(adi, "ADI 25530")).toBe(false);
  });
});

describe("mapa", () => {
  it("monta tribunal → matéria → assunto → decisões e conta as superadas", () => {
    const r = arvore([
      d({ chave: "a", numero: "10" }), d({ chave: "b", numero: "2", situacao: "superada" }),
      d({ chave: "c", tribunal: "STJ", numero: "5", assunto: "Contratos" }),
    ]);
    expect(r.total).toBe(3);
    expect(r.superadas).toBe(1);
    expect(r.filhos.map((f) => f.rotulo)).toEqual(["STF", "STJ"]);
    expect(r.filhos[0].filhos[0].filhos[0].filhos.map((f) => f.rotulo)).toEqual(["Súmula 2/STF", "Súmula 10/STF"]);
    expect(nomeCurto(d({ tipo: "tema_rg", numero: "1068" }))).toBe("Tema 1.068/STF");
  });
});
