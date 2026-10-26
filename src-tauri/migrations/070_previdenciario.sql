-- Direito Previdenciário vira matéria própria (cai no TJPR e no TRF). Fragrância: copaíba,
-- resina de família que nenhuma outra matéria usa, associada a proteção e amparo, como a seguridade.
INSERT OR IGNORE INTO materias (nome, gatilho_olfativo) VALUES ('Direito Previdenciário', 'Copaíba (Copaiba)');

-- Disciplinas complementares · Direito Previdenciário (Ana Júlia Kachan): aula 1.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Seguridade social: conceito, evolução, fontes, organização, direito adquirido e princípios constitucionais',
       'Disciplinas Complementares', 1
FROM materias m WHERE m.nome = 'Direito Previdenciário';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
