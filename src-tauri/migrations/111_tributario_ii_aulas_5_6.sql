-- Direito Tributário · Intensivo II (Renato de Pretto): aulas 5 e 6.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 5 AS aula, 'Aula 05 · Parcelamento e extinção do crédito: pagamento, pagamento indevido e repetição do indébito' AS titulo
  UNION ALL SELECT 6, 'Aula 06 · Extinção do crédito: compensação, transação, remissão e decadência (com a LC 236/2026)'
) t
WHERE m.nome = 'Direito Tributário'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
