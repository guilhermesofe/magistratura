-- Direito Penal · Intensivo II (Cleber Masson), versão 2026, aulas 01 a 04.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Teoria geral da pena: sanção penal, teorias e finalidades' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Aplicação da pena: sistemas e critérios'
  UNION ALL SELECT 3, 'Aula 03 · Fixação do regime prisional'
  UNION ALL SELECT 4, 'Aula 04 · Pena de multa'
) t
WHERE m.nome = 'Direito Penal'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
