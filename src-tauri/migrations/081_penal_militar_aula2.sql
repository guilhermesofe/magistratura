-- Direito Penal Militar (Cícero Robson Coimbra Neves): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · Tipicidade do crime militar (art. 9º do CPM após a Lei 13.491/2017), crime própria e impropriamente militar, nexo e resultado',
       'Direito Penal Militar', 2
FROM materias m WHERE m.nome = 'Direito Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
