-- Filtro do Qconcursos e busca do Dizer o Direito guardados por matéria,
-- e preferências gerais (modelos de busca).
ALTER TABLE materias ADD COLUMN link_qconcursos TEXT;
ALTER TABLE materias ADD COLUMN link_dizer TEXT;

CREATE TABLE preferencias (
  chave TEXT PRIMARY KEY,
  valor TEXT
);
