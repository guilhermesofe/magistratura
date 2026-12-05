import type { ItemObra } from "./roteiros";

export interface Questao { topico: string; espelho: string[] }

/** Tópicos com pelo menos 2 subtópicos viram questões discursivas; os subtópicos são o espelho de correção. */
export function questoesDoRoteiro(itens: ItemObra[]): Questao[] {
  const grupos = new Map<string, string[]>();
  for (const i of itens) {
    if (i.item === i.topico) continue;
    grupos.set(i.topico, [...(grupos.get(i.topico) ?? []), i.item]);
  }
  return [...grupos].filter(([, e]) => e.length >= 2).map(([topico, espelho]) => ({ topico: topico.replace(/^\d+\.\s*/, ""), espelho }));
}

const PARADAS = new Set("a o e de da do das dos em no na nos nas um uma para por com sem que se ao à às os as ou é são art arts cf cc cpc lei".split(" "));
const palavras = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().match(/[a-z0-9]{3,}/g)?.filter((p) => !PARADAS.has(p)) ?? [];

/** Formas diferentes de dizer a mesma coisa em provas: viram um só termo antes de comparar. */
const SINONIMOS: [RegExp, string][] = [
  [/\b(?:iuris tantum|juris tantum|admite prova em contr[aá]rio)\b/gi, "relativa"],
  [/\b(?:iuris et de iure|juris et de jure|n[aã]o admite prova em contr[aá]rio)\b/gi, "absoluta"],
  [/\bsupremo tribunal federal\b|\bsupremo\b/gi, "stf"],
  [/\bsuperior tribunal de justi[cç]a\b/gi, "stj"],
  [/\bc[oó]digo civil\b/gi, "cc"],
  [/\bc[oó]digo de processo civil\b/gi, "cpc"],
  [/\bc[oó]digo penal\b/gi, "cp"],
  [/\b(?:constitui[cç][aã]o federal|carta magna|carta de 1988|constitui[cç][aã]o de 1988|cf\/88)\b/gi, "cf"],
  [/\bconcebido(?:s)? e n[aã]o nascido(?:s)?\b/gi, "nascituro"],
  [/\bestatuto da crian[cç]a e do adolescente\b/gi, "eca"],
  [/\bconselho da justi[cç]a federal\b/gi, "cjf"],
  [/\brecurso especial\b/gi, "resp"],
  [/\brecurso extraordin[aá]rio\b/gi, "re"],
  [/\bparágrafo único\b|\bpar[aá]grafo [uú]nico\b/gi, "p.u."],
  [/\bmortes? simult[aâ]neas?\b/gi, "comoriencia"],
  [/\bgera[cç](?:[aã]o|[oõ]es)\b/gi, "dimensao"],
  [/\bprimeira\b/gi, "1ª"], [/\bsegunda\b/gi, "2ª"], [/\bterceira\b/gi, "3ª"],
  [/\bdeveres?\b/gi, "obrigacao"],
];
/** Número de processo (REsp 931.556/RS, ADI 4.277…) não precisa decorar: fica só a sigla. */
const semNumeroDeProcesso = (s: string) => s.replace(/\b(REsp|RE|AgRg|AgInt|EREsp|ADI|ADPF|ADC|ADO|HC|RHC|MS|RMS|Rcl|AI|ARE|MI|Pet|Inq|AP)\s*(?:n[ºo.]*\s*)?\d[\d.]*(?:\/[A-Z]{2})?/g, "$1");
const canon = (s: string) => SINONIMOS.reduce((t, [re, v]) => t.replace(re, ` ${v} `), semNumeroDeProcesso(s));

// Radical: as 5 primeiras letras. Assim "limitação", "limitar" e "limitado" contam como a mesma ideia.
const raiz = (p: string) => (/^\d/.test(p) ? p : p.slice(0, 5));

export interface Cobertura { pct: number; faltam: string[] }
/** Quanto do ponto do espelho aparece no texto e quais palavras-chave faltaram. Números (artigos, anos, súmulas) contam em dobro. */
export function cobertura(texto: string, ponto: string): Cobertura {
  // Lista de autores: citar dois (ou o único) já basta
  const autores = ponto.match(/^\s*autor(?:es)?\s*:\s*(.+)$/i);
  if (autores) {
    const nomes = autores[1].split(/[,;]|\se\s/).map((n) => n.trim()).filter(Boolean);
    const citados = nomes.filter((n) => palavras(texto).includes(palavras(n).pop() ?? "§"));
    const precisa = Math.min(2, nomes.length);
    return { pct: Math.min(1, citados.length / precisa), faltam: citados.length >= precisa ? [] : nomes.filter((n) => !citados.includes(n)).slice(0, 4) };
  }
  const t = new Set(palavras(canon(texto)).map(raiz));
  const pc = canon(ponto);
  const original = new Map((pc.match(/[\p{L}\d]{3,}/gu) ?? []).map((w) => [palavras(w)[0], w]));
  const k = [...new Map(palavras(pc).map((p) => [raiz(p), original.get(p) ?? p])).entries()];
  if (!k.length) return { pct: 0, faltam: [] };
  let peso = 0, achou = 0; const faltam: string[] = [];
  for (const [r, p] of k) {
    const w = /^\d/.test(r) ? 2 : 1; peso += w;
    if (t.has(r)) achou += w; else faltam.push(p);
  }
  return { pct: achou / peso, faltam };
}

/** Sugestão (você confirma): conta como abordado só com 60% das ideias-chave do ponto. */
/** "não é absoluta" quando o espelho diz "absoluta": o termo aparece, mas negado. Devolve o trecho como você escreveu. */
export function contradiz(texto: string, ponto: string): string | null {
  if (/\bn[aã]o\b/i.test(ponto)) return null;
  const k = new Set(palavras(canon(ponto)).map(raiz));
  const re = /(?<![\p{L}])(?:não|nao|nunca|jamais|nem)\s+(?:(?:é|e|são|foi|será|há|se|lhe|o|a|os|as|mais)\s+){0,2}([\p{L}\d]{3,})/giu;
  for (const m of texto.matchAll(re)) {
    const w = palavras(m[1])[0];
    if (w && k.has(raiz(w))) return m[0];
  }
  return null;
}

export const pareceAbordado = (texto: string, ponto: string) => cobertura(texto, ponto).pct >= 0.6;

export const contarPalavras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
export const notaDe = (marcados: number, total: number, desconto = 0) => (total ? Math.max(0, Math.round((marcados / total) * 100 - desconto * 10) / 10) : 0);
export const estrelasDe = (nota: number) => (nota >= 8 ? 3 : nota >= 5 ? 2 : 1);

/** Tema que foi mal na prova escrita volta em 7 dias (reaprendizagem sucessiva). */
export interface Volta { materia: string; curso: string; aula: number; topico: string; data: string }
export const NOTA_VOLTA = 6;
export function somarDias(iso: string, dias: number) {
  const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}
export function agendarVolta(lista: Volta[], v: Omit<Volta, "data">, nota: number, hoje: string): Volta[] {
  const resto = lista.filter((x) => !(x.materia === v.materia && x.curso === v.curso && x.aula === v.aula && x.topico === v.topico));
  return nota < NOTA_VOLTA ? [...resto, { ...v, data: somarDias(hoje, 7) }] : resto;
}
export const vencidas = (lista: Volta[], hoje: string) => lista.filter((v) => v.data <= hoje);
