// Mnemônicos feitos por você: sigla, frase ou imagem para uma lista da aula, e a correção do "complete a lista".

const PARADAS = new Set(["a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em", "no", "na", "nos", "nas", "ao", "aos", "à", "às", "por", "para", "com", "um", "uma"]);
const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const palavras = (s: string) => (s.match(/[\p{L}\d]+/gu) ?? []).filter((p) => !PARADAS.has(p.toLowerCase()));

/** Sigla com a primeira sílaba (até 2 letras) de cada item: Legalidade, Impessoalidade… → "LeIm…". Uma letra só se pedir. */
export function sugerirSigla(itens: string[], letras: 1 | 2 = 1): string {
  return itens.map((i) => palavras(i)[0] ?? "").filter(Boolean)
    .map((p) => (letras === 1 ? p[0].toUpperCase() : p[0].toUpperCase() + (p[1] ?? "").toLowerCase())).join(letras === 1 ? "" : "-");
}

/** A frase serve se as palavras dela começam, na ordem, pelas mesmas letras dos itens. */
export function conferirFrase(frase: string, itens: string[]): { ok: boolean; esperado: string; obtido: string } {
  const esperado = itens.map((i) => sem(palavras(i)[0]?.[0] ?? "")).join("").toUpperCase();
  const obtido = palavras(frase).map((p) => sem(p[0])).join("").toUpperCase().slice(0, esperado.length);
  return { ok: !!esperado && obtido === esperado, esperado, obtido };
}

/**
 * Corrige o "complete a lista": cada resposta casa com um item ainda não achado se compartilha
 * a palavra principal (radical de 5 letras). A ordem não importa.
 */
export function corrigirLista(respostas: string[], itens: string[]): { achados: number[]; faltaram: number[] } {
  const radicais = (s: string) => palavras(sem(s)).map((p) => p.slice(0, 5)).filter((p) => p.length >= 3);
  const livres = new Set(itens.map((_, i) => i));
  const achados: number[] = [];
  for (const r of respostas.filter((x) => x.trim())) {
    const rr = radicais(r);
    const i = [...livres].find((k) => { const ri = radicais(itens[k]); return ri.length > 0 && rr.includes(ri[0]); })
      ?? [...livres].find((k) => radicais(itens[k]).some((p) => rr.includes(p)));
    if (i !== undefined) { livres.delete(i); achados.push(i); }
  }
  return { achados, faltaram: [...livres] };
}
