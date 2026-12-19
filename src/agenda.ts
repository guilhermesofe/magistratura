// Programação do dia: encaixa aulas novas e revisões nos horários livres do usuário.

/** `aulaNova`: período reservado para aula nova (os demais vão para questões e revisões). */
export interface Periodo { inicio: string; fim: string; aulaNova: boolean }
export interface ConfigAgenda {
  /** Dias úteis (seg–sex): manhã antes do trabalho e noite depois. */
  util: Periodo[];
  /** Sábado e domingo. */
  fimDeSemana: Periodo[];
  minutosAula: number;
  /** Cada revisão: 30 min relendo a apostila + 20 min no método do dia. */
  minutosRevisao: number;
  /** Intervalo entre uma revisão e a seguinte. */
  pausaEntreRevisoes: number;
  minutosQuestoes: number;
  /** Revisar tudo o que já foi visto antes de começar aulas novas. */
  revisarAntes: boolean;
  /** Primeira revisão de uma aula vista há tempo: mais longa. */
  minutosRevisaoGeral: number;
  /** Simulação diária de prova escrita e oral (no início do primeiro período sem aula nova). */
  minutosTreino: number;
  /** Até esta data (AAAA-MM-DD), prioridade total ao ENAM; null desliga. */
  enamAte: string | null;
  minutosEnam: number;
  /** Dias de descanso (AAAA-MM-DD), sem nenhum bloco. */
  folgas?: string[];
  /** Escada de carga: horários que sobem a cada 14 dias se a programação for cumprida (≥ 80%). */
  escada?: { util: Periodo[]; fimDeSemana: Periodo[] }[];
  degrau?: number;
  degrauDesde?: string;
  avisoEscada?: string;
  /** Aula nova em blocos de vídeo (ex.: 5 de 30 min): o tempo de aula nova do dia é preenchido bloco a bloco,
   *  e a aula pode continuar no dia seguinte. Sem isto, uma aula inteira por período. */
  blocosPorAula?: number;
  minutosBloco?: number;
  /** Dia fixo de até 5h: 1 aula, 1 revisão e os treinos (questões, oral, dissertação ou sentença). */
  diaFixo?: boolean | Partial<DiaFixo>;
}

export const AGENDA_PADRAO: ConfigAgenda = {
  util: [{ inicio: "09:00", fim: "12:30", aulaNova: true }, { inicio: "19:00", fim: "22:30", aulaNova: false }],
  fimDeSemana: [{ inicio: "09:00", fim: "12:30", aulaNova: true }, { inicio: "14:30", fim: "18:00", aulaNova: true }, { inicio: "19:30", fim: "21:30", aulaNova: false }],
  minutosAula: 205, // até 6 blocos de 30 min de vídeo + 5 pausas de 5 min (3h25)
  minutosRevisao: 50,
  pausaEntreRevisoes: 10,
  minutosQuestoes: 30,
  revisarAntes: true,
  minutosRevisaoGeral: 30,
  minutosTreino: 45,
  enamAte: "2026-11-29",
  minutosEnam: 60,
  diaFixo: true,
};

/** ENAM (FGV): 80 questões em 8 matérias. Processo Penal, Tributário etc. não caem. */
export const PESO_ENAM: Record<string, number> = {
  "Direito Constitucional": 16, "Direito Civil": 12, "Direito Processual Civil": 12, "Direito Penal": 12,
  "Direito Administrativo": 10, "Direito Empresarial": 6, "Direitos Humanos": 6, "Formação Humanística": 6,
};
export const emFocoEnam = (cfg: ConfigAgenda, dia: Date) => !!cfg.enamAte && dia <= new Date(cfg.enamAte + "T23:59:59");
export function diasParaEnam(cfg: ConfigAgenda, hoje = new Date()) {
  if (!cfg.enamAte) return null;
  const alvo = new Date(cfg.enamAte + "T00:00:00");
  return Math.ceil((alvo.getTime() - new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime()) / 86_400_000);
}

export interface ItemAgenda { id: number; titulo: string; materia: string; curso: string | null; aula: number | null; status: "inedita" | "revisao"; blocosVistos?: number }

export interface Bloco {
  inicio: string;
  fim: string;
  tipo: "aula" | "questoes" | "revisao" | "pausa" | "livre";
  titulo: string;
  detalhe?: string;
  itemId?: number;
  /** Aula nova em blocos: número do bloco (1 a blocosPorAula). */
  bloco?: number;
}

