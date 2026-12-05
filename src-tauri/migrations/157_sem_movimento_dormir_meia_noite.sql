-- Usuário: tirar o movimento antes da aula; dormir à meia-noite.
UPDATE vida_rotina SET ativo = 0 WHERE titulo LIKE 'Mexer o corpo%' AND ativo = 1;
UPDATE vida_rotina SET hora = '00:00' WHERE titulo LIKE 'Deitar para dormir%' AND ativo = 1;
