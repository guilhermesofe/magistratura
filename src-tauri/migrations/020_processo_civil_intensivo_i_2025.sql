-- Direito Processual Civil · Intensivo I (Fernando Gajardoni), versão 2025, aulas 01 a 03.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Princípios e normas fundamentais do processo civil' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Jurisdição e competência'
  UNION ALL SELECT 3, 'Aula 03 · Competência interna: material, delegada e demais critérios'
) t
WHERE m.nome = 'Direito Processual Civil'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
