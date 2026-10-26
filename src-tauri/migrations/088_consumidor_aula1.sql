-- Disciplinas complementares · Direito do Consumidor (Landolfo Andrade): aula 1.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Noções introdutórias, fundamento constitucional, Política Nacional das Relações de Consumo, princípios, diálogo das fontes e direitos básicos',
       'Disciplinas Complementares', 1
FROM materias m WHERE m.nome = 'Direito do Consumidor';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
