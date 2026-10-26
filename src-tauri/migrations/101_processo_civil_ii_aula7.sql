-- Direito Processual Civil · Intensivo II (Fernando Gajardoni): aula 7.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 07 · Execução de título extrajudicial IV: procedimento por quantia, citação, reações do executado e embargos à execução',
       'Intensivo II', 7
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
