/** Citação de outra apostila dentro de uma anotação: [[apostila:ID#PÁGINA|rótulo]]. */
export interface Citacao { arquivoId: number; pagina: number; rotulo: string }

const RE = /\[\[apostila:(\d+)#(\d+)\|([^\]]*)\]\]/g;

export function citacao(arquivoId: number, pagina: number, rotulo: string): string {
  return `[[apostila:${arquivoId}#${pagina}|${rotulo.replace(/[[\]|]/g, " ").trim()}]]`;
}

/** Divide o texto em trechos simples e citações, na ordem. */
export function partesDaNota(texto: string): (string | Citacao)[] {
  const partes: (string | Citacao)[] = [];
  let ultimo = 0;
  for (const m of texto.matchAll(RE)) {
    if (m.index! > ultimo) partes.push(texto.slice(ultimo, m.index));
    partes.push({ arquivoId: Number(m[1]), pagina: Number(m[2]), rotulo: m[3] });
    ultimo = m.index! + m[0].length;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

/** Texto da nota sem a marcação das citações (para dicas e buscas). */
export const textoSimples = (texto: string) =>
  partesDaNota(texto).map((p) => (typeof p === "string" ? p : `→ ${p.rotulo}, p. ${p.pagina}`)).join("");
