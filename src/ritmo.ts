// Ritmo até o fim do acesso ao G7: quantas horas de vídeo por semana para terminar a tempo.
import { diasAte } from "./vida";

export interface ConfigRitmo { fim: string; base: string; horasBase: number; horasRestantes: number; velocidade: number; limite?: string; /** dia em que você digitou as horas; sem ele, vale a base */ em?: string }
export interface Ritmo {
  semanas: number;          // semanas que faltam (mínimo 1)
  horasReais: number;       // horas de vídeo que faltam, já na velocidade escolhida
  porSemana: number;        // meta de horas por semana
  porDiaUtil: number;       // meta por dia útil, se a semana tiver 5 dias de estudo
  esperado: number;         // horas que deveriam faltar hoje, num ritmo constante desde a base
  folga: number;            // >0 adiantado, <0 atrasado (em horas de vídeo)
  prazo: string;            // data que a meta mira: o fim planejado ou, se atrasou, um prazo empurrado até o limite
  ajustado: boolean;        // o prazo foi empurrado por atraso
}

const somar = (iso: string, dias: number) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + dias); return d.toISOString().slice(0, 10); };

export function calcularRitmo(c: ConfigRitmo, hoje: string): Ritmo {
  const dias = Math.max(1, diasAte(c.fim, hoje));
  const vel = c.velocidade > 0 ? c.velocidade : 1;
  const horasReais = c.horasRestantes / vel;
  // Ritmo planejado: o mesmo de quando a meta foi feita. Atrasou? Empurra o prazo (até o limite) em vez de apertar a semana.
  const planejado = c.horasBase / vel / Math.max(1, Math.ceil(Math.max(1, diasAte(c.fim, c.base)) / 7));
  let prazo = c.fim, ajustado = false;
  if (c.limite && c.limite > c.fim && horasReais / Math.max(1, Math.ceil(dias / 7)) > planejado * 1.05) {
    const necessario = somar(hoje, Math.ceil(horasReais / planejado) * 7);
    prazo = necessario < c.limite ? necessario : c.limite;
    ajustado = true;
  }
  const semanas = Math.max(1, Math.ceil(Math.max(1, diasAte(prazo, hoje)) / 7));
  const porSemana = horasReais / semanas;
  const total = Math.max(1, diasAte(c.fim, c.base));
  const passados = Math.min(total, Math.max(0, total - dias));
  const esperado = c.horasBase * (1 - passados / total);
  return { semanas, horasReais, porSemana, porDiaUtil: porSemana / 5, esperado, folga: esperado - c.horasRestantes, prazo, ajustado };
}

/** Horas que faltam hoje: tira, das horas digitadas, a parte das aulas concluídas depois disso (duração média). */
export const horasEstimadas = (horas: number, faltam: number, feitas: number) => (faltam + feitas > 0 ? (horas * faltam) / (faltam + feitas) : horas);

/** "1h30", "45 min" */
export function formatarHoras(h: number): string {
  const m = Math.round(h * 60);
  if (m < 60) return `${m} min`;
  const hh = Math.floor(m / 60), mm = m % 60;
  return mm ? `${hh}h${String(mm).padStart(2, "0")}` : `${hh}h`;
}
