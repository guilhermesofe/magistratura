// Acha, nas páginas de uma apostila, o trecho de que fala cada curiosidade, mnemônico ou termo,
// para mostrar a caixa ao lado dele. Tudo offline, pelo texto que o próprio PDF traz.
import type { Extra } from "./db";
import { normalizar, radicais } from "./correcao";
import { formasDeCitar, prepararParaCitacao } from "./juris";

/** No máximo tantas decisões por apostila achadas só pelo assunto (as citadas pelo número entram todas). */
const MAX_JURIS_POR_ASSUNTO = 12;

export interface Linha { y: number; texto: string }
export interface PaginaTexto { pagina: number; linhas: Linha[] }
export interface Ancora { extra: Extra; pagina: number; y: number }

// Palavras das perguntas ("o que se entende por…") que não identificam assunto nenhum
const VAZIAS = new Set(["entend", "significa", "consist", "quai", "qual", "chamad", "denomin", "conhecid", "express", "terminolog", "termo", "juridic"]);

export function ancorar(paginas: PaginaTexto[], extras: Extra[]): Ancora[] {
  // Cada linha junto com a seguinte, porque o assunto costuma quebrar de linha
  const janelas: { pagina: number; y: number; texto: string; rad: Set<string> }[] = [];
  for (const p of paginas)
    p.linhas.forEach((l, i) => {
      const texto = l.texto + " " + (p.linhas[i + 1]?.texto ?? "");
      janelas.push({ pagina: p.pagina, y: l.y, texto: normalizar(texto), rad: radicais(texto) });
    });
  if (!janelas.length) return [];
  const df = new Map<string, number>();
  for (const j of janelas) for (const r of j.rad) df.set(r, (df.get(r) ?? 0) + 1);
  const idf = (r: string) => Math.log((janelas.length + 1) / (1 + (df.get(r) ?? 0)));

  const out: Ancora[] = [];
  // Jurisprudência citada pelo número (Súmula 377/STJ, Tema 1.068, ADI 2.553): ancora na citação
  const citaveis = janelas.map((j) => prepararParaCitacao(j.texto));
  const porAssunto: { e: Extra; j: (typeof janelas)[number]; nota: number }[] = [];
  for (const e of extras) {
    if (e.tipo !== "jurisprudencia" || !e.decisao) continue;
    const formas = formasDeCitar(e.decisao);
    const i = citaveis.findIndex((t) => formas.some((f) => f.test(t)));
    if (i >= 0) { out.push({ extra: e, pagina: janelas[i].pagina, y: janelas[i].y }); continue; }
    // Sem citação: só entra se o trecho falar claramente do mesmo assunto (as mais fortes, até o limite)
    const chave = [...radicais(e.chave)].filter((r) => r.length >= 4 && !VAZIAS.has(r) && df.has(r));
    if (chave.length < 3) continue;
    const pesoTop = chave.map(idf).sort((a, b) => b - a).slice(0, 4).reduce((s, x) => s + x, 0);
    let melhor: { j: (typeof janelas)[number]; nota: number } | null = null;
    for (const j of janelas) {
      let nota = 0, achadas = 0;
      for (const r of chave) if (j.rad.has(r)) { nota += idf(r); achadas++; }
      if (achadas >= 3 && (!melhor || nota > melhor.nota)) melhor = { j, nota };
    }
    if (melhor && melhor.nota >= 0.7 * pesoTop) porAssunto.push({ e, j: melhor.j, nota: melhor.nota / pesoTop });
  }
  porAssunto.sort((a, b) => b.nota - a.nota).slice(0, MAX_JURIS_POR_ASSUNTO)
    .forEach((x) => out.push({ extra: x.e, pagina: x.j.pagina, y: x.j.y }));

  for (const e of extras) {
    if (e.tipo === "jurisprudencia") continue;
    if (e.tipo === "termo") {
      // Termo do glossário: a expressão em si, na primeira vez que aparece
      const alvo = normalizar(e.chave).trim();
      if (alvo.length < 4) continue;
      const j = janelas.find((x) => x.texto.includes(alvo));
      if (j) out.push({ extra: e, pagina: j.pagina, y: j.y });
      continue;
    }
    const chave = [...radicais(e.chave)].filter((r) => r.length >= 4 && !VAZIAS.has(r) && df.has(r));
    if (chave.length < 2) continue;
    const pesoTop = chave.map(idf).sort((a, b) => b - a).slice(0, 3).reduce((s, x) => s + x, 0);
    let melhor: { j: (typeof janelas)[number]; nota: number; achadas: number } | null = null;
    for (const j of janelas) {
      let nota = 0, achadas = 0;
      for (const r of chave) if (j.rad.has(r)) { nota += idf(r); achadas++; }
      if (achadas >= 2 && (!melhor || nota > melhor.nota)) melhor = { j, nota, achadas };
    }
    if (melhor && melhor.nota >= 0.55 * pesoTop) out.push({ extra: e, pagina: melhor.j.pagina, y: melhor.j.y });
  }
  return out;
}
