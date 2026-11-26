"""Liga cada decisão do catálogo às questões oficiais em que ela aparece.

- "cita": a questão (enunciado, alternativas ou comentário) menciona a decisão pelo número
  (SV 14, Súmula 377/STJ, Tema 1.068/STF, Tema 1.000/STJ, ADI 2.553…);
- "mesmo_ponto": sem citar o número, a alternativa correta traz a tese (texto muito parecido, mesma matéria);
- "distorcida": uma alternativa errada traz a tese distorcida de propósito (a pegadinha), com a letra.

Uso: python3 questoes.py ../../pacotes/verlex-juris.json ../../pacotes/verlex-questoes-juiz.json
(grava o campo "questoes" de cada decisão no próprio pacote de jurisprudência)
"""
import json
import math
import re
import sys
import unicodedata
from collections import Counter, defaultdict

from montar import VAZIAS


def plano(t: str) -> str:
    t = unicodedata.normalize("NFD", t or "").encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\bn\s*[º°o.]+\s*", " ", t)
    return re.sub(r"(\d)\.(\d{3})\b", r"\1\2", t)


def citacoes(texto: str) -> set[str]:
    """Chaves de decisões citadas no texto (mesmas chaves do pacote)."""
    t = plano(texto)
    out = set()
    for n in re.findall(r"\b(?:sumula vinculante|sv)\s*(\d+)\b", t):
        out.add(f"stf-sv-{n}")
    for n, trib in re.findall(r"\bsum(?:ula|\.)?\s*(\d+)\s*(?:/|do|da|,)?\s*(stf|stj)\b", t):
        out.add(f"{trib}-sumula-{n}")
    for n, trib in re.findall(r"\btema\s*(?:repetitivo\s*)?(\d+)\s*(?:/|do|da|,)?\s*(stf|stj)\b", t):
        out.add(f"stf-tema_rg-{n}" if trib == "stf" else f"stj-repetitivo-{n}")
    # "Tema 1068" sem tribunal: no comentário dos temas de repercussão geral costuma vir com "STF" por perto
    for n in re.findall(r"\b(?:stf|repercussao geral)[^.;]{0,40}\btema\s*(\d+)\b", t):
        out.add(f"stf-tema_rg-{n}")
    for classe, n in re.findall(r"\b(adi|adc|ado|adpf)\s*(\d+)\b", t):
        out.add(f"stf-cc-{classe}-{n}")
    return out


def termos(texto: str) -> Counter:
    return Counter(w[:7] for w in re.findall(r"[a-z]{4,}", plano(texto)) if w not in VAZIAS)


def vetores(textos: list[str]) -> list[dict[str, float]]:
    vs = [termos(t) for t in textos]
    df = Counter(t for v in vs for t in v)
    n = len(vs)
    out = []
    for v in vs:
        w = {t: (1 + math.log(c)) * math.log(n / df[t]) for t, c in v.items() if df[t] < n * 0.06}
        norma = math.sqrt(sum(x * x for x in w.values())) or 1
        out.append({t: x / norma for t, x in w.items()})
    return out


if __name__ == "__main__":
    pacote = json.load(open(sys.argv[1], encoding="utf-8"))
    qs = json.load(open(sys.argv[2], encoding="utf-8"))["questoes"]
    decisoes = pacote["decisoes"]
    chaves = {d["chave"] for d in decisoes}
    ligacoes: dict[str, dict[str, str]] = defaultdict(dict)  # chave da decisão → {id da questão: tipo}

    textos_q = [f"{q['enunciado']} {' '.join(q['alternativas'].values())} {q.get('comentario') or ''}" for q in qs]
    for q, t in zip(qs, textos_q):
        for c in citacoes(t) & chaves:
            ligacoes[c][q["id"]] = "cita"

    # Mesmo ponto: cada alternativa (com o começo do enunciado) × decisões da mesma matéria.
    # Se a alternativa parecida é a correta, a questão cobrou a tese; se é errada, cobrou a tese distorcida de propósito.
    alts = [(j, letra, f"{q['enunciado'][-300:]} {texto}") for j, q in enumerate(qs) if not q.get("anulada") for letra, texto in q["alternativas"].items()]
    vd = vetores([f"{d['assunto']} {d['enunciado']}" for d in decisoes] + [t for _, _, t in alts])
    vdec, valt = vd[: len(decisoes)], vd[len(decisoes):]
    por_materia = defaultdict(list)
    for i, d in enumerate(decisoes):
        por_materia[d["materia"]].append(i)
    melhor: dict[tuple[int, int], tuple[float, str]] = {}
    for k, (j, letra, _) in enumerate(alts):
        a = valt[k]
        for i in por_materia.get(qs[j].get("materia"), []):
            b = vdec[i]
            sim = sum(x * b.get(t, 0) for t, x in a.items())
            if sim >= 0.33 and sim > melhor.get((j, i), (0, ""))[0]:
                melhor[(j, i)] = (sim, letra)
    por_questao = defaultdict(list)
    for (j, i), (sim, letra) in melhor.items():
        por_questao[j].append((sim, i, letra))
    for j, lista in por_questao.items():
        q = qs[j]
        for sim, i, letra in sorted(lista, reverse=True)[:3]:
            tipo = "mesmo_ponto" if letra == q.get("gabarito") else "distorcida"
            ligacoes[decisoes[i]["chave"]].setdefault(q["id"], f"{tipo}:{letra}")

    for d in decisoes:
        d["questoes"] = [{"questao": k, "tipo": v.split(":")[0], "alternativa": v.split(":")[1] if ":" in v else None} for k, v in ligacoes.get(d["chave"], {}).items()]
    json.dump(pacote, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False)
    tipos = Counter(v.split(":")[0] for l in ligacoes.values() for v in l.values())
    print(f"{len(ligacoes)} decisões com questões; {dict(tipos)}")
