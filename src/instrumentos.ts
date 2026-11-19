// O "i" de cada decisão: o que é o instrumento, base legal, cabimento e admissibilidade (lei + jurisprudência) e efeitos.
import type { Decisao } from "./juris";

export interface Instrumento { sigla: string; nome: string; oque: string; base: string; cabimento: string[]; efeitos: string }

export const INSTRUMENTOS: Record<string, Instrumento> = {
  ADI: {
    sigla: "ADI", nome: "Ação Direta de Inconstitucionalidade",
    oque: "Controle concentrado e abstrato: o STF declara a inconstitucionalidade de lei ou ato normativo em tese.",
    base: "CF, art. 102, I, “a”, e art. 103; Lei 9.868/1999.",
    cabimento: [
      "Objeto: lei ou ato normativo federal ou estadual (e distrital de natureza estadual – Súm. 642/STF) posterior à CF/88; lei de efeitos concretos também cabe (ADI 4.048).",
      "Não cabe: norma pré-constitucional (não recepção → ADPF), lei municipal em face da CF (→ ADPF ou TJ), ato regulamentar secundário, súmula, norma já revogada (perda de objeto, salvo fraude processual).",
      "Legitimados: art. 103 da CF. Mesa de Assembleia, Governador, confederação sindical e entidade de classe nacional precisam de pertinência temática (legitimados especiais).",
      "Partido político: basta representação no Congresso no ajuizamento. Procuração com poderes específicos e indicação do dispositivo impugnado.",
      "Sem prazo; não admite desistência (art. 5º) nem intervenção de terceiros, mas admite amicus curiae (art. 7º, § 2º). Causa de pedir aberta.",
    ],
    efeitos: "Erga omnes, vinculante e, em regra, ex tunc (CF, art. 102, § 2º); modulação por 2/3 (art. 27). Quórum: 8 presentes e 6 votos. Cautelar por maioria absoluta, ex nunc em regra. Ação dúplice com a ADC.",
  },
  ADC: {
    sigla: "ADC", nome: "Ação Declaratória de Constitucionalidade",
    oque: "Confirma a constitucionalidade de lei ou ato normativo federal, encerrando controvérsia sobre ele.",
    base: "CF, art. 102, I, “a”, e § 2º; Lei 9.868/1999, arts. 13 a 21.",
    cabimento: [
      "Objeto: apenas lei ou ato normativo federal.",
      "Requisito específico: comprovar controvérsia judicial relevante sobre a aplicação da norma (art. 14, III).",
      "Legitimados: os mesmos da ADI (art. 103, após a EC 45/2004), com a mesma exigência de pertinência temática.",
      "Cautelar: pode suspender os processos que envolvam a norma por até 180 dias (art. 21).",
    ],
    efeitos: "Erga omnes e vinculante; caráter dúplice: a improcedência declara a inconstitucionalidade (art. 24).",
  },
  ADO: {
    sigla: "ADO", nome: "Ação Direta de Inconstitucionalidade por Omissão",
    oque: "Combate a inércia em editar medida necessária para tornar efetiva norma constitucional.",
    base: "CF, art. 103, § 2º; Lei 9.868/1999, arts. 12-A a 12-H (Lei 12.063/2009).",
    cabimento: [
      "Omissão total ou parcial de norma constitucional de eficácia limitada.",
      "Legitimados: os do art. 103 da CF.",
      "Fungibilidade com a ADI admitida pelo STF quando a omissão é parcial.",
      "Cabe cautelar, por maioria absoluta (art. 12-F).",
    ],
    efeitos: "Ciência ao Poder competente; a órgão administrativo, prazo de 30 dias. O STF já fixou prazo razoável ao Legislativo (ADO 25) e, em casos extremos, regras provisórias.",
  },
  ADPF: {
    sigla: "ADPF", nome: "Arguição de Descumprimento de Preceito Fundamental",
    oque: "Evita ou repara lesão a preceito fundamental resultante de ato do Poder Público.",
    base: "CF, art. 102, § 1º; Lei 9.882/1999.",
    cabimento: [
      "Alcança o que a ADI não alcança: direito municipal, norma pré-constitucional, ato concreto ou administrativo e interpretação judicial reiterada.",
      "Subsidiariedade (art. 4º, § 1º): só cabe se não houver outro meio eficaz de sanar a lesão de forma ampla, geral e imediata (ADPF 33).",
      "Preceito fundamental: conceito aberto (direitos e garantias fundamentais, cláusulas pétreas, princípios sensíveis).",
      "Legitimados: os mesmos da ADI. Não cabe contra súmula (ADPF 80) nem contra veto, segundo o STF.",
      "Admite fungibilidade com a ADI e ADPF incidental (ADI 2.231).",
    ],
    efeitos: "Erga omnes e vinculante (art. 10, § 3º); modulação por 2/3 (art. 11). Cautelar por maioria absoluta (art. 5º).",
  },
  RE_RG: {
    sigla: "RE com RG", nome: "Recurso Extraordinário com Repercussão Geral",
    oque: "O STF julga questão constitucional relevante e fixa tese que vale para todos os casos iguais.",
    base: "CF, art. 102, III, e § 3º; CPC, arts. 1.029 a 1.035 e 1.036 a 1.041.",
    cabimento: [
      "Repercussão geral: questão relevante do ponto de vista econômico, político, social ou jurídico que ultrapasse o interesse das partes. Presumida se o acórdão contrariar súmula ou jurisprudência dominante do STF ou declarar inconstitucional tratado ou lei federal (CPC, art. 1.035, § 3º).",
      "Recusa da repercussão geral por 2/3 dos ministros (CF, art. 102, § 3º).",
      "Prequestionamento (Súm. 282 e 356/STF) e ofensa direta à CF (a ofensa reflexa não basta).",
      "Não cabe para reexame de prova (Súm. 279/STF) e exige o esgotamento das instâncias (Súm. 281/STF). Prazo de 15 dias úteis.",
    ],
    efeitos: "A tese é de observância obrigatória por juízes e tribunais (CPC, art. 927, III). Suspende os processos sobre o tema (art. 1.035, § 5º); os recursos contrários à tese têm seguimento negado (art. 1.030, I).",
  },
  RESP_REP: {
    sigla: "REsp repetitivo", nome: "Recurso Especial Repetitivo",
    oque: "O STJ uniformiza a interpretação da lei federal em questão repetida em muitos processos e fixa tese.",
    base: "CF, art. 105, III; CPC, arts. 1.036 a 1.041.",
    cabimento: [
      "Multiplicidade de recursos com fundamento em idêntica questão de direito. Afetação pelo STJ ou seleção de recursos pelo tribunal de origem.",
      "Cabimento do REsp: alíneas “a” (contrariar lei federal), “b” (validar ato local contestado em face de lei federal) e “c” (divergência).",
      "Prequestionamento (Súm. 211/STJ; o CPC, art. 1.025, admite o ficto). Não cabe para reexame de prova (Súm. 7/STJ) nem para interpretar cláusula contratual (Súm. 5/STJ).",
      "Fundamentação deficiente impede o conhecimento (Súm. 284/STF). Filtro de relevância (EC 125/2022): o STJ só o exige após regulamentação legal.",
    ],
    efeitos: "Tese obrigatória (CPC, art. 927, III). Os processos ficam suspensos até o julgamento (art. 1.037, II), e o tribunal de origem nega seguimento ou retrata conforme a tese (art. 1.040).",
  },
  SV: {
    sigla: "SV", nome: "Súmula Vinculante",
    oque: "Enunciado do STF sobre matéria constitucional que vincula o Judiciário e a Administração Pública.",
    base: "CF, art. 103-A; Lei 11.417/2006.",
    cabimento: [
      "Aprovação por 2/3 do STF (8 ministros), após reiteradas decisões sobre matéria constitucional.",
      "Requisitos: controvérsia atual entre órgãos judiciários, ou entre eles e a Administração, que gere grave insegurança jurídica e relevante multiplicação de processos.",
      "Edição, revisão e cancelamento: de ofício ou por proposta dos legitimados do art. 3º da Lei 11.417 (os do art. 103 da CF, o Defensor Público-Geral da União e tribunais; o Município, incidentalmente).",
    ],
    efeitos: "Vincula os demais órgãos do Judiciário e a Administração direta e indireta de todas as esferas; não vincula o Legislativo nem o próprio STF. O descumprimento enseja reclamação ao STF (CF, art. 103-A, § 3º); na esfera administrativa, exige o esgotamento dessa via (Lei 11.417, art. 7º, § 1º).",
  },
  SUM_STF: {
    sigla: "Súmula STF", nome: "Súmula do STF (não vinculante)",
    oque: "Enunciado que resume a jurisprudência dominante do STF.",
    base: "RISTF, art. 102; CPC, arts. 926 e 927, IV.",
    cabimento: [
      "Juízes e tribunais devem observar as súmulas do STF em matéria constitucional (CPC, art. 927, IV).",
      "Permitem a improcedência liminar (art. 332, I), dispensam a remessa necessária (art. 496, § 4º, I), autorizam a decisão monocrática do relator (art. 932, IV e V) e presumem a repercussão geral (art. 1.035, § 3º, I).",
      "Não são ato normativo: não cabe ADI contra súmula. Não cabe reclamação para garantir súmula comum.",
    ],
    efeitos: "Força persuasiva qualificada; não tem o efeito vinculante da SV. Superação (overruling) pelo próprio STF.",
  },
  SUM_STJ: {
    sigla: "Súmula STJ", nome: "Súmula do STJ",
    oque: "Enunciado que resume a jurisprudência dominante do STJ sobre lei federal.",
    base: "RISTJ, arts. 122 a 127; CPC, arts. 926 e 927, IV.",
    cabimento: [
      "Juízes e tribunais devem observar as súmulas do STJ em matéria infraconstitucional (CPC, art. 927, IV).",
      "Permitem a improcedência liminar (art. 332, I), dispensam a remessa necessária (art. 496, § 4º, I) e autorizam a decisão monocrática do relator (art. 932, IV e V; Súm. 568/STJ).",
      "Não cabe reclamação para garantir a observância de súmula comum.",
    ],
    efeitos: "Força persuasiva qualificada; pode ser cancelada ou revisada pela Seção ou pela Corte Especial.",
  },
  IAC: {
    sigla: "IAC", nome: "Incidente de Assunção de Competência",
    oque: "Órgão colegiado maior assume o julgamento de recurso, remessa ou causa de competência originária para fixar tese.",
    base: "CPC, art. 947.",
    cabimento: [
      "Relevante questão de direito, com grande repercussão social, sem repetição em múltiplos processos.",
      "Também serve para prevenir ou compor divergência entre câmaras ou turmas (art. 947, § 4º).",
    ],
    efeitos: "O acórdão vincula juízes e órgãos fracionários, salvo revisão de tese (art. 947, § 3º; art. 927, III). Cabe reclamação (art. 988, IV).",
  },
  MI: {
    sigla: "MI", nome: "Mandado de Injunção",
    oque: "Supre a falta de norma regulamentadora que inviabilize direitos e liberdades constitucionais.",
    base: "CF, art. 5º, LXXI; Lei 13.300/2016.",
    cabimento: [
      "Omissão normativa total ou parcial que inviabilize direito, liberdade ou prerrogativa constitucional.",
      "Individual ou coletivo (legitimados do art. 12 da Lei 13.300).",
    ],
    efeitos: "Inter partes em regra; pode ter eficácia ultra partes ou erga omnes (art. 9º, § 1º). Corrente concretista (MI 670, 708 e 712 – greve dos servidores).",
  },
  RCL: {
    sigla: "Rcl", nome: "Reclamação",
    oque: "Preserva a competência do tribunal e garante a autoridade das suas decisões e precedentes.",
    base: "CF, arts. 102, I, “l”, 105, I, “f”, e 103-A, § 3º; CPC, arts. 988 a 993.",
    cabimento: [
      "Hipóteses: preservar a competência; garantir decisão do tribunal; garantir SV ou controle concentrado; garantir IRDR ou IAC.",
      "Contra decisão que aplica tese de repercussão geral ou de repetitivo, exige o esgotamento das instâncias ordinárias (art. 988, § 5º, II).",
      "Não cabe após o trânsito em julgado da decisão reclamada (art. 988, § 5º, I; Súm. 734/STF) nem como sucedâneo recursal.",
    ],
    efeitos: "Cassa a decisão exorbitante ou determina medida adequada à preservação da competência (art. 992).",
  },
  HC: {
    sigla: "HC", nome: "Habeas Corpus",
    oque: "Tutela a liberdade de locomoção contra ilegalidade ou abuso de poder.",
    base: "CF, art. 5º, LXVIII; CPP, arts. 647 a 667.",
    cabimento: [
      "Violência ou coação, atual ou iminente, à liberdade de ir e vir.",
      "Não cabe contra pena exclusivamente de multa (Súm. 693/STF) nem quando já extinta a pena privativa (Súm. 695/STF). Não cabe contra decisão de relator que indefere liminar em HC em tribunal superior, salvo flagrante ilegalidade (Súm. 691/STF, mitigada).",
    ],
    efeitos: "Ordem para cessar o constrangimento; pode ser concedido de ofício.",
  },
  OUTRO: {
    sigla: "Decisão", nome: "Decisão com tese do STF",
    oque: "Julgado do Plenário em que o STF fixou tese, fora da repercussão geral e do controle concentrado.",
    base: "RISTF; CPC, art. 927.",
    cabimento: ["Vale como precedente do Plenário do STF; orienta, mas não vincula como a repercussão geral ou o controle concentrado."],
    efeitos: "Força persuasiva qualificada (CPC, art. 927, V: orientação do plenário).",
  },
};

/** Qual "i" mostrar para a decisão. */
export function instrumentoDe(d: Pick<Decisao, "tipo" | "tribunal" | "processo" | "numero">): Instrumento {
  if (d.tipo === "sumula_vinculante") return INSTRUMENTOS.SV;
  if (d.tipo === "sumula") return d.tribunal === "STF" ? INSTRUMENTOS.SUM_STF : INSTRUMENTOS.SUM_STJ;
  if (d.tipo === "tema_rg") return INSTRUMENTOS.RE_RG;
  if (d.tipo === "repetitivo") return INSTRUMENTOS.RESP_REP;
  if (d.tipo === "iac") return INSTRUMENTOS.IAC;
  const classe = (d.processo || d.numero || "").trim().split(/\s+/)[0].toUpperCase();
  if (classe === "RCL") return INSTRUMENTOS.RCL;
  return INSTRUMENTOS[classe] ?? (d.tipo === "controle_concentrado" ? INSTRUMENTOS.ADI : INSTRUMENTOS.OUTRO);
}
