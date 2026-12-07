-- Aula nova de segunda a sábado (3 blocos de manhã, 2 à noite); domingo é dia de recuperar.
UPDATE preferencias SET valor = '{"1":"Intensivo II","2":"Complementares","3":"Intensivo II","4":"Complementares","5":"Intensivo II","6":"Complementares"}' WHERE chave = 'aula.semana';
INSERT OR IGNORE INTO preferencias (chave, valor) VALUES ('aula.semana', '{"1":"Intensivo II","2":"Complementares","3":"Intensivo II","4":"Complementares","5":"Intensivo II","6":"Complementares"}');
