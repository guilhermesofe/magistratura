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

/** Roteiro para o Gemini: obras reais conferidas → onde prender cada conceito → foto pronta para virar 3D no Meshy. */
export function pedidoParaGemini(o: ObraMontada, aula: string): string {
  const g = o.guia ?? {};
  const respondidas = PERGUNTAS.filter((q) => g[q.id]?.trim());
  const itens = o.itens.length ? o.itens.map((t, i) => `${i + 1}. ${t}`) : ["(ainda não escolhi os conceitos; sugira a partir do nome da obra)"];
  return [
    "Você é curador de museu e especialista em técnica de memorização (palácio da memória / método dos loci).",
    `Estou estudando para concurso da magistratura e montando, numa galeria 3D, a obra "${o.nome}" (${aula}).`,
    "",
    "CONCEITOS QUE A OBRA PRECISA GUARDAR (na ordem):",
    ...itens,
    "",
    ...(respondidas.length || o.descricao.trim() ? [
      "O QUE EU JÁ PENSEI:",
      ...respondidas.map((q) => `- ${q.pergunta} ${g[q.id].trim()}`),
      ...(o.descricao.trim() ? [`- Como imagino a obra: ${o.descricao.trim()}`] : []),
      "",
    ] : []),
    "FAÇA, NESTA ORDEM:",
    "",
    "1. OBRAS REAIS: sugira 3 obras de arte que EXISTEM de verdade (escultura de preferência; pintura ou monumento se não houver) que tenham ligação com esses conceitos.",
    "   Para cada uma: nome exato, autor, ano, onde está hoje e um link da Wikipedia ou do museu.",
    "   Só cite obras que você tem certeza de que existem. Se não tiver certeza, diga \"não confirmado\".",
    "   Diga em 1 frase por que ela combina com o conteúdo.",
    "",
    "2. A MELHOR: escolha a melhor das 3 e, para cada conceito da lista, indique um ponto físico da obra onde ele fica preso",
    "   (ex.: \"1 → na espada\", \"2 → no livro\") e uma imagem mental curta, exagerada e com movimento que ligue o ponto ao conceito.",
    "",
    "3. FOTO PARA VIRAR 3D: crie uma imagem da obra escolhida pronta para o Meshy (gerador de 3D a partir de foto):",
    "   - um único objeto inteiro, sem cortes, centralizado;",
    "   - fundo branco ou cinza liso, sem sombras fortes, sem texto, sem pessoas em volta;",
    "   - vista de frente levemente de lado (3/4), luz suave e uniforme;",
    "   - estilo escultura de museu, material mármore branco (ou bronze, se a obra original for de bronze).",
    "   Se não conseguir gerar a imagem, escreva o prompt exato em inglês para eu usar num gerador de imagens.",
    "",
    "4. SE NENHUMA OBRA REAL SERVIR: proponha uma escultura original, descreva-a em 3 linhas e faça a foto do item 3 dela.",
    "",
    "Responda em português do Brasil, em tópicos curtos.",
  ].join("\n");
}
