-- Obra do palácio toda noite, 20h30–21h30 (avisos às 21h20 e 21h30).
INSERT INTO vida_rotina (titulo, hora, ordem)
SELECT 'Obra do palácio (20h30–21h30, roteiro no Prumo)', '20:30', 10
WHERE NOT EXISTS (SELECT 1 FROM vida_rotina WHERE titulo LIKE 'Obra do palácio%' AND ativo = 1);
