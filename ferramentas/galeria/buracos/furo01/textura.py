# Furo 1 (oeste, sob o medalhão de junho). No modelo sobra ~32 cm entre o medalhão escaneado e a base (no Louvre a
# plaquinha encosta no medalhão), então o furo recebe o fundo pintado escuro contínuo (cores da foto, sem emendas)
# e a plaquinha IVNIVS em tamanho real (18 x 7,5 cm) no pé, centrada sob o medalhão (y_b = 1,56). 1 px = 1 mm.
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import numpy as np
P='/home/user/magistratura/public/modelos/obras/pavilhao-2/cornija/'
F=Image.open(P+'Medalhão_junho_Galeria_de_Apolo_Gervaise_Jacques.jpg').convert('RGB')
W,H=1240,320; Y0=1.091
rng=np.random.default_rng(7)
# paleta do fundo pintado (entre o galo e a estátua, e à esquerda do medalhão)
amostras=np.concatenate([np.asarray(F.crop(b),np.float32).reshape(-1,3) for b in [(262,380,290,425),(130,330,150,380)]])
escuro,claro=np.percentile(amostras,20,axis=0),np.percentile(amostras,80,axis=0)
def nuvem(esc):
    r=rng.random((H//esc+2,W//esc+2)).astype(np.float32)
    im=Image.fromarray((r*255).astype(np.uint8)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(esc/3))
    return np.asarray(im,np.float32)/255
t=0.55*nuvem(60)+0.3*nuvem(18)+0.15*nuvem(5)
t=(t-t.min())/(t.max()-t.min())
T=escuro[None,None,:]*(1-t[...,None])+claro[None,None,:]*t[...,None]
T*=np.linspace(1.08,0.92,H)[:,None,None]          # leve escurecimento para baixo (sombra da cornija)
tex=Image.fromarray(np.clip(T,0,255).astype(np.uint8))
pw,ph=180,75; cx=int((1.56-Y0)*1000); px0=cx-pw//2; py1=H-8; py0=py1-ph
tex.paste(F.crop((167,397,252,432)).resize((pw,ph),Image.LANCZOS),(px0,py0))
mk=Image.new('L',(W,H),0); ImageDraw.Draw(mk).rounded_rectangle([px0,py0,px0+pw,py1],radius=12,fill=255)
alt=8*np.asarray(mk.filter(ImageFilter.GaussianBlur(3)),np.float32)/255
lum=np.asarray(ImageOps.grayscale(tex).filter(ImageFilter.GaussianBlur(1.5)),np.float32)/255
alt+=(lum-0.5)*1.5
tex.save('vis/furo1-textura.jpg',quality=92); np.save('vis/furo1-relevo.npy',alt); print('ok')
