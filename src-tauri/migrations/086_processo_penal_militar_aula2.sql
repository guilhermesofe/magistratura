-- Direito Processual Penal Militar (Cícero Robson Coimbra Neves): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · IPM (características, prazos, arquivamento, dispensabilidade) e auto de prisão em flagrante militar',
       'Processo Penal Militar', 2
FROM materias m WHERE m.nome = 'Direito Processual Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
