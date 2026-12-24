// PEDREIRO: as paredes das salas de Tributário, peça por peça, juntadas por material.
import * as THREE from "three";

export type V3 = [number, number, number];
/* ============ PEDREIRO: junta tudo por material (poucas peças para a placa de vídeo) ============ */
export class Pedreiro {
  b = new Map<string, { p: number[]; n: number[]; m: number[] }>();
  /** Polígono plano; olha = para que lado a face aparece. medida: metros desde `de` (o canto da peça), para as placas nascerem na quina. */
  poly(mat: string, pts: V3[], olha: V3, de: V3 = pts[0], sorte = 0) {
    const v = (i: number) => new THREE.Vector3(...pts[i]), nn = v(1).sub(v(0)).cross(v(2).sub(v(0))).normalize(); if (nn.dot(new THREE.Vector3(...olha)) < 0) { pts = [...pts].reverse(); nn.negate(); }
    const t = Math.abs(nn.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0).cross(nn).normalize(), bi = nn.clone().cross(t), o = new THREE.Vector3(...de), a = this.b.get(mat) ?? { p: [], n: [], m: [] }; this.b.set(mat, a);
    const us = pts.map((q) => new THREE.Vector3(...q).sub(o)), med = us.map((q) => [q.dot(t) + sorte * 92, q.dot(bi)]); // 92 m = múltiplo das larguras de placa: outra pedra, mesma junta
    for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) { a.p.push(...pts[k]); a.n.push(nn.x, nn.y, nn.z); a.m.push(...med[k]); }
  }
  caixa(mat: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, sorte = 0) {
    const f = (a: V3, b: V3, c: V3, d: V3, o: V3) => this.poly(mat, [a, b, c, d], o, a, sorte);
    f([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, z0 < z1 ? -1 : 1]); f([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, z0 < z1 ? 1 : -1]);
    f([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); f([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]);
    f([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]); f([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
  }
  /** Parede redonda em pé (vaso): a medida corre pela volta, então a foto não emenda em cada gomo. dentro: a face olha para o meio. */
  roda(mat: string, x: number, z: number, R: number, y0: number, y1: number, gomos = 40, dentro = false) {
    const a = this.b.get(mat) ?? { p: [], n: [], m: [] }; this.b.set(mat, a); const s = dentro ? -1 : 1;
    const v = (i: number, y: number) => { const t = (i / gomos) * Math.PI * 2; a.p.push(x + Math.sin(t) * R, y, z + Math.cos(t) * R); a.n.push(Math.sin(t) * s, 0, Math.cos(t) * s); a.m.push(t * R, y - y0); };
    for (let i = 0; i < gomos; i++) for (const [j, y] of (dentro ? [[1, y0], [0, y0], [0, y1], [1, y0], [0, y1], [1, y1]] : [[0, y0], [1, y0], [1, y1], [0, y0], [1, y1], [0, y1]])) v(i + j, y);
  }
  /** Coroa ou disco deitado (r0 = 0: disco), olhando para cima. */
  coroa(mat: string, x: number, z: number, r0: number, r1: number, y: number, gomos = 40) {
    for (let i = 0; i < gomos; i++) { const q = (r: number, k: number): V3 => { const t = ((i + k) / gomos) * Math.PI * 2; return [x + Math.sin(t) * r, y, z + Math.cos(t) * r]; }; this.poly(mat, r0 ? [q(r0, 0), q(r1, 0), q(r1, 1), q(r0, 1)] : [[x, y, z], q(r1, 0), q(r1, 1)], [0, 1, 0], [x, y, z]); }
  }
  /** Barra de seção l x a, de um ponto a outro (corrimão, longarina). */
  barra(mat: string, de: V3, ate: V3, l: number, a: number) {
    const A = new THREE.Vector3(...de), B = new THREE.Vector3(...ate), d = B.clone().sub(A).normalize(), s = Math.abs(d.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : d.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), u = s.clone().cross(d);
    const q = (p: THREE.Vector3, i: number, j: number) => p.clone().addScaledVector(s, (i * l) / 2).addScaledVector(u, (j * a) / 2).toArray() as V3;
    for (const [i, j, i2, j2, n] of [[-1, -1, -1, 1, s.clone().negate()], [1, -1, 1, 1, s], [-1, 1, 1, 1, u], [-1, -1, 1, -1, u.clone().negate()]] as [number, number, number, number, THREE.Vector3][]) this.poly(mat, [q(A, i, j), q(B, i, j), q(B, i2, j2), q(A, i2, j2)], n.toArray() as V3);
    for (const [p, n] of [[A, d.clone().negate()], [B, d]] as [THREE.Vector3, THREE.Vector3][]) this.poly(mat, [q(p, -1, -1), q(p, 1, -1), q(p, 1, 1), q(p, -1, 1)], n.toArray() as V3);
  }
  montar(g: THREE.Object3D, mats: Record<string, unknown>) {
    for (const [k, a] of this.b) { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(a.p, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(a.n, 3)); geo.setAttribute("medida", new THREE.Float32BufferAttribute(a.m, 2)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(a.m, 2));
      const m = new THREE.Mesh(geo, mats[k] as THREE.Material); m.name = k; m.receiveShadow = true; m.castShadow = k === "bronze"; g.add(m); }
  }
}
