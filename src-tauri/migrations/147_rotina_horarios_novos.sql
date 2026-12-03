-- Novo horário (dias úteis): aula do G7 de manhã, revisões às 18h, palácio às 19h, tarefas da casa às 19h30.
UPDATE vida_rotina SET hora = '19:00', titulo = 'Palácio da memória (30 min, aulas da revisão)' WHERE titulo LIKE 'Palácio da memória%' AND ativo = 1;
UPDATE vida_rotina SET ativo = 0 WHERE titulo LIKE 'Arrumar a casa%' AND ativo = 1;
INSERT INTO vida_rotina (titulo, hora, ordem)
SELECT t.titulo, t.hora, t.ordem FROM (
  SELECT 'Caderno de erros do G7 (aquecimento, 20 min)' AS titulo, '09:00' AS hora, 3 AS ordem
  UNION ALL SELECT 'Aula do G7: 5 blocos de 20 min (pausa de 5)', '09:20', 4
  UNION ALL SELECT 'Anotar 3 ideias da aula', '11:30', 5
  UNION ALL SELECT 'Trabalho na Prefeitura', '12:00', 6
  UNION ALL SELECT 'Revisões do dia', '18:00', 7
  UNION ALL SELECT 'Tarefas: Jimmy e casa (30 min)', '19:30', 9
) t WHERE NOT EXISTS (SELECT 1 FROM vida_rotina r WHERE r.titulo = t.titulo AND r.ativo = 1);
