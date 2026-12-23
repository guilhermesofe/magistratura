import { expect, it } from "vitest";
import { clareiaSombras } from "./molduras";
it("pintura escura clareia mais; a clara fica como é", () => {
  expect(clareiaSombras(0.2)).toBeLessThan(clareiaSombras(0.35)); expect(clareiaSombras(0.2)).toBeGreaterThan(0.6); expect(clareiaSombras(0.5)).toBe(1); expect(clareiaSombras(0.9)).toBe(1);
});
