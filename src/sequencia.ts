/** O dia de estudo é uma fila fixa de DUAS coisas, uma de cada vez e sem relógio: aula e revisão (usuário, 24/12). A Rotina da casa é obrigação, mas aparece à parte. */
export interface PassoDoDia { id: "aula" | "ciclo"; titulo: string }
export interface FeitoDoDia { feitos: string[]; pulados: string[] }
export const VAZIO: FeitoDoDia = { feitos: [], pulados: [] };

const PASSOS: PassoDoDia[] = [{ id: "aula", titulo: "Estude a aula nova" }, { id: "ciclo", titulo: "Faça a revisão" }];
/** Os passos deste dia: a aula só entra quando há aula nova marcada para o dia. */
export const passosDeHoje = (temAula: boolean) => PASSOS.filter((p) => temAula || p.id !== "aula");
/** O passo de agora: o primeiro que falta; os pulados voltam no fim. null = dia completo. */
export function passoAtual(l: PassoDoDia[], f: FeitoDoDia): PassoDoDia | null {
  const falta = l.filter((p) => !f.feitos.includes(p.id));
  return falta.find((p) => !f.pulados.includes(p.id)) ?? f.pulados.map((id) => falta.find((p) => p.id === id)).find((p) => !!p) ?? null;
}
export const marcarFeito = (f: FeitoDoDia, id: string): FeitoDoDia => ({ feitos: f.feitos.includes(id) ? f.feitos : [...f.feitos, id], pulados: f.pulados.filter((x) => x !== id) });
export const desmarcar = (f: FeitoDoDia, id: string): FeitoDoDia => ({ ...f, feitos: f.feitos.filter((x) => x !== id) });
export const pular = (f: FeitoDoDia, id: string): FeitoDoDia => ({ ...f, pulados: [...f.pulados.filter((x) => x !== id), id] });
