-- Anotações do usuário por matéria e por aula (notas, mnemônicos próprios, observações).
CREATE TABLE anotacoes (
  id          INTEGER PRIMARY KEY,
  materia_id  INTEGER NOT NULL REFERENCES materias(id) ON DELETE CASCADE,
  item_id     INTEGER REFERENCES itens(id) ON DELETE CASCADE,
  tipo        TEXT NOT NULL CHECK (tipo IN ('nota','mnemonico','importante')),
  texto       TEXT NOT NULL,
  criado_em   TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  alterado_em TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE INDEX idx_anotacoes_item ON anotacoes(item_id);
CREATE INDEX idx_anotacoes_materia ON anotacoes(materia_id);

-- Treino de prova escrita (discursiva) e oral: perguntas (pacote local) e respostas do usuário.
CREATE TABLE treino_questoes (
  id        INTEGER PRIMARY KEY,
  chave     TEXT NOT NULL UNIQUE,
  item_id   INTEGER REFERENCES itens(id) ON DELETE CASCADE,
  modo      TEXT NOT NULL CHECK (modo IN ('escrita','oral')),
  enunciado TEXT NOT NULL,
  espelho   TEXT,
  pontos    TEXT
);
CREATE TABLE treino_respostas (
  id         INTEGER PRIMARY KEY,
  questao_id INTEGER NOT NULL REFERENCES treino_questoes(id) ON DELETE CASCADE,
  data       TEXT NOT NULL,
  texto      TEXT,
  audio      TEXT,
  nota       REAL,
  criterios  TEXT,
  segundos   INTEGER,
  criado_em  TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE INDEX idx_treino_resp_questao ON treino_respostas(questao_id);
