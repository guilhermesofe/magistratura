# Troca SÓ o galope do labrador.bicho pelo clipe run_fwd_01 do arquivo original (o canter_fwd_01 abaixa a cabeça até o chão). Nada mais do arquivo muda; os clipes de origem ficam intocados.
#   python3 scripts/labrador-novo.py labrador_dog_from_cotw_game_.glb labC.blend
#   python3 scripts/bichos.py labC.blend labtmp PASTA -y foto=2048 so=Object_122 pousa=A_idle_to_idle_lay_01:0:1:1 anda=A_walk_fwd_01:0:28:1 corre=A_trot_fwd_01:0:16:1 galopa=A_run_fwd_01:0:11.99:0.461538
#   python3 scripts/labrador-galope.py public/galerias/salas/bichos/labrador.bicho PASTA/labtmp SAIDA.bicho galopa
import struct,json,sys
import numpy as np
from scipy.spatial import cKDTree
b=open(sys.argv[1],'rb').read(); L=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+L]); o=4+L; n,q,nt=h['n'],h['q'],h['tri']; D=np.frombuffer(b,'<i2',n*q*4,o).reshape(q,n,4); resto=b[o+n*q*8:]
U=np.frombuffer(resto,'<u2',n*2).reshape(n,2)/65535; I=np.frombuffer(resto,'<u2',nt*3,n*4).reshape(-1,3)
pa=sys.argv[2]; j=json.load(open(pa+'.json')); m=j['n']; P=np.fromfile(pa+'.pos','f4').reshape(-1,m,3); uv=np.clip(np.fromfile(pa+'.uv','f4').reshape(m,2),0,1)
sig=lambda X,u:np.concatenate([X.transpose(1,0,2).reshape(len(u),-1),u*0.5],1)
A=sig(D[:45,:,:3]/8192.,U); B=sig(P[:45],uv); d,k=cKDTree(B).query(A); print('casamento: pior erro',d.max().round(5),'pontos',n)
print('pior erro de posição no andar/trote (unid. do corpo)',np.abs(D[:45,:,:3]/8192.-P[:45][:,k]).max().round(5))
def normais(X): # igual ao bichos.mjs
    r=D[0,:,:3]; _,w=np.unique(r,axis=0,return_inverse=True); w=w.ravel(); c=np.cross(X[I[:,1]]-X[I[:,0]],X[I[:,2]]-X[I[:,0]]); M=np.zeros((w.max()+1,3)); [np.add.at(M,w[I[:,e]],c) for e in range(3)]; v=M[w]; v=v/np.maximum(np.abs(v).sum(1,keepdims=True),1e-30); a,e=v[:,0].copy(),v[:,1].copy(); neg=v[:,2]<0
    a2=np.where(neg,(1-np.abs(v[:,1]))*np.where(v[:,0]<0,-1,1),a); e2=np.where(neg,(1-np.abs(v[:,0]))*np.where(v[:,1]<0,-1,1),e); return (np.round((a2*.5+.5)*255)*256+np.round((e2*.5+.5)*255)-32768).astype('i2')
t=normais(D[5,:,:3]/8192.); ax=lambda z:((z.astype(int)+32768)>>8,(z.astype(int)+32768)&255); print('normais refeitas x originais, diferença média',np.abs(ax(t)[0]-ax(D[5,:,3])[0]).mean().round(2))
g=h['trechos']['galopa']; a,c=j['trechos'][sys.argv[4]]; G=P[a:a+c][:,k]
G=G[[i for i in range(c) if i==0 or np.abs(G[i]-G[i-1]).max()>1e-6]]; m0=len(G); print('quadros de verdade',m0)
ch=G.copy()
s=np.arange(g[1])*m0/g[1]; i0=s.astype(int); fr=(s-i0)[:,None,None]
# Catmull-Rom em roda: passa pelos quadros do arquivo, sem repetir nem dar tranco
p0,p1,p2,p3=[G[(i0+e)%m0] for e in (-1,0,1,2)]; G=(0.5*(2*p1+(p2-p0)*fr+(2*p0-5*p1+4*p2-p3)*fr**2+(3*p1-p0-3*p2+p3)*fr**3)).astype('f4'); c=g[1]
G[...,1]=np.maximum(G[...,1],0)
R0=D[0,:,:3]/8192.
for nome,fre in (('frente',1),('tras',0)):
  for la in (1,-1):
    pe=(R0[:,1]<0.03)&((R0[:,0]>0)==bool(fre))&(R0[:,2]*la>0); x=ch[:,pe,0].mean(1); y=ch[:,pe,1].min(1); print(nome,la,'y',y.round(3),'\n    dx',(np.roll(x,-1)-x).round(3))

print('min y por quadro',G[...,1].min(1).round(3)); print('x mediano',np.median(G[...,0],1).round(3))
Q=D.copy(); Q[g[0]:sum(g),:,:3]=np.clip(np.round(G*8192),-32767,32767); 
for f in range(c): Q[g[0]+f,:,3]=normais(G[f])
fora=np.r_[0:g[0],sum(g):q]; assert (Q[fora]==D[fora]).all()
open(sys.argv[3],'wb').write(b[:o]+Q.astype('<i2').tobytes()+resto); print('ok, só mudou galopa')
