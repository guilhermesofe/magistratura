-- Aula do G7 em velocidade normal: 5 blocos de 30 min com pausas de 3 min, das 9h às 11h45.
-- O caderno de erros vai para a noite, junto das revisões; anotar as 3 ideias fica das 11h45 às 12h.
UPDATE vida_rotina SET hora = '09:00', titulo = 'Aula do G7: 5 blocos de 30 min (pausa de 3)' WHERE titulo LIKE 'Aula do G7%' AND ativo = 1;
UPDATE vida_rotina SET hora = '11:45', titulo = 'Anotar 3 ideias da aula (15 min)' WHERE titulo LIKE 'Anotar 3 ideias%' AND ativo = 1;
UPDATE vida_rotina SET hora = '18:00', titulo = 'Revisões do dia + caderno de erros do G7' WHERE titulo = 'Revisões do dia' AND ativo = 1;
UPDATE vida_rotina SET ativo = 0 WHERE titulo LIKE 'Caderno de erros do G7%' AND ativo = 1;
UPDATE preferencias SET valor = json_set(valor, '$.velocidade', 1) WHERE chave = 'g7.ritmo' AND json_valid(valor);
