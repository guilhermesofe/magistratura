import { describe, expect, it } from "vitest";
import { AGENDA_PADRAO, montarAgenda, ordenarIneditas, previsao, type ItemAgenda } from "./agenda";

const SEM_ENAM = { ...AGENDA_PADRAO, enamAte: null, diaFixo: false };

const it_ = (id: number, materia: string, curso: string, aula: number, status: "inedita" | "revisao" = "inedita"): ItemAgenda =>
  ({ id, titulo: `Aula ${String(aula).padStart(2, "0")} · x`, materia, curso, aula, status });

describe("agenda", () => {
  it("dia útil: aula nova de manhã, questões e revisões à noite", () => {
    const seg = new Date(2026, 9, 26); // segunda
    const { blocos } = montarAgenda(SEM_ENAM, seg, [it_(1, "Direito Civil", "Intensivo I", 25)], [it_(2, "Direito Penal", "Intensivo I", 3, "revisao")]);
    expect(blocos[0]).toMatchObject({ inicio: "09:00", fim: "11:55", tipo: "aula", itemId: 1 });
    expect(blocos[1]).toMatchObject({ inicio: "11:55", fim: "12:25", tipo: "questoes", titulo: "Questões da apostila lida", itemId: 1 });
    expect(blocos.find((b) => b.inicio === "19:00")?.titulo).toMatch(/Treino diário/);
    expect(blocos.find((b) => b.tipo === "questoes" && b.inicio === "19:45")).toBeTruthy();
    expect(blocos.find((b) => b.tipo === "revisao")).toMatchObject({ inicio: "20:15", itemId: 2 });
  });

  it("intercala matérias e começa pelo Intensivo I", () => {
    const o = ordenarIneditas([it_(1, "Direito Civil", "Intensivo II", 1), it_(2, "Direito Civil", "Intensivo II", 2), it_(3, "Direito Penal", "Intensivo II", 5), it_(4, "Direito Penal", "Intensivo I", 23)]);
    expect(o.map((i) => i.id)).toEqual([4, 1, 3, 2]);
  });

  it("prevê o término das aulas novas", () => {
    const { porSemana, termino } = previsao(SEM_ENAM, 7, new Date(2026, 9, 26));
    expect(porSemana).toBe(9); // 5 manhãs + 2 × (manhã e tarde)
    expect(termino?.getDate()).toBe(31); // seg a sex (5) + sábado (2)
  });

  it("até o ENAM: bateria de questões à noite e simulado no sábado à tarde", () => {
    const seg = new Date(2026, 9, 26);
    const { blocos } = montarAgenda({ ...AGENDA_PADRAO, diaFixo: false }, seg, [it_(1, "Direito Civil", "Intensivo I", 25)], []);
    expect(blocos.find((b) => b.inicio === "19:00")?.titulo).toMatch(/Bateria ENAM: 16 questões/);
    const sab = new Date(2026, 9, 31);
    const s2 = montarAgenda({ ...AGENDA_PADRAO, diaFixo: false }, sab, [it_(1, "Direito Civil", "Intensivo I", 25), it_(2, "Direito Penal", "Intensivo I", 23)], []);
    expect(s2.blocos.find((b) => b.inicio === "14:30")?.titulo).toMatch(/Simulado ENAM/);
  });

  it("no foco ENAM, aulas de matérias do ENAM vêm antes", () => {
    const o = ordenarIneditas([it_(1, "Direito Tributário", "Intensivo II", 1), it_(2, "Direito Civil", "Intensivo II", 2)], true);
    expect(o.map((i) => i.id)).toEqual([2, 1]);
  });
});

describe("aula nova de manhã mesmo com revisão geral pendente", () => {
  it("manhã com aula nova e noite com revisão geral", async () => {
    const { montarAgenda, AGENDA_PADRAO, ordenarRevisaoGeral } = await import("./agenda");
    const cfg = { ...AGENDA_PADRAO, enamAte: null, diaFixo: false };
    const g = (id: number, materia: string) => ({ id, titulo: `Aula ${id} · x`, materia, curso: "Intensivo I", aula: id, status: "revisao" as const });
    const { blocos } = montarAgenda(cfg, new Date(2026, 9, 27), [{ id: 99, titulo: "Aula 04 · y", materia: "Direito Civil", curso: "Intensivo II", aula: 4, status: "inedita" }], [], [g(1, "Direito Penal"), g(2, "Direito Civil")]);
    expect(blocos[0]).toMatchObject({ tipo: "aula", inicio: "09:00", itemId: 99 });
    expect(blocos.some((b) => b.tipo === "revisao" && b.itemId === 1)).toBe(true);
    const o = ordenarRevisaoGeral([g(1, "Direito Civil"), g(2, "Direito Penal"), g(3, "Direito Processual Penal"), g(4, "Direito Penal")]);
    expect(o.map((x) => x.materia)).toEqual(["Direito Penal", "Direito Processual Penal", "Direito Civil", "Direito Penal"]);
  });
});

