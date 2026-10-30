-- Fase 4 dos métodos: mnemônicos criados por você para as listas da aula, com o teste de completar a lista.
CREATE TABLE meus_mnemonicos (
  id          INTEGER PRIMARY KEY,
  item_id     INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  tema        TEXT NOT NULL,           -- ex.: "Princípios da Administração (art. 37)"
  itens       TEXT NOT NULL,           -- JSON: ["Legalidade", "Impessoalidade", ...]
  tecnica     TEXT NOT NULL CHECK (tecnica IN ('sigla', 'frase', 'imagem')),
  criacao     TEXT NOT NULL,           -- a sigla, a frase ou a cena imaginada
  dispositivo TEXT,
  acertos     INTEGER NOT NULL DEFAULT 0,
  erros       INTEGER NOT NULL DEFAULT 0,
  criado_em   TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_meus_mnemonicos_item ON meus_mnemonicos(item_id);
