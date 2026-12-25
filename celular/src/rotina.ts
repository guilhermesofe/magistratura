/**
 * Avisos do celular: só o que o Prumo usa hoje (aula, revisões e a rotina da casa) e os horários de vida.
 * Editáveis no app (menu → Avisos). dias: 0 = domingo … 6 = sábado.
 */
export interface ItemRotina { titulo: string; hora: string; dias: number[]; ativo: boolean }

const TODOS = [0, 1, 2, 3, 4, 5, 6];
const UTEIS = [1, 2, 3, 4, 5];
export const AULA_DO_DIA = "Aula do dia";

export const ROTINA_PADRAO: ItemRotina[] = [
  { titulo: "Remédio (Venvanse e Atentah) e café", hora: "08:30", dias: TODOS, ativo: true },
  { titulo: AULA_DO_DIA, hora: "09:00", dias: TODOS, ativo: true },
  { titulo: "Trabalho na Prefeitura (até 18h)", hora: "12:45", dias: UTEIS, ativo: true },
  { titulo: "Revisões", hora: "19:20", dias: TODOS, ativo: true },
  { titulo: "Rotina da casa", hora: "20:00", dias: TODOS, ativo: true },
  { titulo: "Desligar as telas", hora: "22:30", dias: TODOS, ativo: true },
];

/** Rotina que já estava no celular → a de hoje: sai o que o Prumo não usa mais; os horários, dias e ligados que o usuário mudou ficam. */
export function enxugar(antiga: ItemRotina[]): ItemRotina[] {
  const troca = (t: string) => (/^Aula do G7 — bloco 1\b/.test(t) ? AULA_DO_DIA : /^Revisões: jogo do dia/.test(t) ? "Revisões" : /^Tarefas: Jimmy e casa/.test(t) ? "Rotina da casa" : t);
  const saiu = /^(Aula do G7|Anotar 3 ideias|Prova escrita|Simulado do G7|Rever as apostilas da revisão|Palácio da memória)/;
  return antiga.map((r) => ({ ...r, titulo: troca(r.titulo) })).filter((r) => !saiu.test(r.titulo));
}

export interface Agendamento { id: number; titulo: string; hora: number; minuto: number; weekday?: number }

/**
 * Transforma a rotina em avisos que se repetem: um por dia da semana (weekday 1 = domingo … 7 = sábado),
 * ou um só, todo dia, quando o item vale os 7 dias. O id é estável (item × 10 + dia) para poder cancelar.
 */
export function agendamentos(rotina: ItemRotina[]): Agendamento[] {
  const out: Agendamento[] = [];
  rotina.forEach((r, i) => {
    if (!r.ativo || !/^\d{1,2}:\d{2}$/.test(r.hora) || r.dias.length === 0) return;
    const [hora, minuto] = r.hora.split(":").map(Number);
    if (hora > 23 || minuto > 59) return;
    if (r.dias.length === 7) out.push({ id: i * 10 + 9, titulo: r.titulo, hora, minuto });
    else for (const d of [...new Set(r.dias)].sort()) out.push({ id: i * 10 + d, titulo: r.titulo, hora, minuto, weekday: d + 1 });
  });
  return out;
}

/** Próximo aviso a partir de agora (para mostrar "próximo: 19:20 Revisões"). */
export function proximo(rotina: ItemRotina[], agora: Date): { item: ItemRotina; quando: Date } | null {
  let melhor: { item: ItemRotina; quando: Date } | null = null;
  for (const r of rotina) {
    if (!r.ativo || !/^\d{1,2}:\d{2}$/.test(r.hora)) continue;
    const [h, m] = r.hora.split(":").map(Number);
    for (let k = 0; k < 8; k++) {
      const d = new Date(agora); d.setDate(d.getDate() + k); d.setHours(h, m, 0, 0);
      if (d <= agora || !r.dias.includes(d.getDay())) continue;
      if (!melhor || d < melhor.quando) melhor = { item: r, quando: d };
      break;
    }
  }
  return melhor;
}
