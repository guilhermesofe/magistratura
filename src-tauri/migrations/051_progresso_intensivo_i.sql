-- Onde o usuário está (planilha de cruzamento, set/2026): aulas do Intensivo I já assistidas.
-- Só mexe no que ainda está inédito. As primeiras revisões são espalhadas pelos próximos 21 dias
-- para não vencer tudo no mesmo dia.
WITH vistas(materia, ate) AS (VALUES
  ('Direito Civil', 25), ('Direito Processual Civil', 18), ('Direito Penal', 22),
  ('Direito Processual Penal', 20), ('Direito Constitucional', 14), ('Direito Administrativo', 15),
  ('Direito Empresarial', 7), ('Direito Tributário', 8)
),
alvo AS (
  SELECT i.id, ROW_NUMBER() OVER (ORDER BY i.aula, m.nome) AS n
  FROM itens i JOIN materias m ON m.id = i.materia_id JOIN vistas v ON v.materia = m.nome
  JOIN sm2_estado s ON s.item_id = i.id
  WHERE i.curso = 'Intensivo I' AND i.aula <= v.ate AND s.status = 'inedita'
)
UPDATE sm2_estado
SET status = 'revisao', repeticoes = 1, intervalo = 1,
    proxima_revisao = date('now', 'localtime', '+' || (1 + ((SELECT n FROM alvo WHERE alvo.id = sm2_estado.item_id) % 21)) || ' days')
WHERE item_id IN (SELECT id FROM alvo);
