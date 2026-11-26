"""Monta as decisões do STF (súmulas, súmulas vinculantes, teses de repercussão geral e de controle concentrado)
a partir do que stf_busca.py baixou.

Uso: python3 montar_stf.py stf_sumulas.json stf_teses.json saida_stf.json
"""
import ast
import json
import re
import sys

from classificar import PISTA, assunto, materia_do_ramo, materia_por_texto, plano

PAGINA = "https://jurisprudencia.stf.jus.br/pages/search/{}/false"
# Trabalho só entra quando a decisão também é de outra matéria (fica nessa outra)
OUTRA_MATERIA = r"competencia|justica (comum|federal|estadual)|servidor|concurso publico|administracao publica|inconstitucional|emenda constitucional|previdenc|aposentadoria|tribut|contribuic|imposto|precatori|execucao contra a fazenda|penal|crime"


# Temas cancelados apontados nas observações de outros acórdãos (preenchido durante a leitura)
CANCELADOS: dict[str, str] = {}

# Superações que a base do STF não marca, conferidas uma a uma
SUPERADAS = {
    "stf-tema_rg-925": ("superada", "Superada pelas ADCs 43, 44 e 54 (2019): é vedada a execução provisória da pena antes do trânsito em julgado (CPP, art. 283).", ["stf-cc-adc-43"]),
}


def limpo(t: str) -> str:
    return re.sub(r"\s+", " ", (t or "").replace("\r", " ")).strip()


def sem_trabalho(texto: str) -> str | None:
    """Matéria de uma decisão trabalhista que também toca outra área; None se for só trabalhista."""
    t = plano(texto)
    if not re.search(OUTRA_MATERIA, t):
        return None
    melhor, pontos = None, 0
    for mat, padrao in PISTA:
        if mat is None or padrao == ".":
            continue
        n = len(re.findall(padrao, t))
        if n > pontos:
            melhor, pontos = mat, n
    return melhor or "Direito Constitucional"


def materia(ramos: list[str], texto: str) -> str | None:
    for r in ramos:
        m = materia_do_ramo(r)
        if m:
            return m
        if m is None:  # trabalhista
            return sem_trabalho(texto)
    m = materia_por_texto(texto)
    return m if m else sem_trabalho(texto)


def sumulas(docs: list[dict]) -> list[dict]:
    out = []
    for s in docs:
        vinc = bool(s.get("is_vinculante"))
        n = str(s["sumula_numero"]).strip()
        texto = limpo(s.get("sumula_texto"))
        obs = limpo(s.get("documental_observacao_texto"))
        ramos = s.get("ramo_direito")
        ramos = ast.literal_eval(ramos) if isinstance(ramos, str) else (ramos or [])
        mat = materia(ramos, f"{texto} {s.get('documental_legislacao_citada_texto') or ''}")
        if not mat:
            continue
        sit = {"Aprovada": "vigente", "Cancelada": "cancelada", "Superada": "superada", "Alterada": "revisada", "Publicação suspensa": "pendente"}.get(s.get("situacao_sumula"), "vigente")
        if re.search(r"\((revogad|cancelad)", texto, re.I) and sit == "vigente":
            sit = "cancelada"
        if re.search(r"Cancelamento de S[úu]mula Vinculante", obs, re.I):
            sit = "cancelada"
        if re.search(r"\(superad", texto, re.I) and sit == "vigente":
            sit = "superada"
        superada_por = []
        for tipo, num in re.findall(r"(?:revogada|cancelada|superada|substitu\w+)\s+(?:pela|pelo)\s+(S[úu]mula Vinculante|S[úu]mula|SV)\s+(\d+)", obs, re.I):
            superada_por.append(f"stf-{'sv' if 'vinc' in tipo.lower() or tipo.upper() == 'SV' else 'sumula'}-{num}")
        out.append({
            "chave": f"stf-{'sv' if vinc else 'sumula'}-{n}", "tribunal": "STF", "tipo": "sumula_vinculante" if vinc else "sumula", "numero": n,
            "processo": None, "materia": mat, "assunto": assunto(mat, texto), "enunciado": texto, "situacao": sit,
            "nota": obs if sit != "vigente" and obs else None, "efeito": "vinculante" if vinc else "persuasivo",
            "julgado_em": s.get("julgamento_data"), "url": PAGINA.format(s["id"]), "superada_por": superada_por, "relacionadas": [],
        })
    return out


