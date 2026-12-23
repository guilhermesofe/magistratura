import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { FIGURAS } from "./pedraCivica";
it("figuras dos elementos: uma diferente por sala, e o arquivo de cada uma existe", () => {
  const l = Object.values(FIGURAS); expect(l.length).toBe(17); expect(new Set(l).size).toBe(17); for (const n of l) expect(existsSync(`public/galerias/salas/civica/figuras/${n}.glb`), n).toBe(true);
  for (const s of ["janelas", "espelho", "fenda", "oceano"]) expect(FIGURAS[s]).toBeUndefined(); // a parede do fundo delas já tem janela, leões ou mar
});
