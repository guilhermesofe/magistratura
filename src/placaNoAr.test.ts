import { expect, it } from "vitest"; import * as THREE from "three";
import { ESPESSURA, placaPlana, trilhaNoAr } from "./mapaNaParede";
it("a placa no ar é reta, horizontal e vira o rosto para n", () => {
  const sala = new THREE.Group(), t = trilhaNoAr(sala, new THREE.Vector3(1, 1.5, -4), new THREE.Vector3(0, 0, 1));
  expect(t.n.toArray()).toEqual([0, 0, 1]); expect(t.pts.length).toBeGreaterThan(100); expect(new Set(t.pts.map((q) => q.p.z.toFixed(3))).size).toBe(1);
  expect(t.e).toBe(t.d);
});
it("o verso tem o desenho espelhado (o texto lê certo por trás) e fica atrás da frente", () => {
  const sala = new THREE.Group(), t = trilhaNoAr(sala, new THREE.Vector3(0, 1.5, -4), new THREE.Vector3(0, 0, 1)), m = { k: 1, W: 1, H: 0.5, ini: -0.5, topo: 0.25 };
  const f = placaPlana(sala, t, m, ESPESSURA / 2, false), v = placaPlana(sala, t, m, -ESPESSURA / 2, true), uf = f.getAttribute("uv"), uv = v.getAttribute("uv"), pf = f.getAttribute("position"), pv = v.getAttribute("position");
  for (let i = 0; i < 4; i++) { expect(uv.getX(i)).toBeCloseTo(1 - uf.getX(i)); expect(uv.getY(i)).toBeCloseTo(uf.getY(i)); expect(pf.getZ(i) - pv.getZ(i)).toBeCloseTo(ESPESSURA); expect(pf.getX(i)).toBeCloseTo(pv.getX(i)); }
});
