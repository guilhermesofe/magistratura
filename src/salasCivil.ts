// DIREITO CIVIL: a lista das salas, na ordem das aulas (1 aula por sala, desde o Intensivo I). Sala nova: criar salaCivilN.ts e pôr aqui.
import type { SalaNova } from "./salaModelo";
import { CIVIL1 } from "./salaCivil1";
import { CIVIL2 } from "./salaCivil2";

export type SalaCivil = "nascimento" | "capacidade";
export const CIVIS: Record<SalaCivil, SalaNova> = { nascimento: CIVIL1, capacidade: CIVIL2 };
export const SALAS_CIVIL: SalaCivil[] = ["nascimento", "capacidade"];
export const TITULO_CIVIL: Record<SalaCivil, string> = { nascimento: "O Pátio da Nascente", capacidade: "Os Degraus da Capacidade" };
export const ehCivil = (e: string): e is SalaCivil => (SALAS_CIVIL as string[]).includes(e);
export const salaCivil = (curso: string | null | undefined, aula: number | null | undefined): SalaCivil | undefined => ((curso ?? "").trim().toLowerCase() === "intensivo i" && aula ? SALAS_CIVIL[aula - 1] : undefined);
