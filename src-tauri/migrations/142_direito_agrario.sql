-- Direito Agrário (Disciplinas Complementares do G7: 4 aulas, as 3 e 4 novas).
-- Fragrância: vetiver (raiz, terra), livre desde que o Penal passou para o cedro; não é da família do Ambiental.
INSERT OR IGNORE INTO materias (nome, gatilho_olfativo) VALUES ('Direito Agrário', 'Vetiver');

INSERT INTO itens (materia_id, fonte, titulo, curso, aula)
SELECT m.id, 'pdf', t.titulo, 'Direito Agrário', t.aula
FROM materias m
JOIN (
            SELECT 1 AS aula, 'Aula 01 · Direito Agrário (título a conferir com a apostila)' AS titulo
  UNION ALL SELECT 2, 'Aula 02 · Direito Agrário (título a conferir com a apostila)'
  UNION ALL SELECT 3, 'Aula 03 · Aula nova no G7'
  UNION ALL SELECT 4, 'Aula 04 · Aula nova no G7'
) t
WHERE m.nome = 'Direito Agrário'
  AND NOT EXISTS (SELECT 1 FROM itens i WHERE i.materia_id = m.id AND i.curso = 'Direito Agrário' AND i.aula = t.aula);

INSERT INTO sm2_estado (item_id, proxima_revisao, status)
SELECT i.id, date('now','localtime'), 'inedita' FROM itens i WHERE i.id NOT IN (SELECT item_id FROM sm2_estado);
