-- Direito Financeiro (Roberto Baldacci): aulas 1 e 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Direito Financeiro', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Parte geral: atividade financeira, Financeiro × Tributário, competência, fontes, princípios e federalismo fiscal' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Despesa pública: conceito, classificação, fases e regime jurídico'
) t
WHERE m.nome = 'Direito Tributário'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
