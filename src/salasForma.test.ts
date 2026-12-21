import { describe, expect, it } from "vitest";
import { alturaDaEscada, cabeNoLugar, dentroDaPlanta, esculturaNoLugar, lugarDaObra, luzNoTeto, quadroNaParede, ESCADA, FORMAS, MEDIDAS_FORMA, pisoComEscadas, planta } from "./salasForma";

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
  for (const f of FORMAS) it(`${f}: posições invisíveis cabem na sala, longe de escadas, bancos e umas das outras`, () => {
    const ps = Array.from({ length: 6 }, (_, i) => lugarDaObra(f, i));
    ps.forEach(([x, z], i) => { expect(cabeNoLugar(f, x, z, 0.95), `lugar ${i + 1} (${x.toFixed(1)}, ${z.toFixed(1)})`).toBe(true);
      ps.slice(0, i).forEach(([a, b]) => expect(Math.hypot(a - x, b - z), `lugar ${i + 1}`).toBeGreaterThan(2)); });
    const e = esculturaNoLugar(f, 0, 1.4); expect(cabeNoLugar(f, e.x, e.z, 1.45)).toBe(true); // peça grande também cabe
    const pl = planta(f), q = Array.from({ length: 4 }, (_, i) => quadroNaParede(f, i, 1.8, 2.6));
    q.forEach((w, i) => { for (const s of [-0.85, 0, 0.85]) expect(dentroDaPlanta(pl, w.x + w.nx * 0.03 - w.nz * s, w.z + w.nz * 0.03 + w.nx * s, 0), `quadro ${i + 1}`).toBe(true);
      q.slice(0, i).forEach((v) => expect(Math.hypot(v.x - w.x, v.z - w.z), `quadros ${i + 1}`).toBeGreaterThan(1.8));
      expect(luzNoTeto(f, w.x, w.z, w.nx, w.nz, 4.55).y).toBeGreaterThan(3); });
  });
});
