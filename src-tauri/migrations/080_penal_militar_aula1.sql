-- Disciplinas complementares · Direito Penal Militar (Cícero Robson Coimbra Neves): aula 1. Fica em Direito Penal, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Direito penal militar × comum, lei penal militar no tempo e no espaço, tempo e lugar do crime militar',
       'Direito Penal Militar', 1
FROM materias m WHERE m.nome = 'Direito Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
