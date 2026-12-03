// Caderno de erros do G7: regras de revisão espaçada (puras, testáveis).
// Plano de estudos: rever cada erro em 1, 7 e 30 dias; no máximo 5 cartões novos por dia; revisão até 35 min.
import { somarDias } from "./vida";

export const INTERVALOS = [1, 7, 30] as const;
export const NOVOS_POR_DIA = 5;
export const MINUTOS_REVISAO = 35;
export type Motivo = "regra" | "atencao" | "chute";

/** Primeira revisão de um erro anotado hoje. */
export const primeiraRevisao = (hoje: string) => somarDias(hoje, INTERVALOS[0]);

/**
 * Depois de rever: lembrou → avança (1 → 7 → 30 dias → fixado);
 * esqueceu → volta ao começo e revê amanhã.
 */
export function aposRever(etapa: number, lembrou: boolean, hoje: string): { etapa: number; proxima: string | null } {
  if (!lembrou) return { etapa: 0, proxima: somarDias(hoje, INTERVALOS[0]) };
  const nova = etapa + 1;
  if (nova >= INTERVALOS.length) return { etapa: INTERVALOS.length, proxima: null };
  return { etapa: nova, proxima: somarDias(hoje, INTERVALOS[nova]) };
}

/** Quantos cartões novos ainda cabem hoje. */
export const novosRestantes = (criadosHoje: number) => Math.max(0, NOVOS_POR_DIA - criadosHoje);

/** Só vira cartão o erro por não saber a regra; desatenção e chute ficam só anotados. */
export const viraCartao = (m: Motivo) => m === "regra";
