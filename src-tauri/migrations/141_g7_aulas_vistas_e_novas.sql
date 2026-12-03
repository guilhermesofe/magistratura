-- Levantamento do portal do G7 em 02/12/2026.
-- 1) Aulas já assistidas inteiras no G7: saem de "inéditas" e entram em revisão (1ª revisão amanhã).
--    Improbidade I a III do G7 = aulas 1 a 3 de Defesa do Patrimônio Público no VerLex (mesmo conteúdo).
UPDATE itens SET data_zero = date('now','localtime')
 WHERE data_zero IS NULL AND id IN (
   SELECT i.id FROM itens i JOIN materias m ON m.id = i.materia_id
    WHERE (m.nome = 'Direito Penal' AND i.curso = 'Intensivo II' AND i.aula IN (1, 2))
       OR (m.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo II' AND i.aula = 1)
       OR (m.nome = 'Direito Constitucional' AND i.curso = 'Intensivo II' AND i.aula = 4)
       OR (i.curso = 'Defesa do Patrimônio Público' AND i.aula IN (1, 2, 3)));
UPDATE sm2_estado SET status = 'revisao', intervalo = 1, proxima_revisao = date('now','localtime','+1 day')
 WHERE status = 'inedita' AND item_id IN (SELECT id FROM itens WHERE data_zero = date('now','localtime'));

-- 2) Aulas novas que apareceram no G7 (títulos a conferir quando chegarem as apostilas).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, t.curso, t.aula
FROM (
            SELECT 'Direito Processual Civil' AS materia, 'Intensivo II' AS curso, 12 AS aula, 'Aula 12 · Aula nova no G7 (11 blocos)' AS titulo
  UNION ALL SELECT 'Direito Processual Penal', 'Intensivo II', 13, 'Aula 13 · Aula nova no G7'
  UNION ALL SELECT 'Direito Processual Penal', 'Intensivo II', 14, 'Aula 14 · Aula nova no G7'
  UNION ALL SELECT 'Direito Eleitoral', 'Direito Eleitoral', 3, 'Aula 03 · Aula nova no G7'
  UNION ALL SELECT 'Direito Eleitoral', 'Direito Eleitoral', 4, 'Aula 04 · Aula nova no G7'
) t
JOIN materias m ON m.nome = t.materia
WHERE NOT EXISTS (SELECT 1 FROM itens i WHERE i.materia_id = m.id AND i.curso = t.curso AND i.aula = t.aula);

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now','localtime'), 'inedita' FROM itens i WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);

-- 3) Ritmo até o fim do acesso ao G7 (25/05/2027): horas de vídeo que faltavam no levantamento.
--    Intensivo II ~193 h (portal) + Complementares ~150 h (só as que mostram duração).
INSERT OR IGNORE INTO preferencias (chave, valor) VALUES
  ('g7.ritmo', '{"fim":"2027-05-25","base":"2026-12-02","horasBase":343,"horasRestantes":343,"velocidade":1.5}');
