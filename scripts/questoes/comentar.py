"""Comentários próprios das questões sem justificativa da banca.

Ficam em comentarios/<matéria>.json ({id: texto}) para sobreviver a uma nova montagem do pacote.
Uso: python3 comentar.py ../../pacotes/verlex-questoes-juiz.json
"""
import json
import sys
from pathlib import Path

PASTA = Path(__file__).parent / "comentarios"


def comentarios() -> dict:
    tudo = {}
    for arq in sorted(PASTA.glob("*.json")):
        tudo.update(json.loads(arq.read_text(encoding="utf-8")))
    return tudo


def aplicar(pacote: dict) -> int:
    """Preenche só as questões sem comentário: a justificativa oficial da banca tem preferência."""
    c, n = comentarios(), 0
    for q in pacote["questoes"]:
        if not q.get("comentario") and c.get(q["id"]):
            q["comentario"] = "Comentário VerLex: " + c[q["id"]]
            n += 1
    return n


if __name__ == "__main__":
    arq = Path(sys.argv[1])
    pacote = json.loads(arq.read_text(encoding="utf-8"))
    n = aplicar(pacote)
    arq.write_text(json.dumps(pacote, ensure_ascii=False), encoding="utf-8")
    print(n, "comentários aplicados")
