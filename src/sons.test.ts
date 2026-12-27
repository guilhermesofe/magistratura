import { describe, expect, it } from "vitest";
import { alcance, CANTO, ladoDoSom } from "./sons";
describe("sons", () => {
  it("mais alto de perto, some ao longe", () => { expect(alcance(0.5, 1, 10)).toBe(1); expect(alcance(12, 1, 10)).toBe(0); expect(alcance(3, 1, 10)).toBeGreaterThan(alcance(6, 1, 10)); });
  it("vem do lado certo", () => { expect(ladoDoSom(2, 0, 0)).toBeGreaterThan(0.5); expect(ladoDoSom(-2, 0, 0)).toBeLessThan(-0.5); expect(Math.abs(ladoDoSom(0, -2, 0))).toBeLessThan(0.01); expect(ladoDoSom(0, -2, Math.PI / 2)).toBeGreaterThan(0.5); });
  it("cantos curtos e audíveis; borboleta não canta", () => { for (const l of Object.values(CANTO)) for (const c of l!) for (const [i, d, a, b] of c) { expect(i + d).toBeLessThan(1.5); expect(Math.min(a, b)).toBeGreaterThan(300); expect(Math.max(a, b)).toBeLessThan(8000); } expect(CANTO.azul).toBeUndefined(); });
});
