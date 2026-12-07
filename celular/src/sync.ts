// Prumo Celular — sincroniza com o Prumo do PC pela ponte do Google Drive (Apps Script).
export interface ResumoPc {
  data: string; em?: string;
  aula: { id?: number; titulo: string; materia: string; curso: string; aula: number; blocos: number } | null;
  revisoes: ({ id: number; texto: string } | string)[];
  palacio?: { percorrer: { nome: string; pavilhoes: string[]; emObra: boolean }[]; construir: string | null };
  casa?: { id: string; titulo: string; turno: "manha" | "almoco" | "noite"; desde: string; feito: boolean }[];
  cartoes?: { id: number; frente: string; verso: string; aula: string }[];
  contas?: { id: number; nome: string; vencimento: string; valor: string | null }[];
  tarefas: { id: number; titulo: string; data: string | null; minutos: number }[];
  compromissos: { titulo: string; data: string; hora: string | null; local: string | null; duracao?: number }[];
  recebidos: string[]; feitasRecebidas: number[];
}
export interface Entrada { uid: string; texto: string; em: string }
export type Acao = { uid: string; tipo: "bloco"; id: number } | { uid: string; tipo: "revisao"; id: number; lembrou: boolean }
  | { uid: string; tipo: "cartao"; id: number; acertou: boolean }
  | { uid: string; tipo: "casa"; chave: string; op: "fiz" | "desfiz" | "adiar" };
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const L = localStorage;
const ler = <T,>(k: string, padrao: T): T => { try { const v = JSON.parse(L.getItem(k) ?? ""); return v ?? padrao; } catch { return padrao; } };
export const link = () => L.getItem("prumo.sync.link") ?? "";
export const salvarLink = (v: string) => L.setItem("prumo.sync.link", v.trim());
export const linkValido = (u: string) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=.+/.test(u.trim());
export const resumo = () => ler<ResumoPc | null>("prumo.pc", null);
export const pendentes = () => ler<Entrada[]>("prumo.entradas", []);
export const feitas = () => ler<number[]>("prumo.feitas", []);
export const acoes = () => ler<Acao[]>("prumo.acoes", []);
type SemUid<T> = T extends unknown ? Omit<T, "uid"> : never;
export function registrar(a: SemUid<Acao>) {
  L.setItem("prumo.acoes", JSON.stringify([...acoes(), { ...a, uid: uid() }]));
}
/** Blocos já vistos, contando os marcados no celular que o PC ainda não recebeu. */
export const blocosVistos = (pc: ResumoPc) => Math.min(5, (pc.aula?.blocos ?? 0) + acoes().filter((a) => a.tipo === "bloco" && a.id === pc.aula?.id).length);
export const revisaoFeita = (id: number) => acoes().some((a) => a.tipo === "revisao" && a.id === id);

export function anotar(texto: string) {
  const t = texto.trim();
  if (!t) return;
  L.setItem("prumo.entradas", JSON.stringify([...pendentes(), { uid: uid(), texto: t, em: new Date().toISOString() }]));
}
export function marcarFeita(id: number) { L.setItem("prumo.feitas", JSON.stringify([...new Set([...feitas(), id])])); }

/** O que o PC já recebeu sai da fila do celular. */
export function limpar(pc: ResumoPc) {
  const r = new Set(pc.recebidos ?? []), f = new Set(pc.feitasRecebidas ?? []);
  L.setItem("prumo.entradas", JSON.stringify(pendentes().filter((e) => !r.has(e.uid))));
  L.setItem("prumo.feitas", JSON.stringify(feitas().filter((id) => !f.has(id))));
  L.setItem("prumo.acoes", JSON.stringify(acoes().filter((a) => !r.has(a.uid))));
}

/** Lê o Drive, guarda o resumo do PC e manda as anotações e tarefas feitas do celular. */
export async function sincronizar(): Promise<ResumoPc | null> {
  const u = link();
  if (!linkValido(u)) return null;
  let arq;
  try { arq = await (await fetch(u)).json(); L.setItem("prumo.sync.offline", ""); }
  catch (e) { L.setItem("prumo.sync.offline", "1"); throw e; } // sem internet: o app segue com o que já tem guardado
  if (arq.erro) throw new Error(arq.erro);
  if (arq.pc) { L.setItem("prumo.pc", JSON.stringify(arq.pc)); limpar(arq.pc); }
  const k = new URL(u).searchParams.get("k");
  await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ k, parte: "celular", dados: { entradas: pendentes(), feitas: feitas(), acoes: acoes() } }) });
  L.setItem("prumo.sync.ultimo", new Date().toISOString());
  return arq.pc ?? null;
}

export const offline = () => !!L.getItem("prumo.sync.offline");
export const ultimo = () => L.getItem("prumo.sync.ultimo");

/** Casa de hoje já com o que foi marcado aqui e ainda não chegou ao PC. */
export function casaAgora(pc: ResumoPc) {
  const lista = (pc.casa ?? []).map((t) => ({ ...t, adiada: false }));
  for (const a of acoes()) {
    if (a.tipo !== "casa") continue;
    const t = lista.find((x) => x.id === a.chave);
    if (!t) continue;
    if (a.op === "fiz") t.feito = true; else if (a.op === "desfiz") t.feito = false; else t.adiada = true;
  }
  return lista.filter((t) => !t.adiada);
}
