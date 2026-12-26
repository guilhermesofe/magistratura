"""Pedras das Salas 3 em diante de Tributário, tiradas das IMAGENS DO GEMINI aprovadas pelo usuário: endireita a perspectiva (pedras_gemini_tira.py), corta nas juntas, costura sem emenda e soma o grão fino das fotos do usuário.
  python3 scripts/pedras-gemini.py PASTA_DAS_IMAGENS [trav conc ard7 ard5 cal]   (3.jpg a 8.jpg em 2000x1125; pip install opencv-python-headless numpy)"""
import sys
import cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
from pedras_gemini_tira import P, I, G
U='public/galerias/salas/tributario/'
def luz(a,sx,sy=None,cor=1.): # tira a luz da cena, deixa a pedra; a cor so nas manchas (o ruido de cor da imagem sai)
    l=np.log(a.astype('f')+4); c=l.mean(2,keepdims=True); l=c+cv2.GaussianBlur(l-c,(0,0),3)*cor; return l-cv2.GaussianBlur(l,(0,0),sx,sigmaY=sy or sx,borderType=cv2.BORDER_REFLECT)
def picos(v,k,minimo):
    m=np.median(v); d=np.median(abs(v-m))+.3; r=[]
    for i in np.argsort(-v):
        if v[i]<max(m+k*d,m+minimo): break
        if all(abs(i-j)>12 for j in r): r.append(int(i))
    return sorted(r)
