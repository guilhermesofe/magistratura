"""Acrescenta ao pacote existente só os concursos indicados (sem precisar baixar de novo todas as provas).

Uso: python3 acrescentar.py PASTA_FGV ../../pacotes/verlex-questoes-juiz.json chave1 chave2 ...
"""
import json
import sys
from pathlib import Path

import montar
import comentar

pasta, saida, chaves = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
todos = montar.CONCURSOS
montar.CONCURSOS = {k: v for k, v in todos.items() if k in chaves}
novo = montar.montar(pasta)
montar.CONCURSOS = todos
pacote = json.loads(saida.read_text(encoding="utf-8"))
ids = {q["id"] for q in novo["questoes"]}
pacote["questoes"] = [q for q in pacote["questoes"] if q["id"] not in ids] + novo["questoes"]
pacote["resumo"] = [r for r in pacote["resumo"] if not any(r.startswith(x.split(":")[0]) for x in novo["resumo"])] + novo["resumo"]
print(comentar.aplicar(pacote), "comentários VerLex aplicados")
saida.write_text(json.dumps(pacote, ensure_ascii=False), encoding="utf-8")
print("\n".join(novo["resumo"]))
print(len(pacote["questoes"]), "questões no pacote")
