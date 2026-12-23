import { expect, it } from "vitest"; import * as THREE from "three";
import { setaEntreMapas, naTrilha, type PapelDoMapa } from "./mapaNaParede";
import { arranjar, novaIdeia } from "./mapaMental";

it("seta para um quadro: a ponta fica deitada, de frente para quem olha (nunca uma bola), e termina no lugar clicado", () => {
  const sala = new THREE.Group(), n = new THREE.Vector3(0, 0, 1), P = 0.05, N = 100, u = 0.002;
  const trilha = { p: new THREE.Vector3(0, 1.6, 0), n, pts: Array.from({ length: N + 1 }, (_, i) => ({ p: new THREE.Vector3((i - N / 2) * P, 1.6, 0), n })), y: 1.6, alto: 4, baixo: 0, e: 2.5, d: 2.5 };
  // o PASSO de verdade pode ser outro: confere que a trilha de mentira bate
  const passo = naTrilha(trilha as never, new THREE.Vector3(1, 1.6, 0))!.s + trilha.e; trilha.pts = Array.from({ length: Math.round(5 / (passo / 3.5 * P)) + 1 }, (_, i) => ({ p: new THREE.Vector3(-2.5 + i * (passo / 3.5) * P, 1.6, 0), n }));
  const caixas = arranjar({ ...novaIdeia(), id: "a", t: "Mista", u: 0 } as never, (t: string) => t.length * 9);
  const A = { caixas, metros: u, trilha, normal: n, solto: true, obrasNaParede: [], porCima: () => {}, alcancar: () => {}, noMundo: (x: number, y: number) => new THREE.Vector3(x * u, 1.6 - y * u, 0.01) } as unknown as PapelDoMapa;
  for (const [x, y] of [[0.25, 1.65], [0.2, 1.62], [-0.8, 2.3], [0.1, 0.7], [1.4, 1.6]]) {
    const alvo = new THREE.Vector3(x, y, 0.08), g = setaEntreMapas(sala, A, { p: alvo, n, naObra: true }, { id: "s", de: "a", para: "" } as never, false, [])!;
    const q = (g.children[g.children.length - 1] as THREE.Mesh).geometry.attributes.position; expect(q.count).toBe(3); // triângulo plano
    const [a, b, c] = [0, 1, 2].map((i) => new THREE.Vector3().fromBufferAttribute(q, i)); expect(Math.hypot(a.x - x, a.y - y)).toBeLessThan(0.01); expect(a.z).toBeGreaterThan(0.08);
    expect(Math.abs(b.clone().sub(a).cross(c.clone().sub(a)).normalize().z)).toBeGreaterThan(0.95);
  }
});
