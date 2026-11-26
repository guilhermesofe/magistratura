// Correção da sentença no próprio computador, item por item:
// 1) o espelho oficial da banca, quando existe (cada item com o peso da banca);
// 2) sem espelho, as questões que o próprio caso põe (pedidos, preliminares, teses, crimes imputados);
// 3) os critérios de correção das bancas: estrutura (roteiro), fundamentação (artigos e precedentes) e linguagem.
import { contarMuletas, normalizar, radicais } from "./correcao";
import { conferir, type TipoSentenca } from "./sentenca";

export interface ItemCorrecao { rotulo: string; termos: string[]; peso: number; origem: "espelho" | "caso" }
export interface ResultadoItem { item: ItemCorrecao; achados: string[]; faltaram: string[]; situacao: "ok" | "parcial" | "ausente"; obtido: number }
export interface Correcao {
  nota: number;
  criterios: { rotulo: string; nota: number; max: number; comentario: string }[];
  itens: ResultadoItem[];
  refsEsperadas: string[];
  refsFaltantes: string[];
  avisos: string[];
  baseadoEmEspelho: boolean;
}

// Palavras que aparecem em quase toda sentença e não identificam o ponto
const GENERICAS = new Set(["autor", "autora", "reu", "re", "acao", "pedido", "pedid", "juiz", "juizo", "sentenc", "process", "processual", "part", "candidat",
  "dever", "devera", "deve", "cabe", "caber", "caso", "autos", "fato", "fatos", "direit", "tese", "prova", "provas", "decisao", "defes", "alegaco", "alegou",
  "julgament", "fundament", "dispositiv", "analis", "consider", "admissivel", "respost", "item", "itens", "relator", "demand", "requer", "requerid", "requerent"]);

// Palavras de ligação e de narração ("alega", "adiante", "seguintes") que não dizem qual é o ponto jurídico
const DISCURSO = new Set(["alega", "alegou", "aduz", "aduziu", "sustenta", "sustentou", "argui", "arguiu", "refuta", "refutou", "afirma", "afirmou",
  "pede", "pediu", "requer", "requereu", "citada", "citado", "intimada", "intimado", "adiante", "assim", "ainda", "alem", "seguintes", "seguinte",
  "primeiramente", "preliminarmente", "posteriormente", "todavia", "contudo", "outrossim", "ademais", "modo", "todo", "toda", "qual", "quais", "cujo",
  "seria", "seriam", "teria", "teriam", "hipotese", "prever", "previa", "daqueles", "daquelas", "aqueles", "aquelas", "esta", "este", "isso", "isto",
  "entao", "apenas", "somente", "tambem", "sendo", "tendo", "havendo", "viessem", "vieram", "antes", "depois", "conclusao", "especie", "forma", "maneira"]);
const VERBO = /(ou|aram|eram|iram|aria|eria|iria|ariam|eriam|iriam|ando|endo|indo|asse|esse|isse|assem|essem|issem|ava|avam|ia|iam)$/;

/** Termos mais característicos de um trecho (substantivos e adjetivos raros no documento), para reconhecer o ponto na resposta. */
function termosDe(trecho: string, df: Map<string, number>, n: number, max = 6): string[] {
  const idf = (r: string) => Math.log((n + 1) / (1 + (df.get(r) ?? 0)));
  const palavras = (normalizar(trecho).match(/[a-z]{4,}/g) ?? []).filter((w) => !DISCURSO.has(w) && !(VERBO.test(w) && w.length < 11));
  const rad = [...new Set(palavras.flatMap((w) => [...radicais(w)]))];
  return rad.filter((r) => r.length >= 4 && !GENERICAS.has(r) && !/^\d+$/.test(r))
    .sort((a, b) => idf(b) - idf(a))
    .slice(0, max);
}

function frequencias(trechos: string[]) {
  const df = new Map<string, number>();
  for (const t of trechos) for (const r of radicais(t)) df.set(r, (df.get(r) ?? 0) + 1);
  return df;
}

/** Itens do espelho oficial: um por parágrafo com conteúdo; o peso é o maior valor da escala do item (0,50; 1,00…). */
export function itensDoEspelho(espelho: string): ItemCorrecao[] {
  const blocos = espelho.split(/\n\s*\n|\n(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ][^\n]{0,80}\n)/)
    .map((b) => b.replace(/\s+/g, " ").trim())
    .filter((b) => b.length >= 60 && !/^(Concurso|Conferência|Espelho|Disciplina|Gabarito|Itens|Prova de Senten)/i.test(b));
  const df = frequencias(blocos);
  return blocos.map((b) => {
    const valores = [...b.matchAll(/\b(\d)[.,](\d{2})\b/g)].map((m) => Number(`${m[1]}.${m[2]}`)).filter((v) => v > 0 && v <= 5);
    const limpo = b.replace(/\b\d[.,]\d{2}\b/g, "").replace(/\s+/g, " ").trim();
    return { rotulo: limpo.length > 180 ? `${limpo.slice(0, 177)}…` : limpo, termos: termosDe(limpo, df, blocos.length), peso: valores.length ? Math.max(...valores) : 1, origem: "espelho" as const };
  }).filter((i) => i.termos.length >= 3);
}

