-- Direito Financeiro (Roberto Baldacci): aula 4.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 04 · Dívida pública e LRF, despesa com pessoal e controle orçamentário',
       'Direito Financeiro', 4
FROM materias m WHERE m.nome = 'Direito Tributário';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
