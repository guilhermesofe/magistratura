# Monta public/adesivos/adesivos.json (banco de adesivos do Prumo, usado sem internet).
# Fontes (npm): @iconify-json/fluent-emoji-flat (Fluent Emoji, Microsoft, licença MIT) e cldr-annotations-full /
# flat-color-icons (Icons8, MIT), streamline-ultimate-color (Streamline, CC BY 4.0), game-icons (CC BY 3.0), mdi e noto (Apache 2.0), circle-flags (HatScripts, MIT), cldr-annotations-derived-full (nomes em português, Unicode). Uso: python3 scripts/adesivos.py <pasta do fluent> <pasta com as outras coleções> <annotations.json> <annotations derivadas.json>
import json, re, sys
fl, mais, *cl = sys.argv[1:]
icones = json.load(open(f"{fl}/icons.json"))["icons"]; chars = json.load(open(f"{fl}/chars.json")); meta = json.load(open(f"{fl}/metadata.json"))
nomes = {}
for a in cl:
    d = json.load(open(a)); d = d.get("annotations") or d["annotationsDerived"]
    for e, v in d["annotations"].items(): nomes[e.replace("\ufe0f", "")] = (v.get("tts", [""])[0], v.get("default", []))
char_de = {}
for cod, nome in chars.items(): char_de.setdefault(nome, "".join(chr(int(c, 16)) for c in cod.split("-")).replace("\ufe0f", ""))
grupos = {"Smileys & Emotion": "Rostos", "People & Body": "Pessoas", "Animals & Nature": "Natureza", "Food & Drink": "Comida", "Travel & Places": "Lugares", "Activities": "Atividades", "Objects": "Objetos", "Symbols": "Símbolos", "Flags": "Símbolos"}
grupo_de = {i: grupos.get(g, "Símbolos") for g, l in meta["categories"].items() for i in l}
DESTAQUES = {
 "Dinheiro": "money-bag dollar-banknote euro-banknote pound-banknote coin money-with-wings money-mouth-face credit-card receipt bank atm-sign heavy-dollar-sign currency-exchange chart-increasing chart-decreasing bar-chart gem-stone slot-machine ledger abacus shopping-cart shopping-bags",
 "Direito": "balance-scale classical-building judge man-judge woman-judge scroll memo locked-with-pen handshake police-officer police-car detective ballot-box-with-ballot page-facing-up page-with-curl clipboard bookmark-tabs books closed-book open-book fountain-pen writing-hand card-file-box file-cabinet shield chains locked unlocked key old-key prohibited no-entry warning stop-sign identification-card passport-control customs registered copyright trade-mark",
 "Empresa": "office-building factory department-store convenience-store briefcase office-worker man-office-worker woman-office-worker factory-worker construction-worker delivery-truck package label necktie busts-in-silhouette bust-in-silhouette people-hugging gear hammer-and-wrench calendar spiral-calendar telephone laptop printer light-bulb bullseye trophy crown coffin headstone derelict-house broken-chain link ship airplane",
}
itens, vistos = [], set()
def poe(i, cat):
    if i not in icones or i in vistos: return
    vistos.add(i); e = char_de.get(i, ""); n, k = nomes.get(e, ("", []))
    itens.append({"i": i, "n": n or i.replace("-", " "), "k": " ".join(dict.fromkeys(k)), "c": cat, "b": icones[i]["body"]})
for cat, l in DESTAQUES.items():
    for i in l.split():
        assert i in icones or i == "locked-with-pen", i
        poe(i, cat)
for i in icones:
    if re.search(r"-(light|medium|dark)|facing-right|middle-finger|^japanese-.*-button$", i) and i != "light-bulb": continue
    poe(i, grupo_de.get(i, "Símbolos"))
# segunda parte: figuras escolhidas, bandeiras e marcas
import importlib.util, subprocess
sp = importlib.util.spec_from_file_location("extras", "scripts/adesivos-extras.py"); ex = importlib.util.module_from_spec(sp); sp.loader.exec_module(ex)
itens += ex.lote(open("scripts/adesivos-extras.txt").read(), {"f": f"{mais}/flat-color-icons/package", "s": f"{mais}/streamline-ultimate-color/package", "g": f"{mais}/game-icons/package", "d": f"{mais}/mdi/package", "n": f"{mais}/noto/package"})
nomes_paises = json.loads(subprocess.check_output(["node", "-e", """const d=new Intl.DisplayNames(['pt-BR'],{type:'region',fallback:'none'}),r={};const A='abcdefghijklmnopqrstuvwxyz';
for(const a of A)for(const b of A){const n=d.of((a+b).toUpperCase());if(n)r[a+b]=n}console.log(JSON.stringify(r))"""]))
nomes_paises.update({"united-nations": "ONU, Nações Unidas", "european-union": "União Europeia", "gb-eng": "Inglaterra", "gb-sct": "Escócia", "gb-wls": "País de Gales"}); nomes_paises.pop("eu", 0); nomes_paises.pop("un", 0)
for velho in "uk su dd yu zr tp bu fx nt cs an ac ta ic ea dg cp eu un ez xk xa xb zz qo".split():
    if velho not in ("xk",): nomes_paises.pop(velho, None)
