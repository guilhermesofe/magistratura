// Gera a migration com as questões escritas sobre a apostila (uma matéria por arquivo JSON).
// Uso: node ferramentas/questoes-apostila/gera.mjs <arquivo.json> <saida.sql>
import { readFileSync, writeFileSync } from "node:fs";
const [ent, sai] = process.argv.slice(2);
const d = JSON.parse(readFileSync(ent, "utf8"));
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const slug = d.materia.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-");
const curso = d.curso, cs = curso.toLowerCase().replace(/\s+/g, "-");
let sql = `-- Questões sobre a apostila (${d.materia} · ${curso}), escritas pelo Claude a partir do texto da apostila.\n`;
let n = 0;
for (const [aula, lista] of Object.entries(d.aulas)) lista.forEach((x, k) => {
  n++;
  const chave = `apostila-${slug}-${cs}-${aula}-${k + 1}`;
  const ref = `${d.materia} · ${curso} · Aula ${String(aula).padStart(2, "0")}`;
  sql += `INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, apostila_ref, banca)
VALUES (${q(chave)}, ${q(`Apostila · ${curso}`)}, ${k + 1}, (SELECT id FROM materias WHERE nome = ${q(d.materia)}), ${q(x.e)}, ${q(JSON.stringify(x.a))}, ${q(x.g)}, ${q(x.c)}, ${q(ref)}, 'Prumo')
ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas, gabarito = excluded.gabarito, comentario = excluded.comentario;
INSERT OR IGNORE INTO questao_itens (questao_id, item_id) SELECT q.id, i.id FROM questoes q, itens i JOIN materias m ON m.id = i.materia_id
WHERE q.chave = ${q(chave)} AND m.nome = ${q(d.materia)} AND i.curso = ${q(curso)} AND i.aula = ${Number(aula)};\n`;
  if (!x.a[x.g]) throw new Error(`gabarito inválido em ${chave}`);
});
writeFileSync(sai, sql); console.log(n, "questões ->", sai);
