/** Motor comum dos jogos: dificuldade que se adapta, combo, XP, recordes, erros em repetição espaçada e som. */
import { lerPreferencia, salvarPreferencia } from "../db";

/** Nível 1–10. Sobe com 3 acertos seguidos, desce com 2 erros seguidos: mantém perto de 80% de acerto. */
export interface Ritmo { nivel: number; seguidosOk: number; seguidosErro: number; combo: number; melhorCombo: number; acertos: number; erros: number; xp: number }
export const RITMO_INICIAL = (nivel = 3): Ritmo => ({ nivel, seguidosOk: 0, seguidosErro: 0, combo: 0, melhorCombo: 0, acertos: 0, erros: 0, xp: 0 });

/** Multiplicador do combo: x1, x2 a partir de 3, x3 a partir de 6, x4 a partir de 10. */
export const multiplicador = (combo: number) => (combo >= 10 ? 4 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1);

export function responder(r: Ritmo, acertou: boolean, rapido = false): { ritmo: Ritmo; ganho: number; subiu: boolean; desceu: boolean } {
  if (acertou) {
    const combo = r.combo + 1;
    const ganho = (10 + r.nivel * 2 + (rapido ? 5 : 0)) * multiplicador(combo);
    const seguidosOk = r.seguidosOk + 1;
    const subiu = seguidosOk >= 3 && r.nivel < 10;
    return { ritmo: { ...r, combo, melhorCombo: Math.max(r.melhorCombo, combo), acertos: r.acertos + 1, xp: r.xp + ganho,
      seguidosOk: subiu ? 0 : seguidosOk, seguidosErro: 0, nivel: subiu ? r.nivel + 1 : r.nivel }, ganho, subiu, desceu: false };
  }
  const seguidosErro = r.seguidosErro + 1;
  const desceu = seguidosErro >= 2 && r.nivel > 1;
  return { ritmo: { ...r, combo: 0, erros: r.erros + 1, seguidosOk: 0, seguidosErro: desceu ? 0 : seguidosErro, nivel: desceu ? r.nivel - 1 : r.nivel },
    ganho: 0, subiu: false, desceu };
}

export const acerto = (r: Ritmo) => (r.acertos + r.erros ? r.acertos / (r.acertos + r.erros) : 0);
/** Estrelas da partida: 3 com ≥ 90%, 2 com ≥ 75%, 1 com ≥ 50%, 0 abaixo. */
export const estrelasDaPartida = (r: Ritmo) => { const a = acerto(r); return a >= 0.9 ? 3 : a >= 0.75 ? 2 : a >= 0.5 ? 1 : 0; };
/** Segundos por pergunta: encurta conforme o nível (de 40 s no nível 1 a 13 s no nível 10). */
export const segundosPorPergunta = (nivel: number) => Math.max(13, 43 - nivel * 3);

// ---------- Erros em repetição espaçada ----------
/** Cada erro volta em 1, 3, 7, 15 e 30 dias; acertou na volta, sobe um degrau; errou, recomeça. */
export interface Erro { chave: string; jogo: string; frente: string; verso: string; degrau: number; volta: string }
const DEGRAUS = [1, 3, 7, 15, 30];
const CHAVE_ERROS = "jogos.erros";
const somaDias = (iso: string, d: number) => { const x = new Date(iso + "T12:00:00"); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };

export async function lerErros(): Promise<Erro[]> {
  try { return JSON.parse((await lerPreferencia(CHAVE_ERROS)) ?? "[]"); } catch { return []; }
}
export function registrarNaRevisao(lista: Erro[], e: Omit<Erro, "degrau" | "volta">, acertou: boolean, hoje: string): Erro[] {
  const atual = lista.find((x) => x.chave === e.chave);
  if (!atual && acertou) return lista;
  const resto = lista.filter((x) => x.chave !== e.chave);
  if (!atual) return [...resto, { ...e, degrau: 0, volta: somaDias(hoje, DEGRAUS[0]) }];
  if (!acertou) return [...resto, { ...atual, degrau: 0, volta: somaDias(hoje, DEGRAUS[0]) }];
  const degrau = atual.degrau + 1;
  return degrau >= DEGRAUS.length ? resto : [...resto, { ...atual, degrau, volta: somaDias(hoje, DEGRAUS[degrau]) }];
}
export async function anotarErro(e: Omit<Erro, "degrau" | "volta">, acertou: boolean, hoje: string) {
  const nova = registrarNaRevisao(await lerErros(), e, acertou, hoje);
  await salvarPreferencia(CHAVE_ERROS, JSON.stringify(nova));
}
export const vencidos = (lista: Erro[], jogo: string, hoje: string) => lista.filter((e) => e.jogo === jogo && e.volta <= hoje);

// ---------- Recordes ----------
export async function recorde(jogo: string): Promise<number> { return Number((await lerPreferencia(`jogos.recorde.${jogo}`)) ?? 0); }
export async function salvarRecorde(jogo: string, xp: number): Promise<boolean> {
  const antes = await recorde(jogo);
  if (xp <= antes) return false;
  await salvarPreferencia(`jogos.recorde.${jogo}`, String(xp));
  return true;
}

// ---------- Som (opcional, desligado por padrão) ----------
let ctx: AudioContext | null = null;
let ligado = false;
export const somLigado = () => ligado;
export async function carregarSom() { ligado = (await lerPreferencia("jogos.som")) === "1"; return ligado; }
export async function alternarSom() { ligado = !ligado; await salvarPreferencia("jogos.som", ligado ? "1" : "0"); return ligado; }
export function tocar(tipo: "acerto" | "erro" | "combo" | "nivel" | "vitoria" | "virar") {
  if (!ligado) return;
  try {
    ctx ??= new AudioContext();
    const notas: Record<typeof tipo, number[]> = {
      acerto: [660, 880], erro: [220, 165], combo: [660, 880, 1100], nivel: [523, 659, 784, 1047], vitoria: [523, 659, 784, 1047, 1319], virar: [440],
    };
    notas[tipo].forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = tipo === "erro" ? "sawtooth" : "triangle";
      o.frequency.value = f;
      const t = ctx!.currentTime + i * 0.08;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch { /* sem áudio */ }
}
