-- Fase 2 dos métodos: mapa mental e quadro comparativo de cada aula (JSON editado no programa).
CREATE TABLE mapas (
  item_id     INTEGER PRIMARY KEY REFERENCES itens(id) ON DELETE CASCADE,
  dados       TEXT NOT NULL,
  alterado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE TABLE quadros (
  item_id     INTEGER PRIMARY KEY REFERENCES itens(id) ON DELETE CASCADE,
  dados       TEXT NOT NULL,
  alterado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
