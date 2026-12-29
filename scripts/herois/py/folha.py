# junta as caras tiradas por rostos.mjs numa folha só, sem o fundo
# (quem não foi tirado de novo continua como já estava na folha)
import os,sys,numpy as np,cv2
S=sys.argv[1] if len(sys.argv)>1 else '/tmp/rostos';OUT=sys.argv[2] if len(sys.argv)>2 else 'art/aliancas/rostos.webp';L=224;Q=['therezinha','higinex','bruna','rafael','apagao','vespa','magnetao','nevasca']
folha=np.zeros((len(Q)*L,5*L,4),np.uint8);era=cv2.imread(OUT,cv2.IMREAD_UNCHANGED)
for j,q in enumerate(Q):
    if not os.path.exists(f'{S}/{q}-0-0.png'):folha[j*L:(j+1)*L]=era[j*L:(j+1)*L];continue
    for i in range(5):
        P,B=[cv2.imread(f'{S}/{q}-{i}-{c}.png').astype(np.float32) for c in(0,1)];canto=lambda m:np.median(np.r_[m[4:60,4:40].reshape(-1,3),m[4:60,-40:-4].reshape(-1,3)],0)
        p0,b0=canto(P),canto(B);a=1-np.clip(((B-P)/(b0-p0)).mean(2),0,1);a=np.clip((a-.10)/.80,0,1)
        cor=np.where(a[...,None]>.02,(P-(1-a[...,None])*p0)/np.maximum(a[...,None],.02),0);cor=np.clip(cor,0,255)
        # a cor continua um pouco pra fora da beirada
        w=(a>.6).astype(np.float32);b1=cv2.GaussianBlur(cor*w[...,None],(0,0),5);b2=cv2.GaussianBlur(w,(0,0),5);fora=b1/np.maximum(b2,1e-3)[...,None];cor=np.where((a>.6)[...,None],cor,np.clip(fora,0,255))
        # uma lente um pouco mais clara
        cor=np.clip(255*(cor/255)**.90,0,255);im=np.dstack([cor,a*255]).astype(np.uint8);folha[j*L:(j+1)*L,i*L:(i+1)*L]=cv2.resize(im,(L,L),interpolation=cv2.INTER_AREA)
cv2.imwrite(OUT,folha,[cv2.IMWRITE_WEBP_QUALITY,84]);print(OUT,folha.shape,os.path.getsize(OUT)//1024,'KB')
f=folha.astype(np.float32);a=f[...,3:]/255;fundo=np.zeros_like(f[...,:3]);fundo[:]=(90,60,30);cv2.imwrite('/tmp/rostos-folha.jpg',(f[...,:3]*a+fundo*(1-a)).astype(np.uint8))
