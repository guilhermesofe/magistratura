-- Direito Penal · Intensivo II (Cleber Masson): aula 7.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 07 · Homicídio qualificado (art. 121, § 2º): hediondez e qualificadoras em espécie',
       'Intensivo II', 7
FROM materias m WHERE m.nome = 'Direito Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
