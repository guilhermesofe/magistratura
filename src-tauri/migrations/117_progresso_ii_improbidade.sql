-- O usuário informou: já assistiu Processo Penal (Int. II) aula 1, Constitucional (Int. II) aulas 1 e 2
-- e Defesa do Patrimônio Público (improbidade) aulas 1 a 3. Primeira revisão espalhada nos próximos dias.
UPDATE sm2_estado SET status = 'revisao', repeticoes = 1, intervalo = 1,
  proxima_revisao = date('now', 'localtime', '+' || (2 + (item_id % 5)) || ' days')
WHERE status = 'inedita' AND item_id IN (
  SELECT i.id FROM itens i JOIN materias m ON m.id = i.materia_id
  WHERE (i.curso = 'Intensivo II' AND m.nome = 'Direito Processual Penal' AND i.aula = 1)
     OR (i.curso = 'Intensivo II' AND m.nome = 'Direito Constitucional' AND i.aula IN (1, 2))
     OR (i.curso = 'Defesa do Patrimônio Público' AND m.nome = 'Direito Administrativo' AND i.aula IN (1, 2, 3)));
