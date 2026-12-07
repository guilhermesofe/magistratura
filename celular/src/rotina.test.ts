import { describe, expect, it } from "vitest";
import { agendamentos, proximo, ROTINA_PADRAO, type ItemRotina } from "./rotina";

describe("avisos do celular", () => {
  it("item de todo dia vira um aviso só; dias úteis viram 5 (weekday 2 a 6)", () => {
    const r: ItemRotina[] = [
      { titulo: "Remédio", hora: "08:30", dias: [0, 1, 2, 3, 4, 5, 6], ativo: true },
      { titulo: "Trabalho", hora: "12:00", dias: [1, 2, 3, 4, 5], ativo: true },
      { titulo: "Desligado", hora: "10:00", dias: [1], ativo: false },
    ];
    const a = agendamentos(r);
    expect(a.filter((x) => x.titulo === "Remédio")).toEqual([{ id: 9, titulo: "Remédio", hora: 8, minuto: 30 }]);
    expect(a.filter((x) => x.titulo === "Trabalho").map((x) => x.weekday)).toEqual([2, 3, 4, 5, 6]);
    expect(a.some((x) => x.titulo === "Desligado")).toBe(false);
  });

  it("ids não se repetem na rotina padrão", () => {
    const ids = agendamentos(ROTINA_PADRAO).map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("próximo aviso: domingo 18h05 → revisões às 18h30; trabalho só em dia útil", () => {
    const dom = new Date(2026, 11, 6, 18, 5); // domingo
    expect(proximo(ROTINA_PADRAO, dom)?.item.titulo).toMatch(/revisões/i);
    const r: ItemRotina[] = [{ titulo: "Trabalho", hora: "12:00", dias: [1, 2, 3, 4, 5], ativo: true }];
    expect(proximo(r, dom)?.quando.getDay()).toBe(1);
  });
});
