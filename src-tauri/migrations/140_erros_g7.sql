-- Caderno de erros do G7 com revisão espaçada (1, 7 e 30 dias).
-- O G7 tem o banco de questões; aqui fica só a regra que faltou, para rever até fixar.
CREATE TABLE IF NOT EXISTS erros_g7 (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  disciplina TEXT NOT NULL DEFAULT '',
  pergunta TEXT NOT NULL,              -- frente do cartão
  regra TEXT NOT NULL,                 -- verso: a regra certa
  motivo TEXT NOT NULL DEFAULT 'regra',-- regra | atencao | chute
  fonte TEXT,                          -- apostila / aula onde está a regra
  origem TEXT,                         -- ex.: Simulado 5 – Intensivo I
  etapa INTEGER NOT NULL DEFAULT 0,    -- 0 = espera 1 dia, 1 = 7 dias, 2 = 30 dias, 3 = fixado
  proxima TEXT,                        -- data (AAAA-MM-DD) da próxima revisão; NULL quando fixado
  acertos INTEGER NOT NULL DEFAULT 0,
  erros INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (date('now','localtime'))
);
CREATE INDEX IF NOT EXISTS erros_g7_proxima ON erros_g7 (proxima);
