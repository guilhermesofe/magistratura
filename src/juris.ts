// Jurisprudência do STF e do STJ: tipos, rótulos e o reconhecimento das citações no texto das apostilas.
import { normalizar } from "./correcao";

export type Tribunal = "STF" | "STJ";
export type TipoJuris = "sumula_vinculante" | "sumula" | "tema_rg" | "repetitivo" | "controle_concentrado" | "iac" | "outro";
export type Situacao = "vigente" | "superada" | "cancelada" | "revisada" | "pendente";

export interface Decisao {
  id: number;
  chave: string;
  tribunal: Tribunal;
  tipo: TipoJuris;
  numero: string;
  processo: string | null;
  materia: string;
  assunto: string;
  enunciado: string;
  situacao: Situacao;
  nota: string | null;
  efeito: string | null;
  julgado_em: string | null;
  url: string | null;
  /** Frase ou imagem do próprio estudante para lembrar o número */
  mnemonico?: string | null;
}

export const ROTULO_TIPO: Record<TipoJuris, string> = {
  sumula_vinculante: "Súmula Vinculante",
  sumula: "Súmula",
  tema_rg: "Tema de Repercussão Geral",
  repetitivo: "Tema Repetitivo",
  controle_concentrado: "Controle concentrado",
  iac: "IAC",
  outro: "Decisão",
};

/** Nome curto: "SV 14", "Súmula 377/STJ", "Tema 1.068/STF", "ADI 2.553". */
export function nomeCurto(d: Pick<Decisao, "tribunal" | "tipo" | "numero" | "processo">): string {
  const n = /^\d+$/.test(d.numero) ? Number(d.numero).toLocaleString("pt-BR") : d.numero;
  switch (d.tipo) {
    case "sumula_vinculante": return `SV ${n}`;
    case "sumula": return `Súmula ${n}/${d.tribunal}`;
    case "tema_rg": return `Tema ${n}/STF`;
    case "repetitivo": return `Tema ${n}/STJ`;
    case "iac": return `IAC ${n}/${d.tribunal}`;
    default: return d.processo || d.numero;
  }
}

export const superada = (s: Situacao) => s === "superada" || s === "cancelada";

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  vigente: "Vigente", superada: "Superada", cancelada: "Cancelada", revisada: "Revisada", pendente: "Pendente de julgamento",
};

/**
 * Texto preparado para achar citações: sem acento, minúsculo, sem "nº" e sem ponto de milhar
 * ("Súmula nº 377 do STJ" → "sumula 377 do stj"; "Tema 1.068" → "tema 1068").
 */
export function prepararParaCitacao(texto: string): string {
  return normalizar(texto)
    .replace(/\bn\s*[º°o.]+\s*/g, " ")
    .replace(/(\d)\.(\d{3})\b/g, "$1$2")
    .replace(/\s+/g, " ");
}

/** As formas como a decisão costuma ser citada nas apostilas (já no formato de prepararParaCitacao). */
export function formasDeCitar(d: Pick<Decisao, "tribunal" | "tipo" | "numero" | "processo">): RegExp[] {
  const n = d.numero.replace(/\D/g, "");
  const t = d.tribunal.toLowerCase();
  const formas: RegExp[] = [];
  if (d.tipo === "sumula_vinculante" && n) formas.push(new RegExp(`\\b(sumula vinculante|sv) ${n}\\b`));
  if (d.tipo === "sumula" && n) {
    // "Súmula 377 do STJ", "Súmula 377/STJ", "Súm. 377 STJ"; sem tribunal só vale se não for vinculante
    formas.push(new RegExp(`\\bsum(ula|\\.)? ${n} ?(\\/|do|da|,)? ?${t}\\b`));
  }
  if (d.tipo === "tema_rg" && n) formas.push(new RegExp(`\\btema ${n}\\b(?! ?(\\/|do|da) ?stj)`));
  if (d.tipo === "repetitivo" && n) formas.push(new RegExp(`\\b(tema|repetitivo) ${n} ?(\\/|do|da) ?stj\\b`));
  if (d.processo) {
    const p = prepararParaCitacao(d.processo).replace(/[.\-/]/g, "").match(/^([a-z]+) ?(\d+)/);
    if (p && p[1] !== "re" && p[1] !== "resp") formas.push(new RegExp(`\\b${p[1]} ${p[2]}\\b`)); // ADI, ADC, ADPF, ADO, HC...
  }
  return formas;
}

