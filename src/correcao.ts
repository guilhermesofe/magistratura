// Correção automática (offline) das respostas escritas e orais, no padrão de banca.
// Compara a resposta com o espelho tirado da apostila: pontos-chave (por termos e sinônimos,
// não por palavras idênticas), dispositivos legais e súmulas, estrutura, linguagem e tempo.
// As regras de normalização são as mesmas usadas para gerar o espelho.

const SUF = ["mente", "coes", "cao", "idades", "idade", "ismos", "ismo", "istas", "ista", "ivos", "ivas", "ivo", "iva", "osos", "osas", "oso", "osa", "eiros", "eiras", "eiro", "eira", "ados", "adas", "ado", "ada", "idos", "idas", "ido", "ida", "ancia", "encia", "ais", "al", "es", "s"];
const SIN: Record<string, string> = {"antijuridicidade": "ilicitude", "acusado": "reu", "denunciado": "reu", "magistrado": "juiz", "julgador": "juiz", "supremo": "stf", "excelso": "stf", "pretorio": "stf", "tribunal superior de justica": "stj", "nulidade": "nulo", "invalidade": "nulo", "demandante": "autor", "requerente": "autor", "demandado": "requerido", "legislador": "lei", "normativo": "norma", "prescricional": "prescricao", "decadencial": "decadencia", "consumidor": "consumidor", "administracao publica": "administracao", "poder publico": "administracao", "estado": "estado"};
const STOP = new Set(["a", "ainda", "ali", "ante", "ao", "aos", "apenas", "apos", "aquela", "aquele", "aqui", "art", "as", "assim", "ate", "aula", "bem", "bloco", "br", "cada", "caso", "com", "como", "conforme", "contra", "da", "das", "de", "desde", "dessa", "desse", "desta", "deste", "deve", "deverao", "direito", "do", "dos", "durante", "e", "ela", "elas", "ele", "eles", "em", "entre", "essa", "esse", "esta", "este", "ex", "exemplo", "fato", "foi", "forma", "g7juridico", "ha", "isso", "isto", "ja", "lei", "mais", "mas", "mediante", "mesmo", "muita", "muito", "na", "nao", "nas", "nem", "nessa", "nesse", "nesta", "neste", "no", "nos", "o", "onde", "os", "ou", "outra", "outras", "outro", "outros", "para", "pela", "pelas", "pelo", "pelos", "pode", "podera", "pois", "por", "porque", "quais", "qual", "quando", "que", "sao", "se", "segundo", "seja", "sem", "sendo", "ser", "sera", "seria", "seu", "seus", "sobre", "sua", "suas", "tal", "tambem", "tem", "tema", "ter", "toda", "todas", "todo", "todos", "trata", "um", "uma", "umas", "uns", "vez", "vezes", "www"]);

export const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function radical(w: string): string {
  w = SIN[w] ?? w;
  for (const s of SUF) if (w.endsWith(s) && w.length - s.length >= 4) return w.slice(0, -s.length);
  return w;
}
export function radicais(t: string): Set<string> {
  let n = normalizar(t);
  for (const [de, para] of Object.entries(SIN)) if (de.includes(" ")) n = n.split(de).join(para);
  return new Set((n.match(/[a-z0-9]{3,}/g) ?? []).filter((w) => !STOP.has(w)).map(radical));
}

export interface Ponto { rotulo: string; termos: string[]; peso: number }
export interface Espelho { modo: "escrita" | "oral"; pontos: Ponto[]; refs: string[]; espelho: string }
export interface Avaliacao {
  nota: number;
  maximo: number;
  criterios: { rotulo: string; nota: number; max: number; comentario: string }[];
  atingidos: Ponto[];
  parciais: { ponto: Ponto; faltou: string[] }[];
  ausentes: Ponto[];
  refsCitadas: string[];
  refsFaltantes: string[];
  dicas: string[];
}

/** Um termo conta se aparece igual ou com o mesmo começo (variações: "culpável"/"culpabilidade"). */
function tem(r: Set<string>, termo: string) {
  if (r.has(termo)) return true;
  const base = termo.slice(0, Math.max(5, termo.length - 1));
  for (const x of r) if (x.length >= 5 && (x.startsWith(base) || termo.startsWith(x.slice(0, Math.max(5, x.length - 1))))) return true;
  return false;
}

