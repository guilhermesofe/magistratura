-- O usuário pediu para tirar a caminhada da rotina.
UPDATE vida_rotina SET ativo = 0 WHERE titulo LIKE '%caminhada%';
