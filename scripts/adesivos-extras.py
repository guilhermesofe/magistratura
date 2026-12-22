# Segunda parte do banco de adesivos (importada por adesivos.py): figuras escolhidas, bandeiras, marcas e palavras.
import json, re
CORES = {"vermelho": "#e53935", "amarelo": "#fbc02d", "verde": "#2e9e4f", "azul": "#1e88e5", "roxo": "#8e44ad", "preto": "#222222"}
def lote(texto, pastas):  # figuras escolhidas à mão, com nome em português
    ic = {k: json.load(open(p + "/icons.json")) for k, p in pastas.items()}; cat = None
    for l in texto.splitlines():
        if l.startswith("## "): cat = l[3:].strip()
        elif l and not l.startswith("#"):
            q, r = l.split("=", 1); c, i = q.split(" ", 1); n, k, cor = (r.split(";") + ["", ""])[:3]
            if not n: continue
            d = ic[c]; h = d.get("height", d["info"]["height"] if "info" in d else {"f": 48, "s": 24, "g": 512, "d": 24, "n": 128}[c]); x = d["icons"][i]
            yield {"i": f"{c}-{i}", "n": n, "k": k.strip(), "c": cat, "b": x["body"].replace("currentColor", cor) if cor else x["body"], "w": x.get("width", d.get("width", h)), "h": x.get("height", h)}
def bandeiras(pasta, nomes):
    d = json.load(open(pasta + "/icons.json"))
    for i, x in d["icons"].items():
        if i in nomes: yield {"i": f"bandeira-{i}", "n": f"bandeira: {nomes[i]}", "k": "país", "c": "Bandeiras", "b": x["body"], "w": d.get("width", 512), "h": d.get("height", 512)}
def marcas():  # para apontar e cercar partes da obra
    f = lambda c, w=3.2: f'fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
    for n, c in CORES.items():
        t = "#222" if n == "amarelo" else "#fff"
        L = [("circulo", "círculo", "cercar destacar", 32, f'<circle cx="16" cy="16" r="13" {f(c)}/>'), ("oval", "círculo largo", "cercar destacar elipse", 60, f'<ellipse cx="30" cy="16" rx="27" ry="13" {f(c)}/>'),
             ("quadrado", "quadrado", "cercar destacar moldura", 32, f'<rect x="3" y="3" width="26" height="26" rx="3" {f(c)}/>'), ("retangulo", "retângulo", "cercar destacar moldura", 60, f'<rect x="3" y="3" width="54" height="26" rx="3" {f(c)}/>'),
             ("sublinhado", "sublinhado", "linha risco destacar", 80, f'<path d="M4 17Q22 10 40 16T76 14" {f(c, 5)}/>'), ("xis", "xis", "errado não", 32, f'<path d="M6 6L26 26M26 6L6 26" {f(c, 5)}/>'), ("certo", "certo", "sim correto visto", 32, f'<path d="M5 17L13 25L27 7" {f(c, 5)}/>'),
             ("interrogacao", "interrogação", "dúvida pergunta", 32, f'<circle cx="16" cy="16" r="14" fill="{c}"/><path d="M11.5 12.5a4.5 4.5 0 1 1 6.6 4c-1.500.9-2.100 1.700-2.100 3" {f(t, 3)}/><circle cx="16" cy="24" r="1.900" fill="{t}"/>'),
             ("exclamacao", "exclamação", "atenção importante", 32, f'<circle cx="16" cy="16" r="14" fill="{c}"/><path d="M16 8V17.500" {f(t, 3.600)}/><circle cx="16" cy="23.500" r="2" fill="{t}"/>'),
             ("chave", "chave de juntar", "chaves agrupar", 32, f'<path d="M12 3Q18 3 18 9V12Q18 16 23 16Q18 16 18 20V23Q18 29 12 29" {f(c)}/>')]
        for r, (i, nome) in {0: ("direita", "para a direita"), 90: ("baixo", "para baixo"), 180: ("esquerda", "para a esquerda"), 270: ("cima", "para cima")}.items():
            L.append((f"seta-{i}", f"seta {nome}", "apontar", 32, f'<path transform="rotate({r} 16 16)" d="M3 12.500H17V6L30 16L17 26V19.500H3Z" fill="{c}"/>'))
        L.append(("seta-curva", "seta curva", "apontar", 32, f'<path d="M4 27Q5 10 25 11M18 4L26 11L19 19" {f(c, 4)}/>'))
        for i, nome, k, w, b in L: yield {"i": f"marca-{i}-{n}", "n": f"{nome} {n}", "k": k + " marca", "c": "Marcas", "b": b, "w": w, "h": 32}
