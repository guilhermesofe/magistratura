-- 07/12/2026: sessões do Arthur (psicólogo) em casa. Nesses horários: não atrapalhar nem entrar no quarto.
-- Seg 18h–21h; qui 19h; sex 9h30; sáb 9h (1h cada, por ora). Um ano de semanas, a partir de hoje.
WITH RECURSIVE dias(d) AS (SELECT '2026-12-07' UNION ALL SELECT date(d, '+1 day') FROM dias WHERE d < '2027-12-05'),
sessoes(dow, hora, dur) AS (VALUES ('1', '18:00', 180), ('4', '19:00', 60), ('5', '09:30', 60), ('6', '09:00', 60))
INSERT INTO vida_compromissos (titulo, data, hora, duracao_min, local)
SELECT 'Sessões do Arthur — silêncio, não entrar no quarto', d, hora, dur, 'Casa'
FROM dias JOIN sessoes ON strftime('%w', d) = dow;
