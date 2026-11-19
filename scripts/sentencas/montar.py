"""Monta verlex-sentencas.json: o caso de cada caderno oficial de sentença, sem capa, rascunho e rodapés.

Uso: python3 montar.py PASTA_DOS_PDFS ../../pacotes/verlex-sentencas.json
(os PDFs se chamam NN_TRIBUNAL_ANO_BANCA_TIPO.pdf, na ordem de fontes.py; baixe-os com baixar.py)
"""
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

from fontes import ESPELHOS, FONTES

CAPA = re.compile(r"INFORMAÇÕES GERAIS|SUA PROVA|NÃO SERÁ PERMITIDO|Leia atentamente as instruções|TEMPO\s*$", re.M)
RODAPE = re.compile(r"^\s*(TIPO \d|.*PÁGINA \d+|.*Página \d+|\|\|.*\|\||CEBRASPE.*|CESPE.*|RASCUNHO|\d{1,3})\s*$", re.I)


def paginas(pdf: Path) -> list[str]:
    n = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout).group(1))
    return [subprocess.run(["pdftotext", "-f", str(i), "-l", str(i), str(pdf), "-"], capture_output=True, text=True).stdout for i in range(1, n + 1)]


def eh_rascunho(p: str) -> bool:
    linhas = [l for l in p.splitlines() if l.strip()]
    if not linhas:
        return True
    tracos = sum(1 for l in linhas if re.fullmatch(r"[\s\-_.–—]*\d{0,3}[\s\-_.–—]*", l) and len(l.strip()) > 2)
    return tracos / len(linhas) > 0.35


def limpar(paginas_: list[str], banca: str) -> str:
    out = []
    for k, p in enumerate(paginas_):
        if eh_rascunho(p):
            continue
        if k == 0 and banca == "FGV" and CAPA.search(p):
            continue  # capa de instruções da FGV
        linhas = [l.rstrip() for l in p.splitlines() if not RODAPE.match(l) and not re.fullmatch(r"[\s\-_.]{6,}\d*", l)]
        out.append("\n".join(linhas))
    texto = "\n".join(out)
    texto = re.sub(r"^(FGV Conhecimento|FGV CONHECIMENTO)\s*$", "", texto, flags=re.M)
    texto = refluir(texto)
    texto = re.sub(r"[ \t]{2,}", " ", texto)
    texto = re.sub(r"\n{3,}", "\n\n", texto)
    return texto.strip()


def refluir(texto: str) -> str:
    """Junta as linhas quebradas pela coluna do PDF em parágrafos (mantém listas e títulos)."""
    out: list[str] = []
    for l in texto.splitlines():
        l = l.strip()
        if not l:
            out.append("")
            continue
        ant = out[-1] if out else ""
        lista = re.match(r"^([a-z]\)|\d+[.)-]|[IVX]+ ?[-–.]|•|-)\s", l)
        if ant and not lista and not re.search(r"[.:;!?]$", ant) and not ant.isupper():
            out[-1] = (ant[:-1] if ant.endswith("-") and l[:1].islower() else ant + " ") + l
        else:
            out.append(l)
    return "\n".join(out)


def ano_do_texto(texto: str) -> int | None:
    anos = [int(a) for a in re.findall(r"\b(20[0-2]\d)\b", texto)]
    return Counter(anos).most_common(1)[0][0] if anos else None


if __name__ == "__main__":
    pasta = Path(sys.argv[1])
    casos = []
    for i, (trib, ano, banca, tipo, url) in enumerate(FONTES):
        pdf = next(pasta.glob(f"{i:02d}_*.pdf"), None)
        if not pdf:
            continue
        texto = limpar(paginas(pdf), banca)
        if len(texto) < 800:
            print("curto demais:", pdf.name, len(texto))
            continue
        casos.append({"id": f"{trib.lower()}-{ano or 's-d'}-{banca.lower()}-{tipo}-{i:02d}", "tribunal": trib, "ano": ano or ano_do_texto(texto),
                      "banca": banca, "tipo": tipo, "enunciado": texto, "url": url})
    for j, (trib, ano, banca, tipo, url) in enumerate(ESPELHOS):
        pdf = next(pasta.glob(f"{len(FONTES) + j:02d}_*.pdf"), None)
        if not pdf:
            continue
        texto = limpar(paginas(pdf), "espelho")
        # o espelho vai junto do caso do mesmo concurso (tribunal, banca, tipo e ano, quando conhecido)
        for c in casos:
            if c["tribunal"] == trib and c["banca"] == banca and (tipo is None or c["tipo"] == tipo) and (ano is None or c["ano"] == ano):
                c["espelho"] = texto
    json.dump({"tipo": "verlex-sentencas", "fonte": "Cadernos oficiais publicados pela FGV, pelo Cebraspe e pelos tribunais", "casos": casos},
              open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
    print(len(casos), "casos;", Counter(c["tipo"] for c in casos), ";", sum(1 for c in casos if c.get("espelho")), "com espelho")
