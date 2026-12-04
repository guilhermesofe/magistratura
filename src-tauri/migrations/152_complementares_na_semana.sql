-- O usuário tirou do plano (magistratura estadual): Penal Militar, Processo Penal Militar e Internacional Privado
-- (Trabalho e Processo do Trabalho já não entravam). As aulas ficam no banco; só saem da programação
-- (sem linha em sm2_estado o item não aparece em nenhuma fila). Para voltar: reinserir em sm2_estado como 'inedita'.
DELETE FROM sm2_estado
WHERE status = 'inedita'
  AND item_id IN (SELECT id FROM itens WHERE curso IN ('Direito Penal Militar', 'Processo Penal Militar', 'Direito Internacional Privado'));

-- Ritmo do G7: Intensivo II (~193 h) + Complementares do plano (85 aulas, ~205 h) = ~398 h de vídeo até 30/11/2027.
UPDATE preferencias SET valor = json_set(valor, '$.base', '2026-12-04', '$.horasBase', 398, '$.horasRestantes', 398)
WHERE chave = 'g7.ritmo' AND json_valid(valor);

-- Manhãs de aula: seg e sex Intensivo II, qua e dom Complementares (ter e qui: revisão do Intensivo I; sáb: simulado).
INSERT OR IGNORE INTO preferencias (chave, valor) VALUES ('aula.semana', '{"1":"Intensivo II","3":"Complementares","5":"Intensivo II","0":"Complementares"}');
