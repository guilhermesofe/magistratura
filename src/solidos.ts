/** VOLUME SÓLIDO DE UMA MALHA, para bichos que voam desviarem do metal (usuário, 29/12: "pousam, mas não podem voar no meio deles").
 *  Marca em uma grade de voxels (cel, em m) os pontos da superfície de cada triângulo; `solido(x, y, z)` diz se há malha a menos de `folga` células. */
import * as THREE from "three";
export function solidoDe(geos: THREE.BufferGeometry[], cel = 0.1, folga = 1): (x: number, y: number, z: number) => boolean {
  const cheio = new Set<number>(), K = (i: number, j: number, k: number) => ((i + 2048) * 4096 + (j + 2048)) * 4096 + (k + 2048), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), p = new THREE.Vector3();
  for (const g of geos) {
    const pos = g.getAttribute("position"), ix = g.index; const n = ix ? ix.count : pos.count;
    for (let t = 0; t + 2 < n; t += 3) {
      a.fromBufferAttribute(pos, ix ? ix.getX(t) : t); b.fromBufferAttribute(pos, ix ? ix.getX(t + 1) : t + 1); c.fromBufferAttribute(pos, ix ? ix.getX(t + 2) : t + 2);
      const m = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)); if (m < 1e-6) continue; /* triângulo apagado (colapsado) */ const s = Math.min(60, Math.max(1, Math.ceil(m / (cel * 0.5))));
      for (let i = 0; i <= s; i++) for (let j = 0; i + j <= s; j++) { const u = i / s, v = j / s; p.set(a.x + (b.x - a.x) * u + (c.x - a.x) * v, a.y + (b.y - a.y) * u + (c.y - a.y) * v, a.z + (b.z - a.z) * u + (c.z - a.z) * v); cheio.add(K(Math.floor(p.x / cel), Math.floor(p.y / cel), Math.floor(p.z / cel))); }
    }
  }
  return (x, y, z) => { const i = Math.floor(x / cel), j = Math.floor(y / cel), k = Math.floor(z / cel); for (let di = -folga; di <= folga; di++) for (let dj = -folga; dj <= folga; dj++) for (let dk = -folga; dk <= folga; dk++) if (cheio.has(K(i + di, j + dj, k + dk))) return true; return false; };
}
