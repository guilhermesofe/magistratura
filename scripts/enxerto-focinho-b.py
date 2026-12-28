import bpy,bmesh,sys,numpy as np
from mathutils import Vector
src,dst,npz=sys.argv[-3:]
bpy.ops.wm.open_mainfile(filepath=src); o=bpy.data.objects['Object_0']; d=o.data; M=o.matrix_world; Mi=M.inverted()
Z=np.load(npz); PP=Z['P']; TT=Z['T']; col=Z['col']; yP=float(Z['yP']); nP=float(Z['nose'])
yL=-2.21
b=bmesh.new(); b.from_mesh(d); b.verts.ensure_lookup_table(); uvl=b.loops.layers.uv.active
W=np.array([tuple(M@v.co) for v in b.verts])
# secao da labrador no corte
sec=(abs(W[:,1]-yL)<0.03)&(abs(W[:,0])<0.5)&(W[:,2]>1.9)
zl=(W[sec][:,2].min(),W[sec][:,2].max()); xl=(W[sec][:,0].min(),W[sec][:,0].max())
zp=Z['secz']; xp=Z['secx']
sz=(zl[1]-zl[0])/(zp[1]-zp[0]); sx=(xl[1]-xl[0])/(xp[1]-xp[0]); sy=(sx+sz)/2
print('lab sec z',np.round(zl,3),'x',np.round(xl,3),'puppy',np.round(zp,3),np.round(xp,3),'scales',round(sx,2),round(sz,2),round(sy,2))
S3=np.array([sx*1.03,sy,sz*1.03]); zcP=(zp[0]+zp[1])/2; zcL=(zl[0]+zl[1])/2
G=(PP-[0,yP,zcP])*S3+[0,yL,zcL]
print('graft y',G[:,1].min().round(3),G[:,1].max().round(3),'z',G[:,2].min().round(3),G[:,2].max().round(3),'nose lab',W[:,1].min().round(3))
# frente da labrador: o que sai
front=np.where((W[:,1]<yL)&(abs(W[:,0])<0.6)&(W[:,2]>1.9))[0]
print('lab front verts',len(front))
# nariz do labrador: ponto mais a frente
nl=W[front][np.argmin(W[front][:,1])]; 
# uv de referencia: vertice mais a frente do labrador (nariz), e um retangulo de pelo no topo do focinho
def uv_of(v): 
    return tuple(v.link_loops[0][uvl].uv)
vnose=min((b.verts[i] for i in front),key=lambda v:(M@v.co).y)
uvn=uv_of(vnose)
top=[b.verts[i] for i in front if (M@b.verts[i].co).z>zcL+0.08 and abs((M@b.verts[i].co).x)<0.12 and (M@b.verts[i].co).y>nl[1]+0.15]
U=np.array([uv_of(v) for v in top]); uc=np.median(U,0); ur=np.percentile(np.abs(U-uc),70,axis=0)
print('uv nose',np.round(uvn,3),'uv topo',np.round(uc,3),np.round(ur,4),'n',len(top))
# apaga a frente
bmesh.ops.delete(b,geom=[b.verts[i] for i in front],context='VERTS')
# cria
vs=[b.verts.new(tuple(Mi@Vector(g))) for g in G]
nvg=o.vertex_groups['Head'].index
nose=np.zeros(len(G),bool); gm=col.mean(1); thr=np.percentile(gm,100)  # nariz: a frente, em cima
cn=(G[:,1]<nl[1]+0.06)&(G[:,2]>zcL-0.05)
fs=0
for t in TT:
    try:
        f=b.faces.new([vs[i] for i in t]); fs+=1
        for l in f.loops:
            i=l.vert.index; 
        for l,i in zip(f.loops,t):
            g=G[i]
            if cn[i]: l[uvl].uv=uvn
            else: l[uvl].uv=(uc[0]+(g[0]/0.3)*ur[0]*0.5,uc[1]+((g[1]-nl[1])/0.4-0.5)*ur[1]*0.5)
    except ValueError: pass
print('faces',fs)
b.to_mesh(d); b.free()
# pesos: tudo no Head
vg=o.vertex_groups['Head']; n0=len(d.vertices)-len(G); vg.add(list(range(n0,len(d.vertices))),1.0,'REPLACE')
bpy.ops.wm.save_as_mainfile(filepath=dst)
np.savez(dst+'.npz',S3=S3,zcP=zcP,zcL=zcL,yL=yL,yP=yP)
