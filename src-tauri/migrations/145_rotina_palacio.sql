-- Palácio da memória todo dia, no fim do estudo, com as aulas que estão em revisão no dia.
INSERT INTO vida_rotina (titulo, hora, ordem)
SELECT 'Palácio da memória (30 min, aulas da revisão)', '11:00', 3
WHERE NOT EXISTS (SELECT 1 FROM vida_rotina WHERE titulo LIKE 'Palácio da memória%' AND ativo = 1);
