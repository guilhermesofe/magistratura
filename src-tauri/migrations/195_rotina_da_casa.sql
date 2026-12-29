-- A rotina da casa passa a se chamar só "Rotina da casa" (usuário, 29/12).
UPDATE vida_rotina SET titulo = 'Rotina da casa' WHERE titulo LIKE '%e casa (3 tarefas)%' OR titulo LIKE 'Tarefas: % e casa%';
