/** O CHÃO DAS MALHAS PESADAS (28/12, usuário: "está agarrando um pouco"): cada passo do companheiro media o piso contra TODAS as folhas do jardim (até 78 ms).
 *  Aqui a malha é repartida uma vez em casinhas de meio metro, só com o que é deitado (onde uma pata pisa); depois se olha apenas a casinha dele. */
import * as THREE from "three";
const LADO = 0.5, PESADA = 1500;
type Grade = { casas: Map<number, number[]>; P: Float32Array };
const grades = new WeakMap<THREE.Mesh, Grade>(), chave = (i: number, j: number) => (i + 4096) * 8192 + j + 4096;
export const ehPesada = (m: THREE.Mesh) => (m.geometry.index?.count ?? m.geometry.getAttribute("position").count) / 3 > PESADA;
function repartir(m: THREE.Mesh): Grade {
  m.updateWorldMatrix(true, false); const p = m.geometry.getAttribute("position"), ix = m.geometry.index, P = new Float32Array(p.count * 3), v = new THREE.Vector3(), casas = new Map<number, number[]>(); for (let k = 0; k < p.count; k++) v.fromBufferAttribute(p, k).applyMatrix4(m.matrixWorld).toArray(P, k * 3);
  const n = ix?.count ?? p.count; for (let t = 0; t + 2 < n; t += 3) { const a = (ix ? ix.getX(t) : t) * 3, b = (ix ? ix.getX(t + 1) : t + 1) * 3, c = (ix ? ix.getX(t + 2) : t + 2) * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; if (ny * ny <= 0.36 * (nx * nx + ny * ny + nz * nz)) continue; // em pé: não é chão
    const i1 = Math.floor(Math.max(P[a], P[b], P[c]) / LADO), j0 = Math.floor(Math.min(P[a + 2], P[b + 2], P[c + 2]) / LADO), j1 = Math.floor(Math.max(P[a + 2], P[b + 2], P[c + 2]) / LADO); for (let i = Math.floor(Math.min(P[a], P[b], P[c]) / LADO); i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = chave(i, j), l = casas.get(k); if (l) l.push(a, b, c); else casas.set(k, [a, b, c]); } }
  return { casas, P };
}
/** A altura mais alta desta malha em (x, z), entre baixo e alto. null: nada ali. */
export function alturaNaMalha(m: THREE.Mesh, x: number, z: number, alto: number, baixo: number): number | null {
  let g = grades.get(m); if (!g) grades.set(m, (g = repartir(m))); const l = g.casas.get(chave(Math.floor(x / LADO), Math.floor(z / LADO))), P = g.P; let h: number | null = null; if (!l) return h;
  for (let t = 0; t < l.length; t += 3) { const a = l[t], b = l[t + 1], c = l[t + 2], ux = P[b] - P[a], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wz = P[c + 2] - P[a + 2], d = ux * wz - uz * wx; if (!d) continue; const qx = x - P[a], qz = z - P[a + 2], s = (qx * wz - qz * wx) / d, r = (ux * qz - uz * qx) / d; if (s < 0 || r < 0 || s + r > 1) continue; const y = P[a + 1] + s * (P[b + 1] - P[a + 1]) + r * (P[c + 1] - P[a + 1]); if (y <= alto && y >= baixo && (h === null || y > h)) h = y; }
  return h;
}
/** O relevo visto de cima de uma obra pesada (escultura escaneada, 300 mil triângulos ou mais), para achar onde um bicho pode subir: preenche H (altura acima de y0, em casinhas de lado P a partir de x0, z0, na base da obra) olhando cada triângulo uma vez só. Aos pedacinhos: nunca trava a sala. */
export function* relevo(o: THREE.Object3D, base: THREE.Object3D, H: (number | null)[][], x0: number, z0: number, P: number, y0: number): Generator<void> {
  const inv = base.matrixWorld.clone().invert(), malhas: THREE.Mesh[] = [], M = new THREE.Matrix4(), v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], y = [0, 0, 0]; o.traverseVisible((q) => { if ((q as THREE.Mesh).isMesh) malhas.push(q as THREE.Mesh); });
  for (const e of malhas) { const p = e.geometry.getAttribute("position"), ix = e.geometry.index, n = ix?.count ?? p.count; for (let t = 0; t + 2 < n; t += 3) { if (t % 1200 === 0) { yield; M.multiplyMatrices(inv, e.matrixWorld); }
      for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(p, ix ? ix.getX(t + k) : t + k).applyMatrix4(M); y[k] = v[k].y; }
      const [a, b, c] = v, i1 = Math.min(H.length - 1, Math.floor((Math.max(a.x, b.x, c.x) - x0) / P - 0.5)), j0 = Math.max(0, Math.ceil((Math.min(a.z, b.z, c.z) - z0) / P - 0.5)), j1 = Math.floor((Math.max(a.z, b.z, c.z) - z0) / P - 0.5), d = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x); if (!d) continue;
      for (let i = Math.max(0, Math.ceil((Math.min(a.x, b.x, c.x) - x0) / P - 0.5)); i <= i1; i++) for (let j = j0; j <= Math.min(j1, H[i].length - 1); j++) { const X = x0 + (i + 0.5) * P - a.x, Z = z0 + (j + 0.5) * P - a.z, s = (X * (c.z - a.z) - Z * (c.x - a.x)) / d, r = ((b.x - a.x) * Z - (b.z - a.z) * X) / d; if (s < 0 || r < 0 || s + r > 1) continue; const h = a.y + s * (b.y - a.y) + r * (c.y - a.y), de = H[i][j]; if (de === null || h > de) H[i][j] = h; } } }
  const alto = base.matrixWorld.elements, k = Math.hypot(alto[4], alto[5], alto[6]); for (const l of H) for (let j = 0; j < l.length; j++) if (l[j] !== null) { const h = l[j]! * k + alto[13] - y0; l[j] = h > 0.2 && h < 4.2 ? h : null; } // a obra só gira em pé: a altura não depende de x e z
}
