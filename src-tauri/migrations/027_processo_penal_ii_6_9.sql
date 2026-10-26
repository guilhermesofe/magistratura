-- Direito Processual Penal · Intensivo II (Renato Brasileiro), versão 2026, aulas 06 a 09.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 6 AS aula, 'Aula 06 · Procedimento comum: processo e procedimento, crimes conexos' AS titulo
  UNION ALL SELECT 7, 'Aula 07 · Procedimento comum: defesa preliminar e resposta à acusação'
  UNION ALL SELECT 8, 'Aula 08 · Tribunal do Júri: conceito e princípios constitucionais'
  UNION ALL SELECT 9, 'Aula 09 · Tribunal do Júri: desclassificação e fase de pronúncia'
) t
WHERE m.nome = 'Direito Processual Penal'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
