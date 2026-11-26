-- Direito Constitucional · Intensivo II (Marcelo Novelino), aula 06.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT id, 'pdf', 'Aula 06 · Ação popular; direitos sociais, reserva do possível e mínimo existencial', 'Intensivo II', 6
FROM materias WHERE nome = 'Direito Constitucional';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
