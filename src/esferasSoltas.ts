// As esferas de cada sala: as que o usuário põe pelo botão de categorias e as que já vêm ao lado de uma obra (esferas.json), que ele também arrasta, renomeia e tira.
import type { BalaoDaEsfera, Esfera } from "./esferas";
/** p: o meio da esfera, nas medidas da sala; r: raio (m). */
export interface EsferaSolta { id: string; s: Esfera["simbolo"]; t: string; itens?: string[]; /** balões presos a ela */ b?: BalaoDaEsfera[]; p: [number, number, number]; r: number; /** tamanho das letras e o raio com que foram medidas (esferas.ts) */ le?: number; rl?: number; /** a que já veio com a obra e ninguém mexeu: altura do meio até o chão */ alt?: number; /** 1: a que veio com a obra foi tirada */ x?: 1 }
/** Guardadas pelo nome fixo da sala, como os mapas mentais. */
export type EsferasPorSala = Record<string, EsferaSolta[]>;
/** curto: o nome dentro do menu, quando o do grupo já diz o resto. */
export interface Categoria { s: Esfera["simbolo"]; nome: string; curto?: string; /** o que ela abrange, em letra pequena no menu */ detalhe?: string }
/** As categorias do botão, por grupo (o menu mostra os grupos; passar o mouse mostra as opções). Categoria nova: entra no grupo dela (com a figura em public/galerias/esferas/<simbolo>.webp). */
export const GRUPOS: { nome: string; itens: Categoria[]; /** já no menu, à espera do símbolo que o usuário vai dizer */ faltam?: string[] }[] = [ // nomes, ordem e opções ditados pelo usuário (27/12)
  { nome: "Quanto ao critério de definição", itens: [{ s: "materia", nome: "Sentido material" }, { s: "vaso", nome: "Sentido formal" }] },
  { nome: "Quanto ao polo da relação", itens: [{ s: "motor", nome: "Sentido objetivo" }, { s: "alma", nome: "Sentido subjetivo" }] },
  { nome: "Quanto à extensão do conceito", itens: [{ s: "armilar", nome: "Sentido amplo (lato sensu)" }, { s: "funil", nome: "Sentido estrito (stricto sensu)" }] },
  { nome: "Quanto aos destinatários", itens: [{ s: "geral", nome: "Geral (destinatários indeterminados)", curto: "Geral", detalhe: "alcança a todos" }, { s: "individual", nome: "Individual (destinatário determinado)", curto: "Individual", detalhe: "alvo específico" }] },
  { nome: "Quanto ao fato regulado", itens: [{ s: "abstrato", nome: "Sentido abstrato" }, { s: "concreto", nome: "Sentido concreto" }] },
  { nome: "Quanto à imperatividade", itens: [{ s: "cogente", nome: "Cogente (ordem pública)", curto: "Cogente", detalhe: "ninguém afasta" }, { s: "dispositiva", nome: "Dispositiva (supletiva)", curto: "Dispositiva", detalhe: "vale no silêncio" }] },
  { nome: "Grau de Liberdade do Agente", itens: [{ s: "vinculado", nome: "Ato vinculado" }, { s: "discricionario", nome: "Ato discricionário" }] },
  { nome: "Planos (Escada Ponteana)", itens: [{ s: "existencia", nome: "Plano da existência", curto: "Existência" }, { s: "validade", nome: "Plano da validade", curto: "Validade" }, { s: "eficacia", nome: "Plano da eficácia", curto: "Eficácia" }] },
  { nome: "Efeitos Temporais & Prazos", itens: [{ s: "extunc", nome: "Efeitos ex tunc", curto: "Ex tunc" }, { s: "exnunc", nome: "Efeitos ex nunc", curto: "Ex nunc" }, { s: "modulacao", nome: "Modulação dos efeitos", curto: "Pro futuro (modulação)" }, { s: "ampulheta", nome: "Prazo" }] },
  { nome: "Hermenêutica & Jurisprudência", itens: [{ s: "interpretacao", nome: "Hermenêutica", detalhe: "métodos, alcance, integração" }, { s: "dama", nome: "Jurisprudência", detalhe: "súmulas, precedentes" }] },
];
export const CATEGORIAS: Categoria[] = GRUPOS.flatMap((g) => g.itens);
/** Nomes que mudaram: a esfera posta antes, com o nome que veio do botão, passa a mostrar o novo. */
const NOVO_NOME: Record<string, string> = { "Sentido lato": "Sentido amplo (lato sensu)", "Sentido estrito": "Sentido estrito (stricto sensu)", Abstrato: "Sentido abstrato", Concreto: "Sentido concreto" };
export const RAIOS = [0.16, 0.22, 0.3, 0.36, 0.44, 0.54, 0.66, 0.8, 1];
export const LETRAS = [0.8, 1, 1.25, 1.55, 1.9, 2.4];
/** Muda só a esfera: a letra fica do tamanho em que estava. */
export const comRaio = (e: EsferaSolta, r: number): EsferaSolta => ({ ...e, r, rl: e.rl ?? e.r });
/** As que já vêm na sala, por estilo dela. Estas ficavam em volta de "A Condição Humana", tirada a pedido do usuário (27/12): continuam no mesmo lugar e com o mesmo id, para não perder o que ele mudou nelas nem os números presos nelas. */
export const DA_SALA: Record<string, EsferaSolta[]> = { incidencia: [
  { id: "galerias/tributario-2#100/0", s: "escudo", t: "Exclui multa e juros · art. 100", p: [6.66, 2.7, -10.75], r: 0.34, alt: 2.7 },
  { id: "galerias/tributario-2#100/1", s: "ampulheta", t: "30 dias · art. 103, II", p: [6.66, 1.5, -10.3], r: 0.36, alt: 1.5 },
  { id: "galerias/tributario-2#100/2", s: "escada", t: "Integração · art. 108", itens: ["Analogia", "Princ. tributários", "Princ. públicos", "Equidade"], p: [6.66, 1.55, -5.8], r: 0.44, alt: 1.55 },
  { id: "galerias/tributario-2#100/3", s: "balanca", t: "In dubio pro reo · art. 112", p: [6.66, 2.9, -5.85], r: 0.38, alt: 2.9 },
  { id: "galerias/tributario-2#100/4", s: "interpretacao", t: "Literal · art. 111", p: [6.66, 2.3, -4.3], r: 0.46, alt: 2.3 },
] };
/** Nome da esfera entre as obras: é por ele que os números e as setas se prendem nela. */
export const chaveDaEsfera = (id: string) => `esfera#${id}`;
/** As da obra, com o que o usuário mudou nelas, e as dele. */
export function esferasDaSala(daObra: EsferaSolta[], minhas: EsferaSolta[] = []): EsferaSolta[] {
  const m = new Map(minhas.map((e) => [e.id, e])), l = daObra.map((e) => m.get(e.id) ?? e), ja = new Set(l.map((e) => e.id));
  return [...l, ...minhas.filter((e) => !ja.has(e.id) && !daObraId(e.id))].filter((e) => !e.x).map((e) => (NOVO_NOME[e.t] ? { ...e, t: NOVO_NOME[e.t] } : e));
}
const daObraId = (id: string) => id.includes("#"); // "galeria#obra/0": a obra dela ainda não chegou (ou saiu da sala)
/** Troca (ou põe) uma esfera; null tira. A que veio com a obra fica marcada como tirada, senão voltaria. */
export function comEsfera(m: EsferasPorSala, sala: string, id: string, e: EsferaSolta | null): EsferasPorSala {
  const l = m[sala] ?? [], fica = e ?? (daObraId(id) ? { id, s: "escudo" as const, t: "", p: [0, 0, 0] as [number, number, number], r: 0.3, x: 1 as const } : null);
  const novo = l.some((q) => q.id === id) ? l.flatMap((q) => (q.id === id ? (fica ? [fica] : []) : [q])) : fica ? [...l, fica] : l, { [sala]: _s, ...r } = m; return novo.length ? { ...r, [sala]: novo } : r;
}
