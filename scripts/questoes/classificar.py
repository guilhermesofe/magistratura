"""Classifica cada questão por matéria (nomes das matérias do VerLex) e por tema específico.

A prova da FGV traz as matérias em blocos, sempre na mesma ordem do cabeçalho do bloco
("Bloco I: Direito Civil, Direito Processual Civil, ..."). A matéria de cada questão sai de
uma pontuação por palavras-chave, corrigida por programação dinâmica: dentro da prova a
sequência de matérias só anda para a frente, como no caderno.
"""
import re
import unicodedata

def sem_acento(s: str) -> str:
    return unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()

# Nome no cabeçalho do bloco → matéria do VerLex
SINONIMOS = [
    (r"processual civil|processo civil", "Direito Processual Civil"),
    (r"processual penal|processo penal", "Direito Processual Penal"),
    (r"crianca e do adolescente|infancia", "Direito da Criança e do Adolescente"),
    (r"consumidor", "Direito do Consumidor"),
    (r"direito civil", "Direito Civil"),
    (r"direito penal", "Direito Penal"),
    (r"constitucional", "Direito Constitucional"),
    (r"eleitoral", "Direito Eleitoral"),
    (r"empresarial|comercial", "Direito Empresarial"),
    (r"tributario|financeiro", "Direito Tributário"),
    (r"ambiental|urbanistic", "Direito Ambiental"),
    (r"administrativo", "Direito Administrativo"),
    (r"previdenciario|seguridade", "Direito Previdenciário"),
    (r"internacional", "Direito Internacional"),
    (r"direitos humanos", "Direitos Humanos"),
    (r"humanistica|nocoes gerais|filosofia|sociologia", "Formação Humanística"),
]

def materias_do_cabecalho(cab: str) -> list[str]:
    """Matérias citadas num cabeçalho de bloco, na ordem em que aparecem."""
    s = sem_acento(cab)
    achadas = []
    for padrao, materia in SINONIMOS:
        for m in re.finditer(padrao, s):
            # "direito civil" não pode ser pedaço de "processual civil"
            achadas.append((m.start(), materia))
    achadas.sort()
    out = []
    for _, m in achadas:
        if m not in out:
            out.append(m)
    return out

