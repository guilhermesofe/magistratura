-- Direito do Consumidor (Landolfo Andrade): aula 3.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Fato do serviço, profissional liberal e hospitais, vícios do produto e do serviço, serviços públicos',
       'Disciplinas Complementares', 3
FROM materias m WHERE m.nome = 'Direito do Consumidor';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
