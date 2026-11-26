-- Direito Empresarial · Intensivo I (Alexandre Gialluca), aulas 01 a 05.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Noções introdutórias: teoria dos atos de comércio e empresário' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · EIRELI, obrigações empresariais e nome empresarial'
  UNION ALL SELECT 3, 'Aula 03 · Nome empresarial, marca e estabelecimento empresarial'
  UNION ALL SELECT 4, 'Aula 04 · Locação comercial e direito ao ponto; propriedade industrial'
  UNION ALL SELECT 5, 'Aula 05 · Propriedade industrial: patentes, licenças e marcas'
) t
WHERE m.nome = 'Direito Empresarial'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
