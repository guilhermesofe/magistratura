PRAGMA foreign_keys = ON;

-- Matérias + gatilhos sensoriais (memória dependente do contexto)
CREATE TABLE materias (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  nome             TEXT NOT NULL UNIQUE,
  gatilho_sonoro   TEXT,   -- link ou ID do vídeo/playlist do YouTube
  gatilho_olfativo TEXT    -- nome da fragrância
);

-- Itens das 4 fontes de estudo
CREATE TABLE itens (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  materia_id  INTEGER NOT NULL REFERENCES materias(id) ON DELETE CASCADE,
  fonte       TEXT NOT NULL CHECK (fonte IN ('pdf','flashcard','qconcursos','oral')),
  titulo      TEXT NOT NULL,
  caminho_pdf TEXT,
  frente      TEXT,
  verso       TEXT,
  url_caderno TEXT,
  data_zero   TEXT,
  criado_em   TEXT NOT NULL DEFAULT (date('now','localtime'))
);

-- Estado SM-2 por item
CREATE TABLE sm2_estado (
  item_id         INTEGER PRIMARY KEY REFERENCES itens(id) ON DELETE CASCADE,
  ef              REAL    NOT NULL DEFAULT 2.5,
  repeticoes      INTEGER NOT NULL DEFAULT 0,
  intervalo       INTEGER NOT NULL DEFAULT 0,
  proxima_revisao TEXT    NOT NULL,
  status          TEXT    NOT NULL DEFAULT 'inedita' CHECK (status IN ('inedita','revisao'))
);

-- Histórico de cada avaliação
CREATE TABLE revisoes_log (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id              INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  revisado_em          TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  qualidade            INTEGER NOT NULL,
  ef_resultante        REAL,
  intervalo_resultante INTEGER
);

CREATE INDEX idx_prox_revisao ON sm2_estado(proxima_revisao);
CREATE INDEX idx_itens_materia ON itens(materia_id);
