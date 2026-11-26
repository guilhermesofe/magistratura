-- Processo Coletivo (Edilson Vitorelli): aula 4.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 04 · Intervenção de terceiros, defesa do réu e provas nas ações coletivas; âmbito extrajudicial',
       'Processo Coletivo', 4
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
