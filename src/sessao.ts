/** Aviso das sessões do Arthur: durante a sessão e nos 30 min antes. */
export interface Sessao { hora: string | null; duracao_min: number }
export type Aviso = { tipo: "agora" | "logo"; inicio: string; fim: string; faltam: number } | null;

const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}h${String(m % 60).padStart(2, "0")}`;

export function avisoSessao(lista: Sessao[], agoraMin: number): Aviso {
  for (const s of lista) {
    if (!s.hora) continue;
    const [h, m] = s.hora.split(":").map(Number);
    const ini = h * 60 + m, fim = ini + s.duracao_min;
    if (agoraMin >= ini && agoraMin < fim) return { tipo: "agora", inicio: hm(ini), fim: hm(fim), faltam: 0 };
    if (agoraMin >= ini - 30 && agoraMin < ini) return { tipo: "logo", inicio: hm(ini), fim: hm(fim), faltam: ini - agoraMin };
  }
  return null;
}

/** Sessão fixa da semana (dia 0 = domingo … 6 = sábado). */
export interface SessaoSemana { dia: number; hora: string; duracao: number; quinzenal?: boolean; inicio?: string /* AAAA-MM-DD da 1ª sessão (quinzenal) */ }
export const SESSOES_PADRAO: SessaoSemana[] = [
  { dia: 1, hora: "18:00", duracao: 180 }, { dia: 4, hora: "19:00", duracao: 60 },
  { dia: 5, hora: "09:30", duracao: 60 }, { dia: 6, hora: "09:00", duracao: 60 },
];
export const TITULO_SESSAO = "Sessões do Arthur — silêncio, não entrar no quarto";

/** Datas das próximas `semanas` semanas, a partir de `hoje` (AAAA-MM-DD), para cada sessão. */
export function datasDasSessoes(lista: SessaoSemana[], hoje: string, semanas = 52): { data: string; hora: string; duracao: number }[] {
  const [a, m, d] = hoje.split("-").map(Number);
  const saida: { data: string; hora: string; duracao: number }[] = [];
  for (let i = 0; i < semanas * 7; i++) {
    const dt = new Date(a, m - 1, d + i);
    const data = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    for (const s of lista) {
      if (s.dia !== dt.getDay()) continue;
      if (s.quinzenal && s.inicio) {
        const [ia, im, id] = s.inicio.split("-").map(Number);
        const dias = Math.round((dt.getTime() - new Date(ia, im - 1, id).getTime()) / 86_400_000);
        if (dias < 0 || Math.floor(dias / 7) % 2 !== 0) continue;
      }
      saida.push({ data, hora: s.hora, duracao: s.duracao });
    }
  }
  return saida.sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora));
}
