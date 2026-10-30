-- Provas oficiais: questão anulada, gabarito alterado após recurso, tema, banca e ano.
ALTER TABLE questoes ADD COLUMN anulada INTEGER NOT NULL DEFAULT 0;
ALTER TABLE questoes ADD COLUMN gabarito_preliminar TEXT;
ALTER TABLE questoes ADD COLUMN tema TEXT;
ALTER TABLE questoes ADD COLUMN banca TEXT;
ALTER TABLE questoes ADD COLUMN ano INTEGER;
