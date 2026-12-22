import { expect, it } from "vitest";
import { caminhoDoVidro, GUARDA, naCurvaDoVidro } from "./guardaDaEscada";
import { cabeNoLugar, dentroDaPlanta, ESCADA, FORMAS, lugarDaObra, MEDIDAS_FORMA, obstaculos, planta } from "./salasForma";
it("vidro: curva suave na chegada, sem passar da borda da escada, e reto até a parede", () => {
  const p = caminhoDoVidro(); expect(p[0][0]).toBeCloseTo(ESCADA.W / 2 + GUARDA.FORA + GUARDA.RAIO, 5); expect(Math.min(...p.map((q) => q[1]))).toBeGreaterThanOrEqual(0); expect(p[p.length - 1][1]).toBeCloseTo(ESCADA.RUN, 5);
  for (let i = 2; i < p.length; i++) { const a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]), b = Math.atan2(p[i - 1][1] - p[i - 2][1], p[i - 1][0] - p[i - 2][0]); expect(Math.abs(a - b)).toBeLessThan(0.1); }
});
it("o meio da escada continua livre; a curva não encosta em banco, obra nem parede de nenhuma sala", () => {
  for (let d = 0; d < ESCADA.RUN; d += 0.1) for (const x of [0, 0.75, -0.75]) expect(naCurvaDoVidro(x, d)).toBe(false);
  for (const f of FORMAS) { const pl = planta(f), { C } = MEDIDAS_FORMA[f]; for (const [x0, d] of caminhoDoVidro().slice(0, 21)) for (const x of [x0, -x0]) for (const z of [-ESCADA.RUN + d, -C + ESCADA.RUN - d]) {
    expect(dentroDaPlanta(pl, x, z, 0.02), `${f} parede ${x.toFixed(2)},${z.toFixed(2)}`).toBe(true);
    for (const [bx, bz, hw, hd] of obstaculos(f)) expect(Math.abs(x - bx) < hw + 0.05 && Math.abs(z - bz) < hd + 0.05, `${f} banco`).toBe(false);
    for (let i = 0; i < 4; i++) { const [ox, oz] = lugarDaObra(f, i); expect(Math.hypot(ox - x, oz - z), `${f} obra ${i}`).toBeGreaterThan(0.6); } }
    expect(cabeNoLugar(f, 0, -C / 2, 0.1) || f === "bloco").toBe(true); }
});
