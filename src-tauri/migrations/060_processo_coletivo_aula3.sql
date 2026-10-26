-- Processo Coletivo (Edilson Vitorelli): aula 3.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Competência e legitimados na ação coletiva, litispendência, suspensão das ações individuais e ação coletiva passiva',
       'Processo Coletivo', 3
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
