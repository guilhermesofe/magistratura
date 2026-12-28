import { describe, expect, it } from "vitest";
import { Passadas } from "./passadas";
describe("a virada pelas patas", () => {
  it("a pata no chão fica plantada enquanto o corpo gira", () => {
    const P = new Passadas(), corpo = { x: 2, z: -3, rumo: 0.4, tam: 0.9 }, giro = 1.3, dt = 1 / 60, onde = (k: number, p: { x: number; z: number }) => { const c = Math.cos(corpo.rumo), s = Math.sin(corpo.rumo), x = p.x + P.x[k], z = p.z + P.z[k]; return [corpo.x + 0.9 * (c * x + s * z), corpo.z + 0.9 * (-s * x + c * z)]; };
    const base = [[0.25, -0.09], [0.25, 0.09], [-0.25, -0.09], [-0.25, 0.09]]; let antes: (number[] | null)[] = [null, null, null, null], pior = 0, passos = 0;
    for (let f = 0; f < 240; f++) { corpo.rumo += giro * dt; const patas = base.map(([x, z], k) => { const u = (f / 45 + k * 0.25) % 1; return { x, z, meio: x, chao: u < 0.6 }; }); P.anda(dt, corpo, patas, giro, 60 / 45, 0.6, 0, true);
      const agora = patas.map((p, k) => (p.chao ? onde(k, p) : null)); if (f > 60) agora.forEach((a, k) => { const b = antes[k]; if (a && b) pior = Math.max(pior, Math.hypot(a[0] - b[0], a[1] - b[1])); else if (a) passos++; }); antes = agora; }
    expect(pior).toBeLessThan(0.002); expect(passos).toBeGreaterThan(12); // sem virar, a pata escorregaria 5 mm por quadro
  });
  it("em linha reta não mexe em nada", () => { const P = new Passadas(); for (let f = 0; f < 30; f++) P.anda(1 / 60, { x: f * 0.01, z: 0, rumo: 0, tam: 1 }, [0, 1, 2, 3].map(() => ({ x: 0.2, z: 0.1, meio: 0.2, chao: true })), 0, 2, 0.6, 1, true); expect(P.peso).toBe(0); expect(P.x.every((v) => v === 0)).toBe(true); });
});
