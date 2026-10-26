-- Disciplinas complementares · Direito Urbanístico (Thiago Marrara): aula 1. Fica em Direito Ambiental, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Município e cidade, competências urbanísticas, Estatuto da Cidade, plano diretor e gestão democrática',
       'Direito Urbanístico', 1
FROM materias m WHERE m.nome = 'Direito Ambiental';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
