import { describe, expect, it } from "vitest";
import { fase } from "./ObraDaNoite";
describe("fase da obra", () => {
  it("horários", () => {
    expect(fase(20 * 60)).toBe("antes");
    expect(fase(20 * 60 + 30)).toBe("obra");
    expect(fase(21 * 60 + 20)).toBe("aviso");
    expect(fase(21 * 60 + 30)).toBe("parar");
    expect(fase(22 * 60 + 5)).toBe("depois");
  });
});
