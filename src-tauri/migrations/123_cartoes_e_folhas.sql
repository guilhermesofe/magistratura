-- Fase 1 dos métodos: flashcards da aula e folha em branco, feitos dentro do programa.
CREATE TABLE cartoes (
  id        INTEGER PRIMARY KEY,
  item_id   INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  frente    TEXT NOT NULL,
  verso     TEXT NOT NULL,
  acertos   INTEGER NOT NULL DEFAULT 0,
  erros     INTEGER NOT NULL DEFAULT 0,
  ultima    TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_cartoes_item ON cartoes(item_id);

CREATE TABLE folhas (
  id          INTEGER PRIMARY KEY,
  item_id     INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  lembrado    TEXT NOT NULL,          -- o que escreveu de memória
  faltou      TEXT NOT NULL DEFAULT '', -- o que completou depois, com a apostila
  criado_em   TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_folhas_item ON folhas(item_id);
