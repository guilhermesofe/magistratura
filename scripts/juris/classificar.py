"""Matéria e assunto de cada súmula ou tese, por palavras-chave (sem acento, minúsculas).

A matéria que vier da própria fonte (ramo do direito do STF, ramo da súmula do STJ) tem preferência;
o assunto é sempre o de maior número de acertos dentro da matéria, ou "Outros temas".
"""
import re
import unicodedata

# Ramos de fonte → matéria do VerLex (None = fora do estudo: Trabalho e Processo do Trabalho)
RAMO = {
    "tributario": "Direito Tributário", "processual civil": "Direito Processual Civil", "administrativo": "Direito Administrativo",
    "civil": "Direito Civil", "processual penal": "Direito Processual Penal", "constitucional": "Direito Constitucional",
    "penal": "Direito Penal", "militar": "Direito Penal", "empresarial": "Direito Empresarial", "comercial": "Direito Empresarial",
    "previdenciario": "Direito Previdenciário", "internacional": "Direito Internacional", "consumidor": "Direito do Consumidor",
    "ambiental": "Direito Ambiental", "eleitoral": "Direito Eleitoral", "trabalhista": None, "processual do trabalho": None,
    "do trabalho": None, "trabalho": None, "economico": "Direito Constitucional", "financeiro": "Direito Tributário",
    "crianca e adolescente": "Direito da Criança e do Adolescente", "humanos": "Direitos Humanos",
}

