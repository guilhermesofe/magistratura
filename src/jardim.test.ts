import { describe, expect, it } from "vitest";
import { livreNoJardim, panosDoFundo, SAIDA_DO_TERRACO } from "./jardimClassico";
describe("por onde se anda no jardim clássico", () => {
  const fim = -25.6, lado = 11.65;
  it("a porta fica livre; a floreira da pilastra, não", () => {
    for (const u of [0.45, 0.7, 1, 2]) expect(livreNoJardim(u, 0, fim, lado), `u ${u}`).toBe(true);
    for (const d of [1.4, -1.4, -4.2]) { expect(livreNoJardim(0.45, d, fim, lado)).toBe(false); expect(livreNoJardim(1.4, d, fim, lado)).toBe(true); }
  });
  it("a balaustrada acaba num pilar e sobra passagem antes da sebe do fundo", () => {
    const acaba = -(SAIDA_DO_TERRACO + 3.08 * panosDoFundo(fim));
    expect(acaba - fim).toBeGreaterThan(1.5);
    expect(livreNoJardim(4.2, acaba + 1, fim, lado)).toBe(false);
    expect(livreNoJardim(4.2, acaba - 0.8, fim, lado)).toBe(true);
  });
});
