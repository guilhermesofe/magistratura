-- O usuário comprou mais tempo de acesso ao G7: vai até novembro de 2027 (último dia do mês).
UPDATE preferencias SET valor = json_set(valor, '$.fim', '2027-11-30') WHERE chave = 'g7.ritmo' AND json_valid(valor);
