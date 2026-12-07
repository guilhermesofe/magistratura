// Prumo — tarefas da casa: o que vence em cada dia e o que ficou para trás (acumula até ser feito).
import { deIso, somarDias } from "./vida";

export type Turno = "manha" | "almoco" | "noite";
/** dia: 0 = domingo … 6 = sábado. */
type Regra =
  | { t: "diaria" }
  | { t: "semanal"; dia: number }
  | { t: "quinzenal"; dia: number }
  | { t: "mensal"; diaDoMes: number }
  | { t: "primeiroSabado"; meses?: number[] }
  | { t: "anual"; mes: number; diaDoMes?: number };
export interface TarefaCasa { id: string; titulo: string; turno: Turno; regra: Regra }

const DIARIA: Regra = { t: "diaria" };
const SAB1 = { t: "primeiroSabado" } as const;
const TRI = { t: "primeiroSabado", meses: [0, 3, 6, 9] } as const;

/** O plano da casa (escolhido pelo usuário em 07/12). */
export const TAREFAS_CASA: TarefaCasa[] = [
  // Todo dia — manhã, com o café
  { id: "jimmy-sujeira", titulo: "Jimmy: limpar a sujeira", turno: "manha", regra: DIARIA },
  { id: "jimmy-agua", titulo: "Jimmy: trocar a água", turno: "manha", regra: DIARIA },
  { id: "jimmy-racao", titulo: "Jimmy: pôr a ração", turno: "manha", regra: DIARIA },
  { id: "cama", titulo: "Arrumar a cama", turno: "manha", regra: DIARIA },
  { id: "janelas", titulo: "Abrir as janelas para arejar", turno: "manha", regra: DIARIA },
  // Todo dia — almoço
  { id: "louca", titulo: "Lavar a louça", turno: "almoco", regra: DIARIA },
  { id: "pia", titulo: "Limpar a pia e o fogão", turno: "almoco", regra: DIARIA },
  { id: "louca-seca", titulo: "Guardar a louça seca", turno: "almoco", regra: DIARIA },
  { id: "plantas", titulo: "Molhar as plantas", turno: "almoco", regra: DIARIA },
  // Todo dia — noite
  { id: "jimmy-passeio", titulo: "Jimmy: passeio ou brincadeira (15 min)", turno: "noite", regra: DIARIA },
  { id: "jimmy-pelo", titulo: "Jimmy: escovar o pelo", turno: "noite", regra: DIARIA },
  { id: "bancada", titulo: "Pano na mesa e na bancada", turno: "noite", regra: DIARIA },
  { id: "recolher", titulo: "Recolher o que está fora do lugar (10 min)", turno: "noite", regra: DIARIA },
  { id: "lixo", titulo: "Tirar o lixo da cozinha", turno: "noite", regra: DIARIA },
  { id: "cesto", titulo: "Roupa suja no cesto", turno: "noite", regra: DIARIA },
  { id: "varal", titulo: "Recolher e dobrar a roupa do varal", turno: "noite", regra: DIARIA },
  { id: "amanha", titulo: "Separar a roupa e a bolsa de amanhã", turno: "noite", regra: DIARIA },
  // Toda semana
  { id: "lavar-roupa", titulo: "Lavar a roupa", turno: "noite", regra: { t: "semanal", dia: 1 } },
  { id: "banheiro", titulo: "Limpar o banheiro", turno: "noite", regra: { t: "semanal", dia: 2 } },
  { id: "pano-casa", titulo: "Varrer ou aspirar e passar pano na casa", turno: "noite", regra: { t: "semanal", dia: 3 } },
  { id: "roupa-cama", titulo: "Trocar a roupa de cama e as toalhas", turno: "noite", regra: { t: "semanal", dia: 4 } },
  { id: "panos-prato", titulo: "Lavar os panos de prato", turno: "noite", regra: { t: "semanal", dia: 4 } },
  { id: "geladeira", titulo: "Geladeira: jogar fora o vencido", turno: "noite", regra: { t: "semanal", dia: 5 } },
  { id: "micro", titulo: "Limpar o micro-ondas por dentro", turno: "noite", regra: { t: "semanal", dia: 5 } },
  { id: "jimmy-area", titulo: "Jimmy: limpeza pesada da área dele", turno: "noite", regra: { t: "semanal", dia: 6 } },
  { id: "compras", titulo: "Compras da semana", turno: "noite", regra: { t: "semanal", dia: 0 } },
  { id: "passar", titulo: "Passar roupa", turno: "noite", regra: { t: "semanal", dia: 0 } },
  // A cada 15 dias
  { id: "po", titulo: "Tirar o pó dos móveis", turno: "noite", regra: { t: "quinzenal", dia: 1 } },
  { id: "espelhos", titulo: "Espelhos e pias com calma", turno: "noite", regra: { t: "quinzenal", dia: 2 } },
  { id: "fogao", titulo: "Fogão completo (com as grelhas)", turno: "noite", regra: { t: "quinzenal", dia: 3 } },
  { id: "tapetes", titulo: "Lavar os tapetes", turno: "noite", regra: { t: "quinzenal", dia: 4 } },
  { id: "portas", titulo: "Limpar portas e interruptores", turno: "noite", regra: { t: "quinzenal", dia: 5 } },
  { id: "jimmy-banho", titulo: "Jimmy: banho", turno: "noite", regra: { t: "quinzenal", dia: 6 } },
  // Todo mês, no dia 1
  { id: "grama", titulo: "Pedir ao Zé Carlos para podar a grama", turno: "manha", regra: { t: "mensal", diaDoMes: 1 } },
  { id: "conta-agua", titulo: "Pagar a água (Copasa)", turno: "manha", regra: { t: "mensal", diaDoMes: 1 } },
  { id: "conta-luz", titulo: "Pagar a luz (Energisa)", turno: "manha", regra: { t: "mensal", diaDoMes: 1 } },
  { id: "conta-internet", titulo: "Pagar a internet (Rio Cable)", turno: "manha", regra: { t: "mensal", diaDoMes: 1 } },
  { id: "conta-g7", titulo: "Pagar o boleto do G7 Jurídico", turno: "manha", regra: { t: "mensal", diaDoMes: 1 } },
  { id: "conta-aluguel", titulo: "Pagar o aluguel (Marcelino)", turno: "manha", regra: { t: "mensal", diaDoMes: 1 } },
  // Todo mês, no 1º sábado
  { id: "geladeira-dentro", titulo: "Geladeira por dentro", turno: "noite", regra: SAB1 },
  { id: "vidros", titulo: "Janelas e vidros", turno: "noite", regra: SAB1 },
  { id: "ralos", titulo: "Ralos e caixa de gordura", turno: "noite", regra: SAB1 },
  { id: "lixeiras", titulo: "Lavar as lixeiras", turno: "noite", regra: SAB1 },
  { id: "jimmy-pulgas", titulo: "Jimmy: antipulgas", turno: "noite", regra: SAB1 },
  { id: "forno", titulo: "Limpar o forno", turno: "noite", regra: SAB1 },
  { id: "cortinas", titulo: "Lavar as cortinas", turno: "noite", regra: SAB1 },
  { id: "gaveta", titulo: "Organizar uma gaveta ou armário", turno: "noite", regra: SAB1 },
  // A cada 3 meses (1º sábado de jan, abr, jul e out)
  { id: "colchao", titulo: "Virar o colchão e lavar os travesseiros", turno: "noite", regra: TRI },
  { id: "ventilador", titulo: "Filtro do ventilador / ar-condicionado", turno: "noite", regra: TRI },
  { id: "jimmy-vermifugo", titulo: "Jimmy: vermífugo", turno: "noite", regra: TRI },
  { id: "armarios", titulo: "Tirar dos armários o que não usa", turno: "noite", regra: TRI },
  // A cada 6 meses e uma vez por ano
  { id: "dentista-1", titulo: "Ir ao dentista (marcar a consulta)", turno: "manha", regra: { t: "anual", mes: 0, diaDoMes: 2 } },
  { id: "dentista-2", titulo: "Ir ao dentista (marcar a consulta)", turno: "manha", regra: { t: "anual", mes: 6, diaDoMes: 2 } },
  { id: "filtro-agua", titulo: "Trocar o refil do filtro de água", turno: "noite", regra: { t: "anual", mes: 0 } },
  { id: "jimmy-vacinas", titulo: "Jimmy: vacinas", turno: "manha", regra: { t: "anual", mes: 2, diaDoMes: 2 } },
  { id: "caixa-dagua", titulo: "Limpar a caixa d'água", turno: "noite", regra: { t: "anual", mes: 6 } },
];

