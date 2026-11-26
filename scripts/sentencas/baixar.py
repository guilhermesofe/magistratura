"""Baixa os cadernos e espelhos de fontes.py para uma pasta (NN_TRIBUNAL_ANO_BANCA_TIPO.pdf).

Uso: python3 baixar.py PASTA
"""
import sys
import urllib.request
from pathlib import Path

from fontes import ESPELHOS, FONTES

pasta = Path(sys.argv[1])
pasta.mkdir(parents=True, exist_ok=True)
todos = [(t, a, b, tp, u) for t, a, b, tp, u in FONTES] + [(t, a, b, f"espelho-{tp or 'ambos'}", u) for t, a, b, tp, u in ESPELHOS]
for i, (trib, ano, banca, tipo, url) in enumerate(todos):
    destino = pasta / f"{i:02d}_{trib}_{ano}_{banca}_{tipo}.pdf"
    try:
        dados = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
        if dados[:4] == b"%PDF":
            destino.write_bytes(dados)
            print("ok", destino.name)
        else:
            print("não é PDF:", url)
    except Exception as e:
        print("falhou:", url, e)
