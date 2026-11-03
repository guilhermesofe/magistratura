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
  // páginas com menu e rodapé do site (ex.: ALMG): só o conteúdo principal
  const principal = html.match(/<main[\s>][\s\S]*<\/main>/i);
  if (principal) html = principal[0];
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
// sufixo colado ao número (28-A, 17-B); "Art. 1º - O Estado" (estilo das Constituições estaduais) não é sufixo
const RE_ARTIGO = /^Art\.\s*(\d[\d.]*)\s*[º°o]?(-[A-Z]{1,3}(?![a-zà-ú]))?\.?/;

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();

export function numeroDoArtigo(bruto: string, sufixo?: string): string {
  return bruto.replace(/\./g, "") + (sufixo ? "-" + sufixo.replace(/[\s-]/g, "") : "");
}

/** Bytes 0x80–0x9F do Windows-1252, para desfazer UTF-8 lido como Windows-1252. */
const CP1252 = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•–—˜™š›œ\u009DžŸ";

/**
 * Página em UTF-8 lida como Windows-1252 ("ConstituiÃ§Ã£o"): reconstrói os bytes e lê de novo.
 * Conserta as cópias já guardadas assim, sem precisar baixar a lei outra vez.
 */
export function consertarAcentos(texto: string): string {
  if ((texto.match(/Ã[\u0080-\u00BF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/g) ?? []).length < 5) return texto;
  const bytes: number[] = [];
  for (const ch of texto) {
    const c = ch.codePointAt(0)!;
    const i = CP1252.indexOf(ch);
    if (i >= 0) bytes.push(0x80 + i);
    else if (c < 256) bytes.push(c);
    else return texto; // caractere que não cabe em Windows-1252: o texto não é desse tipo
  }
  return new TextDecoder("utf-8").decode(new Uint8Array(bytes));
}

export function interpretarLei(html: string): Bloco[] {
  let linhas = linhasDoHtml(consertarAcentos(html));
  // Constituições: o texto começa no preâmbulo; antes dele só há menus e botões do site
  const preambulo = linhas.findIndex((l) => /^PREÂMBULO$/i.test(l.replace(/[\u0001\u0002]/g, "").trim()));
  if (preambulo > 0 && preambulo < 300 && !linhas.slice(0, preambulo).some((l) => /^Art\.\s*\d/.test(l))) linhas = linhas.slice(preambulo);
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

    if (/^ATO DAS DISPOSI[ÇC][ÕO]ES CONSTITUCIONAIS TRANSIT[ÓO]RIAS$/i.test(limpa)) {
      blocos.push({ tipo: "divisao", nivel: 1, rotulo: "ADCT", nome: "Ato das Disposições Constitucionais Transitórias", ancora: `d${blocos.length}` });
      artigo = null;
      divisaoPendente = null;
      continue;
    }
    if (div && limpa.length < 160) {
      const nivel = NIVEL[semAcento(div[1])] ?? 4;
      divisaoPendente = { tipo: "divisao", nivel, rotulo: `${div[1]} ${div[2]}`, nome: div[3] ?? "", ancora: `d${blocos.length}` };
      blocos.push(divisaoPendente);
      artigo = null;
      continue;
    }
    // nota da divisão ("(Seção acrescentada pela EC 40…)") antes do nome: o nome ainda vem
    if (divisaoPendente && !divisaoPendente.nome && /^\(.*\)\.?$/.test(limpa)) continue;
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

const RE_INICIO_PARAGRAFO = /^(Art\.\s*\d|§\s*\d|Parágrafo único|[IVXLC]+\s*[-–—.]\s|[a-z]\)\s|\d+\)\s|(PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O)\s+([IVXLCDM]+|[ÚU]NIC[AO]|\d+)\b|PREÂMBULO|ATO DAS DISPOSIÇÕES)/;

/**
 * Lei publicada em PDF: as linhas vêm quebradas pela largura da página. Junta as linhas do mesmo
 * parágrafo (novo parágrafo só em artigo, parágrafo, inciso, alínea, título…), tira cabeçalhos e
 * números de página repetidos e devolve um HTML simples que `interpretarLei` entende.
 */
export function htmlDeLinhasPdf(paginas: string[][]): string {
  // páginas de sumário (linhas terminadas em "........ 13") ficam de fora
  paginas = paginas.filter((p) => p.filter((l) => /\.{5,}\s*\d+\s*$/.test(l)).length < Math.max(3, p.length * 0.25));
  // linhas que se repetem no topo/rodapé de muitas páginas são cabeçalho ou rodapé
  const conta = new Map<string, number>();
  for (const p of paginas) for (const l of new Set([...p.slice(0, 3), ...p.slice(-3)])) conta.set(l, (conta.get(l) ?? 0) + 1);
  const repetida = (l: string) => paginas.length > 3 && (conta.get(l) ?? 0) > paginas.length / 3;
  const pars: string[] = [];
  // depois do texto consolidado vêm as emendas na íntegra, a redação original e o índice: ficam de fora
  const FIM = /^(EMENDA (À CONSTITUIÇÃO|CONSTITUCIONAL|Nº) |REDAÇÃO ORIGINAL DOS DISPOSITIVOS|ÍNDICE REMISSIVO$)/;
  paginas:
  for (const p of paginas) {
    for (const bruta of p) {
      const l = bruta.replace(/\s+/g, " ").trim();
      if (FIM.test(l) && pars.some((x) => x.startsWith("Art."))) break paginas;
      if (!l || /^\d{1,4}$/.test(l) || repetida(bruta)) continue;
      const anterior = pars[pars.length - 1];
      const divisao = anterior !== undefined && /^(T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|LIVRO|PARTE)\s+\S+$/.test(anterior);
      if (!anterior || RE_INICIO_PARAGRAFO.test(l) || divisao || /[.:;]$/.test(anterior) && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ(]/.test(l) && l === l.toUpperCase())
        pars.push(l);
      else pars[pars.length - 1] = anterior.endsWith("-") ? anterior.slice(0, -1) + l : `${anterior} ${l}`;
    }
  }
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<html><body>${pars.map((x) => `<p>${esc(x)}</p>`).join("\n")}</body></html>`;
}
