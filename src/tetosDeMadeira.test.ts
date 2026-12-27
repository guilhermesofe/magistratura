import { describe, expect, it } from "vitest";
import { Marcenaria } from "./malhaDeMadeira";
import { SALAS_ADMINISTRATIVO, TETO_DA_SALA } from "./salasNogueira";
import { cortar, tetoDeCaixas, type Desenho, type Ret } from "./tetosDeMadeira";
describe("tetos do Administrativo", () => {
  it("nenhuma sala repete o teto de outra", () => { const l = SALAS_ADMINISTRATIVO.map((f) => TETO_DA_SALA[f as keyof typeof TETO_DA_SALA] ?? f); expect(new Set(l).size).toBe(l.length); });
  it.each(["octogonos", "fundas", "losangos", "central", "gavetas", "sois"] as Desenho[])("%s: fecha a sala inteira, vira para baixo e é leve", (d) => {
    const R: Ret = [-4.2, 4.2, -16.8, 0], m = new Marcenaria(() => [1, 1, 1]); tetoDeCaixas(m, 5.8, d, R, () => {}); m.fila.forEach((t) => t()); const g = m.geometria("madeira")!, p = g.getAttribute("position").array, n = g.getAttribute("normal").array; let a = 0;
    for (let k = 0; k < p.length; k += 9) { const [x0, , z0, x1, , z1, x2, , z2] = p.slice(k, k + 9), s = Math.abs((x1 - x0) * (z2 - z0) - (x2 - x0) * (z1 - z0)) / 2; expect(n[k + 1]).toBeLessThan(0.02 + (s > 1e-4 ? 0 : 1)); a += s; }
    expect(a).toBeGreaterThan(8.4 * 16.8 * 0.995); expect(p.length / 9).toBeLessThan(26000); for (let k = 0; k < p.length; k += 3) { expect(p[k] > -4.21 && p[k] < 4.21 && p[k + 2] > -16.81 && p[k + 2] < 0.01).toBe(true); } }, 20000);
  it("corta a casa na parede", () => { expect(cortar([[-1, 0], [0, -1], [1, 0], [0, 1]], [0, 5, -5, 5]).length).toBe(3); });
});
