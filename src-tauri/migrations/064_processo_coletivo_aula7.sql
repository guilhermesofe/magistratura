-- Processo Coletivo (Edilson Vitorelli): aula 7.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 07 · Processo estrutural (fim), ação popular, mandado de segurança e de injunção coletivos e habeas corpus coletivo',
       'Processo Coletivo', 7
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
