-- Direito Penal · Intensivo II (Cleber Masson): aula 8. (O slide traz "Aula 23" na capa, mas o conteúdo é desta aula.)
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 08 · Homicídio qualificado (incs. IX e X, híbrido), causas de aumento, milícia e homicídio culposo',
       'Intensivo II', 8
FROM materias m WHERE m.nome = 'Direito Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
