-- Direito Ambiental (Vanessa Ferrari): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · Princípios do Direito Ambiental: desenvolvimento sustentável, poluidor-pagador, prevenção, precaução e outros',
       'Disciplinas Complementares', 2
FROM materias m WHERE m.nome = 'Direito Ambiental';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
