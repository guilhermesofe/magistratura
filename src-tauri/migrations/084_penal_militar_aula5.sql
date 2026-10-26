-- Direito Penal Militar (Cícero Robson Coimbra Neves): aula 5.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 05 · Parte especial do CPM: crimes contra a autoridade ou disciplina militar e contra o serviço e o dever militar',
       'Direito Penal Militar', 5
FROM materias m WHERE m.nome = 'Direito Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
