"""Monta o pacote verlex-questoes-*.json com as provas objetivas de juiz da FGV.

Uso: python3 montar.py PASTA_DOS_PDFS SAIDA.json
A pasta tem uma subpasta por concurso (nome = chave de CONCURSOS), com os PDFs baixados
da página do concurso em conhecimento.fgv.br.

Regras:
- Vale o gabarito DEFINITIVO (pós-recursos). Sem definitivo publicado, a prova fica de fora.
- Questão anulada entra com `anulada: true` e sem gabarito (não conta nas baterias).
- Se o definitivo difere do preliminar, a questão leva `gabarito_preliminar` (gabarito alterado).
"""
import json, re, sys
from pathlib import Path
from ler_fgv import gabarito, questoes, texto_em_colunas
from classificar import CHAVES, materias_do_cabecalho, classificar_prova, sem_acento, tema

# chave: (rótulo da prova, ano, arquivo da prova tipo 1, gabarito definitivo, gabarito preliminar)
CONCURSOS = {
    "enam": ("ENAM 2024.1", 2024, "magistraturacns001-tipo-1.pdf", "comunicado-com-gabarito_definitivo-aposanulacao.pdf", "enam-20241-gabaritos-para-publicacao_1das84as165as.pdf"),
    "enam-r": ("ENAM 2024.1 (reaplicação)", 2024, "magistraturacns001-tipo-1_0.pdf", "enam2024r_gabarito_definitivo.pdf", "enam-20241-gabaritos-para-publicacao-v20240519_dsa41c.pdf"),
    "enam2": ("ENAM 2024.2", 2024, "magistraturacns001-tipo-1_1.pdf", "enam202402_recursos_gabarito_definitivo_0.pdf", "enam20242-gabaritos-para-publicacaodpndsa645d1as3.pdf"),
    "enam3": ("ENAM 2025.1", 2025, "magistraturacns001-tipo-1_2.pdf", "gabarito-definitivo-enam-2025.1_v2.pdf", "enam-20251-gabaritos-para-publicacaosssas51c3.pdf"),
    "enam4": ("ENAM 2025.2", 2025, "magistraturacns001-tipo-1_3.pdf", "gabarito-definitivo-v2.pdf", "enam-20252-gabaritos-para-publicacao-v20251028.pdf"),
    "enam5": ("ENAM 2026.1", 2026, "magistratura-cns001-tipo-1.pdf", "enam-exame-nacional-de-magistratura-2026.1.pdf", "enam20261-gabaritos-para-publicacao-v20260610.pdf"),
    "tjap21": ("TJAP 2022 · Juiz de Direito", 2022, "juiz_de_direito_substitutojuizsubst_tipo_1_-_revisada.pdf", "tjap2022_gabarito_definitivo.pdf", "tjap2022_gabarito_preliminar.pdf"),
    "tjce25": ("TJCE 2025 · Juiz", 2025, "juiz-substituto-cns001-tipo-1.pdf", "gabarito-definitivo.pdf", "gabarito-preliminar-002.pdf"),
    "tjes23": ("TJES 2023 · Juiz", 2023, "juiz-substitutojuizsubstituto-tipo-1.pdf", "tjes2023_gabarito_definitivo.pdf", "tj-es-2023-juiz-substituto-gabaritos-para-publicacao.pdf"),
    "tjgo2023": ("TJGO 2023 · Juiz", 2023, "tjgo-2023-juiz-substitutojuizsubstituto-tipo-1.pdf", "tjgo2023_gabaritodefinitivo_20240131-002.pdf", "tjgo-2023-juiz-substituto-gabaritos-para-publicacao.pdf"),
    "tjgo2025": ("TJGO 2025 · Juiz", 2025, "juiz-substituto-j-sub-tipo-1.pdf", "tjgo-juiz-substituto-gabarito-definitivo.pdf", "tjgo-gabaritos-para-publicacao.pdf"),
    "tjmtjuiz24": ("TJMT 2024 · Juiz", 2024, "juiz-substituto-tjmtobjjz-subst-mt-tipo-1.pdf", "tjmt_juizsub_gabarito_definitivo.pdf", "tj-mt-gabaritos-para-publicacao.pdf"),
    "tjpe22": ("TJPE 2022 · Juiz", 2022, "juiz_substitutoj-subs_tipo_1.pdf", "tjpe2022_gabarito_definitivo_alterado.pdf", "tjpe2022_gabarito_preliminar.pdf"),
    "tjpe24": ("TJPE 2024 · Juiz", 2024, "juiz-substituto-tjpeobj01jz-subst-pe-tipo-1.pdf", "gabarito_definitivo_tjpe.pdf", "gabaritos-tjpe-para-publicacao_sdasdsax.pdf"),
    "tjpr2023": ("TJPR 2023 · Juiz", 2023, "tjpr-2023-juiz-substitutojuizsubstituto-tipo-1.pdf", "19-edital-no-019-2023-gabarito-oficial-assinado74616.pdf", "tjpr-2023-juiz-substituto-gabaritos-para-publicacao_dasddadc.pdf"),
    "tjpr25": ("TJPR 2025 · Juiz", 2025, "juiz-substituto-cns001-tipo-1_0.pdf", "edital-gabarito-definitivo.pdf", "edital-no-027-2025-gabarito-preliminar.pdf"),
    "tjsc2023": ("TJSC 2023 · Juiz", 2023, "tjsc-2023-juiz-substitutojuizsubstituto-tipo-1.pdf", "tjscjuiz2024_gabarito_definitivo_20240321.pdf", "tjsc-2023-juiz-substituto-gabaritos-para-publicacao.pdf"),
    "tjscjuiz22": ("TJSC 2022 · Juiz", 2022, "juiz_substituto_juz-sub_tipo_1.pdf", "tjsc2022juiz_gabarito_definitivo.pdf", "tjsc2022juiz_gabarito_preliminar.pdf"),
    "tjscjuiz24": ("TJSC 2024 · Juiz", 2024, "juiz-substitutojz-subst-tipo-1.pdf", "tjscjuizsub2024_gabarito_definitivov2.pdf", "tj-sc-gabaritos-para-publicacao_dfsanlavnla1.pdf"),
    "tjscjuiz25": ("TJSC 2025 · Juiz", 2025, "juiz-substitutojuizsubstituto-tipo-1_0.pdf", "gabarito-definitivo-prova-objetiva-seletiva-ed.-11-2025-magistratura-tjsc.pdf", "tj-sc-2025-gabaritos-para-publicacao.pdf"),
    "tjse24": ("TJSE 2024 · Juiz", 2024, "juiz-substitutotjse-jsub-tipo-1.pdf", "tj-se-gabaritos-definitivo.pdf", "tj-se-juiz-24-gabarito-preliminar.pdf"),
    "tjto25": ("TJTO 2025 · Juiz", 2025, "tjto-t1.pdf", "gabarito-definitivo-tj-to.pdf", "tj-to-gabaritos-para-publicacao_fsd1v3sd5.pdf"),
    "trf1": ("TRF1 2023 · Juiz Federal", 2023, "trf1-juiz-federal-substitutojsub-tipo-1.pdf", "trf12023_gabarito_definitivo.pdf", "trf1-gabaritos-para-publicacao_1-0_1-0.pdf"),
    "trf1juiz25": ("TRF1 2025 · Juiz Federal", 2025, "trf1-t1.pdf", "trf1_gabarito_definitivo.pdf", "trf1-gabaritos-para-publicacao.pdf"),
    "trf2juiz": ("TRF2 2026 · Juiz Federal", 2026, "juiz-federal-substituto-da-2a-regiao-cns100-tipo-1.pdf", "gabarito-definitivo-trf2-juiz-substituto-v2.pdf", "trf22026-gabaritos-para-publicacao.pdf"),
    "trf6": ("TRF6 2025 · Juiz Federal", 2025, "trf6-jf-t1.pdf", "trf6-juiz-substituto-gabarito-definitivo-v3-1.pdf", "trf6-juiz-substituto-gabarito-preliminar.pdf"),
}


