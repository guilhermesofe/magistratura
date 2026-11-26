-- O Doutor Guilherme não estuda Direito do Trabalho nem Processo do Trabalho:
-- saem as questões de CLT do TST; as de Direito do Trabalho constitucional (arts. 7º a 11 da CF, greve,
-- liberdade sindical, poder normativo, Tema 638/1046) ficam, agora como Direito Constitucional.
DELETE FROM questoes WHERE chave IN (
  'TST-Direito do Trabalho-1','TST-Direito do Trabalho-2','TST-Direito do Trabalho-3','TST-Direito do Trabalho-4',
  'TST-Direito do Trabalho-5','TST-Direito do Trabalho-6','TST-Direito do Trabalho-7','TST-Direito do Trabalho-8',
  'TST-Direito do Trabalho-9','TST-Direito do Trabalho-10','TST-Direito do Trabalho-11','TST-Direito do Trabalho-12',
  'TST-Direito do Trabalho-13','TST-Direito do Trabalho-14','TST-Direito do Trabalho-15','TST-Direito do Trabalho-16');
UPDATE questoes SET materia_id = (SELECT id FROM materias WHERE nome = 'Direito Constitucional')
WHERE chave IN ('TST-Direito do Trabalho-17','TST-Direito do Trabalho-18','TST-Direito do Trabalho-19','TST-Direito do Trabalho-20',
  'TST-Direito do Trabalho-21','TST-Direito do Trabalho-22','TST-Direito do Trabalho-23');
