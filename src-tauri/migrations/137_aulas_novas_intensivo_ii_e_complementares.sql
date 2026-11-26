-- Aulas que chegaram com as apostilas e slides de 19/11/2026 (Intensivo II e disciplinas complementares).
-- Entram como aulas novas; a ordem do dia segue a importância e o edital (TJMG + TJBA).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, t.curso, t.aula
FROM (
            SELECT 'Direito Administrativo' AS materia, 'Intensivo II' AS curso, 4 AS aula, 'Aula 04 · Desapropriação: competência legislativa e declaratória' AS titulo
  UNION ALL SELECT 'Direito Administrativo', 'Intensivo II', 5, 'Aula 05 · Desapropriação: fases do procedimento e desistência'
  UNION ALL SELECT 'Direito Administrativo', 'Intensivo II', 6, 'Aula 06 · Desapropriação indireta, indenização e juros'
  UNION ALL SELECT 'Direito Administrativo', 'Intensivo II', 7, 'Aula 07 · Licitação (Lei 14.133/2021): abrangência, aplicação e princípios'
  UNION ALL SELECT 'Direito Civil', 'Intensivo II', 9, 'Aula 09 · Direitos reais de garantia: penhor, hipoteca, anticrese, propriedade fiduciária e laje'
  UNION ALL SELECT 'Direito Civil', 'Intensivo II', 10, 'Aula 10 · Direito de família: casamento, união estável, alimentos e regime de bens'
  UNION ALL SELECT 'Direito Civil', 'Intensivo II', 11, 'Aula 11 · Direito de família II: separação obrigatória e convencional, participação final nos aquestos'
  UNION ALL SELECT 'Direito Constitucional', 'Intensivo II', 9, 'Aula 09 · Inelegibilidades, perda e suspensão de direitos políticos, partidos políticos'
  UNION ALL SELECT 'Direito Constitucional', 'Intensivo II', 10, 'Aula 10 · Repartição de competências e organização político-administrativa'
  UNION ALL SELECT 'Direito Constitucional', 'Intensivo II', 11, 'Aula 11 · Poder Legislativo: garantias, Senado e Câmara'
  UNION ALL SELECT 'Direito Empresarial', 'Intensivo II', 1, 'Aula 01 · Sociedades: conceito e classificação'
  UNION ALL SELECT 'Direito Processual Civil', 'Intensivo II', 9, 'Aula 09 · IRDR (continuação), incidente de assunção de competência'
  UNION ALL SELECT 'Direito Processual Civil', 'Intensivo II', 10, 'Aula 10 · Ação rescisória, querela nullitatis e teoria geral dos recursos'
  UNION ALL SELECT 'Direito Tributário', 'Intensivo II', 7, 'Aula 07 · Prescrição e demais causas de extinção; exclusão do crédito tributário'
  UNION ALL SELECT 'Direito Tributário', 'Intensivo II', 8, 'Aula 08 · Exclusão do crédito (anistia), garantias e privilégios do crédito tributário'
  UNION ALL SELECT 'Direito Tributário', 'Direito Financeiro', 7, 'Aula 07 · Emendas parlamentares, orçamento impositivo, emendas Pix e operações de crédito'
  UNION ALL SELECT 'Direito Processual Civil', 'Fazenda Pública em Juízo', 2, 'Aula 02 · Tutela provisória, precatórios, medidas executivas e mandado de segurança contra a Fazenda'
  UNION ALL SELECT 'Direito Ambiental', 'Disciplinas Complementares', 4, 'Aula 04 · Espaços territoriais especialmente protegidos (SNUC)'
  UNION ALL SELECT 'Direito Ambiental', 'Disciplinas Complementares', 5, 'Aula 05 · Código Florestal, Lei da Mata Atlântica e gestão de florestas'
  UNION ALL SELECT 'Direito Ambiental', 'Disciplinas Complementares', 6, 'Aula 06 · Estudo prévio de impacto ambiental e licenciamento'
  UNION ALL SELECT 'Direito Ambiental', 'Disciplinas Complementares', 7, 'Aula 07 · Política Nacional do Meio Ambiente e responsabilidade civil ambiental'
  UNION ALL SELECT 'Direito da Criança e do Adolescente', 'Disciplinas Complementares', 4, 'Aula 04 · Colocação em família substituta: excepcionalidade e procedimento'
  UNION ALL SELECT 'Direito da Criança e do Adolescente', 'Disciplinas Complementares', 5, 'Aula 05 · Garantias processuais do adolescente, internação provisória e medidas em espécie'
  UNION ALL SELECT 'Direito da Criança e do Adolescente', 'Disciplinas Complementares', 6, 'Aula 06 · Extinção das medidas socioeducativas, Conselho Tutelar e Justiça da Infância'
  UNION ALL SELECT 'Direito do Consumidor', 'Disciplinas Complementares', 4, 'Aula 04 · Decadência e prescrição no CDC'
  UNION ALL SELECT 'Direito do Consumidor', 'Disciplinas Complementares', 5, 'Aula 05 · Oferta, publicidade e práticas abusivas'
  UNION ALL SELECT 'Direito do Consumidor', 'Disciplinas Complementares', 6, 'Aula 06 · Arquivos de consumo e bancos de dados de proteção ao crédito'
  UNION ALL SELECT 'Direito do Consumidor', 'Disciplinas Complementares', 7, 'Aula 07 · Compra e venda a prestação, distrato, contratos de adesão e superendividamento'
  UNION ALL SELECT 'Direito Previdenciário', 'Disciplinas Complementares', 4, 'Aula 04 · Salário de contribuição, salário de benefício e cálculo dos benefícios'
  UNION ALL SELECT 'Direito Previdenciário', 'Disciplinas Complementares', 5, 'Aula 05 · Aposentadorias após a EC 103/2019 e regras de transição'
) t
JOIN materias m ON m.nome = t.materia
WHERE NOT EXISTS (SELECT 1 FROM itens i WHERE i.materia_id = m.id AND i.curso = t.curso AND i.aula = t.aula);

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
