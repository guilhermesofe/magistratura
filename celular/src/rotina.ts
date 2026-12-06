/**
 * Rotina do Prumo para os avisos do celular (os mesmos horários da tela "Dia a dia" do Prumo no PC).
 * Na etapa 2 (sincronização pelo Google Drive) a rotina passa a vir do Prumo; até lá, fica aqui e é editável no app.
 * dias: 0 = domingo … 6 = sábado.
 */
export interface ItemRotina { titulo: string; hora: string; dias: number[]; ativo: boolean }

const TODOS = [0, 1, 2, 3, 4, 5, 6];
const UTEIS = [1, 2, 3, 4, 5];
/** Dias de aula nova do G7 (seg e sex Intensivo II; qua e dom Complementares). */
const AULA = [0, 1, 3, 5];

export const ROTINA_PADRAO: ItemRotina[] = [
  { titulo: "Acordar e tomar o remédio (Venvanse e Atentah)", hora: "08:30", dias: TODOS, ativo: true },
  { titulo: "Café da manhã e água", hora: "08:45", dias: TODOS, ativo: true },
  { titulo: "Aula do G7 — bloco 1 de 5 (30 min)", hora: "09:00", dias: AULA, ativo: true },
  { titulo: "Aula do G7 — bloco 2 de 5", hora: "09:33", dias: AULA, ativo: true },
  { titulo: "Aula do G7 — bloco 3 de 5", hora: "10:06", dias: AULA, ativo: true },
  { titulo: "Aula do G7 — bloco 4 de 5", hora: "10:39", dias: AULA, ativo: true },
  { titulo: "Aula do G7 — bloco 5 de 5", hora: "11:12", dias: AULA, ativo: true },
  { titulo: "Anotar 3 ideias da aula (15 min)", hora: "11:45", dias: AULA, ativo: true },
  { titulo: "Trabalho na Prefeitura", hora: "12:00", dias: UTEIS, ativo: true },
  { titulo: "Tempo livre: leituras e outras coisas (até 18h)", hora: "16:00", dias: UTEIS, ativo: true },
  { titulo: "Prova escrita (30 min)", hora: "17:30", dias: TODOS, ativo: true },
  { titulo: "Revisões do dia + caderno de erros do G7", hora: "18:00", dias: TODOS, ativo: true },
  { titulo: "Palácio da memória (30 min)", hora: "19:00", dias: TODOS, ativo: true },
  { titulo: "Tarefas: Jimmy e casa (30 min)", hora: "19:30", dias: TODOS, ativo: true },
  { titulo: "Obra do palácio (até 21h30)", hora: "20:30", dias: TODOS, ativo: true },
  { titulo: "Desligar as telas", hora: "22:30", dias: TODOS, ativo: true },
];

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

/** Próximo aviso a partir de agora (para mostrar "próximo: 18:00 Revisões do dia"). */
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
