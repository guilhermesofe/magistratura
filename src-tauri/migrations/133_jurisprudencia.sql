-- Catálogo de jurisprudência do STF e do STJ: súmulas, súmulas vinculantes, temas de repercussão geral,
-- repetitivos e teses de controle concentrado, com a situação (vigente, superada, cancelada) e os vínculos entre elas.
CREATE TABLE juris (
  id INTEGER PRIMARY KEY,
  chave TEXT NOT NULL UNIQUE,            -- ex.: stf-sv-14, stf-tema-1068, stj-sumula-377, stj-tema-1000, stf-adi-2553
  tribunal TEXT NOT NULL CHECK (tribunal IN ('STF', 'STJ')),
  tipo TEXT NOT NULL,                    -- sumula_vinculante, sumula, tema_rg, repetitivo, controle_concentrado, iac, outro
  numero TEXT NOT NULL,
  processo TEXT,                         -- processo paradigma (ex.: RE 1.235.340)
  materia TEXT NOT NULL,                 -- ramo do direito, com o nome das matérias do VerLex
  assunto TEXT NOT NULL,
  enunciado TEXT NOT NULL,               -- texto da súmula ou tese fixada
  situacao TEXT NOT NULL DEFAULT 'vigente' CHECK (situacao IN ('vigente', 'superada', 'cancelada', 'revisada', 'pendente')),
  nota TEXT,                             -- ex.: "Superada pelo Tema 1.068 (RE 1.235.340)"
  efeito TEXT,                           -- vinculante, erga omnes, precedente qualificado, persuasivo
  julgado_em TEXT,
  url TEXT
);
CREATE INDEX juris_materia ON juris (materia, assunto);

CREATE TABLE juris_vinculos (
  de INTEGER NOT NULL REFERENCES juris(id) ON DELETE CASCADE,
  para INTEGER NOT NULL REFERENCES juris(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('superada_por', 'relacionada', 'semelhante')),  -- semelhante: STF × STJ sobre o mesmo ponto
  PRIMARY KEY (de, para, tipo)
);

-- Onde cada decisão aparece nas apostilas (gravado quando a apostila é aberta e a decisão é ancorada)
CREATE TABLE juris_apostilas (
  juris_id INTEGER NOT NULL REFERENCES juris(id) ON DELETE CASCADE,
  arquivo_id INTEGER NOT NULL REFERENCES arquivos(id) ON DELETE CASCADE,
  pagina INTEGER NOT NULL,
  PRIMARY KEY (juris_id, arquivo_id)
);

-- Comentários do estudante em cada decisão (editáveis e excluíveis)
CREATE TABLE juris_comentarios (
  id INTEGER PRIMARY KEY,
  juris_id INTEGER NOT NULL REFERENCES juris(id) ON DELETE CASCADE,
  texto TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  alterado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX juris_comentarios_juris ON juris_comentarios (juris_id);

-- Para decorar o número: o mnemônico do próprio estudante e o treino em caixas (Leitner)
ALTER TABLE juris ADD COLUMN mnemonico TEXT;
CREATE TABLE juris_treino (
  juris_id INTEGER PRIMARY KEY REFERENCES juris(id) ON DELETE CASCADE,
  caixa INTEGER NOT NULL DEFAULT 0,
  proxima TEXT NOT NULL DEFAULT (date('now', 'localtime')),
  acertos INTEGER NOT NULL DEFAULT 0,
  erros INTEGER NOT NULL DEFAULT 0
);
