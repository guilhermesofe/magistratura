-- Direito Processual Penal · Intensivo I (Renato Brasileiro), versão 2025, aulas 04 a 20.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 4 AS aula, 'Aula 04 · Juiz natural, publicidade, nemo tenetur; lei processual no tempo' AS titulo
  UNION ALL SELECT 5, 'Aula 05 · Investigação preliminar: inquérito policial'
  UNION ALL SELECT 6, 'Aula 06 · Inquérito policial: características e instauração'
  UNION ALL SELECT 7, 'Aula 07 · Arquivamento e trancamento do inquérito; investigação pelo MP e ANPP'
  UNION ALL SELECT 8, 'Aula 08 · Ação penal: conceito, condições e classificação'
  UNION ALL SELECT 9, 'Aula 09 · Ação penal: princípios, representação e requisição'
  UNION ALL SELECT 10, 'Aula 10 · Ação penal nos crimes contra a honra, violência doméstica e dignidade sexual'
  UNION ALL SELECT 11, 'Aula 11 · Competência criminal: juiz natural'
  UNION ALL SELECT 12, 'Aula 12 · Competência das justiças especializadas e da Justiça Federal'
  UNION ALL SELECT 13, 'Aula 13 · Competência estadual, por prerrogativa de função e territorial'
  UNION ALL SELECT 14, 'Aula 14 · Provas: provas ilícitas e ilegítimas'
  UNION ALL SELECT 15, 'Aula 15 · Provas: ônus da prova e sistemas de avaliação'
  UNION ALL SELECT 16, 'Aula 16 · Provas: cadeia de custódia'
  UNION ALL SELECT 17, 'Aula 17 · Provas: confissão, testemunhas, busca e apreensão, reconhecimento'
  UNION ALL SELECT 18, 'Aula 18 · Medidas cautelares pessoais: pressupostos e poder geral de cautela'
  UNION ALL SELECT 19, 'Aula 19 · Medidas cautelares pessoais: procedimento e legitimidade'
  UNION ALL SELECT 20, 'Aula 20 · Prisão em flagrante'
) t
WHERE m.nome = 'Direito Processual Penal'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
