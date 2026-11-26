-- Disciplinas complementares · Direito Financeiro (Roberto Baldacci): aula 3. Fica em Direito Tributário
-- (o TJBA cobra "Direito Financeiro e Tributário" junto), como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Receitas públicas (conceito, ingresso, classificação) e crédito público',
       'Direito Financeiro', 3
FROM materias m WHERE m.nome = 'Direito Tributário';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