itens += ex.bandeiras(f"{mais}/circle-flags/package", nomes_paises); itens += ex.marcas()
# adesivos de palavras (desenhados aqui)
palavras = [("REGRA", "#1f7a4d"), ("EXCEÇÃO", "#c0392b"), ("ATENÇÃO", "#d35400"), ("PEGADINHA", "#8e44ad"), ("CAI NA PROVA", "#b7950b"), ("REVISAR", "#2e86c1"), ("DECORAR", "#c2185b"), ("STF", "#1f3a93"), ("STJ", "#00695c"),
  ("SÚMULA", "#6d4c41"), ("LEI", "#37474f"), ("PRAZO", "#d35400"), ("CABE", "#1f7a4d"), ("NÃO CABE", "#c0392b"), ("VÁLIDO", "#1f7a4d"), ("NULO", "#c0392b"), ("ANULÁVEL", "#d35400"), ("VEDADO", "#c0392b"), ("OBRIGATÓRIO", "#1f3a93"), ("FACULTATIVO", "#2e86c1"),
  ("SÓCIO", "#00838f"), ("LTDA", "#00838f"), ("S/A", "#00838f"), ("CNPJ", "#37474f"), ("LUCRO", "#1f7a4d"), ("PREJUÍZO", "#c0392b"), ("FALÊNCIA", "#4a148c"), ("R$", "#1f7a4d")] + [(t, cor) for cor, l in ex.PALAVRAS.items() for t in l.split("|")]
for t, cor in palavras:
    w = round(len(t) * 11.5 + 18)
    itens.append({"i": "palavra-" + re.sub(r"\W+", "-", t.lower()), "n": t, "k": "palavra texto", "c": "Palavras", "w": w, "h": 32,
      "b": f'<rect x="1" y="3" width="{w-2}" height="26" rx="6" fill="{cor}"/><text x="{w/2}" y="22.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="17" textLength="{w-18}" lengthAdjust="spacingAndGlyphs" fill="#fff">{t}</text>'})
# aba "Matérias": figuras do banco e palavras de cada matéria (campo m)
sp = importlib.util.spec_from_file_location("materias", "scripts/adesivos-materias.py"); mt = importlib.util.module_from_spec(sp); sp.loader.exec_module(mt)
por_id = {x["i"]: x for x in itens}; pid = lambda t: "palavra-" + re.sub(r"\W+", "-", t.lower()); faltam = []
def palavra(t, cor):
    w = round(len(t) * 11.5 + 18); x = {"i": pid(t), "n": t, "k": "palavra texto", "c": "Palavras", "w": w, "h": 32,
      "b": f'<rect x="1" y="3" width="{w-2}" height="26" rx="6" fill="{cor}"/><text x="{w/2}" y="22.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="17" textLength="{w-18}" lengthAdjust="spacingAndGlyphs" fill="#fff">{t}</text>'}
    itens.append(x); por_id[x["i"]] = x
def marca(i, area):
    if i not in por_id: faltam.append((area, i)); return
    m = por_id[i].setdefault("m", []); area in m or m.append(area)
for area, (cor, figs, pals) in mt.MATERIAS.items():
    for i in figs.split(): marca(i, area)
    for t in pals.split("|"):
        if pid(t) not in por_id: palavra(t, cor)
        marca(pid(t), area)
for x in itens:
    if x["c"] == "Empresa": marca(x["i"], "Empresarial")
for t in mt.EMPRESARIAL.split("|"): marca(pid(t), "Empresarial")
assert not faltam, faltam
assert len({x["i"] for x in itens}) == len(itens), "adesivo repetido"
sp = importlib.util.spec_from_file_location("limpeza", "scripts/adesivos-limpeza.py"); lp = importlib.util.module_from_spec(sp); sp.loader.exec_module(lp); lp.limpar(itens)
json.dump(itens, open("public/adesivos/adesivos.json", "w"), ensure_ascii=False, separators=(",", ":"))
from collections import Counter
print(len(itens), Counter(x["c"] for x in itens)); print("sem nome em português:", [x["i"] for x in itens if x["n"] == x["i"].replace("-", " ") and " " in x["n"]][:60])
