-- Direito Processual Civil · Intensivo II: aula 8 (1ª aula do prof. Marcelo Forli Fortuna).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 08 · Precedentes (civil law × common law, coerência e integridade) e IRDR',
       'Intensivo II', 8
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
