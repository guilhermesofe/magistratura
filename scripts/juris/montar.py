"""Junta STF e STJ num só pacote verlex-juris.json e liga as decisões que se citam
(ex.: tese que menciona a Súmula 7/STJ ou o Tema 69/STF vira "relacionada").

Uso: python3 montar.py saida_stf.json saida_stj.json ../../pacotes/verlex-juris.json
"""
import json
import re
import sys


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
    ligacoes = 0
    for d in decisoes:
        for c in citadas(f"{d['enunciado']} {d.get('nota') or ''}", d["tribunal"]) - {d["chave"]}:
            if c in chaves and c not in d["relacionadas"] and c not in d["superada_por"]:
                d["relacionadas"].append(c)
                ligacoes += 1
        d["superada_por"] = [c for c in d["superada_por"] if c in chaves]
    pacote = {"tipo": "verlex-juris", "fonte": "STF (busca pública de jurisprudência) e STJ (SCON e temas repetitivos)", "decisoes": decisoes}
    json.dump(pacote, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
    print(len(decisoes), "decisões;", ligacoes, "ligações por citação")
