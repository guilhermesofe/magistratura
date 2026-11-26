-- Onde cada decisão aparece nas questões oficiais: citada pelo número, cobrada na alternativa correta
-- ou distorcida de propósito numa alternativa errada (a pegadinha)
CREATE TABLE juris_questoes (
  juris_id INTEGER NOT NULL REFERENCES juris(id) ON DELETE CASCADE,
  questao_chave TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('cita', 'mesmo_ponto', 'distorcida')),
  alternativa TEXT,
  PRIMARY KEY (juris_id, questao_chave)
);
