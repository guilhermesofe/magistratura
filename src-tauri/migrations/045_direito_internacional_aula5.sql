-- Direito Internacional Público (Paulo Portela): aula 5.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 05 · ONU, solução pacífica de controvérsias e CIJ, nacionalidade e direito migratório (deportação, expulsão e extradição)',
       'Disciplinas Complementares', 5
FROM materias m WHERE m.nome = 'Direito Internacional';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
