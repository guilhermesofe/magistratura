-- Prova escrita (jogo no Palácio da memória), 17h30–18h, antes das revisões do dia.
INSERT INTO vida_rotina (titulo, hora, ordem)
SELECT 'Prova escrita (30 min, aba Palácio da memória → Prova escrita)', '17:30', 7
WHERE NOT EXISTS (SELECT 1 FROM vida_rotina WHERE titulo LIKE 'Prova escrita%' AND ativo = 1);