/** Semana ISO (para a quinzena: semanas pares). */
function semanaIso(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dia = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dia);
  const inicio = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - inicio.getTime()) / 86400000 + 1) / 7);
}
const primeiroSabado = (d: Date) => d.getDay() === 6 && d.getDate() <= 7;

/** A tarefa vence nesta data? (anual sem dia: no 1º sábado do mês) */
export function vence(r: Regra, data: string): boolean {
  const d = deIso(data);
  switch (r.t) {
    case "diaria": return true;
    case "semanal": return d.getDay() === r.dia;
    case "quinzenal": return d.getDay() === r.dia && semanaIso(d) % 2 === 0;
    case "mensal": return d.getDate() === r.diaDoMes;
    case "primeiroSabado": return primeiroSabado(d) && (!r.meses || r.meses.includes(d.getMonth()));
    case "anual": return d.getMonth() === r.mes && (r.diaDoMes ? d.getDate() === r.diaDoMes : primeiroSabado(d));
  }
}

/** O plano começa aqui: nada antes desta data conta como atrasado. */
export const INICIO_CASA = "2026-12-07";

export interface Pendente { id: string; titulo: string; turno: Turno; desde: string }
/**
 * O que está pendente hoje: tudo que venceu depois da última vez em que foi feito (e não foi adiado para amanhã).
 * Não feito ontem? Continua hoje, com "desde". Tarefa diária atrasada aparece uma vez só.
 */
export function casaPendente(hoje: string, feitas: Record<string, string>, adiadas: Record<string, string> = {}): Pendente[] {
  const out: Pendente[] = [];
  for (const t of TAREFAS_CASA) {
    if (adiadas[t.id] === hoje) continue;
    let d = [feitas[t.id] ? somarDias(feitas[t.id], 1) : INICIO_CASA, INICIO_CASA].sort()[1];
    // Diária: só conta a partir de ontem (não acumula semanas de louça)
    if (t.regra.t === "diaria") d = [d, somarDias(hoje, -1)].sort()[1];
    for (; d <= hoje; d = somarDias(d, 1)) if (vence(t.regra, d)) { out.push({ id: t.id, titulo: t.titulo, turno: t.turno, desde: d }); break; }
  }
  return out;
}

/** Hora de cada turno: no fim de semana a "noite" vira tarde. */
export function horaDoTurno(turno: Turno, data: string): { rotulo: string; hora: string } {
  const fds = [0, 6].includes(deIso(data).getDay());
  if (turno === "manha") return { rotulo: "Manhã", hora: "08:30" };
  if (turno === "almoco") return { rotulo: "Almoço", hora: "12:00" };
  return fds ? { rotulo: "Tarde", hora: "15:00" } : { rotulo: "Noite", hora: "20:00" };
}
