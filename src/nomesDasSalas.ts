// O nome próprio de cada sala da galeria, no estilo das de Tributário (pedido do usuário, 26/12). Constitucional: uma sala por aula, na ordem de cada curso.
const CONSTITUCIONAL: Record<string, string[]> = {
  "intensivo i": ["O Berço da Constituição", "A Escada das Gerações", "O Cofre das Cláusulas Pétreas", "A Linhagem das Cartas", "O Fio das Interpretações", "A Lente dos Princípios", "O Cume da Supremacia",
    "As Balanças do Controle", "O Portal dos Legitimados", "O Relógio da Liminar", "O Círculo do Plenário", "O Espelho dos Estados", "A Voz da Omissão", "A Raiz dos Direitos"],
  "intensivo ii": ["A Morada da Vida e da Igualdade", "O Véu da Privacidade", "O Asilo Inviolável", "Os Muros da Propriedade", "O Selo da Coisa Julgada", "A Praça do Povo", "O Chão do Mínimo Existencial",
    "A Fronteira da Nacionalidade", "A Porta das Inelegibilidades", "O Mosaico da Federação", "A Casa das Leis", "A Forja das Leis", "O Gabinete da Urgência", "A Torre da Justiça", "Os Guardiões da Democracia"],
};
export const nomeConstitucional = (curso: string | null | undefined, aula: number | null | undefined): string | undefined => CONSTITUCIONAL[(curso ?? "").trim().toLowerCase()]?.[(aula ?? 0) - 1];
