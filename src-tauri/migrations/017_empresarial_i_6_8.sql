-- Direito Empresarial · Intensivo I (Alexandre Gialluca), aulas 06 a 08.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 6 AS aula, 'Aula 06 · Marcas: evocativas, degenerativas e nulidade; títulos de crédito' AS titulo
  UNION ALL SELECT 7, 'Aula 07 · Títulos de crédito: classificação, endosso e aval'
  UNION ALL SELECT 8, 'Aula 08 · Letra de câmbio: requisitos e aceite'
) t
WHERE m.nome = 'Direito Empresarial'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
