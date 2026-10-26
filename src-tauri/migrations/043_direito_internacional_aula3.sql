-- Direito Internacional Público (Paulo Portela): aula 3.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Tratados: efeitos, elaboração, interpretação, nulidade, extinção e hierarquia no Brasil',
       'Disciplinas Complementares', 3
FROM materias m WHERE m.nome = 'Direito Internacional';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
