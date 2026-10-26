-- Direito Administrativo · Intensivo I (Barney Bichara), aulas 07 a 11.
-- Entram como inéditas; o caminho do PDF é vinculado na própria sessão de estudo.
INSERT INTO itens (materia_id, fonte, titulo)
SELECT m.id, 'pdf', t.titulo
FROM materias m
JOIN (
  SELECT 1 AS ordem, 'Aula 07 · Poder de polícia; desconcentração e descentralização' AS titulo
  UNION ALL SELECT 2, 'Aula 08 · Administração direta e indireta: conceito e sentidos'
  UNION ALL SELECT 3, 'Aula 09 · Autarquias: princípios e controle'
  UNION ALL SELECT 4, 'Aula 10 · Organização administrativa: autarquias, fundações e empresas estatais'
  UNION ALL SELECT 5, 'Aula 11 · Paraestatais e terceiro setor'
) t
WHERE m.nome = 'Direito Administrativo'
ORDER BY t.ordem;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
