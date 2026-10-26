-- Conteúdo programático do TJMG (Edital 1/2026, Anexo II), em blocos, e as aulas que cobrem cada um.
-- Base: planilha de cruzamento de editais enviada pelo usuário (levantamento de set/2026).
CREATE TABLE edital_blocos (id INTEGER PRIMARY KEY, edital TEXT NOT NULL, materia TEXT NOT NULL, bloco TEXT NOT NULL, observacao TEXT);
CREATE TABLE edital_bloco_itens (bloco_id INTEGER NOT NULL REFERENCES edital_blocos(id) ON DELETE CASCADE, item_id INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE, PRIMARY KEY (bloco_id, item_id));
INSERT INTO edital_blocos VALUES (1, 'TJMG', 'Direito Civil', 'LINDB e Parte Geral (princípios, direito subjetivo/potestativo)', 'Não identificado como tema principal de nenhuma aula; pode ter sido tratado brevemente no início do curso');
INSERT INTO edital_blocos VALUES (2, 'TJMG', 'Direito Civil', 'Pessoas naturais e jurídicas', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 2, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 5;
INSERT INTO edital_blocos VALUES (3, 'TJMG', 'Direito Civil', 'Dos bens', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 3, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 5 AND 6;
INSERT INTO edital_blocos VALUES (4, 'TJMG', 'Direito Civil', 'Fatos e negócios jurídicos (defeitos, invalidade)', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 4, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 6 AND 9;
INSERT INTO edital_blocos VALUES (5, 'TJMG', 'Direito Civil', 'Prescrição e decadência', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 5, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 10 AND 11;
INSERT INTO edital_blocos VALUES (6, 'TJMG', 'Direito Civil', 'Obrigações', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 6, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 12 AND 18;
INSERT INTO edital_blocos VALUES (7, 'TJMG', 'Direito Civil', 'Contratos em geral (formação, princípios)', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 7, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 19 AND 20;
INSERT INTO edital_blocos VALUES (8, 'TJMG', 'Direito Civil', 'Contratos em espécie', 'Vistos: vícios redibitórios, contratos em espécie (compra e venda etc.), prestação de serviço, mútuo. Comodato, fiança, seguro, transporte, corretagem e outros ainda não confirmados');
INSERT OR IGNORE INTO edital_bloco_itens SELECT 8, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 21 AND 25;
INSERT INTO edital_blocos VALUES (9, 'TJMG', 'Direito Civil', 'Responsabilidade civil', 'Tema grande do edital; não aparece até a aula 25 (aulas 26–27 sem tema confirmado)');
INSERT INTO edital_blocos VALUES (10, 'TJMG', 'Direito Civil', 'Posse e propriedade (direitos reais)', NULL);
INSERT INTO edital_blocos VALUES (11, 'TJMG', 'Direito Civil', 'Direitos reais de garantia (penhor, hipoteca, anticrese)', NULL);
INSERT INTO edital_blocos VALUES (12, 'TJMG', 'Direito Civil', 'Direito de família', NULL);
INSERT INTO edital_blocos VALUES (13, 'TJMG', 'Direito Civil', 'Direito das sucessões', NULL);
INSERT INTO edital_blocos VALUES (14, 'TJMG', 'Direito Civil', 'Registros públicos e leis extravagantes (locação, LGPD, Estatuto do Idoso etc.)', NULL);
INSERT INTO edital_blocos VALUES (15, 'TJMG', 'Direito Processual Civil', 'Princípios, jurisdição e competência', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 15, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 4;
INSERT INTO edital_blocos VALUES (16, 'TJMG', 'Direito Processual Civil', 'Sujeitos do processo, litisconsórcio e intervenção de terceiros', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 16, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 6 AND 9;
INSERT INTO edital_blocos VALUES (17, 'TJMG', 'Direito Processual Civil', 'Atos processuais e tutela provisória', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 17, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 10 AND 11;
INSERT INTO edital_blocos VALUES (18, 'TJMG', 'Direito Processual Civil', 'Petição inicial e procedimento comum', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 18, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 12 AND 13;
INSERT INTO edital_blocos VALUES (19, 'TJMG', 'Direito Processual Civil', 'Provas', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 19, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 14 AND 15;
INSERT INTO edital_blocos VALUES (20, 'TJMG', 'Direito Processual Civil', 'Sentença e coisa julgada', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 20, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 16 AND 17;
INSERT INTO edital_blocos VALUES (21, 'TJMG', 'Direito Processual Civil', 'Cumprimento de sentença', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 21, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Civil' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 18 AND 18;
INSERT INTO edital_blocos VALUES (22, 'TJMG', 'Direito Processual Civil', 'Procedimentos especiais e jurisdição voluntária', 'Prováveis próximos temas, seguindo a ordem do curso — mas sem confirmação (aulas fora da pasta local)');
INSERT INTO edital_blocos VALUES (23, 'TJMG', 'Direito Processual Civil', 'Processo coletivo', 'Reservado como complementar à parte (7 aulas), ainda não iniciado');
INSERT INTO edital_blocos VALUES (24, 'TJMG', 'Direito Processual Civil', 'Execução', 'Tema grande; provavelmente numa das aulas finais ainda não confirmadas');
INSERT INTO edital_blocos VALUES (25, 'TJMG', 'Direito Processual Civil', 'Recursos', 'Idem');
INSERT INTO edital_blocos VALUES (26, 'TJMG', 'Direito Penal', 'Introdução, escolas penais e lei penal no tempo/espaço', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 26, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 6;
INSERT INTO edital_blocos VALUES (27, 'TJMG', 'Direito Penal', 'Teoria do crime (tipicidade, dolo, iter criminis, concurso de pessoas, ilicitude)', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 27, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 7 AND 18;
INSERT INTO edital_blocos VALUES (28, 'TJMG', 'Direito Penal', 'Teoria das penas, concurso de crimes, extinção da punibilidade', 'Prescrição e extinção da punibilidade vistas; dosimetria, penas em espécie e concurso de crimes ainda não confirmados');
INSERT OR IGNORE INTO edital_bloco_itens SELECT 28, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 19 AND 23;
INSERT INTO edital_blocos VALUES (29, 'TJMG', 'Direito Penal', 'Crimes em espécie (Parte Especial do Código Penal)', 'Maior bloco do edital em questões objetivas; o curso ainda não chegou lá');
INSERT INTO edital_blocos VALUES (30, 'TJMG', 'Direito Penal', 'Legislação penal especial (drogas, Maria da Penha, abuso de autoridade, ECA etc.)', NULL);
INSERT INTO edital_blocos VALUES (31, 'TJMG', 'Direito Processual Penal', 'Juiz das garantias e noções introdutórias', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 31, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 4;
INSERT INTO edital_blocos VALUES (32, 'TJMG', 'Direito Processual Penal', 'Investigação preliminar / inquérito policial', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 32, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 5 AND 7;
INSERT INTO edital_blocos VALUES (33, 'TJMG', 'Direito Processual Penal', 'Ação penal e competência criminal', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 33, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 8 AND 13;
INSERT INTO edital_blocos VALUES (34, 'TJMG', 'Direito Processual Penal', 'Provas e cadeia de custódia', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 34, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 14 AND 17;
INSERT INTO edital_blocos VALUES (35, 'TJMG', 'Direito Processual Penal', 'Medidas cautelares pessoais e prisões', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 35, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 18 AND 19;
INSERT INTO edital_blocos VALUES (36, 'TJMG', 'Direito Processual Penal', 'Atos jurisdicionais, sentença e coisa julgada', NULL);
INSERT INTO edital_blocos VALUES (37, 'TJMG', 'Direito Processual Penal', 'Recursos e ações autônomas (habeas corpus, revisão criminal)', NULL);
INSERT INTO edital_blocos VALUES (38, 'TJMG', 'Direito Processual Penal', 'Procedimentos em espécie (Júri, sumário etc.)', NULL);
INSERT INTO edital_blocos VALUES (39, 'TJMG', 'Direito Processual Penal', 'Legislação processual especial (Lei Maria da Penha, Juizados, drogas etc.)', NULL);
INSERT INTO edital_blocos VALUES (40, 'TJMG', 'Direito Constitucional', 'Constitucionalismo e teoria da Constituição', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 40, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Constitucional' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 1;
INSERT INTO edital_blocos VALUES (41, 'TJMG', 'Direito Constitucional', 'Poder constituinte e hermenêutica constitucional', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 41, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Constitucional' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 2 AND 6;
INSERT INTO edital_blocos VALUES (42, 'TJMG', 'Direito Constitucional', 'Controle de constitucionalidade', 'Bem aprofundado — praticamente todo o bloco do edital');
INSERT OR IGNORE INTO edital_bloco_itens SELECT 42, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Constitucional' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 7 AND 13;
INSERT INTO edital_blocos VALUES (43, 'TJMG', 'Direito Constitucional', 'Direitos e garantias fundamentais', 'Aula 14 é a introdução da teoria dos direitos fundamentais');
INSERT OR IGNORE INTO edital_bloco_itens SELECT 43, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Constitucional' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 14 AND 14;
INSERT INTO edital_blocos VALUES (44, 'TJMG', 'Direito Constitucional', 'Organização do Estado e dos Poderes (Executivo, Legislativo, Judiciário)', NULL);
INSERT INTO edital_blocos VALUES (45, 'TJMG', 'Direito Constitucional', 'Defesa do Estado e das instituições democráticas', NULL);
INSERT INTO edital_blocos VALUES (46, 'TJMG', 'Direito Constitucional', 'Tributação, orçamento e ordem econômica', NULL);
INSERT INTO edital_blocos VALUES (47, 'TJMG', 'Direito Constitucional', 'Ordem social (seguridade, família, meio ambiente etc.)', NULL);
INSERT INTO edital_blocos VALUES (48, 'TJMG', 'Direito Administrativo', 'Administração Pública e organização administrativa', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 48, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Administrativo' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 4;
INSERT OR IGNORE INTO edital_bloco_itens SELECT 48, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Administrativo' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 8 AND 11;
INSERT INTO edital_blocos VALUES (49, 'TJMG', 'Direito Administrativo', 'Poderes da Administração (hierárquico, disciplinar, de polícia)', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 49, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Administrativo' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 5 AND 7;
INSERT INTO edital_blocos VALUES (50, 'TJMG', 'Direito Administrativo', 'Atos administrativos', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 50, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Administrativo' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 12 AND 13;
INSERT INTO edital_blocos VALUES (51, 'TJMG', 'Direito Administrativo', 'Improbidade administrativa', 'Estudada à parte, fora do Intensivo I');
INSERT OR IGNORE INTO edital_bloco_itens SELECT 51, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Administrativo' AND i.curso = 'Defesa do Patrimônio Público' AND i.aula BETWEEN 1 AND 7;
INSERT INTO edital_blocos VALUES (52, 'TJMG', 'Direito Administrativo', 'Controle da Administração Pública', NULL);
INSERT INTO edital_blocos VALUES (53, 'TJMG', 'Direito Administrativo', 'Contratos administrativos e licitação', NULL);
INSERT INTO edital_blocos VALUES (54, 'TJMG', 'Direito Administrativo', 'Agentes públicos e regime de servidores', NULL);
INSERT INTO edital_blocos VALUES (55, 'TJMG', 'Direito Administrativo', 'Bens públicos', NULL);
INSERT INTO edital_blocos VALUES (56, 'TJMG', 'Direito Administrativo', 'Concessão e permissão de serviços públicos', NULL);
INSERT INTO edital_blocos VALUES (57, 'TJMG', 'Direito Administrativo', 'Desapropriação e intervenção na propriedade', NULL);
INSERT INTO edital_blocos VALUES (58, 'TJMG', 'Direito Administrativo', 'Responsabilidade civil do Estado', NULL);
INSERT INTO edital_blocos VALUES (59, 'TJMG', 'Direito Administrativo', 'Fazenda Pública (prerrogativas, Lei de Responsabilidade Fiscal)', NULL);
INSERT INTO edital_blocos VALUES (60, 'TJMG', 'Direito Empresarial', 'Introdução ao direito empresarial e empresário', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 60, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Empresarial' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 2;
INSERT INTO edital_blocos VALUES (61, 'TJMG', 'Direito Empresarial', 'Estabelecimento comercial e propriedade industrial', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 61, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Empresarial' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 3 AND 6;
INSERT INTO edital_blocos VALUES (62, 'TJMG', 'Direito Empresarial', 'Títulos de crédito', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 62, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Empresarial' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 7 AND 8;
INSERT INTO edital_blocos VALUES (63, 'TJMG', 'Direito Empresarial', 'Sociedades empresárias', 'Tema grande e muito cobrado; ainda não apareceu como tema principal');
INSERT INTO edital_blocos VALUES (64, 'TJMG', 'Direito Empresarial', 'Concorrência empresarial', NULL);
INSERT INTO edital_blocos VALUES (65, 'TJMG', 'Direito Empresarial', 'Contratos mercantis (distribuição, agência, franquia etc.)', NULL);
INSERT INTO edital_blocos VALUES (66, 'TJMG', 'Direito Empresarial', 'Atividade e contratos bancários', NULL);
INSERT INTO edital_blocos VALUES (67, 'TJMG', 'Direito Empresarial', 'Recuperação judicial, extrajudicial e falência', 'Tema grande e muito cobrado');
INSERT INTO edital_blocos VALUES (68, 'TJMG', 'Direito Empresarial', 'Leis especiais (SAF, Marco Legal das Startups)', NULL);
INSERT INTO edital_blocos VALUES (69, 'TJMG', 'Direito Tributário', 'Sistema Tributário Nacional, competência e espécies tributárias', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 69, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Tributário' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 1 AND 2;
INSERT INTO edital_blocos VALUES (70, 'TJMG', 'Direito Tributário', 'Princípios constitucionais tributários e limitações ao poder de tributar', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 70, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Tributário' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 3 AND 6;
INSERT INTO edital_blocos VALUES (71, 'TJMG', 'Direito Tributário', 'Imunidades tributárias', NULL);
INSERT OR IGNORE INTO edital_bloco_itens SELECT 71, i.id FROM itens i JOIN materias mt ON mt.id = i.materia_id WHERE mt.nome = 'Direito Tributário' AND i.curso = 'Intensivo I' AND i.aula BETWEEN 7 AND 8;
INSERT INTO edital_blocos VALUES (72, 'TJMG', 'Direito Tributário', 'Obrigação tributária e fato gerador', NULL);
INSERT INTO edital_blocos VALUES (73, 'TJMG', 'Direito Tributário', 'Responsabilidade tributária', NULL);
INSERT INTO edital_blocos VALUES (74, 'TJMG', 'Direito Tributário', 'Crédito tributário (lançamento, suspensão, extinção, garantias)', 'Tema grande e muito cobrado');
INSERT INTO edital_blocos VALUES (75, 'TJMG', 'Direito Tributário', 'Administração tributária e processo fiscal', NULL);
-- Aulas do Intensivo II (cadastradas depois do levantamento) nos blocos que elas cobrem.
WITH extra(materia, bloco, curso, de, ate) AS (VALUES
  ('Direito Civil', 'Responsabilidade civil', 'Intensivo II', 1, 3),
  ('Direito Civil', 'Posse e propriedade (direitos reais)', 'Intensivo II', 4, 6),
  ('Direito Constitucional', 'Direitos e garantias fundamentais', 'Intensivo II', 1, 6),
  ('Direito Tributário', 'Obrigação tributária e fato gerador', 'Intensivo II', 1, 2),
  ('Direito Tributário', 'Responsabilidade tributária', 'Intensivo II', 2, 4),
  ('Direito Processual Civil', 'Procedimentos especiais e jurisdição voluntária', 'Intensivo II', 1, 4),
  ('Direito Processual Penal', 'Procedimentos em espécie (Júri, sumário etc.)', 'Intensivo II', 6, 9),
  ('Direito Processual Penal', 'Atos jurisdicionais, sentença e coisa julgada', 'Intensivo II', 1, 3),
  ('Direito Administrativo', 'Desapropriação e intervenção na propriedade', 'Intensivo II', 1, 2),
  ('Direito Penal', 'Teoria das penas, concurso de crimes, extinção da punibilidade', 'Intensivo II', 1, 4)
)
INSERT OR IGNORE INTO edital_bloco_itens
SELECT b.id, i.id FROM extra e
JOIN edital_blocos b ON b.materia = e.materia AND b.bloco = e.bloco
JOIN materias m ON m.nome = e.materia
JOIN itens i ON i.materia_id = m.id AND i.curso = e.curso AND i.aula BETWEEN e.de AND e.ate;
