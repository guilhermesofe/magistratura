"""Monta curadoria.json a partir dos índices conferidos no Buscador Dizer o Direito (pasta dod/).

Os arquivos de dod/ guardam só identificadores e rótulos (número da súmula, situação, assunto,
título da edição da Jurisprudência em Teses e os temas/súmulas que ela cita) — nenhum texto do site.

- dod/situacao.txt: súmulas que o DOD marca como superadas (antes de ##CANC) e canceladas (depois),
  no formato STF28P:ADI2591 (P = superada em parte; depois dos dois-pontos, o que a superou).
- dod/sumulas_assunto.txt: STJ646|Direito tributário|Contribuições
- dod/teses_edicoes.txt: 285|DIREITO À EDUCAÇÃO III|Direito Constitucional|T584,T615,SSTJ570

Uso: python3 curadoria_dod.py ../../pacotes/verlex-juris.json  (gera curadoria.json ao lado)
"""
import json
import os
import re
import sys
from collections import Counter, defaultdict

AQUI = os.path.dirname(os.path.abspath(__file__))
DOD = os.path.join(AQUI, "dod")


def chave_sumula(r: str) -> str | None:
    m = re.fullmatch(r"(SV|STF|STJ)(\d+)", r)
    if not m:
        return None
    return f"stf-sv-{m[2]}" if m[1] == "SV" else f"{m[1].lower()}-sumula-{m[2]}"


def chave_ref(r: str, chaves: set[str], tribunal_padrao: str = "STJ") -> str | None:
    if r.startswith("SSTJ") or r.startswith("SSTF"):
        return chave_sumula(r[1:])
    if r.startswith("SV") or r.startswith("STF") or r.startswith("STJ"):
        return chave_sumula(r)
    m = re.fullmatch(r"(ADI|ADC|ADPF)(\d+)", r)
    if m:
        return f"stf-cc-{m[1].lower()}-{m[2]}"
    m = re.fullmatch(r"T(STF|STJ|\?)?(\d+)", r)
    if m:
        trib = m[1] if m[1] in ("STF", "STJ") else None
        stf, stj = f"stf-tema_rg-{m[2]}", f"stj-repetitivo-{m[2]}"
        if trib == "STF":
            return stf
        if trib == "STJ":
            return stj
        if tribunal_padrao == "STJ":
            return stj if stj in chaves else (stf if stf in chaves else None)
        return stf if stf in chaves else (stj if stj in chaves else None)
    return None


def titulo_assunto(t: str) -> str:
    t = re.sub(r"\s+(?:[IVX]+|-\s*[IVX]+)$", "", t.strip())  # "DIREITO À EDUCAÇÃO III" -> "DIREITO À EDUCAÇÃO"
    t = t.lower()
    menores = {"a", "à", "ao", "aos", "as", "às", "o", "os", "de", "da", "das", "do", "dos", "e", "em", "na", "nas", "no", "nos", "por", "para", "com"}
    palavras = t.split()
    out = [p if (i and p in menores) else p for i, p in enumerate(palavras)]
    s = " ".join(out)
    s = re.sub(r"\b(cdc|eca|cpc|cpp|cp|ctn|stf|stj|sus|inss|fgts|iptu|icms|iss|ipva|itbi|itcmd|pis|cofins|irpf|irpj|csll|ir|lia|sfh)\b", lambda m: m[1].upper(), s)
    return s[:1].upper() + s[1:]


