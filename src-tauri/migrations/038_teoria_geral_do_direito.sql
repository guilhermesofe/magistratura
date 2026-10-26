-- Disciplinas complementares · Teoria Geral do Direito e da Política (João Paulo Lordelo).
-- Fica em Formação Humanística.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Direito objetivo e subjetivo, fontes do direito e eficácia da lei no tempo',
       'Teoria Geral do Direito e da Política', 1
FROM materias m WHERE m.nome = 'Formação Humanística';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
