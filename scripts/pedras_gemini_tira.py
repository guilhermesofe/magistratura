# tira as pedras das imagens do Gemini e endireita a perspectiva
import sys, cv2, numpy as np
G=sys.argv[1]+'/'; I={n:cv2.imread(f'{G}{n}.jpg') for n in range(3,9)}
F=1290
def parede(n,vy,W,x0,x1,Y0,Y1,ppm):   # x0<x1 em pixels, do lado da imagem; W: distancia do olho a parede (m); Y0,Y1 altura relativa ao olho
    s=-1 if x1<1000 else 1; a,b=abs(x0-1000),abs(x1-1000); z0,z1=sorted((W*F/a,W*F/b)); w=int((z1-z0)*ppm); h=int((Y1-Y0)*ppm)
    Z=z0+(np.arange(w)+.5)/ppm; Y=Y1-(np.arange(h)+.5)/ppm; Z,Y=np.meshgrid(Z,Y); return cv2.remap(I[n],(1000+s*W*F/Z).astype('f'),(vy-Y*F/Z).astype('f'),cv2.INTER_LANCZOS4)
def piso(n,vy,H,y0,y1,X0,X1,ppm):
    z0,z1=H*F/(y1-vy),H*F/(y0-vy); w=int((X1-X0)*ppm); h=int((z1-z0)*ppm); X,Z=np.meshgrid(X0+(np.arange(w)+.5)/ppm,z1-(np.arange(h)+.5)/ppm)
    return cv2.remap(I[n],(1000+X*F/Z).astype('f'),(vy+H*F/Z).astype('f'),cv2.INTER_LANCZOS4)
P={
 'conc3':parede(3,600,4.6,0,228,-1.3,3.3,170),'conc5':parede(5,690,7,0,555,0.95,3.9,110),'conc4':parede(4,584,5.5,0,294,0.1,1.2,130),'conc6':I[6][95:196,440:1560],'pil6':I[6][205:770,343:435],
 'trav7':I[7][321:572,743:1257],'trav6':parede(6,583,4.5,0,336,-1.05,2.3,150),'trav3':parede(3,600,5.4,1400,1660,-1,1.4,150),
 'ard5':I[5][90:930,567:672],'ard7':parede(7,697,7.6,182,440,-.6,4.2,120),'ard3':I[3][30:830,1672:1764],
 'cor4':I[4][75:780,299:378],'cor5':I[5][630:790,418:505],
 'cal8':piso(8,600,1.6,850,1125,-2.6,-.55,240),'cal6':piso(6,583,1.6,890,1125,-2.4,-1.2,240),'cal5':piso(5,690,1.6,940,1125,-3.4,3.4,150),
 'esc6':piso(6,583,1.6,790,1125,-.95,.95,240),'esc4':piso(4,584,1.6,800,1125,-.6,.6,240),
 'fri8':I[8][867:930,329:637],'fri6':I[6][821:876,427:629],'lat8':piso(8,600,1.1,792,852,-3.4,-1.6,200)}
if __name__=='__main__':
    for k,v in P.items(): cv2.imwrite(f'{G}p-{k}.png',v); print(k,v.shape)
    x=y=l=0; o=np.zeros((2300,2000,3),np.uint8)
    for k,v in P.items():
        h,w=v.shape[:2]; e=min(1,620/w,520/h); v=cv2.resize(v,None,fx=e,fy=e,interpolation=cv2.INTER_AREA); h,w=v.shape[:2]
        if x+w>2000: x=0;y+=l+6;l=0
        if y+h<2300: o[y:y+h,x:x+w]=v; cv2.putText(o,k,(x+4,y+18),0,.6,(0,255,255),2)
        x+=w+6;l=max(l,h)
    cv2.imwrite(G+'v.jpg',o[:min(2300,y+l)])
