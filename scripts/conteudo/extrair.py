"""Lê as apostilas da biblioteca do VerLex e gera public/verlex-conteudo.json para os jogos.

Para cada aula (matéria · curso · aula): o sumário (títulos e subtítulos, que viram cômodos e móveis
do palácio), os conceitos (termo → definição, que viram cartas) e os dispositivos de lei citados
(que viram lacunas). Tudo vem literalmente do texto das apostilas, para não haver erro de conteúdo.

Uso: python -I scripts/conteudo/extrair.py
"""
import json, logging, os, re, sqlite3, sys
from pathlib import Path

logging.disable(logging.CRITICAL)
from pypdf import PdfReader  # noqa: E402

APP = Path(os.environ["APPDATA"]) / "br.verlex.app"
SAIDA = Path(__file__).resolve().parents[2] / "public" / "verlex-conteudo.json"
MARCAS = "▪•✔❑➢◦●○■□►▸-–—*"

RUIDO = re.compile(r"www\.|g7juridico|^\d+\s*$|^p[aá]gina|^bloco\s+\w+$|^roteiro de aula|^sum[aá]rio", re.I)
TITULO_NUM = re.compile(r"^(\d{1,2}(?:\.\d{1,2}){0,3})[.)º°]?\s+(\S.{2,110})$")
TITULO_LETRA = re.compile(r"^([A-H])[.)]\s+(\S.{2,90})$")
CONCEITO = re.compile(r"^[" + re.escape(MARCAS) + r"\s]*(?:[a-z]\)\s*)?([A-ZÀ-Úa-zà-ú][^:;.?!]{2,60}?)\s*(?::|\s[-–—]\s)\s*(.{25,320})$")
ARTIGO = re.compile(r"((?:CF|CP|CPP|CPC|CC|CTN|CDC|ECA|CLT|LINDB|LRF|Lei[^,]{0,25})?,?\s*[Aa]rt\.\s*\d+[º°]?(?:-[A-Z])?[^\n]{0,30}?)[.:]\s*[“\"]?([A-ZÀ-Ú][^“”\"]{40,420}?[.;])", re.S)
NAO_TERMO = re.compile(r"^(exemplo|ex|obs|observa[cç][aã]o|aten[cç][aã]o|cuidado|importante|nota|fonte|stf|stj|tema|art|cf|cp|cpp|cpc|cc|lei|sim|n[aã]o|professor|resposta|quest[aã]o|cespe|fgv|vunesp|fcc)\b", re.I)


QUESTAO = re.compile(r"assinale|alternativa|gabarito|quest[aã]o|banca|cespe|cebraspe|fgv|vunesp|fcc|consulplan|promotor de justi[cç]a substituto|juiz substituto|procurador d|defensor p[uú]blico|delegado|analista|\(certo\)|\(errado\)|item correto|julgue", re.I)
CONECTIVO = re.compile(r"^(nesse|nessa|neste|nesta|no|na|nos|nas|em|para|conforme|segundo|ademais|assim|logo|portanto|ou seja|isto [eé]|por isso|dess[ae]|al[eé]m|como|quando|se|mas|contudo|todavia|entretanto|o |a |os |as |um |uma |dois|tr[eê]s|ex\.?)", re.I)
GENERICO = re.compile(r"^(defini[cç][aã]o|conceito|esp[eé]cies|hip[oó]tese|regra( geral)?|requisitos?|efeitos?|natureza jur[ií]dica|fundamento|finalidade|objetivo|classifica[cç][aã]o|caracter[ií]sticas?|exce[cç][aã]o|modalidades?|prazo|sujeitos?|legitimidade|compet[eê]ncia|consequ[eê]ncias?|cabimento|previs[aã]o legal|momento|pol[eê]mica|correlato|observa[cç][aã]o|aten[cç][aã]o|dica|resumo|regra|posi[cç][aã]o|entendimento)$", re.I)


