-- O usuário confirmou: todo o Intensivo I já foi visto (exceto as últimas de Civil e Penal).
-- Faltavam marcar Administrativo 16 e Empresarial 8; primeira revisão espalhada nos próximos dias.
UPDATE sm2_estado SET status = 'revisao', repeticoes = 1, intervalo = 1,
  proxima_revisao = date('now', 'localtime', '+' || (2 + (item_id % 5)) || ' days')
WHERE status = 'inedita' AND item_id IN (
  SELECT i.id FROM itens i JOIN materias m ON m.id = i.materia_id
  WHERE i.curso = 'Intensivo I' AND ((m.nome = 'Direito Administrativo' AND i.aula = 16) OR (m.nome = 'Direito Empresarial' AND i.aula = 8)));
