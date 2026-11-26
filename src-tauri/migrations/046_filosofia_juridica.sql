-- Disciplinas complementares · Filosofia Jurídica (João Paulo Lordelo): aula 1. Fica em Formação Humanística.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Conceito de justiça e de Direito: da Antiguidade a Kant e à positivação no século XIX',
       'Filosofia Jurídica', 1
FROM materias m WHERE m.nome = 'Formação Humanística';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
