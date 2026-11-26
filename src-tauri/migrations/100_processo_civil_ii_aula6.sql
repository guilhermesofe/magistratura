-- Direito Processual Civil · Intensivo II (Fernando Gajardoni): aula 6.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 06 · Execução de título extrajudicial III: responsabilidade patrimonial, impenhorabilidades e procedimento por quantia',
       'Intensivo II', 6
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
