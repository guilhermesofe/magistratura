import { expect, it } from "vitest";
import * as THREE from "three";
import { alturaNaMalha, ehPesada } from "./chaoRapido";
it("mede o mesmo que o raio, sem olhar a malha inteira", () => { const m = new THREE.Mesh(new THREE.TorusKnotGeometry(2, 0.6, 200, 24), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.position.set(3, 1, -7); m.rotation.set(0.3, 0.8, 0.1); m.updateMatrixWorld(true); expect(ehPesada(m)).toBe(true);
  const r = new THREE.Raycaster(); let bateu = 0; const N = new THREE.Vector3(); for (let k = 0; k < 400; k++) { const x = 3 + Math.sin(k * 7.1) * 2.6, z = -7 + Math.cos(k * 3.7) * 2.6; r.set(new THREE.Vector3(x, 6, z), new THREE.Vector3(0, -1, 0)); const h = r.intersectObject(m).find((q) => Math.abs(N.copy(q.face!.normal).transformDirection(m.matrixWorld).y) > 0.601), a = alturaNaMalha(m, x, z, 6, -6); if (h) { bateu++; expect(Math.abs(a! - h.point.y)).toBeLessThan(0.02); } } expect(bateu).toBeGreaterThan(100); });
