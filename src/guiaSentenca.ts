// Guia de redação da sentença de concurso: estrutura, começos de parágrafo, conectivos, erros comuns,
// controle do tempo, esqueletos para as primeiras vezes e materiais gratuitos para estudar.
// Texto próprio do VerLex, a partir do CPC (arts. 489 e 490), do CPP (arts. 381 e 387), do CP (arts. 59 e 68)
// e das recomendações recorrentes de espelhos de correção e professores de prática de sentença.
import type { TipoSentenca } from "./sentenca";

export interface Trecho { rotulo: string; texto: string }

/** Começos de parágrafo, na ordem em que costumam aparecer. Clicar insere no texto. */
export const COMECOS: Record<TipoSentenca | "comum", { secao: string; trechos: Trecho[] }[]> = {
  comum: [
    { secao: "Abertura e relatório", trechos: [
      { rotulo: "Vistos etc.", texto: "Vistos etc.\n\n" },
      { rotulo: "Trata-se de…", texto: "Trata-se de [ação/denúncia] proposta por [autor] em face de [réu], na qual se alega que " },
      { rotulo: "Relatório dispensado", texto: "Dispensado o relatório, nos termos do enunciado.\n\n" },
      { rotulo: "É o relatório. Decido.", texto: "É o relatório. Fundamento e decido.\n\n" },
    ] },
    { secao: "Preliminares", trechos: [
      { rotulo: "Inicialmente, a preliminar…", texto: "Inicialmente, analiso a preliminar de [nome], arguida pelo [réu/autor]. " },
      { rotulo: "Rejeito a preliminar…", texto: "Rejeito a preliminar de [nome], porque " },
      { rotulo: "Acolho a preliminar…", texto: "Acolho a preliminar de [nome], uma vez que " },
      { rotulo: "Superadas as preliminares…", texto: "Superadas as questões preliminares, e presentes os pressupostos processuais e as condições da ação, passo ao exame do mérito.\n\n" },
    ] },
    { secao: "Argumentação", trechos: [
      { rotulo: "No caso dos autos…", texto: "No caso dos autos, " },
      { rotulo: "Com efeito…", texto: "Com efeito, " },
      { rotulo: "Nos termos do art. …", texto: "Nos termos do art. [número] do [diploma], " },
      { rotulo: "Nesse sentido, o STJ…", texto: "Nesse sentido é a jurisprudência do [STJ/STF] ([Súmula/Tema/processo]): " },
      { rotulo: "Não prospera a tese…", texto: "Não prospera a tese [da defesa/do autor] de que [tese], pois " },
      { rotulo: "Assim sendo…", texto: "Assim sendo, " },
    ] },
    { secao: "Dispositivo", trechos: [
      { rotulo: "Ante o exposto…", texto: "Ante o exposto, " },
      { rotulo: "P.R.I.", texto: "Publique-se. Registre-se. Intimem-se.\n\n[Local e data]\n\nJuiz de Direito Substituto" },
    ] },
  ],
  civel: [
    { secao: "Mérito e dispositivo cível", trechos: [
      { rotulo: "Prescrição (prejudicial)…", texto: "Antes do mérito propriamente dito, examino a prejudicial de prescrição. " },
      { rotulo: "Cinge-se a controvérsia…", texto: "Cinge-se a controvérsia a saber se " },
      { rotulo: "Quanto ao pedido de…", texto: "Quanto ao pedido de [pedido], " },
      { rotulo: "Danos morais…", texto: "No que se refere aos danos morais, considerando a extensão do dano, a capacidade econômica das partes e o caráter pedagógico, fixo a indenização em R$ [valor], " },
      { rotulo: "Julgo procedente…", texto: "Ante o exposto, com resolução do mérito (CPC, art. 487, I), JULGO [PROCEDENTE/PARCIALMENTE PROCEDENTE/IMPROCEDENTE] o pedido para:\n\na) " },
      { rotulo: "Juros e correção…", texto: "O valor será corrigido monetariamente pelo [índice] desde [termo] e acrescido de juros de mora desde [termo] (Súmulas 43 e 54 do STJ; CC, arts. 389 e 406). " },
      { rotulo: "Tutela confirmada…", texto: "Confirmo a tutela de urgência anteriormente deferida. " },
      { rotulo: "Custas e honorários…", texto: "Condeno [parte] ao pagamento das custas processuais e dos honorários advocatícios, que fixo em [10 a 20]% sobre o valor [da condenação/do proveito econômico/atualizado da causa] (CPC, art. 85, § 2º). " },
    ] },
  ],
  penal: [
    { secao: "Mérito penal", trechos: [
      { rotulo: "Do crime de…", texto: "DO CRIME DE [NOME] (art. [número] do CP)\n\n" },
      { rotulo: "Materialidade…", texto: "A materialidade delitiva está comprovada pelo [auto de prisão em flagrante/laudo/auto de apreensão], bem como pela prova oral colhida em juízo. " },
      { rotulo: "Autoria…", texto: "A autoria, igualmente, restou demonstrada. Em juízo, a testemunha [nome] afirmou que " },
      { rotulo: "Tese defensiva…", texto: "A defesa sustenta [tese]. Sem razão, contudo, pois " },
      { rotulo: "Tipicidade e excludentes…", texto: "O fato é típico, ilícito e culpável, não havendo causas excludentes da ilicitude ou da culpabilidade. " },
      { rotulo: "Julgo procedente a denúncia…", texto: "Ante o exposto, JULGO [PROCEDENTE/PARCIALMENTE PROCEDENTE] a pretensão punitiva para CONDENAR [réu] como incurso nas sanções do art. [número] do [diploma]" },
    ] },
    { secao: "Dosimetria (uma para cada crime)", trechos: [
      { rotulo: "Passo à dosimetria…", texto: "Passo à dosimetria da pena, nos termos dos arts. 59 e 68 do Código Penal.\n\n" },
      { rotulo: "1ª fase (art. 59)…", texto: "Na primeira fase, analisando as circunstâncias judiciais do art. 59 do CP, verifico que a culpabilidade [é normal à espécie]; o réu [não possui] maus antecedentes; não há elementos sobre sua conduta social e personalidade; os motivos, as circunstâncias e as consequências [são próprios do tipo]; o comportamento da vítima não contribuiu para o crime. Fixo a pena-base em [pena]. " },
      { rotulo: "2ª fase…", texto: "Na segunda fase, [presente a atenuante da confissão espontânea (art. 65, III, d, do CP)/ausentes agravantes e atenuantes], [observada a Súmula 231 do STJ], fixo a pena intermediária em [pena]. " },
      { rotulo: "3ª fase…", texto: "Na terceira fase, [presente a causa de aumento/diminuição do art. ...], torno a pena definitiva em [pena]. " },
      { rotulo: "Concurso de crimes…", texto: "Em razão do concurso [material/formal] (art. [69/70] do CP), [somo/aplico a exasperação sobre] as penas, totalizando [pena]. " },
      { rotulo: "Regime e detração…", texto: "Considerando a pena aplicada, [a detração do tempo de prisão provisória (CPP, art. 387, § 2º)] e as circunstâncias do art. 59, fixo o regime inicial [aberto/semiaberto/fechado] (CP, art. 33, §§ 2º e 3º). " },
      { rotulo: "Substituição / sursis…", texto: "[Presentes/Ausentes] os requisitos do art. 44 do CP, [substituo a pena privativa de liberdade por duas restritivas de direitos, consistentes em/deixo de substituir a pena], " },
      { rotulo: "Recorrer em liberdade…", texto: "Concedo ao réu o direito de recorrer em liberdade, por não estarem presentes os requisitos da prisão preventiva (CPP, art. 387, § 1º). " },
      { rotulo: "Reparação mínima…", texto: "Fixo o valor mínimo para reparação dos danos causados pela infração em R$ [valor] (CPP, art. 387, IV), [havendo pedido expresso na denúncia]. " },
      { rotulo: "Após o trânsito…", texto: "Após o trânsito em julgado: lance-se o nome do réu no rol dos culpados; comunique-se à Justiça Eleitoral (CF, art. 15, III); expeça-se guia de execução; condeno o réu ao pagamento das custas. " },
    ] },
  ],
};

