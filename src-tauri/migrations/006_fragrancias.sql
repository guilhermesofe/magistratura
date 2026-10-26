-- Fragrâncias do kit (óleos essenciais), uma família olfativa por matéria para
-- que os contextos não se confundam. Só substitui os valores iniciais de exemplo:
-- se a fragrância já foi alterada no app, ela é mantida.
UPDATE materias SET gatilho_olfativo = 'Alecrim (Rosemary)'
WHERE nome = 'Direito Administrativo' AND gatilho_olfativo = 'Bergamota';
UPDATE materias SET gatilho_olfativo = 'Olíbano (Frankincense)'
WHERE nome = 'Direito Constitucional' AND gatilho_olfativo = 'Alecrim & Hortelã';
UPDATE materias SET gatilho_olfativo = 'Laranja-doce (Sweet Orange)'
WHERE nome = 'Direito Civil' AND gatilho_olfativo = 'Sândalo & Cedro';
UPDATE materias SET gatilho_olfativo = 'Hortelã-pimenta (Peppermint)'
WHERE nome = 'Direito Penal' AND gatilho_olfativo = 'Vetiver';
