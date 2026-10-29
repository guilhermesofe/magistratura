/** Interpreta o HTML de uma lei publicada no Planalto em blocos para leitura. */

export interface Trecho {
  texto: string;
  revogado: boolean;
}

export type Bloco =
  | { tipo: "cabecalho"; linhas: Trecho[][] }
  | { tipo: "divisao"; nivel: number; rotulo: string; nome: string; ancora: string }
  | { tipo: "artigo"; numero: string; ancora: string; linhas: Trecho[][] };

const INICIO_REV = "\u0001";
const FIM_REV = "\u0002";

const ENTIDADES: Record<string, string> = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ordm: "º", ordf: "ª", sect: "§", deg: "°",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú",
  agrave: "à", Agrave: "À", acirc: "â", ecirc: "ê", ocirc: "ô", Acirc: "Â", Ecirc: "Ê", Ocirc: "Ô", atilde: "ã", otilde: "õ",
  Atilde: "Ã", Otilde: "Õ", ccedil: "ç", Ccedil: "Ç", uuml: "ü", Uuml: "Ü", ndash: "–", mdash: "—", hellip: "…",
  laquo: "«", raquo: "»", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", middot: "·",
};

export function decodificarEntidades(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, c: string) => {
    if (c[0] === "#") return String.fromCodePoint(c[1].toLowerCase() === "x" ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10));
    return ENTIDADES[c] ?? m;
  });
}

/** HTML → linhas de texto, marcando o que estava riscado (revogado). */
export function linhasDoHtml(html: string): string[] {
  let s = html
    .replace(/<(head|script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    // Quebras do código-fonte não são quebras do texto: o Planalto corta parágrafos no meio
    .replace(/\s+/g, " ")
    .replace(/<(strike|s|del)\b[^>]*>/gi, INICIO_REV)
    .replace(/<\/(strike|s|del)>/gi, FIM_REV)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|tr|td|table|center|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, "");
  s = decodificarEntidades(s);
  return s
    .split("\n")
    .map((l) => l.replace(/[ \t\r ]+/g, " ").trim())
    .filter((l) => l.replace(new RegExp(`[${INICIO_REV}${FIM_REV}\\s]`, "g"), "") !== "");
}

/** Divide uma linha em trechos vigentes e revogados, mantendo o estado entre linhas. */
function trechos(linha: string, estado: { dentro: boolean }): Trecho[] {
  const res: Trecho[] = [];
  let atual = "";
  for (const ch of linha) {
    if (ch === INICIO_REV || ch === FIM_REV) {
      if (atual) res.push({ texto: atual, revogado: estado.dentro });
      atual = "";
      estado.dentro = ch === INICIO_REV;
    } else {
      atual += ch;
    }
  }
  if (atual) res.push({ texto: atual, revogado: estado.dentro });
  return res.filter((t) => t.texto.trim());
}

const RE_DIVISAO = /^(PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|Se[çc][ãa]o|Subse[çc][ãa]o)\s+([IVXLCDM]+|[ÚU]NIC[AO]|\d+)\b\.?\s*(.*)$/;
const NIVEL: Record<string, number> = { PARTE: 1, LIVRO: 1, TITULO: 2, CAPITULO: 3, SECAO: 4, SUBSECAO: 5 };
const RE_ARTIGO = /^Art\.\s*(\d[\d.]*)\s*[º°o]?\s*(-\s*[A-Z]+)?\.?/;

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();

export function numeroDoArtigo(bruto: string, sufixo?: string): string {
  return bruto.replace(/\./g, "") + (sufixo ? "-" + sufixo.replace(/[\s-]/g, "") : "");
}

export function interpretarLei(html: string): Bloco[] {
  const linhas = linhasDoHtml(html);
  const blocos: Bloco[] = [];
  const estado = { dentro: false };
  let cabecalho: Trecho[][] = [];
  let artigo: Extract<Bloco, { tipo: "artigo" }> | null = null;
  let divisaoPendente: Extract<Bloco, { tipo: "divisao" }> | null = null;
  const vistos = new Map<string, number>();

  for (const linha of linhas) {
    const limpa = linha.replace(/[\u0001\u0002]/g, "").trim();
    const partes = trechos(linha, estado);
    const div = limpa.match(RE_DIVISAO);
    const art = limpa.match(RE_ARTIGO);

    if (div && limpa.length < 160) {
      const nivel = NIVEL[semAcento(div[1])] ?? 4;
      divisaoPendente = { tipo: "divisao", nivel, rotulo: `${div[1]} ${div[2]}`, nome: div[3] ?? "", ancora: `d${blocos.length}` };
      blocos.push(divisaoPendente);
      artigo = null;
      continue;
    }
    // o nome da divisão costuma vir na linha seguinte ("DOS DIREITOS FUNDAMENTAIS")
    if (divisaoPendente && !divisaoPendente.nome && !art && limpa.length < 160) {
      divisaoPendente.nome = limpa;
      divisaoPendente = null;
      continue;
    }
    divisaoPendente = null;

    if (art) {
      const numero = numeroDoArtigo(art[1], art[2]);
      const repeticao = vistos.get(numero) ?? 0;
      vistos.set(numero, repeticao + 1);
      artigo = { tipo: "artigo", numero, ancora: `art${numero}${repeticao ? `_${repeticao}` : ""}`, linhas: [partes] };
      blocos.push(artigo);
      continue;
    }
    if (artigo) artigo.linhas.push(partes);
    else if (!blocos.length) cabecalho.push(partes);
    else blocos.push({ tipo: "cabecalho", linhas: [partes] });
  }
  if (cabecalho.length) blocos.unshift({ tipo: "cabecalho", linhas: cabecalho });
  return blocos;
}

/** Nota de alteração do Planalto, como "(Redação dada pela Lei nº 13.964, de 2019)". */
export const RE_NOTA = /\((?:Reda[çc][ãa]o dada|Inclu[íi]d[oa]|Revogad[oa]|Vide|Vig[êe]ncia|Regulamento|Renumerad[oa]|Acrescid[oa]|Promulga|Produ[çc][ãa]o de efeito|Vetad[oa])[^)]*\)/gi;
