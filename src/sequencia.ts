/** O dia como uma fila: UMA coisa de cada vez; terminou, aparece a próxima. Sem relógio. Quem arruma a ordem é o usuário. */
export interface PassoDoDia { id: string; titulo: string; on: boolean }
export interface FeitoDoDia { feitos: string[]; pulados: string[] }
export const VAZIO: FeitoDoDia = { feitos: [], pulados: [] };

/** A fila de fábrica (a mesma rotina que já existia). Passo do usuário: id "meu:…". */
export const PADRAO: (PassoDoDia & { detalhe: string })[] = [
  { id: "remedio", titulo: "Tome o remédio e o café", detalhe: "Só isso. Depois a aula aparece aqui.", on: true },
  { id: "aula", titulo: "Estude a aula nova", detalhe: "Leia a apostila e depois faça as questões sobre ela.", on: true },
  { id: "ideias", titulo: "Anote 3 ideias da aula", detalhe: "Sem olhar: as 3 coisas mais importantes que você aprendeu.", on: true },
  { id: "prova", titulo: "Faça a prova escrita", detalhe: "Uma questão discursiva, sem colar, contra o relógio.", on: true },
  { id: "simulado", titulo: "Faça o simulado do G7", detalhe: "Como na prova: sem consulta e cronometrado. Os erros vão para o Caderno de erros.", on: true },
  { id: "jogo", titulo: "Jogue 10 minutos", detalhe: "Com a aula e as revisões de hoje.", on: true },
  { id: "ciclo", titulo: "Revise o Intensivo I", detalhe: "Uma aula por vez.", on: true },
  { id: "erros", titulo: "Reveja o Caderno de erros", detalhe: "Só os cartões de hoje.", on: true },
  { id: "casa", titulo: "Cuide do Jimmy e da casa", detalhe: "Três tarefas.", on: true },
  { id: "galeria", titulo: "Reveja as apostilas na galeria", detalhe: "Com as notas e as obras ao lado do texto.", on: true },
  { id: "telas", titulo: "Desligue as telas e vá dormir", detalhe: "O sono fixa o que você estudou.", on: true },
];
export const detalheDe = (id: string) => PADRAO.find((p) => p.id === id)?.detalhe ?? "";

/** O que está guardado + passos de fábrica que ainda não existiam (entram no lugar deles, sem mexer no que o usuário arrumou). */
export function lerPassos(guardado: string | null): PassoDoDia[] {
  const fabrica = PADRAO.map(({ id, titulo, on }) => ({ id, titulo, on }));
  let l: PassoDoDia[]; try { l = JSON.parse(guardado ?? "null"); } catch { return fabrica; }
  if (!Array.isArray(l)) return fabrica;
  const out = l.filter((p) => p && typeof p.id === "string" && (p.id.startsWith("meu:") || fabrica.some((f) => f.id === p.id)))
    .map((p) => ({ id: p.id, on: p.on !== false, titulo: fabrica.find((f) => f.id === p.id)?.titulo ?? String(p.titulo ?? "") }));
  fabrica.forEach((f, i) => { if (!out.some((p) => p.id === f.id)) { const antes = fabrica.slice(0, i).reverse().find((x) => out.some((p) => p.id === x.id)); out.splice(antes ? out.findIndex((p) => p.id === antes.id) + 1 : 0, 0, f); } });
  return out;
}
/** Os passos deste dia: ligados; aula e ideias só com aula nova; simulado só no sábado. */
export const passosDeHoje = (l: PassoDoDia[], dia: number, temAula: boolean) =>
  l.filter((p) => p.on && (temAula || (p.id !== "aula" && p.id !== "ideias")) && (p.id !== "simulado" || dia === 6));
/** O passo de agora: o primeiro que falta; os pulados voltam no fim. null = dia completo. */
export function passoAtual(l: PassoDoDia[], f: FeitoDoDia): PassoDoDia | null {
  const falta = l.filter((p) => !f.feitos.includes(p.id));
  return falta.find((p) => !f.pulados.includes(p.id)) ?? f.pulados.map((id) => falta.find((p) => p.id === id)).find((p) => !!p) ?? null;
}
export const marcarFeito = (f: FeitoDoDia, id: string): FeitoDoDia => ({ feitos: f.feitos.includes(id) ? f.feitos : [...f.feitos, id], pulados: f.pulados.filter((x) => x !== id) });
export const desmarcar = (f: FeitoDoDia, id: string): FeitoDoDia => ({ ...f, feitos: f.feitos.filter((x) => x !== id) });
export const pular = (f: FeitoDoDia, id: string): FeitoDoDia => ({ ...f, pulados: [...f.pulados.filter((x) => x !== id), id] });
/** Sobe ou desce um passo. */
export function mover(l: PassoDoDia[], id: string, d: -1 | 1): PassoDoDia[] {
  const i = l.findIndex((p) => p.id === id), j = i + d; if (i < 0 || j < 0 || j >= l.length) return l;
  const o = [...l]; [o[i], o[j]] = [o[j], o[i]]; return o;
}
