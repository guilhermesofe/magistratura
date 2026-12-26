"""Esfera "sentido subjetivo" (usuário, 26/12): um homem em meditação e a alma que sobe dele. Corpo genérico e liso, de estátua: sem roupa, rosto sereno de estátua, sem ser pessoa nenhuma.
Base: MakeHuman (malha, alvos, esqueleto e pesos em CC0, https://github.com/makehumancommunity/makehuman). Precisa de numpy e bpy (pip install bpy).
uso: python3 scripts/corpo.py <makehuman/makehuman/data> <saida.glb> [foto.png]"""
import json, sys
import numpy as np, bpy
D, SAIDA = sys.argv[1], sys.argv[2]; FOTO = sys.argv[3] if len(sys.argv) > 3 else None

V, F, grupo = [], [], ""
for l in open(f"{D}/3dobjs/base.obj"):
    p = l.split()
    if not p: continue
    if p[0] == "v": V.append([float(x) for x in p[1:4]])
    elif p[0] == "g": grupo = p[1]
    elif p[0] == "f" and grupo in ("body", "helper-l-eye", "helper-r-eye"): F.append([int(x.split("/")[0]) - 1 for x in p[1:]])
V = np.array(V)
def alvo(nome, k):
    for l in open(f"{D}/targets/{nome}.target"):
        p = l.split()
        if len(p) == 4 and p[0] != "#": V[int(p[0])] += k * np.array([float(x) for x in p[1:]])
for r in ("caucasian", "african", "asian"): alvo(f"macrodetails/{r}-male-young", 1 / 3)
alvo("macrodetails/universal-male-young-averagemuscle-averageweight", 0.6); alvo("macrodetails/universal-male-young-maxmuscle-averageweight", 0.4)
alvo("macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions", 0.8)
for r in ("caucasian", "african", "asian"):
    for o in ("eye-left-closure", "eye-right-closure"): alvo(f"expression/units/{r}/{o}", 1 / 3) # olhos fechados
V *= 0.1 # metros

esq = json.load(open(f"{D}/rigs/default.mhskel")); J = {k: V[i].mean(0) for k, i in esq["joints"].items()}; ossos = esq["bones"]
pesos = json.load(open(f"{D}/rigs/default_weights.mhw"))["weights"]
nomes = list(ossos); W = np.zeros((len(V), len(nomes)), np.float32)
for i, n in enumerate(nomes):
    for v, w in pesos.get(n, []): W[v, i] = w
N0 = len(V); W /= np.maximum(W.sum(1, keepdims=True), 1e-6)

# ——— pele de estátua: traços suaves, e um cabelo curto esculpido (só um volume liso) ———
viz = [set() for _ in V]
for f in F:
    for a, b in zip(f, f[1:] + f[:1]): viz[a].add(b); viz[b].add(a)
usados = np.array(sorted({i for f in F for i in f})); ida, volta = [], []
for i in usados:
    for j in viz[i]: ida.append(i); volta.append(j)
ida, volta = np.array(ida), np.array(volta); grau = np.bincount(ida, minlength=len(V)).clip(1)
def alisa(m, vezes):
    for _ in range(vezes):
        s = np.stack([np.bincount(ida, V[volta, k], N0) for k in range(3)], 1) / grau[:, None]; q = usados[usados < N0]; V[q] += (m[:N0, None] * (s - V[:N0]))[q]
topo = V[usados, 1].max(); ch = J["head____head"]; suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
cab = V[:, 1] > topo - 0.30
alisa(np.full(len(V), 0.3) * ~cab, 3); alisa(np.full(len(V), 0.3) * cab, 1)
N = np.zeros_like(V)
for f in F:
    n = np.cross(V[f[2]] - V[f[0]], V[f[-1]] - V[f[1]]); N[f] += n
N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
alto = topo - V[:, 1]; z = V[:, 2] - ch[2]; ax = np.abs(V[:, 0])
linha = np.interp(z, [-0.10, -0.03, 0.015, 0.055, 0.075, 0.13], [0.200, 0.180, 0.105, 0.088, 0.058, 0.046]) # até onde desce o cabelo: nuca, atrás da orelha, costeleta, testa
fora = np.einsum("ij,ij->i", N, V - np.array([0, topo - 0.10, ch[2] + 0.02])) > 0.03 # só a pele de fora da cabeça
fio = suave(-0.004, 0.012, linha - alto) * cab * fora; V += N * (0.0095 * fio)[:, None]

# ——— poses: cada osso aponta para onde se manda (x: esquerda dele, y: cima, z: frente); quem não é citado acompanha o pai ———
def gira(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v, c = np.cross(a, b), a @ b
    if c < -0.9999: return np.diag([1.0, -1, -1])
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def eixo(e, g):
    e = np.array(e, float) / np.linalg.norm(e); g = np.radians(g); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); return np.eye(3) + np.sin(g) * K + (1 - np.cos(g)) * K @ K
