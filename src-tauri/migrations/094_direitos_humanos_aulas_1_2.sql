-- Direitos Humanos (Fabiano Melo): aulas 1 e 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Disciplinas Complementares', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Teoria geral dos direitos humanos: conceito, fundamento, características, dimensões e internacionalização' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Sistema global (ONU): Carta da ONU, Conselho de Direitos Humanos, Revisão Periódica Universal, Carta Internacional e Pactos'
) t
WHERE m.nome = 'Direitos Humanos'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