/** Conectivos por função, para dar coesão ao texto. */
export const CONECTIVOS: { funcao: string; exemplos: string[] }[] = [
  { funcao: "Começar um ponto", exemplos: ["Inicialmente,", "De início,", "Preliminarmente,", "Primeiramente,"] },
  { funcao: "Acrescentar", exemplos: ["Além disso,", "Ademais,", "Outrossim,", "Soma-se a isso que", "Não bastasse,"] },
  { funcao: "Explicar ou confirmar", exemplos: ["Com efeito,", "De fato,", "Isso porque", "Vale dizer,", "Ou seja,"] },
  { funcao: "Opor ou ressalvar", exemplos: ["Contudo,", "No entanto,", "Todavia,", "Ainda que", "Não obstante"] },
  { funcao: "Fundamentar em norma ou precedente", exemplos: ["Nos termos do art.", "Conforme o art.", "Nesse sentido,", "Na linha da jurisprudência do STJ,", "Consoante a Súmula"] },
  { funcao: "Aplicar ao caso", exemplos: ["No caso dos autos,", "Na hipótese,", "In casu,", "Na espécie,"] },
  { funcao: "Concluir um ponto", exemplos: ["Assim,", "Dessa forma,", "Portanto,", "Logo,", "Assim sendo,"] },
  { funcao: "Passar de um ponto a outro", exemplos: ["Superada essa questão,", "Passo, então, a", "Quanto a", "No que se refere a", "Resta examinar"] },
  { funcao: "Encerrar a fundamentação", exemplos: ["Ante o exposto,", "Diante do exposto,", "Pelo exposto,", "Isso posto,"] },
];