# Palavras-chave por matéria (sem acento, minúsculas). Peso 2 para as muito típicas.
CHAVES: dict[str, list[tuple[str, int]]] = {
    "Direito Civil": [("codigo civil", 2), ("contrato", 1), ("usucapiao", 2), ("posse", 1), ("propriedade", 1), ("heranca", 2), ("herdeir", 2), ("testament", 2), ("casamento", 1), ("uniao estavel", 1), ("alimentos", 1), ("responsabilidade civil", 2), ("obrigac", 1), ("condomini", 1), ("locacao", 1), ("locatari", 1), ("doacao", 1), ("sucess", 1), ("divorcio", 1), ("credor", 1), ("devedor", 1), ("fianca", 1), ("mutuo", 1), ("comodato", 1), ("negocio juridico", 2), ("prescricao", 1), ("decadencia", 1), ("indenizacao", 1), ("dano moral", 1), ("servidao", 2), ("hipoteca", 1), ("regime de bens", 2), ("pessoa juridica", 1), ("capacidade", 1), ("curatela", 1), ("tutela de", 0)],
    "Direito Processual Civil": [("codigo de processo civil", 2), ("cpc", 2), ("peticao inicial", 2), ("contestacao", 2), ("apelacao", 1), ("agravo", 1), ("embargos de declaracao", 2), ("tutela provisoria", 2), ("tutela de urgencia", 2), ("citacao", 1), ("cumprimento de sentenca", 2), ("execucao", 1), ("penhora", 2), ("litisconsor", 2), ("honorarios", 1), ("acao rescisoria", 2), ("coisa julgada", 1), ("recurso especial", 1), ("precedente", 1), ("irdr", 2), ("audiencia de conciliacao", 2), ("revelia", 2), ("juizado especial civel", 2), ("intervencao de terceiro", 2), ("prova pericial", 1), ("o juiz", 0), ("processo", 0)],
    "Direito do Consumidor": [("consumidor", 3), ("cdc", 2), ("fornecedor", 2), ("relacao de consumo", 3), ("vicio do produto", 2), ("fato do produto", 2), ("publicidade enganosa", 2), ("superendividamento", 3), ("procon", 2)],
    "Direito da Criança e do Adolescente": [("crianca", 2), ("adolescente", 2), ("eca", 2), ("ato infracional", 3), ("socioeducativ", 3), ("adocao", 2), ("conselho tutelar", 3), ("acolhimento", 2), ("poder familiar", 2), ("internacao", 1)],
    "Direito Penal": [("codigo penal", 2), ("crime", 1), ("pena", 1), ("dolo", 1), ("culposo", 1), ("tentativa", 1), ("furto", 2), ("roubo", 2), ("homicidio", 2), ("trafico", 1), ("estelionato", 2), ("reincid", 2), ("legitima defesa", 2), ("dosimetria", 2), ("prescricao da pretensao", 2), ("peculato", 2), ("concurso de crimes", 2), ("lei maria da penha", 1), ("delito", 1), ("tipicidade", 2), ("imputavel", 2), ("agente", 0)],
    "Direito Processual Penal": [("codigo de processo penal", 2), ("cpp", 2), ("inquerito", 2), ("denuncia", 1), ("acao penal", 2), ("prisao preventiva", 2), ("flagrante", 2), ("habeas corpus", 2), ("juri", 2), ("audiencia de custodia", 3), ("acordo de nao persecucao", 3), ("busca e apreensao", 1), ("interceptacao", 2), ("revisao criminal", 2), ("juiz das garantias", 3), ("execucao penal", 2), ("progressao de regime", 2), ("defensor", 1), ("ministerio publico", 1), ("reu", 1)],
    "Direito Constitucional": [("constituicao", 2), ("constitucional", 2), ("stf", 1), ("emenda", 1), ("inconstitucionalidade", 2), ("adi", 1), ("adpf", 2), ("mandado de injuncao", 2), ("direitos fundamentais", 2), ("federacao", 2), ("presidente da republica", 2), ("medida provisoria", 2), ("assembleia legislativa", 2), ("governador", 1), ("senado", 1), ("camara dos deputados", 2), ("congresso", 1), ("municipio", 0), ("competencia legislativa", 2), ("controle de constitucionalidade", 3), ("reclamacao", 1), ("sumula vinculante", 2)],
    "Direito Eleitoral": [("eleitoral", 3), ("eleic", 2), ("candidat", 2), ("partido", 2), ("propaganda", 2), ("tse", 2), ("inelegibil", 3), ("mandato eletivo", 2), ("voto", 1), ("diplomacao", 3), ("urna", 2)],
    "Direito Empresarial": [("sociedade", 1), ("empresari", 2), ("falencia", 3), ("recuperacao judicial", 3), ("titulo de credito", 3), ("cheque", 2), ("duplicata", 3), ("nota promissoria", 3), ("socio", 2), ("acionista", 3), ("cooperativa", 2), ("limitada", 2), ("sociedade anonima", 3), ("estabelecimento", 2), ("marca", 1), ("patente", 2), ("agronegocio", 2), ("cedula de credito", 3)],
    "Direito Tributário": [("tribut", 3), ("imposto", 2), ("icms", 3), ("iss", 1), ("iptu", 3), ("itcmd", 3), ("contribuinte", 2), ("lancamento", 2), ("ctn", 3), ("taxa", 1), ("execucao fiscal", 3), ("fazenda publica", 1), ("orcament", 2), ("responsabilidade fiscal", 3), ("precatorio", 2), ("financeir", 1), ("receita", 1), ("divida ativa", 3), ("isencao", 2)],
    "Direito Ambiental": [("ambiental", 3), ("meio ambiente", 3), ("licenciamento", 3), ("reserva legal", 3), ("preservacao permanente", 3), ("fauna", 2), ("flora", 2), ("poluicao", 2), ("unidade de conservacao", 3), ("codigo florestal", 3), ("residuos", 2), ("urbanistic", 2), ("plano diretor", 2), ("parcelamento do solo", 2)],
    "Direito Administrativo": [("administracao publica", 2), ("servidor publico", 2), ("licitacao", 3), ("improbidade", 3), ("ato administrativo", 3), ("concessao", 2), ("autarquia", 2), ("desapropriacao", 3), ("processo administrativo", 2), ("agente publico", 2), ("14.133", 3), ("8.429", 3), ("poder de policia", 3), ("contrato administrativo", 3), ("empresa publica", 2), ("sociedade de economia mista", 2), ("cargo publico", 2), ("responsabilidade civil do estado", 3), ("estatal", 1), ("prefeito", 1), ("tribunal de contas", 2)],
    "Direito Previdenciário": [("previdenc", 3), ("inss", 3), ("aposentadoria", 3), ("segurado", 3), ("auxilio", 2), ("pensao por morte", 3), ("beneficio de prestacao continuada", 3), ("seguridade", 2), ("salario-maternidade", 3), ("rgps", 3)],
    "Direito Internacional": [("internacional", 2), ("tratado", 2), ("estrangeir", 2), ("extradicao", 3), ("lindb", 2), ("sentenca estrangeira", 3), ("haia", 3), ("cooperacao juridica", 3), ("refugiad", 2), ("nacionalidade", 1), ("onu", 1)],
    "Direitos Humanos": [("direitos humanos", 3), ("convencao americana", 3), ("corte interamericana", 3), ("comissao interamericana", 3), ("pacto internacional", 2), ("pacto de sao jose", 3), ("controle de convencionalidade", 3), ("discriminacao", 1), ("povos indigenas", 2), ("tortura", 1)],
    "Formação Humanística": [("filosof", 3), ("sociolog", 3), ("etica", 2), ("psicolog", 3), ("hermeneutica", 2), ("kelsen", 3), ("weber", 3), ("hart", 2), ("dworkin", 3), ("positivismo", 3), ("loman", 3), ("cnj", 2), ("codigo de etica da magistratura", 3), ("magistrad", 1), ("justica restaurativa", 2), ("linguagem simples", 2), ("vies", 2), ("teoria", 1), ("aristoteles", 3), ("luhmann", 3), ("habermas", 3), ("rawls", 3), ("vies cognitivo", 3), ("protocolo para julgamento com perspectiva de genero", 3), ("inteligencia artificial", 2)],
}