/** Número do dispositivo (art. 29, Súmula 523, Lei 13.964, Tema 1.199) para comparar citações. */
function chaveRef(r: string) {
  const n = normalizar(r);
  const num = (n.match(/\d+(?:\.\d+)?/) ?? [""])[0].replace(".", "");
  if (/^(stf|stj)$/.test(n.trim())) return n.trim();
  const tipo = n.startsWith("sum") ? "sumula" : n.startsWith("tema") ? "tema" : n.startsWith("lei") ? "lei" : n.startsWith("adi") ? "adi" : n.startsWith("re") ? "re" : "art";
  return `${tipo}:${num}`;
}
function refsDoTexto(t: string) {
  const out = new Set<string>();
  const re = /(art(?:igo)?s?\.?\s*\d+|s[uú]mula\s+(?:vinculante\s+)?(?:n[º°.]?\s*)?\d+|tema\s+(?:n[º°.]?\s*)?\d+(?:\.\d+)?|lei\s+(?:complementar\s+)?(?:n[º°.]?\s*)?\d+(?:\.\d+)?|\bstf\b|\bstj\b|supremo|superior tribunal de justi[cç]a|adi\s*\d+)/gi;
  for (const m of t.matchAll(re)) {
    let k = chaveRef(m[0]);
    if (/supremo/i.test(m[0])) k = "stf";
    if (/superior tribunal/i.test(m[0])) k = "stj";
    out.add(k);
  }
  return out;
}

const MULETAS = /(?<![\p{L}])(né|tipo assim|tipo,|aí|daí|tá|então tipo|sei lá|meio que|veja bem|basicamente|enfim|digamos assim|digamos|vamos dizer assim|ok|beleza|e+h+|é{2,}|a+h+n*|ah+|hum+|hã+|ãh+|uhm+|ééé+)(?![\p{L}])/giu;

/** Muletas e hesitações da fala, com a contagem de cada uma (para o histórico de evolução). */
export function contarMuletas(texto: string): { total: number; por: Record<string, number> } {
  const por: Record<string, number> = {};
  for (const m of texto.matchAll(MULETAS)) {
    const k = m[0].toLowerCase().replace(/(.)\1+/g, "$1$1");
    por[k] = (por[k] ?? 0) + 1;
  }
  return { total: Object.values(por).reduce((a, b) => a + b, 0), por };
}
const INFORMAL = /\b(pra|pro|vc|tb|tbm|blz|beleza|cara)\b/gi;
const CONECTIVOS = /\b(portanto|assim|logo|contudo|todavia|entretanto|ademais|além disso|por outro lado|nesse sentido|dessa forma|em primeiro lugar|por fim|em conclusão|conclui-se|com efeito|isso porque|de acordo com|segundo|nos termos)\b/gi;

/**
 * Avalia a resposta. Escrita: questão de 2,5 (conteúdo 2,0 + exposição 0,5, desconto de até 10% em
 * português, como no edital). Oral: 0 a 10 nos 5 critérios do edital (2 pontos cada).
 * `segundos`: duração da fala (oral) ou de escrita.
 */
