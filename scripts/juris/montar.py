"""Junta STF e STJ num só pacote verlex-juris.json e liga as decisões que se citam
(ex.: tese que menciona a Súmula 7/STJ ou o Tema 69/STF vira "relacionada").

Uso: python3 montar.py saida_stf.json saida_stj.json ../../pacotes/verlex-juris.json
"""
import json
import math
import re
import sys
import unicodedata
from collections import Counter, defaultdict

VAZIAS = set("""para pelo pela pelos pelas como sobre entre quando desde ainda mesmo deve devem pode podem sera serao seja sejam
este esta estes estas esse essa esses essas aquele aquela qual quais cujo cuja outro outra outros outras todo toda todos
todas mais menos muito muita ante apos tese tema questao definir acerca possibilidade necessidade hipotese termos forma
caso casos art arts artigo artigos inciso lei leis federal codigo nos nas dos das que nao sem com por ser ter""".split())


def termos(texto: str) -> Counter:
    t = unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode().lower()
    return Counter(w[:7] for w in re.findall(r"[a-z]{4,}", t) if w not in VAZIAS)


def semelhantes(decisoes: list[dict], minimo: float = 0.5, por_decisao: int = 2) -> int:
    """STF × STJ sobre o mesmo ponto: similaridade de cosseno (TF-IDF) entre teses de tribunais diferentes."""
    vet = [termos(f"{d['assunto']} {d['enunciado']}") for d in decisoes]
    df = Counter(t for v in vet for t in v)
    n = len(decisoes)
    pesos = []
    for v in vet:
        w = {t: (1 + math.log(c)) * math.log(n / df[t]) for t, c in v.items() if df[t] < n * 0.08}
        norma = math.sqrt(sum(x * x for x in w.values())) or 1
        pesos.append({t: x / norma for t, x in w.items()})
    indice = defaultdict(list)
    for i, w in enumerate(pesos):
        for t, x in w.items():
            indice[t].append((i, x))
    total = 0
    for i, w in enumerate(pesos):
        if decisoes[i]["tribunal"] != "STJ":
            continue
        soma = defaultdict(float)
        for t, x in w.items():
            for j, y in indice[t]:
                if decisoes[j]["tribunal"] == "STF":
                    soma[j] += x * y
        for j, sim in sorted(soma.items(), key=lambda z: -z[1])[:por_decisao]:
            if sim >= minimo:
                a, b = decisoes[i], decisoes[j]
                if b["chave"] not in a["relacionadas"] and b["chave"] not in a.setdefault("semelhantes", []):
                    a["semelhantes"].append(b["chave"])
                    total += 1
    return total


def citadas(texto: str, tribunal: str) -> set[str]:
    t = texto or ""
    out = set()
    for n in re.findall(r"S[úu]mula Vinculante (?:n[º°.]\s*)?(\d+)", t, re.I):
        out.add(f"stf-sv-{n}")
    for n, trib in re.findall(r"S[úu]mula (?:n[º°.]\s*)?(\d+)\s*(?:/|do|da)\s*(STF|STJ)", t, re.I):
        out.add(f"{trib.lower()}-sumula-{n}")
    for n in re.findall(r"Tema (?:n[º°.]\s*)?(\d[\d.]*)\s*(?:/|do|da)\s*STF", t, re.I):
        out.add(f"stf-tema_rg-{n.replace('.', '')}")
    for n in re.findall(r"Tema (?:n[º°.]\s*)?(\d[\d.]*)\s*(?:/|do|da)\s*STJ", t, re.I):
        out.add(f"stj-repetitivo-{n.replace('.', '')}")
    for classe, n in re.findall(r"\b(ADI|ADC|ADPF|ADO)\s*(?:n[º°.]\s*)?(\d[\d.]*)", t):
        out.add(f"stf-cc-{classe.lower()}-{n.replace('.', '')}")
    return out


if __name__ == "__main__":
    decisoes = json.load(open(sys.argv[1], encoding="utf-8")) + json.load(open(sys.argv[2], encoding="utf-8"))
    chaves = {d["chave"] for d in decisoes}
    # Curadoria (conferida no Buscador Dizer o Direito, sem copiar textos): situação, superação, assunto e ligações.
    import os
    cur_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "curadoria.json")
    if os.path.exists(cur_path):
        cur = json.load(open(cur_path, encoding="utf-8"))
        aplicadas = 0
        for d in decisoes:
            c = cur.get(d["chave"])
            if not c:
                continue
            aplicadas += 1
            for campo in ("situacao", "nota", "assunto"):
                if c.get(campo):
                    d[campo] = c[campo]
            for campo in ("superada_por", "relacionadas", "semelhantes"):
                for k in c.get(campo, []):
                    if k in chaves and k != d["chave"] and k not in d.setdefault(campo, []):
                        d[campo].append(k)
        print(aplicadas, "decisões ajustadas pela curadoria")
    ligacoes = 0
    for d in decisoes:
        for c in citadas(f"{d['enunciado']} {d.get('nota') or ''}", d["tribunal"]) - {d["chave"]}:
            if c in chaves and c not in d["relacionadas"] and c not in d["superada_por"]:
                d["relacionadas"].append(c)
                ligacoes += 1
        d["superada_por"] = [c for c in d["superada_por"] if c in chaves]
        d["relacionadas"] = [c for c in dict.fromkeys(d["relacionadas"]) if c in chaves and c != d["chave"]]
    print(semelhantes(decisoes), "pares STF × STJ sobre o mesmo ponto")
    pacote = {"tipo": "verlex-juris", "fonte": "STF (busca pública de jurisprudência) e STJ (SCON e temas repetitivos)", "decisoes": decisoes}
    json.dump(pacote, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
    print(len(decisoes), "decisões;", ligacoes, "ligações por citação")
