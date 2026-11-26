// FSRS (Free Spaced Repetition Scheduler, versão 4.5, a adotada pelo Anki desde 2023), com os pesos padrão.
// Modela a memória de cada aula por estabilidade (S, em dias) e dificuldade (D, de 1 a 10) e marca a próxima
// revisão para quando a chance de lembrar cair a 90%. Os pesos padrão vêm de milhões de revisões; depois de
// algumas semanas de histórico, dá para ajustá-los ao seu ritmo.
import { PISO_ORAL_DIAS, type Fonte } from "./sm2";

export const PESOS = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5, FACTOR = 19 / 81;
export const RETENCAO = 0.9;
const MAX_DIAS = 365;

export interface EstadoFsrs { s: number | null; d: number | null; ultima: string | null; intervalo: number; ef: number; nRevisoes: number }

/** Botões (qualidade 0 a 5 do VerLex) → nota do FSRS: 1 errei, 2 difícil, 3 bom, 4 fácil. */
export const notaFsrs = (q: number) => (q <= 1 ? 1 : q <= 2 ? 2 : q <= 4 ? 3 : 4);

const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const retencao = (t: number, s: number) => Math.pow(1 + (FACTOR * t) / s, DECAY);
const intervaloPara = (s: number) => lim(Math.round((s / FACTOR) * (Math.pow(RETENCAO, 1 / DECAY) - 1)), 1, MAX_DIAS);
const d0 = (g: number) => lim(PESOS[4] - (g - 3) * PESOS[5], 1, 10);

export function proximaFsrs(e: EstadoFsrs, qualidade: number, fonte: Fonte, diasDesdeUltima: number): { s: number; d: number; intervalo: number } {
  const g = notaFsrs(qualidade);
  let s: number, d: number;
  if (e.s == null || e.d == null) {
    if (e.nRevisoes === 0) {
      // Primeira avaliação desta aula
      s = PESOS[g - 1];
      d = d0(g);
    } else {
      // Vinha do SM-2: aproveita o intervalo e o fator de facilidade como ponto de partida
      s = Math.max(1, e.intervalo);
      d = lim(10 - ((e.ef - 1.3) / 1.2) * 5, 1, 10);
    }
    if (e.nRevisoes === 0) return fechar(s, d, fonte);
  } else { s = e.s; d = e.d; }
  const r = retencao(Math.max(0, diasDesdeUltima), s);
  const dNova = lim(PESOS[7] * d0(3) + (1 - PESOS[7]) * (d - PESOS[6] * (g - 3)), 1, 10);
  const sNova = g === 1
    ? PESOS[11] * Math.pow(dNova, -PESOS[12]) * (Math.pow(s + 1, PESOS[13]) - 1) * Math.exp(PESOS[14] * (1 - r))
    : s * (Math.exp(PESOS[8]) * (11 - dNova) * Math.pow(s, -PESOS[9]) * (Math.exp(PESOS[10] * (1 - r)) - 1) * (g === 2 ? PESOS[15] : 1) * (g === 4 ? PESOS[16] : 1) + 1);
  return fechar(Math.min(sNova, s * 50), dNova, fonte);
}

function fechar(s: number, d: number, fonte: Fonte) {
  let intervalo = intervaloPara(s);
  if (fonte === "oral") intervalo = Math.max(intervalo, PISO_ORAL_DIAS);
  return { s: Math.round(s * 1000) / 1000, d: Math.round(d * 1000) / 1000, intervalo };
}
