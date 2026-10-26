-- Direito Internacional vira matéria própria. Fragrância: cipreste, de família
-- (conífera seca) que nenhuma outra matéria usa; associado a clareza e transição,
-- combina com uma disciplina de visão ampla e negociada.
INSERT OR IGNORE INTO materias (nome, gatilho_olfativo) VALUES ('Direito Internacional', 'Cipreste (Cypress)');

-- Disciplinas complementares · Direito Internacional Público (Paulo Portela): aula 1.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Introdução ao Direito Internacional Público: conceito e fontes',
       'Disciplinas Complementares', 1
FROM materias m WHERE m.nome = 'Direito Internacional';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
