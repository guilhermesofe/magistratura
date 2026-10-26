-- Disciplinas complementares · Direito Processual Penal Militar (Cícero Robson Coimbra Neves): aula 1.
-- Fica em Processo Penal, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Instituições militares, Justiças Militares, lei processual penal militar, polícia judiciária militar e IPM',
       'Processo Penal Militar', 1
FROM materias m WHERE m.nome = 'Direito Processual Penal';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
