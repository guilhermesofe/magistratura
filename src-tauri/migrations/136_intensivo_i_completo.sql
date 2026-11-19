-- O usuário confirmou: todo o Intensivo I foi assistido. Faltavam marcar Civil 25 e Penal 23.
-- Saem da fila de aulas novas e entram na revisão (primeira revisão nos próximos dias, sem cair tudo no mesmo dia).
UPDATE sm2_estado SET status = 'revisao', repeticoes = 1, intervalo = 1,
  proxima_revisao = date('now', 'localtime', '+' || (2 + (item_id % 4)) || ' days')
WHERE status = 'inedita' AND item_id IN (
  SELECT i.id FROM itens i JOIN materias m ON m.id = i.materia_id
  WHERE i.curso = 'Intensivo I');
