-- Direito Econômico (Fernando Oliveira Junior): aula 4.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 04 · Ordem econômica internacional: GATT e OMC, dumping e subsídios, defesa comercial, salvaguardas e Mercosul',
       'Direito Econômico', 4
FROM materias m WHERE m.nome = 'Direito Empresarial';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
