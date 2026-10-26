-- Questões comentadas (pacote local do usuário) e incidência por aula.
CREATE TABLE questoes (
  id           INTEGER PRIMARY KEY,
  chave        TEXT NOT NULL UNIQUE,
  prova        TEXT NOT NULL,
  numero       INTEGER NOT NULL,
  materia_id   INTEGER REFERENCES materias(id) ON DELETE SET NULL,
  enunciado    TEXT NOT NULL,
  alternativas TEXT NOT NULL,
  gabarito     TEXT,
  comentario   TEXT NOT NULL
);
CREATE TABLE questao_itens (
  questao_id INTEGER NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  item_id    INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  PRIMARY KEY (questao_id, item_id)
);
CREATE TABLE respostas (
  id         INTEGER PRIMARY KEY,
  questao_id INTEGER NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  marcada    TEXT NOT NULL,
  acertou    INTEGER NOT NULL,
  em         TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_questoes_materia ON questoes(materia_id);
-- alta, media ou baixa; nulo enquanto não houver pacote importado
ALTER TABLE itens ADD COLUMN incidencia TEXT;
ALTER TABLE itens ADD COLUMN incidencia_qtd INTEGER;
