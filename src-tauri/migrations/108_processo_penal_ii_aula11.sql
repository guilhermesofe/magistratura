-- Direito Processual Penal · Intensivo II (Renato Brasileiro): aula 11.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 11 · Sentença penal: requisitos, detração, correlação entre acusação e sentença e emendatio libelli',
       'Intensivo II', 11
FROM materias m WHERE m.nome = 'Direito Processual Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