if __name__ == "__main__":
    pacote = json.load(open(sys.argv[1], encoding="utf-8"))["decisoes"]
    por = {d["chave"]: d for d in pacote}
    chaves = set(por)
    cur: dict[str, dict] = defaultdict(dict)

    # 1) Situação: superadas e canceladas segundo o DOD que as bases oficiais ainda dão como vigentes
    sup, canc = open(os.path.join(DOD, "situacao.txt"), encoding="utf-8").read().split("##CANC")
    n_sit = 0
    for bloco, situacao in ((sup, "superada"), (canc, "cancelada")):
        for item in filter(None, (x.strip() for x in bloco.replace("\n", ";").split(";"))):
            cab, _, refs = item.partition(":")
            parte = cab.endswith("P")
            k = chave_sumula(cab.rstrip("P"))
            if not k or k not in por:
                continue
            d = por[k]
            alvo = [c for c in (chave_ref(r, chaves, d["tribunal"]) for r in refs.split(",") if r) if c and c in chaves and c != k]
            if alvo:
                cur[k]["superada_por"] = alvo
            if d["situacao"] in ("vigente", "pendente"):
                cur[k]["situacao"] = situacao
                quem = f" Ver {', '.join(alvo)}." if alvo else ""
                if situacao == "superada":
                    cur[k]["nota"] = ("Superada em parte" if parte else "Superada") + " pela jurisprudência posterior ou por mudança legislativa (conferido no Buscador Dizer o Direito)." + quem
                else:
                    cur[k]["nota"] = "Cancelada (conferido no Buscador Dizer o Direito)." + quem
                n_sit += 1

    # 2) Assunto das súmulas em "Outros temas" pelo assunto do DOD
    n_ass = 0
    for linha in open(os.path.join(DOD, "sumulas_assunto.txt"), encoding="utf-8"):
        partes = linha.rstrip("\n").split("|")
        if len(partes) != 3:
            continue
        k = chave_sumula(partes[0])
        assunto = partes[2].strip()
        if not k or k not in por or por[k]["assunto"] != "Outros temas":
            continue
        if not assunto or re.match(r"(?i)outr|diversos", assunto):
            continue
        cur[k]["assunto"] = assunto
        n_ass += 1

    # 3) Jurisprudência em Teses: o título da edição dá o assunto e as decisões citadas juntas se tocam
    citado_em: dict[str, Counter] = defaultdict(Counter)
    pares = set()
    for linha in open(os.path.join(DOD, "teses_edicoes.txt"), encoding="utf-8"):
        partes = linha.rstrip("\n").split("|")
        if len(partes) != 4:
            continue
        _, titulo, _, refs = partes
        ks = sorted({c for c in (chave_ref(r, chaves, "STJ") for r in refs.split(",") if r) if c in chaves})
        for k in ks:
            citado_em[k][titulo_assunto(titulo)] += 1
        if 2 <= len(ks) <= 20:
            for i, a in enumerate(ks):
                for b in ks[i + 1:]:
                    pares.add((a, b))
    for k, cont in citado_em.items():
        if por[k]["assunto"] == "Outros temas" and "assunto" not in cur[k]:
            cur[k]["assunto"] = cont.most_common(1)[0][0]
            n_ass += 1
    n_rel = 0
    for a, b in sorted(pares):
        if b in por[a].get("relacionadas", []) or a in por[b].get("relacionadas", []):
            continue
        cur[a].setdefault("relacionadas", []).append(b)
        n_rel += 1

    # 4) O que ainda ficou em "Outros temas": assunto dos vizinhos mais parecidos da mesma matéria (TF-IDF)
    import math
    from montar import termos
    assunto_de = {k: cur.get(k, {}).get("assunto") or d["assunto"] for k, d in por.items()}
    vet = {k: termos(f"{d['enunciado']}") for k, d in por.items()}
    df = Counter(t for v in vet.values() for t in v)
    n = len(vet)
    def peso(v):
        w = {t: (1 + math.log(c)) * math.log(n / df[t]) for t, c in v.items() if df[t] < n * 0.1}
        z = math.sqrt(sum(x * x for x in w.values())) or 1
        return {t: x / z for t, x in w.items()}
    pesos = {k: peso(v) for k, v in vet.items()}
    rotulados = defaultdict(list)
    for k, d in por.items():
        if assunto_de[k] != "Outros temas":
            rotulados[d["materia"]].append(k)
    n_viz = 0
    for k, d in por.items():
        if assunto_de[k] != "Outros temas":
            continue
        w = pesos[k]
        sims = sorted(((sum(x * pesos[j].get(t, 0) for t, x in w.items()), j) for j in rotulados[d["materia"]]), reverse=True)[:5]
        votos = Counter()
        for sim, j in sims:
            if sim >= 0.22:
                votos[assunto_de[j]] += sim
        if votos:
            melhor, total = votos.most_common(1)[0]
            if total >= 0.35:
                cur[k]["assunto"] = melhor
                n_viz += 1
    print(n_viz, "assuntos pelos vizinhos mais parecidos")

    json.dump(dict(sorted(cur.items())), open(os.path.join(AQUI, "curadoria.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{n_sit} situações novas, {n_ass} assuntos, {n_rel} ligações por edição da Jurisprudência em Teses")
    print("restam em Outros temas:", sum(1 for d in pacote if d["assunto"] == "Outros temas" and not cur.get(d["chave"], {}).get("assunto")))
