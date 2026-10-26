-- Disciplinas complementares · Fazenda Pública em Juízo (João de Oliveira Rodrigues Filho): aula 1.
-- Fica em Processo Civil, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Conceito e prerrogativas da Fazenda Pública no CPC/15, tutelas provisórias e medidas executivas atípicas',
       'Fazenda Pública em Juízo', 1
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