describe("diluir atraso", () => {
  it("prioriza ENAM e as mais erradas; espalha o resto em 5 dias", async () => {
    const { priorizarRevisoes, diluir } = await import("./agenda");
    const r = (id: number, materia: string, ef: number) => ({ id, titulo: "x", materia, curso: null, aula: 1, status: "revisao" as const, ef, proxima_revisao: "2026-10-20" });
    const o = priorizarRevisoes([r(1, "Direito Tributário", 1.3), r(2, "Direito Civil", 2.5), r(3, "Direito Constitucional", 2.0)], true);
    expect(o.map((x) => x.id)).toEqual([3, 2, 1]);
    expect(diluir([7, 8, 9, 10, 11, 12]).map((x) => x.emDias)).toEqual([1, 2, 3, 4, 5, 1]);
  });
});

describe("aula nova só com leitura (sem blocos de vídeo)", () => {
  it("mesmo com blocosPorAula salvo, a aula vira leitura + questões da apostila", async () => {
    const { montarAgenda, AGENDA_PADRAO } = await import("./agenda");
    const cfg = { ...AGENDA_PADRAO, enamAte: null, diaFixo: false, revisarAntes: false, blocosPorAula: 5, minutosBloco: 30,
      util: [{ inicio: "08:30", fim: "12:30", aulaNova: true }] };
    const a = (id: number, vistos = 0) => ({ id, titulo: `Aula ${id} · x`, materia: "Direito Civil", curso: "Intensivo II", aula: id, status: "inedita" as const, blocosVistos: vistos });
    const { blocos } = montarAgenda(cfg, new Date(2026, 11, 2), [a(1, 3), a(2)], []);
    const aulas = blocos.filter((b) => b.tipo === "aula");
    expect(aulas.every((b) => b.bloco === undefined)).toBe(true);
    expect(blocos.some((b) => b.titulo === "Questões da apostila lida" && b.itemId === 1)).toBe(true);
  });
});

describe("sem acúmulo de um dia para o outro", () => {
  it("revisão atrasada segue o próprio ciclo até depois de hoje", async () => {
    const { proximaSemAcumular } = await import("./agenda");
    expect(proximaSemAcumular("2026-11-10", 7, "2026-11-19")).toBe("2026-11-24");
    expect(proximaSemAcumular("2026-11-18", 1, "2026-11-19")).toBe("2026-11-20");
    expect(proximaSemAcumular("2026-11-19", 30, "2026-11-19")).toBe("2026-12-19");
    expect(proximaSemAcumular("2026-11-18", 0, "2026-11-19")).toBe("2026-11-20");
  });
});

describe("dia fixo: 5h30 nos dias úteis, mais no fim de semana", () => {
  const it_ = (id: number, status: "inedita" | "revisao"): ItemAgenda => ({ id, titulo: `Aula ${id}`, materia: "Direito Civil", curso: "Intensivo I", aula: id, status });
  const m = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
  const total = (bs: { inicio: string; fim: string }[]) => bs.reduce((s, b) => s + m(b.fim) - m(b.inicio), 0);
  it("dia útil: 1 aula, 1 revisão, questões, oral e dissertação, até 5h30", async () => {
    const { DIA_FIXO_PADRAO, MAXIMO_DIA_UTIL, minutosDiaFixo } = await import("./agenda");
    expect(minutosDiaFixo(DIA_FIXO_PADRAO)).toBeLessThanOrEqual(MAXIMO_DIA_UTIL);
    const terca = new Date(2027, 0, 5);
    const { blocos } = montarAgenda({ ...AGENDA_PADRAO, enamAte: null }, terca, [it_(1, "inedita"), it_(2, "inedita")], [it_(3, "revisao"), it_(4, "revisao")]);
    expect(blocos.filter((b) => b.tipo === "aula").map((b) => b.itemId)).toEqual([1]);
    expect(blocos.filter((b) => b.tipo === "revisao").map((b) => b.itemId)).toEqual([3]);
    expect(blocos.some((b) => /Dissertação/.test(b.titulo))).toBe(true);
    expect(blocos.some((b) => /oral/i.test(b.titulo))).toBe(true);
    expect(total(blocos)).toBeLessThanOrEqual(330);
  });
  it("fim de semana: mais treino à tarde, ainda 1 aula e 1 revisão", () => {
    const sabado = new Date(2027, 0, 9);
    const { blocos } = montarAgenda({ ...AGENDA_PADRAO, enamAte: null }, sabado, [it_(1, "inedita")], [it_(3, "revisao"), it_(4, "revisao")]);
    expect(blocos.filter((b) => b.tipo === "revisao")).toHaveLength(1);
    expect(total(blocos)).toBeGreaterThan(330);
    expect(blocos.some((b) => /Sentença cível completa/.test(b.titulo))).toBe(true);
    const domingo = montarAgenda({ ...AGENDA_PADRAO, enamAte: null }, new Date(2027, 0, 10), [it_(1, "inedita")], []).blocos;
    expect(domingo.some((b) => /Sentença penal completa/.test(b.titulo))).toBe(true);
  });
});