def posa(mira, torce={}, dobra={}):
    R, O = {}, {}
    def faz(n):
        if n in R: return
        b = ossos[n]; h, t = J[b["head"]], J[b["tail"]]
        if b["parent"] is None: Rp, o = np.eye(3), h
        else: faz(b["parent"]); p = b["parent"]; Rp = R[p]; o = O[p] + Rp @ (h - J[ossos[p]["head"]])
        r = Rp
        if n in mira: r = gira(Rp @ (t - h), np.array(mira[n], float)) @ Rp
        if n in torce: r = eixo(r @ (t - h), torce[n]) @ r
        if n in dobra: e, g = dobra[n]; r = r @ eixo(e, g)
        R[n], O[n] = r, o
    for n in nomes: faz(n)
    P = np.zeros_like(V)
    for i, n in enumerate(nomes):
        k = np.nonzero(W[:, i])[0]
        if len(k): P[k] += W[k, i:i + 1] * ((V[k] - J[ossos[n]["head"]]) @ R[n].T + O[n])
    return (P, R, O)
def dois(nome, d, espelha=True): return {f"{nome}.L": d, f"{nome}.R": (-d[0], d[1], d[2])}
dedos = [n for n in nomes if n.startswith("finger")]
senta = {}
for o in ("upperleg01", "upperleg02"): senta |= dois(o, (0.80, -0.16, 0.60))
for o in ("lowerleg01", "lowerleg02"): senta |= {f"{o}.L": (-0.93, -0.10, 0.34), f"{o}.R": (0.97, -0.10, -0.02)}
senta |= {"foot.L": (-0.90, -0.20, 0.30), "foot.R": (0.92, -0.20, 0.10)}
for o in ("upperarm01", "upperarm02"): senta |= dois(o, (0.42, -0.90, 0.16))
for o in ("lowerarm01", "lowerarm02"): senta |= dois(o, (0.30, -0.42, 0.86))
senta |= dois("wrist", (0.25, -0.22, 0.95))
torceS = {"lowerleg01.L": -55, "lowerleg01.R": 55, "lowerarm01.L": 60, "lowerarm02.L": 60, "lowerarm01.R": -60, "lowerarm02.R": -60}
def braco(lado, pose, alvo, fora):
    """Leva o punho até o alvo, com o cotovelo para o lado de 'fora'."""
    _, _, O = posa(pose); o = O[f"upperarm01.{lado}"]; c = lambda n: J[ossos[f"{n}.{lado}"]["head"]]
    a, b = np.linalg.norm(c("lowerarm01") - c("upperarm01")), np.linalg.norm(c("wrist") - c("lowerarm01")); v = np.array(alvo) - o; d = min(np.linalg.norm(v), (a + b) * 0.985); v /= np.linalg.norm(v)
    x = (a * a - b * b + d * d) / (2 * d); h = np.sqrt(max(a * a - x * x, 0)); q = np.array(fora, float); q -= (q @ v) * v; q /= np.linalg.norm(q); cot = o + v * x + q * h; fim = o + v * d
    return {f"{n}.{lado}": tuple(cot - o) for n in ("upperarm01", "upperarm02")} | {f"{n}.{lado}": tuple(fim - cot) for n in ("lowerarm01", "lowerarm02")}
def dedosDe(lado, mao, palma, fecha):
    """Mão solta: os dedos seguem a mão, quase juntos, e se dobram de leve para a palma."""
    m = np.array(mao, float) / np.linalg.norm(mao); p = np.array(palma, float); p -= (p @ m) * m; p /= np.linalg.norm(p); s = np.cross(p, m) * (1 if lado == "L" else -1); d = {}
    for i in range(2, 6):
        for k in range(1, 4): g = fecha * k; d[f"finger{i}-{k}.{lado}"] = tuple(m * np.cos(g) + p * np.sin(g) + s * (3.4 - i) * 0.05)
    return d
_, _, O0 = posa(senta)
for l, sx in (("L", 1), ("R", -1)):
    j = O0[f"lowerleg01.{l}"]; senta |= braco(l, senta, j + np.array([-0.015 * sx, 0.095, -0.085]), (0.42 * sx, -0.1, -0.9)); m = (0.12 * sx, -0.10, 1.0); senta[f"wrist.{l}"] = m; senta |= dedosDe(l, m, (0, 1, 0), 0.24)
