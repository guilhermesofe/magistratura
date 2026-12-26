import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { corredorNogueira, construirNogueira, lugaresNogueira, MEDIDAS_NOGUEIRA, pisoNogueira, saidaNogueira, salaAdministrativo, salaNaGaleria, SALAS_ADMINISTRATIVO } from "./salasNogueira";
import { temGaleria } from "./components/GaleriaPorDentro";

const passeia = (f: (typeof SALAS_ADMINISTRATIVO)[number], de: [number, number, number], ate: (x: number, z: number, y: number) => boolean) => { // anda de 10 em 10 cm a partir da entrada
  const visto = new Set<string>(), fila = [de]; let achou = false;
  while (fila.length) { const [x, z, y] = fila.pop()!, k = `${x.toFixed(1)},${z.toFixed(1)},${Math.round(y)}`; if (visto.has(k)) continue; visto.add(k); if (ate(x, z, y)) { achou = true; break; }
    for (const [a, b] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]]) { const h = pisoNogueira(f, x + a, z + b, y); if (h !== null && Math.abs(h - y) < 0.45) fila.push([x + a, z + b, h]); } }
  return achou;
};
describe("galeria de Administrativo: 8 salas de nogueira, por tema", () => {
  it("cada aula cai na sala do seu tema (o que vem primeiro no título)", () => {
    const s = (t: string, c = "Intensivo I") => salaAdministrativo(c, t);
    expect(s("Aula 01 · Introdução ao Direito Administrativo")).toBe("mezanino"); expect(s("Aula 06 · Poder hierárquico")).toBe("mezanino");
    expect(s("Aula 09 · Autarquias")).toBe("colunata"); expect(s("Aula 03 · Regime jurídico administrativo; princípios")).toBe("cupula");
    expect(s("Aula 15 · Atos administrativos; responsabilidade civil do Estado")).toBe("nichosluz"); expect(s("Aula 16 · Responsabilidade civil do Estado")).toBe("crepusculo");
    expect(s("Aula 04 · Desapropriação", "Intensivo II")).toBe("jardim"); expect(s("Aula 07 · Licitação", "Intensivo II")).toBe("arquivo");
    expect(s("Aula 02 · Improbidade", "Defesa do Patrimônio Público")).toBe("plenario"); expect(temGaleria("Direito Administrativo", "Intensivo I")).toBe(true);
  });
  it("Defesa do Patrimônio Público não se mistura com os Intensivos", () => {
    const i1 = { curso: "Intensivo I", titulo: "Aula 09 · Autarquias" }, i2 = { curso: "Intensivo II", titulo: "Aula 07 · Licitação" }, d = { curso: "Defesa do Patrimônio Público", titulo: "Aula 02 · Improbidade" };
    expect(salaNaGaleria(d, i2)).toBeUndefined(); expect(salaNaGaleria(i1, d)).toBeUndefined(); expect(salaNaGaleria(i1, i2)).toBe("colunata"); expect(salaNaGaleria(d, d)).toBe("plenario");
  });
  it("da entrada se chega à porta de saída em todas; no mezanino, ao balcão; no plenário, ao platô", () => {
    for (const f of SALAS_ADMINISTRATIVO) { const o = saidaNogueira(f), x = -MEDIDAS_NOGUEIRA[f].L / 2 + 0.55; expect(passeia(f, [0, -0.6, 0], (a, b, y) => a < x && Math.abs(b - o.z) < 0.6 && Math.abs(y - o.y) < 0.1), f).toBe(true); }
    expect(passeia("mezanino", [0, -1, 0], (x, z, y) => y > 2.9 && x > 4.5 && z > -4)).toBe(true); expect(passeia("mezanino", [0, -1, 0], (x, z, y) => y > 2.9 && x < -4.5 && z > -5)).toBe(true);
    expect(pisoNogueira("mezanino", 0, -8, 3)).toBeNull(); // o vazio do balcão não se pisa
  });
  it("pontos de partida livres; na rotunda, contorna-se o pedestal", () => {
    for (const f of SALAS_ADMINISTRATIVO) expect(pisoNogueira(f, f === "arquivo" ? -3.4 : 0, -0.6, 0), f).toBe(0);
    expect(pisoNogueira("cupula", 0, -7, 0)).toBeNull(); expect(passeia("cupula", [0, -0.6, 0], (_x, z) => z < -13)).toBe(true);
  });
  it("há lugar de sobra para as obras, sem repetir", () => { for (const f of SALAS_ADMINISTRATIVO) { const l = lugaresNogueira(f); expect(l.length).toBeGreaterThanOrEqual(7); expect(new Set(l.map((p) => [p.x, p.y, p.z].map((v) => v.toFixed(1)).join())).size).toBe(l.length); } });
  it("montar cada sala é rápido e leve", async () => {
    const mats = new Proxy({}, { get: (_, k) => new THREE.MeshBasicMaterial({ name: String(k) }) }) as never;
    for (const f of SALAS_ADMINISTRATIVO.filter((x) => x !== "arquivo" && x !== "jardim")) { const g = new THREE.Group(), t = performance.now(); await construirNogueira(g, f, mats, { primeira: true, ultima: false }); let tri = 0; g.traverse((o) => { const m = o as THREE.InstancedMesh; if (m.geometry) tri += (m.geometry.index?.count ?? m.geometry.getAttribute("position").count) / 3 * (m.count ?? 1); }); console.log(f, Math.round(performance.now() - t) + "ms", Math.round(tri / 1000) + "k", g.children.length); expect(tri).toBeLessThan(700_000); }
    const c = new THREE.Group(); corredorNogueira(c, 6, 2.4, mats); expect(c.children.length).toBeGreaterThan(2);
  });
});
