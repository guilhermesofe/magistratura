"""Lê provas objetivas de juiz da FGV (PDF, caderno tipo 1) e os gabaritos (preliminar e definitivo).

Uso: python3 ler_fgv.py PASTA_DO_CONCURSO  → imprime JSON com as questões.
Requer pdftotext (poppler) e pymupdf.
"""
import json, re, subprocess, sys
from pathlib import Path

LETRAS = "ABCDE"


def texto(pdf: Path, layout=False) -> str:
    args = ["pdftotext"] + (["-layout"] if layout else []) + [str(pdf), "-"]
    return subprocess.run(args, capture_output=True, text=True).stdout


def texto_em_colunas(pdf: Path) -> str:
    """Texto na ordem de leitura de prova em duas colunas: coluna esquerda inteira, depois a direita.
    Cabeçalho e rodapé de cada página ficam de fora."""
    import pymupdf
    partes = []
    for pg in pymupdf.open(str(pdf)):
        w, h = pg.rect.width, pg.rect.height
        blocos = [b for b in pg.get_text("blocks") if b[6] == 0 and b[3] > h * 0.06 and b[1] < h * 0.94 and not re.match(r"\s*(\d{6}_\d+N\d+|CEBRASPE –)", b[4])]
        blocos.sort(key=lambda b: (0 if b[0] < w / 2 - 10 else 1, b[1]))
        partes += [b[4] for b in blocos]
    return "\n".join(partes)


def limpar(s: str) -> str:
    s = re.sub(r"-\n(?=[a-zà-ú])", "", s)          # hifenização no fim da linha
    s = re.sub(r"[ \t]*\n[ \t]*", " ", s)
    return re.sub(r"\s{2,}", " ", s).strip()


# Título de matéria sozinho na linha ("DIREITO CIVIL", "Direitos Humanos", "Noções gerais de Direito e formação humanística")
TITULO = re.compile(r"(?i)(direito|direitos|no[çc][õo]es|forma[çc][ãa]o)[^.;:,()?!]*")

RUIDO = re.compile(r"^(Tribunal|TRIBUNAL|Juiz|JUIZ|Página|FGV|Tipo \d|TIPO \d|Prova|PROVA|Concurso|CONCURSO|Exame Nacional|Realização|Bloco|BLOCO|ENAM)\b.*$|^\d+\s*$")


def questoes(pdf: Path) -> list[dict]:
    """Separa as questões pelo número sozinho na linha (1, 2, 3…) seguido de alternativas (A)…(E)."""
    linhas = texto_em_colunas(pdf).splitlines()
    rotulo = [re.match(r"\s*\(([A-E])\)", l) for l in linhas]
    inicio = {}
    esperado, pos = 1, 0
    while True:
        # candidatos: linha só com o número esperado, depois da última (E) e antes da próxima (A).
        # Se houver vários (número da página e da questão), vale o último antes do (A).
        achou = None
        ultimo = "E"
        for i in range(pos, len(linhas)):
            if rotulo[i]:
                if rotulo[i].group(1) == "A" and achou is not None:
                    break
                ultimo = rotulo[i].group(1)
            elif linhas[i].strip() == str(esperado):
                achou = i
        if achou is None:
            break
        inicio[esperado] = achou
        pos = achou + 1
        esperado += 1
    out = []
    pos_anterior = 0
    nums = sorted(inicio)
    for k, n in enumerate(nums):
        fim = inicio[nums[k + 1]] if k + 1 < len(nums) else len(linhas)
        bloco = linhas[inicio[n] + 1:fim]
        # descarta cabeçalhos/rodapés de página no meio da questão
        bloco = [l for l in bloco if not (RUIDO.match(l.strip()) and len(l.strip()) < 90 and not l.strip().startswith("("))]
        corpo = "\n".join(bloco)
        partes = re.split(r"\n?\s*\(([A-E])\)\s*", "\n" + corpo)
        enunciado = limpar(partes[0])
        alts = {}
        for j in range(1, len(partes) - 1, 2):
            alts[partes[j]] = limpar(partes[j + 1])
        # título de matéria (só uma) que aparece antes da questão: marca o início do bloco daquela matéria
        titulo = None
        for l in linhas[pos_anterior:inicio[n]]:
            t = l.strip()
            if 8 < len(t) < 70 and TITULO.fullmatch(t):
                titulo = t
        pos_anterior = inicio[n]
        if len(alts) == 5 and enunciado:
            # a última alternativa pode trazer o título do próximo bloco: corta no ponto final
            alts["E"] = re.sub(r"(;|\.)\s+[A-ZÁÉÍÓÚ][^.;]{0,120}$", r"\1", alts["E"]) if len(alts["E"]) > 400 else alts["E"]
            out.append({"numero": n, "enunciado": enunciado, "alternativas": alts, "titulo": titulo})
    return com_textos_de_apoio(out)


RE_APOIO = re.compile(r"\s((?:Texto|TEXTO)\s+\d+\b.*|(?:Considere|Leia) o (?:texto|caso|enunciado) a seguir.*)$", re.S)


def com_textos_de_apoio(qs: list[dict]) -> list[dict]:
    """Texto de apoio ("Texto 1 …") impresso depois da (E) de uma questão vai para as questões
    seguintes que o citam (ou, se nenhuma cita, para a seguinte)."""
    for k, q in enumerate(qs):
        ultima = max(q["alternativas"])
        m = RE_APOIO.search(q["alternativas"][ultima])
        if not m:
            continue
        apoio = m.group(1).strip()
        q["alternativas"][ultima] = q["alternativas"][ultima][: m.start()].strip()
        rotulo = re.match(r"(?i)texto\s+\d+", apoio)
        citam = [x for x in qs[k + 1:k + 8] if rotulo and rotulo.group(0).lower() in x["enunciado"].lower()]
        for x in citam or qs[k + 1:k + 2]:
            x["enunciado"] = f"{apoio}\n\n{x['enunciado']}"
    return qs


def gabarito(pdf: Path) -> dict[int, str]:
    """Primeiro quadro do gabarito (tipo 1): linhas de números seguidas de linhas de letras. '*' = anulada."""
    linhas = [l for l in texto(pdf, layout=True).splitlines() if l.strip()]
    g: dict[int, str] = {}
    for i in range(len(linhas) - 1):
        nums = linhas[i].split()
        if len(nums) >= 5 and all(x.isdigit() for x in nums):
            letras = linhas[i + 1].split()
            if len(letras) == len(nums) and all(re.fullmatch(r"[A-E*X]|ANU|NULA", x) for x in letras):
                ns = list(map(int, nums))
                if ns[0] in g:   # começou o quadro do tipo 2
                    break
                for n, x in zip(ns, letras):
                    g[n] = "*" if x in ("*", "X", "ANU", "NULA") else x
    return g


if __name__ == "__main__":
    pasta = Path(sys.argv[1])
    print(json.dumps({p.name: len(questoes(p)) for p in pasta.glob("*.pdf")}, ensure_ascii=False))
