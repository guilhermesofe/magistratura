// Prumo — revisão de português da prova escrita, feita no próprio PC (sem internet, sem IA).
// Regras dos erros mais cobrados em provas discursivas. É uma lista de avisos para você conferir.

export interface Aviso { trecho: string; dica: string }

type Regra = [RegExp, string | ((m: RegExpExecArray) => string)];

/** Palavras jurídicas comuns escritas sem acento. */
const SEM_ACENTO: Record<string, string> = {
  constituicao: "Constituição", juridico: "jurídico", juridica: "jurídica", publico: "público", publica: "pública",
  codigo: "código", artigo: "", republica: "República", poder: "", principio: "princípio", principios: "princípios",
  materia: "matéria", servico: "serviço", tambem: "também", entao: "então", nao: "não", sao: "são", ja: "já",
  so: "só", alem: "além", porem: "porém", conteudo: "conteúdo", maximo: "máximo", minimo: "mínimo", ambito: "âmbito",
  merito: "mérito", juizo: "juízo", juiz: "", ministerio: "Ministério", supremo: "", tribunal: "", legitimo: "legítimo",
  legitima: "legítima", democratico: "democrático", historico: "histórico", politico: "político", politica: "política",
  economico: "econômico", direitos: "", individuo: "indivíduo", hipotese: "hipótese", hipoteses: "hipóteses",
  analise: "análise", carater: "caráter", propria: "própria", proprio: "próprio", unico: "único", unica: "única",
  sumula: "súmula", sumulas: "súmulas", acordao: "acórdão", orgao: "órgão", orgaos: "órgãos", funcao: "função",
  decisao: "decisão", protecao: "proteção", relacao: "relação", relacoes: "relações", obrigacao: "obrigação",
  execucao: "execução", acao: "ação", acoes: "ações", sancao: "sanção", eficacia: "eficácia", vigencia: "vigência",
  competencia: "competência", existencia: "existência", ausencia: "ausência", sentenca: "sentença", possivel: "possível",
  impossivel: "impossível", responsavel: "responsável", aplicavel: "aplicável", necessario: "necessário",
  necessaria: "necessária", contrario: "contrário", minorias: "", voce: "você", pais: "",
};

const REGRAS: Regra[] = [
  [/\b(\w+)\s+\1\b/gi, (m) => `Palavra repetida: "${m[1]}".`],
  [/\ba nível de\b/gi, "\"A nível de\" é condenado. Use \"em nível de\" ou \"no âmbito de\"."],
  [/\bhaviam\s+(?:muitos|muitas|vários|várias|casos|pessoas|dúvidas|\w+s)\b/gi, "\"Haver\" no sentido de existir não vai para o plural: \"havia\"."],
  [/\bfazem\s+\w+\s+anos\b|\bfazem\s+anos\b/gi, "\"Fazer\" indicando tempo não vai para o plural: \"faz dois anos\"."],
  [/\bo mesmo\b|\ba mesma\b|\bos mesmos\b|\bas mesmas\b/gi, "Evite \"o mesmo\" como pronome. Prefira \"ele\", \"este\" ou repita o termo."],
  [/\bafim de\b/gi, "Finalidade é \"a fim de\" (separado)."],
  [/\bpor que\s*[.!]|\bporquê\b(?!\s)/gi, ""],
  [/\bmal\s+(?:educado|feito)\b/gi, ""],
  [/(?<!\p{L})à\s+(?:partir|ser|fazer|ver|dizer|um|uma|ele|eles|esta|este|essa|esse|qualquer|cada|todo|toda|nível)\b/giu, "Não há crase antes de verbo, de \"um/uma\", de pronome ou de \"cada/todo\"."],
  [/(?<!\p{L})à\s+(?:o|os)\b/giu, "Crase antes de palavra masculina está errada."],
  [/\bas vezes\b/gi, "Locução adverbial feminina leva crase: \"às vezes\"."],
  [/\b(?:devido|referente|frente|rente|junto|graças|quanto|em relação|com relação|alusivo|em face)\s+a\s+(?:lei|constituição|jurisprudência|doutrina|norma|súmula|decisão|corte)\b/gi,
    "Aqui provavelmente cabe crase: \"à lei\", \"à Constituição\"…"],
  [/\bonde\b(?=[^.]*\b(?:teoria|lei|decisão|situação|caso|hipótese|época|momento)\b)/gi, ""],
  [/\b(?:teoria|lei|decisão|situação|caso|hipótese|época|momento|período|julgado)\s+onde\b/gi, "\"Onde\" só para lugar físico. Use \"em que\" ou \"na qual\"."],
  [/\bseje\b|\bestejem\b(?=x)|\bmenas\b|\bpor ventura\b|\bderrepente\b|\bconcerteza\b|\bagente\s+(?:vai|pode|deve)\b/gi, (m) => `Forma incorreta: "${m[0]}".`],
  [/\bimplica em\b|\bimplicam em\b/gi, "\"Implicar\" (acarretar) é sem \"em\": \"implica a nulidade\"."],
  [/\bvisa\s+(?:garantir|proteger|assegurar|evitar)\b/gi, ""],
  [/\bobedecer\s+(?:o|os)\b|\bobedece\s+(?:o|os)\b/gi, "\"Obedecer\" pede \"a\": \"obedecer ao princípio\"."],
  [/\bassistir\s+(?:o|os)\s+(?:julgamento|jogo|filme|sessão)\b/gi, "\"Assistir\" (ver) pede \"a\": \"assistir ao julgamento\"."],
  [/\bpreferível\s+do que\b|\bprefiro\s+\w+\s+do que\b|\bprefere\s+\w+\s+do que\b/gi, "\"Preferir\" não aceita \"do que\": \"prefere isto a aquilo\"."],
  [/\s+[,.;:]/g, "Espaço antes de pontuação."],
  [/[,;:](?=[^\s\d])/g, "Falta espaço depois da pontuação."],
  [/[.!?]\s+[a-zà-ú]/g, (m) => `Depois de ponto, comece com maiúscula ("${m[0].trim()}").`],
  [/\b(?:STF|STJ)\s+entende\s+que[^.]*\bdo STF\b/gi, ""],
  [/\b(?:art|arts)\s+\d/gi, "Abreviatura de artigo leva ponto: \"art. 5º\"."],
  [/\b(?:Art|ART)\.?\s*\d+\s*(?:o|°)\b/g, "Ordinal do artigo: use \"º\" (art. 5º)."],
  [/\bconstituição federal\b/g, "Nome de diploma com maiúsculas: \"Constituição Federal\"."],
  [/\bcódigo civil\b|\bcódigo penal\b|\bcódigo de processo\b/g, "Nome de diploma com maiúsculas: \"Código Civil\"."],
  [/\b(?:supremo tribunal federal|superior tribunal de justiça)\b/g, "Nome de tribunal com maiúsculas."],
  [/\b(?:eu acho|acho que|na minha opinião|tipo assim|né|pra|pro|tá|vc|q|tb|tbm)\b/gi, (m) => `Linguagem informal na prova: "${m[0]}".`],
  [/!/g, "Evite exclamação em texto técnico."],
  [/\betc\.?\s*(?:\.\.\.|…)/gi, "\"Etc.\" já indica continuação: não use reticências junto."],
];

