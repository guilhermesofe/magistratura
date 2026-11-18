-- Revisão geral (aulas vistas antes do app) em 30 min: evocar, conferir o que faltou e questões.
UPDATE preferencias SET valor = json_set(valor, '$.minutosRevisaoGeral', 30)
WHERE chave IN ('agenda.config', 'agenda.config.depois') AND valor IS NOT NULL;
