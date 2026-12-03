// Prumo — o que fazer na casa em cada dia (mesmo plano do planner impresso).
import { deIso } from "./vida";

/** Segunda a domingo: tarefa do dia e a de 15 em 15 dias (semanas alternadas). */
const SEMANA: Record<number, { casa: string; quinzenal?: string }> = {
  1: { casa: "Lavar roupa", quinzenal: "Tirar o pó dos móveis" },
  2: { casa: "Limpar o banheiro", quinzenal: "Espelhos e pias com calma" },
  3: { casa: "Varrer / aspirar e passar pano", quinzenal: "Fogão e micro-ondas" },
  4: { casa: "Trocar roupa de cama e toalhas", quinzenal: "Lavar panos de prato e tapetes" },
  5: { casa: "Geladeira: jogar fora o vencido" },
  6: { casa: "Jimmy: limpeza pesada da área dele", quinzenal: "Jimmy: banho" },
  0: { casa: "Lixo reciclável e compras" },
};
export const MENSAL = ["Geladeira por dentro", "Janelas e vidros", "Ralos e caixa de gordura", "Lixeiras (lavar)", "Jimmy: antipulgas", "Validade: remédios e despensa"];
export const TRIMESTRAL = ["Virar o colchão, lavar travesseiros", "Ventiladores / ar-condicionado (filtro)", "Trocar refil do filtro de água", "Jimmy: vermífugo", "Armários: tirar o que não usa"];
export const ANUAL = ["Jimmy: vacinas", "Caixa d'água", "Dedetização"];

/** Semana "da quinzena": semanas ISO pares. */
function semanaIso(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dia = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dia);
  const inicio = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - inicio.getTime()) / 86400000 + 1) / 7);
}

/** Lista exata do dia: Jimmy (todo dia), tarefa do dia, quinzenal e, no 1º sábado do mês, as do mês / trimestre / ano. */
export function casaDoDia(data: string): string[] {
  const d = deIso(data);
  const dow = d.getDay();
  const s = SEMANA[dow];
  const lista = ["Jimmy: limpar a sujeira, água e ração", s.casa];
  if (s.quinzenal && semanaIso(d) % 2 === 0) lista.push(s.quinzenal);
  if (dow === 6 && d.getDate() <= 7) {
    lista.push(...MENSAL);
    if (d.getMonth() % 3 === 0) lista.push(...TRIMESTRAL);
    if (d.getMonth() === 0) lista.push(...ANUAL);
  }
  return lista;
}