/** Estrutura: o que vem em cada parte e em que ordem. */
export const ESTRUTURA: Record<TipoSentenca, { parte: string; itens: string[] }[]> = {
  civel: [
    { parte: "Relatório (CPC, art. 489, I)", itens: ["Só se o enunciado pedir; muitas bancas dispensam.", "Partes, pedidos e causa de pedir, contestação (preliminares e mérito), réplica, provas e alegações finais."] },
    { parte: "Fundamentação (art. 489, II e § 1º)", itens: [
      "Questões processuais pendentes e preliminares, na ordem lógica (competência → pressupostos → condições da ação).",
      "Prejudiciais de mérito: prescrição e decadência.",
      "Mérito: um tópico por pedido, com os fatos provados, a norma, o precedente e a conclusão.",
      "Enfrente toda tese capaz de mudar o resultado (art. 489, § 1º, IV) e aplique os precedentes obrigatórios (art. 927).",
    ] },
    { parte: "Dispositivo (art. 490)", itens: [
      "“Ante o exposto, JULGO…”: pedido por pedido, líquido quando possível (valores, índices e termos iniciais).",
      "Tutela provisória: confirmar, conceder ou revogar.",
      "Custas e honorários (art. 85; sucumbência recíproca, art. 86; gratuidade, art. 98, § 3º).",
      "Remessa necessária se couber (art. 496) e P.R.I. Assine só como “Juiz de Direito Substituto”.",
    ] },
  ],
  penal: [
    { parte: "Relatório (CPP, art. 381, I e II)", itens: ["Só se o enunciado pedir.", "Denúncia (fatos e capitulação), recebimento, resposta, instrução, interrogatório e alegações finais."] },
    { parte: "Fundamentação (art. 381, III)", itens: [
      "Preliminares e nulidades (com demonstração de prejuízo – art. 563); prescrição antes de tudo, se houver.",
      "Para cada crime e cada réu: materialidade → autoria → tipicidade (qualificadoras, majorantes, privilégio) → ilicitude → culpabilidade.",
      "Teses da defesa uma a uma; emendatio (art. 383) ou mutatio (art. 384) quando cabíveis.",
      "Absolvição: indique o inciso do art. 386.",
    ] },
    { parte: "Dosimetria (CP, arts. 59 e 68)", itens: [
      "Uma dosimetria para cada crime: 1ª fase (circunstâncias do art. 59), 2ª (agravantes e atenuantes; Súm. 231/STJ), 3ª (causas de aumento e diminuição).",
      "Concurso de crimes (arts. 69 a 71) e pena final.",
      "Regime (art. 33; Súm. 440/STJ, 718 e 719/STF) com detração (CPP, art. 387, § 2º); substituição (art. 44) ou sursis (art. 77).",
    ] },
    { parte: "Dispositivo e providências (CPP, art. 387)", itens: [
      "Condenação ou absolvição de cada réu por cada crime, com a pena final.",
      "Direito de recorrer em liberdade ou manutenção da preventiva (art. 387, § 1º); reparação mínima (art. 387, IV); efeitos (CP, arts. 91 e 92).",
      "Após o trânsito: rol dos culpados, Justiça Eleitoral, guia de execução e custas.",
    ] },
  ],
};

