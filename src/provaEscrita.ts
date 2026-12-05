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

// Radical: as 5 primeiras letras. Assim "limitação", "limitar" e "limitado" contam como a mesma ideia.
const raiz = (p: string) => (/^\d/.test(p) ? p : p.slice(0, 5));

export interface Cobertura { pct: number; faltam: string[] }
/** Quanto do ponto do espelho aparece no texto e quais palavras-chave faltaram. Números (artigos, anos, súmulas) contam em dobro. */
export function cobertura(texto: string, ponto: string): Cobertura {
  const t = new Set(palavras(texto).map(raiz));
  const original = new Map((ponto.match(/[\p{L}\d]{3,}/gu) ?? []).map((w) => [palavras(w)[0], w]));
  const k = [...new Map(palavras(ponto).map((p) => [raiz(p), original.get(p) ?? p])).entries()];
  if (!k.length) return { pct: 0, faltam: [] };
  let peso = 0, achou = 0; const faltam: string[] = [];
  for (const [r, p] of k) {
    const w = /^\d/.test(r) ? 2 : 1; peso += w;
    if (t.has(r)) achou += w; else faltam.push(p);
  }
  return { pct: achou / peso, faltam };
}

/** Sugestão (você confirma): conta como abordado só com 60% das ideias-chave do ponto. */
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
