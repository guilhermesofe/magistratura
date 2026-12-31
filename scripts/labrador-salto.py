# Acrescenta ao labrador.bicho o SALTO de verdade do modelo (hopping_water_fwd_01): trecho "pula". O resto do arquivo não muda; os clipes de origem ficam intocados.
#   python3 scripts/labrador-novo.py labrador_dog_from_cotw_game_.glb labC.blend
#   python3 scripts/bichos.py labC.blend labtmp PASTA -y foto=2048 so=Object_122 pousa=A_idle_to_idle_lay_01:0:1:1 anda=A_walk_fwd_01:0:28:1 corre=A_trot_fwd_01:0:16:1 pula=A_hopping_water_fwd_01:0:20.5:1
#   python3 scripts/labrador-salto.py public/galerias/salas/bichos/labrador.bicho PASTA/labtmp SAIDA.bicho
import struct,json,sys
import numpy as np
from scipy.spatial import cKDTree
b=open(sys.argv[1],'rb').read(); L=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+L]); o=4+L; n,q,nt=h['n'],h['q'],h['tri']; D=np.frombuffer(b,'<i2',n*q*4,o).reshape(q,n,4); resto=b[o+n*q*8:]
assert 'pula' not in h['trechos'], 'já tem o salto'
U=np.frombuffer(resto,'<u2',n*2).reshape(n,2)/65535; I=np.frombuffer(resto,'<u2',nt*3,n*4).reshape(-1,3)
pa=sys.argv[2]; j=json.load(open(pa+'.json')); m=j['n']; P=np.fromfile(pa+'.pos','f4').reshape(-1,m,3); uv=np.clip(np.fromfile(pa+'.uv','f4').reshape(m,2),0,1)
sig=lambda X,u:np.concatenate([X.transpose(1,0,2).reshape(len(u),-1),u*0.5],1)
d,k=cKDTree(sig(P[:45],uv)).query(sig(D[:45,:,:3]/8192.,U)); print('casamento: pior erro',d.max().round(4))
a,c=j['trechos']['pula']; G=P[a:a+c][:,k].copy(); R=D[0,:,:3]/8192.
tronco=(R[:,1]>0.3)&(np.abs(R[:,0])<0.25) # o meio do corpo: o app é quem anda e sobe; do clipe fica só o jeito do corpo
G[...,0]-=(np.median(G[:,tronco,0],1)-np.median(R[tronco,0]))[:,None]
G[...,1]-=G[...,1].min(1)[:,None]
def normais(X):
    _,w=np.unique(D[0,:,:3],axis=0,return_inverse=True); w=w.ravel(); cr=np.cross(X[I[:,1]]-X[I[:,0]],X[I[:,2]]-X[I[:,0]]); M=np.zeros((w.max()+1,3)); [np.add.at(M,w[I[:,e]],cr) for e in range(3)]; v=M[w]; v=v/np.maximum(np.abs(v).sum(1,keepdims=True),1e-12)
    x,y,z=v.T; u_=np.where(z<0,(1-np.abs(y))*np.where(x<0,-1,1),x); w_=np.where(z<0,(1-np.abs(x))*np.where(y<0,-1,1),y); return (np.round((u_*.5+.5)*255)*256+np.round((w_*.5+.5)*255)-32768).astype('i2')
ax=lambda z:((z.astype(int)+32768)>>8,(z.astype(int)+32768)&255); t=normais(D[5,:,:3]/8192.); print('normais refeitas x originais',np.abs(ax(t)[0]-ax(D[5,:,3])[0]).mean().round(2))
N=np.empty((c,n,4),'<i2'); N[...,:3]=np.clip(np.round(G*8192),-32767,32767)
for f in range(c): N[f,:,3]=normais(G[f])
h['trechos']['pula']=[q,c]; h['q']=q+c; H=json.dumps(h,separators=(',',':')).encode(); H+=b' '*((4-len(H)%4)%4)
open(sys.argv[3],'wb').write(struct.pack('<I',len(H))+H+D.tobytes()+N.tobytes()+resto); print('quadros do salto',c,'alto',G[...,1].max(1).round(2),'comprimento',(G[...,0].max(1)-G[...,0].min(1)).round(2))
