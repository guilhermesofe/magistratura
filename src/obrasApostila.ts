// Prumo — obras do palácio na margem da própria apostila: cada apostila vira a sua galeria.

/** Liga um pavilhão (tema) a uma aula e ao trecho da apostila onde as obras dele ficam. */
export interface PavilhaoNaApostila { galeria: string; pavilhao: string; materia: string; curso: string; aula: number; trecho: string }
/** Um número da obra (id "100-3": obra 100, número 3; número 0 = a obra e o porquê dela). */
export interface NumeroObra { id: string; numero: number; pavilhao: string; titulo?: string; nota?: string; trecho?: string }
export interface ObraNaMargem { obra: string; galeria: string; texto: string; trecho: string }

export const MARCA_OBRA = "🖼";

/** Pavilhões da aula aberta no Leitor. */
export function pavilhoesDaAula(mapa: PavilhaoNaApostila[], aula: { materia: string; curso: string | null; aula: number | null }) {
  return mapa.filter((p) => p.materia === aula.materia && p.curso === aula.curso && p.aula === aula.aula);
}

/** Junta os números de cada obra num cartão: título, porquê e os números em ordem. Obra sem conteúdo não entra. */
export function cartoesDasObras(numeros: NumeroObra[], pav: PavilhaoNaApostila): ObraNaMargem[] {
  const porObra = new Map<string, NumeroObra[]>();
  for (const n of numeros.filter((x) => x.pavilhao === pav.pavilhao)) {
    const k = n.id.split("-")[0];
    porObra.set(k, [...(porObra.get(k) ?? []), n]);
  }
  const out: ObraNaMargem[] = [];
  for (const [obra, l] of porObra) {
    l.sort((a, b) => a.numero - b.numero);
    const capa = l.find((x) => x.numero === 0);
    const resto = l.filter((x) => x.numero > 0 && (x.nota || x.titulo));
    const titulo = (capa?.titulo || "").replace(/^A obra:\s*/i, "").trim();
    if (!titulo && !capa?.nota && !resto.length) continue;
    const linhas = [`${MARCA_OBRA} ${titulo || `Obra ${obra}`} · ${pav.pavilhao}`];
    if (capa?.nota) linhas.push(capa.nota.trim());
    for (const n of resto) linhas.push(`${n.numero}. ${[n.titulo, n.nota].filter(Boolean).join(" — ").trim()}`);
    out.push({ obra, galeria: pav.galeria, texto: linhas.join("\n\n"), trecho: l.find((x) => x.trecho)?.trecho ?? pav.trecho });
  }
  return out;
}

/** 1ª linha do cartão: identifica a obra na nota gravada (para mostrar o 3D). */
export const cabecalho = (texto: string) => texto.split("\n")[0];
