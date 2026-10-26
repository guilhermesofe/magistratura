-- Disciplinas da magistratura estadual (Res. CNJ 75/2009, com Direitos Humanos
-- pela Res. CNJ 496/2023) e uma fragrância por disciplina, escolhida pelo perfil
-- psicológico da matéria. Matérias próximas nunca dividem família olfativa.
INSERT OR IGNORE INTO materias (nome, gatilho_olfativo) VALUES
  ('Direito Processual Civil', 'Hortelã-pimenta (Peppermint)'),
  ('Direito do Consumidor', 'Gerânio (Geranium)'),
  ('Direito da Criança e do Adolescente', 'Bergamota (Bergamot)'),
  ('Direito Processual Penal', 'Eucalipto (Eucalyptus)'),
  ('Direito Eleitoral', 'Limão (Lemon)'),
  ('Direito Empresarial', 'Patchouli'),
  ('Direito Tributário', 'Hortelã-verde (Spearmint)'),
  ('Direito Ambiental', 'Melaleuca (Tea Tree)'),
  ('Direitos Humanos', 'Rosa (Rose)'),
  ('Formação Humanística', 'Sândalo (Sandalwood)');

-- Penal sai da hortelã-pimenta (que ficou com Processo Civil) para o cedro.
-- Só troca se o valor ainda for o definido na migração anterior.
UPDATE materias SET gatilho_olfativo = 'Cedro (Cedarwood)'
WHERE nome = 'Direito Penal' AND gatilho_olfativo = 'Hortelã-pimenta (Peppermint)';
