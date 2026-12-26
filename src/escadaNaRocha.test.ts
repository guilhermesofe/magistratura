import { describe, expect, it } from "vitest";
import { ANDAR, pisoDeFora, PORTA_DE_CIMA, rocha, sobeAte, vaos } from "./escadaNaRocha";
import { FORTALEZA, saidaTributario } from "./salasTributario";
import { NASCENTE } from "./salaNascente";

const anda = (de: [number, number, number], ate: (x: number, z: number, y: number) => boolean, sobe = true, p = 0.1) => { // passos pequenos, como no teclado
  const visto = new Set<string>(), fila = [de];
  while (fila.length) { const [x, z, y] = fila.pop()!, k = `${Math.round(x / p)},${Math.round(z / p)},${Math.round(y * 2)}`; if (visto.has(k)) continue; visto.add(k); if (ate(x, z, y)) return true;
    for (const [a, b] of [[p, 0], [-p, 0], [0, p], [0, -p]]) { const h = pisoDeFora(x + a, z + b, y, sobe); if (h !== null) fila.push([x + a, z + b, h]); } }
  return false;
};
describe("Tributário · a escada na rocha", () => {
  const emBaixo: [number, number, number] = [0, 0, 0], emCima: [number, number, number] = [PORTA_DE_CIMA, 0, ANDAR];
  it("sai-se por uma porta, sobe-se a escada e chega-se à porta do andar de cima; e se volta", () => {
    expect(anda(emBaixo, (x, z, y) => Math.abs(x - PORTA_DE_CIMA) < 0.3 && z > 0 && Math.abs(y - ANDAR) < 0.01)).toBe(true);
    expect(anda(emCima, (x, z, y) => Math.abs(x) < 0.3 && z > 0 && y === 0)).toBe(true);
  });
  it("duas salas por andar: da 1ª para a 2ª vai-se pela varanda, sem subir; a escada fica fechada", () => {
    expect([1, 2, 3, 4, 5].map(sobeAte)).toEqual([false, true, false, true, false]);
    expect(anda(emBaixo, (x, z, y) => Math.abs(x - PORTA_DE_CIMA) < 0.3 && z > 0 && y === 0, false)).toBe(true); expect(anda(emBaixo, (_x, _z, y) => y > 0, false)).toBe(false);
  });
  it("porta que se vê é porta que abre: só dois vãos no paredão", () => {
    for (const sobe of [true, false]) { const portais: number[][] = []; vaos({ caixa: (m: string, x0: number, x1: number, y0: number) => { if (m === "pisoTunel") portais.push([(x0 + x1) / 2, y0 + 0.2]); expect(m).not.toBe("folha"); }, poly() {} } as never, sobe);
      expect(portais.map((q) => q.map((n) => +n.toFixed(3)))).toEqual([[0, 0], [PORTA_DE_CIMA, sobe ? ANDAR : 0]]); }
  });
  it("ninguém cai no cânion, nem sobe ou desce além dos dois andares", () => {
    for (const de of [emBaixo, emCima]) expect(anda(de, (x, z, y) => z < -6 || x < -3.4 || x > 15 || y < 0 || y > ANDAR + 0.01 || z > 0.4)).toBe(false);
  });
  it("não há degrau brusco: o piso muda no máximo um degrau por passo", () => { let pior = 0; anda(emBaixo, (x, z, y) => { for (const [a, b] of [[0.05, 0], [0, 0.05]]) { const h = pisoDeFora(x + a, z + b, y); if (h !== null) pior = Math.max(pior, Math.abs(h - y)); } return false; }); expect(pior).toBeLessThan(0.25); });
  it("a sala de cima não ocupa o lugar da de baixo (a conta de onde se pisa é vista de cima)", () => { const fimDaDeBaixo = FORTALEZA.C + saidaTributario().z; expect(PORTA_DE_CIMA - NASCENTE.L / 2 - fimDaDeBaixo).toBeGreaterThan(0.3); });
  it("a rocha nunca invade a escada e é leve", () => { const g = rocha((u, v) => 0.5 + 0.5 * Math.sin(u * 40) * Math.cos(v * 31)), p = g.getAttribute("position"); expect(g.index!.count / 3).toBeLessThan(130_000); for (let i = 0; i < p.count; i++) if (p.getX(i) > -4 && p.getX(i) < 15.5 && p.getY(i) < 20) expect(p.getZ(i)).toBeGreaterThanOrEqual(-1.79); });
});