const min = (h: string) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
const hora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/**
 * Disciplinas complementares que caem nos editais do TJMG e do TJBA, da mais para a menos cobrada.
 * As que não estão em nenhum dos dois editais (99) não entram na aula do dia.
 */
export const PRIORIDADE_COMPLEMENTAR: Record<string, number> = {
  "Formação Humanística": 1, "Direito Eleitoral": 2, "Direito Ambiental|Disciplinas Complementares": 3,
  "Direito do Consumidor": 4, "Direito da Criança e do Adolescente": 5, "Direitos Humanos": 6,
  "Direito Processual Civil|Processo Coletivo": 7, "Direito Administrativo|Defesa do Patrimônio Público": 8,
  "Direito Processual Civil|Fazenda Pública em Juízo": 9, "Direito Tributário|Direito Financeiro": 10,
  "Direito Tributário|Reforma Tributária": 11, "Direito Penal|Criminologia": 12, "Direito Ambiental|Direito Urbanístico": 13,
};
export function prioridadeComplementar(i: { materia: string; curso: string | null }) {
  return PRIORIDADE_COMPLEMENTAR[`${i.materia}|${i.curso}`] ?? PRIORIDADE_COMPLEMENTAR[i.materia] ?? 99;
}

/** Ordem das aulas novas: primeiro o que sobrou do Intensivo I, depois as matérias intercaladas. */
export function ordenarIneditas<T extends ItemAgenda>(itens: T[], focoEnam = false): T[] {
  if (focoEnam) {
    const enam = itens.filter((i) => PESO_ENAM[i.materia]);
    const resto = itens.filter((i) => !PESO_ENAM[i.materia]);
    return [...ordenarIneditas(enam), ...ordenarIneditas(resto)];
  }
  const peso = (c: string | null) => (c === "Intensivo I" ? 0 : c === "Intensivo II" ? 1 : 2);
  const ordenados = [...itens].filter((i) => peso(i.curso) < 2 || prioridadeComplementar(i) < 99).sort((a, b) =>
    peso(a.curso) - peso(b.curso) || a.materia.localeCompare(b.materia) || (a.curso ?? "").localeCompare(b.curso ?? "") || (a.aula ?? 0) - (b.aula ?? 0));
  const primeiro = ordenados.filter((i) => peso(i.curso) === 0);
  // Intercala por matéria: uma aula de cada, girando, para não passar dias seguidos na mesma.
  const filas = new Map<string, T[]>();
  for (const i of ordenados.filter((i) => peso(i.curso) > 0)) filas.set(i.materia, [...(filas.get(i.materia) ?? []), i]);
  // Se não couber tudo no ano, as aulas de baixa incidência ficam por último (decisão do cronograma)
  for (const [k, l] of filas) filas.set(k, [...l.filter((i) => (i as { incidencia?: string | null }).incidencia !== "baixa"), ...l.filter((i) => (i as { incidencia?: string | null }).incidencia === "baixa")]);
  const grupos = [...filas.values()].filter((g) => peso(g[0].curso) === 1).sort((a, b) => b.length - a.length);
  const resto: T[] = [];
  while (grupos.some((g) => g.length)) for (const g of grupos) if (g.length) resto.push(g.shift()!);
  // Complementares: em ordem de importância nos editais (TJMG + TJBA), uma de cada vez, intercaladas com o Intensivo II
  const comp = ordenados.filter((i) => peso(i.curso) === 2)
    .sort((a, b) => prioridadeComplementar(a) - prioridadeComplementar(b) || (a.curso ?? "").localeCompare(b.curso ?? "") || (a.aula ?? 0) - (b.aula ?? 0));
  const mistura: T[] = [];
  let k = 0;
  for (const r of resto) { mistura.push(r); if (++k % 2 === 0 && comp.length) mistura.push(comp.shift()!); }
  return [...primeiro, ...mistura, ...comp];
}

export function periodosDoDia(cfg: ConfigAgenda, dia: Date): Periodo[] {
  const iso = `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, "0")}-${String(dia.getDate()).padStart(2, "0")}`;
  if (cfg.folgas?.includes(iso)) return []; // dia de descanso: sem programação
  const d = dia.getDay();
  return d === 0 || d === 6 ? cfg.fimDeSemana : cfg.util;
}