/** Erros que mais tiram ponto, segundo espelhos e professores. */
export const ERROS: Record<TipoSentenca | "comum", string[]> = {
  comum: [
    "Deixar de enfrentar alguma tese das partes (sentença omissa).",
    "Citar lei revogada ou jurisprudência superada; ignorar súmula vinculante, tema repetitivo ou de repercussão geral.",
    "Dispositivo vago: não dizer exatamente o que foi concedido e a quem.",
    "Fugir dos fatos dados: decidir com fatos que o enunciado não traz.",
    "Identificar-se ou assinar com o nome (zera a prova). Assine apenas “Juiz de Direito Substituto”.",
    "Usar expressões de dúvida (“salvo melhor juízo”, “parece”): o juiz decide.",
  ],
  civel: [
    "Julgar além, fora ou aquém do pedido (CPC, arts. 141 e 492).",
    "Esquecer juros, correção, termos iniciais, honorários ou a remessa necessária.",
    "Analisar o mérito antes das preliminares e da prescrição.",
  ],
  penal: [
    "Fazer uma dosimetria só para vários crimes (cada crime tem a sua).",
    "Esquecer a detração ao fixar o regime, ou a Súmula 231/STJ na 2ª fase.",
    "Valorar negativamente circunstância inerente ao tipo (bis in idem) ou inquérito em curso como mau antecedente (Súm. 444/STJ).",
    "Não decidir sobre a prisão, a reparação mínima, a substituição e os efeitos da condenação.",
  ],
};

/** Divisão do tempo da prova real (4 h) e do treino do fim de semana (90 min). */
export const TEMPO = [
  { fase: "Ler o caso duas vezes, marcando pedidos, teses e fatos provados", prova: "30 min", treino: "10 min" },
  { fase: "Esquema: lista de questões na ordem (preliminares → prejudiciais → mérito → dispositivo)", prova: "20 min", treino: "10 min" },
  { fase: "Redigir a fundamentação", prova: "2 h", treino: "45 min" },
  { fase: "Dispositivo, dosimetria e providências finais", prova: "40 min", treino: "20 min" },
  { fase: "Revisar: teses enfrentadas, números, artigos e assinatura", prova: "10 min", treino: "5 min" },
];

/** Esqueleto para as primeiras vezes: os títulos e os começos de parágrafo já no lugar. */
export function esqueleto(tipo: TipoSentenca): string {
  if (tipo === "civel") return [
    "Vistos etc.", "", "[Relatório, se o enunciado pedir.]", "", "É o relatório. Fundamento e decido.", "",
    "1. PRELIMINARES", "Inicialmente, analiso a preliminar de [nome]. ", "",
    "2. PREJUDICIAL DE MÉRITO", "Antes do mérito propriamente dito, examino a prejudicial de [prescrição/decadência]. ", "",
    "3. MÉRITO", "Cinge-se a controvérsia a saber se ", "", "3.1. Quanto ao pedido de [pedido], ", "", "3.2. Quanto ao pedido de [pedido], ", "",
    "4. DISPOSITIVO", "Ante o exposto, com resolução do mérito (CPC, art. 487, I), JULGO [PROCEDENTE/PARCIALMENTE PROCEDENTE/IMPROCEDENTE] o pedido para:", "a) ", "b) ", "",
    "[Juros, correção e termos iniciais.]", "[Tutela provisória.]",
    "Condeno [parte] ao pagamento das custas e dos honorários advocatícios, que fixo em [ ]% sobre [base] (CPC, art. 85, § 2º).", "",
    "Publique-se. Registre-se. Intimem-se.", "", "[Local e data]", "", "Juiz de Direito Substituto",
  ].join("\n");
  return [
    "Vistos etc.", "", "[Relatório, se o enunciado pedir.]", "", "É o relatório. Fundamento e decido.", "",
    "1. PRELIMINARES E NULIDADES", "Inicialmente, analiso [a preliminar/a nulidade] de [nome]. ", "",
    "2. MÉRITO", "2.1. DO CRIME DE [NOME] (art. [ ] do CP)", "A materialidade delitiva está comprovada pelo [laudo/auto]. ", "A autoria, igualmente, restou demonstrada. ",
    "A defesa sustenta [tese]. Sem razão, contudo, pois ", "O fato é típico, ilícito e culpável. ", "",
    "3. DISPOSITIVO", "Ante o exposto, JULGO [PROCEDENTE/PARCIALMENTE PROCEDENTE] a pretensão punitiva para CONDENAR [réu] como incurso nas sanções do art. [ ].", "",
    "4. DOSIMETRIA (uma para cada crime)", "Passo à dosimetria da pena, nos termos dos arts. 59 e 68 do Código Penal.",
    "Na primeira fase, ", "Na segunda fase, ", "Na terceira fase, ", "[Concurso de crimes.]", "",
    "5. REGIME, SUBSTITUIÇÃO E PROVIDÊNCIAS", "Fixo o regime inicial [ ] (CP, art. 33), considerada a detração (CPP, art. 387, § 2º). ",
    "[Substituição (art. 44) ou sursis (art. 77).]", "[Direito de recorrer em liberdade (CPP, art. 387, § 1º).]", "[Reparação mínima (CPP, art. 387, IV) e efeitos (CP, arts. 91 e 92).]",
    "Após o trânsito em julgado: rol dos culpados, comunicação à Justiça Eleitoral, guia de execução e custas.", "",
    "Publique-se. Registre-se. Intimem-se.", "", "[Local e data]", "", "Juiz de Direito Substituto",
  ].join("\n");
}

