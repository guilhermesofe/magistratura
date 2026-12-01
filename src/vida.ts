// Prumo — regras da vida diária (sem banco): datas, contas recorrentes, constância e leitura da caixa de entrada.

export type Repete = "mensal" | "anual" | "nao";
export type EstadoDia = "cheio" | "minimo" | "folga" | "vazio";

const p2 = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const deIso = (s: string) => new Date(`${s}T12:00:00`);
export const somarDias = (s: string, n: number) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const minutos = (h: string) => { const [a, b] = h.split(":").map(Number); return a * 60 + (b || 0); };
export const hhmm = (m: number) => `${p2(Math.floor(m / 60) % 24)}:${p2(m % 60)}`;

/** Dias de `hoje` até `data` (negativo = atrasada). */
export function diasAte(data: string, hoje: string): number {
  return Math.round((deIso(data).getTime() - deIso(hoje).getTime()) / 86_400_000);
}

/** Próximo vencimento de uma conta recorrente; mantém o dia original quando o mês permite (31 → 30 → 31). */
export function proximoVencimento(venc: string, repete: Repete, diaOriginal?: number): string | null {
  if (repete === "nao") return null;
  const [a, m, d] = venc.split("-").map(Number);
  const dia = diaOriginal ?? d;
  const ano = repete === "anual" ? a + 1 : m === 12 ? a + 1 : a;
  const mes = repete === "anual" ? m : m === 12 ? 1 : m + 1;
  const ultimo = new Date(ano, mes, 0).getDate();
  return `${ano}-${p2(mes)}-${p2(Math.min(dia, ultimo))}`;
}

/** Situação de um dia para a constância: cheio (meta de foco), mínimo (pelo menos 5 min), folga ou vazio. */
export function estadoDoDia(minutosFoco: number, folga: boolean, metaMin = 120): EstadoDia {
  if (minutosFoco >= metaMin) return "cheio";
  if (minutosFoco >= 5) return "minimo";
  return folga ? "folga" : "vazio";
}

/** Segunda-feira da semana de `data` (semana de seg a dom). */
export function inicioDaSemana(data: string): string {
  const d = deIso(data);
  const dow = (d.getDay() + 6) % 7;
  return somarDias(data, -dow);
}

/**
 * Sequência sem culpa: conta os dias seguidos com estudo até hoje. Um dia vazio por semana vira folga
 * automática e não quebra a sequência; o segundo, sim. Hoje ainda vazio não quebra (o dia não acabou).
 */
export function sequencia(dias: Record<string, EstadoDia>, hoje: string): { dias: number; folgasUsadas: number } {
  let n = 0, folgasUsadas = 0;
  const folgaNaSemana = new Map<string, number>();
  let d = hoje;
  if ((dias[d] ?? "vazio") === "vazio") d = somarDias(d, -1);
  for (let i = 0; i < 400; i++, d = somarDias(d, -1)) {
    const e = dias[d] ?? "vazio";
    if (e === "cheio" || e === "minimo") { n++; continue; }
    const sem = inicioDaSemana(d);
    const usadas = folgaNaSemana.get(sem) ?? 0;
    if (usadas >= 1) break;
    // Antes do primeiro registro não há sequência para proteger
    if (!Object.keys(dias).some((k) => k < d)) break;
    folgaNaSemana.set(sem, usadas + 1);
    folgasUsadas++;
  }
  return { dias: n, folgasUsadas };
}

/** O dia cabe? Compara o que falta fazer com o tempo livre até a hora de parar. */
export function cabeNoDia(minutosPlanejados: number, agoraMin: number, pararMin: number) {
  const livres = Math.max(0, pararMin - agoraMin);
  return { livres, planejados: minutosPlanejados, sobra: livres - minutosPlanejados, cabe: minutosPlanejados <= livres };
}

