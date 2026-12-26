import { describe, expect, it } from "vitest";
import { aguasDaSala } from "./agua";
import { ESTILOS, MEDIDAS } from "./components/GaleriaPorDentro";
import { cardume, encosto, folga, lagoDe, moradores, nadar } from "./peixes";

describe("peixes de Constitucional", () => {
  for (const est of ESTILOS) it(`${est}: tem peixes; em um minuto e meio nenhum sai da água, encosta na pedra, bate no outro, para ou gira no lugar`, () => {
    const { L, VAO } = MEDIDAS[est], ls = aguasDaSala(est, L, 4 * VAO + 7).map((a, k) => { const l = lagoDe(est, a); return l && { ...l, quem: moradores(est, ESTILOS.indexOf(est), k, l.n) }; }).filter((l) => l !== null); expect(ls.length).toBeGreaterThan(0);
    let vao = 9, borda = 9, giro = 0, rapido = 0, lento = 0, menos = 9, tq = 0, n = 0;
    ls.slice(0, 2).forEach((l, k) => { const ps = cardume(l, ESTILOS.indexOf(est) * 31 + 7 + k * 13); expect(ps.length).toBeGreaterThan(1);
      for (let i = 0; i < 1200; i++) nadar(l, ps, i * 0.05, 0.05); const de = ps.map((p) => ({ ...p })), anda = ps.map(() => 0);
      for (let i = 0; i < 2700; i++) { const x = ps.map((p) => [p.x, p.z]); nadar(l, ps, 60 + i / 30, 1 / 30); ps.forEach((p, a) => { anda[a] += Math.hypot(p.x - x[a][0], p.z - x[a][1]); borda = Math.min(borda, folga(l, p.x, p.z) / p.tam); giro = Math.max(giro, Math.abs(p.curva)); if (p.v > 1.6 * p.tam) rapido++; else lento++; for (let b = 0; b < a; b++) { const e = encosto(p, ps[b]).vao / p.tam; n++; if (e < 0) tq++; vao = Math.min(vao, e); } }); }
      anda.forEach((d, a) => { menos = Math.min(menos, d / 90 / de[a].tam); }); });
    if (process.env.MEDE) console.log(est, ls.length, ls[0].n, "tam", ls[0].tam.toFixed(2), "vão", vao.toFixed(2), "toques", ((tq / Math.max(1, n)) * 100).toFixed(3) + "%", "borda", borda.toFixed(2), "ritmo", menos.toFixed(2), "arrancada", ((100 * rapido) / (rapido + lento)).toFixed(1) + "%");
    expect(vao).toBeGreaterThan(-0.03); expect(borda).toBeGreaterThan(0.12); expect(menos).toBeGreaterThan(0.12); expect(giro).toBeLessThan(3); expect(rapido / lento).toBeLessThan(0.06); return rapido;
  });
  it("as espécies se espalham pelas salas; no mar, só peixe do mar", () => {
    const todas = new Set(ESTILOS.flatMap((e, i) => moradores(e, i, 0, 6))); expect(todas.size).toBe(8); expect(moradores("cubo", 15, 0, 9)).toContain("carpa"); // a carpa só nos tanques grandes
    for (const [i, e] of ESTILOS.entries()) { const m = new Set(moradores(e, i, 0, 6)); expect(m.size).toBeGreaterThanOrEqual(3); if (e === "oceano") expect(m.has("koi") || m.has("tilapia") || m.has("demasoni")).toBe(false); }
  });
});