# matéria → [(assunto, padrão)]; a ordem desempata
ASSUNTOS: dict[str, list[tuple[str, str]]] = {
    "Direito Constitucional": [
        ("Controle de constitucionalidade", r"inconstitucionalidade|controle (concentrado|difuso)|adi\b|adpf|adc\b|reserva de plenario|clausula de reserva|modulac"),
        ("Direitos fundamentais", r"liberdade de (expressao|imprensa|reuniao|crenca|religi)|privacidade|intimidade|dignidade|igualdade|direito fundamental|sigilo|inviolabilidade|discrimin"),
        ("Remédios constitucionais", r"mandado de seguranca|mandado de injuncao|habeas data|acao popular|habeas corpus"),
        ("Organização do Estado e federação", r"competencia (legislativa|privativa|comum|concorrente)|uniao|estados-membros|municipio|federa|interesse local|intervencao"),
        ("Poder Legislativo e processo legislativo", r"processo legislativo|iniciativa|emenda constitucional|medida provisoria|parlamentar|imunidade parlamentar|cpi|tribunal de contas|congresso"),
        ("Poder Executivo", r"presidente da republica|governador|prefeito|crime de responsabilidade|impeachment"),
        ("Poder Judiciário e funções essenciais", r"magistra|juiz|tribunal de justica|cnj|ministerio publico|defensoria|advocacia publica|precatori|quinto constitucional"),
        ("Servidores públicos (regras constitucionais)", r"servidor|concurso publico|teto|acumulac|estabilidade|aposentadoria|remunerac|subsidio|cargo em comissao"),
        ("Ordem social: saúde, educação, cultura", r"saude|sus\b|medicamento|educac|ensino|cultura|desporto|comunicacao social|indigena|quilombol"),
        ("Ordem econômica e financeira", r"ordem economica|livre iniciativa|concorrencia|monopolio|orcament|financas publicas"),
        ("Segurança pública e defesa do Estado", r"seguranca publica|policia|guarda municipal|estado de defesa|estado de sitio|forcas armadas"),
        ("Nacionalidade e direitos políticos", r"nacionalidade|extradic|estrangeir|direitos politicos|inelegibil"),
    ],
    "Direito Administrativo": [
        ("Servidores públicos", r"servidor|concurso|cargo|estagio probatorio|aposentadoria|remunerac|vencimento|gratificac|estabilidade|processo administrativo disciplinar|demiss"),
        ("Licitações e contratos", r"licitac|contrato administrativo|pregao|concessao|permissao|parceria"),
        ("Responsabilidade civil do Estado", r"responsabilidade (civil|objetiva) do estado|art\. 37, § 6|indeniza.*estado|danos causados por agente"),
        ("Improbidade administrativa", r"improbidade"),
        ("Bens públicos e intervenção na propriedade", r"desapropria|bem publico|bens publicos|tombamento|servidao administrativa|requisicao|terreno de marinha"),
        ("Poderes e atos administrativos", r"ato administrativo|poder de policia|autotutela|anulac|revogac|discricionar|sancao administrativa|multa administrativa"),
        ("Organização administrativa e agências", r"autarquia|fundacao|empresa publica|sociedade de economia mista|agencia reguladora|conselho de fiscalizacao|oab"),
        ("Controle da administração e Tribunais de Contas", r"tribunal de contas|controle externo|tomada de contas"),
        ("Processo administrativo", r"processo administrativo|lei 9\.?784|prescricao administrativa|decadencia administrativa"),
    ],
    "Direito Tributário": [
        ("Imunidades", r"imunidade"),
        ("ICMS", r"icms"),
        ("ISS", r"\biss\b|issqn|servicos de qualquer natureza"),
        ("IPTU, ITBI e ITR", r"iptu|itbi|itr\b|territorial rural"),
        ("IPVA e ITCMD", r"ipva|itcmd|causa mortis|doacao"),
        ("Imposto de Renda e IPI", r"imposto de renda|\birpf\b|\birpj\b|\bipi\b|produtos industrializados"),
        ("Contribuições", r"contribuic|pis\b|cofins|csll|cide|previdenciaria"),
        ("Taxas e contribuição de melhoria", r"\btaxa|contribuicao de melhoria|tarifa"),
        ("Princípios e limitações ao poder de tributar", r"anterioridade|legalidade tributaria|irretroatividade|confisco|isonomia tributaria|noventena"),
        ("Crédito tributário: prescrição, decadência e lançamento", r"prescric|decadencia|lancamento|credito tributario|compensac|repeticao de indebito|restituic"),
        ("Execução fiscal e processo tributário", r"execucao fiscal|certidao de divida|cda\b|embargos a execucao fiscal|mandado de seguranca.*tribut"),
        ("Responsabilidade tributária", r"responsabilidade tributaria|redirecionamento|substituicao tributaria|sucess"),
    ],
    "Direito Civil": [
        ("Família e sucessões", r"casamento|uniao estavel|divorcio|alimentos|filiac|paternidade|guarda|heranca|sucess|testamento|inventario|partilha|regime de bens"),
        ("Responsabilidade civil", r"responsabilidade civil|dano moral|indenizac|danos materiais|ato ilicito"),
        ("Contratos", r"contrato|locac|compra e venda|seguro|fianca|mutuo|leasing|arrendamento|alienacao fiduciaria"),
        ("Direitos reais e posse", r"propriedade|posse|usucapi|condominio|hipoteca|penhor|servidao|direito real|registro de imoveis|bem de familia"),
        ("Prescrição e decadência", r"prescric|decadencia"),
        ("Obrigações", r"obrigac|juros|correcao monetaria|pagamento|mora|clausula penal"),
        ("Parte geral: pessoas e negócio jurídico", r"personalidade|capacidade|negocio juridico|nulidade|simulac|pessoa juridica|desconsideracao"),
    ],
    "Direito Processual Civil": [
        ("Competência", r"competencia|foro|conflito de competencia|justica federal|justica estadual"),
        ("Recursos", r"recurso|apelac|agravo|embargos de declarac|recurso especial|recurso extraordinario|prequestion|repercussao geral"),
        ("Execução e cumprimento de sentença", r"execucao|penhora|cumprimento de sentenca|embargos do devedor|impenhorab|honorarios"),
        ("Ação rescisória e coisa julgada", r"rescisoria|coisa julgada"),
        ("Tutela coletiva", r"acao civil publica|coletiv|legitimidade do ministerio publico|direitos difusos"),
        ("Mandado de segurança", r"mandado de seguranca"),
        ("Prazos, atos e custas", r"prazo|intimac|citac|custas|preparo|deserc|gratuidade"),
        ("Partes, litisconsórcio e intervenção", r"legitimidade|litisconsorcio|intervencao de terceiros|assistencia|denunciacao"),
    ],
    "Direito Penal": [
        ("Crimes contra a vida e a pessoa", r"homicid|lesao corporal|feminicid|aborto|crimes contra a pessoa"),
        ("Crimes contra o patrimônio", r"furto|roubo|estelionato|receptac|latrocinio|extorsao|apropriacao indebita"),
        ("Crimes contra a dignidade sexual", r"estupro|dignidade sexual|vulneravel|sexual"),
        ("Lei de Drogas", r"drogas|trafico|entorpecente|11\.?343"),
        ("Crimes contra a administração pública", r"peculato|corrupc|concussao|prevaricac|desacato|descaminho|contrabando|administracao publica"),
        ("Crimes tributários e econômicos", r"sonegac|crime tributario|lavagem|sistema financeiro|8\.?137"),
        ("Pena: aplicação, regimes e execução", r"pena|dosimetria|regime|reincid|substituicao|sursis|livramento|progressao|remicao|execucao penal|indulto"),
        ("Extinção da punibilidade e prescrição", r"prescric|extincao da punibilidade|decadencia|perdao"),
        ("Princípios e teoria do crime", r"insignificancia|principio|tipicidade|culpabilidade|dolo|culpa|tentativa|concurso de crimes|crime continuado"),
        ("Legislação penal especial", r"maria da penha|violencia domestica|estatuto do desarmamento|arma de fogo|crimes ambientais|codigo de transito|militar"),
    ],
    "Direito Processual Penal": [
        ("Competência", r"competencia|foro|prerrogativa de funcao|juri|justica federal|conexao|continencia"),
        ("Prisão e medidas cautelares", r"prisao|preventiva|flagrante|liberdade provisoria|fianca|cautelar|monitoramento"),
        ("Provas", r"prova|interceptac|busca e apreensao|ilicit|confissao|testemunha|reconhecimento|cadeia de custodia"),
        ("Tribunal do Júri", r"\bjuri|pronuncia|quesito|plenario do juri"),
        ("Nulidades", r"nulidade|cerceamento|defesa tecnica|ampla defesa"),
        ("Recursos e habeas corpus", r"habeas corpus|recurso|revisao criminal|apelac|embargos"),
        ("Ação penal e investigação", r"acao penal|denuncia|queixa|inquerito|investigac|arquivamento|acordo de nao persecucao|transacao|suspensao condicional do processo"),
        ("Execução penal", r"execucao penal|progressao|falta grave|remicao|livramento condicional"),
    ],
    "Direito Empresarial": [
        ("Títulos de crédito", r"cheque|nota promissoria|duplicata|titulo de credito|protesto"),
        ("Falência e recuperação", r"falencia|recuperacao judicial|recuperacao extrajudicial|concordata"),
        ("Sociedades", r"sociedade|socio|acionista|dissolucao"),
        ("Propriedade industrial", r"marca|patente|propriedade industrial|nome empresarial"),
        ("Contratos empresariais e mercado", r"franquia|representacao comercial|cartao de credito|instituicao financeira|banco"),
    ],
    "Direito do Consumidor": [
        ("Bancos e planos de saúde", r"banc|instituicao financeira|plano de saude|operadora|seguro"),
        ("Responsabilidade do fornecedor", r"fornecedor|vicio|fato do produto|defeito|responsabilidade"),
        ("Práticas e cláusulas abusivas", r"abusiv|cadastro|negativac|spc|serasa|cobranca"),
        ("Serviços públicos e transporte", r"servico publico|energia|telefonia|agua|transporte|aereo|bagagem"),
    ],
    "Direito Previdenciário": [
        ("Benefícios do RGPS", r"aposentadoria|beneficio|auxilio|pensao|salario-maternidade|inss|rgps"),
        ("Benefício assistencial (LOAS)", r"assistencial|loas|deficiente|idoso"),
        ("Custeio e contribuições", r"contribuic|custeio"),
        ("Regimes próprios", r"regime proprio|rpps|servidor"),
    ],
    "Direito Ambiental": [
        ("Responsabilidade ambiental", r"dano ambiental|responsabilidade|reparacao"),
        ("Proteção florestal e áreas protegidas", r"floresta|area de preservacao|reserva legal|unidade de conservacao|codigo florestal"),
        ("Competência e licenciamento", r"licenciamento|competencia|ibama"),
    ],
    "Direito Eleitoral": [
        ("Inelegibilidade e registro", r"inelegib|registro de candidatura|ficha limpa"),
        ("Partidos e mandato", r"partido|fidelidade|mandato|coligac"),
        ("Propaganda e financiamento", r"propaganda|financiamento|doacao|fundo"),
    ],
    "Direito da Criança e do Adolescente": [
        ("Ato infracional e medidas", r"ato infracional|medida socioeducativa|internac"),
        ("Direitos e proteção", r"adoc|guarda|acolhimento|conselho tutelar|protecao"),
    ],
    "Direito Internacional": [
        ("Extradição e estrangeiros", r"extradic|expulsao|estrangeir|refugi"),
        ("Tratados", r"tratado|convencao|internaliz"),
    ],
    "Direitos Humanos": [("Direitos humanos", r".")],
    "Formação Humanística": [("Formação humanística", r".")],
}

