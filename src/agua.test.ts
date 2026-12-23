import { describe, expect, it } from "vitest";
import { aguasDaSala, blocosDaAgua } from "./agua";
import { colunasDaSala, RAIO_COLUNA } from "./pedraCivica";
import { ESTILOS, MEDIDAS } from "./components/GaleriaPorDentro";

describe("água de Constitucional", () => {
  for (const est of ESTILOS) for (const porLado of [2, 3, 5, 9]) it(`${est}, ${porLado} obras por lado: não tapa entrada, porta nem obra`, () => {
    const { L, VAO } = MEDIDAS[est], C = porLado * VAO + 7, as = aguasDaSala(est, L, C); expect(as.length).toBeGreaterThan(0);
    for (const a of as) { const w = a.t === "taca" ? a.R : a.w / 2, d = a.t === "taca" ? a.R : a.d / 2; // dentro da sala
      expect(Math.abs(a.x) + w).toBeLessThanOrEqual(L / 2 + 1e-6); expect(a.z + d).toBeLessThan(-1.8); expect(a.z - d).toBeGreaterThanOrEqual(-C - 1e-6);
      if (a.t === "tanque") for (const j of a.jatos ?? []) for (const [x, z] of [[j.x, j.z], j.ate ?? [0, 0]]) { expect(Math.abs(x)).toBeLessThan(a.w / 2); expect(Math.abs(z)).toBeLessThan(a.d / 2); } } // a água cai dentro do tanque
    for (const [x, z, w, d] of blocosDaAgua(as)) {
      expect(z + d).toBeLessThan(-2.5); // entrada livre
      expect(x - w < -L / 2 + 1 && z - d < -C + 3.2 && z + d > -C + 0.8 + 0.4).toBe(false); // porta da saída livre
      for (let k = 0; k < porLado; k++) { const zo = -2 - VAO / 2 - k * VAO; if (Math.abs(z - zo) < d + 0.6) expect(L / 2 - (Math.abs(x) + w)).toBeGreaterThan(1.4); } // espaço na frente de cada obra
    }
  });
  for (const est of ESTILOS) for (const porLado of [2, 3, 5, 9]) it(`colunas: ${est}, ${porLado} obras por lado`, () => {
    const { L, VAO } = MEDIDAS[est], C = porLado * VAO + 7, r = RAIO_COLUNA * 4.2, cs = colunasDaSala(est, C); expect(cs.length).toBe(est === "lisa" || est === "oculo" ? 2 : 0);
    for (const [x, z] of cs) { expect(L / 2 - Math.abs(x) - r).toBeGreaterThan(1.2); /* passa-se entre ela e a parede da porta */ expect(z - r).toBeGreaterThan(-C); expect(z + r).toBeLessThan(-2 - VAO * porLado); // depois da última obra
      for (const [bx, bz, w, d] of blocosDaAgua(aguasDaSala(est, L, C))) expect(Math.abs(bx - x) > w + r + 0.7 || Math.abs(bz - z) > d + r + 0.7).toBe(true); } // caminho em volta da fonte
  });
  it("outras matérias não ganham água", () => { for (const e of ["onda", "elipse", "mezanino"]) expect(aguasDaSala(e, 10, 15)).toEqual([]); });
});
