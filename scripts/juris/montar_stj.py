"""Monta as decisões do STJ (súmulas e temas repetitivos) a partir de stj_sumulas.py e stj_repetitivos.py.

Uso: python3 montar_stj.py stj_sumulas.json stj_repetitivos.json saida_stj.json
"""
import json
import re
import sys

from classificar import assunto, materia_do_ramo, materia_por_texto

RAMO_STJ = {
    "DIREITO PROCESSUAL CIVIL E DO TRABALHO": "Direito Processual Civil", "DIREITO BANCÁRIO": "Direito do Consumidor",
    "DIREITO COMERCIAL": "Direito Empresarial", "DIREITO PROCESSUAL PENAL MILITAR": "Direito Processual Penal",
    "DIREITO DA CRIANÇA E DO ADOLESCENTE": "Direito da Criança e do Adolescente",
}
URL_SUM = "https://scon.stj.jus.br/SCON/sumstj/toc.jsp?livre=%27{}%27.num.&b=SUMU"
URL_REP = "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=T&cod_tema_inicial={0}&cod_tema_final={0}"


def materia(ramo: str, texto: str) -> str | None:
    if ramo in RAMO_STJ:
        return RAMO_STJ[ramo]
    m = materia_do_ramo(ramo)
    if m is None:  # trabalho: só se tocar outra matéria
        outra = materia_por_texto(texto)
        return outra if outra and outra != "Direito Constitucional" else None
    return m or materia_por_texto(texto)


def titulo(s: str) -> str:
    s = s.strip().capitalize()
    for sigla in ("Icms", "Ipi", "Iss", "Iptu", "Ipva", "Itbi", "Itcmd", "Pis", "Cofins", "Inss", "Fgts", "Cdc", "Sfh", "Stj", "Stf", "Csll", "Irpf", "Irpj", "Ir "):
        s = re.sub(rf"\b{sigla.strip()}\b", sigla.strip().upper(), s, flags=re.I)
    return s


def ligacoes(r: dict) -> list[str]:
    """O próprio STJ aponta o tema do STF sobre a mesma questão e a súmula originada do tema."""
    texto = " ".join(str(r.get(c) or "") for c in ("Repercussão Geral", "Informações Complementares", "Anotações NUGEPNAC", "Delimitação do Julgado"))
    out = [f"stf-tema_rg-{n}" for n in re.findall(r"Tema (\d+)/STF", texto)]
    out += [f"stj-sumula-{n}" for n in re.findall(r"Súmula (\d+)/STJ", texto)]
    out += [f"stj-repetitivo-{n}" for n in re.findall(r"Tema (?:Repetitivo )?(\d+)/STJ", texto) if n != r["numero"]]
    return list(dict.fromkeys(out))


def sumulas(docs: list[dict]) -> list[dict]:
    out = []
    for s in docs:
        ramo, _, sub = s["ramo"].partition(" - ")
        texto = s["texto"]
        mat = materia(ramo, texto)
        if not mat:
            continue
        cancel = re.search(r"determinou o CANCELAMENTO da Súmula", texto)
        enunciado, nota = texto, None
        if cancel:
            enunciado, nota = texto[:cancel.start()].rsplit(")", 1)[0] + ")", texto[texto.rfind(")", 0, cancel.start()) + 1:].strip()
        enunciado = re.sub(r"\s*\(\s*(PRIMEIRA|SEGUNDA|TERCEIRA|CORTE)[^)]*\)\s*$", "", enunciado).strip()
        julg = re.search(r"julgado em (\d{2})/(\d{2})/(\d{4})", texto)
        out.append({
            "chave": f"stj-sumula-{s['numero']}", "tribunal": "STJ", "tipo": "sumula", "numero": s["numero"], "processo": None,
            "materia": mat, "assunto": assunto(mat, f"{sub} {sub} {texto}"), "enunciado": enunciado,
            "situacao": "cancelada" if cancel else "vigente", "nota": nota, "efeito": "persuasivo (orienta a jurisprudência)",
            "julgado_em": f"{julg.group(3)}-{julg.group(2)}-{julg.group(1)}" if julg else None,
            "url": URL_SUM.format(s["numero"]), "superada_por": [], "relacionadas": [],
        })
    return out


def repetitivos(docs: list[dict]) -> list[dict]:
    out = []
    for r in docs:
        situacao_fonte = r.get("Situação", "")
        tese = (r.get("Tese Firmada") or "").strip()
        questao = (r.get("Questão submetida a julgamento") or "").strip()
        if not tese and situacao_fonte.startswith("Cancelado"):
            continue  # afetação cancelada sem tese: não há entendimento a guardar
        if not tese and not questao:
            continue
        ramo = r.get("Ramo do direito", "")
        contexto = f"{questao} {tese}"
        mat = materia(ramo, contexto)
        if not mat:
            continue
        sub = [a for a in r.get("assuntos", []) if not a.upper().startswith("DIREITO ")]
        if situacao_fonte.startswith("Cancelado"):
            sit = "cancelada"
        elif situacao_fonte.startswith("Revisado"):
            sit = "revisada"
        elif not tese:
            sit = "pendente"
        else:
            sit = "vigente"
        info = r.get("Informações Complementares") or r.get("Anotações NUGEPNAC") or ""
        anterior = re.search(r"Entendimento Anterior\s*(.{0,600})", info)
        nota = None
        if sit == "revisada":
            nota = f"Tese revisada. Entendimento anterior: {anterior.group(1).strip()}" if anterior else "Tese revisada pelo STJ."
        elif sit == "cancelada":
            nota = f"Tema cancelado pelo STJ. {info[:400]}".strip()
        elif sit == "pendente":
            nota = f"{situacao_fonte}: tema ainda sem tese firmada."
        out.append({
            "chave": f"stj-repetitivo-{r['numero']}", "tribunal": "STJ", "tipo": "repetitivo", "numero": r["numero"],
            "processo": r.get("processo"), "materia": mat, "assunto": assunto(mat, f"{' '.join(sub)} {' '.join(sub)} {contexto}"),
            "enunciado": f"{questao}\nTese: {tese}" if tese else f"Questão afetada: {questao}",
            "situacao": sit, "nota": nota, "efeito": "precedente qualificado (vinculante, CPC art. 927, III)",
            "julgado_em": r.get("julgado_em"), "url": URL_REP.format(r["numero"]), "superada_por": [], "relacionadas": ligacoes(r),
        })
    return out


if __name__ == "__main__":
    s = sumulas(json.load(open(sys.argv[1], encoding="utf-8")))
    r = repetitivos(json.load(open(sys.argv[2], encoding="utf-8")))
    json.dump(s + r, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
    from collections import Counter
    print(len(s), "súmulas;", len(r), "repetitivos")
    print(Counter(d["materia"] for d in s + r).most_common())
    print(Counter(d["situacao"] for d in s + r))
    print(len({(d["materia"], d["assunto"]) for d in s + r}), "assuntos")
