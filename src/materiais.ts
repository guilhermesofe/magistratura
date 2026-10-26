import { BookOpen, FileText, Image, Map, Music, NotebookPen, Presentation, ScrollText, type LucideIcon } from "lucide-react";
import type { TipoArquivo } from "./nomes";

/** Rótulo, ícone e ordem de exibição de cada tipo de material. */
export const MATERIAL: Record<TipoArquivo, { rotulo: string; Icone: LucideIcon }> = {
  apostila: { rotulo: "Apostila", Icone: BookOpen },
  slide: { rotulo: "Slide", Icone: Presentation },
  resumo: { rotulo: "Resumo", Icone: NotebookPen },
  conto: { rotulo: "Conto", Icone: ScrollText },
  musica: { rotulo: "Música", Icone: Music },
  imagem: { rotulo: "Ilustração", Icone: Image },
  mapa_mental: { rotulo: "Mapa mental", Icone: Map },
  outro: { rotulo: "Arquivo", Icone: FileText },
};

export const ORDEM_TIPOS = Object.keys(MATERIAL) as TipoArquivo[];
