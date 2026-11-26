-- Disciplinas complementares · Criminologia (Paulo Sumariva). Fica em Direito Penal, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Criminologia', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Objetos da criminologia, vitimologia, controle social e escolas clássica e positiva' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Teorias macrossociológicas: consenso (Chicago, anomia, subcultura) e conflito (labeling, crítica), prevenção'
) t
WHERE m.nome = 'Direito Penal'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
