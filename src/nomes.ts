export type TipoArquivo = "apostila" | "slide" | "resumo" | "conto" | "musica" | "imagem" | "mapa_mental" | "outro";

/** Formatos aceitos na biblioteca (espelha a lista do back-end em arquivos.rs). */
export const EXTENSOES = ["pdf", "docx", "mp3", "m4a", "wav", "ogg", "webm", "png", "jpg", "jpeg", "webp", "gif"];

const AUDIO = ["mp3", "m4a", "wav", "ogg"];
const IMAGEM = ["png", "jpg", "jpeg", "webp", "gif"];

export type Formato = "pdf" | "docx" | "audio" | "imagem";

export function extensao(nome: string): string {
  return nome.split(".").pop()?.toLowerCase() ?? "";
}

export function formatoPeloNome(nome: string): Formato {
  const ext = extensao(nome);
  if (AUDIO.includes(ext)) return "audio";
  if (IMAGEM.includes(ext)) return "imagem";
  if (ext === "docx") return "docx";
  return "pdf";
}

/**
 * Tipo do material pelo nome e formato: "Slide_3.pdf" é slide, "Aula_3.pdf" é apostila,
 * "conto_da_solidariedade.docx" é conto, um .mp3 é música, "mapa mental.png" é mapa mental.
 */
export function tipoPeloNome(nome: string): TipoArquivo {
  switch (formatoPeloNome(nome)) {
    case "audio":
      return "musica";
    case "imagem":
      return /mapa/i.test(nome) ? "mapa_mental" : "imagem";
    case "docx":
      return /conto|hist[oó]ria|f[aá]bula/i.test(nome) ? "conto" : "resumo";
    default:
      if (/slide/i.test(nome)) return "slide";
      if (/aula|apostila|roteiro/i.test(nome)) return "apostila";
      if (/resumo|esquema/i.test(nome)) return "resumo";
      return "outro";
  }
}

/** Número da aula no nome do arquivo: "Aula_07.pdf", "Slide 7.pdf" → 7. */
export function numeroPeloNome(nome: string): number | null {
  const m = nome.match(/(?:aula|slide|apostila|roteiro)[\s_-]*0*(\d{1,3})/i);
  return m ? Number(m[1]) : null;
}

export const nomeDoCaminho = (caminho: string) => caminho.split(/[\\/]/).pop() ?? caminho;

export const MIME: Record<string, string> = {
  mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg", webm: "audio/webm",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif",
};

/** Ano no nome do arquivo ("Aula_8_2025.pdf" → 2025); sem ano, 0. */
export function anoPeloNome(nome: string): number {
  const m = nome.match(/(?:^|[\s_-])(20\d{2})(?=[\s_.-]|$)/);
  return m ? Number(m[1]) : 0;
}

/**
 * Quando a mesma aula e o mesmo tipo aparecem em mais de uma versão
 * ("Aula_8.pdf" e "Aula_8_2025.pdf"), fica só a mais recente. O ano vem do
 * nome ou, quando informado em `anos`, da data gravada no próprio PDF.
 */
export function separarVersoes(
  nomes: string[],
  anos: Record<string, number> = {},
): { manter: string[]; antigos: { nome: string; por: string }[] } {
  const ano = (n: string) => Math.max(anoPeloNome(nomeDoCaminho(n)), anos[n] ?? 0);
  const grupos = new Map<string, string[]>();
  const manter: string[] = [];
  for (const nome of nomes) {
    const n = numeroPeloNome(nomeDoCaminho(nome));
    if (n === null) {
      manter.push(nome);
      continue;
    }
    const chave = `${tipoPeloNome(nomeDoCaminho(nome))}:${n}`;
    grupos.set(chave, [...(grupos.get(chave) ?? []), nome]);
  }
  const antigos: { nome: string; por: string }[] = [];
  for (const versoes of grupos.values()) {
    const [nova, ...resto] = [...versoes].sort((a, b) => ano(b) - ano(a));
    manter.push(nova);
    for (const velho of resto) antigos.push({ nome: velho, por: nova });
  }
  return { manter, antigos };
}
