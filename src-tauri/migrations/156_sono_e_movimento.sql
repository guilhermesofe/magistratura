-- Metodologia: movimento antes da aula (atenção) e horário fixo de dormir (consolidação da memória).
INSERT INTO vida_rotina (titulo, hora, ordem)
SELECT t.titulo, t.hora, t.ordem FROM (
  SELECT 'Mexer o corpo 10 min (caminhar, polichinelos) antes da aula' AS titulo, '08:50' AS hora, 2 AS ordem
  UNION ALL SELECT 'Deitar para dormir: o sono fixa o que você estudou', '23:00', 12
) t WHERE NOT EXISTS (SELECT 1 FROM vida_rotina r WHERE r.titulo = t.titulo AND r.ativo = 1);
