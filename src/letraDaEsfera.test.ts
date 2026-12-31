import { describe, expect, it } from "vitest";
import { medidasDaLetra } from "./esferas";
import { comRaio, type EsferaSolta } from "./esferasSoltas";

describe("esfera e letra se ajustam separadas", () => {
  const e: EsferaSolta = { id: "a", s: "escada", t: "Integração", p: [0, 1, 0], r: 0.44 };
  it("mudar a esfera não muda a letra", () => {
    expect(medidasDaLetra(comRaio(comRaio(e, 1), 0.16))).toEqual(medidasDaLetra(e));
  });
  it("mudar a letra não muda a esfera, e vale para nome, legendas e balões", () => {
    const g = { ...e, le: 1.9 }, a = medidasDaLetra(e), b = medidasDaLetra(g);
    expect(g.r).toBe(e.r);
    for (const q of ["titulo", "item", "balao"] as const) expect(b[q]).toBeCloseTo(a[q] * 1.9);
  });
});
