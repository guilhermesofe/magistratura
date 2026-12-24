/**
 * Cronograma do Sucesso: o edital inteiro (TJMG + TJBA) em 12 meses, a partir de 19/12/2026 (recomeço).
 * Base (meses 1–4) → Cobertura (5–8) → Consolidação (9–11) → Reta final (12).
 * Simulado (chefão completo) no 1º sábado de cada mês; foco ENAM nas 6 semanas antes de cada edição.
 */
export const INICIO = "2026-12-19";
export const FIM = "2027-12-18";
/** Prazo das aulas novas (decidido pelo usuário em 24/12/2026; o mesmo da meta do G7). */
export const FIM_AULAS = "2027-11-30";

export interface FaseAno { id: "base" | "cobertura" | "consolidacao" | "reta"; nome: string; meses: [number, number]; foco: string }
export const FASES_ANO: FaseAno[] = [
  { id: "base", nome: "Base", meses: [1, 4], foco: "Aula nova (Intensivo II e complementares por importância) e revisão de tudo o que já foi visto." },
  { id: "cobertura", nome: "Cobertura", meses: [5, 8], foco: "Seguir com as aulas novas e cobrir os buracos do edital com lei seca e jurisprudência vigente." },
  { id: "consolidacao", nome: "Consolidação", meses: [9, 11], foco: "Terminar as aulas novas até 30/11, com mais revisão e questões." },
  { id: "reta", nome: "Reta final", meses: [12, 12], foco: "Simulados e revisão: só o que mais cai." },
];

const dia = (iso: string) => new Date(iso + "T12:00:00");

/** Mês do cronograma (1–12) para uma data; 0 antes do início, 13 depois do fim. */
export function mesDoAno(data: string): number {
  if (data < INICIO) return 0;
  if (data > FIM) return 13;
  const a = dia(INICIO), b = dia(data);
  let m = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) m--;
  return m + 1;
}
export function faseDoAno(data: string): FaseAno {
  const m = Math.min(12, Math.max(1, mesDoAno(data)));
  return FASES_ANO.find((f) => m >= f.meses[0] && m <= f.meses[1])!;
}
/** Fração do ano já percorrida (0–1). */
export const progressoDoTempo = (data: string) => Math.min(1, Math.max(0, (dia(data).getTime() - dia(INICIO).getTime()) / (dia(FIM).getTime() - dia(INICIO).getTime())));

/** 1º sábado do mês: simulado completo (chefão). */
export function primeiroSabado(data: string) {
  const d = dia(data);
  return d.getDay() === 6 && d.getDate() <= 7;
}
/** Em foco ENAM: até 6 semanas antes de alguma das datas de prova informadas. */
export function focoEnam(data: string, provas: string[]) {
  return provas.some((p) => { const dias = (dia(p).getTime() - dia(data).getTime()) / 86_400_000; return dias >= 0 && dias <= 42; });
}

/** Balanço semanal: peso de cada matéria pelo desempenho nas questões (menos acerto → mais peso na revisão). */
export interface Desempenho { materia: string; feitas: number; acertos: number }
export function pesos(des: Desempenho[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of des) {
    if (d.feitas < 5) { out[d.materia] = 1; continue; }
    const t = d.acertos / d.feitas;
    out[d.materia] = t < 0.5 ? 2 : t < 0.65 ? 1.5 : t < 0.8 ? 1 : 0.75;
  }
  return out;
}

/**
 * Ritmo das aulas novas até FIM_AULAS. "saldo" compara com o recomeço (INICIO):
 * aulas feitas menos as que já deveriam estar feitas, contando só os dias que já terminaram (>0 na frente, <0 atrás).
 */
export function ritmoNecessario(faltam: number, hoje: string, feitas = 0) {
  const inicio = dia(INICIO), fim = dia(FIM_AULAS);
  const entre = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86_400_000);
  const dias = Math.max(1, entre(dia(hoje), fim)), todos = entre(inicio, fim);
  const passados = Math.min(todos, Math.max(0, entre(inicio, dia(hoje))));
  return { dias, porSemana: (faltam / dias) * 7, saldo: feitas - Math.floor(((faltam + feitas) * passados) / todos) };
}