senta |= {"neck01": (0, 0.93, 0.30), "neck02": (0, 0.93, 0.32), "head": (0, 0.985, 0.12)}
SENTADO = posa(senta, torceS)[0]
sobe = {"spine03": (0, 0.99, -0.10), "spine02": (0, 0.97, -0.05), "spine01": (0, 0.98, 0.02), "neck01": (0, 0.93, 0.10), "head": (0, 0.97, -0.24)}
for o in ("upperleg01", "upperleg02"): sobe |= {f"{o}.L": (0.05, -0.97, -0.10), f"{o}.R": (-0.05, -0.99, 0.06)}
for o in ("lowerleg01", "lowerleg02"): sobe |= {f"{o}.L": (-0.03, -0.90, -0.42), f"{o}.R": (0.02, -0.95, -0.28)}
sobe |= dois("foot", (0.02, -0.95, 0.10))
for o in ("upperarm01", "upperarm02"): sobe |= dois(o, (0.62, -0.76, -0.04))
for o in ("lowerarm01", "lowerarm02"): sobe |= dois(o, (0.60, -0.62, 0.50))
sobe |= dois("wrist", (0.66, -0.50, 0.56))
for l, sx in (("L", 1), ("R", -1)): sobe |= dedosDe(l, (0.66 * sx, -0.50, 0.56), (0, 0.6, 0.8), 0.13)
ALMA = posa(sobe, {"lowerarm01.L": 45, "lowerarm02.L": 45, "lowerarm01.R": -45, "lowerarm02.R": -45})[0]

# ——— pele única e lisa ———
bpy.ops.wm.read_factory_settings(use_empty=True)
def malha(nome, P, vox, tris, liso, x):
    mapa = {o: i for i, o in enumerate(usados)}; Q = P[usados]; Q = np.stack([Q[:, 0], -Q[:, 2], Q[:, 1]], 1) # Blender: z para cima
    Q[:, 2] -= Q[:, 2].min(); m = bpy.data.meshes.new(nome); m.from_pydata(Q.tolist(), [], [[mapa[i] for i in f] for f in F]); o = bpy.data.objects.new(nome, m); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    for t, op in (("SUBSURF", {"levels": 1}), ("REMESH", {"mode": "VOXEL", "voxel_size": vox}), ("SMOOTH", {"factor": 0.5, "iterations": liso})):
        k = o.modifiers.new(t, t); [setattr(k, a, b) for a, b in op.items()]; bpy.ops.object.modifier_apply(modifier=k.name)
    # só a casca de fora: ficam de fora as cavidades (boca, olhos)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.separate(type="LOOSE"); bpy.ops.object.mode_set(mode="OBJECT")
    ps = sorted(bpy.context.selected_objects, key=lambda q: -len(q.data.vertices)); o = ps[0]
    for q in ps[1:]: bpy.data.objects.remove(q)
    bpy.context.view_layer.objects.active = o; o.name = nome
    k = o.modifiers.new("d", "DECIMATE"); k.ratio = min(1, tris / sum(len(p.vertices) - 2 for p in o.data.polygons)); bpy.ops.object.modifier_apply(modifier="d")
    for p in o.data.polygons: p.use_smooth = True
    o.select_set(False); print(nome, len(o.data.polygons), [round(v, 3) for v in o.dimensions]); return o
a, b = malha("homem", SENTADO, 0.0038, 44000, 2, 0), malha("alma", ALMA, 0.0045, 24000, 2, 0)
leve = malha("contorno", SENTADO, 0.009, 8000, 4, 0) # só para a fumaça em volta do corpo
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format="GLB", export_materials="NONE", export_texcoords=False, export_yup=True)
if FOTO:
    bpy.data.objects.remove(leve)
    sc = bpy.context.scene; b.location.x = 1.5; copias = []
    for o, xs in ((a, (0, 3.2)), (b, (1.5, 4.7))):
        o.location.x = xs[0]; q = o.copy(); bpy.context.collection.objects.link(q); q.location.x = xs[1]; q.rotation_euler.z = 1.1
    mt = bpy.data.materials.new("m"); mt.diffuse_color = (.8, .8, .8, 1); w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground"); bg.inputs[0].default_value = (.35, .35, .38, 1)
    l = bpy.data.objects.new("l", bpy.data.lights.new("l", "SUN")); l.data.energy = 3; l.rotation_euler = (.8, .5, 0); bpy.context.collection.objects.link(l)
    c = bpy.data.objects.new("c", bpy.data.cameras.new("c")); c.data.type = "ORTHO"; c.data.ortho_scale = 5.9; c.location = (2.35, -8, 1.6); c.rotation_euler = (1.48, 0, 0); bpy.context.collection.objects.link(c); sc.camera = c
    sc.render.engine = "CYCLES"; sc.cycles.samples = 12; sc.render.resolution_x = 1800; sc.render.resolution_y = 660; sc.render.filepath = FOTO; bpy.ops.render.render(write_still=True); c.data.ortho_scale = 0.62; c.location = (0, -8, 1.45); sc.render.resolution_x = 700; sc.render.filepath = FOTO + "2.png"; bpy.ops.render.render(write_still=True); c.location = (3.2, -8, 1.45); sc.render.filepath = FOTO + "3.png"; bpy.ops.render.render(write_still=True)
