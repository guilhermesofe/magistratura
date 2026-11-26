-- A biblioteca passa a aceitar contos, resumos, músicas, imagens e mapas mentais.
-- O SQLite não altera CHECK; a tabela é recriada preservando os dados.
CREATE TABLE arquivos_novo (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id       INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  tipo          TEXT NOT NULL CHECK (tipo IN ('apostila','slide','resumo','conto','musica','imagem','mapa_mental','outro')),
  nome_original TEXT NOT NULL,
  arquivo       TEXT NOT NULL UNIQUE,
  criado_em     TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
INSERT INTO arquivos_novo (id, item_id, tipo, nome_original, arquivo, criado_em)
SELECT id, item_id, tipo, nome_original, arquivo, criado_em FROM arquivos;
DROP TABLE arquivos;
ALTER TABLE arquivos_novo RENAME TO arquivos;
CREATE INDEX idx_arquivos_item ON arquivos(item_id);
