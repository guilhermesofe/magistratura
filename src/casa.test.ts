import { describe, expect, it } from "vitest";
import { casaPendente, horaDoTurno, vence, TAREFAS_CASA } from "./casa";

const ids = (l: { id: string }[]) => l.map((x) => x.id);
describe("tarefas da casa", () => {
  it("segunda 07/12: diárias + lavar roupa; sem banheiro", () => {
    const l = ids(casaPendente("2026-12-07", {}));
    expect(l).toEqual(expect.arrayContaining(["louca", "jimmy-racao", "lavar-roupa"]));
    expect(l).not.toContain("banheiro");
  });
  it("não fez: acumula para o dia seguinte, com a data de quando venceu", () => {
    const l = casaPendente("2026-12-09", { "lavar-roupa": "2026-11-30" });
    expect(l.find((x) => x.id === "lavar-roupa")?.desde).toBe("2026-12-07");
    expect(l.find((x) => x.id === "banheiro")?.desde).toBe("2026-12-08");
  });
  it("fez: sai da lista até vencer de novo", () => {
    expect(ids(casaPendente("2026-12-09", { "lavar-roupa": "2026-12-08" }))).not.toContain("lavar-roupa");
    expect(ids(casaPendente("2026-12-14", { "lavar-roupa": "2026-12-08" }))).toContain("lavar-roupa");
  });
  it("diária atrasada aparece uma vez, desde ontem", () => {
    const l = casaPendente("2026-12-20", { louca: "2026-12-10" });
    expect(l.filter((x) => x.id === "louca")).toEqual([{ id: "louca", titulo: "Lavar a louça", turno: "noite", desde: "2026-12-19" }]);
  });
  it("adiada hoje some só hoje", () => {
    expect(ids(casaPendente("2026-12-07", {}, { louca: "2026-12-07" }))).not.toContain("louca");
  });
  it("contas no dia 1, mensal no 1º sábado, dentista em jan e jul", () => {
    expect(ids(casaPendente("2027-01-01", {}))).toEqual(expect.arrayContaining(["conta-aluguel", "grama"]));
    const sab = TAREFAS_CASA.find((t) => t.id === "geladeira-dentro")!;
    expect(vence(sab.regra, "2027-01-02")).toBe(true);
    expect(vence(sab.regra, "2027-01-09")).toBe(false);
    expect(TAREFAS_CASA.filter((t) => t.id.startsWith("dentista")).length).toBe(2);
    expect(TAREFAS_CASA.some((t) => /reciclável|despensa|documentos|dedetiza/i.test(t.titulo))).toBe(false);
  });
  it("tudo depois do trabalho, às 20h", () => {
    expect(new Set(TAREFAS_CASA.map((t) => t.turno))).toEqual(new Set(["noite"]));
    expect(horaDoTurno("noite", "2026-12-12").hora).toBe("20:00");
  });
});