def teses(docs: list[dict]) -> list[dict]:
    por_chave: dict[str, dict] = {}
    for t in docs:
        tipo_fonte = t.get("documental_tese_tipo")
        tese = limpo(t.get("documental_tese_texto"))
        if not tese:
            continue
        titulo_tema = limpo(t.get("documental_tese_tema_texto"))
        processo = re.sub(r"\s+(RG|QO|ED|AgR).*$", "", limpo(t.get("titulo")))
        contexto = f"{titulo_tema} {tese} {t.get('documental_indexacao_texto') or ''} {t.get('documental_legislacao_citada_texto') or ''}"
        mat = materia([], f"{titulo_tema} {titulo_tema} {tese}")
        if re.search(PISTA[0][1], plano(contexto)) and len(re.findall(PISTA[0][1], plano(contexto))) >= 2:
            mat = sem_trabalho(contexto)
        if not mat:
            continue
        m = re.match(r"\s*(\d+)\s*-\s*(.*)", titulo_tema)
        if tipo_fonte == "Repercussão Geral" and m:
            tipo, numero, chave = "tema_rg", m.group(1), f"stf-tema_rg-{m.group(1)}"
            enunciado = f"{m.group(2).rstrip('.')}.\nTese: {tese}"
            efeito = "precedente qualificado"
        elif tipo_fonte == "Controle Concentrado":
            tipo, numero, chave = "controle_concentrado", processo, f"stf-cc-{processo.lower().replace(' ', '-')}"
            enunciado = (f"{titulo_tema}\nTese: {tese}" if titulo_tema else tese)
            efeito = "erga omnes e vinculante"
        else:
            tipo, numero, chave = "outro", processo, f"stf-outro-{processo.lower().replace(' ', '-')}"
            enunciado = (f"{titulo_tema}\nTese: {tese}" if titulo_tema else tese)
            efeito = None
        obs = limpo(t.get("documental_observacao_texto"))
        for n in re.findall(r"cancelamento do Tema (\d+)", obs):
            CANCELADOS[n] = f"Tema cancelado ({processo}): {obs[max(0, obs.find('cancelamento do Tema') - 160):obs.find('cancelamento do Tema') + 40]}…"
        sit = "superada" if re.search(r"\b(tese superada|superad[ao] (a|o) tese|cancelad[ao] (a|o) tema)\b", plano(tese)) else "vigente"
        citados = re.findall(r"\b(RE|ARE|ADI|ADC|ADO|ADPF)\s+(\d+)", f"{obs} {t.get('documental_indexacao_texto') or ''}")
        reg = {
            "_citados": sorted({f"{c} {n}" for c, n in citados}),
            "chave": chave, "tribunal": "STF", "tipo": tipo, "numero": numero, "processo": processo, "materia": mat,
            "assunto": assunto(mat, contexto), "enunciado": enunciado, "situacao": sit, "nota": None, "efeito": efeito,
            "julgado_em": t.get("julgamento_data"), "url": PAGINA.format(t["id"]), "superada_por": [], "relacionadas": [],
        }
        antigo = por_chave.get(chave)
        # vários acórdãos do mesmo tema (embargos, readequação da tese): vale o mais recente
        if not antigo or (reg["julgado_em"] or "") > (antigo["julgado_em"] or ""):
            por_chave[chave] = reg
    for n, nota in CANCELADOS.items():
        if f"stf-tema_rg-{n}" in por_chave:
            por_chave[f"stf-tema_rg-{n}"].update(situacao="cancelada", nota=nota)
    # Teses que citam o processo-paradigma de outra tese ficam ligadas
    por_processo = {re.sub(r"\s+", " ", (d["processo"] or "")).strip(): k for k, d in por_chave.items() if d["processo"]}
    for k, d in por_chave.items():
        for c in d.pop("_citados"):
            outra = por_processo.get(c)
            if outra and outra != k and outra not in d["relacionadas"]:
                d["relacionadas"].append(outra)
    for chave, (sit, nota, por) in SUPERADAS.items():
        if chave in por_chave:
            por_chave[chave].update(situacao=sit, nota=nota, superada_por=por)
    return list(por_chave.values())


if __name__ == "__main__":
    s = sumulas(json.load(open(sys.argv[1], encoding="utf-8")))
    t = teses(json.load(open(sys.argv[2], encoding="utf-8")))
    json.dump(s + t, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
    from collections import Counter
    print(len(s), "súmulas;", len(t), "teses")
    print(Counter(d["tipo"] for d in s + t))
    print(Counter(d["materia"] for d in s + t).most_common())
    print(Counter(d["situacao"] for d in s + t))
