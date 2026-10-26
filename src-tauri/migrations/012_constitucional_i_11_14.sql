-- Direito Constitucional · Intensivo I, aulas 11 a 14 (Marcelo Novelino; aula 14 com Rafael Costa).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 11 AS aula, 'Aula 11 · Controle difuso-incidental: reserva de plenário e Senado' AS titulo
  UNION ALL SELECT 12, 'Aula 12 · Representação de inconstitucionalidade estadual'
  UNION ALL SELECT 13, 'Aula 13 · Mandado de injunção e ADO: legitimidade, parâmetro, objeto e liminar'
  UNION ALL SELECT 14, 'Aula 14 · Teoria dos direitos fundamentais (Rafael Costa)'
) t
WHERE m.nome = 'Direito Constitucional'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
