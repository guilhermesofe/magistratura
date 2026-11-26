"""Consulta a busca pública de jurisprudência do STF (a mesma usada pelo site), em páginas de 250.

Uso: python3 stf_busca.py BASE SAIDA.json [JSON_DO_FILTRO_EXTRA]
"""
import json
import sys
import time
import urllib.request

URL = "https://jurisprudencia.stf.jus.br/api/search/search"


def buscar(corpo: dict) -> dict:
    req = urllib.request.Request(URL, data=json.dumps(corpo).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0 VerLex"})
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                return json.load(r)
        except Exception:
            time.sleep(2 ** tentativa)
    raise RuntimeError("busca do STF indisponível")


def tudo(filtros: list, campos: list | None = None, ordem: str | None = None):
    """Percorre todos os documentos com search_after (ordenando pelo id), 250 por vez."""
    depois = None
    while True:
        corpo = {"query": {"bool": {"filter": filtros}}, "size": 250, "sort": [{ordem or "id": "asc"}]}
        if campos:
            corpo["_source"] = campos
        if depois:
            corpo["search_after"] = depois
        r = buscar(corpo)
        if "result" not in r:
            raise RuntimeError(r)
        hits = r["result"]["hits"]["hits"]
        if not hits:
            return
        yield from (h["_source"] for h in hits)
        depois = hits[-1]["sort"]
        time.sleep(0.3)


if __name__ == "__main__":
    filtros = [{"term": {"base": sys.argv[1]}}] + (json.loads(sys.argv[3]) if len(sys.argv) > 3 else [])
    docs = list(tudo(filtros))
    json.dump(docs, open(sys.argv[2], "w"), ensure_ascii=False)
    print(len(docs), "documentos")
