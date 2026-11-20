/** Dia em fases, como um jogo: trilha, XP, estrelas, sequência com escudo, níveis e conquistas. */

export type FaseId = "aquecimento" | "aula" | "revisao" | "juris" | "questoes" | "arena" | "oral" | "escrita" | "chefao";

export interface Fase { id: FaseId; nome: string; descricao: string; xp: number }

const BASE: Record<FaseId, Omit<Fase, "id">> = {
  aquecimento: { nome: "Aquecimento", descricao: "Flashcards vencidos + jogo rápido", xp: 40 },
  aula: { nome: "Aula nova", descricao: "Blocos da aula + resumo de 5 linhas", xp: 120 },
  revisao: { nome: "Revisão em jogos", descricao: "Jogos sorteados com o conteúdo da aula revisada", xp: 100 },
  juris: { nome: "Jurisprudência do dia", descricao: "3 decisões vigentes do assunto + decorar números", xp: 60 },
  questoes: { nome: "Questões", descricao: "Só do que já foi visto ou revisado, com pegadinhas", xp: 100 },
  arena: { nome: "Arena de jogos", descricao: "Jogos livres com o que você já estudou", xp: 50 },
  oral: { nome: "Oral", descricao: "Ponto sorteado do que já foi revisado", xp: 70 },
  escrita: { nome: "Escrita", descricao: "Dissertação de tema já estudado", xp: 90 },
  chefao: { nome: "Chefão", descricao: "Simulado só com matéria já vista", xp: 200 },
};

/** Fases do dia. Fim de semana: escrita é sentença (sábado cível, domingo penal) e entra o chefão. */
export function fasesDoDia(dia: Date): Fase[] {
  const d = dia.getDay();
  const fds = d === 0 || d === 6;
  const ids: FaseId[] = ["aquecimento", "aula", "revisao", "juris", "questoes", "arena", "oral", "escrita"];
  if (fds) ids.push("chefao");
  return ids.map((id) => {
    const f = { id, ...BASE[id] };
    if (id === "escrita" && d === 6) return { ...f, nome: "Sentença cível", descricao: "Caso de prova: relatório, fundamentação e dispositivo", xp: 150 };
    if (id === "chefao" && d === 6 && dia.getDate() <= 7) return { ...f, nome: "Simulado do mês", descricao: "1º sábado: simulado completo, só com matéria já vista", xp: 300 };
    if (id === "escrita" && d === 0) return { ...f, nome: "Sentença penal", descricao: "Caso de prova: com dosimetria trifásica", xp: 150 };
    return f;
  });
}

export interface EstadoDia { data: string; feitas: Partial<Record<FaseId, number>>; pausado?: boolean; iniciado?: boolean }

/** Fase atual: a primeira não feita. Cada fase só destrava quando a anterior termina. */
export function faseAtual(fases: Fase[], e: EstadoDia): number {
  const i = fases.findIndex((f) => e.feitas[f.id] == null);
  return i < 0 ? fases.length : i;
}

/** Estrelas por desempenho (0–1): ≥ 90% = 3, ≥ 70% = 2, senão 1. */
export const estrelas = (acerto: number) => (acerto >= 0.9 ? 3 : acerto >= 0.7 ? 2 : 1);

/** XP da fase: base × (0,5 + 0,25 × estrelas) → 1★ 75%, 2★ 100%, 3★ 125%. */
export const xpDaFase = (f: Fase, est: number) => Math.round(f.xp * (0.5 + 0.25 * est));

export const NIVEIS = [
  { nome: "Estagiário", xp: 0 },
  { nome: "Assessor", xp: 1500 },
  { nome: "Analista Judiciário", xp: 4000 },
  { nome: "Juiz Substituto", xp: 9000 },
  { nome: "Juiz de Direito", xp: 17000 },
  { nome: "Juiz de Entrância Especial", xp: 30000 },
  { nome: "Desembargador", xp: 50000 },
  { nome: "Presidente do Tribunal", xp: 80000 },
  { nome: "Ministro", xp: 120000 },
];

