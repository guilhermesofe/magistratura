import { describe, expect, it } from "vitest";
import { PERFIL_VAZIO, concluirFase, faseAtual, fasesDoDia, nivel, vencerDia } from "./trilha";

describe("trilha do dia", () => {
  it("dia útil tem 8 fases; sábado sentença cível com chefão; domingo penal", () => {
    expect(fasesDoDia(new Date("2026-11-19T12:00:00")).map((f) => f.id)).toEqual(["aquecimento", "aula", "revisao", "juris", "questoes", "arena", "oral", "escrita"]);
    const sab = fasesDoDia(new Date("2026-11-21T12:00:00"));
    expect(sab[sab.length - 1].id).toBe("chefao");
    expect(sab.find((f) => f.id === "escrita")!.nome).toBe("Sentença cível");
    expect(fasesDoDia(new Date("2026-11-22T12:00:00")).find((f) => f.id === "escrita")!.nome).toBe("Sentença penal");
  });
  it("fase atual é a primeira não feita", () => {
    const f = fasesDoDia(new Date("2026-11-19T12:00:00"));
    expect(faseAtual(f, { data: "x", feitas: { aquecimento: 3 } })).toBe(1);
  });
  it("sequência: escudo cobre um dia perdido por semana", () => {
    let p = vencerDia(PERFIL_VAZIO, "2026-11-16").perfil;
    p = vencerDia(p, "2026-11-17").perfil;
    const r = vencerDia(p, "2026-11-19");
    expect(r.usouEscudo).toBe(true);
    expect(r.perfil.sequencia).toBe(3);
    expect(vencerDia(r.perfil, "2026-11-21").perfil.sequencia).toBe(1);
  });
  it("níveis e XP", () => {
    expect(nivel(0).nome).toBe("Estagiário");
    expect(nivel(9000).nome).toBe("Juiz Substituto");
    const f = fasesDoDia(new Date("2026-11-19T12:00:00"))[1];
    expect(concluirFase(PERFIL_VAZIO, f, 3).xp).toBe(150);
  });
});