def sequencia_de_materias(pdf: Path) -> list[str]:
    """Matérias na ordem do caderno, pelos cabeçalhos ("Bloco I: ...") ou por títulos soltos de matéria."""
    linhas = texto_em_colunas(pdf).splitlines()
    seq: list[str] = []
    for i, l in enumerate(linhas):
        s = l.strip()
        if re.match(r"(?i)bloco\s+[ivx]+", s):
            cab = " ".join(x.strip() for x in linhas[i:i + 6] if not re.fullmatch(r"\d+", x.strip()))
            seq += [m for m in materias_do_cabecalho(cab) if m not in seq]
        elif 8 < len(s) < 60 and re.fullmatch(r"(?i)(direito|direitos|no[çc][õo]es|forma[çc][ãa]o)[^.;:,]*", s):
            seq += [m for m in materias_do_cabecalho(s) if m not in seq]
    return seq


def pelos_titulos(qs: list[dict], mats: list[str]) -> list[str]:
    """Quando o caderno traz o título de cada matéria antes da primeira questão dela, o título manda:
    da questão marcada até o próximo título, tudo é daquela matéria (o palpite por palavras só vale sem títulos)."""
    marcas = [(i, materias_do_cabecalho(q["titulo"])) for i, q in enumerate(qs) if q.get("titulo")]
    marcas = [(i, m[0]) for i, m in marcas if len(m) == 1]
    if len(marcas) < 3:
        return mats
    # títulos de bloco (várias matérias) não servem: só vale se nenhum trecho ficar grande demais
    if any((marcas[k + 1][0] if k + 1 < len(marcas) else len(qs)) - i > 20 for k, (i, _) in enumerate(marcas)):
        return mats
    out = list(mats)
    for k, (i, materia) in enumerate(marcas):
        fim = marcas[k + 1][0] if k + 1 < len(marcas) else len(qs)
        for j in range(i, fim):
            out[j] = materia
    return out


