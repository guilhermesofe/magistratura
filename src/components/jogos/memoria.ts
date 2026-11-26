import { confere, type JurisJogo } from "../../conteudo";
import type { Material } from "./Arena";

type Aula = Material["aulas"][number];

const palavras = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length >= 4);

/** O que você digitou corresponde a este item da apostila? */
export function casa(digitado: string, item: string) {
  if (confere(digitado, item)) return true;
  const d = new Set(palavras(digitado)), it = palavras(item);
  if (!it.length || !d.size) return false;
  const comuns = it.filter((p) => d.has(p) || [...d].some((x) => x.length >= 5 && (p.startsWith(x) || x.startsWith(p))));
  return comuns.length >= Math.max(1, Math.ceil(it.length * 0.5));
}

/** Liga a jurisprudência vigente às aulas pelo assunto (palavras em comum com o sumário da apostila). */
export function jurisDaAula(a: Aula, juris: JurisJogo[], max = 3) {
  const alvo = new Set(palavras([a.titulo, ...a.c.sumario.flatMap((s) => [s.t, ...s.f])].join(" ")));
  return juris.filter((j) => j.materia === a.materia)
    .map((j) => ({ j, n: new Set(palavras(j.assunto + " " + j.enunciado).filter((p) => alvo.has(p))).size }))
    .filter((x) => x.n >= 3).sort((x, y) => y.n - x.n).slice(0, max).map((x) => x.j);
}
