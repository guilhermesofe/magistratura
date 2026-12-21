-- A mesma apostila importada várias vezes aparecia repetida no Material da aula.
-- Fica só a primeira cópia de cada arquivo (mesma aula + mesmo nome original).
DELETE FROM arquivos
WHERE id NOT IN (SELECT MIN(id) FROM arquivos GROUP BY item_id, nome_original);
