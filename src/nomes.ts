export type TipoArquivo = "apostila" | "slide" | "outro";

/** "Slide_3.pdf" é slide; "Aula_3.pdf" ou "Apostila 3.pdf" é apostila. */
export function tipoPeloNome(nome: string): TipoArquivo {
  if (/slide/i.test(nome)) return "slide";
  if (/aula|apostila|roteiro/i.test(nome)) return "apostila";
  return "outro";
}

/** Número da aula no nome do arquivo: "Aula_07.pdf", "Slide 7.pdf" → 7. */
export function numeroPeloNome(nome: string): number | null {
  const m = nome.match(/(?:aula|slide|apostila|roteiro)[\s_-]*0*(\d{1,3})/i);
  return m ? Number(m[1]) : null;
}

export const nomeDoCaminho = (caminho: string) => caminho.split(/[\\/]/).pop() ?? caminho;

