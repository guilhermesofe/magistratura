/** Conteúdo dos jogos, lido das apostilas (public/prumo-conteudo.json, gerado por scripts/conteudo/extrair.py). */
import { db } from "./db";

export interface Secao { t: string; f: string[] }
/** [termo, definição, seção da apostila] */
export type Conceito = [string, string, string];
/** [referência, texto do dispositivo] */
export type Lei = [string, string];
export interface ConteudoAula { titulo: string; origem: "apostila" | "slide"; sumario: Secao[]; conceitos: Conceito[]; leis: Lei[] }

let cache: Record<string, ConteudoAula> | null = null;
export async function conteudo(): Promise<Record<string, ConteudoAula>> {
  if (cache) return cache;
  const r = await fetch("/prumo-conteudo.json");
  cache = (await r.json()).aulas;
  return cache!;
}
export const chaveAula = (a: { materia: string; curso: string | null; aula: number | null }) => `${a.materia}|${a.curso}|${a.aula}`;

const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
/** Resposta digitada confere com a esperada? Tolera acento, caixa e um erro de digitação a cada 6 letras. */
export function confere(digitado: string, esperado: string): boolean {
  const a = sem(digitado), b = sem(esperado);
  if (!a) return false;
  if (a === b) return true;
  return distancia(a, b) <= Math.floor(b.length / 6);
}
function distancia(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

const VAZIAS = new Set("a o e de da do das dos em no na nos nas um uma por para com que se ao aos à às ou os as como mais sua seu suas seus pelo pela é ser são".split(" "));
/** Lacunas: as palavras de mais peso do dispositivo (as mais longas, sem repetir), quantas a fase pedir. */
export function lacunas(texto: string, n: number): { partes: string[]; respostas: string[] } {
  const palavras = texto.split(/(\s+)/);
  const cand = palavras.map((p, i) => ({ p: p.replace(/[.,;:()“”"]/g, ""), i }))
    .filter(({ p }) => p.length >= 5 && !VAZIAS.has(p.toLowerCase()) && !/^\d/.test(p));
  // A cada vez, lugares e palavras diferentes: sorteio entre todas as palavras de peso (as longas valem mais chance)
  const escolha: typeof cand = [];
  const pool = [...cand];
  while (escolha.length < n && pool.length) {
    const soma = pool.reduce((s, c) => s + c.p.length, 0);
    let r = Math.random() * soma, k = 0;
    while (r > pool[k].p.length) { r -= pool[k].p.length; k++; }
    escolha.push(pool.splice(k, 1)[0]);
  }
  escolha.sort((x, y) => x.i - y.i);
  const respostas: string[] = [];
  const partes: string[] = [];
  let ult = 0;
  for (const e of escolha) {
    partes.push(palavras.slice(ult, e.i).join(""));
    respostas.push(e.p);
    const resto = palavras[e.i].slice(palavras[e.i].indexOf(e.p) + e.p.length);
    palavras[e.i] = resto; // pontuação que sobra
    ult = e.i;
  }
  partes.push(palavras.slice(ult).join(""));
  return { partes, respostas };
}


// ---------- Cronograma do Sucesso ----------
export interface Cobertura { total: number; semAula: number; cobertos: number; revisados: number }
/**
 * Temas do edital (TJMG + TJBA) que têm aula: cada tema vale a parte das aulas dele já vista (1 de 7 aulas = 1/7, não o tema inteiro).
 * Revisado: a aula passou por 2 ou mais revisões (nas revisões do dia ou no rodízio do Intensivo I). Temas sem aula contam à parte.
 */
export async function coberturaDoEdital(): Promise<Cobertura> {
  const [r] = await (await db()).select<Cobertura[]>(
    `SELECT COUNT(v) AS total, COUNT(*) - COUNT(v) AS semAula, SUM(v) AS cobertos, SUM(r) AS revisados FROM (
       SELECT b.id, AVG(CASE WHEN x.item_id IS NULL THEN NULL WHEN s.status = 'revisao' THEN 1.0 ELSE 0 END) AS v,
              AVG(CASE WHEN x.item_id IS NULL THEN NULL WHEN s.repeticoes >= 2 OR f.etapa >= 2 THEN 1.0 ELSE 0 END) AS r
       FROM edital_blocos b LEFT JOIN edital_bloco_itens x ON x.bloco_id = b.id LEFT JOIN sm2_estado s ON s.item_id = x.item_id
       LEFT JOIN ciclo_fixo f ON f.item_id = x.item_id GROUP BY b.id)`);
  return { total: r?.total ?? 0, semAula: r?.semAula ?? 0, cobertos: r?.cobertos ?? 0, revisados: r?.revisados ?? 0 };
}
/** Aulas concluídas a partir de uma data (inclusive). */
export async function aulasConcluidasDesde(data: string): Promise<number> {
  const [r] = await (await db()).select<{ n: number }[]>(
    "SELECT COUNT(*) AS n FROM itens i JOIN sm2_estado s ON s.item_id = i.id WHERE s.status = 'revisao' AND i.data_zero >= $1", [data]);
  return r?.n ?? 0;
}
/** Buracos do edital: blocos sem nenhuma aula ligada (cobrir com lei seca e jurisprudência vigente). */
export async function buracosDoEdital(): Promise<{ edital: string; materia: string; bloco: string }[]> {
  return (await db()).select(`SELECT edital, materia, bloco FROM edital_blocos b WHERE NOT EXISTS (SELECT 1 FROM edital_bloco_itens x WHERE x.bloco_id = b.id) ORDER BY materia, edital`);
}
/** Desempenho por matéria nas questões dos últimos 7 dias. */
export async function desempenhoSemana(): Promise<{ materia: string; feitas: number; acertos: number }[]> {
  return (await db()).select(
    `SELECT m.nome AS materia, COUNT(*) AS feitas, SUM(r.acertou) AS acertos FROM respostas r JOIN questoes q ON q.id = r.questao_id
     JOIN materias m ON m.id = q.materia_id WHERE r.em >= datetime('now', 'localtime', '-7 days') GROUP BY m.nome ORDER BY m.nome`);
}
export async function aulasNovasQueFaltam(): Promise<number> {
  const [r] = await (await db()).select<{ n: number }[]>("SELECT COUNT(*) AS n FROM sm2_estado WHERE status = 'inedita'");
  return r?.n ?? 0;
}
