// Prumo — montar as obras do palácio: você arrasta tópicos e conceitos da apostila para dentro de cada obra e descreve como ela vai ser.
export interface ObraMontada { id: string; nome: string; descricao: string; itens: string[]; guia?: Record<string, string> }
export interface Montagem { obras: ObraMontada[] }

export const chaveMontagem = (materia: string, curso: string | null, aula: number) => `palacio.montagem.${materia}|${curso ?? ""}|${aula}`;

export function lerMontagem(json: string | null): Montagem {
  try { const m = JSON.parse(json ?? ""); if (Array.isArray(m?.obras)) return m; } catch { /* vazio */ }
  return { obras: [] };
}

/** Obras que já existem na galeria ("Moisés · Estado hebreu" → "Moisés"), na ordem em que aparecem. */
export function obrasDaGaleria(numeros: { titulo: string }[]): string[] {
  return [...new Set(numeros.map((n) => n.titulo.split(" · ")[0].trim()).filter(Boolean))];
}

/** Garante uma obra para cada nome da galeria, sem duplicar as que você já criou. */
export function semearObras(m: Montagem, nomes: string[]): Montagem {
  const tem = new Set(m.obras.map((o) => o.nome.toLowerCase()));
  const novas = nomes.filter((n) => !tem.has(n.toLowerCase())).map((nome) => ({ id: `g-${nome}`, nome, descricao: "", itens: [] }));
  return novas.length ? { obras: [...m.obras, ...novas] } : m;
}

/** Põe o item na obra (ou devolve à apostila com destino null), tirando de onde estava. */
export function moverItem(m: Montagem, item: string, destino: string | null, antesDe?: string): Montagem {
  return {
    obras: m.obras.map((o) => {
      const sem = o.itens.filter((i) => i !== item);
      if (o.id !== destino) return sem.length === o.itens.length ? o : { ...o, itens: sem };
      const k = antesDe ? sem.indexOf(antesDe) : -1;
      return { ...o, itens: k < 0 ? [...sem, item] : [...sem.slice(0, k), item, ...sem.slice(k)] };
    }),
  };
}

export const criarObra = (m: Montagem, nome: string): Montagem =>
  ({ obras: [...m.obras, { id: `n-${Date.now().toString(36)}`, nome: nome.trim() || "Obra nova", descricao: "", itens: [] }] });
export const editarObra = (m: Montagem, id: string, campos: Partial<Pick<ObraMontada, "nome" | "descricao" | "guia">>): Montagem =>
  ({ obras: m.obras.map((o) => (o.id === id ? { ...o, ...campos } : o)) });
/** Apagar uma obra devolve os itens dela para a apostila. */
export const apagarObra = (m: Montagem, id: string): Montagem => ({ obras: m.obras.filter((o) => o.id !== id) });

export const naoUsados = (m: Montagem, todos: string[]) => { const u = new Set(m.obras.flatMap((o) => o.itens)); return todos.filter((t) => !u.has(t)); };

/** Preparador: perguntas que organizam a ideia da obra (técnica dos loci: lugar, imagem viva, ação, exagero, ligação). */
export const PERGUNTAS: { id: string; pergunta: string; exemplo: string }[] = [
  { id: "ideia", pergunta: "Qual é a ideia central que esta obra guarda?", exemplo: "O Judiciário fica forte porque a Constituição vira norma." },
  { id: "cena", pergunta: "Qual é a cena? Onde ela acontece e o que se vê primeiro?", exemplo: "A estátua da Justiça em frente ao STF, ao pôr do sol." },
  { id: "acao", pergunta: "O que está acontecendo? Que movimento, som ou exagero torna a cena inesquecível?", exemplo: "A venda dela cai e ela começa a ler a Constituição em voz alta." },
  { id: "lugares", pergunta: "Onde cada número fica preso na obra? (um ponto da cena para cada item)", exemplo: "1 na espada, 2 no livro, 3 nos pés, 4 na venda." },
  { id: "ligacao", pergunta: "Como esta obra se liga à anterior e à próxima do caminho?", exemplo: "Saindo de Guernica, a dor da guerra leva à Justiça que protege." },
];

/** Texto pronto para colar no chat do Claude e pedir ajuda com a obra. */
export function pedidoParaClaude(o: ObraMontada, aula: string): string {
  const g = o.guia ?? {};
  const linhas = [
    `Me ajude a montar a obra "${o.nome}" do palácio da memória (${aula}).`,
    "",
    "O que ela precisa guardar (na ordem):",
    ...(o.itens.length ? o.itens.map((t, i) => `${i + 1}. ${t}`) : ["(ainda não coloquei itens)"]),
    "",
    "O que já pensei:",
    ...PERGUNTAS.map((q) => `- ${q.pergunta} ${g[q.id]?.trim() || "(em branco)"}`),
  ];
  if (o.descricao.trim()) linhas.push("", `Como imagino a obra: ${o.descricao.trim()}`);
  linhas.push("", "Sugira imagens vivas para cada item e onde prender cada uma na obra. Seja curto.");
  return linhas.join("\n");
}
