import { describe, expect, it } from "vitest";
import { RITMO_INICIAL, estrelasDaPartida, multiplicador, registrarNaRevisao, responder } from "./motor";
import { adulterar, confere, lacunas } from "../conteudo";

describe("motor dos jogos", () => {
  it("3 acertos seguidos sobem o nível; 2 erros descem", () => {
    let r = RITMO_INICIAL(3);
    for (let i = 0; i < 3; i++) r = responder(r, true).ritmo;
    expect(r.nivel).toBe(4);
    r = responder(responder(r, false).ritmo, false).ritmo;
    expect(r.nivel).toBe(3);
    expect(r.combo).toBe(0);
  });
  it("combo multiplica o XP", () => {
    expect(multiplicador(1)).toBe(1);
    expect(multiplicador(6)).toBe(3);
    let r = RITMO_INICIAL(1);
    for (let i = 0; i < 6; i++) r = responder(r, true).ritmo;
    expect(r.xp).toBeGreaterThan(6 * 12);
  });
  it("estrelas pela taxa de acerto", () => {
    expect(estrelasDaPartida({ ...RITMO_INICIAL(), acertos: 9, erros: 1 })).toBe(3);
    expect(estrelasDaPartida({ ...RITMO_INICIAL(), acertos: 3, erros: 7 })).toBe(0);
  });
  it("erro volta em 1 dia; acertando sobe degrau até sair", () => {
    let l = registrarNaRevisao([], { chave: "x", jogo: "cartas", frente: "a", verso: "b" }, false, "2026-11-19");
    expect(l[0].volta).toBe("2026-11-20");
    l = registrarNaRevisao(l, { chave: "x", jogo: "cartas", frente: "a", verso: "b" }, true, "2026-11-20");
    expect(l[0].volta).toBe("2026-11-23");
    expect(registrarNaRevisao([], { chave: "y", jogo: "c", frente: "", verso: "" }, true, "2026-11-19")).toEqual([]);
  });
  it("confere tolera acento e erro de digitação", () => {
    expect(confere("prescricao", "Prescrição")).toBe(true);
    expect(confere("prescrisão", "prescrição")).toBe(true);
    expect(confere("decadência", "prescrição")).toBe(false);
  });
  it("lacunas tiram palavras do texto e o texto se reconstrói", () => {
    const t = "Toda informação ou publicidade, suficientemente precisa, obriga o fornecedor que a fizer veicular.";
    const { partes, respostas } = lacunas(t, 2);
    expect(respostas).toHaveLength(2);
    let s = partes[0];
    respostas.forEach((r, i) => { s += r + partes[i + 1]; });
    expect(s).toBe(t);
  });
  it("adulterar troca uma palavra-chave", () => {
    const a = adulterar("A responsabilidade do fornecedor é objetiva.")!;
    expect(a.texto).not.toBe("A responsabilidade do fornecedor é objetiva.");
  });
});

describe("pegadinha respeita acentos", () => {
  it("não quebra 'até'", () => {
    for (let k = 0; k < 30; k++) {
      const a = adulterar("pelo que efetivamente pagou, até ao limite previsto no contrato, a ação é cabível.");
      expect(a?.texto ?? "").not.toMatch(/atnão|at não/);
    }
  });
});
