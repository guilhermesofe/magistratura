import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { direcao, distancias, LADOS, marcaDe, nomeDaSala, olharPara, oQueMandar } from "./fotosDaSala";

describe("fotos da sala para o celular", () => {
  it("nome de arquivo só com letras, números e traços", () => {
    expect(nomeDaSala("sala:trib-fortaleza")).toBe("sala-trib-fortaleza");
    expect(nomeDaSala("sala:Aula 1 · Constituição")).toMatch(/^[\w-]+$/);
  });
  it("olhar para um ponto: a câmera virada assim vê o ponto no meio", () => {
    const olho = new THREE.Vector3(1, 1.6, -3);
    for (const p of [[4, 2.5, -9], [-6, 0.4, 2], [1.2, 5, -3.1]]) {
      const alvo = new THREE.Vector3(...p), { yaw, pitch } = olharPara(direcao(olho, alvo)), cam = new THREE.PerspectiveCamera(60, 1);
      cam.position.copy(olho); cam.rotation.set(pitch, yaw, 0, "YXZ"); cam.updateMatrixWorld(); alvo.project(cam);
      expect(Math.abs(alvo.x)).toBeLessThan(0.01); expect(Math.abs(alvo.y)).toBeLessThan(0.01); expect(alvo.z).toBeLessThan(1);
    }
  });
  it("manda tudo se a sala mudou, só os números se só eles mudaram, nada se está igual", () => {
    const m = { marca: marcaDe(["obra 1"]), marcaNums: marcaDe([1]) };
    expect(oQueMandar(m, undefined)).toBe("tudo");
    expect(oQueMandar({ ...m, marca: marcaDe(["obra 1", "obra 2"]) }, m)).toBe("tudo");
    expect(oQueMandar({ ...m, marcaNums: marcaDe([1, 2]) }, m)).toBe("numeros");
    expect(oQueMandar(m, { ...m })).toBeNull();
  });
  it("6 lados e distância que cresce com a obra", () => {
    expect(LADOS).toHaveLength(6);
    expect(distancias(1)[0]).toBeLessThan(distancias(3)[0]);
  });
});
