-- Prática de sentença: casos oficiais de provas anteriores (cível e penal) e as tentativas do estudante
CREATE TABLE sentencas (
  id TEXT PRIMARY KEY,
  tribunal TEXT NOT NULL,
  ano INTEGER,
  banca TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('civel', 'penal')),
  enunciado TEXT NOT NULL,
  espelho TEXT,
  url TEXT
);

CREATE TABLE sentenca_respostas (
  id INTEGER PRIMARY KEY,
  sentenca_id TEXT NOT NULL REFERENCES sentencas(id),
  texto TEXT NOT NULL,
  minutos INTEGER NOT NULL,
  itens_ok INTEGER NOT NULL,
  itens_total INTEGER NOT NULL,
  nota REAL,                    -- correção automática, de 0 a 10
  feito_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
