import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("ninguém usa confirm() nem alert(): no aplicativo eles não aparecem e contam como sim (use perguntar e avisar)", () => {
  const arquivos = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !/\.test\.|^teste|perguntar\.ts$/.test(f)); expect(arquivos.length).toBeGreaterThan(50);
  for (const f of arquivos) expect(readFileSync(`src/${f}`, "utf8").split("\n").filter((l) => /(^|[^.\w])(window\.)?(confirm|alert|prompt)\(/.test(l)), f).toEqual([]);
});
