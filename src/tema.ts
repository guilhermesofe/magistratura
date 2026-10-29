// Aproxima conteúdo (questões, curiosidades) do tema de uma aula pelas palavras do título.

const PARADAS = new Set([
  "aula", "aulas", "direito", "direitos", "parte", "geral", "gerais", "intensivo", "sobre", "para", "pelo", "pela", "como",
  "entre", "seus", "suas", "outros", "outras", "demais", "teoria", "nocoes", "introducao", "continuacao", "especie", "especies",
  "aspectos", "principais", "tema", "temas", "questoes", "revisao", "modulo", "capitulo", "segundo", "primeiro",
]);

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** Radical grosseiro: as 6 primeiras letras bastam para juntar "fiança/fiador", "mandato/mandatário". */
const radical = (p: string) => p.slice(0, 6);

/** Radicais do título da aula, sem o "Aula 07 ·" e sem palavras vazias. */
export function radicaisDoTema(titulo: string): string[] {
  const limpo = semAcento(titulo.replace(/^Aula\s+\S+\s*·\s*/i, ""));
  return [...new Set((limpo.match(/[a-z]{4,}/g) ?? []).filter((p) => !PARADAS.has(p)).map(radical))];
}

/** Quantos radicais do tema aparecem no texto. */
export function pontuar(texto: string, radicais: string[]): number {
  if (!radicais.length) return 0;
  const presentes = new Set((semAcento(texto).match(/[a-z]{4,}/g) ?? []).map(radical));
  return radicais.filter((r) => presentes.has(r)).length;
}

/** Só o que fala do tema, do mais ao menos aderente. */
export function filtrarPorTema<T>(lista: T[], titulo: string, texto: (x: T) => string, limite = Infinity): T[] {
  const r = radicaisDoTema(titulo);
  return lista
    .map((x, i) => ({ x, i, p: pontuar(texto(x), r) }))
    .filter((o) => o.p > 0)
    .sort((a, b) => b.p - a.p || a.i - b.i)
    .slice(0, limite)
    .map((o) => o.x);
}
