-- Disciplinas complementares · Direito da Criança e do Adolescente (Rafael Costa): aulas 1 e 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Disciplinas Complementares', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Normas internacionais da infância, evolução no Brasil, ECA e direitos fundamentais' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Direitos fundamentais em espécie: liberdade, respeito, educação, profissionalização, convivência familiar e destituição do poder familiar'
) t
WHERE m.nome = 'Direito da Criança e do Adolescente'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
