-- Sociologia Jurídica (João Paulo Lordelo): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · Comunicação social do Judiciário, conflitos sociais e meios não judiciais de solução',
       'Sociologia Jurídica', 2
FROM materias m WHERE m.nome = 'Formação Humanística';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