# Temas específicos (conteúdo da questão), por matéria. O primeiro que casar com mais força vence.
TEMAS: dict[str, list[tuple[str, str]]] = {
    "Direito Civil": [("Responsabilidade civil", r"responsabilidade civil|indeniza|dano moral|dano estetico"), ("Usucapião e posse", r"usucapiao|posse|possuidor"), ("Propriedade e direitos reais", r"propriedade|servidao|superficie|usufruto|hipoteca|penhor|alienacao fiduciaria|condomin"), ("Sucessões", r"heranca|herdeir|testament|sucess|inventario|legado|legatari"), ("Família", r"casamento|uniao estavel|divorcio|alimentos|regime de bens|guarda|poder familiar|filiacao|paternidade"), ("Contratos em espécie", r"locacao|doacao|compra e venda|mutuo|comodato|fianca|mandato|empreitada|seguro|deposito|transporte"), ("Teoria geral dos contratos", r"contrato|boa-fe|onerosidade excessiva|evicc|vicio redibitorio"), ("Obrigações", r"obrigac|credor|devedor|pagamento|mora|inadimplemento|clausula penal|novacao|compensacao"), ("Negócio jurídico e invalidades", r"negocio juridico|nulo|anulavel|simulacao|erro|dolo|coacao|lesao|representa"), ("Prescrição e decadência", r"prescri|decaden"), ("Pessoas", r"personalidade|capacidade|curatela|pessoa juridica|desconsideracao|ausencia|domicilio")],
    "Direito Processual Civil": [("Recursos", r"apelacao|agravo|embargos de declaracao|recurso especial|recurso extraordinario|recurso"), ("Tutelas provisórias", r"tutela provisoria|tutela de urgencia|tutela de evidencia|liminar"), ("Execução e cumprimento de sentença", r"execucao|cumprimento de sentenca|penhora|embargos a execucao|impugnacao"), ("Precedentes e IRDR", r"precedente|irdr|repetitiv|assuncao de competencia"), ("Competência", r"competencia|incompetencia|foro"), ("Partes e terceiros", r"litisconsor|intervencao de terceiro|assistencia|denunciacao|chamamento|amicus"), ("Procedimento comum e provas", r"peticao inicial|contestacao|revelia|saneamento|prova|audiencia"), ("Sentença e coisa julgada", r"sentenca|coisa julgada|acao rescisoria"), ("Procedimentos especiais", r"possessoria|monitoria|inventario|usucapiao|mandado de seguranca|acao civil publica|juizado")],
    "Direito Penal": [("Crimes contra a vida e a pessoa", r"homicidio|feminicidio|lesao corporal|infanticidio|aborto"), ("Crimes contra o patrimônio", r"furto|roubo|estelionato|extorsao|receptacao|apropriacao"), ("Crimes contra a administração pública", r"peculato|corrupcao|concussao|prevaricacao"), ("Drogas e legislação especial", r"trafico|drogas|11.343|arma|estatuto do desarmamento|maria da penha"), ("Teoria do crime", r"dolo|culpa|tentativa|consumacao|erro de tipo|erro de proibicao|legitima defesa|estado de necessidade|tipicidade|ilicitude|culpabilidade|imputab|concurso de pessoas"), ("Penas e dosimetria", r"pena|dosimetria|regime|substituicao|sursis|reincid|concurso de crimes|continuidade delitiva"), ("Extinção da punibilidade", r"prescricao|extincao da punibilidade|decadencia|perdao")],
    "Direito Processual Penal": [("Prisões e medidas cautelares", r"prisao|flagrante|preventiva|temporaria|cautelar|custodia|fianca"), ("Investigação e ação penal", r"inquerito|denuncia|queixa|acao penal|arquivamento|acordo de nao persecucao|transacao"), ("Provas", r"prova|interceptacao|busca e apreensao|testemunha|pericia|cadeia de custodia"), ("Júri", r"juri|pronuncia"), ("Recursos e ações autônomas", r"recurso|apelacao|habeas corpus|revisao criminal|mandado de seguranca"), ("Nulidades", r"nulidade"), ("Competência", r"competencia"), ("Execução penal", r"execucao penal|progressao|livramento|remicao|7.210")],
    "Direito Constitucional": [("Controle de constitucionalidade", r"inconstitucionalidade|adi|adc|adpf|controle de constitucionalidade|reclamacao|sumula vinculante"), ("Direitos fundamentais", r"direitos fundamentais|direito fundamental|liberdade|igualdade|habeas|mandado de seguranca|mandado de injuncao|privacidade"), ("Processo legislativo", r"medida provisoria|emenda|processo legislativo|lei complementar|veto|sancao"), ("Organização do Estado", r"federacao|uniao|estado-membro|municipio|competencia|intervencao"), ("Poderes", r"presidente|congresso|senado|camara|assembleia|governador|poder judiciario|cnj|ministerio publico|tribunal")],
    "Direito Administrativo": [("Licitações e contratos", r"licitacao|14.133|contrato administrativo|pregao|dispensa|inexigibilidade"), ("Improbidade administrativa", r"improbidade|8.429"), ("Agentes públicos", r"servidor|agente publico|cargo|concurso publico|estabilidade|processo administrativo disciplinar"), ("Responsabilidade civil do Estado", r"responsabilidade civil do estado|responsabilidade objetiva|37, ?§ ?6"), ("Atos e poderes administrativos", r"ato administrativo|poder de policia|anulacao|revogacao|discricionar"), ("Intervenção na propriedade", r"desapropriacao|tombamento|servidao administrativa|requisicao"), ("Serviços públicos e concessões", r"concessao|permissao|servico publico|parceria"), ("Organização administrativa", r"autarquia|fundacao|empresa publica|sociedade de economia mista|estatal|consorcio")],
    "Direito Tributário": [("Impostos em espécie", r"icms|iss|iptu|itcmd|itbi|ipva|imposto de renda"), ("Crédito tributário", r"lancamento|credito tributario|suspensao|extincao|prescricao|decadencia|exclusao"), ("Execução fiscal", r"execucao fiscal|divida ativa|6.830"), ("Limitações ao poder de tributar", r"imunidade|anterioridade|legalidade|limitacoes"), ("Responsabilidade tributária", r"responsabilidade|substituicao tributaria|sucessao"), ("Direito Financeiro", r"orcament|responsabilidade fiscal|precatorio|despesa|receita publica")],
    "Direito Empresarial": [("Falência e recuperação", r"falencia|recuperacao judicial|recuperacao extrajudicial|11.101"), ("Títulos de crédito", r"titulo de credito|cheque|duplicata|nota promissoria|letra de cambio|cedula|endosso|aval"), ("Sociedades", r"sociedade|socio|acionista|limitada|anonima|cooperativa"), ("Empresa e estabelecimento", r"empresari|estabelecimento|nome empresarial|registro"), ("Contratos empresariais e propriedade industrial", r"franquia|representacao comercial|marca|patente|arrendamento")],
}

