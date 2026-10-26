-- Direito Tributário · Intensivo II (Renato de Pretto), versão 2026, aulas 01 a 04.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Legislação tributária e obrigação tributária' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Devedor contumaz (LC 225/26), sujeito passivo, solidariedade e domicílio'
  UNION ALL SELECT 3, 'Aula 03 · Responsabilidade tributária, substituição tributária e lançamento'
  UNION ALL SELECT 4, 'Aula 04 · Lançamento por homologação e suspensão do crédito tributário'
) t
WHERE m.nome = 'Direito Tributário'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
