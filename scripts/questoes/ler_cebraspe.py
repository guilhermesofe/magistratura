"""Lê provas objetivas de juiz do Cebraspe ("Questão N", alternativas "A ..." a "E ...") e o gabarito
("Questão 1 2 3 …" / "Gabarito A X C …", em que X = anulada)."""
import re
from pathlib import Path
from ler_fgv import com_textos_de_apoio, limpar, texto, texto_em_colunas

RE_Q = re.compile(r"^\s*Quest[ãa]o\s+(\d+)\s*$", re.I)
RE_ALT = re.compile(r"^\s*([A-E])(?:\s+(\S.*))?\s*$")


def questoes(pdf: Path) -> list[dict]:
    linhas = texto_em_colunas(pdf).splitlines()
    marcas = [(i, int(m.group(1))) for i, l in enumerate(linhas) if (m := RE_Q.match(l))]
    out = []
    for k, (i, n) in enumerate(marcas):
        fim = marcas[k + 1][0] if k + 1 < len(marcas) else len(linhas)
        bloco = linhas[i + 1:fim]
        # as alternativas são as últimas linhas que começam com a letra (A a E; até 2019, A a D)
        pos = None
        for ultima in "ED":
            achou = {}
            esperado = ultima
            for j in range(len(bloco) - 1, -1, -1):
                m = RE_ALT.match(bloco[j])
                if m and m.group(1) == esperado:
                    achou[esperado] = j
                    if esperado == "A":
                        break
                    esperado = chr(ord(esperado) - 1)
            if "A" in achou:
                pos = achou
                break
        if not pos:
            continue
        letras = sorted(pos)
        enunciado = limpar("\n".join(bloco[:pos["A"]]))
        alts = {}
        for k2, letra in enumerate(letras):
            ini = pos[letra]
            fim_alt = pos[letras[k2 + 1]] if k2 + 1 < len(letras) else len(bloco)
            alts[letra] = limpar((RE_ALT.match(bloco[ini]).group(2) or "") + "\n" + "\n".join(bloco[ini + 1:fim_alt]))
        if enunciado:
            out.append({"numero": n, "enunciado": enunciado, "alternativas": alts})
    return com_textos_de_apoio(out)


def gabarito(pdf: Path) -> dict[int, str]:
    linhas = [l.split() for l in texto(pdf, layout=True).splitlines() if l.strip()]
    g: dict[int, str] = {}
    for a, b in zip(linhas, linhas[1:]):
        if a and b and a[0].startswith("Quest") and b[0].startswith("Gabarito"):
            nums, letras = a[1:], b[1:]
            if len(nums) == len(letras) and all(x.isdigit() for x in nums):
                for n, x in zip(map(int, nums), letras):
                    if n in g:
                        return g
                    g[n] = "*" if x.upper() in ("X", "*", "ANULADA") else x
    return g


RE_LINHA_JUST = re.compile(r"^\s*(\d{1,3})\s+([A-E])\s+([A-E]|-|–|‐|X)\s+(Deferido.*|Indeferido.*|Anulad.*|Alterad.*|Mantid.*)$", re.I)


def justificativas(pdf: Path) -> dict[int, dict]:
    """Quadro "Justificativas de manutenção/alteração de gabarito": por questão, o gabarito
    preliminar, o definitivo ('*' = anulada), a situação e o texto da banca."""
    out: dict[int, dict] = {}
    atual = None
    for l in texto(pdf, layout=True).splitlines():
        m = RE_LINHA_JUST.match(l)
        if m:
            n, pre, dfn, sit = int(m.group(1)), m.group(2), m.group(3), m.group(4).strip()
            anulada = "anula" in sit.lower()
            atual = out.setdefault(n, {"preliminar": pre, "definitivo": "*" if anulada else (dfn if dfn in "ABCDE" else pre), "situacao": sit, "texto": []})
            continue
        if atual is not None and l.strip() and not re.match(r"\s*(PODER JUDICI|TRIBUNAL|Justificativas|\(com base|QUESTÃO\s+GABARITO|[IVXL]+ CONCURSO|JUSTIÇA DO)", l.strip()):
            atual["texto"].append(l.strip())
    for v in out.values():
        v["texto"] = limpar("\n".join(v["texto"]))
    return out