VERDE, VERM, LAR, ROXO, AZ, AZC, CIN, TEAL, ROSA, OURO = "#1f7a4d #c0392b #d35400 #8e44ad #1f3a93 #2e86c1 #37474f #00838f #c2185b #b7950b".split()
PALAVRAS = {
 VERDE: "LÍCITO|EFICAZ|EXISTENTE|PERMITIDO|DISPENSÁVEL|PROCEDENTE|DEFERIDO|COMPETENTE|SOLVENTE|ATIVO|CREDOR|ADIMPLENTE|MAIORIA|UNANIMIDADE|RECUPERAÇÃO|CERTO|SIM|CAPITAL|DIVIDENDOS|PATRIMÔNIO|CONTRIBUIÇÃO|PARTILHA",
 VERM: "ILÍCITO|INEFICAZ|INEXISTENTE|PROIBIDO|IMPROCEDENTE|INDEFERIDO|INCOMPETENTE|INSOLVENTE|PASSIVO|DEVEDOR|INADIMPLENTE|FRAUDE|ABUSO|DÍVIDA|ERRADO|NÃO|NUNCA|SALVO|EXCETO|CUIDADO|CRIME|DOLO|CULPA|DANO|MULTA|PENHORA",
 LAR: "PRESCRIÇÃO|DECADÊNCIA|URGENTE|5 DIAS|10 DIAS|15 DIAS|30 DIAS|60 DIAS|90 DIAS|180 DIAS|1 ANO|2 ANOS|3 ANOS|5 ANOS|10 ANOS|ATÉ|DESDE",
 ROXO: "DIVERGÊNCIA|MINORITÁRIA|MAJORITÁRIA|DOUTRINA|JURISPRUDÊNCIA|INFORMATIVO|TEMA|REPETITIVO|REPERCUSSÃO GERAL|SÚMULA VINCULANTE|TEORIA MAIOR|TEORIA MENOR",
 AZ: "SEMPRE|INDISPENSÁVEL|SOLIDÁRIA|SUBSIDIÁRIA|LIMITADA|ILIMITADA|OBJETIVA|SUBJETIVA|CONTRATO|REGISTRO|JUNTA COMERCIAL|CLÁUSULA|CONTRATO SOCIAL|ESTATUTO|ART. 981|CF|CC|CPC|CDC|CLT|CP|CPP|CTN|LINDB",
 TEAL: "SOCIEDADE|EMPRESÁRIO|EIRELI|SLU|COOPERATIVA|HOLDING|FILIAL|MATRIZ|ACIONISTA|ADMINISTRADOR|ASSEMBLEIA|QUOTAS|AÇÕES|PLURALIDADE|AFFECTIO SOCIETATIS|ATIVIDADE ECONÔMICA|ESTABELECIMENTO|NOME EMPRESARIAL|MARCA|PATENTE|TRESPASSE|FUSÃO|CISÃO|INCORPORAÇÃO|DISSOLUÇÃO|LIQUIDAÇÃO",
 CIN: "CHEQUE|DUPLICATA|NOTA PROMISSÓRIA|LETRA DE CÂMBIO|AVAL|ENDOSSO|ACEITE|PROTESTO|CONCEITO|REQUISITOS|ELEMENTOS|EFEITOS|EXEMPLO|HISTÓRIA|COMPARAR|AUTOR|RÉU|JUIZ|MP|RECURSO|SENTENÇA|ACÓRDÃO",
 ROSA: "MEMORIZAR|JÁ ERREI|DIFÍCIL|FÁCIL|IMPORTANTE|DÚVIDA|VER DE NOVO|FOCO|LEMBRAR", OURO: "PROVA ORAL|PROVA ESCRITA|1ª FASE|2ª FASE|TOP|OURO",
}
