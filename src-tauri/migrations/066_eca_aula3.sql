-- Direito da Criança e do Adolescente (Rafael Costa): aula 3.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Família substituta: guarda, tutela, adoção e adoção internacional',
       'Disciplinas Complementares', 3
FROM materias m WHERE m.nome = 'Direito da Criança e do Adolescente';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
