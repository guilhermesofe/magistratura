-- Fase 3 dos métodos: frases-chave lidas em voz alta (repetição em áudio) e explicações gravadas (Feynman).
CREATE TABLE frases (
  id        INTEGER PRIMARY KEY,
  item_id   INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  texto     TEXT NOT NULL,
  audio     TEXT,              -- arquivo .webm na biblioteca
  segundos  REAL,
  acertos   INTEGER NOT NULL DEFAULT 0,
  erros     INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_frases_item ON frases(item_id);

CREATE TABLE feynman (
  id        INTEGER PRIMARY KEY,
  item_id   INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  pergunta  TEXT NOT NULL,
  audio     TEXT,
  segundos  REAL,
  topicos   TEXT NOT NULL DEFAULT '[]',   -- [{ "texto": "...", "ok": true }]
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_feynman_item ON feynman(item_id);
