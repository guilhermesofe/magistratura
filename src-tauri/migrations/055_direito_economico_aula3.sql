-- Direito Econômico (Fernando Oliveira Junior): aula 3.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Concorrência: mercado relevante, atos de concentração no CADE, gun jumping, infrações, cartel e multas',
       'Direito Econômico', 3
FROM materias m WHERE m.nome = 'Direito Empresarial';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
