"""Materiais das salas de DIREITO CIVIL, feitos das fotos que o usuário enviou (travertino de ondas, travertino, crema, madeira).
  python3 -I scripts/materiais-civil.py     -> public/galerias/salas/civil/*.jpg e jardim.webp (folhas desenhadas aqui)
Cada foto sai com média linear 0,5 em cada canal: a cor da peça é dada no código (mineral), a foto traz só os veios."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; OUT=R+'public/galerias/salas/civil/'; os.makedirs(OUT,exist_ok=True); N=2048
rng=np.random.default_rng(7)
def foto(p): return np.asarray(Image.open(R+p).convert('RGB').resize((N,N),Image.LANCZOS)).astype('f')/255
def fft_borra(a,s): # borra dando a volta: continua sem emenda
    f=np.fft.fftfreq(N)[:,None]**2+np.fft.rfftfreq(N)[None]**2; return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*f),s=(N,N))
def nuvem(s): a=fft_borra(rng.standard_normal((N,N)),s); return a/a.std()
def norma(a,s=140): b=a-fft_borra(a,s); return b/b.std()
def le(a,x,y): # amostra com volta
    x%=N; y%=N; x0=x.astype(int)%N; y0=y.astype(int)%N; fx=x-np.floor(x); fy=y-np.floor(y); x1=(x0+1)%N; y1=(y0+1)%N
    return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y1,x0]*(1-fx)+a[y1,x1]*fx)*fy
Y,X=np.mgrid[0:N,0:N].astype('f')
def salva(nome,cor,alt,forca,rug):
    cor=np.clip(cor*(.5/cor.mean((0,1))),.02,1)**(1/2.2); Image.fromarray((np.clip(cor,0,1)*255).astype('uint8')).save(OUT+nome+'.jpg',quality=88)
    dx=(np.roll(alt,-1,1)-np.roll(alt,1,1))*forca; dy=(np.roll(alt,-1,0)-np.roll(alt,1,0))*forca
    r=np.stack([.5-dx,.5+dy,.5+rug*.08],2); Image.fromarray((np.clip(r,0,1)*255).astype('uint8')).save(OUT+nome+'-relevo.jpg',quality=88)
def main():
    ondas=norma(foto('ferramentas/galeria/pedras/travertino-ondas-Color.jpg').mean(2)); grao=norma(foto('public/galerias/salas/tributario/travertino.jpg').mean(2),60); crema=norma(foto('public/galerias/salas/civica/crema.jpg').mean(2),90); fino=norma(rng.standard_normal((N,N))*.5+nuvem(1.2),30)
    def veios(torce,vira,mistura): # os veios de onda do usuário, em diagonal e com a força variando (como arenito)
        w1,w2=nuvem(150)*torce,nuvem(60)*torce*.35; v=le(ondas,X+w2,Y+vira*X+w1+w2); return v*(.55+.45*np.clip(nuvem(190)*.6+.5,0,1))*mistura
    # piso: arenito claro, veio ocre comprido
    v=veios(90,1,1.); h=v+.35*grao+.25*fino; t=np.clip(.5+.23*v,0,1)[...,None]; esc,cla=np.array([.60,.47,.335]),np.array([.80,.715,.585]); m=np.clip(np.abs(nuvem(16)*.5+v)-1.75,0,1)[...,None]
    salva('arenito',(esc*(1-t)+cla*t)*(1+.030*grao+.018*fino)[...,None]*(1-m*np.array([.10,.20,.32])),fft_borra(h,1.2),.05,-v)
    # terracota: arenito rosado, manchas largas e veio curto
    v=veios(170,-1,.8); b=nuvem(70); t=np.clip(.5+.16*v+.10*b,0,1)[...,None]; esc,cla=np.array([.50,.315,.225]),np.array([.64,.455,.345]); m=np.clip(np.abs(crema)-1.3,0,1.4)[...,None]
    salva('terracota',(esc*(1-t)+cla*t)*(1+.035*grao+.022*fino)[...,None]*(1+m*np.array([.05,.09,.13])),fft_borra(v*.6+.6*grao+.3*fino,1.1),.05,-b)
    # calcário marfim: quase liso, veio fino do crema
    v=veios(150,-1,.8); b=nuvem(90); t=np.clip(.5+.14*v+.10*b,0,1)[...,None]; esc,cla=np.array([.70,.60,.465]),np.array([.83,.755,.63]); m=np.clip(-crema-.9,0,2.2)[...,None]
    salva('calcario',(esc*(1-t)+cla*t)*(1+.018*grao+.014*fino)[...,None]*(1-m*np.array([.05,.085,.13])),fft_borra(v*.5+.5*grao+.3*fino,1.2),.04,-b)
    # cedro: o desenho da madeira do usuário, mais claro e cor de mel (grão em pé); cedro-d: deitado
    a=foto('public/galerias/salas/nogueira/madeira.jpg')**2.2; l=norma(a.mean(2),200); anel=le(nuvem(26),X*1.0,Y*.06*0+nuvem(120)*14); anel=np.sin((X/N*2*np.pi*26)+nuvem(230)*3.2+nuvem(70)*.5); fio=fft_borra(rng.standard_normal((N,N)),.6); F=np.fft.rfft2(fio); F*=np.exp(-(np.fft.fftfreq(N)[:,None]*900)**2); fio=np.fft.irfft2(F,s=(N,N)); fio/=fio.std()
    t=np.clip(.5+.13*l+.10*anel+.10*fio,0,1)[...,None]; c=np.array([.36,.185,.085])*(1-t)+np.array([.60,.375,.205])*t; h=fio*.7+l*.4
    salva('cedro',c,h,.035,-l); salva('cedro-d',np.rot90(c),np.rot90(h),.035,-np.rot90(l))
    # musgo: tufos miúdos
    t=np.clip(.45+.2*nuvem(5)+.16*nuvem(14)+.12*fino,0,1)[...,None]; am=np.clip(nuvem(60)*.3+.3,0,1)[...,None]
    c=(np.array([.05,.07,.012])*(1-t)+np.array([.20,.26,.055])*t)*(1-am)+(np.array([.09,.10,.02])*(1-t)+np.array([.30,.31,.08])*t)*am
    Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('uint8')).resize((1024,1024),Image.LANCZOS).save(OUT+'musgo.jpg',quality=86)
    jardim()
def jardim(): # atlas 2 x 2: tufo de agulhas, ramo de folhas, folha de samambaia, tronco
    K=1024; at=Image.new('RGBA',(2*K,2*K),(0,0,0,0)); r=np.random.default_rng(3); D=2
    def cel(cor): i=Image.new('RGBA',(K*D,K*D),cor+(0,)); return i,ImageDraw.Draw(i)
    lin=lambda d,p,q,c,w: d.line([tuple(np.array(p)*D),tuple(np.array(q)*D)],fill=c,width=max(1,int(w*D)))
    i,d=cel((74,88,46)) # agulhas de pinheiro: vários raminhos, cada um um leque
    for k in range(34):
        a=r.uniform(0,2*np.pi); q=r.uniform(0,.30)**.8; c=np.array([.5+np.cos(a)*q,.52+np.sin(a)*q*.85])*K; claro=np.clip(.35+.5*(1-(c[1]/K))+k/34*.35,0,1.1); eixo=np.arctan2(c[1]-K*.62,c[0]-K*.5)
        for n in range(95):
            b=eixo+r.normal(0,.95); L=r.uniform(.10,.185)*K; t=claro*r.uniform(.72,1.15); cor=(int(np.clip(96*t+14,0,255)),int(np.clip(116*t+18,0,255)),int(np.clip(58*t+14,0,255)),255); p=c+r.normal(0,5,2); lin(d,p,p+np.array([np.cos(b),np.sin(b)])*L,cor,r.uniform(1.6,2.7))
    at.paste(i.resize((K,K),Image.LANCZOS),(0,0))
    i,d=cel((110,132,58)) # ramo de folhas miúdas
    def folha(p,b,L,cor):
        u=np.array([np.cos(b),np.sin(b)]); v=np.array([-u[1],u[0]]); m=[(0,0),(.25,.17),(.5,.2),(.78,.11),(1,0),(.78,-.11),(.5,-.2),(.25,-.17)]; d.polygon([tuple((p+u*s*L+v*w*L)*D) for s,w in m],fill=cor+(255,)); lin(d,p,p+u*L*.92,tuple(int(c*.8) for c in cor)+(255,),1.2)
    for g in range(34):
        a=g*2.4; o=(np.array([.5,.52])+r.normal(0,.06,2))*K; L=r.uniform(.20,.42)*K; u=np.array([np.cos(a),np.sin(a)*.9]); lin(d,o,o+u*L,(96,78,52,255),3)
        for s in np.linspace(.25,1,10):
            for l in (-1,1):
                t=r.uniform(.72,1.2)*(1.1-.35*((o+u*L*s)[1]/K)); folha(o+u*L*s,a+l*r.uniform(.5,1.1),r.uniform(.055,.088)*K,(int(min(255,136*t)),int(min(255,160*t)),int(min(255,72*t))))
    at.paste(i.resize((K,K),Image.LANCZOS),(K,0))
    i,d=cel((62,98,34)) # folha de samambaia, em pé (base embaixo)
    for y in np.linspace(.93,.04,25):
        s=1-y; w=(np.sin(np.pi*min(1,s*1.02+.08))**.8)*.27*(1-.45*s); p=np.array([.5*K,y*K])
        for l in (-1,1):
            u=np.array([l*np.cos(.5),-np.sin(.5)]); t=r.uniform(.85,1.12)*(.72+.5*s)
            for q in np.linspace(.08,1,17):
                c=p+u*w*K*q; e=.034*K*(1-q*.75)*(w/.27*.8+.25)
                for m in (-1,1): b=np.arctan2(u[1],u[0])+m*l*.95; f=np.array([np.cos(b),np.sin(b)]); n=np.array([-f[1],f[0]]); d.polygon([tuple((c+f*e*x+n*e*z)*D) for x,z in((0,-.16),(.6,-.17),(1,0),(.6,.17),(0,.16))],fill=(int(80*t),int(112*t),int(46*t),255))
            lin(d,p,p+u*w*K,(int(96*t),int(120*t),int(50*t),255),2.2)
    lin(d,(.5*K,.995*K),(.5*K,.03*K),(112,108,52,255),4); at.paste(i.resize((K,K),Image.LANCZOS),(0,K))
    f=lambda sx,sy: (lambda z:z/z.std())(np.asarray(Image.fromarray(r.standard_normal((K//sy+2,K//sx+2)).astype('f')).resize((K,K),Image.BICUBIC))) # casca
    v=np.clip(.45+.13*f(16,64)+.11*f(5,26)+.10*f(60,120)+.05*f(2,4),0,1)[...,None]; c=np.array([48,36,27])*(1-v)+np.array([158,134,108])*v; at.paste(Image.fromarray(np.dstack([c,np.full((K,K),255)]).astype('uint8'),'RGBA'),(K,K)); at.save(OUT+'jardim.webp',quality=86,method=5,exact=True)
main()
