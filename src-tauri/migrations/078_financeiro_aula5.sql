-- Direito Financeiro (Roberto Baldacci): aula 5.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 05 · Leis orçamentárias: sistema constitucional, PPA, LDO e LOA',
       'Direito Financeiro', 5
FROM materias m WHERE m.nome = 'Direito Tributário';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