# Pistas de matéria quando a fonte não traz o ramo (teses de repercussão geral e controle concentrado)
PISTA = [
    (None, r"justica do trabalho|trabalhador|empregad|clt\b|fgts|reclamacao trabalhista|sindica|tst\b|verbas rescis|horas extras|convencao coletiva"),
    ("Direito Tributário", r"tribut|imposto|icms|iss\b|iptu|itbi|ipva|itcmd|taxa\b|contribuicao (social|previdenciaria|de intervencao)|pis\b|cofins|imunidade|execucao fiscal|credito tributario|isencao"),
    ("Direito Previdenciário", r"inss|regime geral de previdencia|beneficio previdenciario|aposentadoria (por|especial|rural)|auxilio-doenca|pensao por morte|loas|beneficio assistencial"),
    ("Direito Processual Penal", r"processo penal|prisao|habeas corpus|inquerito|acao penal|tribunal do juri|prova ilicita|interceptac|denuncia"),
    ("Direito Penal", r"crime|penal|pena\b|tipicidade|delito|reclusao|detencao|trafico de drogas"),
    ("Direito Eleitoral", r"eleitoral|eleic|candidat|partido politico|inelegib"),
    ("Direito Ambiental", r"ambiental|meio ambiente|floresta"),
    ("Direito do Consumidor", r"consumidor|cdc\b|fornecedor"),
    ("Direito Administrativo", r"servidor|concurso publico|licitac|administracao publica|improbidade|desapropria|cargo|agente publico|responsabilidade civil do estado"),
    ("Direito Processual Civil", r"processo civil|cpc\b|acao rescisoria|honorarios advocaticios|cumprimento de sentenca|tutela provisoria|litisconsorcio|coisa julgada|agravo de instrumento|apelacao civel"),
    ("Direito Civil", r"civil|contrato|casamento|uniao estavel|heranca|propriedade|usucapiao|responsabilidade civil"),
    ("Direito Empresarial", r"falencia|recuperacao judicial|sociedade empresaria|titulo de credito"),
    ("Direito Constitucional", r"."),
]


def plano(t: str) -> str:
    return unicodedata.normalize("NFD", t or "").encode("ascii", "ignore").decode().lower()


def materia_do_ramo(ramo: str) -> str | None | bool:
    """Matéria pelo ramo da fonte; False quando o ramo não foi reconhecido."""
    r = plano(ramo).replace("direito ", "").strip()
    return RAMO[r] if r in RAMO else False


def materia_por_texto(texto: str) -> str | None:
    t = plano(texto)
    melhor, pontos = "Direito Constitucional", 0
    for mat, padrao in PISTA:
        n = len(re.findall(padrao, t)) if padrao != "." else 0
        if n > pontos:
            melhor, pontos = mat, n
    return melhor


def assunto(materia: str, texto: str) -> str:
    t = plano(texto)
    melhor, pontos = "Outros temas", 0
    for nome, padrao in ASSUNTOS.get(materia, []):
        n = len(re.findall(padrao, t))
        if n > pontos:
            melhor, pontos = nome, n
    return melhor
