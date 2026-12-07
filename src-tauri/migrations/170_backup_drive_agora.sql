-- 07/12/2026: a data do último backup era a do backup antigo (pasta Documentos); zera para o 1º backup no Drive sair já.
DELETE FROM preferencias WHERE chave = 'backup.ultimo';
