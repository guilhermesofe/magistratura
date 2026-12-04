-- Sábado também tem aula: Intensivo II de manhã (simulado à tarde).
UPDATE preferencias SET valor = json_set(valor, '$.6', 'Intensivo II') WHERE chave = 'aula.semana' AND json_valid(valor);
