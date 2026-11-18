-- 30/11/2026, dia seguinte ao ENAM: descanso. O cronograma pós-ENAM começa em 01/12.
UPDATE preferencias SET valor = json_set(valor, '$.folgas', json('["2026-11-30"]')) WHERE chave IN ('agenda.config', 'agenda.config.depois') AND valor IS NOT NULL;
