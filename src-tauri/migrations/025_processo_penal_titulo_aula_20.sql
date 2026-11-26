-- A aula 20 de Processo Penal também cobre prisão temporária e preventiva.
UPDATE itens SET titulo = 'Aula 20 · Prisão em flagrante, temporária e preventiva'
WHERE titulo = 'Aula 20 · Prisão em flagrante'
  AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Processual Penal');
