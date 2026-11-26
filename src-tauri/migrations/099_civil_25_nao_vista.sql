-- O usuário não viu a última aula de Civil do Intensivo I (25): volta para a fila inédita,
-- desde que ainda não tenha sido revisada no app. (Penal 23 já estava como inédita.)
UPDATE sm2_estado SET status = 'inedita', repeticoes = 0, intervalo = 0, proxima_revisao = date('now', 'localtime')
WHERE item_id IN (
  SELECT i.id FROM itens i JOIN materias m ON m.id = i.materia_id
  WHERE m.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula = 25)
AND item_id NOT IN (SELECT item_id FROM revisoes_log);
