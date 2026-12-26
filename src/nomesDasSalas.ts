// O nome próprio de cada sala (pedidos do usuário, 26/12). REGRA: o nome junta o que SE VÊ na sala com a matéria da aula. Constitucional: uma sala por aula, na ordem de cada curso (ESTILOS, em GaleriaPorDentro).
const CONSTITUCIONAL: Record<string, string[]> = {
  "intensivo i": ["A Árvore da Constituição", "A Luz das Gerações", "A Fonte do Poder Constituinte", "Os Pilares das Constituições", "Os Leões da Interpretação", "A Janela dos Princípios", "O Cristal da Supremacia",
    "A Claraboia do Controle", "As Vigas dos Legitimados", "O Óculo da Liminar", "O Teto do Plenário", "Os Pedestais dos Estados", "Os Nichos da Omissão", "Os Véus dos Direitos"],
  "intensivo ii": ["A Árvore da Vida", "A Fresta da Privacidade", "A Fonte das Liberdades", "Os Pilares da Propriedade", "Os Leões da Coisa Julgada", "A Janela do Povo", "O Horizonte da Nação",
    "A Claraboia da Cidadania", "As Vigas da Elegibilidade", "O Círculo da Federação", "O Teto do Congresso", "Os Pedestais da Lei", "Os Nichos da Urgência", "As Lâminas da Justiça", "Os Arcos da Democracia"],
};
export const nomeConstitucional = (curso: string | null | undefined, aula: number | null | undefined): string | undefined => CONSTITUCIONAL[(curso ?? "").trim().toLowerCase()]?.[(aula ?? 0) - 1];
