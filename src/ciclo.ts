// Prumo — ciclo fixo de revisão do Intensivo I: 1ª revisão (entrada da fila) → 7 → 30 → 60 → 90 → 180 → 180…
import { somarDias, deIso } from "./vida";

export const INTERVALOS = [7, 30, 60, 90, 180];

/** Como fica a aula depois da revisão. `etapa` = revisões já feitas antes desta. Lembrei pouco repete o intervalo anterior. */
export function aposRevisao(etapa: number, lembrouBem: boolean, hoje: string): { etapa: number; proxima: string } {
  const n = etapa + 1;
  if (lembrouBem) return { etapa: n, proxima: somarDias(hoje, INTERVALOS[Math.min(n - 1, INTERVALOS.length - 1)]) };
  const dias = etapa === 0 ? 3 : INTERVALOS[Math.min(Math.max(0, n - 2), INTERVALOS.length - 1)];
  return { etapa: Math.max(1, etapa), proxima: somarDias(hoje, dias) };
}

/** O que fazer em cada etapa e quanto tempo leva. */
export function tipoDeRevisao(etapa: number): { nome: string; minutos: number; folha: boolean } {
  if (etapa === 0) return { nome: "1ª revisão: apostila + folha em branco", minutos: 30, folha: true };
  if (etapa === 1) return { nome: "Folha em branco e conferir", minutos: 15, folha: true };
  if (etapa === 2) return { nome: "Percorrer o palácio + prova", minutos: 10, folha: false };
  return { nome: "Só a prova do palácio", minutos: 5, folha: false };
}

/** Quantas aulas novas puxar da fila neste dia (cota por dia da semana; 0 = domingo). */
export function cotaDoDia(data: string, cota: Record<string, number>): number {
  return cota[String(deIso(data).getDay())] ?? 0;
}
