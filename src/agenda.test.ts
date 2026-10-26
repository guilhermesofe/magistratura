import { describe, expect, it } from "vitest";
import { AGENDA_PADRAO, montarAgenda, ordenarIneditas, previsao, type ItemAgenda } from "./agenda";

const it_ = (id: number, materia: string, curso: string, aula: number, status: "inedita" | "revisao" = "inedita"): ItemAgenda =>
  ({ id, titulo: `Aula ${String(aula).padStart(2, "0")} · x`, materia, curso, aula, status });

describe("agenda", () => {
  it("dia útil: aula nova de manhã, questões e revisões à noite", () => {
    const seg = new Date(2026, 9, 26); // segunda
    const { blocos } = montarAgenda(AGENDA_PADRAO, seg, [it_(1, "Direito Civil", "Intensivo I", 25)], [it_(2, "Direito Penal", "Intensivo I", 3, "revisao")]);
    expect(blocos[0]).toMatchObject({ inicio: "09:00", fim: "12:15", tipo: "aula", itemId: 1 });
    expect(blocos.find((b) => b.inicio === "19:00")?.titulo).toMatch(/Treino diário/);
    expect(blocos.find((b) => b.tipo === "questoes" && b.inicio === "19:45")).toBeTruthy();
    expect(blocos.find((b) => b.tipo === "revisao")).toMatchObject({ inicio: "20:15", itemId: 2 });
  });

  it("intercala matérias e começa pelo Intensivo I", () => {
    const o = ordenarIneditas([it_(1, "Direito Civil", "Intensivo II", 1), it_(2, "Direito Civil", "Intensivo II", 2), it_(3, "Direito Penal", "Intensivo II", 5), it_(4, "Direito Penal", "Intensivo I", 23)]);
    expect(o.map((i) => i.id)).toEqual([4, 1, 3, 2]);
  });

  it("prevê o término das aulas novas", () => {
    const { porSemana, termino } = previsao(AGENDA_PADRAO, 7, new Date(2026, 9, 26));
    expect(porSemana).toBe(9); // 5 manhãs + 2 × (manhã e tarde)
    expect(termino?.getDate()).toBe(31); // seg a sex (5) + sábado (2)
  });
});
