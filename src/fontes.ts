import { BookOpen, Layers, ListChecks, Mic, type LucideIcon } from "lucide-react";
import type { Fonte } from "./sm2";

/** Cada fonte tem uma cor de token; `texto`/`fundo`/`ponto` são classes Tailwind prontas. */
export const FONTES: Record<Fonte, { rotulo: string; curto: string; Icone: LucideIcon; texto: string; fundo: string; ponto: string }> = {
  pdf: { rotulo: "Aula em PDF", curto: "Teoria", Icone: BookOpen, texto: "text-teoria", fundo: "bg-teoria/10", ponto: "bg-teoria" },
  flashcard: { rotulo: "Flashcard · Dizer o Direito", curto: "Flashcard", Icone: Layers, texto: "text-flash", fundo: "bg-flash/10", ponto: "bg-flash" },
  qconcursos: { rotulo: "Caderno Qconcursos", curto: "Questões", Icone: ListChecks, texto: "text-qc", fundo: "bg-qc/10", ponto: "bg-qc" },
  oral: { rotulo: "Prova Oral", curto: "Oral", Icone: Mic, texto: "text-oral", fundo: "bg-oral/10", ponto: "bg-oral" },
};
