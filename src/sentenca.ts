// Prática de sentença: roteiro do que a banca cobra em cada tipo e a conferência (offline) do texto escrito.
import { normalizar } from "./correcao";

export type TipoSentenca = "civel" | "penal";
export interface ItemRoteiro { id: string; rotulo: string; dica: string; sinais: RegExp }

/** Roteiro da sentença cível (CPC, arts. 489 e 490; honorários, art. 85). */
export const ROTEIRO_CIVEL: ItemRoteiro[] = [
  { id: "relatorio", rotulo: "Relatório (ou a dispensa, se o enunciado mandar)", dica: "Partes, pedidos, defesa e principais ocorrências (CPC, art. 489, I). Muitas bancas dispensam: confira o enunciado.", sinais: /relatorio|e o relatorio|dispensad[oa] o relatorio|trata-se de/ },
  { id: "preliminares", rotulo: "Preliminares e questões processuais", dica: "Competência, legitimidade, interesse, inépcia, litispendência, coisa julgada, gratuidade, valor da causa (CPC, art. 337).", sinais: /preliminar|ilegitimidade|legitimidade|interesse de agir|inepcia|competencia|litispendencia|coisa julgada|gratuidade/ },
  { id: "prejudiciais", rotulo: "Prejudiciais de mérito", dica: "Prescrição e decadência antes do mérito propriamente dito (CPC, art. 487, II).", sinais: /prescri|decaden|prejudicia/ },
  { id: "merito", rotulo: "Mérito: cada pedido e cada tese da defesa", dica: "Enfrente todos os argumentos capazes de infirmar a conclusão (CPC, art. 489, § 1º, IV), com lei, doutrina e precedentes.", sinais: /merito|no merito|passo a analisar|quanto ao pedido/ },
  { id: "fundamentacao", rotulo: "Fundamentação com lei e precedentes aplicados ao caso", dica: "Não basta citar: mostre a relação com a causa (art. 489, § 1º, I e V) e observe os precedentes do art. 927.", sinais: /art\.? ?\d|artigo \d|sumula|tema \d|stj|stf|precedente/ },
  { id: "dispositivo", rotulo: "Dispositivo: procedência/improcedência de cada pedido", dica: "“Julgo (parcialmente) procedente…”, com resolução de mérito (CPC, art. 487, I) e o que foi concedido, pedido por pedido.", sinais: /julgo (parcialmente )?(procedente|improcedente)|extingo|resolvo o merito|art\.? ?487|art\.? ?485/ },
  { id: "tutela", rotulo: "Tutela provisória (confirmar, conceder ou revogar)", dica: "Se houver liminar ou pedido de tutela, decida expressamente (CPC, arts. 294 e 1.012, § 1º, V).", sinais: /tutela|liminar|antecipa/ },
  { id: "consectarios", rotulo: "Juros, correção monetária e termos iniciais", dica: "Índices e termos iniciais (Súm. 43 e 54/STJ; CC, arts. 389 e 406, com a Lei 14.905/2024).", sinais: /juros|correcao monetaria|selic|ipca|sumula 54|sumula 43/ },
  { id: "sucumbencia", rotulo: "Custas e honorários (CPC, art. 85)", dica: "Percentual de 10% a 20% sobre a condenação, o proveito ou o valor da causa; sucumbência recíproca (art. 86); gratuidade (art. 98, § 3º).", sinais: /honorario|custas|sucumben|art\.? ?85/ },
  { id: "finais", rotulo: "Disposições finais", dica: "Reexame necessário quando couber (art. 496), intimações, trânsito em julgado e arquivamento. Assine só como juiz substituto.", sinais: /publique|intime|registre|transito em julgado|remessa necessaria|reexame|arquive/ },
];

