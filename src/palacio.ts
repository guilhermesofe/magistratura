// Prumo — o que do palácio da memória já está pronto para percorrer e o que ainda vamos construir.
// Ao terminar um pavilhão novo, acrescente a aula aqui (e o arquivo em public/galerias).

export interface PartePronta { materia: string; curso: string; aula: number; galeria: string; pavilhoes: string[]; completa: boolean; novas?: string[] }

export const PRONTOS: PartePronta[] = [
  {
    materia: "Direito Constitucional", curso: "Intensivo I", aula: 1, galeria: "galerias/constitucional-1",
    pavilhoes: ["Pavilhão I · Constitucionalismo Antigo", "Pavilhão II · Constitucionalismo Moderno", "Pavilhão III · Constitucionalismo Contemporâneo"],
    completa: false, // o usuário: a aula 1 ainda não está terminada
    novas: ["A Justiça, de Ceschiatti", "CF/88 com Ulysses"], // obras propostas para o Pavilhão III
  },
];

type Aula = { materia: string; curso: string | null; aula: number | null };

export const prontaPara = (a: Aula) => PRONTOS.find((p) => p.completa && p.materia === a.materia && p.curso === a.curso && p.aula === a.aula) ?? null;
/** Partes começadas mas ainda não terminadas (dá para visitar, mas continuam na fila de construção). */
export const emConstrucao = () => PRONTOS.filter((p) => !p.completa);

/** Galerias ainda sem aula ligada, mas já abertas para visita. */
const SO_VISITA = ["galerias/civil-1"];

/** Galerias/lofts que já podem ser visitados na cidade. */
export const galeriaPronta = (arquivo: string | undefined) => !!arquivo && (SO_VISITA.includes(arquivo) || PRONTOS.some((p) => p.galeria === arquivo || p.galeria.endsWith(`/${arquivo}`)));

/** Separa as aulas em "prontas para percorrer" e "a construir" (na ordem recebida, que já é a da prioridade). */
export function separar<T extends Aula>(aulas: T[]): { prontas: T[]; construir: T[] } {
  const prontas: T[] = [], construir: T[] = [];
  for (const a of aulas) (prontaPara(a) ? prontas : construir).push(a);
  return { prontas, construir };
}