export function nivel(xp: number) {
  let i = 0;
  while (i + 1 < NIVEIS.length && xp >= NIVEIS[i + 1].xp) i++;
  const prox = NIVEIS[i + 1];
  return { i, nome: NIVEIS[i].nome, proximo: prox?.nome ?? null, progresso: prox ? (xp - NIVEIS[i].xp) / (prox.xp - NIVEIS[i].xp) : 1, falta: prox ? prox.xp - xp : 0 };
}

export interface Perfil { xp: number; sequencia: number; recorde: number; ultimoDia: string | null; escudoSemana: string | null; conquistas: string[]; diasVencidos: number; estrelas3: number }
export const PERFIL_VAZIO: Perfil = { xp: 0, sequencia: 0, recorde: 0, ultimoDia: null, escudoSemana: null, conquistas: [], diasVencidos: 0, estrelas3: 0 };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Semana (segunda a domingo) identificada pela data da segunda-feira. */
export function semana(dataIso: string) {
  const d = new Date(dataIso + "T12:00:00");
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return iso(d);
}
const diasEntre = (a: string, b: string) => Math.round((new Date(b + "T12:00:00").getTime() - new Date(a + "T12:00:00").getTime()) / 86_400_000);

/** Registra o dia vencido. Um único dia perdido é coberto pelo escudo (1 por semana); mais que isso zera a sequência. */
export function vencerDia(p: Perfil, hoje: string): { perfil: Perfil; usouEscudo: boolean } {
  if (p.ultimoDia === hoje) return { perfil: p, usouEscudo: false };
  let seq = p.sequencia;
  let escudo = p.escudoSemana;
  let usouEscudo = false;
  if (p.ultimoDia == null) seq = 1;
  else {
    const gap = diasEntre(p.ultimoDia, hoje);
    if (gap === 1) seq += 1;
    else if (gap === 2 && escudo !== semana(hoje)) { seq += 1; escudo = semana(hoje); usouEscudo = true; }
    else seq = 1;
  }
  const perfil = { ...p, sequencia: seq, recorde: Math.max(p.recorde, seq), ultimoDia: hoje, escudoSemana: escudo, diasVencidos: p.diasVencidos + 1 };
  return { perfil: { ...perfil, conquistas: novasConquistas(perfil) }, usouEscudo };
}

export const CONQUISTAS: { id: string; nome: string; descricao: string; ok: (p: Perfil) => boolean }[] = [
  { id: "primeiro", nome: "Primeira audiência", descricao: "Venceu o primeiro dia", ok: (p) => p.diasVencidos >= 1 },
  { id: "seq7", nome: "Semana sem falta", descricao: "7 dias seguidos", ok: (p) => p.recorde >= 7 },
  { id: "seq30", nome: "Mês de pauta cheia", descricao: "30 dias seguidos", ok: (p) => p.recorde >= 30 },
  { id: "seq100", nome: "Cem sessões", descricao: "100 dias seguidos", ok: (p) => p.recorde >= 100 },
  { id: "est10", nome: "Nota máxima", descricao: "10 fases com 3 estrelas", ok: (p) => p.estrelas3 >= 10 },
  { id: "est100", nome: "Louvor da banca", descricao: "100 fases com 3 estrelas", ok: (p) => p.estrelas3 >= 100 },
  { id: "juiz", nome: "Toga", descricao: "Chegou a Juiz Substituto", ok: (p) => nivel(p.xp).i >= 3 },
  { id: "des", nome: "Segundo grau", descricao: "Chegou a Desembargador", ok: (p) => nivel(p.xp).i >= 6 },
];
export const novasConquistas = (p: Perfil) => [...new Set([...p.conquistas, ...CONQUISTAS.filter((c) => c.ok(p)).map((c) => c.id)])];

/** Concluir uma fase: soma XP e estrelas no perfil. */
export function concluirFase(p: Perfil, f: Fase, est: number): Perfil {
  const q = { ...p, xp: p.xp + xpDaFase(f, est), estrelas3: p.estrelas3 + (est === 3 ? 1 : 0) };
  return { ...q, conquistas: novasConquistas(q) };
}
