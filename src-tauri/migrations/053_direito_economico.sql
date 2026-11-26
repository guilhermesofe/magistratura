-- Disciplinas complementares · Direito Econômico (Fernando Oliveira Junior). Fica em Direito Empresarial, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Noções de Direito Econômico, ordem econômica constitucional, intervenção do Estado, estatais e concessões',
       'Direito Econômico', 1
FROM materias m WHERE m.nome = 'Direito Empresarial';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
