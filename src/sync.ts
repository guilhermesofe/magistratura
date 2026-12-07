// Prumo — sincronização com o celular pelo Google Drive (ponte em Apps Script: docs/prumo-sync.gs).
// O arquivo tem duas partes: "pc" (o que o PC publica) e "celular" (o que o celular manda para o PC).

export interface ResumoPc {
  data: string;
  aula: { id: number; titulo: string; materia: string; curso: string; aula: number; blocos: number } | null;
  /** Revisões do ciclo de hoje (id da aula para o celular marcar). */
  revisoes: { id: number; texto: string }[];
  /** Flashcards para treinar no celular (os mais errados e os nunca treinados primeiro). */
  cartoes: { id: number; frente: string; verso: string; aula: string }[];
  /** Palácio da memória (20h45): galerias para percorrer hoje (as das aulas da revisão) e a que está em obra. */
  palacio?: { percorrer: { nome: string; pavilhoes: string[]; emObra: boolean }[]; construir: string | null };
  /** Casa hoje: pendentes (com a data de quando venceu) e as já feitas hoje. */
  casa: { id: string; titulo: string; turno: "manha" | "almoco" | "noite"; desde: string; feito: boolean }[];
  /** Contas a vencer nos próximos 14 dias (para os avisos do celular). */
  contas: { id: number; nome: string; vencimento: string; valor: string | null }[];
  tarefas: { id: number; titulo: string; data: string | null; minutos: number }[];
  compromissos: { titulo: string; data: string; hora: string | null; local: string | null; duracao?: number }[];
  /** uids das anotações do celular já recebidas (o celular apaga as dele). */
  recebidos: string[];
  /** ids de tarefas que o celular marcou como feitas e o PC já registrou. */
  feitasRecebidas: number[];
}
/** Ações feitas no celular: bloco da aula assistido, revisão feita (lembrou bem ou não). */
export type Acao = { uid: string; tipo: "bloco"; id: number } | { uid: string; tipo: "revisao"; id: number; lembrou: boolean }
  | { uid: string; tipo: "cartao"; id: number; acertou: boolean }
  | { uid: string; tipo: "casa"; chave: string; op: "fiz" | "desfiz" | "adiar" };
export interface ParteCelular { entradas?: { uid: string; texto: string; em: string }[]; feitas?: number[]; acoes?: Acao[] }
export interface ArquivoSync { pc?: ResumoPc & { em?: string }; celular?: ParteCelular & { em?: string }; erro?: string }

/** O que o PC ainda não recebeu do celular (e a lista atualizada de recebidos, limitada às últimas 300). */
export function novidadesDoCelular(c: ParteCelular | undefined, recebidos: string[], feitasRecebidas: number[]) {
  const ja = new Set(recebidos), jaF = new Set(feitasRecebidas);
  const entradas = (c?.entradas ?? []).filter((e) => e.uid && e.texto?.trim() && !ja.has(e.uid));
  const feitas = [...new Set(c?.feitas ?? [])].filter((id) => Number.isInteger(id) && !jaF.has(id));
  const acoes = (c?.acoes ?? []).filter((a) => a.uid && !ja.has(a.uid) &&
    (a.tipo === "casa" ? typeof a.chave === "string" : ["bloco", "revisao", "cartao"].includes(a.tipo) && Number.isInteger(a.id)));
  return {
    entradas, feitas, acoes,
    recebidos: [...recebidos, ...entradas.map((e) => e.uid), ...acoes.map((a) => a.uid)].slice(-300),
    feitasRecebidas: [...feitasRecebidas, ...feitas].slice(-300),
  };
}

/** Só aceita a ponte do Google (Apps Script) com a senha no link. */
export const linkValido = (u: string) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=.+/.test(u.trim());

/** "Aula 01 · Constitucionalismo" → "Constitucionalismo" (o número da aula já aparece ao lado). */
export const semNumeroDaAula = (t: string) => t.replace(/^\s*aula\s*\d+\s*[·:.\-–—]\s*/i, "").trim();
