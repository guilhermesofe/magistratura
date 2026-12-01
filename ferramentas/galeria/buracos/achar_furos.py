import bpy, bmesh, json
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath="vis/novo-d.glb")
o=bpy.data.objects["portal_teto_apollon"]
bm=bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
bm.edges.ensure_lookup_table()
borda=[e for e in bm.edges if e.is_boundary]
print("vertices",len(bm.verts),"faces",len(bm.faces),"arestas de borda",len(borda))
# agrupa arestas de borda em contornos (componentes conexos)
vis=set(); loops=[]
adj={}
for e in borda:
    for v in e.verts: adj.setdefault(v.index,[]).append(e)
for e in borda:
    if e.index in vis: continue
    pilha=[e]; comp=[]
    while pilha:
        x=pilha.pop()
        if x.index in vis: continue
        vis.add(x.index); comp.append(x)
        for v in x.verts:
            for y in adj[v.index]:
                if y.index not in vis: pilha.append(y)
    pts=[v.co.copy() for x in comp for v in x.verts]
    c=sum(pts,Vector())/len(pts)
    mn=Vector([min(p[i] for p in pts) for i in range(3)]); mx=Vector([max(p[i] for p in pts) for i in range(3)])
    per=sum(x.calc_length() for x in comp)
    loops.append(dict(n=len(comp),perimetro=round(per,3),centro=[round(v,3) for v in c],min=[round(v,3) for v in mn],max=[round(v,3) for v in mx]))
loops.sort(key=lambda d:-d["perimetro"])
for l in loops[:40]: print("LOOP",l)
print("total contornos",len(loops))
json.dump(loops,open("vis/furos.json","w"))
