-- Direito Tributário · Intensivo I (Renato de Pretto), versão 2025, aulas 01 a 08,
-- e a aula única sobre a reforma tributária (curso próprio, para revisões independentes).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, t.curso, t.aula
FROM materias m
JOIN (
  SELECT 'Intensivo I' AS curso, 1 AS aula, 'Aula 01 · Poder de tributar, sistema tributário nacional e competência' AS titulo
  UNION ALL SELECT 'Intensivo I', 2, 'Aula 02 · Competência tributária e espécies tributárias'
  UNION ALL SELECT 'Intensivo I', 3, 'Aula 03 · Taxa, contribuição de melhoria e empréstimo compulsório'
  UNION ALL SELECT 'Intensivo I', 4, 'Aula 04 · Contribuições especiais; princípios constitucionais tributários'
  UNION ALL SELECT 'Intensivo I', 5, 'Aula 05 · Princípios constitucionais tributários'
  UNION ALL SELECT 'Intensivo I', 6, 'Aula 06 · Anterioridade, noventena e liberdade de tráfego'
  UNION ALL SELECT 'Intensivo I', 7, 'Aula 07 · Imunidades tributárias: recíproca e templos'
  UNION ALL SELECT 'Intensivo I', 8, 'Aula 08 · Imunidades cultural e musical; repartição das receitas'
  UNION ALL SELECT 'Reforma Tributária', 1, 'Aula única · Reforma tributária: EC 132/23 e LC 214/25'
) t
WHERE m.nome = 'Direito Tributário'
ORDER BY t.curso, t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
