-- Direito Processual Penal · Intensivo II (Renato Brasileiro): aula 12.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 12 · Nulidades: espécies de irregularidade, absolutas × relativas, reconhecimento de ofício e princípios',
       'Intensivo II', 12
FROM materias m WHERE m.nome = 'Direito Processual Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
