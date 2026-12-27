import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { lugarDaEsfera, SIMBOLOS, type Esfera } from "./esferas";
const todas = Object.entries(JSON.parse(readFileSync("public/galerias/esferas.json", "utf8")) as Record<string, Esfera[]>), legendas = JSON.parse(readFileSync("public/galerias/legendas.json", "utf8"));
it("cada esfera está numa obra que existe, com símbolo conhecido; prazo é sempre ampulheta; sentido objetivo, motor", () => {
  for (const m of ["ampulheta", "motor", "homem-e-alma", "lupa", "livro", "vaso", "funil", "dama-da-justica", "homem-que-escolhe"]) expect(existsSync(`public/galerias/salas/${m}.glb`)).toBe(true); expect(JSON.parse(readFileSync("public/galerias/salas/materia.json", "utf8"))).toHaveLength(128);
  for (const [obra, l] of todas) { expect(legendas[obra], obra).toBeTruthy(); for (const e of l) { expect(SIMBOLOS).toContain(e.simbolo); expect(e.titulo).toBeTruthy(); if (/\b(prazo|dias?|m[eê]s|meses|anos?|horas?)\b/i.test(e.titulo)) expect(e.simbolo, e.titulo).toBe("ampulheta"); if (/sentido objetivo/i.test(e.titulo)) expect(e.simbolo, e.titulo).toBe("motor"); if (/sentido subjetivo/i.test(e.titulo)) expect(e.simbolo, e.titulo).toBe("alma"); } }
});
it("nenhuma esfera cobre a obra, o poste ou outra esfera", () => {
  for (const [obra, l] of todas) l.forEach((e, i) => { expect(Math.abs(e.d) - e.r * 1.24, `${obra} ${e.titulo}`).toBeGreaterThan(e.d < 0 && e.y < 2 ? 1.45 : 1); expect(e.y - e.r).toBeGreaterThan(0.6); expect(e.y + e.r).toBeLessThan(3.5);
    for (const f of l.slice(i + 1)) expect(Math.hypot(e.d - f.d, e.y - f.y), `${e.titulo} × ${f.titulo}`).toBeGreaterThan(e.r + f.r + 0.25); });
});
it("d positivo fica à direita de quem olha a obra", () => {
  const p = lugarDaEsfera({ d: 2, r: 0.3 }, { x: 7.5, z: -8 }, { x: -1, z: 0 }); expect(p.z).toBeCloseTo(-6); expect(p.x).toBeCloseTo(6.7); // olhando para +x, a direita é +z
  const q = lugarDaEsfera({ d: 2, r: 0.3 }, { x: 0, z: -25 }, { x: 0, z: 1 }); expect(q.x).toBeCloseTo(2); expect(q.z).toBeCloseTo(-24.2);
});
