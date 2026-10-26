-- Direito Civil · Intensivo I (Mônica Queiroz), aulas 01 a 20 (roteiros de aula).
INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Intensivo I', t.aula
FROM materias m
JOIN (
  SELECT 1 AS aula, 'Aula 01 · Pessoa natural: direito objetivo e subjetivo' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Capacidade, teoria das incapacidades e emancipação'
  UNION ALL SELECT 3, 'Aula 03 · Emancipação legal, estado civil, domicílio e direitos da personalidade'
  UNION ALL SELECT 4, 'Aula 04 · Direitos da personalidade: dano reflexo, integridade física e nome'
  UNION ALL SELECT 5, 'Aula 05 · Pessoa jurídica: associações, fundações e desconsideração'
  UNION ALL SELECT 6, 'Aula 06 · Bens, fatos jurídicos e planos do negócio jurídico'
  UNION ALL SELECT 7, 'Aula 07 · Negócio jurídico: elementos acidentais e interpretação'
  UNION ALL SELECT 8, 'Aula 08 · Negócio jurídico: vícios do consentimento (erro e dolo)'
  UNION ALL SELECT 9, 'Aula 09 · Fraude contra credores, fraude à execução, simulação e reserva mental'
  UNION ALL SELECT 10, 'Aula 10 · Prescrição e decadência'
  UNION ALL SELECT 11, 'Aula 11 · Prazos prescricionais e LINDB: eficácia das leis'
  UNION ALL SELECT 12, 'Aula 12 · LINDB: conflito de leis no espaço; teoria geral das obrigações'
  UNION ALL SELECT 13, 'Aula 13 · Obrigações de dar, fazer e não fazer; modalidades'
  UNION ALL SELECT 14, 'Aula 14 · Solidariedade passiva, remissão e impossibilidade da prestação'
  UNION ALL SELECT 15, 'Aula 15 · Teoria do pagamento e pagamento indireto (consignação a compensação)'
  UNION ALL SELECT 16, 'Aula 16 · Confusão e remissão; inadimplemento, mora e cláusula penal'
  UNION ALL SELECT 17, 'Aula 17 · Juros; atos unilaterais: promessa de recompensa e gestão de negócios'
  UNION ALL SELECT 18, 'Aula 18 · Pagamento indevido; teoria geral dos contratos e principiologia'
  UNION ALL SELECT 19, 'Aula 19 · Boa-fé objetiva, justiça contratual e classificação dos contratos'
  UNION ALL SELECT 20, 'Aula 20 · Formação dos contratos, contrato preliminar e efeitos perante terceiros'
) t
WHERE m.nome = 'Direito Civil'
ORDER BY t.aula;

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now', 'localtime'), 'inedita'
FROM itens i
WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
