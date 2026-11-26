-- Espelho de correção mais completo: dispositivos esperados, aprofundamento (questões FGV e terminologias) e tempo-alvo.
ALTER TABLE treino_questoes ADD COLUMN refs TEXT;
ALTER TABLE treino_questoes ADD COLUMN aprofundamento TEXT;
ALTER TABLE treino_questoes ADD COLUMN tempo TEXT;
