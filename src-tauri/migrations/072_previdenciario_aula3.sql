-- Direito Previdenciário (Ana Júlia Kachan): aula 3.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Dependentes (art. 16 da Lei 8.213/91), manutenção e perda da qualidade de segurado, período de graça e carência',
       'Disciplinas Complementares', 3
FROM materias m WHERE m.nome = 'Direito Previdenciário';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
