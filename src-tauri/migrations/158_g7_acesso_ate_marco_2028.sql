-- Acesso dobrado no G7 (Intensivo II e Complementares 2026.2): vai até 22/03/2028.
UPDATE preferencias SET valor = json_set(valor, '$.fim', '2028-03-22') WHERE chave = 'g7.ritmo' AND json_valid(valor);