/** Matérias vizinhas: revisá-las em sequência ajuda a comparar institutos parecidos (intercalação). */
export const VIZINHAS: string[] = [
  "Direito Penal", "Direito Processual Penal", "Direito Penal Militar", "Direito Processual Penal Militar",
  "Direito Constitucional", "Direito Administrativo", "Direito Tributário", "Direito Financeiro", "Direito Econômico", "Direito Urbanístico", "Direito Ambiental",
  "Direito Civil", "Direito Processual Civil", "Direito do Consumidor", "Direito Empresarial", "Direito da Criança e do Adolescente", "Direito Previdenciário",
  "Direitos Humanos", "Direito Internacional", "Formação Humanística",
];

/**
 * Ordem da revisão geral: intercala matérias, mas em sequência de matérias afins
 * (Penal → Processo Penal → …; Constitucional → Administrativo → Tributário…), uma aula de cada por vez.
 */
export function ordenarRevisaoGeral<T extends ItemAgenda>(itens: T[]): T[] {
  const filas = new Map<string, T[]>();
  for (const i of [...itens].sort((a, b) => (a.curso ?? "").localeCompare(b.curso ?? "") || (a.aula ?? 0) - (b.aula ?? 0)))
    filas.set(i.materia, [...(filas.get(i.materia) ?? []), i]);
  const pos = (m: string) => { const k = VIZINHAS.indexOf(m); return k < 0 ? 99 : k; };
  const ordem = [...filas.keys()].sort((a, b) => pos(a) - pos(b) || a.localeCompare(b));
  const out: T[] = [];
  while (out.length < itens.length) for (const m of ordem) { const f = filas.get(m)!; if (f.length) out.push(f.shift()!); }
  return out;
}

/**
 * Monta os blocos do dia. Períodos de manhã (que comportam uma aula inteira) recebem aula nova,
 * com a mente descansada; à noite: bateria ENAM ou treino, questões da aula do dia,
 * revisões do SM-2 e, no tempo que sobrar, a revisão geral das aulas vistas antes do app.
 */
/** Minutos, no fim do tempo da aula, para as questões sobre a apostila que acabou de ler. */
export const LEITURA_QUESTOES = 30;
/** Desde 19/12/2026 a aula nova é só leitura da apostila (sem vídeo em blocos). */
const emVideo = (): boolean => false;

