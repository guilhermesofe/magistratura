-- Marca-texto nos PDFs: retângulos em coordenadas relativas da página (0 a 1), por arquivo guardado.
CREATE TABLE marcacoes (
  id       INTEGER PRIMARY KEY,
  arquivo  TEXT NOT NULL,
  pagina   INTEGER NOT NULL,
  x REAL NOT NULL, y REAL NOT NULL, w REAL NOT NULL, h REAL NOT NULL,
  cor      TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_marcacoes_arquivo ON marcacoes(arquivo, pagina);
