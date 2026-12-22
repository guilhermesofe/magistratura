import { describe, expect, it } from "vitest";
import { casaPendente, horaDoTurno, tresDeHoje, vence, TAREFAS_CASA } from "./casa";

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
    expect(ids(casaPendente("2027-01-01", {}))).toEqual(expect.arrayContaining(["grama"]));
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

  describe("3 por dia", () => {
    const dia = (hoje: string, feitas: Record<string, string>, ad: Record<string, string> = {}) => [
      ...casaPendente(hoje, feitas, ad).map((p) => ({ ...p, feito: false, ultima: feitas[p.id] })),
      ...TAREFAS_CASA.filter((t) => feitas[t.id] === hoje).map((t) => ({ id: t.id, titulo: t.titulo, turno: t.turno, desde: hoje, feito: true, ultima: hoje })),
    ];
    it("com tudo atrasado mostra só 3: Jimmy, uma diária e a mais atrasada", () => {
      expect(casaPendente("2026-12-22", {}).length).toBeGreaterThan(20);
      expect(ids(tresDeHoje(dia("2026-12-22", {})))).toEqual(["jimmy-racao", "cama", "lavar-roupa"]);
    });
    it("marcar não puxa outra; feitas as 3, acabou; 'Não fiz' troca", () => {
      const f = { "jimmy-racao": "2026-12-22", cama: "2026-12-22" };
      expect(ids(tresDeHoje(dia("2026-12-22", f))).sort()).toEqual(["cama", "jimmy-racao", "lavar-roupa"]);
      expect(tresDeHoje(dia("2026-12-22", { ...f, "lavar-roupa": "2026-12-22" })).every((t) => t.feito)).toBe(true);
      const troca = ids(tresDeHoje(dia("2026-12-22", {}, { cama: "2026-12-22" })));
      expect(troca).toHaveLength(3);
      expect(troca).not.toContain("cama");
    });
    it("em um mês fazendo as 3, todas as diárias passam e o Jimmy aparece todo dia", () => {
      const feitas: Record<string, string> = {}, vistas = new Set<string>();
      for (let d = 1; d <= 30; d++) {
        const hoje = `2027-01-${String(d).padStart(2, "0")}`, tres = tresDeHoje(dia(hoje, feitas));
        expect(tres).toHaveLength(3);
        expect(ids(tres)).toContain("jimmy-racao");
        for (const t of tres) { vistas.add(t.id); feitas[t.id] = hoje; }
      }
      for (const t of TAREFAS_CASA.filter((x) => x.regra.t === "diaria")) expect(vistas).toContain(t.id);
    });
  });
});
