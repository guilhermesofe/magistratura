// Ocultação FGV: esconde na lei seca o que a banca costuma trocar na alternativa
// (prazos, quóruns, frações, penas, idades, percentuais e as palavras de exceção e restrição).
const NUM = "(?:\\d+(?:[.,]\\d+)?|um|uma|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|quarenta e cinco|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento e vinte|cento e oitenta|trezentos e sessenta e cinco)";
const UNID = "(?:dias?(?: úteis| corridos)?|meses|mês|anos?|horas?|minutos?|semanas?|sessões? legislativas?|salários?[- ]mínimos?)";
const PADROES: RegExp[] = [
  // "de 2 (dois) a 5 (cinco) anos", "de um a três anos"
  new RegExp(`\\bde ${NUM}(?: \\([^)]{2,25}\\))? (?:a|até) ${NUM}(?: \\([^)]{2,25}\\))? ${UNID}`, "gi"),
  // "5 (cinco) anos", "quinze dias", "48 horas"
  new RegExp(`\\b${NUM}(?: \\([^)]{2,25}\\))? ${UNID}`, "gi"),
  /\b\d+(?:[.,]\d+)?\s?%|\b\d+(?:[.,]\d+)? por cento\b/gi,
  /\bmaioria (?:absoluta|simples|relativa|qualificada)\b|\b(?:dois|três|um|quatro) (?:terços|quintos|quartos|terço|quinto|quarto|décimo|décimos)\b|\bmetade\b/gi,
  /\b(?:reclusão|detenção|prisão simples)\b/gi,
  /\b(?:salvo|exceto|ressalvad[oa]s?|vedad[oa]s?|é vedado|privativ(?:a|o|amente)|exclusiv(?:a|o|amente)|independentemente|em regra|facultad[oa]|obrigatori(?:a|o|amente)|não poderá|não pode|somente|apenas|até|no mínimo|no máximo|pelo menos|imprescritível|inafiançável|insuscetível)\b/gi,
];

export interface Parte { s: string; oculto: boolean }

/** Divide o texto em partes visíveis e lacunas, sem sobrepor uma lacuna à outra. */
export function lacunas(texto: string): Parte[] {
  const marcas: [number, number][] = [];
  for (const re of PADROES)
    for (const m of texto.matchAll(re)) {
      const a = m.index!, b = a + m[0].length;
      if (!marcas.some(([x, y]) => a < y && b > x)) marcas.push([a, b]);
    }
  marcas.sort((x, y) => x[0] - y[0]);
  const out: Parte[] = [];
  let i = 0;
  for (const [a, b] of marcas) {
    if (a > i) out.push({ s: texto.slice(i, a), oculto: false });
    out.push({ s: texto.slice(a, b), oculto: true });
    i = b;
  }
  if (i < texto.length) out.push({ s: texto.slice(i), oculto: false });
  return out;
}
