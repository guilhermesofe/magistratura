-- Direito Ambiental (Vanessa Ferrari): aula 3. A apostila é digitalizada; o título veio do sumário lido por OCR.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 03 · Meio ambiente na Constituição (art. 225), tríplice responsabilidade e repartição de competências ambientais',
       'Disciplinas Complementares', 3
FROM materias m WHERE m.nome = 'Direito Ambiental';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