export function montarAgenda(cfg: ConfigAgenda, dia: Date, ineditas: ItemAgenda[], revisoes: ItemAgenda[], revisaoGeral: ItemAgenda[] = []) {
  if (cfg.diaFixo) return montarDiaFixo(cfg, dia, ineditas, revisoes, revisaoGeral);
  const ids = new Set(revisoes.map((r) => r.id));
  const geral = cfg.revisarAntes ? revisaoGeral.filter((r) => !ids.has(r.id)) : [];
  const blocos: Bloco[] = [];
  const novas = ineditas.map((i) => ({ ...i }));
  const fila: { item: ItemAgenda; minutos: number; tipo: string }[] = [
    ...revisoes.map((item) => ({ item, minutos: cfg.minutosRevisao, tipo: "revisão (FSRS)" })),
    ...geral.map((item) => ({ item, minutos: cfg.minutosRevisaoGeral, tipo: "revisão geral: 5 min lembrar sem olhar, 10 conferir o que faltou, 15 de questões" })),
  ];
  const aulasHoje: ItemAgenda[] = [];
  let treinoFeito = false;
  for (const p of periodosDoDia(cfg, dia)) {
    let t = min(p.inicio);
    const fim = min(p.fim);
    if (p.aulaNova && emFocoEnam(cfg, dia) && dia.getDay() === 6 && min(p.inicio) >= 12 * 60) {
      blocos.push({ inicio: hora(t), fim: hora(fim), tipo: "questoes", titulo: "Simulado ENAM semanal (40 questões, proporção da prova)", detalhe: "Aba Questões comentadas › Simulado ENAM · depois, corrigir e anotar os erros" });
      continue;
    }
    if (p.aulaNova && emVideo() && cfg.blocosPorAula && novas.length) {
      // Bloco a bloco: cada bloco de vídeo + 5 min de pausa; ao fim da aula, 10 min de fixação
      const passo = (cfg.minutosBloco ?? 30) + 5;
      while (novas.length && fim - t >= passo) {
        const a = novas[0];
        if (!aulasHoje.includes(a)) aulasHoje.push(a);
        const k = (a.blocosVistos ?? 0) + 1;
        blocos.push({ inicio: hora(t), fim: hora(t + passo - 5), tipo: "aula", titulo: a.titulo, bloco: k,
          detalhe: `Bloco ${k} de ${cfg.blocosPorAula} · ${a.materia}${a.curso ? ` · ${a.curso}` : ""} · vídeo com a doutrina ao lado`, itemId: a.id });
        t += passo;
        a.blocosVistos = k;
        if (k >= cfg.blocosPorAula) {
          novas.shift();
          if (fim - t >= 10) { blocos.push({ inicio: hora(t), fim: hora(t + 10), tipo: "questoes", titulo: "Fixação: resumo de 5 linhas da aula", detalhe: a.titulo }); t += 10; }
        }
      }
      if (fim - t >= 10) blocos.push({ inicio: hora(t), fim: hora(fim), tipo: "questoes", titulo: "Fixação: resumo de 5 linhas e técnica de memorização" });
      continue;
    }
    if (p.aulaNova && fim - t >= cfg.minutosAula && novas.length) {
      const a = novas.shift()!;
      aulasHoje.push(a);
      const ler = cfg.minutosAula - LEITURA_QUESTOES;
      blocos.push({ inicio: hora(t), fim: hora(t + ler), tipo: "aula", titulo: a.titulo, detalhe: `${a.materia}${a.curso ? ` · ${a.curso}` : ""} · leitura da apostila; fechar com resumo de 5 linhas`, itemId: a.id });
      blocos.push({ inicio: hora(t + ler), fim: hora(t + cfg.minutosAula), tipo: "questoes", titulo: "Questões da apostila lida", detalhe: a.titulo, itemId: a.id });
      t += cfg.minutosAula;
      if (fim - t >= 10) blocos.push({ inicio: hora(t), fim: hora(fim), tipo: "questoes", titulo: "Fixação: resumo de 5 linhas e técnica de memorização da aula" });
      continue;
    }
    if (!p.aulaNova && !treinoFeito && minutosFixos(cfg, dia) > 0 && fim - t >= minutosFixos(cfg, dia)) {
      blocos.push(...blocosFixos(t, cfg, dia)); t += minutosFixos(cfg, dia); treinoFeito = true;
    }
    if (aulasHoje.length && fim - t >= cfg.minutosQuestoes) {
      blocos.push({ inicio: hora(t), fim: hora(t + cfg.minutosQuestoes), tipo: "questoes", titulo: "Questões de juiz de direito das aulas de hoje", detalhe: aulasHoje.map((a) => a.titulo.split(" · ")[0] + " " + a.materia.replace("Direito ", "")).join(", ") });
      t += cfg.minutosQuestoes;
    }
    let seguidas = 0;
    const pausa = cfg.pausaEntreRevisoes ?? 10;
    while (fila.length && fim - t >= fila[0].minutos + (seguidas ? pausa : 0)) {
      // Intervalo entre uma revisão e outra (ajuda a manter o foco e a separar os temas)
      if (seguidas && pausa) {
        blocos.push({ inicio: hora(t), fim: hora(t + pausa), tipo: "pausa", titulo: "Intervalo: levantar, água, sem celular" });
        t += pausa;
      }
      const { item, minutos, tipo } = fila.shift()!;
      const apostila = Math.min(30, minutos);
      blocos.push({ inicio: hora(t), fim: hora(t + minutos), tipo: "revisao", titulo: item.titulo, detalhe: `${item.materia}${item.curso ? ` · ${item.curso}` : ""} · ${tipo}: ${apostila} min relendo a apostila + ${minutos - apostila} min no método do dia`, itemId: item.id });
      t += minutos; seguidas++;
    }
    if (fim - t >= 10) blocos.push({ inicio: hora(t), fim: hora(fim), tipo: "livre", titulo: fila.length || novas.length ? "Questões extras e curiosidades" : "Livre: questões, Vade Mecum ou descanso" });
  }
  const faltaGeral = fila.filter((f) => f.tipo.startsWith("revisão geral")).length;
  return { blocos, sobraRevisoes: fila.length - faltaGeral, aulasHoje, fase: (geral.length ? "revisao" : "aulas") as "revisao" | "aulas", faltaGeral };
}

