-- Um horário só (decidido pelo usuário em 22/12): trabalho das 13h às 18h, igual à tela Agora e ao celular.
UPDATE preferencias SET valor = json_set(valor, '$.inicio', '13:00', '$.fim', '18:00')
  WHERE chave = 'vida.trabalho' AND json_valid(valor);
-- Rotina do Dia a dia com as mesmas horas (e sem citar telas que não existem mais).
UPDATE vida_rotina SET hora = '09:00', ordem = 4, titulo = 'Aula do G7: ler a apostila e fazer as questões' WHERE titulo LIKE 'Aula do G7:%' AND ativo = 1;
UPDATE vida_rotina SET hora = '10:40', ordem = 5 WHERE titulo LIKE 'Anotar 3 ideias%' AND ativo = 1;
UPDATE vida_rotina SET hora = '10:55', ordem = 6, titulo = 'Prova escrita (30 min)' WHERE titulo LIKE 'Prova escrita%' AND ativo = 1;
UPDATE vida_rotina SET hora = '13:00', ordem = 7, titulo = 'Trabalho na Prefeitura (até 18h)' WHERE titulo LIKE 'Trabalho na Prefeitura%' AND ativo = 1;
UPDATE vida_rotina SET hora = '19:20', ordem = 8 WHERE titulo LIKE 'Revisões do dia%' AND ativo = 1;
UPDATE vida_rotina SET hora = '20:00', ordem = 9, titulo = 'Jimmy e casa (3 tarefas)' WHERE titulo LIKE 'Tarefas: Jimmy e casa%' AND ativo = 1;
UPDATE vida_rotina SET hora = '20:45', ordem = 10, titulo = 'Rever as apostilas da revisão na galeria (até 22h15)' WHERE titulo LIKE 'Palácio da memória%' AND ativo = 1;
-- 16h–18h agora é trabalho; e às 20h30 a galeria já ocupa a noite.
UPDATE vida_rotina SET ativo = 0 WHERE (titulo LIKE 'Tempo livre: leituras%' OR titulo LIKE 'Obra do palácio%') AND ativo = 1;
