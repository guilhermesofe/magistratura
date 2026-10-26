-- Filosofia Jurídica (João Paulo Lordelo): aula 3.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Positivistas ingleses, Direito como ciência, teorias da justiça pós-Rawls, equidade, Direito e moral, interpretação',
       'Filosofia Jurídica', 3
FROM materias m WHERE m.nome = 'Formação Humanística';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