function semAcentos(texto: string): Aviso[] {
  const r: Aviso[] = [];
  for (const m of texto.matchAll(/[A-Za-zÀ-ú]+/g)) {
    const p = m[0];
    const certo = SEM_ACENTO[p.toLowerCase()];
    if (certo && p !== certo && p.toLowerCase() !== certo.toLowerCase()) r.push({ trecho: p, dica: `Falta acento: "${certo}".` });
  }
  return r;
}

function frasesLongas(texto: string): Aviso[] {
  return texto.split(/(?<=[.!?;])\s+/).filter((f) => f.split(/\s+/).filter(Boolean).length > 45)
    .map((f) => ({ trecho: f.split(/\s+/).slice(0, 8).join(" ") + "…", dica: "Frase longa demais (mais de 45 palavras). Quebre em duas: o examinador lê com pressa." }));
}

/** Avisos de português, na ordem em que aparecem no texto, sem repetir o mesmo trecho. */
export function revisarPortugues(texto: string): Aviso[] {
  const achados: (Aviso & { pos: number })[] = [];
  for (const [re, dica] of REGRAS) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(texto))) {
      const d = typeof dica === "function" ? dica(m) : dica;
      if (d) achados.push({ trecho: m[0].trim() || m[0], dica: d, pos: m.index });
      if (!re.global) break;
    }
  }
  for (const a of semAcentos(texto)) achados.push({ ...a, pos: texto.indexOf(a.trecho) });
  for (const a of frasesLongas(texto)) achados.push({ ...a, pos: texto.indexOf(a.trecho.slice(0, -1)) });
  if (texto.trim() && !/[.!?]\s*$/.test(texto.trim())) achados.push({ trecho: texto.trim().slice(-20), dica: "O texto terminou sem ponto final.", pos: texto.length });
  if (texto.trim() && /^[a-zà-ú]/.test(texto.trim())) achados.push({ trecho: texto.trim().split(/\s+/)[0], dica: "Comece o texto com maiúscula.", pos: 0 });
  const vistos = new Set<string>();
  return achados.sort((a, b) => a.pos - b.pos).filter((a) => { const k = a.trecho.toLowerCase() + a.dica; if (vistos.has(k)) return false; vistos.add(k); return true; })
    .map(({ trecho, dica }) => ({ trecho, dica }));
}

/** Cada aviso tira 0,1 da nota, até 1 ponto: como o critério de "domínio da língua" das bancas. */
export const descontoPortugues = (n: number) => Math.min(1, Math.round(n) / 10);
