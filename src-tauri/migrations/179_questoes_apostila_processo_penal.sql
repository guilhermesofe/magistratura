-- Questões sobre a apostila (Direito Processual Penal · Intensivo II), escritas pelo Claude a partir do texto da apostila.
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a citação no processo penal, assinale a correta:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Falta de citação é nulidade absoluta (art. 564, III, e), sanável pelo comparecimento. Hoje cita-se para a resposta à acusação. A prescrição se interrompe com o recebimento da denúncia.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O efeito da citação válida no processo penal é:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'No processo penal, a litispendência decorre do recebimento de nova denúncia; a prevenção, da prática de ato decisório; a interrupção da prescrição, do recebimento da denúncia.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre citação eletrônica e por WhatsApp no processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'HC 641.877: número, confirmação escrita e foto individual permitem presumir validade, ressalvada prova em contrário.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quanto às restrições à citação, é correto afirmar:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'O CPP não reproduz as restrições do CPC.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a citação do réu preso:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ, HC 162.339: a Súmula 351 só incide se o réu estiver preso no mesmo Estado.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Acusado em lugar sabido no estrangeiro:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'O art. 222-A trata da oitiva de testemunhas, não da citação. Nos Juizados, os autos vão à justiça comum.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a citação do militar e do funcionário público:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 358 e 359 do CPP.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a citação por edital:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Ocultação gera citação por hora certa. Nos Juizados, os autos vão ao juízo comum (art. 66, Lei 9.099).', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Acusado citado por edital não comparece nem constitui advogado. Nos termos do art. 366 do CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Suspensão e retomada exigem decisão judicial (STJ, AgRg no HC 957.112, 2025). Preventiva não é automática.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o prazo de suspensão da prescrição no art. 366 do CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'RE 600.851: após o prazo, a prescrição volta a correr, embora o processo siga suspenso.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a produção antecipada de provas no art. 366 do CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'RHC 51.232: oitiva antecipada de policiais não configura constrangimento ilegal.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O art. 366 do CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'HC 83.864: suspensão do processo e da prescrição são incindíveis. Na lavagem, o processo segue com defensor dativo.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a citação por hora certa no processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'RE 635.145: a ocultação do réu viola o devido processo e a razoável duração do processo.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre prazos no processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 798 e 798-A do CPP; Súmula 310: intimação na sexta, prazo começa na segunda.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a intimação do Ministério Público:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'REsp 1.349.935. Defensoria: mesmo entendimento e prazo em dobro. Defensor constituído: publicação com o nome do acusado (art. 370, §1º).', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-1-16', 'Apostila · Intensivo II', 16, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Havendo duplicidade de intimações eletrônicas (portal eletrônico e DJe), segundo a Corte Especial do STJ:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'EAREsp 1.663.952. No portal, há 10 dias para consulta; sem consulta, a intimação é automática ao fim do prazo.', 'Direito Processual Penal · Intensivo II · Aula 01', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-1-16' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 1;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'São características das questões prejudiciais:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'A', 'A prejudicial é apreciada antes, condiciona a existência da infração e pode ser objeto de processo autônomo.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A discussão sobre se a coisa receptada é produto de furto, no processo por receptação, é questão prejudicial:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Os arts. 92 e 93 tratam só das heterogêneas. A homogênea é resolvida por conexão (art. 76, III) ou incidentalmente, sem coisa julgada.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O sistema de solução das questões prejudiciais adotado pelo CPP é:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'D', 'Combina os sistemas obrigatório e facultativo.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na prejudicial relativa ao estado civil das pessoas (art. 92 CPP):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'No art. 92 não há prazo: aguarda-se o trânsito em julgado. Na ação pública, o MP promove a ação civil se necessário.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STF (HC 77.278), a menoridade do acusado constante do registro civil:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Incidem o art. 155 (restrições de prova da lei civil sobre estado das pessoas) e o art. 92.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Para a suspensão do processo na prejudicial heterogênea não relativa ao estado civil (art. 93), exige-se:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'No art. 92 a ação cível não precisa estar em curso; no art. 93, sim.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Suspenso o processo com base no art. 93 do CPP, expirado o prazo fixado sem decisão do juízo cível:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 93, §1º: prazo prorrogável se a demora não for imputável à parte.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quanto aos recursos sobre a suspensão por questão prejudicial:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 93, §2º, que a doutrina estende ao art. 92.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Roubo contra suposto ascendente, com ação negatória de paternidade em curso no cível. A paternidade só influi na agravante. Trata-se de:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A prejudicial que só atinge circunstância (agravante, causa de aumento) não leva à suspensão.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STF (HC 75.169), sentença cível transitada em julgado que decide questão prejudicial heterogênea:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Caso de exercício arbitrário das próprias razões em que a posse foi decidida no cível.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O princípio da suficiência da ação penal significa que:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Desdobramento do sistema facultativo do art. 93.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-2-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a intervenção do Ministério Público no cível em razão de prejudicial:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 92, parágrafo único, e 93, §3º, do CPP.', 'Direito Processual Penal · Intensivo II · Aula 02', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-2-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 2;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre as exceções do art. 95 do CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 95 e 111: autos apartados, sem suspender em regra a ação penal.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quanto aos efeitos, a exceção de ilegitimidade:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Ex.: MP denuncia em crime de ação privada (ad causam); menor de 18 anos oferece queixa por advogado (ad processum).', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a exceção de suspeição:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 96 e 100. Exige procuração com poderes especiais, salvo se assinada pela parte (art. 98). Suspeição gera nulidade absoluta.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Em qual hipótese a suspensão do processo criminal NÃO suspende o prazo prescricional?', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'MP/PR 2025. Nas demais hipóteses a lei prevê suspensão da prescrição.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Julgada a exceção de suspeição pelo tribunal, o recurso cabível:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'O RESE é contra decisão de juiz de primeiro grau.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a suspeição de outros sujeitos:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 258 estende ao MP as causas de suspeição dos juízes.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STF (HC 164.493), a alegação de parcialidade do magistrado:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Exceção à regra de que a imparcialidade se examina na exceção.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quanto à exceção de incompetência:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 108 e 581, II e III. Remetido o feito, ratificam-se os atos.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Litispendência no processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Importa o fato, não a classificação. RHC 108.491: não há litispendência entre crimes comum e castrense.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre coisa julgada e coisa soberanamente julgada:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Impronúncia: coisa julgada formal; absolvição sumária: material.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Agente condenado por quatro estelionatos em continuidade delitiva. Descobre-se um quinto crime da mesma série, não denunciado:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Limite objetivo: o fato imputado e objeto de sentença.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Absolvido do homicídio culposo de trânsito, o agente que no mesmo fato lesionou outra vítima (concurso formal):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A causa absolutória do primeiro processo pode repercutir no segundo.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Diante de duas condenações transitadas em julgado pelo mesmo fato, a posição do STF e do STJ (Info 642) é:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STF HC 101.131; STJ RHC 69.586. Há precedente antigo do STJ (HC 281.101) pela mais favorável.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre os recursos relativos à coisa julgada:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 593, II e 581, III. A exceção de coisa julgada só se opõe quanto ao fato principal (art. 110, §2º).', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-3-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Absolvição de um corréu pelo Júri, em concurso de pessoas:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ, HC 126.064.', 'Direito Processual Penal · Intensivo II · Aula 03', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-3-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 3;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre as modalidades de confisco no Código Penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 91-A, §§2º e 3º: o condenado pode demonstrar a licitude; o MP indica a diferença apurada na denúncia.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quanto à jurisdicionalidade das medidas assecuratórias:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A Lei 15.358/26 volta a prever atuação de ofício para o crime organizado, o que é criticado pela doutrina.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o contraditório nas medidas assecuratórias, prevalece no STJ que:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'RMS 30.172. A Lei 15.358/26 prevê expressamente o contraditório diferido (art. 9º, §1º).', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'No bloqueio universal do patrimônio do cliente, o Estatuto da OAB (art. 24-A) garante ao advogado:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Ressalva também do art. 243, parágrafo único, da CF.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o sequestro no CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 125, 126, 127 e 132 do CPP.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quanto ao sequestro de bem de família e de bens de pessoa jurídica:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Lei 8.009/90, art. 3º, VI; STJ, AgRg no REsp 1.712.934.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na Lei 15.358/26 (Marco Legal do combate ao crime organizado), havendo indícios de que pessoa jurídica é beneficiada por organização criminosa ultraviolenta:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 10. Ao fim, restituição aos sócios de boa-fé, liquidação ou perdimento total.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a defesa contra o sequestro:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 129 e 130 do CPP. Transferência gratuita não protege o terceiro.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O sequestro será levantado:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 131. O STJ liberou bens bloqueados por mais de 7 anos sem denúncia (REsp 865.163).', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O sequestro do Decreto-Lei 3.240/41:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Decretado pelo juiz, sem audiência da parte, a requerimento do MP.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a especialização e registro da hipoteca legal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 134 e 142 do CPP; quanto ao ofendido pobre, inconstitucionalidade progressiva conforme exista Defensoria.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O arresto prévio do imóvel (art. 136 CPP):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'O arresto subsidiário de móveis (art. 137) cabe se o réu não tiver imóveis ou tiver de valor insuficiente.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a utilização e a alienação antecipada de bens constritos:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 144-A: produto fica em conta judicial até a decisão final. STJ admitiu alienar aeronave do tráfico (AgRg no RMS 68.895).', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-4-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a ação civil de perdimento de bens da Lei 15.358/26:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 12 e 17. Nova prova permite nova ação. Terceiro colaborador recebe até 5%.', 'Direito Processual Penal · Intensivo II · Aula 04', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-4-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 4;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o ingresso na magistratura, segundo o STF:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A matéria cabe à CF ou à LOMAN.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo a 1ª Turma do STF (AO 2.870, 2026), após a EC 103/2019:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Vitaliciedade exige sentença transitada em julgado; competência do STF pelo art. 102, I, r.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A imparcialidade objetiva do juiz relaciona-se a:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A subjetiva é examinada no íntimo do juiz; a objetiva, na postura aparente.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre impedimento e suspeição do juiz no CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 256: não se reconhece suspeição provocada pela parte. Art. 255: afinidade cessa com a dissolução do casamento sem descendentes, salvo sogro, padrasto, cunhado, genro, enteado.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'As causas de impedimento criadas pelo Pacote Anticrime (juiz das garantias impedido de atuar no processo e juiz que conheceu prova ilícita impedido de sentenciar):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 3º-D e 157, §5º, do CPP.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STF (HC 136.015), a participação de desembargador em julgamento de caso em que seu pai já atuara no mesmo tribunal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 252, I: cônjuge ou parente que funcionou como juiz, MP, advogado etc.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a aplicação das causas de impedimento e suspeição do CPC ao processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ, HC 146.796: rol do art. 254 não é exaustivo.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a capacidade postulatória no processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Capacidade de ser parte: pressuposto de existência; capacidade processual: de validade.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Em apelação exclusiva do Ministério Público, no tribunal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Contraditório e ampla defesa.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o Ministério Público, segundo o STF:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 129, §2º: funções do MP só por integrantes da carreira.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O princípio do promotor natural:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Princípios expressos: unidade, indivisibilidade e independência funcional.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o assistente da acusação:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 268 a 273 e 430 do CPP.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Pode habilitar-se como assistente da acusação:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Em regra exige vítima determinada; exceções legais.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo a 5ª Turma do STJ (Info 883, 2026), o assistente da acusação:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Interpretação sistemática em favor dos direitos da vítima.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A vítima de roubo, não habilitada como assistente, quer apelar da absolvição e o MP não apelou. Ela:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 598 do CPP (TJ/MS 2023).', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-16', 'Apostila · Intensivo II', 16, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre os defensores, assinale a correta:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Súmula 352 STF: não é nulo o processo sem curador ao réu menor assistido por dativo. Réu não pobre paga o dativo (art. 263).', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-16' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-17', 'Apostila · Intensivo II', 17, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a Defensoria Pública, segundo o STF:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'ADI 4.163 veda convênio obrigatório exclusivo; ADI 3.022 veda defesa de servidores fora do art. 5º, LXXIV.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-17' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-18', 'Apostila · Intensivo II', 18, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o abandono do processo pelo defensor após a Lei 14.752/2023:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Tempus regit actum: a multa tinha natureza processual.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-18' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-19', 'Apostila · Intensivo II', 19, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a figura do assistente da defesa, o STJ entende que:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'RMS 63.393, RMS 69.515 e AgRg no RMS 73.012 (2026).', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-19' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-5-20', 'Apostila · Intensivo II', 20, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na execução penal, a Defensoria Pública como custos vulnerabilis:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Atuação análoga à do MP como custos legis.', 'Direito Processual Penal · Intensivo II · Aula 05', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-5-20' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 5;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A violação das regras procedimentais, segundo a posição dominante, gera:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A corrente da nulidade absoluta é minoritária.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Roubo (procedimento comum ordinário) conexo com tráfico de drogas (procedimento da Lei 11.343/06). Segundo o STJ, segue-se:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'HC 170.379. A regra da ''infração mais grave'' era do revogado art. 28 da Lei 6.368/76.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a classificação do procedimento comum (art. 394 CPP):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Consideram-se qualificadoras, privilégios, causas de aumento e diminuição e concurso de crimes; não agravantes e atenuantes.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo a posição majoritária e o STJ, após a Lei 11.719/08 o recebimento da denúncia ocorre:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ, HC 144.104.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A denúncia será rejeitada quando:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A inépcia deve ser arguida até a resposta, sob pena de preclusão após a sentença (RHC 98.091), salvo HC já em curso.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Para o recebimento da denúncia, exige-se:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ, AgRg no RHC 124.867: standard probatório diferente.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Recebida a denúncia, após a resposta à acusação o juiz se convence da falta de justa causa. Segundo o STJ:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'REsp 1.318.180.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o recurso contra a rejeição da denúncia:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Súmula 709: o acórdão que provê o recurso vale pelo recebimento, salvo se nula a decisão de 1º grau.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a fundamentação do recebimento da denúncia:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'HC 93.056. Doutrina (Enunciado 11 CJF) defende fundamentação.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O recebimento da denúncia por juízo absolutamente incompetente:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 117, I, CP.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Contra o recebimento da denúncia:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Trancamento: atipicidade, extinção da punibilidade, falta de pressupostos, condições ou justa causa, inépcia.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STF (Tema 154), o trancamento de ação penal por crime doloso contra a vida em habeas corpus:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'RE 593.443.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a prejudicialidade do HC de trancamento:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Súmulas 648 e 667 do STJ.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-6-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A Lei 15.358/26, sobre homicídios praticados por membros de organizações criminosas ultraviolentas conexos aos crimes da lei, prevê:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 2º, §8º. Em regra, o Júri tem força atrativa sobre os crimes conexos.', 'Direito Processual Penal · Intensivo II · Aula 06', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-6-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 6;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a defesa preliminar do art. 514 do CPP (crimes funcionais):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ, RHC 22.118, RHC 79.220 e RHC 7.944. Hoje todos os crimes funcionais são afiançáveis.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Denúncia por crime funcional instruída por inquérito policial. Quanto à defesa preliminar:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ, HC 173.384: nulidade relativa.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Nos procedimentos que preveem defesa preliminar:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Inq 4.506 (STF): sem devolução de prazo para juntar documentos.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a resposta à acusação (art. 396-A):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Objetivo precípuo: absolvição sumária.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a revelia no processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 362 e 367 do CPP.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O juiz deve absolver sumariamente o acusado (art. 397) quando verificar:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Ex.: inexigibilidade de conduta diversa manifesta. Exige juízo de certeza (não vigora in dubio pro reo).', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Recurso contra a absolvição sumária do art. 397 do CPP:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 593, I e 581, VIII.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Diferença entre a absolvição sumária do procedimento comum e a do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 397 e 415 do CPP.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a decisão que afasta a absolvição sumária:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Regras procedimentais servem ao processo.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Prazo para a audiência de instrução e julgamento:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Excesso com réu preso pode levar ao relaxamento da prisão.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o princípio da identidade física do juiz no processo penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Com o fim do art. 132 do CPC/73, discute-se sua ultratividade.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na audiência una, o juiz pode indeferir provas:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 184: perícia pode ser negada, salvo corpo de delito.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STF (ADPF 1.107 e Tema 1.451), em processos por crimes sexuais:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Lei Mariana Ferrer (art. 400-A). Absolvição com provas independentes do depoimento não é anulada.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre as alegações finais no procedimento ordinário:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 403; sentença em 10 dias após memoriais.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Havendo réus colaboradores e réus delatados:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Contraditório: a defesa fala por último.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-7-16', 'Apostila · Intensivo II', 16, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Consequências da falta de alegações finais:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 60, III do CPP; Súmula 523 STF.', 'Direito Processual Penal · Intensivo II · Aula 07', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-7-16' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 7;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o Tribunal do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Garantia do art. 5º, XXXVIII: cláusula pétrea.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Diferença entre ampla defesa e plenitude de defesa:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Não é absoluta: ex., legítima defesa da honra.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na ADPF 779, o STF decidiu que a tese da legítima defesa da honra:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A defesa não pode se beneficiar da própria torpeza.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o sigilo das votações no Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A contagem se interrompe ao atingir a maioria (art. 483, §1º).', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Apelação contra decisão dos jurados manifestamente contrária à prova dos autos (art. 593, III, d):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Nas alíneas b e c o tribunal retifica (juízo rescisório). Súmula 713: devolução adstrita aos fundamentos.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a revisão criminal contra decisão do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'A soberania dos veredictos cede diante da liberdade do condenado.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STF (Tema 1.068), a execução da condenação imposta pelo Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'RE 1.235.340. O juiz pode excepcionalmente deixar de executar se houver questão substancial (art. 492, §3º).', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quais crimes são julgados pelo juiz singular, e não pelo Júri?', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Não são crimes dolosos contra a vida em sentido estrito. Automutilação (art. 122) também não.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o Júri e o foro por prerrogativa de função:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Súmula 721 do STF e SV 45.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo a 3ª Seção do STJ (CC 218.865, 2026), feminicídio praticado por militar da ativa contra militar em dependência militar, sem nexo funcional, conexo a incêndio e furto de arma da unidade:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 79, I, CPP e art. 102, a, CPPM.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A Lei 15.358/26 (Lei Antifacção), sobre homicídios por membros de organizações criminosas ultraviolentas conexos ao domínio social estruturado:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'ADIs 7.952, 7.956, 7.957 e 7.958.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a primeira fase do procedimento do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 406 a 412; no plenário, até 5 testemunhas (art. 422).', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A falta de alegações finais da defesa na primeira fase do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STF HC 103.569; STJ AgRg no HC 710.306.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a impronúncia:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 414 e 416. Crime conexo não é apreciado pelo juiz sumariante.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-8-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A despronúncia ocorre quando:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Pronúncia preclusa inicia a segunda fase; prevalece não ser preciso aguardar RE e REsp.', 'Direito Processual Penal · Intensivo II · Aula 08', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-8-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 8;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a desclassificação na primeira fase do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 419. Homicídio para infanticídio não é desclassificação (ambos dolosos contra a vida).', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Recurso contra a desclassificação na primeira fase do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'O juízo que recebe pode suscitar conflito negativo (competência absoluta), segundo a posição que prevalece.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a absolvição sumária no Júri (art. 415):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'O recurso de ofício do art. 574, II, foi revogado tacitamente, para a maioria.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Réu por feminicídio e descumprimento de medida protetiva (conexos). A defesa alega insuficiência de provas e, subsidiariamente, inimputabilidade comprovada. O juiz vê prova da materialidade e indícios de autoria. Deve:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'MP/GO 2024. Art. 415, parágrafo único.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Segundo o STJ (Tema 1.260, 2026), sobre a pronúncia:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'REsp 2.048.687.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a regra probatória na pronúncia, segundo a 2ª Turma do STF (ARE 1.067.392):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'O in dubio pro societate não tem amparo constitucional ou legal.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A pronúncia deve conter:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 413, §1º.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o excesso de linguagem (eloquência acusatória) na pronúncia, segundo o STJ e o STF:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'TJ/MS 2023 e TJ/AM 2016.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'São efeitos da pronúncia:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 421, §1º: ex., morte superveniente da vítima.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre prisão e intimação na pronúncia:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 413, §3º e 420. Não se aplica edital a fato anterior à Lei 9.271/96 com réu citado por edital (HC 172.382).', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Se houver indícios de participação de pessoas não incluídas na denúncia, ao pronunciar o juiz deve:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 417.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o desaforamento:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 427 e 428. Info 668 STJ: mera presunção de parcialidade pela mídia não basta.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Quanto ao procedimento do desaforamento:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'IDC: deslocamento de justiça, pelo STJ, a pedido exclusivo do PGR.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-9-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Pode haver desaforamento após o julgamento pelo Júri?', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 427, §4º. Atinge crimes conexos e coautores.', 'Direito Processual Penal · Intensivo II · Aula 09', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-9-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 9;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Recurso especial ou extraordinário pendente contra a pronúncia impede o julgamento em plenário?', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 421 exige preclusão, mas prevalece a 2ª corrente.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na fase do art. 422 do CPP, para que a ausência de testemunha adie o plenário, a parte deve:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 422 e 461.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O assistente de acusação, no Júri, só será admitido se requerer a habilitação:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 430 — exceção ao art. 268.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre os jurados:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 426, §4º, 436, 437. O Júri: 1 juiz + 25 jurados; 7 no Conselho.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A recusa ao serviço do júri por convicção religiosa, filosófica ou política:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 438 c/c CF, arts. 5º, VIII, e 15, IV. A recusa injustificada (sem convicção) gera multa (art. 436, §2º).', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre ausências na sessão do Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 455-457. STJ 2026: após a Lei 14.752/23, não cabe multa ao advogado; falta ética é com a OAB.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'No início da sessão, estão presentes menos de 15 jurados. O juiz deve:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 463-464 (TJ/SP 2023). Impedidos e suspeitos contam para os 15. O STJ admite empréstimo de jurados.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre as recusas de jurados:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 468-469. MP/RR 2017.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Jurado que funcionou em julgamento anterior do mesmo processo participa do novo Júri. Consequência:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 449, I.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a instrução em plenário e o interrogatório:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 473-474. RHC 167.478 vedou carta psicografada. Réu tem direito a roupas civis (HC 778.503).', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre os debates no Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 477. Aparte: até 3 minutos, acrescidos ao tempo de quem falava (art. 497, XII).', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'No plenário, a acusação quer exibir vídeo sobre o fato juntado 2 dias úteis antes. Isso:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 479 (STF HC 102.442 — bilateralidade).', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Durante os debates, sob pena de nulidade, as partes NÃO podem referir-se:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 478. STJ (AREsp 2.944.944, 2025): rol taxativo.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Jurado afirma em voz alta que ''houve crime'' durante a fala do MP. Consequência:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ HC 436.241.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Defensor faz sustentação de 3 minutos pedindo absolvição, que o MP também pediu. Segundo o STF (HC 164.535):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 497, V: juiz pode declarar o réu indefeso e dissolver o Conselho.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-16', 'Apostila · Intensivo II', 16, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a ordem dos quesitos (art. 483):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Desclassificação para juiz singular: após o 2º ou 3º quesito; tentativa ou divergência de tipificação dentro do Júri: após o 2º (MP/GO 2026).', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-16' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-17', 'Apostila · Intensivo II', 17, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o quesito genérico ''o jurado absolve o acusado?'':', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'ARE 1.225.185 (2024). STJ: se a única tese era negativa de autoria e os jurados afirmaram autoria, a absolvição no 3º quesito é contraditória e permite repetir a série.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-17' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-18', 'Apostila · Intensivo II', 18, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre causas de diminuição, agravantes e atenuantes no Júri:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Súmula 162 STF; REsp 1.973.397; STJ REsp 2.257.660 (2026): confissão extrajudicial pode ser reconhecida mesmo sem debate.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-18' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-19', 'Apostila · Intensivo II', 19, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Acolhida pelos jurados a tese de homicídio privilegiado:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'MP/RS 2023. Art. 490 parágrafo único.', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-19' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-10-20', 'Apostila · Intensivo II', 20, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Os jurados desclassificam o homicídio para crime não doloso contra a vida. Quanto ao crime conexo:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 492, §§1º e 2º (MP/MG 2018).', 'Direito Processual Penal · Intensivo II · Aula 10', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-10-20' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 10;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A sentença que reconhece o crime e a culpabilidade, mas declara extinta a punibilidade (ex.: perdão judicial), chama-se:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Suicida: dispositivo contraria a fundamentação. Vazia: sem fundamentação. Complexa: órgão heterogêneo (Júri). MP/GO 2016.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a estrutura da sentença penal:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 259 e 381. STJ HC 462.253: dispensa degravação. AgRg RHC 177.305: assinatura digital basta.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a fundamentação per relationem:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'MP/SP 2025. Art. 315, §2º, vale para qualquer decisão; art. 564, V.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a detração na sentença condenatória:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 387, §2º.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O MP pede absolvição nas alegações finais em ação penal pública. O querelante, em ação privada exclusiva, não pede condenação. Consequências:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Procurador da República 2022; TRF6 2025.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sentença absolutória de réu preso preventivamente:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 386, parágrafo único, II (TJ/RS 2016). A sentença condenatória pode fixar valor mínimo de reparação.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na emendatio libelli:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 383 e 617. O réu se defende dos fatos (narra mihi factum).', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Denúncia por homicídio qualificado por meio cruel; na pronúncia, o juiz, com os mesmos fatos narrados, reconhece recurso que impossibilitou a defesa. Trata-se de:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'MP/PR 2016. Supressão: ex., furto qualificado por chave falsa não provada → furto simples.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A emendatio libelli pode ocorrer antes da sentença?', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ HC 241.206. TJ/DFT 2023.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Se, pela nova definição jurídica na emendatio, couber suspensão condicional do processo:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 383, §§1º e 2º. TRF3 2022.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'O overcharging vertical consiste em:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Horizontal: excesso de crimes. Às avessas: tira o direito a acordo. HC 161.021.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Na mutatio libelli:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 384. Se o MP não adita, aplica-se o art. 28 (§1º).', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A denúncia descreve receptação culposa; a instrução prova dolo. Ou o inverso: denúncia dolosa, prova de culpa. Em ambos os casos:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ REsp 1.388.440; MP/MG 2018.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a mutatio libelli:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 384, §5º: rejeitado, o processo prossegue.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-11-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Fato novo x fato diverso:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Imputação alternativa superveniente: crime complexo ou qualificadora aditada não provada permitem condenar pela forma básica.', 'Direito Processual Penal · Intensivo II · Aula 11', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-11-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 11;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-1', 'Apostila · Intensivo II', 1, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre as espécies de atos processuais viciados:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ HC 18.301; RHC 20.337: incompetência absoluta gera nulidade (e há reformatio in pejus indireta). TJ/PR 2017: recurso sem assinatura é inexistente.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-1' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-2', 'Apostila · Intensivo II', 2, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sentença de juiz absolutamente incompetente é anulada em recurso exclusivo da defesa. O juiz competente:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ RHC 20.337.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-2' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-3', 'Apostila · Intensivo II', 3, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre nulidade absoluta e relativa quanto ao prejuízo:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 563. RHC 110.623; MP/RS 2023. Não se exige prova diabólica.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-3' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-4', 'Apostila · Intensivo II', 4, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Súmula 523 do STF:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Literal.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-4' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-5', 'Apostila · Intensivo II', 5, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre o momento de arguir nulidades:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Arts. 571 e 572.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-5' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-6', 'Apostila · Intensivo II', 6, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A defesa conhecia vício desde a denúncia, calou-se e só o alegou na apelação. Trata-se de:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ HC 676.669; TJ/DFT 2023. Também AgRg HC 732.642 (alegada só na revisão criminal).', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-6' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-7', 'Apostila · Intensivo II', 7, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre carta precatória para oitiva de testemunha:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'MP/PR 2017; TJ/RS 2016.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-7' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-8', 'Apostila · Intensivo II', 8, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'São exemplos de nulidade relativa, segundo a jurisprudência:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STF HC 103.525; HC 75.345; HC 131.158 (638 vítimas).', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-8' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-9', 'Apostila · Intensivo II', 9, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Pode o juiz de 1º grau reconhecer nulidade de ofício?', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 251.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-9' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-10', 'Apostila · Intensivo II', 10, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Súmula 160 do STF:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Efeito devolutivo.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-10' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-11', 'Apostila · Intensivo II', 11, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Princípio da causalidade x conservação:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 573, §§1º e 2º; STJ HC 32.896.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-11' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-12', 'Apostila · Intensivo II', 12, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Os princípios do interesse e da lealdade (art. 565):', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STJ AgRg HC 559.100 (non venire contra factum proprium).', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-12' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-13', 'Apostila · Intensivo II', 13, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre a convalidação:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 282, §2º, CPC: se puder decidir o mérito a favor de quem aproveita a nulidade, não a pronuncia.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-13' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-14', 'Apostila · Intensivo II', 14, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'A falta ou nulidade da citação:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'Art. 570; STJ REsp 930.283.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-14' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES ('apostila-direito-processual-penal-intensivo-ii-12-15', 'Apostila · Intensivo II', 15, (SELECT id FROM materias WHERE nome = 'Direito Processual Penal'), 'Sobre nulidades no inquérito policial:', '{"A":"A","B":"B","C":"C","D":"D","E":"E"}', 'B', 'STF HC 85.286; STJ HC 152.092; STF HC 169.348.', 'Direito Processual Penal · Intensivo II · Aula 12', 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = 'apostila-direito-processual-penal-intensivo-ii-12-15' AND m.nome = 'Direito Processual Penal' AND i.curso = 'Intensivo II' AND i.aula = 12;
