# Confere o teto do Pavilhão II em TODOS os .blend do PC e compara com o .glb gerado no bake de 01/12 (commit 6f9afad,
# não publicado), para achar o que o usuário já tinha corrigido aí e que NÃO entrou no teto do modelo novo.
# Rodar no PC, na pasta magistratura (Blender 5.3):
#   blender -b --factory-startup -P ferramentas/galeria/conferencia/conferir_teto.py
# Gera ferramentas/galeria/conferencia/RELATORIO-TETO.md (mostre ao usuário).
import bpy, bmesh, os, glob, json, time, struct, subprocess
from mathutils import Vector
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")).replace("\\", "/")
ACERVO = R + "/acervo/galerias/constitucional"
SAIDA = R + "/ferramentas/galeria/conferencia/RELATORIO-TETO.md"
CHAVES = ("teto", "apollon", "fundo", "tampa", "medalh", "relevo", "grade", "faixa", "cornija", "pintura", "sculpture",
          "liberdade", "refletor", "spot", "musa", "cativo", "fama", "zodiaco", "base", "furo", "buraco")

def furos(obj):
    """Contornos abertos (furos) da malha, sem contar a borda maior (o contorno de fora)."""
    bm = bmesh.new(); bm.from_mesh(obj.data); bm.transform(obj.matrix_world)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bord = [e for e in bm.edges if e.is_boundary]; adj = {}
    for e in bord:
        for v in e.verts: adj.setdefault(v.index, []).append(e)
    vis = set(); laços = []
    for e in bord:
        if e.index in vis: continue
        pilha = [e]; comp = []
        while pilha:
            x = pilha.pop()
            if x.index in vis: continue
            vis.add(x.index); comp.append(x)
            for v in x.verts:
                for y in adj[v.index]:
                    if y.index not in vis: pilha.append(y)
        laços.append(sum(x.calc_length() for x in comp))
    bm.free(); laços.sort(reverse=True)
    grandes = [l for l in laços[1:] if l >= 0.40]
    return len(laços[1:]), len(grandes), round(sum(laços[1:]), 2)

def nomes_glb(caminho):
    b = open(caminho, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n])
    return {x.get("name", "") for x in j.get("nodes", [])}, {m.get("name", "") for m in j.get("materials", [])}

# 1) .glb do bake de 01/12 (6f9afad) e o publicado (anterior), direto do git
ref = {}
for rot, rev in (("bake 01/12 (6f9afad)", "6f9afad"), ("publicado (anterior)", "HEAD")):
    tmp = R + f"/ferramentas/galeria/conferencia/_{rev}.glb"
    try:
        dados = subprocess.run(["git", "-C", R, "show", f"{rev}:public/galerias/constitucional-1.glb"], capture_output=True).stdout
        if dados.startswith(b"version https://git-lfs"):
            dados = subprocess.run(["git", "-C", R, "lfs", "smudge"], input=dados, capture_output=True).stdout
        open(tmp, "wb").write(dados); ref[rot] = nomes_glb(tmp)
    except Exception as e:
        ref[rot] = (set(), set()); print("sem", rot, e)

# 2) todos os .blend do acervo, do mais novo para o mais antigo
blends = sorted(glob.glob(ACERVO + "/**/*.blend", recursive=True), key=os.path.getmtime, reverse=True)
linhas = ["# Conferência do teto do Pavilhão II (gerado por conferir_teto.py)", "",
          f"Gerado em {time.strftime('%d/%m/%Y %H:%M')}. `furos` = contornos abertos na malha do teto escaneado "
          "(`portal_teto_apollon`); `grandes` = com contorno ≥ 40 cm. No .glb do bake de 01/12 eram 50 / 27.", "",
          "| .blend | modificado | objetos | furos | grandes | soma dos contornos (m) | peças de tampa/fundo |", "|---|---|---|---|---|---|---|"]
detalhes = []
bake_nos, bake_mats = ref.get("bake 01/12 (6f9afad)", (set(), set()))
for f in blends:
    try:
        bpy.ops.wm.open_mainfile(filepath=f)
    except Exception as e:
        linhas.append(f"| `{os.path.relpath(f, R)}` | — | erro ao abrir: {e} | | | | |"); continue
    objs = [o for o in bpy.data.objects if o.type == "MESH"]
    teto = bpy.data.objects.get("portal_teto_apollon")
    nf, ng, soma = furos(teto) if teto else ("—", "—", "—")
    tampas = sorted(o.name for o in objs if any(k in o.name.lower() for k in ("tampa", "fundo", "furo", "buraco", "remendo", "base_")))
    linhas.append(f"| `{os.path.relpath(f, R)}` | {time.strftime('%d/%m %H:%M', time.localtime(os.path.getmtime(f)))} | {len(objs)} | {nf} | {ng} | {soma} | {', '.join(tampas[:6]) or '—'} |")
    nomes = {o.name for o in objs}
    so_aqui = sorted(n for n in nomes - bake_nos if any(k in n.lower() for k in CHAVES))
    mods = sorted(f"{o.name}: {', '.join(m.type for m in o.modifiers)}" for o in objs if o.modifiers and any(k in o.name.lower() for k in CHAVES))
    detalhes += ["", f"## `{os.path.relpath(f, R)}`",
                 f"- Objetos do teto/cornija/obras que estão neste .blend e **não estão no .glb do bake de 01/12** ({len(so_aqui)}):",
                 "  " + (", ".join(f"`{n}`" for n in so_aqui[:120]) or "nenhum"),
                 f"- Modificadores nesses objetos: " + ("; ".join(mods[:40]) or "nenhum")]
pub_nos = ref.get("publicado (anterior)", (set(), set()))[0]
detalhes += ["", "## O que o publicado (anterior) tinha e o bake de 01/12 perdeu",
             ", ".join(f"`{n}`" for n in sorted(n for n in pub_nos - bake_nos if any(k in n.lower() for k in CHAVES))) or "nada"]
linhas += ["", "**Use como base o .blend com menos furos e mais recente** (e que tenha as peças de tampa/fundo).",
           "Antes do bake, mostre ao usuário a lista de diferenças abaixo e as fotos (regra: obra por obra, lado a lado)."] + detalhes
open(SAIDA, "w", encoding="utf-8").write("\n".join(linhas)); print("relatório:", SAIDA)
