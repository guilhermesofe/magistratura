import { readFileSync } from "node:fs";
import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { ajustar, linhasDaLegenda, lugarDoPoste, type Legenda } from "./posteDaObra";

const ler = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const legendas = ler("public/galerias/legendas.json") as Record<string, Legenda>;
const SEM_PECA = ["galerias/constitucional-1#500"]; // o busto de César não está no .glb
describe("poste com a legenda ao lado de cada obra", () => {
  it("toda obra tem a legenda completa", () => {
    for (const g of new Set((ler("public/galerias/obras-apostila.json") as { galeria: string }[]).map((e) => e.galeria)))
      for (const o of new Set((ler(`public/${g}.obras.json`) as { id: string }[]).map((x) => x.id.split("-")[0]))) {
        const k = `${g}#${o}`; if (SEM_PECA.includes(k)) continue;
        for (const c of ["autor", "vida", "titulo", "traducao", "data", "material", "onde"] as const) expect(legendas[k]?.[c], `${k} ${c}`).toBeTruthy();
      }
  });
  it("nenhuma linha é cortada e a placa toda cabe", () => {
    const mede = (t: string) => t.length * 0.55;
    for (const [k, l] of Object.entries(legendas)) { const a = ajustar(linhasDaLegenda(l), 880, 680, mede); expect(a.alt, k).toBeLessThanOrEqual(680); expect(a.px, k).toBeGreaterThan(30);
      for (const li of a.linhas) { expect(li.partes.join(" ")).toBe(li.t); for (const p of li.partes) expect(mede(p) * li.tam * a.px, p).toBeLessThanOrEqual(880); } }
  });
  it("fica ao lado da obra, sem encostar nela, à esquerda de quem olha", () => {
    for (const lado of [1, -1]) { const p = lugarDoPoste(new Vector3(0.2, 2, 3), lado, -lado, true); expect(Math.abs(p.z)).toBeGreaterThan(1.5 + 0.18); expect(Math.sign(p.z)).toBe(-lado); }
  });
});
