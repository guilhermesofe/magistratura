import * as THREE from "three";
import { expect, it } from "vitest";
import { contornosDe, guardarContornos, prenderNaObra, resumirTraco, tracoValido, type P2 } from "./contorno";
const roda = (n: number, r = 100): P2[] => Array.from({ length: n }, (_, k) => [400 + r * Math.cos((k / n) * 2 * Math.PI), 300 + r * Math.sin((k / n) * 2 * Math.PI)]);
it("contorno: resume o traço sem perder a forma; clique não vira contorno", () => {
  const r = resumirTraco(roda(900)); expect(r.length).toBe(48); for (const [x, y] of r) expect(Math.hypot(x - 400, y - 300)).toBeCloseTo(100, 0);
  expect(tracoValido(roda(900))).toBe(true); expect(tracoValido(roda(20, 2))).toBe(false);
});
it("contorno: fica preso no plano do quadro, mesmo visto de lado, e volta ao mesmo lugar da tela", () => {
  const cam = new THREE.PerspectiveCamera(35, 800 / 600, 0.01, 100); cam.position.set(1.5, 0, 4); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const obra = new THREE.Group(); obra.add(new THREE.Mesh(new THREE.PlaneGeometry(3, 2))); obra.updateMatrixWorld(true);
  const t = roda(48, 80), p = prenderNaObra(t, 800, 600, cam, obra)!; expect(p.length).toBe(48);
  p.forEach((q, i) => { expect(q[2]).toBeCloseTo(0, 2); const s = new THREE.Vector3(...q).project(cam); expect((s.x * 0.5 + 0.5) * 800).toBeCloseTo(t[i][0], 0); });
});

it("vários contornos por número: o antigo continua valendo; tirar o último devolve o que havia", () => {
  const a = [[0, 0, 0], [1, 0, 0], [1, 1, 0]] as [number, number, number][], b = a.map(([x, y, z]) => [x + 3, y, z]) as typeof a;
  expect(contornosDe({ contorno: a })).toEqual([a]); expect(contornosDe({})).toEqual([]); const dois = guardarContornos([...contornosDe({ contorno: a }), b]); expect(contornosDe(dois)).toEqual([a, b]);
  expect(JSON.parse(JSON.stringify(guardarContornos(contornosDe(dois).slice(0, -1))))).toEqual({ contorno: a }); expect(contornosDe(guardarContornos([]))).toEqual([]);
});
