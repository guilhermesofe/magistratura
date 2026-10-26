-- Direito Processual Penal · Intensivo II (Renato Brasileiro), versão 2026, aulas 01 a 05.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Citação: efeitos, espécies e citação eletrônica' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Questões prejudiciais'
  UNION ALL SELECT 3, 'Aula 03 · Exceções'
  UNION ALL SELECT 4, 'Aula 04 · Medidas assecuratórias'
  UNION ALL SELECT 5, 'Aula 05 · Sujeitos do processo: o juiz'
) t
WHERE m.nome = 'Direito Processual Penal'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
