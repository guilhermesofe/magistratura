import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { arredonda } from "./arredonda";

describe("arredonda o gato", () => {
  const b = readFileSync("public/galerias/salas/bichos/gato.bicho"), h = b.readUInt32LE(0), c = JSON.parse(b.subarray(4, 4 + h).toString()), o = b.byteOffset + 4 + h, T = c.n * c.q * 8;
  const D = new Int16Array(b.buffer.slice(o, o + T)), U = new Uint16Array(b.buffer.slice(o + T, o + T + c.n * 4)), I = new Uint16Array(b.buffer.slice(o + T + c.n * 4, o + T + c.n * 4 + c.tri * 6));
  const r = arredonda(D, U, I, c.n, c.q);
  it("ganha pontos sem mexer nos que já existiam, e cabe na foto dos quadros", () => {
    expect(r.n).toBeGreaterThan(c.n * 1.6); expect(r.n).toBeLessThanOrEqual(8192); expect(r.I.length).toBeGreaterThan(I.length * 1.8);
    for (let q = 0; q < c.q; q += 7) expect(r.D.subarray(q * r.n * 4, (q * r.n + c.n) * 4)).toEqual(D.subarray(q * c.n * 4, (q + 1) * c.n * 4));
  });
  it("não abre fresta: onde a malha era fechada, continua fechada, e a sola não desce", () => {
    const abertas = (P: Int16Array, n: number, t: Uint16Array) => { const chave = new Map<string, number>(), dono = Array.from({ length: n }, (_, k) => { const s = `${P[k * 4]},${P[k * 4 + 1]},${P[k * 4 + 2]}`; let v = chave.get(s); if (v === undefined) chave.set(s, (v = k)); return v; }), e = new Map<string, number>(); for (let i = 0; i < t.length; i += 3) for (let j = 0; j < 3; j++) { const x = dono[t[i + j]], y = dono[t[i + ((j + 1) % 3)]]; if (x === y) continue; const s = x < y ? `${x},${y}` : `${y},${x}`; e.set(s, (e.get(s) ?? 0) + 1); } return [...e.values()].filter((v) => v === 1).length; };
    expect(abertas(r.D, r.n, r.I)).toBeLessThanOrEqual(abertas(D, c.n, I) * 2);
    for (let q = 0; q < c.q; q += 5) { let antes = 1e9, depois = 1e9; for (let k = 0; k < c.n; k++) antes = Math.min(antes, D[(q * c.n + k) * 4 + 1]); for (let k = 0; k < r.n; k++) depois = Math.min(depois, r.D[(q * r.n + k) * 4 + 1]); expect(depois).toBeGreaterThanOrEqual(Math.min(antes, 0)); }
  });
});
