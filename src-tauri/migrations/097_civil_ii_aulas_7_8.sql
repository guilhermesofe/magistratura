-- Direito Civil · Intensivo II (Mônica Queiroz): aulas 7 e 8.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 7 AS aula, 'Aula 07 · Posse: teorias (Savigny, Ihering, sociológicas), desdobramento, vícios e efeitos' AS titulo
  UNION ALL SELECT 8, 'Aula 08 · Ações possessórias: reintegração, manutenção, interdito proibitório e suas singularidades'
) t
WHERE m.nome = 'Direito Civil'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
