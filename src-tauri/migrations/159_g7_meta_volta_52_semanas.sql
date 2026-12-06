-- O usuário preferiu manter a meta de 52 semanas (fim em 30/11/2027), mesmo com o acesso até 22/03/2028: a folga fica para revisar.
UPDATE preferencias SET valor = json_set(valor, '$.fim', '2027-11-30') WHERE chave = 'g7.ritmo' AND json_valid(valor);
