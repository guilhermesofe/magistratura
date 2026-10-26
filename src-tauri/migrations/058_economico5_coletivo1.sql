-- Direito Econômico (Fernando Oliveira Junior): aula 5.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 05 · Regulação e agências reguladoras (Lei 13.848/2019) e Sistema Financeiro Nacional: CMN, BACEN e CVM',
       'Direito Econômico', 5
FROM materias m WHERE m.nome = 'Direito Empresarial';

-- Disciplinas complementares · Direito Processual Coletivo (Edilson Vitorelli). Fica em Processo Civil, como curso próprio.
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', 'Aula 01 · Tutela coletiva: modelos, história, direitos difusos e coletivos, tutela inibitória e dano moral coletivo',
       'Processo Coletivo', 1
FROM materias m WHERE m.nome = 'Direito Processual Civil';

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
