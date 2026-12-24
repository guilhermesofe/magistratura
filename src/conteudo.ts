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

export interface AulaVista { id: number; materia: string; curso: string | null; aula: number | null; titulo: string }

/** Só o que já foi visto em aula ou revisado (nunca matéria ainda não estudada). */
export async function aulasVistas(): Promise<AulaVista[]> {
  return (await db()).select(
    `SELECT i.id, m.nome AS materia, i.curso, i.aula, i.titulo FROM itens i JOIN materias m ON m.id = i.materia_id
     JOIN sm2_estado s ON s.item_id = i.id WHERE s.status = 'revisao' AND i.aula IS NOT NULL ORDER BY m.nome, i.curso, i.aula`);
}

export async function conteudoDe(aulas: AulaVista[]): Promise<(AulaVista & { c: ConteudoAula })[]> {
  const todos = await conteudo();
  return aulas.map((a) => ({ ...a, c: todos[chaveAula(a)] })).filter((a) => a.c);
}

/** Decisões vigentes (superadas e canceladas ficam de fora dos jogos). */
export interface JurisJogo { id: number; tribunal: string; tipo: string; numero: string; materia: string; assunto: string; enunciado: string }
export async function jurisVigentes(materias?: string[]): Promise<JurisJogo[]> {
  const todas = await (await db()).select<JurisJogo[]>(
    "SELECT id, tribunal, tipo, numero, materia, assunto, enunciado FROM juris WHERE situacao NOT IN ('superada','cancelada') AND length(enunciado) BETWEEN 30 AND 600");
  return materias?.length ? todas.filter((j) => materias.includes(j.materia)) : todas;
}

export const embaralhar = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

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

/** Pegadinha: adultera o enunciado como fazem as bancas (troca de palavra-chave). Devolve null se não houver como. */
/** Fronteira de palavra que entende acentos: "até" não pode virar "at" + "é". */
const w = (palavra: string) => new RegExp("(?<![\\p{L}\\d])" + palavra + "(?![\\p{L}\\d])", "u");
const TROCAS: [RegExp, string][] = [
  [w("não pode"), "pode"], [w("pode"), "não pode"], [w("não incide"), "incide"], [w("incide"), "não incide"],
  [w("não é"), "é"], [w("é"), "não é"], [w("deve"), "não deve"], [w("compete"), "não compete"],
  [w("sempre"), "nunca"], [w("nunca"), "sempre"], [w("constitucional"), "inconstitucional"], [w("inconstitucional"), "constitucional"],
  [w("obrigatória"), "facultativa"], [w("facultativa"), "obrigatória"], [w("absoluta"), "relativa"], [w("relativa"), "absoluta"],
  [w("Justiça Federal"), "Justiça Estadual"], [w("Justiça Estadual"), "Justiça Federal"], [w("prescrição"), "decadência"], [w("decadência"), "prescrição"],
  [w("dolo"), "culpa"], [w("culpa"), "dolo"], [w("solidária"), "subsidiária"], [w("subsidiária"), "solidária"],
  [w("objetiva"), "subjetiva"], [w("subjetiva"), "objetiva"], [w("nula"), "anulável"], [w("anulável"), "nula"],
  [w("(\\d+) dias"), "$1 meses"], [w("(\\d+) anos"), "$1 meses"], [w("dispensa"), "exige"], [w("exige"), "dispensa"],
  [w("admite"), "não admite"], [w("não admite"), "admite"], [w("cabe"), "não cabe"], [w("não cabe"), "cabe"],
];
export function adulterar(enunciado: string): { texto: string; trocado: string; original: string } | null {
  for (const [re, por] of embaralhar(TROCAS)) {
    const m = enunciado.match(re);
    if (!m) continue;
    const novo = m[0].replace(re, por);
    return { texto: enunciado.replace(re, por), trocado: novo.trim() || "(palavra retirada)", original: m[0].trim() };
  }
  return null;
}

/** Questões oficiais ligadas a aulas já vistas ou revisadas (sem anuladas). */
export interface QuestaoJogo { id: number; prova: string; materia: string | null; enunciado: string; alternativas: Record<string, string>; gabarito: string }
export async function questoesVistas(): Promise<QuestaoJogo[]> {
  const l = await (await db()).select<(Omit<QuestaoJogo, "alternativas"> & { alternativas: string })[]>(
    `SELECT DISTINCT q.id, q.prova, m.nome AS materia, q.enunciado, q.alternativas, q.gabarito FROM questoes q
     JOIN questao_itens qi ON qi.questao_id = q.id JOIN sm2_estado s ON s.item_id = qi.item_id
     LEFT JOIN materias m ON m.id = q.materia_id
     WHERE s.status = 'revisao' AND q.gabarito IS NOT NULL AND COALESCE(q.anulada, 0) = 0`);
  return l.map((q) => ({ ...q, alternativas: JSON.parse(q.alternativas) }));
}

/** Quem julga? Enunciados vigentes que definem competência, com o órgão escondido. */
export const ORGAOS = ["Supremo Tribunal Federal", "Superior Tribunal de Justiça", "Justiça Federal", "Justiça Estadual", "Justiça do Trabalho", "Justiça Militar", "Justiça Eleitoral", "Tribunal do Júri", "Juizado Especial"];
const RE_ORGAO = /(Justiça Estadual Militar|Justiça Militar Estadual|Supremo Tribunal Federal|Superior Tribunal de Justiça|Justiça Federal|Justiça Comum Estadual|Justiça Estadual|Justiça do Trabalho|Justiça Militar|Justiça Eleitoral|Tribunal do Júri|Juizados? Especia(?:l|is)(?: Cíve(?:l|is)| Crimina(?:l|is))?)/;
export function casoDeCompetencia(enunciado: string): { texto: string; orgao: string } | null {
  if (!/(compet|julgar)/i.test(enunciado)) return null;
  const m = enunciado.match(RE_ORGAO);
  if (!m) return null;
  const bruto = m[1];
  const orgao = /Militar/.test(bruto) ? "Justiça Militar" : /Estadual/.test(bruto) ? "Justiça Estadual" : /Juizado/.test(bruto) ? "Juizado Especial" : bruto;
  return { texto: enunciado.replace(bruto, "▢▢▢▢▢"), orgao };
}

/** Prazos: dispositivos com prazo numérico; o número some e você digita. */
const RE_PRAZO = /(\d{1,3})\s*(\([a-zçãéêíóú\s-]+\)\s*)?(dias|meses|anos|horas)/i;
export function casoDePrazo(texto: string): { texto: string; numero: string; unidade: string } | null {
  const m = texto.match(RE_PRAZO);
  if (!m) return null;
  return { texto: texto.replace(m[0], `▢▢ ${m[3]}`), numero: m[1], unidade: m[3] };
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
