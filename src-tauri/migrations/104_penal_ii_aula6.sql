-- Direito Penal · Intensivo II (Cleber Masson): aula 6.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 06 · Restritivas de direitos (fim), introdução à Parte Especial, crimes contra a vida e homicídio',
       'Intensivo II', 6
FROM materias m WHERE m.nome = 'Direito Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
