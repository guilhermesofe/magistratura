// Divisões da tela da apostila: apostila | galeria | quadros (Vade Mecum, G7…). Cada parte é uma fração, de 0 a 1.
export interface Divisoes { /** galeria, sem quadros ao lado */ sozinha: number; /** galeria, dividindo o seu lado com a apostila */ galeria: number; /** apostila + galeria, na tela toda */ lado: number; /** só a apostila, na tela toda (aula sem galeria) */ apostila: number; /** altura do quadro de cima */ linha: number }
/** De saída: com três partes, um terço para cada. */
export const DIVISOES: Divisoes = { sozinha: 0.52, galeria: 0.5, lado: 2 / 3, apostila: 0.5, linha: 0.5 };
export type Barra = "galeria" | "lado" | "linha";
/** Largura da barra de arrastar e o menor tamanho de cada parte, em pixels. */
export const BARRA = 8, MENOR = { apostila: 220, galeria: 260, quadro: 260, altura: 140 };

const entre = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
/** Leva uma barra até `px` (contado do começo da área que ela divide, que mede `total`). Só as duas partes vizinhas mudam. */
export function arrastarBarra(d: Divisoes, barra: Barra, px: number, total: number, tem: { galeria: boolean; quadros: boolean }): Divisoes {
  const util = Math.max(1, total - BARRA);
  if (barra === "linha") return { ...d, linha: entre(px, MENOR.altura, util - MENOR.altura) / util };
  if (barra === "galeria") { const v = 1 - entre(px, MENOR.apostila, util - MENOR.galeria) / util; return tem.quadros ? { ...d, galeria: v } : { ...d, sozinha: v }; }
  if (!tem.galeria) return { ...d, apostila: entre(px, MENOR.apostila, util - MENOR.quadro) / util };
  const apostila = (1 - d.galeria) * (d.lado * util - BARRA), esq = entre(px, apostila + BARRA + MENOR.galeria, util - MENOR.quadro); // a apostila fica como está
  return { ...d, lado: esq / util, galeria: entre(1 - apostila / Math.max(1, esq - BARRA), 0.05, 0.95) };
}
/** Dois cliques na barra: volta às partes iguais. */
export const partesIguais = (d: Divisoes, barra: Barra, tem: { galeria: boolean; quadros: boolean }): Divisoes =>
  barra === "linha" ? { ...d, linha: DIVISOES.linha } : !tem.quadros ? { ...d, sozinha: DIVISOES.sozinha } : tem.galeria ? { ...d, galeria: DIVISOES.galeria, lado: DIVISOES.lado } : { ...d, apostila: DIVISOES.apostila };
/** O que estava guardado, sem confiar em valor estragado. */
export const lerDivisoes = (g: Partial<Divisoes> | null | undefined): Divisoes =>
  Object.fromEntries(Object.entries(DIVISOES).map(([k, v]) => { const x = g?.[k as keyof Divisoes]; return [k, typeof x === "number" && x > 0.02 && x < 0.98 ? x : v]; })) as unknown as Divisoes;
/** Medidas em variáveis de CSS: durante o arraste só elas mudam (nada é montado de novo). */
export const variaveis = (d: Divisoes, tem: { galeria: boolean; quadros: boolean }): Record<string, string> =>
  ({ "--lado": String(tem.galeria ? d.lado : d.apostila), "--galeria": String(tem.quadros ? d.galeria : d.sozinha), "--linha": String(d.linha) });
