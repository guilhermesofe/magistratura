-- Direito Penal · Intensivo I, versão 2025 (Cleber Masson; aulas 21 a 23 com Márcio Friggi).
-- Só a apostila nova: a numeração e os temas seguem a versão 2025.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Introdução ao Direito Penal' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Princípios: reserva legal e medidas provisórias'
  UNION ALL SELECT 3, 'Aula 03 · Princípios: insignificância e vedação ao bis in idem'
  UNION ALL SELECT 4, 'Aula 04 · Direito penal do inimigo e velocidades do Direito Penal'
  UNION ALL SELECT 5, 'Aula 05 · Lei penal no espaço: extraterritorialidade e sentença estrangeira'
  UNION ALL SELECT 6, 'Aula 06 · Lei penal no tempo: novatio in mellius, lei intermediária, temporária e excepcional'
  UNION ALL SELECT 7, 'Aula 07 · Conflito aparente de normas; teoria do crime: conceito de crime'
  UNION ALL SELECT 8, 'Aula 08 · Sistemas penais; fato típico, omissão e exclusão da conduta'
  UNION ALL SELECT 9, 'Aula 09 · Relação de causalidade'
  UNION ALL SELECT 10, 'Aula 10 · Tipicidade: elementos negativos do tipo e tipicidade conglobante'
  UNION ALL SELECT 11, 'Aula 11 · Dolo e culpa'
  UNION ALL SELECT 12, 'Aula 12 · Iter criminis, consumação e tentativa'
  UNION ALL SELECT 13, 'Aula 13 · Desistência voluntária, arrependimento eficaz e crime impossível'
  UNION ALL SELECT 14, 'Aula 14 · Culpabilidade: teorias, coculpabilidade e dirimentes'
  UNION ALL SELECT 15, 'Aula 15 · Emoção, paixão, embriaguez, consciência da ilicitude e inexigibilidade'
  UNION ALL SELECT 16, 'Aula 16 · Erro de tipo'
  UNION ALL SELECT 17, 'Aula 17 · Concurso de pessoas'
  UNION ALL SELECT 18, 'Aula 18 · Concurso de pessoas: acessoriedade, cooperação dolosamente distinta'
  UNION ALL SELECT 19, 'Aula 19 · Prescrição: conceito e natureza'
  UNION ALL SELECT 20, 'Aula 20 · Prescrição: causas interruptivas, impeditivas e suspensivas'
  UNION ALL SELECT 21, 'Aula 21 · Ilicitude e excludentes (Márcio Friggi)'
  UNION ALL SELECT 22, 'Aula 22 · Ilicitude: dever legal, exercício de direito e supralegais (Márcio Friggi)'
  UNION ALL SELECT 23, 'Aula 23 · Extinção da punibilidade (Márcio Friggi)'
) t
WHERE m.nome = 'Direito Penal'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