# Cebraspe: (rótulo, ano, prova, gabarito definitivo, justificativas de recursos)
CEBRASPE = {
    "TJ_BA_18_JUIZ": ("TJBA 2019 · Juiz", 2019, "MATRIZ_428_TJBA001_PAG_19.PDF", "GAB_DEFINITIVO_MATRIZ_428_TJ_BA001.PDF", "TJ_BA_18_JUSTIFICATIVAS_ALTERAO_E_MANUTENO_DE_GAB.PDF"),
    "TJ_CE_18_JUIZ": ("TJCE 2018 · Juiz", 2018, "389_TJCE001.PDF", "GAB_DEFINITIVO_389_TJCE001.PDF", "TJ_CE_18_JUIZ_JUSTIFICATIVAS_DE_ALTERA____ES_DE_GABARITO.PDF"),
    "TJ_PA_19_JUIZ": ("TJPA 2019 · Juiz", 2019, "MATRIZ_510_TJPA001_PAG_17.PDF", "GAB_DEFINITIVO_MATRIZ_510_TJPA001_PAG_17.PDF", "TJ_PA_JUIZ_JUSTIFICATIVAS_DE_ALTERAES_DE_GABARITO.PDF"),
    "TJ_PR_18_JUIZ": ("TJPR 2019 · Juiz", 2019, "MATRIZ_445_TJPR001_PAG_14.PDF", "GAB_DEFINITIVO_MATRIZ_445_TJPR001.PDF", "TJ_PR_18_JUSTIFICATIVAS_DE_ALTERAO_DE_GABARITO.PDF"),
    "TJ_SC_19_JUIZ": ("TJSC 2019 · Juiz", 2019, "MATRIZ_450_TJSC001_PAG_20.PDF", "GAB_DEFINITIVO_MATRIZ_450_TJSC001_PAG_20.PDF", "TJ_SC_19_JUSTIFICATIVAS_DE_ALTERAO_DE_GABARITO_V_2.PDF"),
    "TJDFT_22_JUIZ": ("TJDFT 2023 · Juiz", 2023, "790_TJDFT_001_01.PDF", "GAB_DEFINITIVO_790_TJDFT_001_01.PDF", "TJDFT_JUIZ_22_JUSTIFICATIVAS_DE_MANUTENO_E_ALTERAO_DE_GABARITO.PDF"),
    "TJ_PR_16_JUIZ": ("TJPR 2017 · Juiz", 2017, "301_TJPR_001_01.pdf", "Gab_Definitivo_301_TJPR_001_01.PDF", "TJ_PR_16_JUIZ_JUSTIFICATIVAS_REFERENTE___S_QUEST__ES_ANULADAS_DA_PROVA_OBJETIVA_SELETIVA.PDF"),
    "TRF5_17_JUIZ": ("TRF5 2017 · Juiz Federal", 2017, "350_TRF5_001_01.pdf", "Gab_Definitivo_350_TRF5_001_01.pdf", "TRF5_17_JUIZ_JUSTIFICATIVAS_DE_ALTERA____ES_DE_GABARITO.PDF"),
    "TJ_MA_22_JUIZ": ("TJMA 2023 · Juiz", 2023, "694_TJMA_001_01.PDF", "GAB_DEFINITIVO_694_TJMA_001_01.PDF", "JUSTIFICATIVAS_ALTERAO_MANUTENO_VF.PDF"),
}


SEQ_CNJ = ["Direito Civil", "Direito Processual Civil", "Direito do Consumidor", "Direito da Criança e do Adolescente",
           "Direito Penal", "Direito Processual Penal", "Direito Constitucional", "Direito Eleitoral",
           "Direito Empresarial", "Direito Tributário", "Direito Ambiental", "Direito Administrativo",
           "Formação Humanística", "Direitos Humanos"]