export const duracao = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? p2(m % 60) : ""}`);

export function reais(centavos: number | null | undefined): string {
  if (centavos == null) return "";
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** "186,40", "R$ 1.240,15", "99.90" → centavos. */
export function lerValor(s: string): number | null {
  const m = s.match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:[,.](\d{1,2}))?/);
  if (!m) return null;
  const inteiro = Number(m[1].replace(/\./g, ""));
  const dec = m[2] ? Number(m[2].padEnd(2, "0")) : 0;
  return inteiro * 100 + dec;
}

export interface Sugestao {
  tipo: "conta" | "compromisso" | "tarefa";
  titulo: string;
  data: string | null;
  hora: string | null;
  valor: number | null;
  repete: Repete;
}

const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/**
 * Lê uma anotação da caixa de entrada e sugere o que ela é, como no Todoist:
 * "pagar luz dia 10 todo mês R$ 186,40" → conta; "dentista 05/12 16h30" → compromisso; resto → tarefa.
 */
export function interpretar(texto: string, hoje: string): Sugestao {
  let t = ` ${texto.trim()} `;
  const tira = (re: RegExp) => { t = t.replace(re, " "); };
  const baixo = t.toLowerCase();

  // Valor
  let valor: number | null = null;
  const mv = t.match(/R\$\s*([\d.,]+)/i);
  if (mv) { valor = lerValor(mv[1]); tira(/R\$\s*[\d.,]+/i); }

  // Repetição
  let repete: Repete = "nao";
  if (/todo (o )?m[eê]s|mensal/i.test(baixo)) { repete = "mensal"; tira(/todo (o )?m[eê]s|mensal(mente)?/i); }
  else if (/todo (o )?ano|anual/i.test(baixo)) { repete = "anual"; tira(/todo (o )?ano|anual(mente)?/i); }

  // Hora: 16h, 16h30, 16:30, às 9
  let hora: string | null = null;
  const mh = t.match(/\b(?:[àa]s\s+)?([01]?\d|2[0-3])(?:h|:)([0-5]\d)?\b(?:min)?/i);
  if (mh) { hora = `${p2(Number(mh[1]))}:${mh[2] ?? "00"}`; tira(/\b(?:[àa]s\s+)?([01]?\d|2[0-3])(?:h|:)([0-5]\d)?\b(?:min)?/i); }

  // Data: hoje, amanhã, dd/mm(/aaaa), dia N, dia da semana
  let data: string | null = null;
  const [ah, mh2] = hoje.split("-").map(Number);
  const md = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (/\bhoje\b/i.test(t)) { data = hoje; tira(/\bhoje\b/i); }
  else if (/(^|\s)amanh[ãa](?=[\s,.;!?]|$)/i.test(t)) { data = somarDias(hoje, 1); tira(/(^|\s)amanh[ãa](?=[\s,.;!?]|$)/i); }
  else if (md) {
    let ano = md[3] ? Number(md[3].length === 2 ? `20${md[3]}` : md[3]) : ah;
    const cand = `${ano}-${p2(Number(md[2]))}-${p2(Number(md[1]))}`;
    if (!md[3] && cand < hoje) ano++;
    data = `${ano}-${p2(Number(md[2]))}-${p2(Number(md[1]))}`;
    tira(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/);
  } else {
    const mdia = t.match(/\bdia\s+(\d{1,2})\b/i);
    if (mdia) {
      const dia = Number(mdia[1]);
      let ano = ah, mes = mh2;
      if (`${ano}-${p2(mes)}-${p2(dia)}` < hoje) { mes++; if (mes > 12) { mes = 1; ano++; } }
      const ultimo = new Date(ano, mes, 0).getDate();
      data = `${ano}-${p2(mes)}-${p2(Math.min(dia, ultimo))}`;
      tira(/\b(?:no\s+)?dia\s+\d{1,2}\b/i);
    } else {
      const i = SEMANA.findIndex((s) => new RegExp(`\\b${s}(-feira)?\\b`, "i").test(t));
      if (i >= 0) {
        const hojeDow = deIso(hoje).getDay();
        data = somarDias(hoje, ((i - hojeDow + 7) % 7) || 7);
        tira(new RegExp(`\\b(na |no )?${SEMANA[i]}(-feira)?\\b`, "i"));
      }
    }
  }

  const ehConta = valor != null || /\b(pagar|boleto|conta de|fatura|parcela|mensalidade|aluguel|iptu|ipva|condom[ií]nio)\b/i.test(baixo);
  const tipo: Sugestao["tipo"] = ehConta ? "conta" : hora || (data && /\b(consulta|m[eé]dic|dentista|reuni[aã]o|audi[eê]ncia|anivers[aá]rio|exame|encontro|almo[cç]o|jantar)\b/i.test(baixo)) ? "compromisso" : "tarefa";
  const titulo = t.replace(/\s+/g, " ").replace(/\s+([,.;])/g, "$1").trim().replace(/[,;-]+$/, "").trim();
  return { tipo, titulo: titulo.charAt(0).toUpperCase() + titulo.slice(1), data, hora, valor, repete: tipo === "conta" && repete === "nao" && /\b(luz|[aá]gua|internet|aluguel|condom[ií]nio|celular|cart[aã]o)\b/i.test(baixo) ? "mensal" : repete };
}

/** Passos pequenos para começar, conforme o tipo do bloco (para quebrar a inércia). */
export function passosPara(tipo: string, titulo: string): string[] {
  switch (tipo) {
    case "aula": return ["Abrir a aula no ponto em que parou", "Assistir/ler só o primeiro tópico", "Anotar 3 ideias com as suas palavras"];
    case "revisao": return ["Abrir a apostila da aula", "Fazer a folha em branco (5 min)", "Conferir e marcar o que esqueceu"];
    case "questoes": return ["Abrir as questões", "Fazer as 3 primeiras", "Ler o comentário das que errou"];
    case "conta": return ["Abrir o app do banco", `Pagar: ${titulo}`, "Marcar \"Paguei\""];
    case "compromisso": return ["Separar o que precisa levar", "Conferir o endereço e o horário", "Sair no horário marcado"];
    default: return ["Separar o que precisa", "Fazer só a primeira parte", "Decidir se continua"];
  }
}
