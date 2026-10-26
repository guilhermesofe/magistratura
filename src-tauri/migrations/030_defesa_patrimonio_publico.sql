-- Disciplinas complementares · Defesa do Patrimônio Público (Landolfo Andrade), versão 2026.
-- Fica em Direito Administrativo, como curso próprio, para herdar o mesmo gatilho olfativo.
-- A apostila da aula 03 é digitalizada; o título veio do sumário lido por OCR.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Defesa do Patrimônio Público', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Corrupção: direitos humanos, democracia e improbidade' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Improbidade: elemento subjetivo e modalidades'
  UNION ALL SELECT 3, 'Aula 03 · Improbidade: atos contra princípios e regime sancionatório'
  UNION ALL SELECT 4, 'Aula 04 · Improbidade: prescrição e inquérito civil'
  UNION ALL SELECT 5, 'Aula 05 · Ação de improbidade administrativa: disciplina processual'
  UNION ALL SELECT 6, 'Aula 06 · Ação de improbidade: saneamento e acordo de não persecução cível'
  UNION ALL SELECT 7, 'Aula 07 · Lei Anticorrupção Empresarial (Lei 12.846/2013)'
) t
WHERE m.nome = 'Direito Administrativo'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
