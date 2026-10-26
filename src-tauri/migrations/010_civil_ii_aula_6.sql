-- Direito Civil · Intensivo II (Mônica Queiroz), aula 06.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT id, 'pdf', 'Aula 06 · Aquisição da propriedade móvel, condomínio e multipropriedade', 'Intensivo II', 6
FROM materias WHERE nome = 'Direito Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