/**
 * Dia fixo: de manhã 1 aula nova e 1 revisão; à noite os treinos — questões, arguição oral e,
 * alternando, dissertação ou prática de sentença. Dias úteis: até 5h30, pausas incluídas.
 * Fim de semana (com período à tarde): mais tempo para treinar — bateria maior e peça completa à tarde,
 * oral à noite. Nada se acumula: o que não couber segue o próprio ciclo.
 */
export interface DiaFixo {
  aula: number; revisao: number; questoes: number; oral: number; escrita: number; pausa: number;
  /** Fim de semana: questões (bateria/simulado) e escrita completa à tarde. */
  questoesFds: number; escritaFds: number;
}
export const DIA_FIXO_PADRAO: DiaFixo = { aula: 150, revisao: 50, questoes: 45, oral: 25, escrita: 40, pausa: 5, questoesFds: 80, escritaFds: 90 };
export const MAXIMO_DIA_UTIL = 330;

/** Minutos do dia, pausas incluídas (manhã + treinos). */
export function minutosDiaFixo(f: DiaFixo, fimDeSemana = false) {
  const manha = f.aula + 2 * f.pausa + f.revisao;
  return fimDeSemana ? manha + f.questoesFds + 2 * f.pausa + f.escritaFds + f.oral : manha + f.questoes + f.pausa + f.oral + f.pausa + f.escrita;
}

/** Escrita do dia: dissertação de segunda a sexta; 1 sentença cível (sábado) e 1 penal (domingo) por semana. */
export const escritaDoDia = (dia: Date) => (dia.getDay() === 6 ? "civel" : dia.getDay() === 0 ? "penal" : "dissertacao") as "civel" | "penal" | "dissertacao";

