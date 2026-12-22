import { readFileSync } from "node:fs";
import * as THREE from "three";
import { expect, it } from "vitest";
import { buscarAdesivos, colarNaPeca, mudarCamada, lugarDoAdesivo, type ItemAdesivo } from "./adesivos";
const banco = JSON.parse(readFileSync("public/adesivos/adesivos.json", "utf8")) as ItemAdesivo[];
it("banco de adesivos: muitos, sem repetir, e a busca acha em português (com ou sem acento)", () => {
  expect(banco.length).toBeGreaterThan(2800); expect(new Set(banco.map((x) => x.i)).size).toBe(banco.length);
  for (const [b, id] of [["dinheiro", "money-bag"], ["balança", "balance-scale"], ["balanca", "balance-scale"], ["juiz", "judge"], ["pegadinha", "palavra-pegadinha"]]) expect(buscarAdesivos(banco, b, null).map((x) => x.i), b).toContain(id);
  expect(buscarAdesivos(banco, "xyzxyz", null)).toEqual([]); expect(buscarAdesivos(banco, "", "Dinheiro").length).toBeGreaterThan(15);
});
const cam = new THREE.PerspectiveCamera(35, 1, 0.01, 100); cam.position.set(0, 0, 5); cam.updateMatrixWorld();
it("adesivo: no quadro fica deitado na pintura; na escultura fica para fora da curva; fora da obra não cola", () => {
  const q = new THREE.Group(); q.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2)));
  const l = lugarDoAdesivo(new THREE.Vector2(0.2, 0), cam, q, 0.2)!; expect(l.n[2]).toBeCloseTo(1, 3); expect(l.p[2]).toBeCloseTo(0.004, 3);
  const e = new THREE.Group(); e.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 48))); const m = lugarDoAdesivo(new THREE.Vector2(0, 0), cam, e, 0.3)!; expect(m.p[2]).toBeGreaterThan(0.5); expect(m.p[2]).toBeLessThan(0.55);
  expect(lugarDoAdesivo(new THREE.Vector2(0.99, 0.99), cam, e, 0.2)).toBeNull();
});
it("adesivo largo perto da moldura: sai para a frente dela, não entra", () => {
  const q = new THREE.Group(), mold = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 0.1)); mold.position.set(0.9, 0, 0.05); q.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), mold);
  expect(lugarDoAdesivo(new THREE.Vector2(0.3, 0), cam, q, 0.2, 4)!.p[2]).toBeGreaterThan(0.1);
});
it("adesivo: entra na peça e sai quando é tirado da lista", () => {
  const g = new THREE.Group(), a = { id: "a", s: "money-bag", p: [0, 0, 0] as [number, number, number], n: [0, 0, 1] as [number, number, number], t: 0.2, g: 0 };
  colarNaPeca(g, [a]); expect(g.children.length).toBe(1); colarNaPeca(g, [{ ...a, t: 0.4 }]); expect(g.children.length).toBe(1); expect(g.children[0].scale.y).toBe(0.4); colarNaPeca(g, []); expect(g.children.length).toBe(0);
});
it("um sobre o outro: o último da lista fica por cima, e dá para trocar a ordem", () => {
  const f = (id: string) => ({ id, s: "coin", p: [0, 0, 0] as [number, number, number], n: [0, 0, 1] as [number, number, number], t: 0.2, g: 0 }), g = new THREE.Group(), de = (id: string) => g.children.find((c) => c.userData.adesivo === id)!.renderOrder;
  const l = [f("a"), f("b"), f("c")]; colarNaPeca(g, l); expect(de("c")).toBeGreaterThan(de("a"));
  const m = mudarCamada(l, "a", true); expect(m.map((q) => q.id)).toEqual(["b", "c", "a"]); colarNaPeca(g, m); expect(de("a")).toBeGreaterThan(de("c")); expect(mudarCamada(m, "a", false).map((q) => q.id)).toEqual(["a", "b", "c"]);
});
it("matérias: as 17 têm figuras e palavras; a figura vem antes da palavra", () => {
  const ms = [...new Set(banco.flatMap((x) => x.m ?? []))]; expect(ms.length).toBe(17);
  for (const m of ms) { const l = buscarAdesivos(banco, "", m), p = l.filter((x) => x.c === "Palavras").length; expect(p, m).toBeGreaterThan(15); expect(l.length - p, m).toBeGreaterThan(14); expect(l[0].c, m).not.toBe("Palavras"); }
  expect(buscarAdesivos(banco, "algemas", null).map((x) => x.i)).toContain("g-handcuffs"); expect(buscarAdesivos(banco, "familia", null)[0].i).toBe("n-family-man-woman-girl-boy");
});
