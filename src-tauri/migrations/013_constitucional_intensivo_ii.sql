-- Direito Constitucional · Intensivo II (Marcelo Novelino), aulas 01 a 05.
-- O sumário da apostila da aula 03 repete o de outra aula; o título segue o conteúdo.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Direitos individuais: destinatários, vida e igualdade' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Direito à privacidade: interceptação, gravação e sigilo de dados'
  UNION ALL SELECT 3, 'Aula 03 · Inviolabilidade do domicílio; liberdade de expressão, consciência e crença'
  UNION ALL SELECT 4, 'Aula 04 · Direito de propriedade; garantias individuais'
  UNION ALL SELECT 5, 'Aula 05 · Direito adquirido, coisa julgada e garantias penais'
) t
WHERE m.nome = 'Direito Constitucional'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
