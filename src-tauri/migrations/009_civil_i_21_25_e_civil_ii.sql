-- Direito Civil (Mônica Queiroz): Intensivo I, aulas 21 a 25; Intensivo II, aulas 01 a 05.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, t.curso, t.aula
FROM materias m
JOIN (
  SELECT 'Intensivo I' AS curso, 21 AS aula, 'Aula 21 · Vícios redibitórios, evicção e extinção dos contratos' AS titulo
  UNION ALL SELECT 'Intensivo I', 22, 'Aula 22 · Contratos em espécie: compra e venda'
  UNION ALL SELECT 'Intensivo I', 23, 'Aula 23 · Contratos em espécie: doação'
  UNION ALL SELECT 'Intensivo I', 24, 'Aula 24 · Prestação de serviços, empreitada e mútuo'
  UNION ALL SELECT 'Intensivo I', 25, 'Aula 25 · Mútuo, depósito, mandato, fiança e assunção de dívida'
  UNION ALL SELECT 'Intensivo II', 1, 'Aula 01 · Responsabilidade civil: espécies e responsabilidade subjetiva'
  UNION ALL SELECT 'Intensivo II', 2, 'Aula 02 · Responsabilidade subjetiva: dano moral e novos danos'
  UNION ALL SELECT 'Intensivo II', 3, 'Aula 03 · Responsabilidade objetiva, por fato de terceiro e de coisa; abuso de direito'
  UNION ALL SELECT 'Intensivo II', 4, 'Aula 04 · Direito das coisas: direitos reais e propriedade'
  UNION ALL SELECT 'Intensivo II', 5, 'Aula 05 · Usucapião'
) t
WHERE m.nome = 'Direito Civil'
ORDER BY t.curso, t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
