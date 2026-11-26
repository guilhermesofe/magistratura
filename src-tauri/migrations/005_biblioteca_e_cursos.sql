-- Curso e número da aula: separam "Aula 01" do Intensivo I e do Intensivo II,
-- ordenam a fila e permitem ligar os PDFs à aula certa pelo número.
ALTER TABLE itens ADD COLUMN curso TEXT;
ALTER TABLE itens ADD COLUMN aula INTEGER;

UPDATE itens
SET curso = 'Intensivo I', aula = CAST(substr(titulo, 6, 2) AS INTEGER)
WHERE titulo LIKE 'Aula __ · %'
  AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Administrativo');

-- PDFs guardados na biblioteca do app (apostila, slide ou outro material)
CREATE TABLE arquivos (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id       INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  tipo          TEXT NOT NULL CHECK (tipo IN ('apostila','slide','outro')),
  nome_original TEXT NOT NULL,
  arquivo       TEXT NOT NULL UNIQUE,
  criado_em     TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE INDEX idx_arquivos_item ON arquivos(item_id);

-- Direito Administrativo · Intensivo II (Barney Bichara)
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo II', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Intervenção do Estado na propriedade: fundamentos, limitações e requisição' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Intervenção na propriedade: ocupação temporária, servidão e tombamento'
) t
WHERE m.nome = 'Direito Administrativo'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
