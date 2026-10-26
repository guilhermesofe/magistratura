import { BookOpen, Layers, ListChecks, Mic, type LucideIcon } from "lucide-react";
import type { Fonte } from "./sm2";

export const FONTES: Record<Fonte, { rotulo: string; Icone: LucideIcon; cor: string }> = {
  pdf: { rotulo: "Aula PDF (Teoria)", Icone: BookOpen, cor: "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950" },
  flashcard: { rotulo: "Flashcard (DoD)", Icone: Layers, cor: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950" },
  qconcursos: { rotulo: "Caderno Qconcursos", Icone: ListChecks, cor: "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950" },
  oral: { rotulo: "Prova Oral", Icone: Mic, cor: "text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950" },
};
