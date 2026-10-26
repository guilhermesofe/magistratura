-- Direito Internacional Privado (Diego Machado): aula 2.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 02 · LINDB e DIPri (estatuto pessoal, família, obrigações, pessoas jurídicas), cooperação internacional, carta rogatória e homologação de decisão estrangeira',
       'Direito Internacional Privado', 2
FROM materias m WHERE m.nome = 'Direito Internacional';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
