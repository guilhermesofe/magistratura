-- Direito Internacional Público (Paulo Portela): aula 4. A apostila é digitalizada; o título veio do sumário lido por OCR.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 04 · Sujeitos do DIP, Estado, imunidade de jurisdição, diplomatas e cônsules, organizações internacionais e ONU',
       'Disciplinas Complementares', 4
FROM materias m WHERE m.nome = 'Direito Internacional';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
