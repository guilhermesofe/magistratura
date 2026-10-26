-- Disciplinas complementares · Direito Internacional Privado (Diego Machado): aula 1.
-- Fica em Direito Internacional, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · DIPri: qualificação, elementos de conexão, lei aplicável, prova do direito estrangeiro, reenvio, ordem pública e fraude à lei',
       'Direito Internacional Privado', 1
FROM materias m WHERE m.nome = 'Direito Internacional';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
