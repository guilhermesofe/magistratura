-- Marca-texto e anotações no Vade Mecum, por lei e artigo (âncora do artigo no texto compilado).
CREATE TABLE vm_marcas (
  id INTEGER PRIMARY KEY, lei TEXT NOT NULL, ancora TEXT NOT NULL, trecho TEXT NOT NULL, cor TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_vm_marcas ON vm_marcas(lei);
CREATE TABLE vm_notas (
  id INTEGER PRIMARY KEY, lei TEXT NOT NULL, ancora TEXT NOT NULL, texto TEXT NOT NULL,
  alterado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX idx_vm_notas ON vm_notas(lei);