def limpar(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip(" " + MARCAS)


def texto_pdf(caminho: Path) -> list[str]:
    try:
        r = PdfReader(str(caminho))
    except Exception:
        return []
    linhas = []
    for p in r.pages:
        try:
            t = p.extract_text() or ""
        except Exception:
            continue
        linhas += [l.rstrip() for l in t.splitlines()]
    return linhas


def eh_caixa_alta(l: str) -> bool:
    letras = [c for c in l if c.isalpha()]
    return 4 <= len(l) <= 80 and len(letras) >= 4 and sum(c.isupper() for c in letras) / len(letras) > 0.85


def estruturar(linhas: list[str], limite=True):
    sumario: list[dict] = []
    conceitos: list[list[str]] = []
    vistos_t, vistos_c = set(), set()
    atual = None
    corpo = []
    # junta linhas quebradas (conceitos e artigos atravessam linhas)
    for bruta in linhas:
        l = limpar(bruta)
        if not l or RUIDO.search(l):
            continue
        corpo.append(l)
    for i, l in enumerate(corpo):
        m = TITULO_NUM.match(l) or TITULO_LETRA.match(l)
        nivel = None
        if m and not l.endswith((",", ";")) and len(l) < 120:
            rotulo = m.group(1)
            nivel = 1 if (rotulo.isdigit() and "." not in rotulo) else 2
            titulo = limpar(m.group(2))
        elif eh_caixa_alta(l) and not l.lower().startswith(("art", "cf,", "cp,")):
            nivel = 1
            titulo = l.title() if l.isupper() else l
        if nivel and i < 12:
            continue  # capa: curso, professor, matéria e número da aula
        if nivel:
            chave = titulo.lower()[:60]
            if chave in vistos_t or len(titulo) < 4:
                continue
            vistos_t.add(chave)
            if nivel == 1 or atual is None:
                atual = {"t": titulo, "f": []}
                sumario.append(atual)
            elif len(atual["f"]) < 14:
                atual["f"].append(titulo)
            continue
        # conceito: junta com a linha seguinte se a definição parecer cortada
        mc = CONCEITO.match(l)
        if mc:
            termo, defin = limpar(mc.group(1)), limpar(mc.group(2))
            if i + 1 < len(corpo) and not defin.endswith((".", ";")) and not TITULO_NUM.match(corpo[i + 1]) and not CONCEITO.match(corpo[i + 1]):
                defin = (defin + " " + corpo[i + 1])[:340]
            if re.fullmatch(r"[IVXLC]+|[a-z]|\d+", termo):
                continue
            # jurisprudência só entra pelo catálogo (onde se sabe o que é vigente), nunca pelo texto da apostila
            if re.match(r"(?i)(s[uú]mula|tema|informativo|enunciado|stf|stj|re |resp|adi|adpf|hc )", termo):
                continue
            if not termo[0].isupper() or len(termo.split()) > 6 or CONECTIVO.match(termo) or re.search(r"\s(não|é|há|são|foi|deve|pode)\s", " " + termo + " "):
                continue
            if NAO_TERMO.match(termo) or QUESTAO.search(termo + " " + defin) or re.search(r"(19|20)\d\d", termo) or re.fullmatch(r"[A-Z0-9 /.-]{2,14}", termo):
                continue
            if GENERICO.match(termo) and atual and len(atual["t"]) <= 60:
                termo = f"{atual['t']}: {termo.lower()}"
            if NAO_TERMO.match(termo) or len(termo.split()) > 12 or termo.lower() in vistos_c:
                continue
            vistos_c.add(termo.lower())
            conceitos.append([termo, defin, atual["t"] if atual else ""])
    # artigos de lei transcritos
    texto = " ".join(corpo)
    leis, vistos_l = [], set()
    for m in ARTIGO.finditer(texto):
        ref, corpo_art = limpar(m.group(1)), limpar(m.group(2))
        k = corpo_art[:50]
        if k in vistos_l:
            continue
        vistos_l.add(k)
        leis.append([ref, corpo_art])
    return (sumario[:40], conceitos[:80], leis[:40]) if limite else (sumario, conceitos, leis)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    con = sqlite3.connect(f"file:{APP / 'verlex.db'}?mode=ro", uri=True)
    aulas = con.execute(
        """SELECT i.id, m.nome, i.curso, i.aula, i.titulo,
                  (SELECT group_concat(a.arquivo, '|') FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'apostila') AS aps,
                  (SELECT group_concat(a.arquivo, '|') FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'slide') AS sls
           FROM itens i JOIN materias m ON m.id = i.materia_id WHERE i.aula IS NOT NULL ORDER BY m.nome, i.curso, i.aula""").fetchall()
    saida, sem = {}, []
    for _id, materia, curso, aula, titulo, aps, sls in aulas:
        fontes = (aps or "").split("|") if aps else []
        origem = "apostila"
        if not fontes and sls:  # sem apostila, o slide é a fonte (marcado como tal)
            fontes, origem = sls.split("|"), "slide"
        linhas = []
        for f in fontes:
            linhas += texto_pdf(APP / "pdfs" / f)
        if not linhas:
            sem.append(f"{materia} · {curso} · {aula}")
            continue
        sumario, conceitos, leis = estruturar(linhas)
        saida[f"{materia}|{curso}|{aula}"] = {"titulo": titulo, "origem": origem, "sumario": sumario, "conceitos": conceitos, "leis": leis}
        print(f"{materia[:22]:22} {curso[:18]:18} {aula:>2}  sumário {len(sumario):>2}  conceitos {len(conceitos):>2}  leis {len(leis):>2}  ({origem})")
    SAIDA.write_text(json.dumps({"tipo": "verlex-conteudo", "aulas": saida}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"\n{len(saida)} aulas → {SAIDA} ({SAIDA.stat().st_size // 1024} KB). Sem texto: {len(sem)}")
    for s in sem:
        print("  sem texto:", s)


if __name__ == "__main__":
    main()
