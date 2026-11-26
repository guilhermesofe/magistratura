import { describe, expect, it } from "vitest";
import { proximaFsrs, retencao } from "./fsrs";

const novo = { s: null, d: null, ultima: null, intervalo: 1, ef: 2.5, nRevisoes: 0 };

describe("FSRS", () => {
  it("primeira avaliação: bom ≈ 4 dias, fácil ≈ 14, errei = 1", () => {
    expect(proximaFsrs(novo, 4, "pdf", 1).intervalo).toBe(4);
    expect(proximaFsrs(novo, 5, "pdf", 1).intervalo).toBe(14);
    expect(proximaFsrs(novo, 1, "pdf", 1).intervalo).toBe(1);
  });
  it("acertos seguidos aumentam o intervalo; erro derruba", () => {
    const a = proximaFsrs(novo, 4, "pdf", 1);
    const b = proximaFsrs({ ...a, ultima: "x", ef: 2.5, nRevisoes: 1 }, 4, "pdf", a.intervalo);
    expect(b.intervalo).toBeGreaterThan(a.intervalo * 2);
    const c = proximaFsrs({ ...b, ultima: "x", ef: 2.5, nRevisoes: 2 }, 1, "pdf", b.intervalo);
    expect(c.intervalo).toBeLessThan(b.intervalo);
  });
  it("mantém o piso de 31 dias da Prova Oral e a retenção de 90% no vencimento", () => {
    expect(proximaFsrs(novo, 4, "oral", 1).intervalo).toBe(31);
    expect(retencao(10, 10)).toBeCloseTo(0.9, 2);
  });
});
