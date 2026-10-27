-- FSRS: estabilidade (dias) e dificuldade (1 a 10) de cada aula, e a data da última revisão.
-- Os campos do SM-2 continuam (o fator de facilidade ainda serve para priorizar as mais erradas).
ALTER TABLE sm2_estado ADD COLUMN fsrs_s REAL;
ALTER TABLE sm2_estado ADD COLUMN fsrs_d REAL;
ALTER TABLE sm2_estado ADD COLUMN ultima_revisao TEXT;