export function montarDiaFixo(cfg: ConfigAgenda, dia: Date, ineditas: ItemAgenda[], revisoes: ItemAgenda[], revisaoGeral: ItemAgenda[] = []) {
  const f: DiaFixo = { ...DIA_FIXO_PADRAO, ...(cfg.diaFixo === true ? {} : cfg.diaFixo || {}) };
  const ps = periodosDoDia(cfg, dia);
  const blocos: Bloco[] = [];
  if (!ps.length) return { blocos, sobraRevisoes: revisoes.length, aulasHoje: [] as ItemAgenda[], fase: "aulas" as const, faltaGeral: 0 };
  const fds = (dia.getDay() === 0 || dia.getDay() === 6) && ps.length >= 3;
  const manha = min(ps[0].inicio);
  const fimManha = manha + f.aula + 2 * f.pausa + f.revisao;
  const noite = ps.length > 1 ? Math.max(fimManha, min(ps[ps.length - 1].inicio)) : fimManha;
  const tarde = fds ? Math.max(fimManha, min(ps[1].inicio)) : noite;
  let t = manha;
  const aulasHoje: ItemAgenda[] = [];
  const a = ineditas[0];
  if (a) {
    aulasHoje.push(a);
    if (emVideo() && cfg.blocosPorAula) {
      // Em blocos de vídeo: o que faltar da aula continua amanhã, no mesmo horário (continua sendo 1 aula por dia)
      const passo = (cfg.minutosBloco ?? 30) + f.pausa;
      let k = a.blocosVistos ?? 0;
      while (k < cfg.blocosPorAula && t + passo - f.pausa <= manha + f.aula) {
        k++;
        blocos.push({ inicio: hora(t), fim: hora(t + passo - f.pausa), tipo: "aula", titulo: a.titulo, bloco: k,
          detalhe: `Bloco ${k} de ${cfg.blocosPorAula} · ${a.materia}${a.curso ? ` · ${a.curso}` : ""}${k === cfg.blocosPorAula ? " · último bloco: fechar com resumo de 5 linhas" : ""}`, itemId: a.id });
        t += passo;
      }
      if (manha + f.aula - t >= 10) blocos.push({ inicio: hora(t), fim: hora(manha + f.aula), tipo: "questoes", titulo: "Fixação: resumo de 5 linhas e técnica de memorização" });
    } else {
      const ler = f.aula - LEITURA_QUESTOES;
      blocos.push({ inicio: hora(t), fim: hora(t + ler), tipo: "aula", titulo: a.titulo, detalhe: `${a.materia}${a.curso ? ` · ${a.curso}` : ""} · leitura da apostila; fechar com resumo de 5 linhas`, itemId: a.id });
      blocos.push({ inicio: hora(t + ler), fim: hora(t + f.aula), tipo: "questoes", titulo: "Questões da apostila lida", detalhe: a.titulo, itemId: a.id });
    }
  }
  t = manha + f.aula;
  blocos.push({ inicio: hora(t), fim: hora(t + 2 * f.pausa), tipo: "pausa", titulo: "Intervalo: levantar, água, sem celular" });
  t += 2 * f.pausa;
  // 1 revisão: a mais importante das que vencem hoje; sem nenhuma, uma da revisão geral
  const ids = new Set(revisoes.map((r) => r.id));
  const rev = revisoes[0] ?? (cfg.revisarAntes ? revisaoGeral.find((r) => !ids.has(r.id)) : undefined);
  if (rev) blocos.push({ inicio: hora(t), fim: hora(t + f.revisao), tipo: "revisao", titulo: rev.titulo,
    detalhe: `${rev.materia}${rev.curso ? ` · ${rev.curso}` : ""} · ${revisoes[0] ? "revisão do dia" : "revisão geral"}: 30 min relendo a apostila + 20 min no método do dia`, itemId: rev.id });
  else blocos.push({ inicio: hora(t), fim: hora(t + f.revisao), tipo: "livre", titulo: "Sem revisão vencida hoje: flashcards ou Decorar números da jurisprudência" });

  const enam = emFocoEnam(cfg, dia);
  const escrita = escritaDoDia(dia);
  const questoes = (inicio: number, minutos: number) => blocos.push({ inicio: hora(inicio), fim: hora(inicio + minutos), tipo: "questoes",
    titulo: enam ? `${fds ? "Simulado" : "Bateria"} ENAM: ${Math.round(minutos / 3.75)} questões FGV intercaladas` : `Questões de juiz${fds ? " (bateria da semana)" : " da aula de hoje e das revisões"}`,
    detalhe: enam ? "Aba Questões comentadas › Bateria ENAM · 3min45 por questão" : aulasHoje.map((x) => `${x.titulo.split(" · ")[0]} ${x.materia.replace("Direito ", "")}`).join(", ") || "Aba Questões comentadas" });
  const peca = (inicio: number, minutos: number, completa: boolean) => blocos.push({ inicio: hora(inicio), fim: hora(inicio + minutos), tipo: "questoes",
    titulo: escrita === "civel" ? `Sentença cível${completa ? " completa" : ""}: relatório, fundamentação e dispositivo`
      : escrita === "penal" ? `Sentença penal${completa ? " completa" : ""}: relatório, fundamentação, dosimetria e dispositivo`
      : `Dissertação${completa ? ": 2 questões discursivas" : ": 1 questão discursiva"} com espelho`,
    detalhe: escrita === "civel" ? "Aba Treino escrito e oral › Prática de sentença · caso de prova anterior · CPC, art. 489, honorários e custas"
      : escrita === "penal" ? "Aba Treino escrito e oral › Prática de sentença · caso de prova anterior · CPP, art. 381; dosimetria trifásica, regime, substituição e efeitos"
      : "Aba Treino escrito e oral › Escrita · critérios do edital" });
  const oral = (inicio: number) => blocos.push({ inicio: hora(inicio), fim: hora(inicio + f.oral), tipo: "questoes", titulo: "Arguição oral: 1 ponto sorteado (3 perguntas)", detalhe: "Aba Treino escrito e oral › Oral · responder em voz alta, gravando" });
  const pausa = (inicio: number, minutos: number) => blocos.push({ inicio: hora(inicio), fim: hora(inicio + minutos), tipo: "pausa", titulo: "Pausa" });

  if (fds) {
    t = tarde;
    questoes(t, f.questoesFds); t += f.questoesFds;
    pausa(t, 2 * f.pausa); t += 2 * f.pausa;
    peca(t, f.escritaFds, true);
    oral(Math.max(noite, t + f.escritaFds));
  } else {
    t = noite;
    questoes(t, f.questoes); t += f.questoes;
    pausa(t, f.pausa); t += f.pausa;
    oral(t); t += f.oral;
    pausa(t, f.pausa); t += f.pausa;
    peca(t, f.escrita, false);
  }
  return { blocos, sobraRevisoes: Math.max(0, revisoes.length - (revisoes[0] ? 1 : 0)), aulasHoje, fase: "aulas" as const, faltaGeral: 0 };
}