# Juiz federal (Resolução CNJ 75/2009): Bloco I, II e III da Justiça Federal
SEQ_TRF = ["Direito Constitucional", "Direito Previdenciário", "Direito Penal", "Direito Processual Penal", "Direito do Consumidor",
           "Direito Civil", "Direito Processual Civil", "Direito Empresarial", "Direito Tributário",
           "Direito Administrativo", "Direito Ambiental", "Direito Internacional", "Formação Humanística", "Direitos Humanos"]


def registro(banca, chave, rotulo, ano, q, materia, definitivo, preliminar, comentario=""):
    anulada = definitivo == "*"
    alterada = bool(preliminar and definitivo and not anulada and preliminar not in ("*", definitivo))
    texto = q["enunciado"] + " " + " ".join(q["alternativas"].values())
    return {
        "id": f"{banca.lower()}-{chave.lower()}-{q['numero']:03d}",
        "prova": rotulo, "banca": banca, "ano": ano, "numero": q["numero"],
        "materia": materia, "tema": tema(texto, materia),
        "enunciado": q["enunciado"], "alternativas": q["alternativas"],
        "gabarito": None if anulada or not definitivo else definitivo,
        "anulada": anulada, "gabarito_preliminar": preliminar if alterada else None,
        "comentario": comentario, "aulas": [],
    }


def montar(pasta_fgv: Path, pasta_cebraspe: Path | None = None) -> dict:
    saida, resumo = [], []

    def fechar(rotulo, regs):
        saida.extend(regs)
        resumo.append(f"{rotulo}: {len(regs)} questões, {sum(r['anulada'] for r in regs)} anuladas, "
                      f"{sum(bool(r['gabarito_preliminar']) for r in regs)} com gabarito alterado, {sum(bool(r['comentario']) for r in regs)} com justificativa da banca")

    for chave, (rotulo, ano, prova, gdef, gpre) in CONCURSOS.items():
        dir_ = pasta_fgv / ("enam" if chave.startswith("enam") else chave)
        pdf = dir_ / prova
        if not pdf.exists() or not (dir_ / gdef).exists():
            resumo.append(f"{rotulo}: sem prova ou sem gabarito definitivo — fora")
            continue
        qs = questoes(pdf)
        g = gabarito(dir_ / gdef)
        gp = gabarito(dir_ / gpre) if (dir_ / gpre).exists() else {}
        if len(g) < len(qs) * 0.9:
            resumo.append(f"{rotulo}: gabarito definitivo ilegível — fora")
            continue
        mats = classificar_prova(qs, sequencia_de_materias(pdf))
        mats = pelos_titulos(qs, mats)
        fechar(rotulo, [registro("FGV", chave, rotulo, ano, q, m, g.get(q["numero"]), gp.get(q["numero"])) for q, m in zip(qs, mats)])

    if pasta_cebraspe:
        import ler_cebraspe as cb
        for chave, (rotulo, ano, prova, gdef, just) in CEBRASPE.items():
            dir_ = pasta_cebraspe / chave
            if not (dir_ / prova).exists() or not (dir_ / gdef).exists():
                resumo.append(f"{rotulo}: sem prova ou sem gabarito definitivo — fora")
                continue
            qs = cb.questoes(dir_ / prova)
            g = cb.gabarito(dir_ / gdef)
            j = cb.justificativas(dir_ / just) if (dir_ / just).exists() else {}
            # o caderno do Cebraspe não lista as matérias: vale a ordem dos blocos da Resolução CNJ 75/2009
            mats = classificar_prova(qs, sequencia_de_materias(dir_ / prova) or (SEQ_TRF if chave.startswith("TRF") else SEQ_CNJ))
            regs = []
            for q, m in zip(qs, mats):
                info = j.get(q["numero"], {})
                coment = f"Justificativa da banca ({info['situacao']}): {info['texto']}" if info.get("texto") else ""
                regs.append(registro("Cebraspe", chave, rotulo, ano, q, m, g.get(q["numero"]), info.get("preliminar"), coment))
            fechar(rotulo, regs)

    return {"tipo": "verlex-questoes", "fonte": "Provas e gabaritos definitivos oficiais (FGV e Cebraspe)",
            "questoes": saida, "incidencia": [], "resumo": resumo}


if __name__ == "__main__":
    # montar.py PASTA_FGV [PASTA_CEBRASPE] SAIDA.json
    pacote = montar(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 3 else None)
    import comentar
    print(comentar.aplicar(pacote), "comentários VerLex aplicados")
    Path(sys.argv[-1]).write_text(json.dumps(pacote, ensure_ascii=False), encoding="utf-8")
    print("\n".join(pacote["resumo"]))
    print(len(pacote["questoes"]), "questões")
