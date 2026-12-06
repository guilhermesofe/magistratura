-- Meta mira 30/11/2027; se o usuário atrasar, o prazo estica sozinho até o fim real do acesso (22/03/2028).
UPDATE preferencias SET valor = json_set(valor, '$.limite', '2028-03-22') WHERE chave = 'g7.ritmo' AND json_valid(valor);
