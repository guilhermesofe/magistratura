// Desafio do dia: um conceito difícil (ou um ponto de ligação entre matérias) para decorar e recitar.
// Cada ponto-chave tem palavras-chave; a conferência aceita sinônimos e outra ordem de palavras.

export interface PontoDesafio { rotulo: string; palavras: string[] }
export interface Desafio {
  id: string;
  materias: string[];
  titulo: string;
  /** O que recitar, de cor. */
  frase: string;
  aplicacoes: string[];
  /** Por que liga matérias diferentes (quando liga). */
  ligacao?: string;
  pontos: PontoDesafio[];
}

export const DESAFIOS: Desafio[] = [
  {
    id: "coisa-julgada-inconstitucional", materias: ["Direito Processual Civil", "Direito Constitucional"],
    titulo: "Coisa julgada inconstitucional (Tema 360 e Tema 881)",
    frase: "A decisão do STF em controle concentrado ou em repercussão geral não desconstitui automaticamente a coisa julgada anterior: se o título transitou depois da decisão do STF, cabe impugnação ao cumprimento (art. 525, § 12, CPC); se transitou antes, só por ação rescisória, cujo prazo conta do trânsito da decisão do STF. Nas relações de trato continuado tributárias, a decisão do STF faz cessar automaticamente os efeitos da coisa julgada para o futuro, respeitadas a anterioridade e a noventena.",
    aplicacoes: ["Executado alega que o título se baseia em lei declarada inconstitucional: verificar a data do trânsito em julgado versus a da decisão do STF.", "Contribuinte com sentença transitada que o dispensava de tributo depois declarado constitucional pelo STF (Temas 881 e 885): volta a pagar a partir da decisão, observadas as anterioridades."],
    ligacao: "Processo Civil (rescisória, impugnação) × Constitucional (efeitos do controle) × Tributário (relações de trato continuado).",
    pontos: [
      { rotulo: "Não desconstitui automaticamente", palavras: ["automaticamente", "desconstitui", "coisa julgada"] },
      { rotulo: "Trânsito posterior: impugnação ao cumprimento", palavras: ["impugnação", "cumprimento", "posterior"] },
      { rotulo: "Trânsito anterior: rescisória com prazo do trânsito da decisão do STF", palavras: ["rescisória", "prazo", "anterior"] },
      { rotulo: "Trato continuado tributário cessa para o futuro com anterioridade", palavras: ["trato continuado", "tributária", "anterioridade", "noventena"] },
    ],
  },
  {
    id: "prescricao-improbidade", materias: ["Direito Administrativo", "Direito Constitucional"],
    titulo: "Improbidade: prescrição e retroatividade da Lei 14.230/2021 (Tema 1199)",
    frase: "A Lei 14.230/2021 exige dolo para todas as modalidades de improbidade. A revogação da modalidade culposa é irretroativa quanto às condenações transitadas em julgado, mas alcança os processos em curso sem condenação definitiva. O novo regime de prescrição, inclusive a intercorrente, é irretroativo e conta da publicação da lei. O ressarcimento ao erário por ato doloso de improbidade é imprescritível (art. 37, § 5º, CF; Tema 897).",
    aplicacoes: ["Ação por improbidade culposa ainda em curso: deve ser extinta, porque não há mais a modalidade culposa.", "Ação de ressarcimento por dano doloso: não se aplica prazo prescricional."],
    ligacao: "Administrativo (LIA) × Constitucional (art. 5º, XL, e art. 37, § 5º) × Penal (por que a retroatividade benéfica não se aplica integralmente).",
    pontos: [
      { rotulo: "Exige dolo", palavras: ["dolo", "todas", "modalidades"] },
      { rotulo: "Culposa: não retroage sobre trânsito em julgado, alcança processos em curso", palavras: ["culposa", "trânsito", "curso"] },
      { rotulo: "Prescrição nova irretroativa, da publicação", palavras: ["prescrição", "irretroativo", "publicação"] },
      { rotulo: "Ressarcimento doloso imprescritível", palavras: ["ressarcimento", "imprescritível", "doloso"] },
    ],
  },
  {
    id: "juiz-garantias", materias: ["Direito Processual Penal", "Direito Constitucional"],
    titulo: "Juiz das garantias (ADIs 6298, 6299, 6300 e 6305)",
    frase: "O juiz das garantias é obrigatório, com prazo de implantação; sua competência cessa com o oferecimento da denúncia, e não com o recebimento. Os autos da investigação seguem ao juiz da instrução. Não se aplica aos processos de competência originária dos tribunais, do júri, da violência doméstica e das infrações de menor potencial ofensivo. O arquivamento do inquérito é submetido ao juiz, e o Ministério Público comunica à vítima, ao investigado e à polícia.",
    aplicacoes: ["Questão que diz que o juiz das garantias atua até o recebimento da denúncia: está errada, vai até o oferecimento.", "Crime de competência do júri: não há juiz das garantias."],
    ligacao: "Processo Penal (sistema acusatório, art. 3º-A do CPP) × Constitucional (interpretação conforme e modulação pelo STF).",
    pontos: [
      { rotulo: "Obrigatório", palavras: ["obrigatório", "implantação"] },
      { rotulo: "Competência até o oferecimento da denúncia", palavras: ["oferecimento", "denúncia"] },
      { rotulo: "Exceções: tribunais, júri, violência doméstica, menor potencial", palavras: ["júri", "violência doméstica", "menor potencial", "originária"] },
      { rotulo: "Arquivamento submetido ao juiz", palavras: ["arquivamento", "juiz", "vítima"] },
    ],
  },
  {
    id: "responsabilidade-estado-omissao", materias: ["Direito Administrativo", "Direito Civil", "Direito Constitucional"],
    titulo: "Responsabilidade do Estado por omissão e por morte de preso",
    frase: "A responsabilidade do Estado é objetiva, pela teoria do risco administrativo (art. 37, § 6º, CF), inclusive na omissão específica, quando o Estado tinha o dever individualizado de agir. Na morte de detento, o Estado responde objetivamente porque tem o dever de custódia, salvo se provar que não podia evitar o resultado (Tema 592). O agente público só responde em regresso, por dolo ou culpa: a vítima não pode acionar diretamente o agente (dupla garantia, Tema 940).",
    aplicacoes: ["Preso morto na cela: indenização, salvo prova de que a morte era inevitável (ex.: morte natural súbita sem falha).", "Vítima processa só o servidor: ilegitimidade passiva; deve acionar o ente ou o prestador."],
    ligacao: "Administrativo (risco administrativo) × Civil (nexo causal e excludentes) × Constitucional (art. 37, § 6º, e art. 5º, XLIX).",
    pontos: [
      { rotulo: "Objetiva, risco administrativo", palavras: ["objetiva", "risco administrativo"] },
      { rotulo: "Omissão específica também objetiva", palavras: ["omissão específica", "dever"] },
      { rotulo: "Morte de preso: dever de custódia, salvo inevitabilidade", palavras: ["custódia", "preso", "inevitável"] },
      { rotulo: "Dupla garantia: agente só em regresso, por dolo ou culpa", palavras: ["regresso", "dolo", "culpa", "agente"] },
    ],
  },
  {
    id: "lavagem-autonomia", materias: ["Direito Penal", "Direito Processual Penal"],
    titulo: "Lavagem de dinheiro: autonomia e autolavagem",
    frase: "A lavagem (Lei 9.613/98) é crime autônomo: basta a existência de indícios suficientes da infração antecedente, ainda que o autor dela seja desconhecido, isento de pena ou que esteja extinta a punibilidade. A autolavagem é punível: o autor da infração antecedente responde também pela lavagem, em concurso material, desde que pratique atos autônomos de ocultação ou dissimulação, pois o mero proveito do produto do crime é exaurimento.",
    aplicacoes: ["Corrupto que compra imóvel em nome de laranja: corrupção passiva + lavagem.", "Ladrão que apenas gasta o dinheiro furtado: não há lavagem, só exaurimento."],
    ligacao: "Penal (concurso de crimes, exaurimento) × Processo Penal (justa causa com indícios da antecedente).",
    pontos: [
      { rotulo: "Crime autônomo, indícios da antecedente", palavras: ["autônomo", "indícios", "antecedente"] },
      { rotulo: "Mesmo com autor desconhecido ou punibilidade extinta", palavras: ["desconhecido", "extinta", "punibilidade"] },
      { rotulo: "Autolavagem punível em concurso material", palavras: ["autolavagem", "concurso material"] },
      { rotulo: "Exige ato autônomo; mero proveito é exaurimento", palavras: ["ocultação", "dissimulação", "exaurimento"] },
    ],
  },
  {
    id: "desconsideracao", materias: ["Direito Civil", "Direito Processual Civil", "Direito do Consumidor", "Direito Empresarial"],
    titulo: "Desconsideração da personalidade jurídica: teoria maior × menor",
    frase: "No Código Civil (art. 50) vale a teoria maior: exige abuso da personalidade, por desvio de finalidade (com dolo de lesar credores, após a Lei 13.874/19) ou por confusão patrimonial; mera insolvência ou encerramento irregular não bastam. No CDC (art. 28, § 5º) e no direito ambiental vale a teoria menor: basta a pessoa jurídica ser obstáculo ao ressarcimento. A desconsideração inversa atinge a empresa por dívida do sócio. Processualmente, exige o incidente dos arts. 133 a 137 do CPC, salvo se pedida na inicial, e cabe em qualquer fase, inclusive na execução.",
    aplicacoes: ["Consumidor lesado e empresa sem bens: desconsideração pela teoria menor, sem provar fraude.", "Credor civil com devedora apenas inadimplente: não basta; precisa provar abuso."],
    ligacao: "Civil × Consumidor × Empresarial × Processo Civil (incidente), um dos temas mais cobrados em cruzamento.",
    pontos: [
      { rotulo: "Teoria maior: abuso por desvio de finalidade ou confusão patrimonial", palavras: ["teoria maior", "desvio de finalidade", "confusão patrimonial"] },
      { rotulo: "Insolvência não basta", palavras: ["insolvência", "não basta"] },
      { rotulo: "Teoria menor no CDC e ambiental: obstáculo ao ressarcimento", palavras: ["teoria menor", "obstáculo", "consumidor"] },
      { rotulo: "Inversa", palavras: ["inversa", "sócio"] },
      { rotulo: "Incidente do CPC em qualquer fase", palavras: ["incidente", "qualquer fase", "execução"] },
    ],
  },
  {
    id: "tributo-confisco-multa", materias: ["Direito Tributário", "Direito Constitucional"],
    titulo: "Vedação ao confisco e multas tributárias",
    frase: "A vedação ao confisco (art. 150, IV, CF) aplica-se também às multas tributárias. O STF limitou a multa qualificada por sonegação, fraude ou conluio a 100% do tributo devido, podendo chegar a 150% em caso de reincidência (Tema 863). A multa de mora tem teto de 20% (Tema 816). A avaliação do caráter confiscatório considera a carga tributária total do contribuinte.",
    aplicacoes: ["Auto de infração com multa qualificada de 225% sem reincidência: deve ser reduzida a 100%.", "Multa de mora de 30%: excede o teto do STF."],
    ligacao: "Tributário (sanções) × Constitucional (limitações ao poder de tributar e proporcionalidade).",
    pontos: [
      { rotulo: "Confisco aplica-se às multas", palavras: ["confisco", "multas"] },
      { rotulo: "Qualificada (sonegação, fraude, conluio) até 100%", palavras: ["qualificada", "100", "fraude"] },
      { rotulo: "Até 150% na reincidência", palavras: ["150", "reincidência"] },
      { rotulo: "Moratória até 20%", palavras: ["mora", "20"] },
    ],
  },
  {
    id: "ne-bis-in-idem-esferas", materias: ["Direito Administrativo", "Direito Penal", "Direito Processual Penal"],
    titulo: "Independência das instâncias e quando ela cede",
    frase: "As esferas civil, penal e administrativa são independentes. A absolvição penal só vincula as demais quando reconhece a inexistência do fato ou a negativa de autoria (art. 935 CC; art. 126 da Lei 8.112/90); absolvição por falta de provas não vincula. Na improbidade, a sentença penal absolutória por essas razões impede a ação pelos mesmos fatos (art. 21, § 4º, LIA, com o que o STF decidiu). A prescrição da falta disciplinar que também é crime segue o prazo penal.",
    aplicacoes: ["Servidor absolvido por insuficiência de provas: pode ser demitido no PAD.", "Absolvição por inexistência do fato: anula a demissão pelo mesmo fato."],
    ligacao: "Administrativo (PAD) × Penal × Civil × Processo Penal (efeitos da sentença).",
    pontos: [
      { rotulo: "Instâncias independentes", palavras: ["independentes", "esferas"] },
      { rotulo: "Vincula: inexistência do fato ou negativa de autoria", palavras: ["inexistência", "autoria"] },
      { rotulo: "Falta de provas não vincula", palavras: ["falta de provas", "insuficiência"] },
      { rotulo: "Prescrição disciplinar segue a penal", palavras: ["prescrição", "penal", "disciplinar"] },
    ],
  },
  {
    id: "controle-convencionalidade", materias: ["Direitos Humanos", "Direito Constitucional"],
    titulo: "Hierarquia dos tratados e controle de convencionalidade",
    frase: "Tratados de direitos humanos aprovados pelo rito do art. 5º, § 3º (dois turnos, três quintos) equivalem a emendas constitucionais; os demais tratados de direitos humanos têm status supralegal (RE 466.343, prisão do depositário infiel); os tratados comuns têm status de lei ordinária. O controle de convencionalidade deve ser feito por todo juiz, de ofício, como no caso Almonacid Arellano da Corte Interamericana, e pode ser difuso ou concentrado quando o parâmetro tiver status constitucional.",
    aplicacoes: ["Prisão civil do depositário infiel: inválida (Súmula Vinculante 25).", "Convenção de Nova York sobre pessoas com deficiência: equivale a emenda constitucional."],
    ligacao: "Direitos Humanos (Corte IDH) × Constitucional (bloco de constitucionalidade, art. 5º, §§ 2º e 3º).",
    pontos: [
      { rotulo: "Rito do § 3º: emenda constitucional", palavras: ["emenda", "três quintos", "dois turnos"] },
      { rotulo: "Demais de direitos humanos: supralegal", palavras: ["supralegal", "depositário infiel"] },
      { rotulo: "Comuns: lei ordinária", palavras: ["ordinária", "comuns"] },
      { rotulo: "Controle de convencionalidade de ofício por todo juiz", palavras: ["convencionalidade", "ofício", "juiz"] },
    ],
  },
  {
    id: "recuperacao-credito-trabalhista", materias: ["Direito Empresarial", "Direito Processual Civil"],
    titulo: "Recuperação judicial: créditos e stay period",
    frase: "Na recuperação judicial ficam suspensas as execuções contra o devedor por 180 dias (stay period), prorrogáveis uma vez por igual prazo, em caráter excepcional. Não se sujeitam ao plano os créditos tributários, do proprietário fiduciário, do arrendador mercantil e do adiantamento de contrato de câmbio, mas os bens de capital essenciais não podem ser retirados durante o stay. O crédito se sujeita à recuperação conforme a data do fato gerador, e não do trânsito em julgado (Tema 1051 do STJ).",
    aplicacoes: ["Credor com alienação fiduciária: não entra no plano, mas não retira máquina essencial durante o stay.", "Indenização por fato anterior ao pedido, mas reconhecida depois: crédito concursal."],
    ligacao: "Empresarial (Lei 11.101/05) × Processo Civil (suspensão de execuções, competência do juízo universal).",
    pontos: [
      { rotulo: "Stay de 180 dias, prorrogável uma vez", palavras: ["180", "suspensão", "prorrogável"] },
      { rotulo: "Créditos excluídos: fiduciário, arrendamento, ACC, tributário", palavras: ["fiduciário", "arrendamento", "câmbio", "tributário"] },
      { rotulo: "Bens de capital essenciais", palavras: ["bens de capital", "essenciais"] },
      { rotulo: "Data do fato gerador", palavras: ["fato gerador", "data"] },
    ],
  },
  {
    id: "eca-medidas", materias: ["Direito da Criança e do Adolescente", "Direito Penal", "Direito Processual Penal"],
    titulo: "Ato infracional: internação e prescrição",
    frase: "A internação só cabe em ato infracional cometido com grave ameaça ou violência, por reiteração no cometimento de outras infrações graves ou por descumprimento reiterado e injustificável de medida anterior (art. 122 do ECA), com prazo máximo de três anos e liberação compulsória aos 21. O tráfico de drogas, por si só, não conduz obrigatoriamente à internação (Súmula 492 do STJ). As medidas socioeducativas prescrevem pelas regras do Código Penal (Súmula 338 do STJ).",
    aplicacoes: ["Adolescente primário flagrado com drogas: em regra, sem internação.", "Medida pendente há anos: verificar a prescrição pela regra penal, com redução pela metade em razão da idade."],
    ligacao: "ECA × Penal (prescrição, art. 115 do CP) × Processo Penal (apreensão e garantias).",
    pontos: [
      { rotulo: "Hipóteses: violência ou grave ameaça, reiteração, descumprimento", palavras: ["violência", "grave ameaça", "reiteração", "descumprimento"] },
      { rotulo: "Máximo de três anos, liberação aos 21", palavras: ["três anos", "21"] },
      { rotulo: "Tráfico não obriga internação", palavras: ["tráfico", "não", "internação"] },
      { rotulo: "Prescrição pelo Código Penal", palavras: ["prescrição", "código penal"] },
    ],
  },
  {
    id: "dano-moral-coletivo", materias: ["Direito do Consumidor", "Direito Civil", "Direito Processual Civil"],
    titulo: "Dano moral coletivo e tutela coletiva",
    frase: "O dano moral coletivo é in re ipsa: decorre da lesão injusta e intolerável a valores fundamentais da coletividade, sem necessidade de provar dor ou sofrimento. A sentença coletiva sobre direitos individuais homogêneos é genérica; a liquidação e a execução são individuais, com prazo de cinco anos para a execução individual (Tema 515). A sentença coletiva tem eficácia em todo o território nacional, sendo inconstitucional o limite territorial do art. 16 da Lei da Ação Civil Pública (Tema 1075).",
    aplicacoes: ["Banco que impõe fila de horas a idosos: dano moral coletivo sem prova de sofrimento.", "Associação vence ação contra plano de saúde: cada beneficiário liquida e executa no seu domicílio."],
    ligacao: "Consumidor × Civil (responsabilidade) × Processo Coletivo (microssistema LACP + CDC).",
    pontos: [
      { rotulo: "In re ipsa, valores fundamentais da coletividade", palavras: ["in re ipsa", "coletividade", "valores"] },
      { rotulo: "Sentença genérica, liquidação individual", palavras: ["genérica", "liquidação", "individual"] },
      { rotulo: "Execução individual em cinco anos", palavras: ["cinco anos", "execução"] },
      { rotulo: "Sem limite territorial (art. 16 inconstitucional)", palavras: ["territorial", "inconstitucional", "nacional"] },
    ],
  },
  {
    id: "usucapiao-familiar", materias: ["Direito Civil", "Direito Constitucional"],
    titulo: "Prazos da usucapião (quadro completo)",
    frase: "Extraordinária: 15 anos, ou 10 com moradia ou obras produtivas, sem justo título nem boa-fé. Ordinária: 10 anos com justo título e boa-fé, ou 5 se adquirido onerosamente com registro cancelado e houver moradia ou investimento. Especial urbana: 5 anos, até 250 m², para moradia, sem outro imóvel. Especial rural: 5 anos, até 50 hectares, tornando a terra produtiva. Familiar: 2 anos, imóvel urbano de até 250 m² dividido com ex-cônjuge que abandonou o lar. Bens públicos não são usucapíveis.",
    aplicacoes: ["Possuidor com 6 anos em casa de 200 m² onde mora, sem outro imóvel: especial urbana.", "Ex-companheiro abandona o lar há 2 anos: usucapião familiar da sua parte."],
    ligacao: "Civil (arts. 1.238 a 1.244 e 1.240-A) × Constitucional (arts. 183 e 191, função social).",
    pontos: [
      { rotulo: "Extraordinária 15 ou 10", palavras: ["extraordinária", "15", "10"] },
      { rotulo: "Ordinária 10 ou 5 com justo título e boa-fé", palavras: ["ordinária", "justo título", "boa-fé"] },
      { rotulo: "Especial urbana 5 anos 250 m²; rural 5 anos 50 ha", palavras: ["urbana", "250", "rural", "50"] },
      { rotulo: "Familiar 2 anos", palavras: ["familiar", "2", "abandonou"] },
      { rotulo: "Bem público não se usucape", palavras: ["público", "não"] },
    ],
  },
  {
    id: "colaboracao-premiada", materias: ["Direito Processual Penal", "Direito Penal"],
    titulo: "Colaboração premiada: natureza e limites",
    frase: "A colaboração premiada é negócio jurídico processual e meio de obtenção de prova, não meio de prova. Nenhuma sentença condenatória, medida cautelar real ou pessoal ou recebimento de denúncia pode fundar-se apenas nas declarações do colaborador (art. 4º, § 16, Lei 12.850/13). O delatado pode impugnar o acordo apenas nos aspectos que o atinjam, e tem direito de falar por último nas alegações finais, depois do colaborador.",
    aplicacoes: ["Denúncia baseada só na palavra do delator: deve ser rejeitada.", "Prazo comum de alegações para delator e delatado: nulidade, se houve prejuízo."],
    ligacao: "Processo Penal (provas, contraditório) × Penal (perdão judicial, redução de pena).",
    pontos: [
      { rotulo: "Negócio jurídico e meio de obtenção de prova", palavras: ["negócio jurídico", "obtenção", "prova"] },
      { rotulo: "Palavra do colaborador sozinha não basta", palavras: ["apenas", "declarações", "colaborador"] },
      { rotulo: "Delatado fala por último", palavras: ["delatado", "último", "alegações"] },
    ],
  },
  {
    id: "mandado-injuncao", materias: ["Direito Constitucional"],
    titulo: "Mandado de injunção: teoria concretista",
    frase: "O STF adota a teoria concretista: no mandado de injunção, o tribunal supre a omissão e estabelece as condições para o exercício do direito até a edição da norma. A Lei 13.300/16 adotou a concretista individual como regra, com eficácia ultra partes ou erga omnes quando inerente ao direito. Cabe também mandado de injunção coletivo, inclusive pela Defensoria Pública. Superveniente a norma regulamentadora, a decisão produz efeitos até então, e a lei nova retroage só se for mais favorável.",
    aplicacoes: ["Greve de servidor público: aplicação da lei de greve do setor privado (MIs 670, 708 e 712).", "Aposentadoria especial de servidor: regras do RGPS (Súmula Vinculante 33)."],
    pontos: [
      { rotulo: "Teoria concretista", palavras: ["concretista", "supre", "omissão"] },
      { rotulo: "Lei 13.300: individual, com efeitos ampliáveis", palavras: ["individual", "erga omnes", "ultra partes"] },
      { rotulo: "Coletivo, inclusive Defensoria", palavras: ["coletivo", "defensoria"] },
      { rotulo: "Norma superveniente: só retroage se mais favorável", palavras: ["superveniente", "favorável"] },
    ],
  },
  {
    id: "sigilo-bancario", materias: ["Direito Constitucional", "Direito Tributário", "Direito Processual Penal"],
    titulo: "Sigilo bancário e fiscal: quem pode acessar sem ordem judicial",
    frase: "A Receita Federal pode requisitar dados bancários diretamente às instituições financeiras (LC 105/01, art. 6º): é transferência de sigilo, não quebra. O compartilhamento dos relatórios da UIF (antigo Coaf) e da íntegra do procedimento fiscal com o Ministério Público e a polícia, para fins penais, é constitucional sem prévia ordem judicial, por canais formais e com sigilo (Tema 990). O Ministério Público e a polícia não podem requisitar diretamente dados bancários de particulares; CPI e Tribunal de Contas têm regras próprias.",
    aplicacoes: ["Representação fiscal para fins penais com extratos obtidos pela Receita: prova lícita.", "Delegado requisita extrato ao banco sem ordem judicial: prova ilícita."],
    ligacao: "Constitucional (art. 5º, X e XII) × Tributário (LC 105) × Processo Penal (licitude da prova).",
    pontos: [
      { rotulo: "Receita requisita diretamente: transferência de sigilo", palavras: ["receita", "transferência", "sigilo"] },
      { rotulo: "Compartilhamento UIF/Receita com MP sem ordem judicial", palavras: ["compartilhamento", "uif", "ministério público"] },
      { rotulo: "MP e polícia não requisitam direto de particulares", palavras: ["polícia", "não", "ordem judicial"] },
    ],
  },
  {
    id: "erro-tipo-proibicao", materias: ["Direito Penal"],
    titulo: "Erro de tipo × erro de proibição × descriminantes putativas",
    frase: "O erro de tipo essencial recai sobre elementar do tipo e sempre exclui o dolo; se inevitável, exclui também a culpa; se evitável, permite punição por culpa, se prevista. O erro de proibição recai sobre a ilicitude do fato: se inevitável, isenta de pena (exclui a culpabilidade); se evitável, reduz a pena de um sexto a um terço. Nas descriminantes putativas, o Código adotou a teoria limitada da culpabilidade: erro sobre os pressupostos fáticos da justificante é erro de tipo permissivo; erro sobre a existência ou os limites dela é erro de proibição indireto.",
    aplicacoes: ["Caçador atira em pessoa pensando ser animal: erro de tipo.", "Pessoa acha que pode matar quem invadiu seu terreno ontem: erro de proibição indireto."],
    pontos: [
      { rotulo: "Erro de tipo exclui o dolo; evitável permite culpa", palavras: ["erro de tipo", "dolo", "culpa"] },
      { rotulo: "Erro de proibição inevitável isenta; evitável reduz 1/6 a 1/3", palavras: ["proibição", "isenta", "reduz"] },
      { rotulo: "Teoria limitada da culpabilidade", palavras: ["limitada", "culpabilidade"] },
      { rotulo: "Pressupostos fáticos: tipo permissivo; limites: proibição indireto", palavras: ["pressupostos", "fáticos", "indireto"] },
    ],
  },
  {
    id: "precedentes-cpc", materias: ["Direito Processual Civil", "Direito Constitucional"],
    titulo: "Precedentes obrigatórios e técnicas de superação",
    frase: "São de observância obrigatória (art. 927, CPC) as decisões do STF em controle concentrado, as súmulas vinculantes, os acórdãos em IAC, IRDR e recursos repetitivos, as súmulas do STF e do STJ e a orientação do plenário ou órgão especial ao qual o juiz está vinculado. Vincula a ratio decidendi, não o obiter dictum. O juiz pode deixar de aplicar o precedente por distinção (distinguishing), demonstrando a diferença do caso, ou o tribunal competente pode superá-lo (overruling), com modulação de efeitos em nome da segurança jurídica. Cabe reclamação para garantir a observância de precedente de IRDR, IAC e de controle concentrado; para repetitivos, só após esgotadas as instâncias ordinárias.",
    aplicacoes: ["Sentença que ignora tese de repetitivo sem fazer distinção: não é fundamentada (art. 489, § 1º, VI).", "Reclamação direta ao STJ contra decisão que contraria repetitivo, sem esgotar a instância: incabível."],
    ligacao: "Processo Civil (sistema de precedentes) × Constitucional (segurança jurídica, isonomia, reclamação).",
    pontos: [
      { rotulo: "Rol do art. 927", palavras: ["927", "repetitivos", "súmula vinculante", "irdr"] },
      { rotulo: "Vincula a ratio decidendi", palavras: ["ratio decidendi", "obiter"] },
      { rotulo: "Distinguishing e overruling com modulação", palavras: ["distinção", "superação", "modulação"] },
      { rotulo: "Reclamação: repetitivo só após esgotar instâncias", palavras: ["reclamação", "esgotadas", "instâncias"] },
    ],
  },
  {
    id: "licitacao-contratacao-direta", materias: ["Direito Administrativo"],
    titulo: "Lei 14.133/21: dispensa × inexigibilidade",
    frase: "Inexigibilidade (art. 74) ocorre quando a competição é inviável, em rol exemplificativo: fornecedor exclusivo, artista consagrado, serviço técnico especializado de natureza predominantemente intelectual com notória especialização, credenciamento e aquisição ou locação de imóvel cujas características tornem necessária sua escolha. Dispensa (art. 75) ocorre quando a competição é viável, mas a lei autoriza não licitar, em rol taxativo, como pelo valor, emergência ou calamidade (contrato de até um ano, vedada prorrogação e recontratação da mesma empresa) e licitação deserta ou fracassada. Em ambos os casos há processo de contratação direta, com justificativa de preço e de escolha.",
    aplicacoes: ["Contratação emergencial de 2 anos: ilegal, o limite é um ano.", "Show de cantor consagrado contratado por empresário exclusivo: inexigibilidade."],
    pontos: [
      { rotulo: "Inexigibilidade: competição inviável, rol exemplificativo", palavras: ["inexigibilidade", "inviável", "exemplificativo"] },
      { rotulo: "Dispensa: competição viável, rol taxativo", palavras: ["dispensa", "viável", "taxativo"] },
      { rotulo: "Emergência: até um ano, vedada prorrogação e recontratação", palavras: ["emergência", "um ano", "prorrogação"] },
      { rotulo: "Processo com justificativa de preço", palavras: ["justificativa", "preço"] },
    ],
  },
  {
    id: "prova-ilicita-derivacao", materias: ["Direito Processual Penal", "Direito Constitucional"],
    titulo: "Provas ilícitas: derivação e exceções",
    frase: "São inadmissíveis as provas obtidas por meios ilícitos (art. 5º, LVI, CF) e as delas derivadas, pela teoria dos frutos da árvore envenenada (art. 157, § 1º, CPP). Exceções: fonte independente, descoberta inevitável e nexo causal atenuado. A prova ilícita pode ser usada em favor do réu, pela proporcionalidade. O ingresso em domicílio sem mandado exige fundadas razões prévias e objetivas de flagrante, e o ônus de prová-las é do Estado; a mera fuga ou denúncia anônima não basta.",
    aplicacoes: ["Policial entra em casa só porque o suspeito correu: provas ilícitas.", "Arma achada por busca ilegal, mas também localizada por escuta autorizada anterior: fonte independente."],
    ligacao: "Processo Penal × Constitucional (inviolabilidade do domicílio, art. 5º, XI).",
    pontos: [
      { rotulo: "Inadmissíveis ilícitas e derivadas", palavras: ["ilícitas", "derivadas", "árvore envenenada"] },
      { rotulo: "Fonte independente, descoberta inevitável", palavras: ["fonte independente", "descoberta inevitável"] },
      { rotulo: "Uso em favor do réu", palavras: ["favor", "réu", "proporcionalidade"] },
      { rotulo: "Domicílio: fundadas razões, ônus do Estado", palavras: ["fundadas razões", "domicílio", "ônus"] },
    ],
  },
  {
    id: "bem-de-familia", materias: ["Direito Civil", "Direito Processual Civil"],
    titulo: "Bem de família: exceções à impenhorabilidade",
    frase: "O imóvel residencial do casal ou da entidade familiar é impenhorável (Lei 8.009/90), protegendo também o devedor solteiro (Súmula 364 do STJ) e o único imóvel locado a terceiro cuja renda sustenta a família (Súmula 486). Exceções do art. 3º: créditos de financiamento para a construção ou aquisição do próprio imóvel, pensão alimentícia, IPTU e taxas do imóvel, execução de hipoteca dada pelo casal em garantia, bem adquirido com produto de crime e fiança em locação, inclusive comercial (Tema 1127 do STF). Vaga de garagem com matrícula própria é penhorável.",
    aplicacoes: ["Fiador de locação comercial: seu único imóvel pode ser penhorado.", "Dívida de condomínio: penhora do bem de família admitida."],
    pontos: [
      { rotulo: "Impenhorável, inclusive solteiro e imóvel locado", palavras: ["impenhorável", "solteiro", "locado"] },
      { rotulo: "Exceções: financiamento, alimentos, IPTU", palavras: ["financiamento", "pensão", "iptu"] },
      { rotulo: "Hipoteca e crime", palavras: ["hipoteca", "crime"] },
      { rotulo: "Fiança em locação, inclusive comercial", palavras: ["fiança", "locação", "comercial"] },
    ],
  },
  {
    id: "competencia-justica-federal-penal", materias: ["Direito Processual Penal", "Direito Constitucional"],
    titulo: "Competência penal: federal × estadual (pontos que mais caem)",
    frase: "Compete à Justiça Federal o crime contra bens, serviços ou interesse da União, suas autarquias e empresas públicas (art. 109, IV), e não contra sociedades de economia mista (Súmula 42 do STJ). Tráfico internacional de drogas é federal; o simples uso de moeda falsa grosseira é estelionato estadual (Súmula 73). Desvio de verba federal incorporada ao patrimônio municipal é estadual (Súmula 209); sujeita a prestação de contas perante órgão federal, é federal (Súmula 208). Havendo conexão entre crime federal e estadual, prevalece a Justiça Federal (Súmula 122).",
    aplicacoes: ["Roubo a agência do Banco do Brasil: Justiça Estadual (sociedade de economia mista).", "Roubo a agência da Caixa: Justiça Federal (empresa pública)."],
    pontos: [
      { rotulo: "União, autarquias e empresas públicas", palavras: ["união", "autarquias", "empresas públicas"] },
      { rotulo: "Economia mista é estadual", palavras: ["economia mista", "estadual"] },
      { rotulo: "Verba incorporada × sujeita a contas federais", palavras: ["incorporada", "prestação de contas"] },
      { rotulo: "Conexão: prevalece a federal", palavras: ["conexão", "federal", "prevalece"] },
    ],
  },
  {
    id: "alimentos-gravidicos", materias: ["Direito Civil", "Direito Processual Civil", "Direito da Criança e do Adolescente"],
    titulo: "Alimentos: pontos de prova",
    frase: "Os alimentos gravídicos (Lei 11.804/08) bastam-se em indícios da paternidade e convertem-se automaticamente em pensão alimentícia após o nascimento, até eventual revisão. A prisão civil só cabe pelas três prestações anteriores ao ajuizamento e pelas que vencerem no curso do processo (Súmula 309), em regime fechado e separado dos presos comuns. A obrigação dos avós é complementar e subsidiária (Súmula 596). A exoneração do filho maior não é automática: exige decisão judicial, com contraditório (Súmula 358).",
    aplicacoes: ["Pai atrasado há 2 anos: prisão só pelas 3 últimas antes da ação mais as vincendas; o resto, por penhora.", "Filho completa 18 anos: o pai precisa ajuizar exoneração."],
    ligacao: "Civil (família) × Processo Civil (execução de alimentos) × ECA (proteção integral).",
    pontos: [
      { rotulo: "Gravídicos: indícios e conversão automática", palavras: ["gravídicos", "indícios", "conversão"] },
      { rotulo: "Prisão: três prestações anteriores e as vincendas", palavras: ["três", "prestações", "prisão"] },
      { rotulo: "Avós: complementar e subsidiária", palavras: ["avós", "subsidiária", "complementar"] },
      { rotulo: "Exoneração do maior depende de decisão", palavras: ["exoneração", "maior", "judicial"] },
    ],
  },
  {
    id: "ambiental-responsabilidade", materias: ["Direito Ambiental", "Direito Civil", "Direito Administrativo", "Direito Penal"],
    titulo: "Responsabilidade ambiental nas três esferas",
    frase: "Na esfera civil, a responsabilidade ambiental é objetiva, pela teoria do risco integral: não admite excludentes como caso fortuito ou fato de terceiro; a obrigação é propter rem, transmite-se ao adquirente (Súmula 623) e a reparação é imprescritível (Tema 999 do STF). Na esfera administrativa, a responsabilidade é subjetiva, exigindo culpa ou dolo do infrator, e a multa não passa a quem não praticou a infração (STJ). Na esfera penal, a pessoa jurídica responde independentemente da responsabilização de pessoa física (dupla imputação dispensada).",
    aplicacoes: ["Comprador de área já desmatada: deve recompor, mesmo sem ter desmatado.", "Multa ambiental aplicada ao novo dono por infração do antigo: indevida."],
    ligacao: "Ambiental × Civil (risco integral) × Administrativo (sanção subjetiva) × Penal (pessoa jurídica).",
    pontos: [
      { rotulo: "Civil: objetiva, risco integral, sem excludentes", palavras: ["risco integral", "objetiva", "excludentes"] },
      { rotulo: "Propter rem e imprescritível", palavras: ["propter rem", "imprescritível", "adquirente"] },
      { rotulo: "Administrativa: subjetiva", palavras: ["administrativa", "subjetiva"] },
      { rotulo: "Penal: pessoa jurídica sem dupla imputação", palavras: ["pessoa jurídica", "dupla imputação"] },
    ],
  },
];

/** Desafio do dia: muda à meia-noite, percorrendo a lista sem repetir até completar o ciclo. */
export function desafioDoDia(data: string): Desafio {
  const dias = Math.floor(new Date(data + "T12:00:00").getTime() / 86_400_000);
  return DESAFIOS[((dias % DESAFIOS.length) + DESAFIOS.length) % DESAFIOS.length];
}