/** Bloco fixo da noite: no foco ENAM, bateria de questões; fora dele, treino escrito e oral. */
function minutosFixos(cfg: ConfigAgenda, dia: Date) {
  return emFocoEnam(cfg, dia) ? cfg.minutosEnam + (dia.getDay() === 0 ? cfg.minutosTreino : 0) : cfg.minutosTreino;
}
function blocosFixos(t: number, cfg: ConfigAgenda, dia: Date): Bloco[] {
  if (!emFocoEnam(cfg, dia)) return [{ inicio: hora(t), fim: hora(t + cfg.minutosTreino), tipo: "questoes", titulo: "Treino diário: 1 questão discursiva + arguição oral", detalhe: "Aba Treino escrito e oral · critérios do edital" }];
  const n = Math.round(cfg.minutosEnam / 3.75);
  const b: Bloco[] = [{ inicio: hora(t), fim: hora(t + cfg.minutosEnam), tipo: "questoes", titulo: `Bateria ENAM: ${n} questões FGV intercaladas`, detalhe: "Aba Questões comentadas › Bateria ENAM · 3min45 por questão, como na prova" }];
  if (dia.getDay() === 0 && cfg.minutosTreino) b.push({ inicio: hora(t + cfg.minutosEnam), fim: hora(t + cfg.minutosEnam + cfg.minutosTreino), tipo: "questoes", titulo: "Treino semanal: discursiva + arguição oral", detalhe: "Até o ENAM, só aos domingos" });
  return b;
}

/** Dias necessários para zerar a revisão geral, com os horários configurados. */
export function diasRevisaoGeral(cfg: ConfigAgenda, total: number, hoje = new Date()) {
  const d = new Date(hoje);
  let falta = total, dias = 0;
  while (falta > 0 && dias < 365) {
    // A revisão geral fica nos períodos sem aula nova (noite), depois do bloco fixo e das questões do dia
    const cabe = periodosDoDia(cfg, d).reduce((n, p, i, ps) => p.aulaNova ? n : n + Math.max(0, Math.floor((min(p.fim) - min(p.inicio) - (ps.findIndex((x) => !x.aulaNova) === i ? minutosFixos(cfg, d) + cfg.minutosQuestoes : 0)) / (cfg.minutosRevisaoGeral + (cfg.pausaEntreRevisoes ?? 10)))), 0);
    falta -= cabe; dias++;
    if (falta > 0) d.setDate(d.getDate() + 1);
  }
  return { dias, termino: total ? d : null };
}

/** Quantas aulas novas cabem por semana e em que data terminam as pendentes. */
export function previsao(cfg: ConfigAgenda, totalIneditas: number, hoje = new Date()) {
  // Dia fixo: 1 aula por dia (em blocos, a aula pode levar mais de um dia)
  const porDiaFixo = cfg.blocosPorAula ? Math.min(1, (DIA_FIXO_PADRAO.aula / ((cfg.minutosBloco ?? 30) + 5)) / cfg.blocosPorAula) : 1;
  const cabe = (ps: Periodo[], dia: Date) => cfg.diaFixo ? (ps.length ? porDiaFixo : 0)
    : ps.filter((p) => p.aulaNova && !(emFocoEnam(cfg, dia) && dia.getDay() === 6 && min(p.inicio) >= 720) && min(p.fim) - min(p.inicio) >= cfg.minutosAula).length;
  const segunda = new Date(2030, 0, 7), sabado = new Date(2030, 0, 5); // fora do foco ENAM: ritmo normal
  const porSemana = Math.round((cabe(cfg.util, segunda) * 5 + cabe(cfg.fimDeSemana, sabado) * 2) * 10) / 10;
  if (!porSemana || !totalIneditas) return { porSemana, termino: null as Date | null };
  const d = new Date(hoje);
  let falta = totalIneditas, guarda = 0;
  while (falta > 0 && guarda++ < 2000) {
    falta -= cabe(periodosDoDia(cfg, d), d);
    if (falta > 0) d.setDate(d.getDate() + 1);
  }
  return { porSemana, termino: d };
}