/** Sem espelho: cada frase do caso que traz um pedido, uma preliminar, uma tese ou uma imputação vira um ponto a enfrentar. */
export function itensDoCaso(enunciado: string, tipo: TipoSentenca): ItemCorrecao[] {
  const frases = enunciado.replace(/\s+/g, " ").split(/(?<=[.;])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ(])/).filter((f) => f.length > 40);
  const gatilho = tipo === "civel"
    ? /\b(alega|alegou|sustenta|sustentou|aduz|requer|requereu|pede|pediu|pleite|postula|argui|arguiu|suscit|impugn|preliminar|prescri|decaden|reconvenc|contest|denuncia[cç][aã]o da lide|chamamento|tutela|danos? mora|lucros cessantes|nulidade|abusiv)/i
    : /\b(denunciad|imput|capitulad|art\. ?\d+.*\b(CP|C[oó]digo Penal|Lei)|alega|sustenta|requer|pede|pleite|preliminar|nulidade|prescri|absolvi|desclassific|leg[ií]tima defesa|confess|retrat|reconhec|qualificad|majorante|tentativa|reincid|antecedente|pris[aã]o)/i;
  const escolhidas = frases.filter((f) => gatilho.test(f) && !/^(Importante|Não se identifique|Com base na situação|Considere|A resposta deve|Ao texto que contenha|Ainda que entenda|Resolva|Profira|Elabore|Redija)/i.test(f));
  const df = frequencias(frases);
  const vistos = new Set<string>();
  const out: ItemCorrecao[] = [];
  for (const f of escolhidas) {
    const termos = termosDe(f, df, frases.length, 5);
    const chave = termos.slice(0, 3).join("|");
    if (termos.length < 3 || vistos.has(chave)) continue;
    vistos.add(chave);
    out.push({ rotulo: f.length > 180 ? `${f.slice(0, 177)}…` : f, termos, peso: 1, origem: "caso" });
    if (out.length >= 24) break;
  }
  return out;
}

/** Artigos, súmulas e temas citados num texto (para comparar o que se esperava com o que foi citado). */
export function referencias(texto: string): string[] {
  const out = new Set<string>();
  for (const m of texto.matchAll(/\bart(?:igo)?s?\.?\s*(\d+(?:-[A-Z])?)(?:[^.;\n]{0,25}?\b(CPP|CPC|CDC|CTN|CP|CC|CF|ECA|Lei\s*(?:n[º°.]?\s*)?[\d.]+))?/gi))
    if (m[2]) out.add(`art. ${m[1]} ${m[2].replace(/\s+/g, " ").replace(/n[º°.]\s*/i, "")}`);
  for (const m of texto.matchAll(/\bs[úu]mula\s+(?:vinculante\s+)?(?:n[º°.]?\s*)?(\d+)/gi)) out.add(`Súmula ${m[1]}`);
  for (const m of texto.matchAll(/\btema\s+(?:n[º°.]?\s*)?(\d[\d.]*)/gi)) out.add(`Tema ${m[1].replace(".", "")}`);
  return [...out];
}

const chave = (r: string) => normalizar(r).replace(/\s+/g, " ").replace(/^art\. (\d+\S*) .*?(cpc|cpp|cp|cc|cdc|cf|eca|ctn|lei [\d.]+)$/, "art $1 $2");

/** Um termo conta se aparece igual ou com o mesmo começo (variações de gênero, número e derivação). */
function tem(r: Set<string>, termo: string) {
  if (r.has(termo)) return true;
  const base = termo.slice(0, Math.max(4, termo.length - 1));
  for (const x of r) if (x.length >= 4 && (x.startsWith(base) || termo.startsWith(x.slice(0, Math.max(4, x.length - 1))))) return true;
  return false;
}

/**
 * Nota de 0 a 10, como nas provas de sentença:
 * conteúdo (espelho ou pontos do caso) 6, estrutura 2, fundamentação 1, linguagem 1.
 * Identificação fora do lugar zera a prova.
 */
