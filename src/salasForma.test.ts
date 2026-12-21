import { describe, expect, it } from "vitest";
import { alturaDaEscada, dentroDaPlanta, ESCADA, FORMAS, MEDIDAS_FORMA, pisoComEscadas, planta } from "./salasForma";

const area = (p: [number, number][]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

describe("salas de Empresarial (plantas)", () => {
  for (const f of FORMAS) it(`${f}: planta cabe na medida, frente em z = 0, fundo em -C`, () => {
    const { L, C } = MEDIDAS_FORMA[f], p = planta(f);
    expect(p.length).toBeGreaterThan(8);
    const zs = p.map((q) => q[1]), xs = p.map((q) => Math.abs(q[0]));
    expect(Math.max(...zs)).toBeCloseTo(0, 1); expect(Math.min(...zs)).toBeCloseTo(-C, 0);
    expect(Math.max(...xs)).toBeLessThanOrEqual(L / 2 + 0.05);
    expect(dentroDaPlanta(p, 0, -C / 2 + 1.5, 0.4)).toBe(true);
    // a escada do fundo e a da frente cabem dentro da sala (o recorte tira só o vão)
    const piso = pisoComEscadas(p, C, true, true), vao = ESCADA.W * ESCADA.RUN;
    expect(area(piso)).toBeLessThan(area(p) - vao); expect(area(piso)).toBeGreaterThan(area(p) - 2 * vao - 1.5);
  });
  it("escada: desce do piso até o corredor e sobe na sala seguinte", () => {
    const C = 15, { RUN, D } = ESCADA;
    expect(alturaDaEscada(0, -C + RUN + 0.01, C, false, true)).toBe(0);
    expect(alturaDaEscada(0, -C, C, false, true)).toBeCloseTo(-D);
    expect(alturaDaEscada(0, -C - 1, C, false, true)).toBeCloseTo(-D);
    expect(alturaDaEscada(0, -RUN / 2, C, true, false)).toBeCloseTo(-D / 2);
    expect(alturaDaEscada(3, -C + 1, C, true, true)).toBe(0); // fora do vão
  });
});
