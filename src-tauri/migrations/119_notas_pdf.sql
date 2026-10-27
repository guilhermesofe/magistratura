-- Anotações do usuário presas a um ponto da página de um PDF da biblioteca (coordenadas relativas, 0 a 1).
CREATE TABLE notas_pdf (
  id         INTEGER PRIMARY KEY,
  arquivo    TEXT NOT NULL,
  pagina     INTEGER NOT NULL,
  x REAL NOT NULL, y REAL NOT NULL,
  texto      TEXT NOT NULL,
  alterado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_notas_pdf_arquivo ON notas_pdf(arquivo, pagina);