/** Roteiro da sentença penal (CPP, arts. 381 e 387; CP, arts. 59 e 68). */
export const ROTEIRO_PENAL: ItemRoteiro[] = [
  { id: "relatorio", rotulo: "Relatório (ou a dispensa, se o enunciado mandar)", dica: "Denúncia, imputação, defesa, instrução e alegações finais (CPP, art. 381, I e II).", sinais: /relatorio|denuncia|e o relatorio|dispensad[oa] o relatorio/ },
  { id: "preliminares", rotulo: "Preliminares e nulidades", dica: "Competência, prescrição, nulidades (com prejuízo – CPP, art. 563), provas ilícitas (art. 157), inépcia.", sinais: /preliminar|nulidade|ilicit|competencia|prescri|inepcia/ },
  { id: "materialidade", rotulo: "Materialidade de cada crime", dica: "Laudos, auto de apreensão, exame de corpo de delito (CPP, art. 158).", sinais: /materialidade|laudo|auto de (apreensao|prisao)|corpo de delito/ },
  { id: "autoria", rotulo: "Autoria e valoração das provas", dica: "Provas judicializadas (CPP, art. 155); reconhecimento pelo art. 226; confissão e retratação; in dubio pro reo.", sinais: /autoria|testemunh|confiss|reconhecimento|in dubio/ },
  { id: "tipicidade", rotulo: "Tipicidade, desclassificação e emendatio/mutatio", dica: "Enquadramento correto, qualificadoras, majorantes e privilégios; emendatio (art. 383) e mutatio (art. 384).", sinais: /tipicidade|tipifica|qualificad|desclassific|emendatio|mutatio|art\.? ?383|art\.? ?384/ },
  { id: "excludentes", rotulo: "Excludentes de ilicitude e de culpabilidade", dica: "Legítima defesa, estado de necessidade, inexigibilidade, erro; teses da defesa uma a uma.", sinais: /excludente|legitima defesa|estado de necessidade|culpabilidade|inexigibilidade|erro de (tipo|proibicao)/ },
  { id: "dosimetria", rotulo: "Dosimetria trifásica, por crime", dica: "1ª fase: art. 59; 2ª: agravantes e atenuantes (Súm. 231/STJ); 3ª: causas de aumento e diminuição (CP, art. 68).", sinais: /dosimetria|pena-base|pena base|art\.? ?59|atenuante|agravante|terceira fase|causa de (aumento|diminuicao)/ },
  { id: "concurso", rotulo: "Concurso de crimes e pena definitiva", dica: "Concurso material, formal ou crime continuado (CP, arts. 69 a 71); pena total.", sinais: /concurso (material|formal)|crime continuado|art\.? ?(69|70|71)|pena definitiva|definitivamente/ },
  { id: "regime", rotulo: "Regime inicial e detração", dica: "CP, art. 33 (e Súm. 440/STJ, 718 e 719/STF); detração para fixar o regime (CPP, art. 387, § 2º).", sinais: /regime (inicial|fechado|semiaberto|aberto)|detracao|art\.? ?33/ },
  { id: "substituicao", rotulo: "Substituição da pena e sursis", dica: "Restritivas de direitos (CP, art. 44) ou, não cabendo, sursis (art. 77).", sinais: /substitui|restritiva|art\.? ?44|sursis|suspensao condicional da pena/ },
  { id: "cautelares", rotulo: "Prisão: direito de recorrer em liberdade", dica: "Decida a manutenção ou revogação da preventiva e das cautelares (CPP, art. 387, § 1º).", sinais: /recorrer em liberdade|preventiva|art\.? ?387|cautelar/ },
  { id: "efeitos", rotulo: "Reparação mínima e efeitos da condenação", dica: "Valor mínimo de reparação, se pedido (CPP, art. 387, IV); perdimento e efeitos dos arts. 91 e 92 do CP.", sinais: /reparacao|art\.? ?387, iv|danos|perdimento|art\.? ?9[12]|efeitos da condenacao/ },
  { id: "finais", rotulo: "Disposições finais", dica: "Custas, rol dos culpados após o trânsito, comunicação ao TRE (CF, art. 15, III), guia de execução, intimações.", sinais: /custas|transito em julgado|rol dos culpados|justica eleitoral|tre|guia de (execucao|recolhimento)|intime/ },
];

export const roteiro = (t: TipoSentenca) => (t === "civel" ? ROTEIRO_CIVEL : ROTEIRO_PENAL);

/** Confere quais itens do roteiro aparecem no texto (sinais mínimos de que o ponto foi enfrentado). */
export function conferir(texto: string, tipo: TipoSentenca): { item: ItemRoteiro; ok: boolean }[] {
  const t = normalizar(texto);
  return roteiro(tipo).map((item) => ({ item, ok: item.sinais.test(t) }));
}

/** Linhas como no caderno de prova (cerca de 70 caracteres por linha manuscrita). */
export const linhasDeProva = (texto: string) =>
  texto.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.trim().length / 70)), 0);
