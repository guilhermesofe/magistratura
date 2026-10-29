-- Questões de concursos da Justiça do Trabalho (TRT, TST) saem: o foco é juiz de direito estadual.
DELETE FROM questao_itens WHERE questao_id IN (
  SELECT q.id FROM questoes q LEFT JOIN materias m ON m.id = q.materia_id
  WHERE q.prova LIKE '%TRT%' OR q.prova LIKE '%TST%' OR q.prova LIKE '%Trabalh%' OR COALESCE(m.nome, '') LIKE '%Trabalh%');
DELETE FROM respostas WHERE questao_id IN (
  SELECT q.id FROM questoes q LEFT JOIN materias m ON m.id = q.materia_id
  WHERE q.prova LIKE '%TRT%' OR q.prova LIKE '%TST%' OR q.prova LIKE '%Trabalh%' OR COALESCE(m.nome, '') LIKE '%Trabalh%');
DELETE FROM questoes WHERE id IN (
  SELECT q.id FROM questoes q LEFT JOIN materias m ON m.id = q.materia_id
  WHERE q.prova LIKE '%TRT%' OR q.prova LIKE '%TST%' OR q.prova LIKE '%Trabalh%' OR COALESCE(m.nome, '') LIKE '%Trabalh%');
