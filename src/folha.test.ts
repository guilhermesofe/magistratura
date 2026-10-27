import { describe, expect, it } from "vitest";
import { linhasFisicas } from "./folha";

describe("folha de resposta", () => {
  it("quebra por palavras e respeita parágrafos", () => {
    expect(linhasFisicas("abc def ghi", 7)).toEqual(["abc def", "ghi"]);
    expect(linhasFisicas("um\n\ndois", 10)).toEqual(["um", "", "dois"]);
  });
});
