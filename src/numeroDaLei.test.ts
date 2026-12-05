import { describe, expect, it } from "vitest";
import { CATALOGO, numeroDaLei } from "./leis";

describe("número da lei", () => {
  it("mostra só número e ano", () => {
    const n = (id: string) => numeroDaLei(CATALOGO.find((l) => l.id === id)!);
    expect(n("cpc")).toBe("Lei 13.105/2015");
    expect(n("cp")).toBe("Decreto-Lei 2.848/1940");
    expect(n("lindb")).toBe("Decreto-Lei 4.657/1942");
    expect(n("kandir")).toBe("Lei Complementar 87/1996");
    expect(n("cf")).toBe("CF/1988");
  });
});
