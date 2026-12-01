-- Prumo: a vida junto com o estudo (caixa de entrada, contas, compromissos, tarefas, rotina e constância).

-- Caixa de entrada: tudo o que vem à cabeça, anotado em 2 segundos e organizado depois.
CREATE TABLE vida_entrada (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  texto TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  triado_em TEXT
);

-- Contas: ao marcar "paguei", a próxima (mensal/anual) é criada sozinha.
CREATE TABLE vida_contas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  valor_centavos INTEGER,
  vencimento TEXT NOT NULL,           -- AAAA-MM-DD
  repete TEXT NOT NULL DEFAULT 'mensal' CHECK (repete IN ('mensal', 'anual', 'nao')),
  paga_em TEXT,
  observacao TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX vida_contas_venc ON vida_contas (paga_em, vencimento);

-- Compromissos com data e hora (consulta, audiência, reunião, aniversário).
CREATE TABLE vida_compromissos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  data TEXT NOT NULL,                 -- AAAA-MM-DD
  hora TEXT,                          -- HH:MM (vazio = o dia todo)
  duracao_min INTEGER NOT NULL DEFAULT 60,
  local TEXT,
  sair_antes_min INTEGER NOT NULL DEFAULT 0,
  feito INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX vida_compromissos_data ON vida_compromissos (data);

-- Tarefas soltas (casa, documentos, ligações), com passos pequenos.
CREATE TABLE vida_tarefas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  data TEXT,                          -- dia planejado (vazio = algum dia)
  minutos INTEGER NOT NULL DEFAULT 15,
  passos TEXT NOT NULL DEFAULT '[]',  -- JSON: [{ "t": "texto", "ok": false }]
  feito_em TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Rotina diária (lista curta) e as marcações de cada dia.
CREATE TABLE vida_rotina (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  hora TEXT,
  ordem INTEGER NOT NULL DEFAULT 0,
  ativo INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE vida_rotina_marcas (
  rotina_id INTEGER NOT NULL REFERENCES vida_rotina (id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  PRIMARY KEY (rotina_id, data)
);

-- Constância: minutos de foco por dia (o modo foco grava aqui) e folgas marcadas.
CREATE TABLE vida_dias (
  data TEXT PRIMARY KEY,
  minutos_foco INTEGER NOT NULL DEFAULT 0,
  blocos INTEGER NOT NULL DEFAULT 0,
  folga INTEGER NOT NULL DEFAULT 0,
  encerrado_em TEXT
);

-- Rotina inicial: o usuário acorda às 8h30 e toma o remédio do TDAH ao acordar.
INSERT INTO vida_rotina (titulo, hora, ordem) VALUES
  ('Acordar e tomar o remédio (Venvanse e Atentah)', '08:30', 1),
  ('Café da manhã e água', '08:45', 2),
  ('30 min de caminhada', NULL, 3),
  ('Arrumar a casa (15 min)', NULL, 4),
  ('Desligar as telas', '22:30', 5);

-- Trabalho (Prefeitura) em dias úteis, das 12h às 16h; hora de parar à noite; meta de foco para "dia cheio".
INSERT INTO preferencias (chave, valor) VALUES
  ('vida.trabalho', '{"inicio": "12:00", "fim": "16:00", "dias": [1, 2, 3, 4, 5], "titulo": "Trabalho (Prefeitura)"}'),
  ('vida.parar', '22:30'),
  ('vida.meta_foco', '120')
ON CONFLICT(chave) DO NOTHING;
