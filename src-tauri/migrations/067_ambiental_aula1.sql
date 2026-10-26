-- Disciplinas complementares · Direito Ambiental (Vanessa Ferrari): aula 1.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Panorama ambiental, conceito de meio ambiente, Política Nacional do Meio Ambiente e SISNAMA',
       'Disciplinas Complementares', 1
FROM materias m WHERE m.nome = 'Direito Ambiental';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
