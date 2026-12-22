// Prumo — alternativas fora de ordem: quase todos os gabaritos caíam na letra B (663 de 743), dava para acertar sem ler.
export interface Alternativa { /** letra mostrada na tela */ letra: string; /** letra do banco (é a que se grava) */ original: string; texto: string }
interface Base { enunciado: string; alternativas: Record<string, string>; comentario?: string | null; gabarito_preliminar?: string | null }

/** Alguma parte da questão cita a letra ou depende da ordem ("letra B", "gabarito D", "as alternativas anteriores")? */
const CITA = /\b(?:letras?|alternativas?|op[çc](?:ão|ões)|assertivas?|gabarito)\s*:?\s*["“'(]*[A-E](?![\wÀ-ú-])|^\s*\(?[A-E]\)|\b(?:alternativas|op[çc]ões|respostas|assertivas|todas as|nenhuma das)\s+(?:anteriores|acima|abaixo)|\b(?:todas|nenhuma) das (?:alternativas|op[çc]ões|respostas)/im;
export function dependeDaOrdem(q: Base): boolean {
  return !!q.gabarito_preliminar || CITA.test([q.enunciado, q.comentario ?? "", ...Object.values(q.alternativas)].join("\n"));
}

/** As alternativas em ordem nova (Fisher–Yates), com as letras A, B, C… na sequência da tela. */
export function misturar(q: Base, sorteio: () => number = Math.random): Alternativa[] {
  const l = Object.entries(q.alternativas);
  const letras = l.map(([k]) => k);
  if (!dependeDaOrdem(q)) for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l.map(([original, texto], i) => ({ letra: letras[i], original, texto }));
}
