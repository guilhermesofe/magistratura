-- Recomeço em 19/12/2026: só continua vista a aula já marcada (Data Zero ou em revisão).
-- Leituras começadas e não concluídas voltam a pendente.
DELETE FROM preferencias WHERE chave LIKE 'aula.leitura.%'
  AND (chave NOT LIKE 'aula.leitura.item.%'
    OR CAST(substr(chave, 19) AS INTEGER) IN (SELECT i.id FROM itens i LEFT JOIN sm2_estado s ON s.item_id = i.id
      WHERE i.data_zero IS NULL AND COALESCE(s.status, '') <> 'revisao'));
