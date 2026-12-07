import { expect, it } from "vitest";
import { escuroAgora } from "./visual";
it("dia e noite: claro das 6h às 18h", () => {
  expect(escuroAgora("auto", 10)).toBe(false);
  expect(escuroAgora("auto", 18)).toBe(true);
  expect(escuroAgora("auto", 5)).toBe(true);
  expect(escuroAgora("claro", 23)).toBe(false);
  expect(escuroAgora("escuro", 12)).toBe(true);
});
