// Ritmo até o fim do acesso ao G7: quantas horas de vídeo por semana para terminar a tempo.
import { diasAte } from "./vida";

export interface ConfigRitmo { fim: string; base: string; horasBase: number; horasRestantes: number; velocidade: number }
export interface Ritmo {
  semanas: number;          // semanas que faltam (mínimo 1)
  horasReais: number;       // horas de vídeo que faltam, já na velocidade escolhida
  porSemana: number;        // meta de horas por semana
  porDiaUtil: number;       // meta por dia útil, se a semana tiver 5 dias de estudo
  esperado: number;         // horas que deveriam faltar hoje, num ritmo constante desde a base
  folga: number;            // >0 adiantado, <0 atrasado (em horas de vídeo)
}

export function calcularRitmo(c: ConfigRitmo, hoje: string): Ritmo {
  const dias = Math.max(1, diasAte(c.fim, hoje));
  const semanas = Math.max(1, Math.ceil(dias / 7));
  const vel = c.velocidade > 0 ? c.velocidade : 1;
  const horasReais = c.horasRestantes / vel;
  const porSemana = horasReais / semanas;
  const total = Math.max(1, diasAte(c.fim, c.base));
  const passados = Math.min(total, Math.max(0, total - dias));
  const esperado = c.horasBase * (1 - passados / total);
  return { semanas, horasReais, porSemana, porDiaUtil: porSemana / 5, esperado, folga: esperado - c.horasRestantes };
}

/** "1h30", "45 min" */
export function formatarHoras(h: number): string {
  const m = Math.round(h * 60);
  if (m < 60) return `${m} min`;
  const hh = Math.floor(m / 60), mm = m % 60;
  return mm ? `${hh}h${String(mm).padStart(2, "0")}` : `${hh}h`;
}
