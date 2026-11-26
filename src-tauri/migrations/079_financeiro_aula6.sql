-- Direito Financeiro (Roberto Baldacci): aula 6 (o slide se chama internamente "Aula 08").
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 06 · Novo arcabouço fiscal: Regime Fiscal Sustentável (LC 200/2023), responsabilidade fiscal e endividamento',
       'Direito Financeiro', 6
FROM materias m WHERE m.nome = 'Direito Tributário';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
