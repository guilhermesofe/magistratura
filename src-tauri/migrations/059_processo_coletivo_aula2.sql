-- Processo Coletivo (Edilson Vitorelli): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · Difusos × coletivos, individuais homogêneos, litígios coletivos, CPC/15, precedentes e microssistema coletivo',
       'Processo Coletivo', 2
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
