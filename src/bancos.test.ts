import { describe, expect, it } from "vitest";
import { assentosDe, bancoNoRaio, ladoDeSentar } from "./bancos";
import { MEDIDAS_NOGUEIRA, pisoNogueira } from "./salasNogueira";
import { eixoDoJardim } from "./jardimClassico";
import { MEDIDAS_TRIBUTARIO, pisoTributario } from "./salasTributario";

const casos = [["crepusculo", 1], ["jardim", 3], ["fortaleza", 1], ["nascimento", 2], ["capacidade", 1]] as const;
describe("sentar nos bancos", () => {
  it.each(casos)("%s: cada banco tem chão livre ao lado, e não se anda por cima dele", (est, minimo) => {
    const nog = est === "crepusculo" || est === "jardim", { L, C } = nog ? MEDIDAS_NOGUEIRA[est] : MEDIDAS_TRIBUTARIO[est as "fortaleza"], l = assentosDe(est, L, C);
    const piso = (x: number, z: number, y: number) => (nog ? pisoNogueira(est as "jardim", x, z, y) : pisoTributario(x, z, y, 0.42, est as "fortaleza"));
    expect(l.length).toBeGreaterThanOrEqual(minimo);
    for (const a of l) { expect(piso(a.x, a.z, a.y)).toBeNull(); let livre = 0; for (let k = 0; k < 16; k++) { const w = (k / 16) * 6.283; if (piso(a.x + Math.cos(w) * (a.w / 2 + 0.7), a.z + Math.sin(w) * (a.d / 2 + 0.7), a.y) !== null) livre++; } expect(livre).toBeGreaterThan(3); }
  });
  it("o raio acerta o banco da frente e erra quem está fora dele", () => {
    const l = assentosDe("crepusculo", 8.4, 14); expect(bancoNoRaio(l, { x: 0, y: 1.6, z: -3 }, { x: 0, y: -0.4, z: -0.916 })?.a).toBe(l[0]);
    expect(bancoNoRaio(l, { x: 0, y: 1.6, z: -3 }, { x: 0, y: 0.4, z: -0.916 })).toBeNull(); expect(ladoDeSentar(l[0], 0, -3)).toEqual([0, 1]);
  });
});
describe("jardim aberto", () => {
  const { L, C } = MEDIDAS_NOGUEIRA.jardim, z = eixoDoJardim(C), p = (x: number, d: number) => pisoNogueira("jardim", x, z + d, 0);
  it("sai-se pela porta do meio até a fonte, e só por ela", () => { for (let x = 0; x < L / 2 + 8.9; x += 0.1) expect(p(x, 0), `x ${x.toFixed(1)}`).not.toBeNull(); expect(p(L / 2 + 0.1, 2.8)).toBeNull(); });
  it("não se atravessa balaustrada, leão, fonte, canteiro nem sebe", () => { for (const [u, d] of [[4.2, 4], [4.3, 2], [10.6, 0], [7, 5], [18.6, 0], [7, 12.5]]) expect(p(L / 2 + 0.35 + u, d)).toBeNull(); });
});
