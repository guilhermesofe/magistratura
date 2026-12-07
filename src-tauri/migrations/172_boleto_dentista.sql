-- 07/12/2026: boleto do dentista, 2 parcelas (10/01 e 10/02/2027), sem repetir.
INSERT INTO vida_contas (nome, vencimento, repete) VALUES
  ('Boleto do dentista (1/2)', '2027-01-10', 'nao'),
  ('Boleto do dentista (2/2)', '2027-02-10', 'nao');
