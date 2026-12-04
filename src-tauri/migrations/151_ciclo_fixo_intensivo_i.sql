-- Revisão do Intensivo I em fila de rodízio (aula 1 de cada matéria, depois aula 2…) com intervalos fixos
-- 7, 30, 60, 90 e 180 dias. Essas aulas saem da fila diária do SM-2 (o Prumo filtra por esta tabela).
-- etapa = quantas revisões já feitas neste ciclo (0 = ainda na fila, esperando a 1ª revisão).
CREATE TABLE IF NOT EXISTS ciclo_fixo (
  item_id INTEGER PRIMARY KEY REFERENCES itens (id) ON DELETE CASCADE,
  ordem INTEGER NOT NULL,
  etapa INTEGER NOT NULL DEFAULT 0,
  proxima TEXT,
  ultima TEXT,
  primeira_em TEXT
);
CREATE INDEX IF NOT EXISTS idx_ciclo_fixo_proxima ON ciclo_fixo (proxima);

INSERT OR IGNORE INTO ciclo_fixo (item_id, ordem)
SELECT i.id,
       i.aula * 100 + CASE m.nome
         WHEN 'Direito Constitucional' THEN 1 WHEN 'Direito Civil' THEN 2 WHEN 'Direito Processual Civil' THEN 3
         WHEN 'Direito Penal' THEN 4 WHEN 'Direito Processual Penal' THEN 5 WHEN 'Direito Administrativo' THEN 6
         WHEN 'Direito Empresarial' THEN 7 WHEN 'Direito Tributário' THEN 8 ELSE 50 END
FROM itens i JOIN materias m ON m.id = i.materia_id
WHERE i.curso = 'Intensivo I' AND i.aula IS NOT NULL;

-- Quanto puxar da fila por dia: 1 em todo dia útil + 5 nas manhãs de terça e quinta.
INSERT OR IGNORE INTO preferencias (chave, valor) VALUES ('ciclo.cota', '{"1":1,"2":6,"3":1,"4":6,"5":1,"6":0,"0":0}');
