"""Baixa os temas repetitivos do STJ (situação, ramo, questão, tese firmada, processo e assuntos), de 50 em 50.

Uso: python3 stj_repetitivos.py SAIDA.json [ULTIMO_TEMA]
"""
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request

URL = "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp"


def lote(de: int, ate: int) -> str:
    dados = urllib.parse.urlencode({"novaConsulta": "true", "tipo_pesquisa": "T", "cod_tema_inicial": de, "cod_tema_final": ate,
                                    "quantidadeResultadosPorPagina": 100}).encode()
    req = urllib.request.Request(URL, data=dados, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
    for t in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read().decode("latin-1")
        except Exception:
            time.sleep(2 ** t)
    raise RuntimeError(f"temas {de}-{ate} indisponíveis")


CAMPOS = ["Situação", "Órgão julgador", "Ramo do direito", "Questão submetida a julgamento", "Tese Firmada", "Anotações NUGEPNAC",
          "Delimitação do Julgado", "Informações Complementares", "Repercussão Geral"]


def ler(s: str) -> list[dict]:
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    t = re.sub(r"&#x[0-9a-f]+;", " ", html.unescape(t), flags=re.I)
    t = re.sub(r"\s+", " ", t)
    out = []
    partes = re.split(r"Tema Repetitivo (\d+) ", t)
    for i in range(1, len(partes) - 1, 2):
        num, corpo = partes[i], partes[i + 1]
        corpo = corpo.split(" Selecionar ")[0]
        reg = {"numero": num}
        posicoes = sorted((corpo.find(c + " "), c) for c in CAMPOS if corpo.find(c + " ") >= 0)
        for k, (p, c) in enumerate(posicoes):
            fim = posicoes[k + 1][0] if k + 1 < len(posicoes) else len(corpo)
            reg[c] = corpo[p + len(c):fim].strip()
        proc = re.search(r"\b(REsp|EREsp|RMS|AREsp|Pet|CC|PUIL|EDcl no REsp|ProAfR no REsp) (\d+)/([A-Z]{2})", corpo)
        reg["processo"] = f"{proc.group(1)} {proc.group(2)}/{proc.group(3)}" if proc else None
        julg = re.search(r"Julgado em (\d{2})/(\d{2})/(\d{4})", corpo)
        reg["julgado_em"] = f"{julg.group(3)}-{julg.group(2)}-{julg.group(1)}" if julg else None
        ass = re.search(r"Assuntos (.*)$", corpo)
        reg["assuntos"] = [a.strip(" .;") for a in re.findall(r"\(\d+\) ([^;]+)", ass.group(1))] if ass else []
        # o bloco "Tese Firmada" pode trazer o processo e a data no fim: corta
        if "Tese Firmada" in reg:
            reg["Tese Firmada"] = re.split(r" (?:REsp|EREsp|RMS|AREsp|Pet|CC|PUIL) \d+/[A-Z]{2} Tribunal de Origem", reg["Tese Firmada"])[0]
        for c in ("Anotações NUGEPNAC", "Delimitação do Julgado", "Informações Complementares", "Repercussão Geral"):
            if c in reg:
                reg[c] = re.split(r" (?:REsp|EREsp|RMS|AREsp|Pet|CC|PUIL) \d+/[A-Z]{2} Tribunal de Origem", reg[c])[0]
        out.append(reg)
    return out


if __name__ == "__main__":
    ultimo = int(sys.argv[2]) if len(sys.argv) > 2 else 1500
    todos = {}
    for de in range(1, ultimo + 1, 50):
        for r in ler(lote(de, de + 49)):
            todos[r["numero"]] = r
        print(de, len(todos), flush=True)
        time.sleep(0.5)
    json.dump(sorted(todos.values(), key=lambda x: int(x["numero"])), open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False)
    print(len(todos), "temas repetitivos")
