-- Direito Processual Civil · Intensivo I, versão 2025, aulas 04 a 18
-- (Fernando Gajardoni; aula 15 com Marcelo Fortuna).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 4 AS aula, 'Aula 04 · Competência: regime jurídico e modificação; teoria da ação' AS titulo
  UNION ALL SELECT 5, 'Aula 05 · Teoria da ação: interesse, legitimidade e elementos da ação'
  UNION ALL SELECT 6, 'Aula 06 · Pressupostos processuais'
  UNION ALL SELECT 7, 'Aula 07 · Litisconsórcio e assistência'
  UNION ALL SELECT 8, 'Aula 08 · Intervenção de terceiros: denunciação da lide e demais figuras'
  UNION ALL SELECT 9, 'Aula 09 · O juiz no processo civil'
  UNION ALL SELECT 10, 'Aula 10 · Atos e negócios processuais, prazos e preclusão'
  UNION ALL SELECT 11, 'Aula 11 · Tutelas provisórias'
  UNION ALL SELECT 12, 'Aula 12 · Petição inicial e pedido'
  UNION ALL SELECT 13, 'Aula 13 · Procedimento comum: admissibilidade da petição inicial'
  UNION ALL SELECT 14, 'Aula 14 · Saneamento e organização do processo; teoria geral da prova'
  UNION ALL SELECT 15, 'Aula 15 · Provas em espécie (Marcelo Fortuna)'
  UNION ALL SELECT 16, 'Aula 16 · Sentença e fundamentação'
  UNION ALL SELECT 17, 'Aula 17 · Coisa julgada e liquidação de sentença'
  UNION ALL SELECT 18, 'Aula 18 · Cumprimento de sentença: teoria geral e títulos judiciais'
) t
WHERE m.nome = 'Direito Processual Civil'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
