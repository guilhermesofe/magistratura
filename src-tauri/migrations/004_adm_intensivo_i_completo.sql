-- Direito Administrativo · Intensivo I (Barney Bichara): completa o curso (aulas 01 a 16).
-- As aulas 07 a 11 vieram na migração 003; aqui entram as demais e os títulos são refinados
-- pelo sumário das apostilas.
INSERT INTO itens (materia_id, fonte, titulo)
SELECT m.id, 'pdf', t.titulo
FROM materias m
JOIN (
  SELECT 1 AS ordem, 'Aula 01 · Introdução: conceito e constitucionalização do Direito Administrativo' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Interpretação, LINDB, fontes e sistemas administrativos'
  UNION ALL SELECT 3, 'Aula 03 · Regime jurídico administrativo e princípios'
  UNION ALL SELECT 4, 'Aula 04 · Regime jurídico administrativo: princípios em espécie e LINDB'
  UNION ALL SELECT 5, 'Aula 05 · Poderes da Administração: uso e abuso, poder disciplinar'
  UNION ALL SELECT 6, 'Aula 06 · Poder hierárquico e poder regulamentar'
  UNION ALL SELECT 12, 'Aula 12 · Atos administrativos: fatos e atos, conceito'
  UNION ALL SELECT 13, 'Aula 13 · Atos administrativos: perfeição, validade, eficácia, silêncio e atributos'
  UNION ALL SELECT 14, 'Aula 14 · Atos administrativos: elementos e requisitos'
  UNION ALL SELECT 15, 'Aula 15 · Atos administrativos: conversão, confirmação e extinção; responsabilidade civil do Estado'
  UNION ALL SELECT 16, 'Aula 16 · Responsabilidade civil do Estado: evolução, sujeitos (art. 37, § 6º) e hipóteses'
) t
WHERE m.nome = 'Direito Administrativo'
ORDER BY t.ordem;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);

UPDATE itens SET titulo = 'Aula 08 · Organização administrativa: administração direta e órgãos públicos'
WHERE titulo = 'Aula 08 · Administração direta e indireta: conceito e sentidos';
UPDATE itens SET titulo = 'Aula 10 · Organização administrativa: fundações, estatais, agências reguladoras e Banco Central'
WHERE titulo = 'Aula 10 · Organização administrativa: autarquias, fundações e empresas estatais';
