-- 06/12: o usuário viu até o bloco 3 da aula começada (o Prumo tinha registrado 2).
UPDATE preferencias SET valor = '3' WHERE chave LIKE 'aula.blocos.item.%' AND valor = '2';
