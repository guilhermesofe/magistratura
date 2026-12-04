import { db } from "./db";

export interface AulaVista { materia: string; curso: string | null; aula: number | null; titulo: string; proxima_revisao: string | null }

/** Todas as aulas, na ordem da fila de construção (rodízio desde a aula 1; Complementares junto; Intensivo II depois). */
export const aulasDoPalacio = () => db().then((d) => d.select<AulaVista[]>(
  `SELECT m.nome AS materia, i.curso, i.aula, i.titulo, s.proxima_revisao
     FROM itens i JOIN materias m ON m.id = i.materia_id LEFT JOIN sm2_estado s ON s.item_id = i.id
      LEFT JOIN ciclo_fixo f ON f.item_id = i.id
    WHERE i.aula IS NOT NULL AND s.item_id IS NOT NULL
      AND (i.data_zero IS NOT NULL OR s.status = 'revisao' OR i.curso NOT IN ('Intensivo I', 'Intensivo II'))
    ORDER BY i.curso = 'Intensivo II', COALESCE(f.ordem, i.aula * 100 + 60), m.nome, i.curso`));