/** Nó do mapa: tribunal → matéria → assunto → decisões. */
export interface No { id: string; rotulo: string; nivel: 0 | 1 | 2 | 3 | 4; filhos: No[]; decisao?: Decisao; total: number; superadas: number }

export function arvore(decisoes: Decisao[]): No {
  const raiz: No = { id: "raiz", rotulo: "Jurisprudência", nivel: 0, filhos: [], total: 0, superadas: 0 };
  const achar = (pai: No, id: string, rotulo: string, nivel: No["nivel"]) => {
    let n = pai.filhos.find((f) => f.id === id);
    if (!n) { n = { id, rotulo, nivel, filhos: [], total: 0, superadas: 0 }; pai.filhos.push(n); }
    return n;
  };
  for (const d of decisoes) {
    const trib = achar(raiz, d.tribunal, d.tribunal, 1);
    const mat = achar(trib, `${d.tribunal}/${d.materia}`, d.materia, 2);
    const ass = achar(mat, `${d.tribunal}/${d.materia}/${d.assunto}`, d.assunto, 3);
    ass.filhos.push({ id: d.chave, rotulo: nomeCurto(d), nivel: 4, filhos: [], decisao: d, total: 1, superadas: superada(d.situacao) ? 1 : 0 });
    for (const n of [raiz, trib, mat, ass]) { n.total++; if (superada(d.situacao)) n.superadas++; }
  }
  const ordenar = (n: No) => {
    n.filhos.sort((a, b) => (n.nivel === 3 ? ordemNumero(a, b) : a.rotulo.localeCompare(b.rotulo, "pt-BR")));
    n.filhos.forEach(ordenar);
  };
  ordenar(raiz);
  return raiz;
}

/**
 * Sistema fonético (major system) em português: cada algarismo vira um som de consoante,
 * e o estudante monta uma palavra ou frase com esses sons (vogais à vontade) para lembrar o número.
 */
export const FONEMAS: Record<string, string> = {
  "0": "S/Z/Ç", "1": "T/D", "2": "N/NH", "3": "M", "4": "R", "5": "L/LH", "6": "J/CH/X", "7": "C/K/Q/G", "8": "F/V", "9": "P/B",
};

export function codigoFonetico(numero: string): { algarismo: string; som: string }[] {
  return [...numero.replace(/\D/g, "")].map((a) => ({ algarismo: a, som: FONEMAS[a] }));
}

/** Tira do enunciado o próprio número (para o treino tese → número não entregar a resposta). */
export function esconderNumero(texto: string, numero: string): string {
  const n = numero.replace(/\D/g, "");
  if (!n) return texto;
  const comPonto = Number(n).toLocaleString("pt-BR");
  return texto.split(comPonto).join("▢▢▢").split(n).join("▢▢▢");
}

/** Caixas do treino de números: dias até a próxima vez, conforme a caixa. */
export const INTERVALO_CAIXA = [0, 1, 3, 7, 21, 60];

const PESO_TIPO: Record<TipoJuris, number> = { sumula_vinculante: 0, controle_concentrado: 1, tema_rg: 2, repetitivo: 3, iac: 4, sumula: 5, outro: 6 };
function ordemNumero(a: No, b: No) {
  const x = a.decisao!, y = b.decisao!;
  return PESO_TIPO[x.tipo] - PESO_TIPO[y.tipo] || (Number(x.numero) || 0) - (Number(y.numero) || 0) || x.numero.localeCompare(y.numero);
}
