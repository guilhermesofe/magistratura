-- Direito Econômico (Fernando Oliveira Junior): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · Pensamento econômico, análise econômica do Direito, micro e macroeconomia, e Direito da Concorrência (SBDC)',
       'Direito Econômico', 2
FROM materias m WHERE m.nome = 'Direito Empresarial';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
