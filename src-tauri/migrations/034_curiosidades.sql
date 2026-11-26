-- Curiosidades e terminologias jurídicas: o conteúdo vem de um pacote local importado pelo usuário.
CREATE TABLE curiosidades (
  id          INTEGER PRIMARY KEY,
  fonte       TEXT NOT NULL,
  numero      TEXT NOT NULL,
  titulo      TEXT NOT NULL,
  texto       TEXT NOT NULL,
  referencias TEXT,
  atualizacao TEXT,
  materia_id  INTEGER REFERENCES materias(id) ON DELETE SET NULL,
  UNIQUE (fonte, numero)
);
CREATE TABLE curiosidade_itens (
  curiosidade_id INTEGER NOT NULL REFERENCES curiosidades(id) ON DELETE CASCADE,
  item_id        INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  PRIMARY KEY (curiosidade_id, item_id)
);
CREATE INDEX idx_curiosidades_materia ON curiosidades(materia_id);
