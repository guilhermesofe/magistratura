// Prumo — parecer do examinador: lê a resposta inteira e comenta como um corretor de banca, sem IA.
import { cobertura, contarPalavras, contradiz, type Questao } from "./provaEscrita";
import type { Aviso } from "./portugues";

export interface Criterio { nome: string; ok: boolean; dica: string }
export interface Parecer { criterios: Criterio[]; fortes: string[]; fracos: string[]; contradicoes: { ponto: string; trecho: string }[]; texto: string }

const PARADAS = new Set("que para com uma por como mais não sua seu dos das nos nas pelo pela isso este esta esse essa ser são foi tem pode deve".split(" "));
const CONECTIVOS = /\b(?:portanto|assim|dessa forma|desse modo|logo|contudo|todavia|entretanto|no entanto|ademais|além disso|outrossim|por outro lado|nesse sentido|por fim|em síntese|isto é|ou seja|com efeito|por sua vez|por conseguinte|consequentemente|em suma)\b/gi;

export function parecerDaProva(texto: string, q: Questao, marcados: boolean[], avisos: Aviso[]): Parecer {
  const paragrafos = texto.split(/\n\s*\n|\n/).map((p) => p.trim()).filter((p) => contarPalavras(p) >= 8);
  const conectivos = new Set((texto.match(CONECTIVOS) ?? []).map((c) => c.toLowerCase()));
  const temaPalavras = q.topico.toLowerCase().match(/[\p{L}]{5,}/gu) ?? [];
  const primeiro = (paragrafos[0] ?? texto).toLowerCase();
  const ultimo = (paragrafos[paragrafos.length - 1] ?? "").toLowerCase();
  const autores = q.espelho.join(" ").match(/\b[A-Z][a-zà-ú]+(?:\s(?:da|de|dos)?\s?[A-Z][a-zà-ú]+)+/g) ?? [];

  const freq = new Map<string, number>();
  for (const w of texto.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []) if (!PARADAS.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const repetidas = [...freq].filter(([w, n]) => n >= 5 && !temaPalavras.some((t) => w.startsWith(t.slice(0, 5)))).map(([w, n]) => `"${w}" (${n}×)`);

  const criterios: Criterio[] = [
    { nome: "Introdução que situa o tema", ok: temaPalavras.some((t) => primeiro.includes(t.slice(0, 6))) || /conceit|defin|consist|trata-se|entende-se/.test(primeiro),
      dica: `Abra conceituando o tema: "${q.topico} consiste em…".` },
    { nome: "Fundamento legal", ok: /\bart(?:s)?\.\s*\d|\blei\s+(?:n[ºo.]*\s*)?\d|\b(?:CF|CC|CPC|CP|CPP|ECA|CDC)\b/.test(texto),
      dica: "Cite o artigo: o examinador procura o \"art. Xº\"." },
    { nome: "Jurisprudência", ok: /\b(?:STF|STJ|TST|TSE|súmula|sumula|REsp|RE\s|ADI|ADPF|tema\s+\d|informativo|enunciado)\b/i.test(texto),
      dica: "Mencione o entendimento do STF ou STJ (ou um enunciado do CJF)." },
    { nome: "Doutrina", ok: !autores.length || autores.some((a) => texto.includes(a.split(" ").pop()!)) || /\bdoutrina\b/i.test(texto),
      dica: autores.length ? `Cite ao menos um autor: ${[...new Set(autores)].slice(0, 3).join(", ")}.` : "Diga o que a doutrina majoritária entende." },
    { nome: "Parágrafos organizados", ok: paragrafos.length >= 3,
      dica: "Divida em introdução, desenvolvimento e conclusão (pelo menos 3 parágrafos)." },
    { nome: "Conclusão", ok: paragrafos.length >= 2 && /portanto|assim|conclui|dessa forma|desse modo|em síntese|em suma|logo|por fim/.test(ultimo),
      dica: "Feche com uma conclusão: \"Portanto, …\"." },
    { nome: "Ligação entre as ideias", ok: conectivos.size >= 3,
      dica: "Use conectivos (\"ademais\", \"contudo\", \"nesse sentido\", \"portanto\") para encadear o raciocínio." },
    { nome: "Vocabulário variado", ok: repetidas.length === 0,
      dica: `Palavras repetidas demais: ${repetidas.slice(0, 3).join(", ")}. Troque por sinônimos.` },
  ];

  const contradicoes = q.espelho.map((p) => ({ ponto: p, trecho: contradiz(texto, p) ?? "" })).filter((c) => c.trecho);
  const fortes = q.espelho.filter((_, i) => marcados[i]);
  const fracos = q.espelho.map((p, i) => ({ p, c: cobertura(texto, p), i })).filter((x) => !marcados[x.i]).sort((a, b) => a.c.pct - b.c.pct).map((x) => x.p);

  const pct = q.espelho.length ? fortes.length / q.espelho.length : 0;
  const abertura = pct >= 0.8 ? "Resposta completa: cobriu quase todo o espelho." : pct >= 0.5 ? "Resposta razoável, mas incompleta." : pct > 0 ? "Resposta insuficiente: a maior parte do espelho ficou de fora." : "A resposta não atingiu os pontos do espelho.";
  const forma = criterios.filter((c) => !c.ok);
  const frases = [abertura];
  if (fortes.length) frases.push(`Acertou ao tratar de: ${fortes.slice(0, 2).map((f) => { const t = f.split(/[(—;]/)[0].trim(); return t[0].toLowerCase() + t.slice(1); }).join("; ")}.`);
  if (fracos.length) frases.push(`O principal que faltou: ${fracos[0].split(/[;(]/)[0].trim()}.`);
  if (contradicoes.length) frases.push(`Atenção: você negou algo que o espelho afirma ("${contradicoes[0].trecho}").`);
  if (forma.length) frases.push(`Na forma, melhore: ${forma.slice(0, 3).map((c) => c.nome.toLowerCase()).join(", ")}.`);
  else frases.push("A estrutura está boa: introdução, fundamentos e conclusão.");
  frases.push(avisos.length ? `Português: ${avisos.length} ${avisos.length === 1 ? "ponto a corrigir" : "pontos a corrigir"}, listados abaixo.` : "Português sem erros detectados.");

  return { criterios, fortes, fracos, contradicoes, texto: frases.join(" ") };
}
