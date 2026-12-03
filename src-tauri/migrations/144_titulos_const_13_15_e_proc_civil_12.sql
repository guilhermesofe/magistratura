-- Títulos das aulas que chegaram com as apostilas de 03/12/2026 (G7, Intensivo II).
UPDATE itens SET titulo = 'Aula 13 · Medidas provisórias, leis delegadas, emendas constitucionais e Poder Executivo'
 WHERE curso = 'Intensivo II' AND aula = 13 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Constitucional');
UPDATE itens SET titulo = 'Aula 15 · Poder Judiciário (relevância no REsp, CNJ), Ministério Público e defesa do Estado e das instituições democráticas'
 WHERE curso = 'Intensivo II' AND aula = 15 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Constitucional');
UPDATE itens SET titulo = 'Aula 12 · Teoria geral dos recursos: desistência, renúncia, aquiescência, tempestividade e preparo'
 WHERE curso = 'Intensivo II' AND aula = 12 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Processual Civil');
UPDATE itens SET titulo = 'Aula 12 · Processo legislativo: necessidade, legisprudência, espécies, fases e medidas provisórias'
 WHERE curso = 'Intensivo II' AND aula = 12 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Constitucional');
UPDATE itens SET titulo = 'Aula 14 · Poder Judiciário: estrutura, garantias e vedações, quinto constitucional, CNJ e STF'
 WHERE curso = 'Intensivo II' AND aula = 14 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Constitucional');
UPDATE itens SET titulo = 'Aula 01 · Conceito, fontes e princípios do Direito Eleitoral; Justiça Eleitoral'
 WHERE curso = 'Direito Eleitoral' AND aula = 1 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Eleitoral');
UPDATE itens SET titulo = 'Aula 02 · Órgãos da Justiça Eleitoral, Ministério Público Eleitoral e partidos políticos'
 WHERE curso = 'Direito Eleitoral' AND aula = 2 AND materia_id = (SELECT id FROM materias WHERE nome = 'Direito Eleitoral');