/**
 * Prioridade das revisões quando não cabem todas no dia: primeiro as matérias de maior peso
 * no ENAM (no foco ENAM), depois as mais difíceis para você (fator de facilidade baixo, isto é,
 * as que você mais errou) e, por fim, as mais atrasadas.
 */
export function priorizarRevisoes<T extends ItemAgenda & { ef?: number; proxima_revisao?: string }>(revs: T[], focoEnam: boolean): T[] {
  return [...revs].sort((a, b) =>
    (focoEnam ? (PESO_ENAM[b.materia] ?? 0) - (PESO_ENAM[a.materia] ?? 0) : 0) ||
    (focoEnam ? Number(temaQuenteEnam(b)) - Number(temaQuenteEnam(a)) : 0) ||
    (a.ef ?? 2.5) - (b.ef ?? 2.5) ||
    (a.proxima_revisao ?? "").localeCompare(b.proxima_revisao ?? ""));
}

/**
 * Sem acúmulo: revisão que ficou para trás não cai em cima do dia seguinte. Ela segue o próprio ciclo
 * (a data marcada + o intervalo, quantas vezes for preciso) até a primeira data depois de hoje.
 * Datas no formato AAAA-MM-DD.
 */
export function proximaSemAcumular(proxima: string, intervalo: number, hoje: string): string {
  const passo = Math.max(1, Math.round(intervalo || 1));
  const d = new Date(`${proxima}T12:00:00`), limite = new Date(`${hoje}T12:00:00`);
  while (d <= limite) d.setDate(d.getDate() + passo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Diluição do atraso: espalha as revisões que não couberam hoje pelos próximos `dias` dias, em partes iguais. */
export function diluir(ids: number[], dias = 5): { id: number; emDias: number }[] {
  return ids.map((id, k) => ({ id, emDias: 1 + (k % dias) }));
}

/**
 * Temas que mais caem no ENAM (levantamentos públicos de cursinhos sobre as provas de 2024 a 2026).
 * No foco ENAM, as aulas cujo título fala desses temas vão para o começo da fila.
 */
export const TEMAS_ENAM: Record<string, RegExp> = {
  "Direito Constitucional": /controle|constitucionalidade|direitos fundamentais|direitos individuais|organiza[cç][aã]o do estado|federa|reforma|cl[aá]usulas? p[eé]treas|poder constituinte|princ[ií]pios fundamentais/i,
  "Direito Processual Civil": /procedimento comum|sujeitos|partes|litiscons|interven[cç][aã]o de terceiros|juiz|recursos?|apela|agravo|admissibilidade|tutela provis|precedente|coisa julgada|compet[eê]ncia|execu[cç][aã]o/i,
  "Direito Civil": /responsabilidade civil|contratos?|obriga[cç]/i,
  "Direito Penal": /dosimetria|aplica[cç][aã]o da pena|penas?\b|administra[cç][aã]o p[uú]blica|lei penal no tempo|execu[cç][aã]o penal/i,
  "Direito Administrativo": /improbidade|licita|contratos administrativos|responsabilidade civil do estado|responsabilidade do estado|interven[cç][aã]o do estado|propriedade|tombamento|desapropria|atos? administrativ/i,
  "Direitos Humanos": /interamericano|conven[cç][aã]o americana|corte idh|sistema global|onu|convencionalidade|tratados/i,
  "Formação Humanística": /antidiscrimina|sociologia|[eé]tica|estatuto da magistratura|loman|administra[cç][aã]o judici|an[aá]lise econ[oô]mica|pragmatismo|digital/i,
  "Direito Empresarial": /sociedades?|fal[eê]ncia|recupera[cç][aã]o|t[ií]tulos de cr[eé]dito/i,
};
export const temaQuenteEnam = (i: { materia: string; titulo: string }) => !!TEMAS_ENAM[i.materia]?.test(i.titulo);

/** Ordem do foco ENAM: matérias de maior peso, e dentro delas primeiro os temas que mais caem. */
export function ordenarFocoEnam<T extends { materia: string; titulo: string }>(itens: T[]): T[] {
  return [...itens].sort((a, b) => (PESO_ENAM[b.materia] ?? 0) - (PESO_ENAM[a.materia] ?? 0) || Number(temaQuenteEnam(b)) - Number(temaQuenteEnam(a)));
}
