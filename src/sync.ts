// Prumo — sincronização com o celular pelo Google Drive (ponte em Apps Script: docs/prumo-sync.gs).
// O arquivo tem duas partes: "pc" (o que o PC publica) e "celular" (o que o celular manda para o PC).

export interface ResumoPc {
  data: string;
  aula: { titulo: string; materia: string; curso: string; aula: number; blocos: number } | null;
  revisoes: string[];
  tarefas: { id: number; titulo: string; data: string | null; minutos: number }[];
  compromissos: { titulo: string; data: string; hora: string | null; local: string | null }[];
  /** uids das anotações do celular já recebidas (o celular apaga as dele). */
  recebidos: string[];
  /** ids de tarefas que o celular marcou como feitas e o PC já registrou. */
  feitasRecebidas: number[];
}
export interface ParteCelular { entradas?: { uid: string; texto: string; em: string }[]; feitas?: number[] }
export interface ArquivoSync { pc?: ResumoPc & { em?: string }; celular?: ParteCelular & { em?: string }; erro?: string }

/** O que o PC ainda não recebeu do celular (e a lista atualizada de recebidos, limitada às últimas 300). */
export function novidadesDoCelular(c: ParteCelular | undefined, recebidos: string[], feitasRecebidas: number[]) {
  const ja = new Set(recebidos), jaF = new Set(feitasRecebidas);
  const entradas = (c?.entradas ?? []).filter((e) => e.uid && e.texto?.trim() && !ja.has(e.uid));
  const feitas = [...new Set(c?.feitas ?? [])].filter((id) => Number.isInteger(id) && !jaF.has(id));
  return {
    entradas, feitas,
    recebidos: [...recebidos, ...entradas.map((e) => e.uid)].slice(-300),
    feitasRecebidas: [...feitasRecebidas, ...feitas].slice(-300),
  };
}

/** Só aceita a ponte do Google (Apps Script) com a senha no link. */
export const linkValido = (u: string) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=.+/.test(u.trim());
