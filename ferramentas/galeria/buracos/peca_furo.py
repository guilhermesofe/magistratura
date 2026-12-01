# Peça em relevo que tampa um furo da beirada do teto (parede oeste/leste: plano x constante).
# Uso: python furo_peca.py -- <cx> <cy> <cz> <nome> <textura.jpg> <relevo.npy> <y0_textura>
import bpy, bmesh, sys, numpy as np
from mathutils import Vector
cx,cy,cz=map(float,sys.argv[-7:-4]); nome,texf,relf,y0t=sys.argv[-4],sys.argv[-3],sys.argv[-2],float(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath="vis/novo-d.glb")
o=bpy.data.objects["portal_teto_apollon"]
bm=bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.0005)
bord=[e for e in bm.edges if e.is_boundary]
adj={}
for e in bord:
    for v in e.verts: adj.setdefault(v.index,[]).append(e)
# contorno cujo centro é o pedido
vis=set(); alvo=None
for e in bord:
    if e.index in vis: continue
    pilha=[e]; comp=[]
    while pilha:
        x=pilha.pop()
        if x.index in vis: continue
        vis.add(x.index); comp.append(x); [pilha.append(y) for v in x.verts for y in adj[v.index] if y.index not in vis]
    vs={v for x in comp for v in x.verts}; c=sum((v.co for v in vs),Vector())/len(vs)
    if (c-Vector((cx,cy,cz))).length<0.02: alvo=comp; break
assert alvo, "furo não achado"
# todos os segmentos do contorno (pode ter voltas internas)
SEG=[((x.verts[0].co.y,x.verts[0].co.z),(x.verts[1].co.y,x.verts[1].co.z)) for x in alvo]
P=np.array([p for sg in SEG for p in sg]); xs=np.mean([v.co.x for x in alvo for v in x.verts])
lado=1 if xs<-3.7 else -1          # oeste: a sala fica em +x
print("contorno",len(SEG),"x",round(xs,3),"y",P[:,0].min(),P[:,0].max(),"z",P[:,1].min(),P[:,1].max())
tex_alt=np.load(relf); H,W=tex_alt.shape
ymin,zmin=P[:,0].min()-0.006,P[:,1].min()-0.006; ymax,zmax=P[:,0].max()+0.006,P[:,1].max()+0.006
passo=0.004
ny,nz=int((ymax-ymin)/passo)+1,int((zmax-zmin)/passo)+1
ys=np.linspace(ymin,ymax,ny); zs=np.linspace(zmin,zmax,nz)
Y,Z=np.meshgrid(ys,zs)
# dentro do furo: risca as bordas na grade e preenche o interior (folga de 8 mm para encostar no escaneamento)
from scipy import ndimage
risco=np.zeros(Y.shape,bool)
for (y1,z1),(y2,z2) in SEG:
    n=int(max(abs(y2-y1),abs(z2-z1))/(passo/3))+2
    for t in np.linspace(0,1,n):
        i=int(round((y1+(y2-y1)*t-ymin)/passo)); j=int(round((z1+(z2-z1)*t-zmin)/passo)); risco[j,i]=True
risco=ndimage.binary_dilation(risco,iterations=1)
dentro=ndimage.binary_fill_holes(risco)
dentro=ndimage.binary_dilation(dentro,iterations=1)
# altura do relevo (mm → m) e UV: coluna da textura = (y - y0t) em mm, linha = de cima (zmax_tex) para baixo
z_top=P[:,1].min()+H/1000.0
def amostra(y,z):
    c=np.clip(((y-y0t)*1000).astype(int),0,W-1); r=np.clip(((z_top-z)*1000).astype(int),0,H-1); return tex_alt[r,c]
A=amostra(Y,Z)/1000.0
base=xs+lado*0.043                  # fundo pintado 4,3 cm à frente do plano do escaneamento (na frente da faixa de acanto)
X=base+lado*A
me=bpy.data.meshes.new(nome); bm2=bmesh.new(); uv=bm2.loops.layers.uv.new("UV")
idx=-np.ones(Y.shape,int); vv=[]
for j in range(nz):
    for i in range(ny):
        if dentro[j,i]: idx[j,i]=len(vv); vv.append(bm2.verts.new((X[j,i],Y[j,i],Z[j,i])))
bm2.verts.ensure_lookup_table()
for j in range(nz-1):
    for i in range(ny-1):
        q=[idx[j,i],idx[j,i+1],idx[j+1,i+1],idx[j+1,i]]
        if min(q)<0: continue
        f=bm2.faces.new([vv[k] for k in (q if lado<0 else q[::-1])])
        for l in f.loops:
            l[uv].uv=(((l.vert.co.y-y0t)*1000)/W, 1-((z_top-l.vert.co.z)*1000)/H)
# saia: liga a borda da peça ao plano do escaneamento (não deixa fresta vista de baixo)
bm2.edges.ensure_lookup_table()
borda=[e for e in bm2.edges if e.is_boundary]
for e in borda:
    a,b=e.verts
    a2=bm2.verts.new((xs,a.co.y,a.co.z)); b2=bm2.verts.new((xs,b.co.y,b.co.z))
    f=bm2.faces.new([a,b,b2,a2])
    for l in f.loops: l[uv].uv=(((a.co.y-y0t)*1000)/W, 1-((z_top-a.co.z)*1000)/H)
bm2.normal_update(); bm2.to_mesh(me)
ob=bpy.data.objects.new(nome,me); bpy.context.scene.collection.objects.link(ob)
mat=bpy.data.materials.new(nome); mat.use_nodes=True; nt=mat.node_tree; bsdf=nt.nodes["Principled BSDF"]
im=nt.nodes.new("ShaderNodeTexImage"); im.image=bpy.data.images.load(texf); nt.links.new(im.outputs[0],bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value=0.6; me.materials.append(mat)
for x in list(bpy.data.objects):
    if x!=ob: bpy.data.objects.remove(x,do_unlink=True)
bpy.ops.export_scene.gltf(filepath=f"vis/{nome}.glb",export_format="GLB")
print("peça",nome,len(me.vertices),"vértices")