export function corrigirSentenca(caso: { enunciado: string; espelho: string | null; tipo: TipoSentenca }, texto: string): Correcao {
  const r = radicais(texto);
  const itensEspelho = caso.espelho ? itensDoEspelho(caso.espelho) : [];
  const baseadoEmEspelho = itensEspelho.length >= 3;
  const itens = baseadoEmEspelho ? itensEspelho : itensDoCaso(caso.enunciado, caso.tipo);
  const resultados: ResultadoItem[] = itens.map((item) => {
    const achados = item.termos.filter((t) => tem(r, t));
    const frac = achados.length / item.termos.length;
    const situacao = frac >= 0.6 ? "ok" : frac >= 0.34 ? "parcial" : "ausente";
    return { item, achados, faltaram: item.termos.filter((t) => !achados.includes(t)), situacao, obtido: item.peso * (situacao === "ok" ? 1 : situacao === "parcial" ? 0.4 : 0) };
  });
  const pesoTotal = itens.reduce((s, i) => s + i.peso, 0) || 1;
  const conteudo = 6 * resultados.reduce((s, x) => s + x.obtido, 0) / pesoTotal;

  const roteiro = conferir(texto, caso.tipo);
  const estrutura = 2 * roteiro.filter((x) => x.ok).length / roteiro.length;

  const esperadas = referencias(baseadoEmEspelho ? caso.espelho! : caso.enunciado);
  const citadas = new Set(referencias(texto).map(chave));
  const refsFaltantes = esperadas.filter((e) => !citadas.has(chave(e)));
  const precedentes = /\b(stf|stj|s[uú]mula|tema \d|repercuss[aã]o geral|repetitivo)\b/i.test(texto);
  const fundamentacao = Math.min(1, (esperadas.length ? 0.7 * (esperadas.length - refsFaltantes.length) / esperadas.length : 0.7 * Math.min(1, citadas.size / 4)) + (precedentes ? 0.3 : 0));

  const avisos: string[] = [];
  let linguagem = 1;
  const muletas = contarMuletas(texto).total;
  if (muletas > 3) { linguagem -= 0.25; avisos.push(`${muletas} vícios de linguagem (muletas). Prefira frases diretas.`); }
  if (/\b(pra|pro|vc|tb|tbm)\b/i.test(texto)) { linguagem -= 0.25; avisos.push("Linguagem informal: escreva por extenso."); }
  if (/salvo melhor ju[ií]zo|parece-me|ao que parece|talvez/i.test(texto)) { linguagem -= 0.2; avisos.push("Expressões de dúvida: o juiz decide (“salvo melhor juízo”, “parece”)."); }
  const longas = texto.split(/[.!?]+/).filter((f) => (f.match(/\S+/g) ?? []).length > 60).length;
  if (longas) { linguagem -= Math.min(0.3, 0.1 * longas); avisos.push(`${longas} frase(s) com mais de 60 palavras: divida em frases curtas.`); }
  linguagem = Math.max(0, linguagem);

  let nota = conteudo + estrutura + fundamentacao + linguagem;
  const fim = texto.trim().split("\n").slice(-3).join(" ");
  if (/\b(assinado|atenciosamente)\b/i.test(fim) || (/juiz/i.test(fim) && !/juiz(a)? de direito substitut[oa]|juiz(a)? substitut[oa]|juiz(a)? federal substitut[oa]/i.test(fim))) {
    avisos.unshift("Atenção: a assinatura deve ser só “Juiz de Direito Substituto”. Qualquer identificação zera a prova.");
  }
  if (texto.length < 1500) avisos.push(`Texto curto (${Math.round(texto.length / 70)} linhas): uma sentença de prova costuma ter de 120 a 250 linhas.`);
  nota = Math.round(Math.min(10, nota) * 100) / 100;

  const ausentes = resultados.filter((x) => x.situacao === "ausente").length;
  return {
    nota,
    criterios: [
      { rotulo: baseadoEmEspelho ? "Conteúdo (espelho oficial da banca)" : "Conteúdo (questões do caso)", nota: conteudo, max: 6,
        comentario: `${resultados.filter((x) => x.situacao === "ok").length} de ${resultados.length} pontos completos, ${resultados.filter((x) => x.situacao === "parcial").length} parciais, ${ausentes} ausentes.` },
      { rotulo: "Estrutura (roteiro da sentença)", nota: estrutura, max: 2, comentario: `${roteiro.filter((x) => x.ok).length} de ${roteiro.length} partes do roteiro enfrentadas.` },
      { rotulo: "Fundamentação (artigos e precedentes)", nota: fundamentacao, max: 1,
        comentario: esperadas.length ? `${esperadas.length - refsFaltantes.length} de ${esperadas.length} dispositivos esperados citados${precedentes ? "; usou precedentes" : "; nenhum precedente citado"}.` : `${citadas.size} dispositivos citados${precedentes ? " e precedentes" : ""}.` },
      { rotulo: "Linguagem e técnica", nota: linguagem, max: 1, comentario: avisos.length ? "Veja os avisos." : "Sem problemas de linguagem detectados." },
    ],
    itens: resultados,
    refsEsperadas: esperadas,
    refsFaltantes,
    avisos,
    baseadoEmEspelho,
  };
}
