/** Letreiro da sala: o curso e o número da aula ("Intensivo II · Aula 1"); sala com várias aulas: "Intensivo I · Aulas 1 a 3 e 5  |  Intensivo II · Aula 2". */
export function rotuloDaAula(aulas: { curso?: string | null; aula?: number | null }[]) {
  const cursos = new Map<string, { nome: string; ns: Set<number> }>();
  for (const a of aulas) {
    const nome = (a.curso ?? "").trim(), k = nome.toLowerCase(), c = cursos.get(k) ?? { nome, ns: new Set<number>() };
    if (a.aula != null) c.ns.add(a.aula); cursos.set(k, c);
  }
  return [...cursos.values()].sort((a, b) => a.nome.localeCompare(b.nome)).map(({ nome, ns }) => {
    const faixas: number[][] = [];
    for (const n of [...ns].sort((a, b) => a - b)) { const u = faixas[faixas.length - 1]; if (u && u[u.length - 1] === n - 1) u.push(n); else faixas.push([n]); }
    const p = faixas.flatMap((f) => (f.length > 2 ? [`${f[0]} a ${f[f.length - 1]}`] : f.map(String))), t = p.length > 1 ? `${p.slice(0, -1).join(", ")} e ${p[p.length - 1]}` : p[0];
    return [nome, t && `${ns.size > 1 ? "Aulas" : "Aula"} ${t}`].filter(Boolean).join(" · ");
  }).filter(Boolean).join("  |  ");
}

/** Quantas salas vêm antes das deste curso: no Intensivo II, uma por aula do Intensivo I (o número da sala não volta ao 1). */
export const salasAntes = (todas: { curso?: string | null; aula?: number | null }[], curso?: string | null) =>
  (curso ?? "").trim().toLowerCase() !== "intensivo ii" ? 0 : new Set(todas.filter((a) => (a.curso ?? "").trim().toLowerCase() === "intensivo i" && a.aula != null).map((a) => a.aula)).size;
