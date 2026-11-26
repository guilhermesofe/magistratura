export type Fonte = "pdf" | "flashcard" | "qconcursos" | "oral";

export interface EstadoSm2 {
  ef: number;
  repeticoes: number;
  intervalo: number;
}

/** Botões de feedback → qualidade na escala SM-2 (0–5). */
export const BOTOES = [
  { tecla: "1", rotulo: "Errei", qualidade: 1 },
  { tecla: "2", rotulo: "Difícil", qualidade: 2 },
  { tecla: "3", rotulo: "Bom", qualidade: 4 },
  { tecla: "4", rotulo: "Fácil", qualidade: 5 },
] as const;

/** Piso de intervalo da Prova Oral: evocação ativa profunda. */
export const PISO_ORAL_DIAS = 31;

export function calcularSm2(estado: EstadoSm2, qualidade: number, fonte: Fonte): EstadoSm2 {
  let { ef, repeticoes, intervalo } = estado;
  if (qualidade < 3) {
    repeticoes = 0;
    intervalo = 1;
  } else {
    repeticoes += 1;
    if (repeticoes === 1) intervalo = 1;
    else if (repeticoes === 2) intervalo = 6;
    else intervalo = Math.round(intervalo * ef);
  }
  // O EF é ajustado em toda avaliação, inclusive nos erros (SM-2 original)
  ef = Math.max(1.3, ef + (0.1 - (5 - qualidade) * (0.08 + (5 - qualidade) * 0.02)));
  // Regra da Prova Oral: nunca agendar com 30 dias ou menos
  if (fonte === "oral") intervalo = Math.max(intervalo, PISO_ORAL_DIAS);
  return { ef: Math.round(ef * 100) / 100, repeticoes, intervalo };
}

/** Data local no formato YYYY-MM-DD (evita o desvio de fuso do toISOString). */
export function dataLocal(deslocamentoDias = 0, base = new Date()): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + deslocamentoDias);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Aceita link completo (vídeo ou playlist) ou apenas o ID do vídeo. */
export function urlYoutube(gatilho: string): string {
  const g = gatilho.trim();
  if (/^https?:\/\//i.test(g)) return g;
  if (g.startsWith("PL") || g.startsWith("OLAK") || g.startsWith("RD")) return `https://music.youtube.com/playlist?list=${g}`;
  return `https://music.youtube.com/watch?v=${g}`;
}
