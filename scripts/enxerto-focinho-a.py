import bpy,sys,numpy as np
bpy.ops.wm.open_mainfile(filepath=sys.argv[-2]); out=sys.argv[-1]
o=bpy.data.objects['Object_0.001']; M=o.matrix_world; d=o.data
P=np.array([tuple(M@v.co) for v in d.vertices]); n=len(P)
mat=d.materials[0]; img=None
for nd in mat.node_tree.nodes:
    if nd.type=='TEX_IMAGE': img=nd.image
W,H=img.size; px=np.array(img.pixels[:]).reshape(H,W,4)
uvl=d.uv_layers.active.data; col=np.zeros((n,3)); seen=np.zeros(n,bool)
for l in d.loops:
    v=l.vertex_index
    if not seen[v]:
        u=uvl[l.index].uv; col[v]=px[min(H-1,int((u[1]%1)*H)),min(W-1,int((u[0]%1)*W)),:3]; seen[v]=True
d.calc_loop_triangles(); T=np.array([t.vertices[:] for t in d.loop_triangles])
yP=-0.202; reg=(P[:,1]<yP+0.004)&(abs(P[:,0])<0.07)&(P[:,2]>0.2)
ok=reg[T].all(1); T=T[ok]; used=np.unique(T); remap=-np.ones(n,int); remap[used]=np.arange(len(used))
sec=reg&(abs(P[:,1]-yP)<0.004)
print('verts',len(used),'tris',len(T),'cut z',P[sec][:,2].min(),P[sec][:,2].max(),'x',P[sec][:,0].min(),P[sec][:,0].max(),'dark',(col[used].mean(1)<0.08).sum())
np.savez(out,P=P[used],T=remap[T],col=col[used],yP=yP,secz=[P[sec][:,2].min(),P[sec][:,2].max()],secx=[P[sec][:,0].min(),P[sec][:,0].max()],nose=P[:,1].min())
