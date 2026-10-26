-- Disciplinas complementares · Direitos Humanos (Fabiano Melo).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Disciplinas Complementares', t.aula
FROM materias m
JOIN (
  SELECT 3 AS aula, 'Aula 03 · Sistema Interamericano: Pacto de San José, Comissão e Corte IDH' AS titulo
  UNION ALL SELECT 4, 'Aula 04 · Constituição e direitos humanos: IDC, incorporação de tratados e pessoa com deficiência'
  UNION ALL SELECT 5, 'Aula 05 · Convenções temáticas: discriminação racial, refugiados, povos originários, tortura e mulheres'
) t
WHERE m.nome = 'Direitos Humanos'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
