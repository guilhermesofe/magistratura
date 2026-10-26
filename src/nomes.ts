export type TipoArquivo = "apostila" | "slide" | "resumo" | "conto" | "musica" | "imagem" | "mapa_mental" | "outro";

/** Formatos aceitos na biblioteca (espelha a lista do back-end em arquivos.rs). */
export const EXTENSOES = ["pdf", "docx", "mp3", "m4a", "wav", "ogg", "png", "jpg", "jpeg", "webp", "gif"];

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
  mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif",
};