export function avaliar(e: Espelho, resposta: string, segundos = 0): Avaliacao {
  const r = radicais(resposta);
  const palavras = (resposta.match(/\S+/g) ?? []).length;
  const atingidos: Ponto[] = [], ausentes: Ponto[] = [];
  const parciais: { ponto: Ponto; faltou: string[] }[] = [];
  let obtido = 0, total = 0;
  for (const p of e.pontos) {
    const achou = p.termos.filter((t) => tem(r, t));
    const frac = achou.length / Math.max(1, p.termos.length);
    total += p.peso;
    if (frac >= 0.6) { atingidos.push(p); obtido += p.peso; }
    else if (frac >= 0.3) { parciais.push({ ponto: p, faltou: p.termos.filter((t) => !achou.includes(t)) }); obtido += p.peso * 0.4; }
    else ausentes.push(p);
  }
  const cobertura = total ? obtido / total : 0;
  const citadas = refsDoTexto(resposta);
  const esperadas = [...new Map(e.refs.map((x) => [chaveRef(x), x])).entries()];
  const refsCitadas = esperadas.filter(([k]) => citadas.has(k)).map(([, v]) => v);
  const refsFaltantes = esperadas.filter(([k]) => !citadas.has(k)).map(([, v]) => v);
  const fracRefs = esperadas.length ? refsCitadas.length / esperadas.length : citadas.size ? 1 : 0;
  const conectivos = (resposta.match(CONECTIVOS) ?? []).length;
  const paragrafos = resposta.split(/\n\s*\n|\n/).filter((p) => p.trim().length > 40).length;
  const contagem = contarMuletas(resposta);
  const muletas = contagem.total;
  const informais = (resposta.match(INFORMAL) ?? []).length;
  const frases = resposta.split(/[.!?]+/).filter((f) => f.trim());
  const fraseLonga = frases.filter((f) => (f.match(/\S+/g) ?? []).length > 55).length;
  const dicas: string[] = [];

  if (e.modo === "escrita") {
    const linhas = Math.ceil(resposta.length / 75);
    // Conteúdo: pontos-chave (80%) + fundamento legal e jurisprudencial (20%)
    const conteudo = Math.min(2, 2 * (0.8 * cobertura + 0.2 * fracRefs));
    let expo = 0.5 * Math.min(1, 0.3 + cobertura);
    if (paragrafos < 3) { expo -= 0.15; dicas.push("Estruture em pelo menos 3 parágrafos: introdução (conceito), desenvolvimento (fundamentos, requisitos, jurisprudência) e conclusão objetiva."); }
    if (conectivos < 2) { expo -= 0.1; dicas.push("Use conectivos que mostrem o raciocínio (\"isso porque\", \"nesse sentido\", \"contudo\", \"portanto\")."); }
    if (linhas < 15) { expo -= 0.15; dicas.push(`Resposta curta (≈${linhas} linhas). Na prova, desenvolva em 20 a 30 linhas.`); }
    if (linhas > 40) { expo -= 0.1; dicas.push(`Resposta longa (≈${linhas} linhas): a banca valoriza síntese; cabem 20 a 30 linhas.`); }
    expo = Math.max(0, expo);
    let pt = 0;
    if (informais) { pt += 0.1; dicas.push("Evite linguagem informal (\"pra\", \"pro\", abreviações)."); }
    if (fraseLonga) { pt += 0.1; dicas.push("Há frases muito longas: quebre em períodos menores, mais claros."); }
    pt = Math.min(0.25, pt);
    const nota = Math.max(0, Math.round((conteudo + expo - pt) * 100) / 100);
    return {
      nota, maximo: 2.5, atingidos, parciais, ausentes, refsCitadas, refsFaltantes, dicas: [...dicasConteudo(cobertura, ausentes, parciais, refsFaltantes), ...dicas],
      criterios: [
        { rotulo: "Conteúdo e desenvolvimento pertinentes ao tema", nota: round(conteudo), max: 2, comentario: `${atingidos.length} de ${e.pontos.length} pontos-chave atingidos${parciais.length ? `, ${parciais.length} parcialmente` : ""}; ${refsCitadas.length} de ${esperadas.length} dispositivos citados.` },
        { rotulo: "Capacidade de exposição", nota: round(expo), max: 0.5, comentario: `${paragrafos} parágrafo(s), ${conectivos} conectivo(s), ≈${linhas} linhas.` },
        { rotulo: "Língua Portuguesa (desconto)", nota: -round(pt), max: 0, comentario: pt ? "Houve desconto por informalidade ou períodos longos." : "Sem desconto." },
      ],
    };
  }

  // Oral
  const minutos = segundos / 60;
  const dominio = 2 * Math.min(1, cobertura / 0.85);
  let raciocinio = 2 * Math.min(1, 0.4 + 0.15 * conectivos);
  if (palavras < 250) { raciocinio *= 0.7; }
  const argumentacao = 2 * Math.min(1, 0.3 + 0.7 * fracRefs + (citadas.has("stf") || citadas.has("stj") ? 0.2 : 0));
  let linguagem = 2;
  linguagem -= Math.min(1, muletas * 0.15);
  linguagem -= Math.min(0.5, informais * 0.15);
  let vernaculo = 2 - Math.min(1, fraseLonga * 0.2 + informais * 0.1);
  if (segundos) {
    if (minutos < 2.5) { raciocinio *= 0.75; dicas.push(`Você falou ${minutos.toFixed(1).replace(".", ",")} min. Para uma pergunta da arguição, o ideal é de 3 a 5 minutos: conceito, fundamento legal, requisitos, jurisprudência e conclusão.`); }
    if (minutos > 6) { linguagem -= 0.3; dicas.push(`Você falou ${minutos.toFixed(1).replace(".", ",")} min. Cada examinador tem até 15 minutos para todas as perguntas: seja mais objetivo (3 a 5 min por pergunta).`); }
  }
  if (muletas) dicas.push(`Vícios de linguagem: ${muletas} nesta resposta (${Object.entries(contagem.por).sort((a, b) => b[1] - a[1]).map(([k, n]) => `"${k}" ${n}×`).join(", ")}). Diante da banca, troque a hesitação por uma pausa curta e silenciosa.`);
  if (conectivos < 2) dicas.push("Encadeie a fala: \"em primeiro lugar…\", \"nesse sentido…\", \"por fim…\". A banca avalia a articulação do raciocínio.");
  // A forma só vale se houver conteúdo: banca não premia fala bonita e vazia.
  const fatorConteudo = Math.min(1, 0.25 + cobertura) * (palavras < 120 ? 0.6 : 1);
  linguagem = Math.max(0, linguagem) * fatorConteudo; vernaculo = Math.max(0, vernaculo) * fatorConteudo; raciocinio *= fatorConteudo;
  if (palavras < 120) dicas.push("Resposta muito curta para uma arguição: desenvolva conceito, requisitos, fundamento e jurisprudência.");
  const crit = [
    { rotulo: "Domínio do conhecimento jurídico", nota: round(dominio), max: 2, comentario: `${atingidos.length} de ${e.pontos.length} pontos-chave atingidos${parciais.length ? `, ${parciais.length} parcialmente` : ""}.` },
    { rotulo: "Adequação da linguagem", nota: round(linguagem), max: 2, comentario: muletas || informais ? "Houve muletas ou informalidade." : "Linguagem adequada." },
    { rotulo: "Articulação do raciocínio", nota: round(raciocinio), max: 2, comentario: `${conectivos} conectivo(s) de encadeamento${segundos ? `, ${minutos.toFixed(1).replace(".", ",")} min de fala` : ""}.` },
    { rotulo: "Capacidade de argumentação", nota: round(argumentacao), max: 2, comentario: `${refsCitadas.length} de ${esperadas.length} dispositivos citados${citadas.has("stf") || citadas.has("stj") ? "; mencionou jurisprudência" : "; não mencionou jurisprudência"}.` },
    { rotulo: "Uso correto do vernáculo", nota: round(vernaculo), max: 2, comentario: fraseLonga ? "Períodos longos demais." : "Sem problemas aparentes." },
  ];
  const nota = Math.round(crit.reduce((s, c) => s + c.nota, 0) * 10) / 10;
  return { nota, maximo: 10, criterios: crit, atingidos, parciais, ausentes, refsCitadas, refsFaltantes, dicas: [...dicasConteudo(cobertura, ausentes, parciais, refsFaltantes), ...dicas] };
}

const round = (n: number) => Math.round(n * 100) / 100;

function dicasConteudo(cobertura: number, ausentes: Ponto[], parciais: { ponto: Ponto }[], refsFaltantes: string[]) {
  const d: string[] = [];
  if (cobertura < 0.5) d.push("A resposta ficou longe do núcleo do tema. Releia o espelho e refaça a resposta amanhã, de memória.");
  if (ausentes.length) d.push(`Faltou abordar ${ausentes.length} ponto(s)-chave (lista abaixo, com o trecho da apostila).`);
  if (parciais.length) d.push(`${parciais.length} ponto(s) foram tocados de leve: faltou desenvolver com os termos técnicos indicados.`);
  if (refsFaltantes.length) d.push(`Cite o fundamento: ${refsFaltantes.slice(0, 5).join(", ")}.`);
  return d;
}
