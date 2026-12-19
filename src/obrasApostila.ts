// Prumo — obras do palácio na margem da própria apostila: cada apostila vira a sua galeria.

/** Liga um pavilhão (tema) a uma aula e ao trecho da apostila onde as obras dele ficam. */
export interface PavilhaoNaApostila { galeria: string; pavilhao: string; materia: string; curso: string; aula: number; trecho: string }
/** Um número da obra (id "100-3": obra 100, número 3; número 0 = a obra e o porquê dela). */
export interface NumeroObra { id: string; numero: number; pavilhao: string; titulo?: string; nota?: string; trecho?: string }
export interface ObraNaMargem { obra: string; galeria: string; texto: string; trecho: string }

export const MARCA_OBRA = "🖼";

/** Pavilhões da aula aberta no Leitor. */
export function pavilhoesDaAula(mapa: PavilhaoNaApostila[], aula: { materia: string; curso: string | null; aula: number | null }) {
  return mapa.filter((p) => p.materia === aula.materia && p.curso === aula.curso && p.aula === aula.aula);
}

/** Junta os números de cada obra num cartão: título, porquê e os números em ordem. Obra sem conteúdo não entra. */
export function cartoesDasObras(numeros: NumeroObra[], pav: PavilhaoNaApostila): ObraNaMargem[] {
  const porObra = new Map<string, NumeroObra[]>();
  for (const n of numeros.filter((x) => x.pavilhao === pav.pavilhao)) {
    const k = n.id.split("-")[0];
    porObra.set(k, [...(porObra.get(k) ?? []), n]);
  }
  const out: ObraNaMargem[] = [];
  for (const [obra, l] of porObra) {
    l.sort((a, b) => a.numero - b.numero);
    const capa = l.find((x) => x.numero === 0);
    const resto = l.filter((x) => x.numero > 0 && (x.nota || x.titulo));
    const titulo = (capa?.titulo || "").replace(/^A obra:\s*/i, "").trim();
    if (!titulo && !capa?.nota && !resto.length) continue;
    const linhas = [`${MARCA_OBRA} ${titulo || `Obra ${obra}`} · ${pav.pavilhao}`];
    if (capa?.nota) linhas.push(capa.nota.trim());
    for (const n of resto) linhas.push(`${n.numero}. ${[n.titulo, n.nota].filter(Boolean).join(" — ").trim()}`);
    out.push({ obra, galeria: pav.galeria, texto: linhas.join("\n\n"), trecho: l.find((x) => x.trecho)?.trecho ?? pav.trecho });
  }
  return out;
}

/** 1ª linha do cartão: identifica a obra na nota gravada (para mostrar o 3D). */
export const cabecalho = (texto: string) => texto.split("\n")[0];

/** Número posto na obra (ponto 3D na peça) ligado por um fio a um trecho da apostila. */
export interface FioObra { n: number; p: [number, number, number]; arquivo: string; pagina: number; x: number; y: number }
export type FiosPorObra = Record<string, FioObra[]>;
export const CHAVE_FIOS = "obra.fios";
export const chaveObra = (galeria: string, obra: string) => `${galeria}#${obra}`;

const CORES_FIO = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#d35400", "#16a085", "#b7950b", "#c2185b"];
/** Cada obra tem a sua cor de fio (sempre a mesma), para os fios de obras diferentes não se confundirem. */
export function corDaObra(chave: string) {
  let h = 0;
  for (const c of chave) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return CORES_FIO[h % CORES_FIO.length];
}
export const proximoNumero = (l: FioObra[] = []) => l.reduce((m, f) => Math.max(m, f.n), 0) + 1;

/** Fio curvo e suave entre dois pontos da tela (sai na horizontal dos dois lados). */
export function caminhoDoFio(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = Math.max(40, Math.abs(b.x - a.x) * 0.5);
  const s = b.x < a.x ? -1 : 1;
  return `M ${a.x} ${a.y} C ${a.x + s * dx} ${a.y}, ${b.x - s * dx} ${b.y}, ${b.x} ${b.y}`;
}
