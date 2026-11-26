import { describe, expect, it } from "vitest";
import { conferir, linhasDeProva } from "./sentenca";

describe("prática de sentença", () => {
  it("confere o roteiro penal pelos sinais no texto", () => {
    const texto = "Dispensado o relatório. Rejeito a preliminar de nulidade. A materialidade está no laudo. Autoria: testemunhas. " +
      "Dosimetria: pena-base no mínimo (art. 59). Regime inicial semiaberto (art. 33). Substituição do art. 44 incabível. " +
      "Concedo o direito de recorrer em liberdade. Custas pelo réu; após o trânsito em julgado, lance-se o nome no rol dos culpados.";
    const r = conferir(texto, "penal");
    const ok = new Set(r.filter((x) => x.ok).map((x) => x.item.id));
    for (const id of ["relatorio", "preliminares", "materialidade", "autoria", "dosimetria", "regime", "substituicao", "cautelares", "finais"]) expect(ok.has(id)).toBe(true);
    expect(ok.has("excludentes")).toBe(false);
  });
  it("cível: dispositivo e honorários", () => {
    const ok = new Set(conferir("Ante o exposto, JULGO PROCEDENTE o pedido (art. 487, I). Condeno a ré em custas e honorários de 10% (art. 85).", "civel").filter((x) => x.ok).map((x) => x.item.id));
    expect(ok.has("dispositivo") && ok.has("sucumbencia")).toBe(true);
  });
  it("conta linhas como no caderno", () => {
    expect(linhasDeProva("a".repeat(140) + "\nb")).toBe(3);
  });
});
