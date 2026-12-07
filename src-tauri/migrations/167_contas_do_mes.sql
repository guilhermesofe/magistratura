-- Contas mensais do usuário (07/12/2026): vencimento real; ao marcar "Paguei", a do mês seguinte é criada sozinha.
INSERT INTO vida_contas (nome, vencimento, repete)
SELECT v.nome, v.venc, 'mensal' FROM (
  SELECT 'Água (Copasa)' AS nome, '2026-12-07' AS venc UNION ALL
  SELECT 'Luz (Energisa)', '2026-12-10' UNION ALL
  SELECT 'Aluguel (Marcelino)', '2026-12-10' UNION ALL
  SELECT 'Internet (Rio Cable)', '2026-12-15' UNION ALL
  SELECT 'Boleto do G7 Jurídico', '2026-12-20' UNION ALL
  SELECT 'Cartão de crédito', '2027-01-05'
) v WHERE NOT EXISTS (SELECT 1 FROM vida_contas c WHERE c.nome = v.nome AND c.paga_em IS NULL);
