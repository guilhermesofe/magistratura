-- 07/12/2026: o usuário já pagou as contas de dezembro; o próximo lembrete é o de janeiro.
UPDATE vida_contas SET vencimento = date(vencimento, '+1 month')
WHERE paga_em IS NULL AND vencimento BETWEEN '2026-12-01' AND '2026-12-31'
  AND nome IN ('Água (Copasa)', 'Luz (Energisa)', 'Aluguel (Marcelino)', 'Internet (Rio Cable)', 'Boleto do G7 Jurídico');
