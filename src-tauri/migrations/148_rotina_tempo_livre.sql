-- 16h às 18h: tempo livre para leituras e outras coisas.
INSERT INTO vida_rotina (titulo, hora, ordem)
SELECT 'Tempo livre: leituras e outras coisas (até 18h)', '16:00', 7
WHERE NOT EXISTS (SELECT 1 FROM vida_rotina WHERE titulo LIKE 'Tempo livre%' AND ativo = 1);
