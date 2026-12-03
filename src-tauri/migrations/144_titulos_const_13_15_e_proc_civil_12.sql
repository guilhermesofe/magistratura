-- Títulos das aulas que chegaram com as apostilas de 03/12/2026 (G7, Intensivo II).
UPDATE itens SET titulo = 'Aula 13 · Medidas provisórias, leis delegadas, emendas constitucionais e Poder Executivo'
 WHERE curso = 'Intensivo II' AND aula = 13 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Constitucional');
UPDATE itens SET titulo = 'Aula 15 · Poder Judiciário (relevância no REsp, CNJ), Ministério Público e defesa do Estado e das instituições democráticas'
 WHERE curso = 'Intensivo II' AND aula = 15 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Constitucional');
UPDATE itens SET titulo = 'Aula 12 · Teoria geral dos recursos: desistência, renúncia, aquiescência, tempestividade e preparo'
 WHERE curso = 'Intensivo II' AND aula = 12 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Processual Civil');