def limpa(a,juntas=True,furos=0,k=6,mi=2.5,raio=3):
    g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); m=np.zeros_like(g); H,W=g.shape
    if juntas: # acha a junta pela linha INTEIRA: as deitadas, depois as em pé dentro de cada fiada
        hz=picos(cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,np.ones((9,1),np.uint8)).astype('f').mean(1),k,mi); lim=[0]+hz+[H]
        for y in hz: m[max(0,y-raio):y+raio+1]=1
        bv=cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,np.ones((1,9),np.uint8)).astype('f')
        for y0,y1 in zip(lim,lim[1:]):
            if y1-y0<14: continue
            for x in picos(bv[y0+3:y1-3].mean(0),k,mi): m[y0:y1,max(0,x-raio):x+raio+1]=1
    if furos:
        bh=cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(furos*2+1,)*2)); b=cv2.morphologyEx((bh>22).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,_,st,_=cv2.connectedComponentsWithStats(b)
        for i in range(1,n):
            x,y,w,h,A=st[i]
            if A>=12 and .5<w/h<2.2 and w<furos*2.5: cv2.circle(m,(x+w//2,y+h//2),int(max(w,h)*1.1)+3,1,-1)
    print(a.shape,'limpo',round(float(m.mean()),3)); return cv2.inpaint(a,m,3,cv2.INPAINT_TELEA) if m.any() else a
def placas(a,e,lm,am,k=5,mi=2,raio=6): # corta nas juntas e devolve so o miolo de cada placa, sem junta nenhuma
    g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); H,W=g.shape; f=lambda q,ax: cv2.morphologyEx(q,cv2.MORPH_BLACKHAT,np.ones((9,1) if ax else (1,9),np.uint8)).astype('f').mean(ax); lim=[0]+[y for y in picos(f(g,1),k,mi)]+[H]; r=[]
    for y0,y1 in zip(lim,lim[1:]):
        if y1-y0<2*raio+8: continue
        q=g[y0+raio:y1-raio]; c=[0]+picos(f(q,0),k,mi)+[W]
        for x0,x1 in zip(c,c[1:]):
            if (x1-x0-2*raio)*e>=lm and (y1-y0-2*raio)*e>=am: r.append(esc(a[y0+raio:y1-raio,x0+raio:x1-raio],e))
    print([q.shape[:2] for q in r]); return r
def corte(e): # caminho mais barato de cima a baixo
    c=e.copy()
    for i in range(1,len(c)): p=np.pad(c[i-1],1,constant_values=1e9); c[i]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    m=np.zeros_like(e); j=int(c[-1].argmin())
    for i in range(len(c)-1,-1,-1):
        m[i,j:]=1
        if i: a=max(0,j-1); j=a+int(c[i-1][a:j+2].argmin())
    return m
def colcha(fontes,W,H,bw,bh,o,rng,n=1500):
    ow,oh=o; o1=np.zeros((H+bh*2,W+bw*2,3),'f')
    def bloco(ref,mask,):
        best=None; esc=[]
        for f in fontes:
            h,w=f.shape[:2]
            if h<bh or w<bw: continue
            d=cv2.matchTemplate(f,ref,cv2.TM_SQDIFF,mask=mask); esc.append((f,d))
        mn=min(d.min() for _,d in esc); c=[(k,y,x) for k,(_,d) in enumerate(esc) for y,x in zip(*np.where(d<=mn*1.25+1e-4))]; k,y,x=c[rng.integers(len(c))]; return esc[k][0][y:y+bh,x:x+bw]
    for y in range(0,H+oh,bh-oh):
        for x in range(0,W+ow,bw-ow):
            ref=o1[y:y+bh,x:x+bw].copy(); mk=np.zeros_like(ref)
            if x: mk[:,:ow]=1
            if y: mk[:oh]=1
            if not(x or y): f=fontes[rng.integers(len(fontes))]; h,w=f.shape[:2]; a,b=rng.integers(h-bh+1),rng.integers(w-bw+1); q=f[a:a+bh,b:b+bw]; o1[y:y+bh,x:x+bw]=q; continue
            q=bloco(ref,mk); e=((q-ref)**2).sum(2); m=np.ones((bh,bw),'f')
            if x: m[:,:ow]=np.minimum(m[:,:ow],corte(e[:,:ow]))
            if y: m[:oh]=np.minimum(m[:oh],corte(e[:oh].T).T)
            m=cv2.GaussianBlur(m,(0,0),1.0)[...,None]; o1[y:y+bh,x:x+bw]=q*m+ref*(1-m)
    # fecha nas bordas: a ponta de lá encontra a de cá pelo caminho mais barato
    a=o1[:H+oh,:W+ow]; e=((a[:,W:]-a[:,:ow])**2).sum(2); m=cv2.GaussianBlur(corte(e),(0,0),1.2)[...,None]; r=a[:,:W].copy(); r[:,:ow]=a[:,:ow]*m+a[:,W:]*(1-m)
    e=((r[H:]-r[:oh])**2).sum(2); m=cv2.GaussianBlur(corte(e.T).T,(0,0),1.2)[...,None]; s=r[:H].copy(); s[:oh]=r[:oh]*m+r[H:]*(1-m); return s
def grao(nome,cobre,metros,k): # o fino da foto do usuário, na medida certa
    a=cv2.imread(U+nome).astype('f'); n=max(64,int(round(2048*cobre/metros))); rep=max(1,round(metros/cobre)); n=2048//rep; l=np.log(cv2.cvtColor(cv2.resize(a,(n,n),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)+4); l=np.tile(l,(rep+1,rep+1))[:2048,:2048]; b=cv2.copyMakeBorder(l,32,32,32,32,cv2.BORDER_WRAP); return ((b-cv2.GaussianBlur(b,(0,0),2.6))[32:-32,32:-32]*k)[...,None]
def salva(nome,q,metros,g,fundo,cont=1.0,esc=1.0,macro=None):
    b=cv2.copyMakeBorder(q,16,16,16,16,cv2.BORDER_WRAP); e=2048/q.shape[1]; b=cv2.resize(b,None,fx=e,fy=e,interpolation=cv2.INTER_CUBIC); c=int(round(16*e)); b=b[c:c+2048,c:c+2048]; w=cv2.copyMakeBorder(b,32,32,32,32,cv2.BORDER_WRAP); b=b+0.7*(b-cv2.GaussianBlur(w,(0,0),2.2)[32:-32,32:-32])
    L=b*cont; alt=L.mean(2)+g[...,0]; L=L+g; lin=np.exp(L*2.2); lin*=.5/lin.mean((0,1)); s=np.where(lin<=.0031308,lin*12.92,1.055*np.clip(lin,1e-6,None)**(1/2.4)-.055); cv2.imwrite(U+nome+'.jpg',(s.clip(0,1)*255).astype('uint8'),[cv2.IMWRITE_JPEG_QUALITY,85])
    p=cv2.copyMakeBorder(alt.astype('f'),32,32,32,32,cv2.BORDER_WRAP); p=(cv2.GaussianBlur(p,(0,0),.9)-cv2.GaussianBlur(p,(0,0),24)*.6)*fundo; dx=(np.roll(p,-1,1)-np.roll(p,1,1))[32:-32,32:-32]; dy=(np.roll(p,-1,0)-np.roll(p,1,0))[32:-32,32:-32]
    r=np.stack([-(alt-alt.mean())*1.2,dy,-dx],2); cv2.imwrite(U+nome+'-relevo.jpg',((r*.5+.5).clip(0,1)*255).astype('uint8'),[cv2.IMWRITE_JPEG_QUALITY,84])
def ig(l): # todas as amostras com a mesma força e cor
    sd=np.median([f.std() for f in l]); return [((f-f.mean((0,1)))*(sd/f.std())).astype('f') for f in l]
def esc(a,k): return cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA)
def faz(k):
    r=np.random.default_rng(7)
    vira=lambda f: f+[q[:, ::-1].copy() for q in f]
    if k=='trav': # 6 m, 128 px/m
        f=vira(ig([luz(q,60,20) for a,e in ((P['trav7'],1.28),(P['trav6'],.853)) for q in placas(a,e,170,70)])); salva('g-travertino',.95*colcha(f,768,768,166,68,(70,26),r),6,grao('travertino.jpg',2,6,.6),2.2,1.15)
    if k=='conc':
        f=vira([luz(limpa(P['conc3'][110:],False,9),60,30,.6)]); salva('g-concreto',.8*colcha(f,850,850,200,110,(80,34),r),5,grao('forma.jpg',5,5,.5),1.8,1.0)
    if k=='ard7':
        f=vira(ig([luz(q,26,26,.4)*.85 for q in placas(P['ard7'],1,120,96)])); salva('g-ardosia',colcha(f,768,768,118,94,(50,42),r),6.4,grao('ardosia.jpg',2.4,6.4,.5),2.4,1.0)
    if k=='ard5':
        f=vira(ig([luz(q,24,24,.4)*.75 for a in (P['ard5'][60:, 2:-2],I[5][130:900,1328:1426]) for q in placas(a,1,88,100)])); f=[esc(q,1.5).astype('f') for q in f]; salva('g-pilar',colcha(f,720,720,130,130,(52,50),r),5,grao('ardosia.jpg',2.5,5,.45),2.4,1.0)
    if k=='cal':
        f=vira(ig([luz(q,22,22,.6) for a in (P['cal6'],P['cal8'][520:, :470]) for q in placas(a,.75,116,100)])); salva('g-calcario',np.maximum(colcha(f,900,900,114,98,(44,38),r),-.22),5,grao('calcario.jpg',2.5,5,.6),1.7,1.0)
    return k
if __name__=='__main__':
    K=sys.argv[2:] or ['trav','conc','ard7','ard5','cal']
    with ProcessPoolExecutor(4) as e: print(list(e.map(faz,K)))
    o=np.zeros((1240,1860,3),np.uint8)
    for i,n in enumerate(('travertino','concreto','ardosia','pilar','calcario','escovado')):
        a=cv2.imread(U+'g-'+n+'.jpg'); 
        if a is not None: o[(i//3)*620:(i//3)*620+614,(i%3)*620:(i%3)*620+614]=cv2.resize(a,(614,614),interpolation=cv2.INTER_AREA)
    cv2.imwrite(G+'v.jpg',o)