def pontos(texto: str, materia: str) -> float:
    s = sem_acento(texto)
    return sum(peso * len(re.findall(r"\b" + re.escape(chave), s)) for chave, peso in CHAVES.get(materia, []))

def classificar_prova(questoes: list[dict], sequencia: list[str]) -> list[str]:
    """Matéria de cada questão: o caderno vem em blocos contíguos, na ordem da sequência.
    Escolhe os cortes que somam mais pontos por palavra-chave, com penalidade para "blocos" de uma questão só
    (uma matéria raramente tem só uma questão; quase sempre é palavra-chave enganando)."""
    texto = [q["enunciado"] + " " + " ".join(q["alternativas"].values()) for q in questoes]
    if len(sequencia) < 3:
        # caderno sem a lista de matérias: cada questão pela maior pontuação
        return [max(CHAVES, key=lambda m: pontos(t, m)) for t in texto]
    n, k = len(questoes), len(sequencia)
    p = [[pontos(t, m) for m in sequencia] for t in texto]
    p = [[x / (1 + max(linha)) for x in linha] for linha in p]  # questão longa não domina
    acum = [[0.0] * (n + 1) for _ in range(k)]
    for j in range(k):
        for i in range(n):
            acum[j][i + 1] = acum[j][i] + p[i][j]
    NEG = -1e9
    # melhor[j][i]: primeiras i questões distribuídas entre as matérias 0..j (cada uma com 0 ou mais questões)
    melhor = [[NEG] * (n + 1) for _ in range(k)]
    de = [[0] * (n + 1) for _ in range(k)]
    for j in range(k):
        for i in range(n + 1):
            for a in range(i + 1):  # a matéria j fica com as questões a..i-1
                antes = 0.0 if j == 0 and a == 0 else (NEG if j == 0 else melhor[j - 1][a])
                if antes <= NEG / 2:
                    continue
                tam = i - a
                v = antes + acum[j][i] - acum[j][a] - (0.9 if tam == 1 else 0.0)
                if v > melhor[j][i]:
                    melhor[j][i], de[j][i] = v, a
    out = [""] * n
    i, j = n, k - 1
    while j >= 0:
        a = de[j][i]
        for x in range(a, i):
            out[x] = sequencia[j]
        i, j = a, j - 1
    return out

def tema(texto: str, materia: str) -> str | None:
    s = sem_acento(texto)
    melhor, nota = None, 0
    for rotulo, padrao in TEMAS.get(materia, []):
        n = len(re.findall(padrao, s))
        if n > nota:
            melhor, nota = rotulo, n
    return melhor
