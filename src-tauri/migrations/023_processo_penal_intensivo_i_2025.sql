-- Direito Processual Penal · Intensivo I (Renato Brasileiro), versão 2025, aulas 01 a 03.
-- O cabeçalho da apostila 2025 da aula 02 diz "Aula 3"; o conteúdo é a continuação da aula 01.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Juiz das garantias: ADIs do Pacote Anticrime e sistema acusatório' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Juiz das garantias: atuação na investigação preliminar'
  UNION ALL SELECT 3, 'Aula 03 · Noções introdutórias: presunção de inocência e contraditório'
) t
WHERE m.nome = 'Direito Processual Penal'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
