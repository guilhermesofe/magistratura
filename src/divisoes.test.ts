import { expect, it } from "vitest";
import { arrastarBarra, BARRA, DIVISOES, lerDivisoes, MENOR, partesIguais, type Divisoes } from "./divisoes";
const T = 1920, tres = { galeria: true, quadros: true };
const px = (d: Divisoes, t = T) => { const e = d.lado * (t - BARRA), g = d.galeria * (e - BARRA); return { apostila: e - BARRA - g, galeria: g, quadro: t - BARRA - e }; };
it("começa em três partes iguais", () => { const p = px(DIVISOES); expect(Math.abs(p.apostila - p.quadro)).toBeLessThan(12); expect(p.apostila).toBeCloseTo(p.galeria, 5); });
it("barra da direita: só a galeria e o quadro mudam; a apostila fica igual", () => {
  const a = px(DIVISOES), d = arrastarBarra(DIVISOES, "lado", 1500, T, tres), b = px(d); expect(b.apostila).toBeCloseTo(a.apostila, 4); expect(b.quadro).toBeCloseTo(T - BARRA - 1500, 4); expect(b.galeria).toBeGreaterThan(a.galeria);
});
it("barra da esquerda: o quadro não muda; nenhuma parte some", () => {
  const e = DIVISOES.lado * (T - BARRA), d = arrastarBarra(DIVISOES, "galeria", 400, e, tres); expect(px(d).apostila).toBeCloseTo(400, 4); expect(px(d).quadro).toBeCloseTo(px(DIVISOES).quadro, 4);
  expect(px(arrastarBarra(DIVISOES, "galeria", -500, e, tres)).apostila).toBeCloseTo(MENOR.apostila, 4); expect(px(arrastarBarra(DIVISOES, "lado", 0, T, tres)).galeria).toBeCloseTo(MENOR.galeria, 4); expect(px(arrastarBarra(DIVISOES, "lado", 9999, T, tres)).quadro).toBeCloseTo(MENOR.quadro, 4);
});
it("sem quadros, guarda à parte; dois cliques voltam ao igual; valor estragado é ignorado", () => {
  const d = arrastarBarra(DIVISOES, "galeria", 600, T, { galeria: true, quadros: false }); expect(d.galeria).toBe(DIVISOES.galeria); expect(d.sozinha).not.toBe(DIVISOES.sozinha);
  expect(partesIguais(arrastarBarra(DIVISOES, "lado", 1500, T, tres), "lado", tres)).toEqual(DIVISOES); expect(lerDivisoes({ lado: NaN, linha: 7, galeria: 0.3 })).toEqual({ ...DIVISOES, galeria: 0.3 });
});
