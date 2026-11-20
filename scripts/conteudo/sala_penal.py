"""Conteúdo completo da sala St Olave's Church (Direito Penal · Intensivo I) → public/salas/penal-intensivo-i.json

Estrutura tirada dos SLIDES (títulos numerados de cada página: 11. tema, 11.2. subitem, a) detalhe),
com a apostila como reserva quando a aula não tem slide; conceitos (termo → definição) vêm da APOSTILA.
Uso: python -I scripts/conteudo/sala_penal.py
"""
import json, logging, os, re, sqlite3, sys
from pathlib import Path

logging.disable(logging.CRITICAL)
from pypdf import PdfReader  # noqa: E402

sys.path.insert(0, str(Path(__file__).parent))
from extrair import estruturar, texto_pdf  # noqa: E402

APP = Path(os.environ["APPDATA"]) / "br.verlex.app"
CURSO = sys.argv[1] if len(sys.argv) > 1 else "Intensivo I"
SALA = sys.argv[2] if len(sys.argv) > 2 else "St Olave's Church"
MATERIA = sys.argv[3] if len(sys.argv) > 3 else "Direito Penal"
ATE = int(sys.argv[4]) if len(sys.argv) > 4 else 999  # até qual aula entra na sala
ARQ = sys.argv[5] if len(sys.argv) > 5 else "penal-" + CURSO.lower().replace(" ", "-")
SAIDA = Path(__file__).resolve().parents[2] / "public" / "salas" / (ARQ + ".json")
NUM = re.compile(r"^(\d{1,2}(?:\.\d{1,2}){0,3})\.?[)º°]?\s+(\S.{1,140})$")
LETRA = re.compile(r"^([a-h](?:\.\d)?)\)\s+(\S.{1,110})$")
RUIDO = re.compile(r"g7juridico|^www\.|^\d{1,3}$|^p[aá]gina", re.I)


def limpa(s):
    return re.sub(r"\s+", " ", s).strip(" -–—•▪✔❑:")


def estrutura_slides(caminhos):
    temas, atual, sub, vistos = [], None, None, set()
    for c in caminhos:
        try:
            r = PdfReader(str(c))
        except Exception:
            continue
        for p in r.pages:
            try:
                linhas = [limpa(l) for l in (p.extract_text() or "").splitlines()]
            except Exception:
                continue
            linhas = [l for l in linhas if l and not RUIDO.search(l)]
            for k, l in enumerate(linhas):
                m = NUM.match(l)
                if m:
                    rotulo, titulo = m.group(1), m.group(2)
                    # título quebrado em duas linhas: junta a seguinte se começar minúscula
                    if k + 1 < len(linhas) and linhas[k + 1][:1].islower() and len(titulo) < 70:
                        titulo += " " + linhas[k + 1]
                    titulo = limpa(titulo)[:140]
                    chave = (rotulo, titulo.lower()[:50])
                    if chave in vistos or len(titulo) < 3 or titulo.lower().startswith(("art", "lei ")):
                        continue
                    vistos.add(chave)
                    if "." not in rotulo:
                        atual = {"t": f"{rotulo}. {titulo}", "sub": []}; temas.append(atual); sub = None
                    else:
                        if atual is None:
                            atual = {"t": "Introdução", "sub": []}; temas.append(atual)
                        sub = {"t": f"{rotulo}. {titulo}", "sub": []}; atual["sub"].append(sub)
                    continue
                ml = LETRA.match(l)
                if ml and (sub or atual) and len(l) <= 110 and not l.endswith(","):
                    alvo = sub or atual
                    t = limpa(f"{ml.group(1)}) {ml.group(2)}")
                    if t.lower() not in {x["t"].lower() for x in alvo["sub"]}:
                        alvo["sub"].append({"t": t, "sub": []})
    return temas


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    con = sqlite3.connect(f"file:{APP / 'verlex.db'}?mode=ro", uri=True)
    aulas = con.execute(
        """SELECT i.id, i.aula, i.titulo,
                  (SELECT group_concat(a.arquivo, '|') FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'apostila'),
                  (SELECT group_concat(a.arquivo, '|') FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'slide')
           FROM itens i JOIN materias m ON m.id = i.materia_id
           WHERE m.nome = ? AND i.curso = ? AND i.aula <= ? ORDER BY i.aula""", (MATERIA, CURSO, ATE)).fetchall()
    out, total = [], 0
    for item_id, aula, titulo, aps, sls in aulas:
        aps = [APP / "pdfs" / f for f in (aps or "").split("|") if f]
        sls = [APP / "pdfs" / f for f in (sls or "").split("|") if f]
        temas = estrutura_slides(sls) if sls else []
        linhas = [l for f in aps for l in texto_pdf(f)]
        sumario, conceitos, _ = estruturar(linhas, limite=False)
        if len(temas) < 3:  # sem slide (ou slide sem numeração): usa o sumário da apostila
            temas = [{"t": s["t"], "sub": [{"t": f, "sub": []} for f in s["f"]]} for s in sumario]
        n = sum(1 + len(s["sub"]) + sum(len(x["sub"]) for x in s["sub"]) for s in temas) + len(conceitos)
        total += n
        out.append({"id": item_id, "aula": aula, "titulo": titulo, "temas": temas, "conceitos": [[c[0], c[1]] for c in conceitos]})
        print(f"Aula {aula:>2}: {len(temas):>3} temas · {n:>3} itens · {'slide' if sls and len(temas) >= 3 else 'apostila'}")
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_text(json.dumps({"sala": SALA, "materia": MATERIA, "curso": CURSO, "aulas": out}, ensure_ascii=False), encoding="utf-8")
    print(f"\n{total} itens → {SAIDA}")


if __name__ == "__main__":
    main()
