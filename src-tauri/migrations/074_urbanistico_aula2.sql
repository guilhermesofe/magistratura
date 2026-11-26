-- Direito Urbanístico (Thiago Marrara): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · Estatuto da Metrópole, parcelamento do solo, regularização fundiária, mobilidade urbana e saneamento básico',
       'Direito Urbanístico', 2
FROM materias m WHERE m.nome = 'Direito Ambiental';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
