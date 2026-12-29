import { expect, it } from "vitest"; import * as THREE from "three";
import { comSetaLivre, curvaPeloAr, mesmaPonta, type SetaLivre } from "./setasLivres";
const s: SetaLivre = { id: "1", a: { o: "g#1", p: [0, 0, 0], n: [0, 0, 1] }, b: { o: "esfera#x", p: [0, 0, 0], n: [0, 0, 1] } };
it("põe, troca e tira a seta só da sala dela", () => {
  const m = comSetaLivre({ B: [s] }, "A", "1", s); expect(m.A).toEqual([s]); expect(comSetaLivre(m, "A", "1", { ...s, cor: "#fff" }).A[0].cor).toBe("#fff");
  const t = comSetaLivre(m, "A", "1", null); expect(t.A).toBeUndefined(); expect(t.B).toEqual([s]);
});
it("a seta não liga uma coisa a ela mesma, mas liga dois pontos da mesma obra", () => {
  expect(mesmaPonta(s.b, { ...s.b } as never)).toBe(true); /* na esfera, p é o ponto tocado: outro ponto da mesma categoria vale como outra ponta */ expect(mesmaPonta(s.b, { ...s.b, p: [0.3, 0.1, 0] } as never)).toBe(false); expect(mesmaPonta(s.a, { ...s.a, p: [1, 0, 0] } as never)).toBe(false); expect(mesmaPonta({ m: "a", no: "b" }, { m: "a", no: "b" })).toBe(true); expect(mesmaPonta(s.a, { m: "a", no: "b" })).toBe(false);
});
it("a curva fica na frente da parede; entre paredes opostas, passa acima da cabeça", () => {
  const n = new THREE.Vector3(0, 0, 1), c = curvaPeloAr({ p: new THREE.Vector3(0, 1.5, 0), n }, { p: new THREE.Vector3(2, 1.8, 0), n }); for (let t = 0; t <= 1; t += 0.05) expect(c.getPoint(t).z).toBeGreaterThanOrEqual(0);
  const l = curvaPeloAr({ p: new THREE.Vector3(0, 1.2, 0), n }, { p: new THREE.Vector3(1, 1.6, 9), n: n.clone().negate() }); expect(l.getPoint(0.5).y).toBeGreaterThan(2.4);
});
