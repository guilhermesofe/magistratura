import { expect, it } from "vitest";
import { F, filmeDoFunil, folgaDoCone, GRANDE, PEQUENA, QUANTAS, T } from "./funil";
it("funil: nenhuma bola atravessa outra nem o vidro; as grandes ficam presas; só a de prata sai", () => {
  const { p, quadros } = filmeDoFunil(), n = QUANTAS + 1, de = (k: number, i: number) => p.subarray((k * n + i) * 3, (k * n + i) * 3 + 3); let cruza = 0, vidro = 0, topo = 0, pula = 0;
  for (let k = Math.ceil(T.nasce * 30) + 10; k < quadros; k++) for (let i = 0; i < n; i++) { const a = de(k, i), b0 = de(k - 1, i); pula = Math.max(pula, Math.hypot(a[0] - b0[0], a[1] - b0[1], a[2] - b0[2]));
    if (i < QUANTAS) { vidro = Math.min(vidro, folgaDoCone(Math.hypot(a[0], a[2]), a[1], GRANDE)); topo = Math.max(topo, a[1]); expect(a[1]).toBeGreaterThan(F.FIM); }
    for (let j = i + 1; j < n; j++) { const b = de(k, j); cruza = Math.max(cruza, GRANDE + (j === QUANTAS ? PEQUENA : GRANDE) - Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); } }
  expect(cruza).toBeLessThan(0.0125); expect(vidro).toBeGreaterThan(-0.006); expect(topo).toBeLessThan(F.ALTO + 0.06); expect(pula).toBeLessThan(0.06); // no aperto encostam por um instante: menos de 1/6 do raio, não se vê
  expect(de(quadros - 1, QUANTAS)[1]).toBeCloseTo(F.PONTA, 2); expect(PEQUENA).toBeLessThan(F.BICO); expect(GRANDE).toBeGreaterThan(F.BICO); // a pequena passa no bico, a grande não
});
