-- Direito Constitucional · Intensivo I (Marcelo Novelino), aulas 01 a 10.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Constitucionalismo: definição e evolução histórica' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Gerações de direitos; poder constituinte'
  UNION ALL SELECT 3, 'Aula 03 · Poder constituinte: limitações e cláusulas pétreas'
  UNION ALL SELECT 4, 'Aula 04 · Classificação e papel da Constituição; constituições brasileiras'
  UNION ALL SELECT 5, 'Aula 05 · Constituições de 1946 a 1969; hermenêutica constitucional'
  UNION ALL SELECT 6, 'Aula 06 · Princípios de interpretação, dogmática estadunidense e preâmbulo'
  UNION ALL SELECT 7, 'Aula 07 · Controle de constitucionalidade: supremacia, parâmetro e formas de inconstitucionalidade'
  UNION ALL SELECT 8, 'Aula 08 · Controle de constitucionalidade: formas de controle'
  UNION ALL SELECT 9, 'Aula 09 · Controle concentrado-abstrato: parâmetro, objeto e participantes'
  UNION ALL SELECT 10, 'Aula 10 · Controle concentrado-abstrato: liminar e quórum'
) t
WHERE m.nome = 'Direito Constitucional'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
