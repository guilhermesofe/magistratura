-- O usuário acorda às 8h30, toma o remédio e trabalha das 12h às 16h nos dias úteis:
-- a manhã de estudo dos dias úteis passa a ser das 9h às 11h30 (antes ia até 12h30 e batia com o trabalho).
-- A escada de carga continua subindo 30 min a cada 14 dias, agora à noite (a manhã fica fixa).
UPDATE preferencias
   SET valor = json_set(valor, '$.util[0].inicio', '09:00', '$.util[0].fim', '11:30')
 WHERE chave IN ('agenda.config', 'agenda.config.depois') AND valor IS NOT NULL AND json_valid(valor)
   AND json_extract(valor, '$.util[0]') IS NOT NULL;

UPDATE preferencias
   SET valor = json_set(valor, '$.escada', json('[
     {"util": [{"inicio": "09:00", "fim": "11:30", "aulaNova": true}, {"inicio": "19:30", "fim": "21:30", "aulaNova": false}], "fimDeSemana": [{"inicio": "09:00", "fim": "12:00", "aulaNova": false}, {"inicio": "14:00", "fim": "16:30", "aulaNova": false}]},
     {"util": [{"inicio": "09:00", "fim": "11:30", "aulaNova": true}, {"inicio": "19:00", "fim": "21:30", "aulaNova": false}], "fimDeSemana": [{"inicio": "09:00", "fim": "12:00", "aulaNova": false}, {"inicio": "14:00", "fim": "17:00", "aulaNova": false}]},
     {"util": [{"inicio": "09:00", "fim": "11:30", "aulaNova": true}, {"inicio": "19:00", "fim": "22:00", "aulaNova": false}], "fimDeSemana": [{"inicio": "09:00", "fim": "12:00", "aulaNova": false}, {"inicio": "14:00", "fim": "17:00", "aulaNova": false}]},
     {"util": [{"inicio": "09:00", "fim": "11:30", "aulaNova": true}, {"inicio": "18:30", "fim": "22:00", "aulaNova": false}], "fimDeSemana": [{"inicio": "09:00", "fim": "12:00", "aulaNova": false}, {"inicio": "14:00", "fim": "17:00", "aulaNova": false}]}
   ]'))
 WHERE chave IN ('agenda.config', 'agenda.config.depois') AND valor IS NOT NULL AND json_valid(valor)
   AND json_extract(valor, '$.escada') IS NOT NULL;
