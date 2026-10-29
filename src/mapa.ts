// Mapa mental: regra no centro, galhos para requisitos e exceções. Coordenadas em px do quadro.

export interface No { id: number; texto: string; x: number; y: number; pai: number | null; cor: string }
export interface Ligacao { de: number; para: number }
export interface Mapa { nos: No[]; ligacoes: Ligacao[] }

export const CORES_MAPA = ["#b08d57", "#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#d35400"];

export function novoMapa(tema: string): Mapa {
  return { nos: [{ id: 1, texto: tema || "Tema da aula", x: 0, y: 0, pai: null, cor: CORES_MAPA[0] }], ligacoes: [] };
}

const proximoId = (m: Mapa) => Math.max(0, ...m.nos.map((n) => n.id)) + 1;

/**
 * Novo galho: filhos do centro se espalham em círculo; netos seguem a direção do pai,
 * abrindo em leque. Cada galho do centro ganha uma cor própria, herdada pelos netos.
 */
export function adicionarFilho(m: Mapa, paiId: number, texto = "Novo tópico"): { mapa: Mapa; id: number } {
  const pai = m.nos.find((n) => n.id === paiId)!;
  const irmaos = m.nos.filter((n) => n.pai === paiId).length;
  const id = proximoId(m);
  let x: number, y: number, cor: string;
  if (pai.pai === null) {
    const ang = -Math.PI / 2 + irmaos * (Math.PI / 3);
    x = pai.x + Math.cos(ang) * 230; y = pai.y + Math.sin(ang) * 170;
    cor = CORES_MAPA[(irmaos + 1) % CORES_MAPA.length];
  } else {
    const avo = m.nos.find((n) => n.id === pai.pai)!;
    const base = Math.atan2(pai.y - avo.y, pai.x - avo.x);
    const ang = base + (irmaos % 2 ? 1 : -1) * Math.ceil(irmaos / 2) * 0.45;
    x = pai.x + Math.cos(ang) * 190; y = pai.y + Math.sin(ang) * 110;
    cor = pai.cor;
  }
  return { mapa: { ...m, nos: [...m.nos, { id, texto, x: Math.round(x), y: Math.round(y), pai: paiId, cor }] }, id };
}

/** Remove o tópico e tudo o que pende dele (o centro não sai). */
export function remover(m: Mapa, id: number): Mapa {
  const alvo = m.nos.find((n) => n.id === id);
  if (!alvo || alvo.pai === null) return m;
  const fora = new Set([id]);
  let mudou = true;
  while (mudou) { mudou = false; for (const n of m.nos) if (n.pai !== null && fora.has(n.pai) && !fora.has(n.id)) { fora.add(n.id); mudou = true; } }
  return { nos: m.nos.filter((n) => !fora.has(n.id)), ligacoes: m.ligacoes.filter((l) => !fora.has(l.de) && !fora.has(l.para)) };
}

export function alternarLigacao(m: Mapa, de: number, para: number): Mapa {
  if (de === para) return m;
  const existe = m.ligacoes.some((l) => (l.de === de && l.para === para) || (l.de === para && l.para === de));
  return { ...m, ligacoes: existe ? m.ligacoes.filter((l) => !((l.de === de && l.para === para) || (l.de === para && l.para === de))) : [...m.ligacoes, { de, para }] };
}

export function atualizar(m: Mapa, id: number, campos: Partial<No>): Mapa {
  return { ...m, nos: m.nos.map((n) => (n.id === id ? { ...n, ...campos } : n)) };
}
