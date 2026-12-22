// Prumo — marcas das tarefas da casa (preferências): última vez feita, a anterior (para desfazer) e adiadas no dia.
import { lerPreferencia, salvarPreferencia } from "./db";
import { casaPendente, TAREFAS_CASA, type Pendente } from "./casa";

const ler = async (k: string): Promise<Record<string, string>> => { try { return JSON.parse((await lerPreferencia(k)) ?? "{}") ?? {}; } catch { return {}; } };

export interface CasaDoDia extends Pendente { feito: boolean; ultima?: string }
/** Pendentes de hoje + as já feitas hoje (marcadas), na ordem do plano. */
export async function casaDoDia(hoje: string): Promise<CasaDoDia[]> {
  const [feitas, adiadas] = await Promise.all([ler("casa.feitas"), ler("casa.adiadas")]);
  const pend = casaPendente(hoje, feitas, adiadas).map((p) => ({ ...p, feito: false, ultima: feitas[p.id] }));
  const hojeFeitas = TAREFAS_CASA.filter((t) => feitas[t.id] === hoje).map((t) => ({ id: t.id, titulo: t.titulo, turno: t.turno, desde: hoje, feito: true }));
  const ordem = new Map(TAREFAS_CASA.map((t, i) => [t.id, i]));
  return [...pend, ...hojeFeitas].sort((a, b) => ordem.get(a.id)! - ordem.get(b.id)!);
}

/** Fiz (ou desfaz, se já estava feita hoje). */
export async function marcarCasa(id: string, hoje: string) {
  const [feitas, ant] = await Promise.all([ler("casa.feitas"), ler("casa.anteriores")]);
  if (feitas[id] === hoje) { if (ant[id]) feitas[id] = ant[id]; else delete feitas[id]; }
  else { if (feitas[id]) ant[id] = feitas[id]; feitas[id] = hoje; }
  await salvarPreferencia("casa.feitas", JSON.stringify(feitas));
  await salvarPreferencia("casa.anteriores", JSON.stringify(ant));
}
/** Não fiz: sai de hoje e volta amanhã (acumulada). */
export async function adiarCasa(id: string, hoje: string) {
  const ad = await ler("casa.adiadas");
  for (const k of Object.keys(ad)) if (ad[k] < hoje) delete ad[k];
  ad[id] = hoje;
  await salvarPreferencia("casa.adiadas", JSON.stringify(ad));
}
