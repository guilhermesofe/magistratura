-- Aulas do G7 que faltavam no VerLex (levantamento de 02/12/2026). Trabalho e Processo do Trabalho ficam de fora (decisão do usuário).
-- Pessoa com Deficiência e Pessoa Idosa entram como cursos de Direitos Humanos (mesmo padrão de Criminologia em Penal).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, t.curso, t.aula
FROM (
            SELECT 'Direito Constitucional' AS materia, 'Intensivo II' AS curso, 12 AS aula, 'Aula 12 · Título a conferir com a apostila' AS titulo
  UNION ALL SELECT 'Direito Constitucional', 'Intensivo II', 13, 'Aula 13 · Título a conferir com a apostila'
  UNION ALL SELECT 'Direito Constitucional', 'Intensivo II', 14, 'Aula 14 · Título a conferir com a apostila'
  UNION ALL SELECT 'Direito Constitucional', 'Intensivo II', 15, 'Aula 15 · Título a conferir com a apostila'
  UNION ALL SELECT 'Direito Processual Civil', 'Intensivo II', 11, 'Aula 11 · Título a conferir com a apostila'
  UNION ALL SELECT 'Direito Ambiental', 'Disciplinas Complementares', 8, 'Aula 08 · Título a conferir com a apostila'
  UNION ALL SELECT 'Direito Eleitoral', 'Direito Eleitoral', 1, 'Aula 01 · Título a conferir com a apostila'
  UNION ALL SELECT 'Direito Eleitoral', 'Direito Eleitoral', 2, 'Aula 02 · Título a conferir com a apostila'
  UNION ALL SELECT 'Direitos Humanos', 'Pessoa com Deficiência', 1, 'Aula 01 · Direito da Pessoa com Deficiência'
  UNION ALL SELECT 'Direitos Humanos', 'Pessoa Idosa', 1, 'Aula 01 · Estatuto da Pessoa Idosa (em breve no G7)'
) t
JOIN materias m ON m.nome = t.materia
WHERE NOT EXISTS (SELECT 1 FROM itens i WHERE i.materia_id = m.id AND i.curso = t.curso AND i.aula = t.aula);

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now','localtime'), 'inedita' FROM itens i WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
