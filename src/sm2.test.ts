import { describe, expect, it } from "vitest";
import { calcularSm2, dataLocal, urlYoutube } from "./sm2";
import { METODOS, metodoDaRevisao } from "./metodos";

const novo = { ef: 2.5, repeticoes: 0, intervalo: 0 };

describe("calcularSm2", () => {
  it("segue a progressão 1 → 6 → intervalo × EF", () => {
    const a = calcularSm2(novo, 4, "flashcard");
    expect(a.intervalo).toBe(1);
    const b = calcularSm2(a, 4, "flashcard");
    expect(b.intervalo).toBe(6);
    const c = calcularSm2(b, 4, "flashcard");
    expect(c.intervalo).toBe(Math.round(6 * b.ef));
  });

  it("zera repetições e reduz o EF ao errar", () => {
    const r = calcularSm2({ ef: 2.5, repeticoes: 4, intervalo: 40 }, 1, "flashcard");
    expect(r).toMatchObject({ repeticoes: 0, intervalo: 1 });
    expect(r.ef).toBeLessThan(2.5);
  });

  it("nunca deixa o EF abaixo de 1,3", () => {
    let e = novo;
    for (let i = 0; i < 20; i++) e = calcularSm2(e, 1, "flashcard");
    expect(e.ef).toBe(1.3);
  });

  it("Prova Oral sempre agenda acima de 30 dias, inclusive após erro", () => {
    expect(calcularSm2(novo, 5, "oral").intervalo).toBeGreaterThan(30);
    expect(calcularSm2(novo, 1, "oral").intervalo).toBeGreaterThan(30);
  });
});

describe("utilitários", () => {
  it("dataLocal soma dias na data local", () => {
    expect(dataLocal(1, new Date(2026, 11, 31, 23, 30))).toBe("2027-01-01");
  });
  it("urlYoutube aceita link, ID de vídeo e ID de playlist", () => {
    expect(urlYoutube("https://youtu.be/abc")).toBe("https://youtu.be/abc");
    expect(urlYoutube("abc123")).toBe("https://music.youtube.com/watch?v=abc123");
    expect(urlYoutube("PLxyz")).toBe("https://music.youtube.com/playlist?list=PLxyz");
  });
});

describe("rodízio de métodos", () => {
  it("muda o método a cada revisão da mesma aula", () => {
    const vistos = [0, 1, 2, 3, 4, 5].map((n) => metodoDaRevisao(n, 7).id);
    expect(new Set(vistos).size).toBe(METODOS.length);
  });
});