/** Materiais sérios e gratuitos (ou prévias gratuitas) para estudar a técnica. */
export const MATERIAIS: { titulo: string; autor: string; url: string; nota: string }[] = [
  { titulo: "Manual Prático de Decisões Penais", autor: "STJ e ENFAM (coord. Min. Rogerio Schietti)", url: "https://www.dizerodireito.com.br/2018/06/manual-pratico-de-decisoes-penais-enfam.html", nota: "Oficial e gratuito: modelos comentados de decisões penais, inclusive sentença e dosimetria." },
  { titulo: "Técnica de Sentença Criminal", autor: "TJRJ", url: "https://www.tjrj.jus.br/documents/10136/19240/tecnica-sentenca-criminal.pdf", nota: "Estrutura da sentença penal: relatório, fundamentação e dispositivo." },
  { titulo: "Curso de Sentença Penal (prévia)", autor: "Fabrício Castagna Lunardi e Luiz Otávio Rezende – JusPodivm", url: "https://www.editorajuspodivm.com.br/media/juspodivm_material/material/file/JUS2521-Degustacao.pdf", nota: "Requisitos estruturais e roteiro para provas de concurso." },
  { titulo: "Manual Teórico e Prático da Sentença Cível (prévia)", autor: "Mário Helton Jorge e Mario Augusto Q. Celegatto – JusPodivm", url: "https://juspodivmdigital.com.br/cdn/arquivos/jus0453_previa-do-livro.pdf", nota: "Roteiro padrão da sentença cível pelo art. 489 do CPC." },
  { titulo: "Curso de Sentença Cível, 6ª ed. 2025 (prévia)", autor: "JusPodivm", url: "https://juspodivmdigital.com.br/cdn/pdf/JUS3951-Degustacao.pdf", nota: "Edição atualizada; útil para conferir a técnica após o CPC/2015." },
  { titulo: "22 provas de sentença (11 cíveis e 11 criminais) – prévia", autor: "JusPodivm", url: "https://www.editorajuspodivm.com.br/media/juspodivm_material/material/file/JUS2760-Degustacao.pdf", nota: "Provas resolvidas: bom para comparar com as suas." },
  { titulo: "Discursiva e sentença descomplicadas (guia da 2ª etapa)", autor: "Estratégia Carreira Jurídica", url: "https://cj.estrategia.com/portal/discursiva-e-sentenca-descomplicadas-guia-da-segunda-etapa-da-magistratura-sp/", nota: "Visão geral da segunda fase e do que a banca avalia." },
  { titulo: "Dica de prova: sentença cível na magistratura estadual", autor: "Treine Subjetivas", url: "https://treinesubjetivas.com.br/dica-de-prova-sentenca-civel-magistratura-estadual/", nota: "Redação: frases e parágrafos curtos, tópicos, congruência (CPC, arts. 141 e 492)." },
  { titulo: "Prova de sentença: 5 critérios decisivos", autor: "Decorando a Lei Seca", url: "https://blog.decorandoaleiseca.com.br/prova-de-sentenca-concurso/", nota: "Erros que mais derrubam nota: lei revogada, dispositivo impreciso." },
  { titulo: "Espelho de correção – sentenças TJGO 2023", autor: "FGV", url: "https://conhecimento.fgv.br/sites/default/files/concursos/espelhotjgosentencas.pdf", nota: "Como a FGV distribui os pontos (também dentro do caso, ao entregar)." },
  { titulo: "Espelho – sentença penal TJPR 2021/2022", autor: "FGV", url: "https://conhecimento.fgv.br/sites/default/files/concursos/espelho_sentenca_penal.pdf", nota: "Fundamentação esperada ponto a ponto." },
  { titulo: "Espelho – sentença criminal (Juiz Federal, TRF3)", autor: "TRF3", url: "https://www.trf3.jus.br/documentos/roco/XX_CONCURSO/ESPELHO_criminal_definitivo.pdf", nota: "Distribuição da nota por blocos (preliminares, autoria, dosimetria…)." },
];
