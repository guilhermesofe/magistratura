// Rodízio de métodos de memorização nas revisões. Os exercícios entram em todas.

export interface Metodo { id: string; nome: string; resumo: string; passos: string[] }

export const METODOS: Metodo[] = [
  {
    id: "flashcards", nome: "Flashcards (recuperação ativa)",
    resumo: "Responder de memória antes de olhar.",
    passos: [
      "Sem abrir a apostila, escreva 8 a 10 perguntas sobre os pontos centrais da aula.",
      "Responda cada uma de memória; só depois confira na apostila.",
      "Marque as que errou: elas voltam primeiro na próxima revisão.",
    ],
  },
  {
    id: "mnemonicos", nome: "Mnemônicos e associação",
    resumo: "Siglas, frases e imagens para listas, prazos e requisitos.",
    passos: [
      "Leia as dicas de memorização desta aula (abaixo, quando houver).",
      "Para cada lista ou prazo da aula, crie uma sigla, uma frase ou uma imagem exagerada.",
      "Feche os olhos e percorra as imagens na ordem; depois recite as listas em voz alta.",
    ],
  },
  {
    id: "folha-em-branco", nome: "Folha em branco (blurting)",
    resumo: "Despejar tudo o que lembra e conferir as lacunas.",
    passos: [
      "Em 10 minutos, escreva numa folha tudo o que lembra da aula, sem consultar.",
      "Abra a apostila e complete, em outra cor, o que faltou ou estava errado.",
      "O que ficou na outra cor é o foco da próxima revisão.",
    ],
  },
  {
    id: "feynman", nome: "Explicação em voz alta (Feynman / prova oral)",
    resumo: "Explicar como se fosse para a banca da prova oral.",
    passos: [
      "Explique o tema em voz alta por 5 minutos, como se respondesse ao examinador.",
      "Grave no celular; ouça e anote onde travou ou foi impreciso.",
      "Volte à apostila só nesses pontos e explique de novo.",
    ],
  },
  {
    id: "audio", nome: "Repetição em áudio (escrever e ler em voz alta)",
    resumo: "Escrever as frases-chave, lê-las em voz alta e depois completá-las de memória.",
    passos: [
      "Escreva de 5 a 10 frases-chave da aula, com suas palavras.",
      "Leia cada uma em voz alta e grave.",
      "Na revisão seguinte, ouça o começo, complete em voz alta e confira o resto.",
    ],
  },
  {
    id: "mapa", nome: "Mapa mental e quadro comparativo",
    resumo: "Regra no centro, exceções nos galhos; institutos parecidos lado a lado.",
    passos: [
      "Desenhe um mapa com a regra no centro e um galho para cada exceção ou requisito.",
      "Faça um quadro comparando dois institutos que se confundem (ex.: prescrição × decadência).",
      "Use os paralelos com outras matérias, abaixo, para completar o quadro.",
    ],
  },
  {
    id: "intercaladas", nome: "Bateria intercalada",
    resumo: "Misturar esta aula com outras matérias para treinar a distinção.",
    passos: [
      "Resolva as questões desta aula alternando com questões de outra matéria (aba Questões comentadas).",
      "Antes de responder, diga qual instituto a questão está cobrando.",
      "Leia o comentário de todas, inclusive das que acertou.",
    ],
  },
];

/** Varia o método a cada revisão; o deslocamento pelo id faz aulas do mesmo dia caírem em métodos diferentes. */
export function metodoDaRevisao(revisoesFeitas: number, itemId: number): Metodo {
  return METODOS[(revisoesFeitas + itemId) % METODOS.length];
}
