"""Baixa todas as súmulas do STJ pela pesquisa pública (SCON), com ramo e assunto que o próprio STJ atribui.

Uso: python3 stj_sumulas.py SAIDA.json
"""
import html
import json
import re
import sys
import time
import urllib.request

URL = ("https://scon.stj.jus.br/SCON/pesquisar.jsp?b=SUMU&livre=%40NUM%3E%3D1&tipo_visualizacao=RESUMO"
       "&p=true&l=100&i={}&ordenacao=%40NUM")


def pagina(i: int) -> str:
    req = urllib.request.Request(URL.format(i), headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
    for t in range(4):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read().decode("latin-1")
        except Exception:
            time.sleep(2 ** t)
    raise RuntimeError(f"página {i} indisponível")


def ler(s: str) -> list[dict]:
    out = []
    for bloco in s.split('<div class="gridSumula">')[1:]:
        num = re.search(r'class="numeroSumula">\s*(\d+)', bloco)
        ramo = re.search(r'class="ramoSumula">(.*?)</span>', bloco, re.S)
        verb = re.search(r'class="blocoVerbete">.*?<a[^>]*>(.*?)</a>', bloco, re.S)
        if not num or not verb:
            continue
        texto = re.sub(r"<[^>]+>", " ", verb.group(1))
        if ramo:
            texto = texto.replace(re.sub(r"<[^>]+>", "", ramo.group(1)), "", 1)
        texto = re.sub(r"\s+", " ", html.unescape(texto)).strip()
        out.append({"numero": num.group(1), "ramo": html.unescape(re.sub(r"\s+", " ", ramo.group(1))).strip() if ramo else "", "texto": texto})
    return out


if __name__ == "__main__":
    todas, i = {}, 1
    while True:
        lote = ler(pagina(i))
        if not lote:
            break
        for s in lote:
            todas[s["numero"]] = s
        i += 100
        time.sleep(0.5)
    json.dump(sorted(todas.values(), key=lambda x: int(x["numero"])), open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False)
    print(len(todas), "súmulas do STJ")
