import { describe, expect, it } from "vitest";
import { cabeNoDia, diasAte, estadoDoDia, interpretar, lerValor, proximoVencimento, sequencia, type EstadoDia } from "./vida";

describe("contas", () => {
  it("próximo vencimento mensal mantém o dia e respeita o fim do mês", () => {
    expect(proximoVencimento("2026-12-10", "mensal")).toBe("2027-01-10");
    expect(proximoVencimento("2026-01-31", "mensal")).toBe("2026-02-28");
    expect(proximoVencimento("2026-02-28", "mensal", 31)).toBe("2026-03-31");
    expect(proximoVencimento("2026-05-15", "anual")).toBe("2027-05-15");
    expect(proximoVencimento("2026-05-15", "nao")).toBeNull();
  });
  it("dias até o vencimento", () => {
    expect(diasAte("2026-12-03", "2026-12-01")).toBe(2);
    expect(diasAte("2026-11-30", "2026-12-01")).toBe(-1);
  });
  it("lê valores em reais", () => {
    expect(lerValor("186,40")).toBe(18640);
    expect(lerValor("1.240,15")).toBe(124015);
    expect(lerValor("99")).toBe(9900);
  });
});

describe("constância", () => {
  it("classifica o dia", () => {
    expect(estadoDoDia(130, false)).toBe("cheio");
    expect(estadoDoDia(5, false)).toBe("minimo");
    expect(estadoDoDia(0, true)).toBe("folga");
    expect(estadoDoDia(2, false)).toBe("vazio");
  });
  it("um dia vazio por semana não quebra a sequência; o segundo quebra", () => {
    // 2026-11-23 (seg) a 2026-12-01 (ter)
    const dias: Record<string, EstadoDia> = {
      "2026-11-22": "cheio", "2026-11-23": "cheio", "2026-11-24": "minimo", "2026-11-25": "vazio", "2026-11-26": "cheio",
      "2026-11-27": "cheio", "2026-11-28": "minimo", "2026-11-29": "cheio", "2026-11-30": "cheio",
    };
    // hoje (01/12) vazio não conta nem quebra; 25/11 é a folga daquela semana; 21/11 sem registro → folga da semana anterior, e 20/11 encerra
    const r = sequencia(dias, "2026-12-01");
    expect(r.dias).toBe(8);
    dias["2026-11-26"] = "vazio";
    expect(sequencia(dias, "2026-12-01").dias).toBe(4);
  });
});

describe("caixa de entrada", () => {
  const hoje = "2026-12-01"; // terça
  it("reconhece conta com valor, dia e repetição", () => {
    const s = interpretar("pagar luz dia 10 todo mês R$ 186,40", hoje);
    expect(s).toMatchObject({ tipo: "conta", data: "2026-12-10", valor: 18640, repete: "mensal" });
    expect(s.titulo).toBe("Pagar luz");
  });
  it("dia já passado no mês vai para o mês seguinte", () => {
    expect(interpretar("boleto do condomínio dia 1", "2026-12-05").data).toBe("2027-01-01");
  });
  it("reconhece compromisso com data e hora", () => {
    const s = interpretar("dentista 05/12 16h30", hoje);
    expect(s).toMatchObject({ tipo: "compromisso", data: "2026-12-05", hora: "16:30", titulo: "Dentista" });
  });
  it("amanhã e dia da semana", () => {
    expect(interpretar("ligar para o contador amanhã", hoje)).toMatchObject({ tipo: "tarefa", data: "2026-12-02", titulo: "Ligar para o contador" });
    expect(interpretar("reunião sexta às 9h", hoje)).toMatchObject({ tipo: "compromisso", data: "2026-12-04", hora: "09:00" });
  });
  it("sem data fica como tarefa", () => {
    expect(interpretar("Renovar a CNH", hoje)).toMatchObject({ tipo: "tarefa", data: null, titulo: "Renovar a CNH" });
  });
});

describe("o dia cabe", () => {
  it("compara planejado e livre", () => {
    expect(cabeNoDia(370, 14 * 60 + 10, 19 * 60 + 40)).toMatchObject({ livres: 330, sobra: -40, cabe: false });
    expect(cabeNoDia(60, 600, 700).cabe).toBe(true);
  });
});
