-- Direito Constitucional · Intensivo II (Marcelo Novelino): aulas 7 e 8.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 7 AS aula, 'Aula 07 · Mínimo existencial, vedação de retrocesso e nacionalidade (espécies, quase nacionalidade, cargos privativos)' AS titulo
  UNION ALL SELECT 8, 'Aula 08 · Expulsão, deportação e entrega; perda da nacionalidade; direitos políticos positivos e negativos'
) t
WHERE m.nome = 'Direito Constitucional'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
