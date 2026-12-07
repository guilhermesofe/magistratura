// Prumo Celular — sincroniza com o Prumo do PC pela ponte do Google Drive (Apps Script).
export interface ResumoPc {
  data: string; em?: string;
  aula: { titulo: string; materia: string; curso: string; aula: number; blocos: number } | null;
  revisoes: string[];
  tarefas: { id: number; titulo: string; data: string | null; minutos: number }[];
  compromissos: { titulo: string; data: string; hora: string | null; local: string | null }[];
  recebidos: string[]; feitasRecebidas: number[];
}
export interface Entrada { uid: string; texto: string; em: string }

const L = localStorage;
const ler = <T,>(k: string, padrao: T): T => { try { const v = JSON.parse(L.getItem(k) ?? ""); return v ?? padrao; } catch { return padrao; } };
export const link = () => L.getItem("prumo.sync.link") ?? "";
export const salvarLink = (v: string) => L.setItem("prumo.sync.link", v.trim());
export const linkValido = (u: string) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=.+/.test(u.trim());
export const resumo = () => ler<ResumoPc | null>("prumo.pc", null);
export const pendentes = () => ler<Entrada[]>("prumo.entradas", []);
export const feitas = () => ler<number[]>("prumo.feitas", []);

export function anotar(texto: string) {
  const t = texto.trim();
  if (!t) return;
  L.setItem("prumo.entradas", JSON.stringify([...pendentes(), { uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, texto: t, em: new Date().toISOString() }]));
}
export function marcarFeita(id: number) { L.setItem("prumo.feitas", JSON.stringify([...new Set([...feitas(), id])])); }

/** O que o PC já recebeu sai da fila do celular. */
export function limpar(pc: ResumoPc) {
  const r = new Set(pc.recebidos ?? []), f = new Set(pc.feitasRecebidas ?? []);
  L.setItem("prumo.entradas", JSON.stringify(pendentes().filter((e) => !r.has(e.uid))));
  L.setItem("prumo.feitas", JSON.stringify(feitas().filter((id) => !f.has(id))));
}

/** Lê o Drive, guarda o resumo do PC e manda as anotações e tarefas feitas do celular. */
export async function sincronizar(): Promise<ResumoPc | null> {
  const u = link();
  if (!linkValido(u)) return null;
  const arq = await (await fetch(u)).json();
  if (arq.erro) throw new Error(arq.erro);
  if (arq.pc) { L.setItem("prumo.pc", JSON.stringify(arq.pc)); limpar(arq.pc); }
  const k = new URL(u).searchParams.get("k");
  await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ k, parte: "celular", dados: { entradas: pendentes(), feitas: feitas() } }) });
  L.setItem("prumo.sync.ultimo", new Date().toISOString());
  return arq.pc ?? null;
}
