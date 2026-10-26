-- Direito Penal Militar (Cícero Robson Coimbra Neves): aula 4.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 04 · Concurso de pessoas e penas no CPM',
       'Direito Penal Militar', 4
FROM materias m WHERE m.nome = 'Direito Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
